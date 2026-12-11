import Joi from "joi";
import BaseDto from "../../../common/DTO/base.dto.js";
import HABIT_FREQUENCIES from "../../../common/constants/habitFrequency.js";

const nameSchema = Joi.string().trim().min(1).max(120);
const descriptionSchema = Joi.string().trim().max(1000);
const frequencySchema = Joi.string().valid(...Object.values(HABIT_FREQUENCIES));
const targetDaysSchema = Joi.array()
	.items(Joi.number().integer().min(0).max(6))
	.max(7);
const reminderTimeSchema = Joi.string()
	.pattern(/^([01]\d|2[0-3]):[0-5]\d$/)
	.allow(null);
const colorSchema = Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/);

export class CreateHabitDto extends BaseDto {
	static schema = Joi.object({
		name: nameSchema.required(),
		description: descriptionSchema,
		frequency: frequencySchema,
		targetDays: targetDaysSchema,
		reminderTime: reminderTimeSchema,
		color: colorSchema,
	}).unknown(false);
}

export class UpdateHabitDto extends BaseDto {
	static schema = Joi.object({
		name: nameSchema,
		description: descriptionSchema,
		frequency: frequencySchema,
		targetDays: targetDaysSchema,
		reminderTime: reminderTimeSchema,
		color: colorSchema,
		archived: Joi.boolean(),
	})
		.min(1)
		.unknown(false);
}

export class HabitIdParamDto extends BaseDto {
	static schema = Joi.object({
		id: Joi.string().hex().length(24).required(),
	}).unknown(false);
}

export class ListHabitsQueryDto extends BaseDto {
	static schema = Joi.object({
		archived: Joi.boolean(),
		frequency: frequencySchema,
		page: Joi.number().integer().min(1).default(1),
		limit: Joi.number().integer().min(1).max(100).default(20),
		sort: Joi.string().valid("createdAt", "name").default("createdAt"),
		order: Joi.string().valid("asc", "desc").default("desc"),
	}).unknown(false);
}

export class CheckInDto extends BaseDto {
	static schema = Joi.object({
		date: Joi.date().iso(),
		note: Joi.string().trim().max(500),
	}).unknown(false);
}

export class HistoryQueryDto extends BaseDto {
	static schema = Joi.object({
		from: Joi.date().iso(),
		to: Joi.date().iso(),
		limit: Joi.number().integer().min(1).max(365).default(30),
	}).unknown(false);
}