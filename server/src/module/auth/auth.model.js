import bcrypt from "bcrypt";
import mongoose from "mongoose";
import ACCOUNT_STATUSES from "../../common/constants/accountStatus.js";
import USER_ROLES from "../../common/constants/userRole.js";
import { BCRYPT_SALT_ROUNDS } from "../../common/config/envConfig.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const removeSensitiveFields = (_document, value) => {
  delete value.password;
  delete value.refreshTokenHash;
  delete value.refreshTokenExpiresAt;
  delete value.emailVerificationTokenHash;
  delete value.emailVerificationExpiresAt;
  delete value.passwordResetTokenHash;
  delete value.passwordResetExpiresAt;
  return value;
};

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters long"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      maxlength: [254, "Email cannot exceed 254 characters"],
      match: [EMAIL_REGEX, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters long"],
      validate: {
        validator: (value) => Buffer.byteLength(value, "utf8") <= 72,
        message: "Password cannot exceed 72 bytes",
      },
      select: false,
    },
    preferences: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({}),
    },
    role: {
      type: String,
      enum: {
        values: Object.values(USER_ROLES),
        message: "Please select a valid user role",
      },
      default: USER_ROLES.USER,
    },
    status: {
      type: String,
      enum: {
        values: Object.values(ACCOUNT_STATUSES),
        message: "Please select a valid account status",
      },
      default: ACCOUNT_STATUSES.ACTIVE,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationTokenHash: {
      type: String,
      select: false,
    },
    emailVerificationExpiresAt: {
      type: Date,
      select: false,
    },
    refreshTokenHash: {
      type: String,
      select: false,
    },
    refreshTokenExpiresAt: {
      type: Date,
      select: false,
    },
    passwordResetTokenHash: {
      type: String,
      select: false,
    },
    passwordResetExpiresAt: {
      type: Date,
      select: false,
    },
    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    minimize: false,
    optimisticConcurrency: true,
    toJSON: { transform: removeSensitiveFields },
    toObject: { transform: removeSensitiveFields },
  },
);

userSchema.index({ email: 1 }, { unique: true, name: "user_email_unique" });
userSchema.index({ status: 1, role: 1 }, { name: "user_status_role" });

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, BCRYPT_SALT_ROUNDS);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  if (typeof candidatePassword !== "string" || !this.password) return false;

  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
