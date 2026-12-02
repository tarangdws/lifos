import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    remindAt: { type: Date, required: true },
    targetType: { type: String, enum: ['task', 'event', 'standalone'], default: 'standalone' },
    targetId: { type: mongoose.Schema.Types.ObjectId, default: null },
    status: { type: String, enum: ['pending', 'sent', 'dismissed'], default: 'pending' },
    bullJobId: { type: String, default: null },
  },
  { timestamps: true }
);

reminderSchema.index({ userId: 1, status: 1, remindAt: 1 });

export const Reminder = mongoose.model('Reminder', reminderSchema);
