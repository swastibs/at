import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import {
	ACCESS_TOKEN_AUDIENCE,
	ACCESS_TOKEN_ISSUER,
	ACCESS_TOKEN_SECRET,
} from "../../common/config/envConfig.js";
import ACCOUNT_STATUSES from "../../common/constants/accountStatus.js";
import ApiError from "../../common/utils/apiError.js";
import User from "./auth.model.js";

const authenticate = async (req, res, next) => {
	const authorization = req.get("authorization");
	const [scheme, token] = authorization?.split(" ") ?? [];

	if (scheme !== "Bearer" || !token) {
		return next(new ApiError(401, "Authentication is required"));
	}

	let payload;
	try {
		payload = jwt.verify(token, ACCESS_TOKEN_SECRET, {
			issuer: ACCESS_TOKEN_ISSUER,
			audience: ACCESS_TOKEN_AUDIENCE,
			algorithms: ["HS256"],
		});
	} catch {
		return next(new ApiError(401, "Invalid or expired access token"));
	}

	if (
		typeof payload !== "object" ||
		typeof payload.sub !== "string" ||
		!mongoose.isValidObjectId(payload.sub)
	) {
		return next(new ApiError(401, "Invalid or expired access token"));
	}

	const user = await User.findOne({
		_id: payload.sub,
		status: ACCOUNT_STATUSES.ACTIVE,
		deletedAt: null,
	});

	if (!user) return next(new ApiError(401, "Account is unavailable"));

	req.user = user;
	return next();
};

export default authenticate;
