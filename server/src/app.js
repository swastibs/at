import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import { CLIENT_URL, NODE_ENV } from "./common/config/envConfig.js";
import authRoutes from "./module/auth/auth.routes.js";
import { errorHandler, notFoundHandler } from "./common/middlewares/error.middleware.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(morgan(NODE_ENV === "production" ? "combined" : "dev"));

app.use("/api/v1/auth", authRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
