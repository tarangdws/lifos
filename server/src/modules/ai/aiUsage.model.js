import mongoose from 'mongoose';

const aiUsageSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    dateKey: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    requestsCount: { type: Number, default: 0 },
    tokensUsed: { type: Number, default: 0 },
  },
  { timestamps: true }
);

aiUsageSchema.index({ userId: 1, dateKey: 1 }, { unique: true });

export const AiUsage = mongoose.model('AiUsage', aiUsageSchema);
