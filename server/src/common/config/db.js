import mongoose from "mongoose";

import {
  MONGO_URI_DEV,
  MONGO_URI_STAGE,
  MONGO_URI_PROD,
  NODE_ENV,
} from "./envConfig.js";

const getMongoURI = () => {
  switch (NODE_ENV) {
    case "development":
      return MONGO_URI_DEV;

    case "stage":
      return MONGO_URI_STAGE;

    case "production":
      return MONGO_URI_PROD;

    default:
      throw new Error(
        `Invalid NODE_ENV: "${NODE_ENV}". Use development, stage, or production.`,
      );
  }
};

const connectDB = async () => {
  try {
    // Prevent duplicate connections
    if (mongoose.connection.readyState === 1) {
      console.log("MongoDB is already connected.");
      return;
    }

    const MONGO_URI = getMongoURI();

    // Validate MongoDB URI
    if (!MONGO_URI) {
      throw new Error(`MongoDB URI is missing for NODE_ENV="${NODE_ENV}"`);
    }

    await mongoose.connect(MONGO_URI);

    console.log(`MongoDB connected successfully (${NODE_ENV})`);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;
