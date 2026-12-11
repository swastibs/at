import TASK_STATUSES from "../../common/constants/taskStatus.js";
import ApiResponse from "../../common/utils/apiResponse.js";
import Habit from "../habits/habit.model.js";
import HabitLog from "../habits/habitLog.model.js";
import Task from "../tasks/task.model.js";

const DAY_MS = 24 * 60 * 60 * 1000;

const computeStreak = (logs, todayStart) => {
	const loggedDays = new Set(
		logs.map((log) => {
			const date = new Date(log.date);
			return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
		}),
	);

	let currentStreak = 0;
	for (
		let day = todayStart.getTime();
		loggedDays.has(day);
		day -= DAY_MS
	) {
		currentStreak += 1;
	}

	return currentStreak;
};

const getDashboard = async (req, res) => {
	const userId = req.user.id;
	const now = req.validated.query.date ? new Date(req.validated.query.date) : new Date();
	const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
	const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000 - 1);
	const weekStart = new Date(todayStart.getTime() - 6 * 24 * 60 * 60 * 1000);

	const [
		todaysTasks,
		overdueTasks,
		habits,
		todaysLogs,
		todaysTaskCompletions,
		weekTaskCompletions,
	] = await Promise.all([
		Task.find({
			userId,
			deletedAt: null,
			status: { $ne: TASK_STATUSES.DONE },
			dueDate: { $gte: todayStart, $lte: todayEnd },
		})
			.sort({ priority: -1, dueDate: 1 })
			.limit(50),
		Task.find({
			userId,
			deletedAt: null,
			status: { $ne: TASK_STATUSES.DONE },
			dueDate: { $lt: todayStart, $ne: null },
		})
			.sort({ dueDate: 1 })
			.limit(50),
		Habit.find({ userId, archived: false, deletedAt: null }).sort({ createdAt: 1 }),
		HabitLog.find({ userId, date: { $gte: todayStart, $lte: todayEnd } }).lean(),
		Task.countDocuments({
			userId,
			deletedAt: null,
			status: TASK_STATUSES.DONE,
			completedAt: { $gte: todayStart, $lte: todayEnd },
		}),
		Task.countDocuments({
			userId,
			deletedAt: null,
			status: TASK_STATUSES.DONE,
			completedAt: { $gte: weekStart, $lte: todayEnd },
		}),
	]);

	const completedHabitIds = new Set(todaysLogs.map((log) => log.habitId.toString()));
	const habitIds = habits.map((habit) => habit._id);
	const streakLogs = await HabitLog.find({ userId, habitId: { $in: habitIds } })
		.sort({ date: -1 })
		.limit(365)
		.lean();
	const logsByHabitId = new Map();

	for (const log of streakLogs) {
		const habitId = log.habitId.toString();
		const logs = logsByHabitId.get(habitId) ?? [];
		logs.push(log);
		logsByHabitId.set(habitId, logs);
	}

	const enrichedHabits = habits
		.map((habit) => {
			const habitId = habit._id.toString();
			const completedToday = completedHabitIds.has(habitId);
			const currentStreak = computeStreak(logsByHabitId.get(habitId) ?? [], todayStart);

			return {
				...habit.toObject(),
				completedToday,
				currentStreak,
			};
		})
		.sort((left, right) => {
			if (left.completedToday !== right.completedToday) {
				return left.completedToday ? 1 : -1;
			}
			if (left.currentStreak !== right.currentStreak) {
				return right.currentStreak - left.currentStreak;
			}
			return new Date(left.createdAt) - new Date(right.createdAt);
		});

	const completedCount = enrichedHabits.filter((habit) => habit.completedToday).length;
	const totalHabitCount = habits.length;
	const totalItemsToday = todaysTasks.length + overdueTasks.length + totalHabitCount;
	const completedItemsToday = todaysTaskCompletions + completedCount;

	const payload = {
		date: todayStart.toISOString().slice(0, 10),
		tasks: {
			today: todaysTasks,
			overdue: overdueTasks,
			counts: {
				todayCount: todaysTasks.length,
				overdueCount: overdueTasks.length,
				completedToday: todaysTaskCompletions,
				completedThisWeek: weekTaskCompletions,
			},
		},
		habits: {
			items: enrichedHabits,
			counts: {
				total: totalHabitCount,
				completedToday: completedCount,
				completionPercent:
					totalHabitCount === 0 ? 0 : Math.round((completedCount / totalHabitCount) * 100),
			},
		},
		summary: {
			totalItemsToday,
			completedItemsToday,
			productivityPercent:
				totalItemsToday === 0
					? 0
					: Math.round((completedItemsToday / totalItemsToday) * 100),
		},
	};

	return ApiResponse.send(res, 200, "Dashboard loaded successfully", payload);
};

export default { getDashboard };