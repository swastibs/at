import express from "express";
import validate from "../../common/middlewares/validate.middleware.js";
import authenticate from "../auth/auth.middleware.js";
import taskController from "./task.controller.js";
import {
	CreateTaskDto,
	ListTasksQueryDto,
	TaskIdParamDto,
	UpdateTaskDto,
} from "./dto/task.dto.js";

const router = express.Router();

router.post("/", validate(CreateTaskDto), authenticate, taskController.createTask);
router.get("/", validate(ListTasksQueryDto, "query"), authenticate, taskController.listTasks);
router.get(
	"/:id",
	validate(TaskIdParamDto, "params"),
	authenticate,
	taskController.getTask,
);
router.patch(
	"/:id",
	validate(TaskIdParamDto, "params"),
	validate(UpdateTaskDto),
	authenticate,
	taskController.updateTask,
);
router.delete(
	"/:id",
	validate(TaskIdParamDto, "params"),
	authenticate,
	taskController.deleteTask,
);

export default router;