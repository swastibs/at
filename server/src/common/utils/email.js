import { MailtrapClient } from "mailtrap";
import nodemailer from "nodemailer";
import {
	EMAIL_DEBUG,
	MAILTRAP_API_KEY,
	MAILTRAP_CATEGORY,
	MAILTRAP_FROM_EMAIL,
	MAILTRAP_FROM_NAME,
	NODE_ENV,
	SMTP_FROM,
	SMTP_HOST,
	SMTP_PASSWORD,
	SMTP_PORT,
	SMTP_SECURE,
	SMTP_USER,
} from "../config/envConfig.js";

const mailtrapClient = MAILTRAP_API_KEY
	? new MailtrapClient({ token: MAILTRAP_API_KEY })
	: null;
const smtpTransport = !mailtrapClient && SMTP_HOST
	? nodemailer.createTransport({
			host: SMTP_HOST,
			port: SMTP_PORT,
			secure: SMTP_SECURE,
			...(SMTP_USER && SMTP_PASSWORD
				? { auth: { user: SMTP_USER, pass: SMTP_PASSWORD } }
				: {}),
		})
	: null;

const getProvider = () =>
	mailtrapClient ? "mailtrap-api" : smtpTransport ? "smtp" : "development-log";

const logDeliveryError = (error, provider) => {
	console.error("[email] delivery failed", {
		provider,
		name: error.name,
		code: error.code,
		command: error.command,
		responseCode: error.responseCode,
		message: error.message,
	});
};

export const verifyEmailTransport = async () => {
	if (!smtpTransport) return;

	try {
		await smtpTransport.verify();
		console.info("[email] SMTP transport verified", {
			host: SMTP_HOST,
			port: SMTP_PORT,
			secure: SMTP_SECURE,
		});
	} catch (error) {
		logDeliveryError(error, "smtp-verify");
	}
};

export const sendAuthEmail = async ({ to, subject, text }) => {
	const provider = getProvider();

	if (EMAIL_DEBUG) {
		console.info("[email] sending auth message", {
			provider,
			host: provider === "smtp" ? SMTP_HOST : undefined,
			port: provider === "smtp" ? SMTP_PORT : undefined,
			secure: provider === "smtp" ? SMTP_SECURE : undefined,
		subject,
		});
	}

	if (!mailtrapClient && !smtpTransport) {
		if (NODE_ENV !== "development") {
			throw new Error("Email delivery is not configured");
		}

		console.info(`[auth email: ${to}] ${subject}\n${text}`);
		return;
	}

	try {
		if (mailtrapClient) {
			await mailtrapClient.send({
				from: { email: MAILTRAP_FROM_EMAIL, name: MAILTRAP_FROM_NAME },
				to: [{ email: to }],
				subject,
				text,
				category: MAILTRAP_CATEGORY,
			});
		} else {
			await smtpTransport.sendMail({ from: SMTP_FROM, to, subject, text });
		}

		console.info("[email] auth message accepted", { provider, subject });
	} catch (error) {
		logDeliveryError(error, provider);
		throw error;
	}
};