import { NODE_ENV } from "../config/envConfig.js";
import ApiError from "../utils/apiError.js";

export const notFoundHandler = (req, res, next) => {
	next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (error, req, res, next) => {
	if (res.headersSent) return next(error);

	let statusCode = Number.isInteger(error.statusCode)
		? error.statusCode
		: Number.isInteger(error.status) && error.status >= 400 && error.status < 500
			? error.status
			: 500;
	let message = error.message || "Internal server error";
	let errors = Array.isArray(error.errors) ? error.errors : [];

	if (error.code === 11000) {
		statusCode = 409;
		message = "A record with the provided unique value already exists";
	} else if (error.name === "ValidationError") {
		statusCode = 400;
		message = "Request validation failed";
		errors = Object.values(error.errors).map((validationError) => validationError.message);
	} else if (error.name === "CastError") {
		statusCode = 400;
		message = "Invalid request value";
	}

	if (statusCode >= 500 && NODE_ENV !== "development") {
		message = "Internal server error";
		errors = [];
	}

	if (statusCode >= 500) console.error(error);

	return res.status(statusCode).json({
		success: false,
		message,
		data: null,
		errors,
	});
};