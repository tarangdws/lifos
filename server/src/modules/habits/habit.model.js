import mongoose from 'mongoose';

const habitSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    frequency: { type: String, enum: ['daily', 'weekly'], default: 'daily' },
    targetCount: { type: Number, default: 1, min: 1 },
    streakCurrent: { type: Number, default: 0 },
    streakBest: { type: Number, default: 0 },
    completedDates: [{ type: String }], // YYYY-MM-DD
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

habitSchema.index({ userId: 1, isArchived: 1 });

export const Habit = mongoose.model('Habit', habitSchema);
