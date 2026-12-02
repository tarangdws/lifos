import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, default: '', maxlength: 5000 },
    status: { type: String, enum: ['todo', 'in_progress', 'done'], default: 'todo' },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    dueAt: { type: Date, default: null },
    tags: [{ type: String, trim: true, maxlength: 30 }],
    order: { type: Number, default: 0 },
    clientMutationId: { type: String, default: undefined },
    version: { type: Number, default: 1 },
  },
  { timestamps: true }
);

taskSchema.index({ userId: 1, status: 1, dueAt: 1 });
taskSchema.index({ userId: 1, clientMutationId: 1 }, { unique: true, sparse: true });

export const Task = mongoose.model('Task', taskSchema);
