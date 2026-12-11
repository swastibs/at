import express from "express";
import validate from "../../common/middlewares/validate.middleware.js";
import authenticate from "../auth/auth.middleware.js";
import habitController from "./habit.controller.js";
import {
	CheckInDto,
	CreateHabitDto,
	HabitIdParamDto,
	HistoryQueryDto,
	ListHabitsQueryDto,
	UpdateHabitDto,
} from "./dto/habit.dto.js";

const router = express.Router();

router.post("/", validate(CreateHabitDto), authenticate, habitController.createHabit);
router.get("/", validate(ListHabitsQueryDto, "query"), authenticate, habitController.listHabits);
router.post(
	"/:id/check-in",
	validate(HabitIdParamDto, "params"),
	validate(CheckInDto),
	authenticate,
	habitController.checkIn,
);
router.get(
	"/:id/logs",
	validate(HabitIdParamDto, "params"),
	validate(HistoryQueryDto, "query"),
	authenticate,
	habitController.getHabitLogs,
);
router.get(
	"/:id/stats",
	validate(HabitIdParamDto, "params"),
	authenticate,
	habitController.getHabitStats,
);
router.get(
	"/:id",
	validate(HabitIdParamDto, "params"),
	authenticate,
	habitController.getHabit,
);
router.patch(
	"/:id",
	validate(HabitIdParamDto, "params"),
	validate(UpdateHabitDto),
	authenticate,
	habitController.updateHabit,
);
router.delete(
	"/:id",
	validate(HabitIdParamDto, "params"),
	authenticate,
	habitController.deleteHabit,
);

export default router;