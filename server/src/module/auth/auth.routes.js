import express from "express";
import rateLimit from "express-rate-limit";
import validate from "../../common/middlewares/validate.middleware.js";
import authenticate from "./auth.middleware.js";
import authController from "./auth.controller.js";
import {
	ChangePasswordDto,
	EmailDto,
	EmptyDto,
	LoginDto,
	RefreshTokenDto,
	ResetPasswordDto,
	SignUpDto,
	VerifyEmailDto,
} from "./dto/auth.dto.js";

const router = express.Router();

const loginLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	limit: 10,
	standardHeaders: "draft-8",
	legacyHeaders: false,
	message: { success: false, message: "Too many attempts. Try again later." },
});

const recoveryLimiter = rateLimit({
	windowMs: 60 * 60 * 1000,
	limit: 5,
	standardHeaders: "draft-8",
	legacyHeaders: false,
	message: { success: false, message: "Too many attempts. Try again later." },
});

router.post("/signup", validate(SignUpDto), loginLimiter, authController.signup);
router.post("/login", validate(LoginDto), loginLimiter, authController.login);
router.post("/refresh", validate(RefreshTokenDto), loginLimiter, authController.refresh);
router.post("/logout", validate(EmptyDto), authenticate, authController.logout);
router.post(
	"/email/verify",
	validate(VerifyEmailDto),
	recoveryLimiter,
	authController.verifyEmail,
);
router.post(
	"/email/resend-verification",
	validate(EmailDto),
	recoveryLimiter,
	authController.resendVerification,
);
router.post(
	"/password/forgot",
	validate(EmailDto),
	recoveryLimiter,
	authController.requestPasswordReset,
);
router.post(
	"/password/reset",
	validate(ResetPasswordDto),
	recoveryLimiter,
	authController.resetPassword,
);
router.patch(
	"/password",
	validate(ChangePasswordDto),
	authenticate,
	authController.changePassword,
);
router.get(
	"/me",
	validate(EmptyDto, "query"),
	authenticate,
	authController.getCurrentUser,
);

export default router;
