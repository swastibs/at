import Joi from "joi";
import BaseDto from "../../../common/DTO/base.dto.js";
import TASK_PRIORITIES from "../../../common/constants/taskPriority.js";
import TASK_STATUSES from "../../../common/constants/taskStatus.js";

const titleSchema = Joi.string().trim().min(1).max(200);
const descriptionSchema = Joi.string().trim().max(2000);
const prioritySchema = Joi.string().valid(...Object.values(TASK_PRIORITIES));
const statusSchema = Joi.string().valid(...Object.values(TASK_STATUSES));
const dueDateSchema = Joi.date().iso();
const tagsSchema = Joi.array().items(Joi.string().trim().max(30)).max(20);

export class CreateTaskDto extends BaseDto {
	static schema = Joi.object({
		title: titleSchema.required(),
		description: descriptionSchema,
		priority: prioritySchema,
		dueDate: dueDateSchema,
		tags: tagsSchema,
	}).unknown(false);
}

export class UpdateTaskDto extends BaseDto {
	static schema = Joi.object({
		title: titleSchema,
		description: descriptionSchema,
		priority: prioritySchema,
		dueDate: dueDateSchema,
		tags: tagsSchema,
		status: statusSchema,
	})
		.min(1)
		.unknown(false);
}

export class TaskIdParamDto extends BaseDto {
	static schema = Joi.object({
		id: Joi.string().hex().length(24).required(),
	}).unknown(false);
}

export class ListTasksQueryDto extends BaseDto {
	static schema = Joi.object({
		status: statusSchema,
		priority: prioritySchema,
		dueBefore: dueDateSchema,
		dueAfter: dueDateSchema,
		page: Joi.number().integer().min(1).default(1),
		limit: Joi.number().integer().min(1).max(100).default(20),
		sort: Joi.string()
			.valid("createdAt", "dueDate", "priority", "title")
			.default("createdAt"),
		order: Joi.string().valid("asc", "desc").default("desc"),
	}).unknown(false);
}