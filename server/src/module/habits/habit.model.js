import mongoose from "mongoose";
import HABIT_FREQUENCIES from "../../common/constants/habitFrequency.js";

const habitSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
			minlength: 1,
			maxlength: 120,
		},
		description: {
			type: String,
			trim: true,
			maxlength: 1000,
			default: "",
		},
		frequency: {
			type: String,
			enum: Object.values(HABIT_FREQUENCIES),
			default: HABIT_FREQUENCIES.DAILY,
			index: true,
		},
		targetDays: {
			type: [
				{
					type: Number,
					min: 0,
					max: 6,
					validate: {
						validator: Number.isInteger,
						message: "Target days must be integers",
					},
				},
			],
			default: [0, 1, 2, 3, 4, 5, 6],
			validate: {
				validator: (days) => days.length <= 7,
				message: "A habit cannot have more than 7 target days",
			},
		},
		reminderTime: {
			type: String,
			match: /^([01]\d|2[0-3]):[0-5]\d$/,
			default: null,
		},
		color: {
			type: String,
			default: "#4F46E5",
		},
		archived: {
			type: Boolean,
			default: false,
			index: true,
		},
		userId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
			index: true,
		},
		deletedAt: {
			type: Date,
			default: null,
		},
	},
	{
		timestamps: true,
		toJSON: {
			transform: (_document, value) => {
				delete value.__v;
				return value;
			},
		},
	},
);

habitSchema.index({ userId: 1, archived: 1, deletedAt: 1 });
habitSchema.index({ userId: 1, frequency: 1 });

const Habit = mongoose.models.Habit || mongoose.model("Habit", habitSchema);

export default Habit;