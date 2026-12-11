import Joi from "joi";
import BaseDto from "../../../common/DTO/base.dto.js";

const emailSchema = Joi.string().trim().lowercase().email().max(254).required();
const passwordSchema = Joi.string()
  .min(8)
  .custom((value, helpers) =>
    Buffer.byteLength(value, "utf8") > 72
      ? helpers.error("string.max")
      : value,
  )
  .messages({ "string.max": "Password cannot exceed 72 bytes" });
const tokenSchema = Joi.string()
  .trim()
  .min(32)
  .max(256)
  .pattern(/^[A-Za-z0-9_-]+$/)
  .required();

export class SignUpDto extends BaseDto {
  static schema = Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: emailSchema,
    password: passwordSchema.required(),
    confirmPassword: Joi.any().valid(Joi.ref("password")).required().messages({
      "any.only": "Passwords do not match",
    }),
  }).unknown(false);
}

export class LoginDto extends BaseDto {
  static schema = Joi.object({
    email: emailSchema,
    password: Joi.string()
      .min(1)
      .custom((value, helpers) =>
        Buffer.byteLength(value, "utf8") > 72
          ? helpers.error("string.max")
          : value,
      )
      .messages({ "string.max": "Password cannot exceed 72 bytes" })
      .required(),
  }).unknown(false);
}

export class RefreshTokenDto extends BaseDto {
  static schema = Joi.object({ refreshToken: tokenSchema }).unknown(false);
}

export class EmailDto extends BaseDto {
  static schema = Joi.object({ email: emailSchema }).unknown(false);
}

export class VerifyEmailDto extends BaseDto {
  static schema = Joi.object({ token: tokenSchema }).unknown(false);
}

export class ResetPasswordDto extends BaseDto {
  static schema = Joi.object({
    token: tokenSchema,
    newPassword: passwordSchema.required(),
    confirmPassword: Joi.any()
      .valid(Joi.ref("newPassword"))
      .required()
      .messages({ "any.only": "Passwords do not match" }),
  }).unknown(false);
}

export class ChangePasswordDto extends BaseDto {
  static schema = Joi.object({
    currentPassword: Joi.string().min(1).required(),
    newPassword: passwordSchema.required(),
    confirmPassword: Joi.any()
      .valid(Joi.ref("newPassword"))
      .required()
      .messages({ "any.only": "Passwords do not match" }),
  }).unknown(false);
}

export class EmptyDto extends BaseDto {
  static schema = Joi.object({}).unknown(false);
}