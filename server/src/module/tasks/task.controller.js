import TASK_STATUSES from "../../common/constants/taskStatus.js";
import ApiError from "../../common/utils/apiError.js";
import ApiResponse from "../../common/utils/apiResponse.js";
import Task from "./task.model.js";

const createTask = async (req, res) => {
	const task = await Task.create({ ...req.body, userId: req.user.id });
	return ApiResponse.send(res, 201, "Task created successfully", { task });
};

const listTasks = async (req, res) => {
	const {
		status,
		priority,
		dueBefore,
		dueAfter,
		page,
		limit,
		sort,
		order,
	} = req.validated.query;
	const filter = { userId: req.user.id, deletedAt: null };

	if (status) filter.status = status;
	if (priority) filter.priority = priority;
	if (dueBefore || dueAfter) {
		filter.dueDate = {};
		if (dueBefore) filter.dueDate.$lte = dueBefore;
		if (dueAfter) filter.dueDate.$gte = dueAfter;
	}

	const direction = order === "asc" ? 1 : -1;
	const [tasks, total] = await Promise.all([
		Task.find(filter)
			.sort({ [sort]: direction })
			.skip((page - 1) * limit)
			.limit(limit),
		Task.countDocuments(filter),
	]);

	return ApiResponse.send(res, 200, "Tasks retrieved successfully", {
		tasks,
		pagination: {
			page,
			limit,
			total,
			totalPages: Math.ceil(total / limit),
		},
	});
};

const getTask = async (req, res) => {
	const task = await Task.findOne({
		_id: req.validated.params.id,
		userId: req.user.id,
		deletedAt: null,
	});

	if (!task) throw new ApiError(404, "Task not found");
	return ApiResponse.send(res, 200, "Task retrieved successfully", { task });
};

const updateTask = async (req, res) => {
	const task = await Task.findOne({
		_id: req.validated.params.id,
		userId: req.user.id,
		deletedAt: null,
	});

	if (!task) throw new ApiError(404, "Task not found");

	if (req.body.status === TASK_STATUSES.DONE && task.completedAt === null) {
		task.completedAt = new Date();
	} else if (req.body.status && req.body.status !== TASK_STATUSES.DONE) {
		task.completedAt = null;
	}

	Object.assign(task, req.body);
	await task.save();
	return ApiResponse.send(res, 200, "Task updated successfully", { task });
};

const deleteTask = async (req, res) => {
	const task = await Task.findOne({
		_id: req.validated.params.id,
		userId: req.user.id,
		deletedAt: null,
	});

	if (!task) throw new ApiError(404, "Task not found");

	task.deletedAt = new Date();
	await task.save();
	return ApiResponse.send(res, 200, "Task deleted successfully");
};

export default {
	createTask,
	listTasks,
	getTask,
	updateTask,
	deleteTask,
};