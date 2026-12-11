import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import {
	ACCESS_TOKEN_AUDIENCE,
	ACCESS_TOKEN_ISSUER,
	ACCESS_TOKEN_SECRET,
	ACCESS_TOKEN_TTL_SECONDS,
	CLIENT_URL,
	EMAIL_VERIFICATION_TOKEN_TTL_MS,
	PASSWORD_RESET_TOKEN_TTL_MS,
	REFRESH_TOKEN_TTL_MS,
} from "../../common/config/envConfig.js";
import ACCOUNT_STATUSES from "../../common/constants/accountStatus.js";
import USER_ROLES from "../../common/constants/userRole.js";
import ApiError from "../../common/utils/apiError.js";
import ApiResponse from "../../common/utils/apiResponse.js";
import { sendAuthEmail } from "../../common/utils/email.js";
import User from "./auth.model.js";

const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";
const ACTIVE_ACCOUNT_FILTER = {
	status: ACCOUNT_STATUSES.ACTIVE,
	deletedAt: null,
};

const createOpaqueToken = () => randomBytes(32).toString("base64url");
const hashToken = (token) => createHash("sha256").update(token).digest("hex");

const formatDuration = (durationMs) => {
	const units = [
		[24 * 60 * 60 * 1000, "day"],
		[60 * 60 * 1000, "hour"],
		[60 * 1000, "minute"],
	];
	const [unitMs, unitName] = units.find(([size]) => durationMs % size === 0) ?? units[2];
	const value = Math.round(durationMs / unitMs);
	return `${value} ${unitName}${value === 1 ? "" : "s"}`;
};

const createAccessToken = (user) => {
	if (!ACCESS_TOKEN_SECRET) {
		throw new ApiError(500, "Access token signing is not configured");
	}

	return jwt.sign(
		{ role: user.role },
		ACCESS_TOKEN_SECRET,
		{
			subject: user.id,
			expiresIn: ACCESS_TOKEN_TTL_SECONDS,
			issuer: ACCESS_TOKEN_ISSUER,
			audience: ACCESS_TOKEN_AUDIENCE,
		},
	);
};

const createClientLink = (path, token) => {
	const link = new URL(path, `${CLIENT_URL.replace(/\/$/, "")}/`);
	link.searchParams.set("token", token);
	return link.toString();
};

const sendVerificationEmail = (user, token) =>
	sendAuthEmail({
		to: user.email,
		subject: "Verify your AtomicTasks email",
		text: `Verify your email using this link (valid for ${formatDuration(EMAIL_VERIFICATION_TOKEN_TTL_MS)}):\n${createClientLink("/verify-email", token)}`,
	});

const sendPasswordResetEmail = (user, token) =>
	sendAuthEmail({
		to: user.email,
		subject: "Reset your AtomicTasks password",
		text: `Reset your password using this link (valid for ${formatDuration(PASSWORD_RESET_TOKEN_TTL_MS)}):\n${createClientLink("/reset-password", token)}`,
	});

const clearRefreshToken = (user) => {
	user.refreshTokenHash = undefined;
	user.refreshTokenExpiresAt = undefined;
};

const signup = async (req, res) => {
	const { name, email, password } = req.body;
	const verificationToken = createOpaqueToken();
	let user;

	try {
		user = await User.create({
			name,
			email,
			password,
			role: USER_ROLES.USER,
			emailVerificationTokenHash: hashToken(verificationToken),
			emailVerificationExpiresAt: new Date(
				Date.now() + EMAIL_VERIFICATION_TOKEN_TTL_MS,
			),
		});
	} catch (error) {
		if (error.code === 11000) {
			throw new ApiError(409, "An account with this email already exists");
		}
		throw error;
	}

	await sendVerificationEmail(user, verificationToken);
	return ApiResponse.send(res, 201, "Account created. Verify your email to continue.", {
		user: user.toJSON(),
	});
};

const login = async (req, res) => {
	const user = await User.findOne({ email: req.body.email, ...ACTIVE_ACCOUNT_FILTER }).select(
		"+password +refreshTokenHash +refreshTokenExpiresAt",
	);

	if (!user || !(await user.comparePassword(req.body.password))) {
		throw new ApiError(401, INVALID_CREDENTIALS_MESSAGE);
	}
	if (!user.isVerified) {
		throw new ApiError(403, "Please verify your email before signing in");
	}

	const refreshToken = createOpaqueToken();
	user.refreshTokenHash = hashToken(refreshToken);
	user.refreshTokenExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);
	user.lastLoginAt = new Date();
	await user.save();

	return ApiResponse.send(res, 200, "Signed in successfully", {
		user: user.toJSON(),
		accessToken: createAccessToken(user),
		refreshToken,
		tokenType: "Bearer",
		expiresIn: ACCESS_TOKEN_TTL_SECONDS,
	});
};

const refresh = async (req, res) => {
	const user = await User.findOne({
		refreshTokenHash: hashToken(req.body.refreshToken),
		...ACTIVE_ACCOUNT_FILTER,
	}).select("+refreshTokenHash +refreshTokenExpiresAt");

	if (!user || !user.refreshTokenExpiresAt || user.refreshTokenExpiresAt <= new Date()) {
		throw new ApiError(401, "Invalid or expired refresh token");
	}

	const refreshToken = createOpaqueToken();
	user.refreshTokenHash = hashToken(refreshToken);
	user.refreshTokenExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);
	await user.save();

	return ApiResponse.send(res, 200, "Tokens refreshed successfully", {
		accessToken: createAccessToken(user),
		refreshToken,
		tokenType: "Bearer",
		expiresIn: ACCESS_TOKEN_TTL_SECONDS,
	});
};

const logout = async (req, res) => {
	await User.updateOne(
		{ _id: req.user.id },
		{ $unset: { refreshTokenHash: 1, refreshTokenExpiresAt: 1 } },
	);
	return ApiResponse.send(res, 200, "Signed out successfully");
};

const changePassword = async (req, res) => {
	const user = await User.findOne({
		_id: req.user.id,
		...ACTIVE_ACCOUNT_FILTER,
	}).select("+password +refreshTokenHash +refreshTokenExpiresAt");

	if (!user || !(await user.comparePassword(req.body.currentPassword))) {
		throw new ApiError(401, "Current password is incorrect");
	}
	if (req.body.currentPassword === req.body.newPassword) {
		throw new ApiError(400, "New password must differ from the current password");
	}

	user.password = req.body.newPassword;
	clearRefreshToken(user);
	user.passwordResetTokenHash = undefined;
	user.passwordResetExpiresAt = undefined;
	await user.save();
	return ApiResponse.send(res, 200, "Password changed. Sign in again.");
};

const requestPasswordReset = async (req, res) => {
	const user = await User.findOne({
		email: req.body.email,
		...ACTIVE_ACCOUNT_FILTER,
	}).select("+passwordResetTokenHash +passwordResetExpiresAt");

	if (user) {
		const token = createOpaqueToken();
		user.passwordResetTokenHash = hashToken(token);
		user.passwordResetExpiresAt = new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MS);
		await user.save();
		await sendPasswordResetEmail(user, token);
	}

	return ApiResponse.send(
		res,
		200,
		"If an active account exists for that email, password reset instructions will be sent.",
	);
};

const resetPassword = async (req, res) => {
	const user = await User.findOne({
		passwordResetTokenHash: hashToken(req.body.token),
		passwordResetExpiresAt: { $gt: new Date() },
		...ACTIVE_ACCOUNT_FILTER,
	}).select("+passwordResetTokenHash +passwordResetExpiresAt +refreshTokenHash +refreshTokenExpiresAt");

	if (!user) throw new ApiError(400, "Invalid or expired password reset token");

	user.password = req.body.newPassword;
	user.passwordResetTokenHash = undefined;
	user.passwordResetExpiresAt = undefined;
	clearRefreshToken(user);
	await user.save();
	return ApiResponse.send(res, 200, "Password reset successfully. Sign in again.");
};

const verifyEmail = async (req, res) => {
	const user = await User.findOne({
		emailVerificationTokenHash: hashToken(req.body.token),
		emailVerificationExpiresAt: { $gt: new Date() },
		...ACTIVE_ACCOUNT_FILTER,
	}).select("+emailVerificationTokenHash +emailVerificationExpiresAt");

	if (!user) throw new ApiError(400, "Invalid or expired email verification token");

	user.isVerified = true;
	user.emailVerificationTokenHash = undefined;
	user.emailVerificationExpiresAt = undefined;
	await user.save();
	return ApiResponse.send(res, 200, "Email verified successfully");
};

const resendVerification = async (req, res) => {
	const user = await User.findOne({
		email: req.body.email,
		...ACTIVE_ACCOUNT_FILTER,
	}).select("+emailVerificationTokenHash +emailVerificationExpiresAt");

	if (user && !user.isVerified) {
		const token = createOpaqueToken();
		user.emailVerificationTokenHash = hashToken(token);
		user.emailVerificationExpiresAt = new Date(
			Date.now() + EMAIL_VERIFICATION_TOKEN_TTL_MS,
		);
		await user.save();
		await sendVerificationEmail(user, token);
	}

	return ApiResponse.send(
		res,
		200,
		"If the account needs verification, instructions will be sent.",
	);
};

const getCurrentUser = async (req, res) =>
	ApiResponse.send(res, 200, "Current user", { user: req.user.toJSON() });

export default {
	signup,
	login,
	refresh,
	logout,
	changePassword,
	requestPasswordReset,
	resetPassword,
	verifyEmail,
	resendVerification,
	getCurrentUser,
};
