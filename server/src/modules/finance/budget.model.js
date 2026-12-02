import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    limitMinor: { type: Number, required: true, min: 1 },
    currency: { type: String, uppercase: true, trim: true, minlength: 3, maxlength: 3, default: 'INR' },
    month: { type: String, required: true, match: /^\d{4}-\d{2}$/ }, // YYYY-MM
    alertThresholdPct: { type: Number, default: 80, min: 10, max: 100 },
  },
  { timestamps: true }
);

budgetSchema.index({ userId: 1, month: 1, category: 1 }, { unique: true });

export const Budget = mongoose.model('Budget', budgetSchema);
