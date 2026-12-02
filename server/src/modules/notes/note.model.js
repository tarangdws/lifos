import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: String, default: '', maxlength: 50000 },
    folder: { type: String, trim: true, default: 'General', maxlength: 50 },
    tags: [{ type: String, trim: true, maxlength: 30 }],
    isPinned: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    clientMutationId: { type: String, default: undefined },
    version: { type: Number, default: 1 },
  },
  { timestamps: true }
);

noteSchema.index({ userId: 1, isPinned: -1, updatedAt: -1 });
noteSchema.index({ title: 'text', content: 'text' });
noteSchema.index({ userId: 1, clientMutationId: 1 }, { unique: true, sparse: true });

export const Note = mongoose.model('Note', noteSchema);
