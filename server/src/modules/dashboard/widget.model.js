import mongoose from 'mongoose';

const widgetSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    widgetKey: {
      type: String,
      required: true,
      enum: ['briefing', 'tasks', 'events', 'expenses', 'notes', 'quick_actions'],
    },
    title: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
    size: { type: String, enum: ['sm', 'md', 'lg'], default: 'md' },
    config: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

widgetSchema.index({ userId: 1, widgetKey: 1 }, { unique: true });
widgetSchema.index({ userId: 1, order: 1 });

export const Widget = mongoose.model('Widget', widgetSchema);
