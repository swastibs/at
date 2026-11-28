import "dotenv/config";

export const PORT = Number(process.env.PORT) || 8080;
export const NODE_ENV = process.env.NODE_ENV || "development";

export const MONGO_URI_DEV = process.env.MONGO_URI_DEV;
export const MONGO_URI_STAGE = process.env.MONGO_URI_STAGE;
export const MONGO_URI_PROD = process.env.MONGO_URI_PROD;
