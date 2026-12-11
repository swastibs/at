import Joi from "joi";
import BaseDto from "../../../common/DTO/base.dto.js";

export class DashboardQueryDto extends BaseDto {
	static schema = Joi.object({
		date: Joi.date().iso(),
		timezone: Joi.string().max(64).default("UTC"),
	}).unknown(false);
}