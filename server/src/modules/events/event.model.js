import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, default: '', maxlength: 2000 },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    allDay: { type: Boolean, default: false },
    color: { type: String, default: '#f59e0b' },
    location: { type: String, trim: true, default: '', maxlength: 200 },
  },
  { timestamps: true }
);

eventSchema.index({ userId: 1, startAt: 1, endAt: 1 });

export const Event = mongoose.model('Event', eventSchema);
