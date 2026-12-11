import "dotenv/config";

export const PORT = Number(process.env.PORT) || 8080;
export const NODE_ENV = process.env.NODE_ENV || "development";

export const MONGO_URI_DEV = process.env.MONGO_URI_DEV;
export const MONGO_URI_STAGE = process.env.MONGO_URI_STAGE;
export const MONGO_URI_PROD = process.env.MONGO_URI_PROD;

const readInteger = (name, fallback, min, max) => {
	const value = Number(process.env[name] ?? fallback);
	if (!Number.isInteger(value) || value < min || value > max) {
		throw new Error(`${name} must be an integer between ${min} and ${max}`);
	}
	return value;
};

export const BCRYPT_SALT_ROUNDS = readInteger("BCRYPT_SALT_ROUNDS", 12, 10, 15);
export const ACCESS_TOKEN_TTL_SECONDS = readInteger(
	"ACCESS_TOKEN_TTL_SECONDS",
	900,
	60,
	3600,
);
export const REFRESH_TOKEN_TTL_MS = readInteger(
	"REFRESH_TOKEN_TTL_MS",
	30 * 24 * 60 * 60 * 1000,
	60 * 1000,
	90 * 24 * 60 * 60 * 1000,
);
export const EMAIL_VERIFICATION_TOKEN_TTL_MS = readInteger(
	"EMAIL_VERIFICATION_TOKEN_TTL_MS",
	24 * 60 * 60 * 1000,
	60 * 1000,
	7 * 24 * 60 * 60 * 1000,
);
export const PASSWORD_RESET_TOKEN_TTL_MS = readInteger(
	"PASSWORD_RESET_TOKEN_TTL_MS",
	60 * 60 * 1000,
	60 * 1000,
	24 * 60 * 60 * 1000,
);

export const ACCESS_TOKEN_SECRET =
	process.env.ACCESS_TOKEN_SECRET ||
	(NODE_ENV === "development"
		? "atomictasks-development-only-secret-change-before-deploy"
		: undefined);
export const ACCESS_TOKEN_ISSUER = process.env.ACCESS_TOKEN_ISSUER || "atomictasks-api";
export const ACCESS_TOKEN_AUDIENCE =
	process.env.ACCESS_TOKEN_AUDIENCE || "atomictasks-client";

export const CLIENT_URL =
	process.env.CLIENT_URL ||
	(NODE_ENV === "development" ? "http://localhost:3000" : undefined);
export const MAILTRAP_API_KEY = process.env.MAILTRAP_API_KEY;
export const MAILTRAP_FROM_EMAIL = process.env.MAILTRAP_FROM_EMAIL;
export const MAILTRAP_FROM_NAME = process.env.MAILTRAP_FROM_NAME || "AtomicTasks";
export const MAILTRAP_CATEGORY =
	process.env.MAILTRAP_CATEGORY || "AtomicTasks Auth";
export const SMTP_HOST = process.env.SMTP_HOST;
export const SMTP_PORT = readInteger("SMTP_PORT", 587, 1, 65535);
export const SMTP_SECURE = process.env.SMTP_SECURE === "true";
export const SMTP_USER = process.env.SMTP_USER;
export const SMTP_PASSWORD = process.env.SMTP_PASSWORD;
export const SMTP_FROM =
	process.env.SMTP_FROM ||
	process.env.EMAIL_FROM ||
	(NODE_ENV === "development" ? "AtomicTasks <no-reply@example.com>" : undefined);
export const EMAIL_DEBUG = process.env.EMAIL_DEBUG === "true";

if (MAILTRAP_API_KEY && !MAILTRAP_FROM_EMAIL) {
	throw new Error("MAILTRAP_FROM_EMAIL is required when MAILTRAP_API_KEY is set");
}

if (!MAILTRAP_API_KEY && SMTP_HOST) {
	if (!SMTP_FROM) {
		throw new Error("SMTP_FROM (or EMAIL_FROM) is required when SMTP_HOST is set");
	}
	if (Boolean(SMTP_USER) !== Boolean(SMTP_PASSWORD)) {
		throw new Error("SMTP_USER and SMTP_PASSWORD must both be set or both be empty");
	}
}

if (NODE_ENV === "stage" || NODE_ENV === "production") {
	if (!ACCESS_TOKEN_SECRET || ACCESS_TOKEN_SECRET.length < 32) {
		throw new Error("ACCESS_TOKEN_SECRET must be at least 32 characters in stage/production");
	}
	const hasMailtrapApi = Boolean(MAILTRAP_API_KEY && MAILTRAP_FROM_EMAIL);
	const hasSmtp = Boolean(SMTP_HOST && SMTP_FROM && SMTP_USER && SMTP_PASSWORD);
	if ((!hasMailtrapApi && !hasSmtp) || !CLIENT_URL) {
		throw new Error(
			"Configure Mailtrap API or SMTP credentials, a sender address, and CLIENT_URL in stage/production",
		);
	}
}
