import ApiError from "../../common/utils/apiError.js";
import ApiResponse from "../../common/utils/apiResponse.js";
import Habit from "./habit.model.js";
import HabitLog from "./habitLog.model.js";

const DAY_MS = 24 * 60 * 60 * 1000;

const normalizeUtcMidnight = (dateInput) => {
	const d = new Date(dateInput);
	const normalized = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
	return normalized;
};

const computeStreak = (logs) => {
	const dates = [...new Set(logs.map((log) => normalizeUtcMidnight(log.date).getTime()))].sort(
		(left, right) => left - right,
	);
	const loggedDays = new Set(dates);
	const today = normalizeUtcMidnight(new Date()).getTime();

	let currentStreak = 0;
	for (let offset = 0; loggedDays.has(today - offset * DAY_MS); offset += 1) {
		currentStreak += 1;
	}

	let longestStreak = 0;
	let runningStreak = 0;
	let previousDay = null;

	for (const date of dates) {
		runningStreak = previousDay !== null && date - previousDay === DAY_MS
			? runningStreak + 1
			: 1;
		longestStreak = Math.max(longestStreak, runningStreak);
		previousDay = date;
	}

	return { currentStreak, longestStreak };
};

const createHabit = async (req, res) => {
	const habit = await Habit.create({ ...req.body, userId: req.user.id });
	return ApiResponse.send(res, 201, "Habit created successfully", { habit });
};

const listHabits = async (req, res) => {
	const { archived, frequency, page, limit, sort, order } = req.validated.query;
	const filter = { userId: req.user.id, deletedAt: null };

	if (archived !== undefined) filter.archived = archived;
	if (frequency) filter.frequency = frequency;

	const direction = order === "asc" ? 1 : -1;
	const [habits, total] = await Promise.all([
		Habit.find(filter)
			.sort({ [sort]: direction })
			.skip((page - 1) * limit)
			.limit(limit),
		Habit.countDocuments(filter),
	]);

	return ApiResponse.send(res, 200, "Habits retrieved successfully", {
		habits,
		pagination: {
			page,
			limit,
			total,
			totalPages: Math.ceil(total / limit),
		},
	});
};

const getHabit = async (req, res) => {
	const habit = await Habit.findOne({
		_id: req.validated.params.id,
		userId: req.user.id,
		deletedAt: null,
	});

	if (!habit) throw new ApiError(404, "Habit not found");
	return ApiResponse.send(res, 200, "Habit retrieved successfully", { habit });
};

const updateHabit = async (req, res) => {
	const habit = await Habit.findOne({
		_id: req.validated.params.id,
		userId: req.user.id,
		deletedAt: null,
	});

	if (!habit) throw new ApiError(404, "Habit not found");

	Object.assign(habit, req.body);
	await habit.save();
	return ApiResponse.send(res, 200, "Habit updated successfully", { habit });
};

const deleteHabit = async (req, res) => {
	const habit = await Habit.findOne({
		_id: req.validated.params.id,
		userId: req.user.id,
		deletedAt: null,
	});

	if (!habit) throw new ApiError(404, "Habit not found");

	habit.deletedAt = new Date();
	await habit.save();
	return ApiResponse.send(res, 200, "Habit deleted successfully");
};

const checkIn = async (req, res) => {
	const habit = await Habit.findOne({
		_id: req.validated.params.id,
		userId: req.user.id,
		deletedAt: null,
	});

	if (!habit) throw new ApiError(404, "Habit not found");

	const dateInput = req.body.date ?? new Date();
	const d = new Date(dateInput);
	const normalized = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
	let log;
	let alreadyCheckedIn = false;

	try {
		const result = await HabitLog.findOneAndUpdate(
			{ habitId: habit._id, userId: req.user.id, date: normalized },
			{ $setOnInsert: { note: req.body.note } },
			{ upsert: true, new: true, includeResultMetadata: true },
		);
		log = result.value;
		alreadyCheckedIn = result.lastErrorObject?.updatedExisting === true;
	} catch (error) {
		if (error.code !== 11000) throw error;

		log = await HabitLog.findOne({
			habitId: habit._id,
			userId: req.user.id,
			date: normalized,
		});
		if (!log) throw error;
		alreadyCheckedIn = true;
	}

	const recentLogs = await HabitLog.find({ habitId: habit._id, userId: req.user.id })
		.sort({ date: -1 })
		.limit(365);
	const { currentStreak } = computeStreak(recentLogs);

	return ApiResponse.send(
		res,
		alreadyCheckedIn ? 200 : 201,
		alreadyCheckedIn ? "Already checked in for this date" : "Habit checked in successfully",
		{ habit, log, currentStreak },
	);
};

const getHabitLogs = async (req, res) => {
	const habit = await Habit.findOne({
		_id: req.validated.params.id,
		userId: req.user.id,
		deletedAt: null,
	});

	if (!habit) throw new ApiError(404, "Habit not found");

	const { from, to, limit } = req.validated.query;
	const filter = { habitId: habit._id, userId: req.user.id };
	const dateFilter = {};

	if (from) dateFilter.$gte = normalizeUtcMidnight(from);
	if (to) dateFilter.$lte = normalizeUtcMidnight(to);
	if (Object.keys(dateFilter).length > 0) filter.date = dateFilter;

	const logs = await HabitLog.find(filter).sort({ date: -1 }).limit(limit);
	return ApiResponse.send(res, 200, "Habit logs retrieved successfully", { logs });
};

const getHabitStats = async (req, res) => {
	const habit = await Habit.findOne({
		_id: req.validated.params.id,
		userId: req.user.id,
		deletedAt: null,
	});

	if (!habit) throw new ApiError(404, "Habit not found");

	const habitFilter = { habitId: habit._id, userId: req.user.id };
	const today = normalizeUtcMidnight(new Date());
	const thirtyDaysAgo = new Date(today.getTime() - 29 * DAY_MS);
	const [streakLogs, totalCheckIns, recentLogs] = await Promise.all([
		HabitLog.find(habitFilter).sort({ date: -1 }).limit(365),
		HabitLog.countDocuments(habitFilter),
		HabitLog.find({ ...habitFilter, date: { $gte: thirtyDaysAgo, $lte: today } })
			.select("date")
			.lean(),
	]);

	const { currentStreak, longestStreak } = computeStreak(streakLogs);
	const targetDays = habit.targetDays;
	let expectedCheckIns = 0;
	for (let offset = 0; offset < 30; offset += 1) {
		const day = new Date(thirtyDaysAgo.getTime() + offset * DAY_MS).getUTCDay();
		if (targetDays.includes(day)) expectedCheckIns += 1;
	}

	const completedTargetDays = recentLogs.filter((log) =>
	targetDays.includes(new Date(log.date).getUTCDay()),
	).length;
	const completionRate30d = expectedCheckIns === 0
		? 0
		: Math.round((Math.min(completedTargetDays, expectedCheckIns) / expectedCheckIns) * 10000) / 100;

	return ApiResponse.send(res, 200, "Habit statistics retrieved successfully", {
		currentStreak,
		longestStreak,
		totalCheckIns,
		completionRate30d,
	});
};

export default {
	createHabit,
	listHabits,
	getHabit,
	updateHabit,
	deleteHabit,
	checkIn,
	getHabitLogs,
	getHabitStats,
};