import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import { CLIENT_URL, NODE_ENV } from "./common/config/envConfig.js";
import authRoutes from "./module/auth/auth.routes.js";
import taskRoutes from "./module/tasks/task.routes.js";
import habitRoutes from "./module/habits/habit.routes.js";
import dashboardRoutes from "./module/dashboard/dashboard.routes.js";
import { errorHandler, notFoundHandler } from "./common/middlewares/error.middleware.js";

const app = express();

const formatUptime = (uptimeSeconds) => {
	let remainingSeconds = Math.floor(uptimeSeconds);
	const units = [
		{ seconds: 365 * 24 * 60 * 60, label: "y", pluralize: false },
		{ seconds: 30 * 24 * 60 * 60, label: "month", pluralize: true },
		{ seconds: 24 * 60 * 60, label: "day", pluralize: true },
		{ seconds: 60 * 60, label: "hour", pluralize: true },
		{ seconds: 60, label: "min", pluralize: false },
		{ seconds: 1, label: "second", pluralize: true },
	];
	const parts = [];

	for (const unit of units) {
		const value = Math.floor(remainingSeconds / unit.seconds);
		if (value === 0) continue;

		const label = unit.pluralize && value !== 1 ? `${unit.label}s` : unit.label;
		parts.push(`${value}${label}`);
		remainingSeconds %= unit.seconds;
	}

	return parts.join(",") || "0seconds";
};

app.use(helmet());
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(morgan(NODE_ENV === "production" ? "combined" : "dev"));

app.get("/health", (req, res) => {
	return res.status(200).json({
		status: "ok",
		uptime: formatUptime(process.uptime()),
	});
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/tasks", taskRoutes);
app.use("/api/v1/habits", habitRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
