import express from "express";
import validate from "../../common/middlewares/validate.middleware.js";
import authenticate from "../auth/auth.middleware.js";
import dashboardController from "./dashboard.controller.js";
import { DashboardQueryDto } from "./dto/dashboard.dto.js";

const router = express.Router();

router.get(
	"/",
	validate(DashboardQueryDto, "query"),
	authenticate,
	dashboardController.getDashboard,
);

export default router;