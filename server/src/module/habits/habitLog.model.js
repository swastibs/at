import mongoose from "mongoose";

const habitLogSchema = new mongoose.Schema(
	{
		habitId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Habit",
			required: true,
			index: true,
		},
		userId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
			index: true,
		},
		date: {
			type: Date,
			required: true,
			index: true,
		},
		note: {
			type: String,
			trim: true,
			maxlength: 500,
			default: "",
		},
	},
	{
		timestamps: { createdAt: true, updatedAt: false },
		toJSON: {
			transform: (_document, value) => {
				delete value.__v;
				return value;
			},
		},
	},
);

habitLogSchema.index({ habitId: 1, date: 1 }, { unique: true });

const HabitLog = mongoose.models.HabitLog || mongoose.model("HabitLog", habitLogSchema);

export default HabitLog;