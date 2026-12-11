import mongoose from "mongoose";
import TASK_PRIORITIES from "../../common/constants/taskPriority.js";
import TASK_STATUSES from "../../common/constants/taskStatus.js";

const taskSchema = new mongoose.Schema(
	{
		title: {
			type: String,
			required: true,
			trim: true,
			minlength: 1,
			maxlength: 200,
		},
		description: {
			type: String,
			trim: true,
			maxlength: 2000,
			default: "",
		},
		status: {
			type: String,
			enum: Object.values(TASK_STATUSES),
			default: TASK_STATUSES.TODO,
			index: true,
		},
		priority: {
			type: String,
			enum: Object.values(TASK_PRIORITIES),
			default: TASK_PRIORITIES.MEDIUM,
			index: true,
		},
		dueDate: {
			type: Date,
			default: null,
			index: true,
		},
		completedAt: {
			type: Date,
			default: null,
		},
		tags: {
			type: [{ type: String, trim: true }],
			default: [],
			validate: {
				validator: (tags) => tags.length <= 20,
				message: "A task cannot have more than 20 tags",
			},
		},
		userId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
			index: true,
		},
		deletedAt: {
			type: Date,
			default: null,
		},
	},
	{
		timestamps: true,
		toJSON: {
			transform: (_document, value) => {
				delete value.__v;
				return value;
			},
		},
	},
);

taskSchema.index({ userId: 1, status: 1, deletedAt: 1 });
taskSchema.index({ userId: 1, dueDate: 1 });
taskSchema.index({ userId: 1, createdAt: -1 });

const Task = mongoose.models.Task || mongoose.model("Task", taskSchema);

export default Task;