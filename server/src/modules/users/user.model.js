import mongoose from 'mongoose';

const preferencesSchema = new mongoose.Schema(
  {
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },
    currency: { type: String, uppercase: true, trim: true, minlength: 3, maxlength: 3, default: 'INR' },
    timezone: { type: String, trim: true, default: 'Asia/Kolkata' },
    language: { type: String, trim: true, default: 'en' },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, default: null, select: false },
    googleId: { type: String, default: null },
    avatarUrl: { type: String, default: null },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    isEmailVerified: { type: Boolean, default: false },
    emailVerifyTokenHash: { type: String, default: null, select: false },
    emailVerifyExpiresAt: { type: Date, default: null, select: false },
    passwordResetTokenHash: { type: String, default: null, select: false },
    passwordResetExpiresAt: { type: Date, default: null, select: false },
    preferences: { type: preferencesSchema, default: () => ({}) },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

userSchema.index({ googleId: 1 }, { sparse: true });
userSchema.index({ deletedAt: 1 });

export const User = mongoose.model('User', userSchema);
