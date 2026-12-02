import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    originalName: { type: String, required: true, trim: true, maxlength: 255 },
    storageKey: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    folder: { type: String, trim: true, default: 'General', maxlength: 60 },
    tags: [{ type: String, trim: true, maxlength: 30 }],
    shareTokenHash: { type: String, default: null },
    shareExpiresAt: { type: Date, default: null },
    isPublicShare: { type: Boolean, default: false },
  },
  { timestamps: true }
);

fileSchema.index({ userId: 1, folder: 1, createdAt: -1 });
fileSchema.index({ shareTokenHash: 1 }, { sparse: true });

export const FileRecord = mongoose.model('File', fileSchema);
