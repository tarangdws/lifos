import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../../config/env.js';
import { UPLOADS_DIR } from '../../middlewares/upload.middleware.js';
import { ApiError } from '../../utils/ApiError.js';
import { getUserPlanLimits } from '../subscriptions/entitlements.js';
import { FileRecord } from './file.model.js';

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export const fileService = {
  async list(userId, query = {}) {
    const filter = { userId };
    if (query.folder && query.folder !== 'All') {
      filter.folder = query.folder;
    }
    if (query.q) {
      filter.originalName = new RegExp(query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }

    const [files, agg] = await Promise.all([
      FileRecord.find(filter).sort({ createdAt: -1 }).lean(),
      FileRecord.aggregate([
        { $match: { userId } },
        { $group: { _id: null, totalBytes: { $sum: '$sizeBytes' } } },
      ]),
    ]);

    const { plan, limits } = await getUserPlanLimits(userId);
    const usedBytes = agg[0]?.totalBytes || 0;

    return {
      files,
      storage: {
        usedBytes,
        limitBytes: limits.maxStorageBytes,
        plan,
      },
    };
  },

  async createFromUpload(userId, file, folder = 'General') {
    if (!file) {
      throw new ApiError(400, 'No file uploaded', 'NO_FILE');
    }

    const { limits, plan } = await getUserPlanLimits(userId);
    const agg = await FileRecord.aggregate([
      { $match: { userId } },
      { $group: { _id: null, totalBytes: { $sum: '$sizeBytes' } } },
    ]);
    const usedBytes = agg[0]?.totalBytes || 0;

    if (usedBytes + file.size > limits.maxStorageBytes) {
      await fs.unlink(file.path).catch(() => {});
      throw new ApiError(
        403,
        `Storage limit reached on ${plan} plan.`,
        'STORAGE_LIMIT_REACHED'
      );
    }

    return FileRecord.create({
      userId,
      originalName: file.originalname,
      storageKey: file.filename,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      folder,
    });
  },

  async getForDownload(id, userId) {
    const record = await FileRecord.findOne({ _id: id, userId }).lean();
    if (!record) throw new ApiError(404, 'File not found', 'NOT_FOUND');

    const safePath = path.resolve(UPLOADS_DIR, path.basename(record.storageKey));
    return { record, filePath: safePath };
  },

  async createShareLink(id, userId, expiresInHours = 24) {
    const record = await FileRecord.findOne({ _id: id, userId });
    if (!record) throw new ApiError(404, 'File not found', 'NOT_FOUND');

    const rawToken = crypto.randomBytes(24).toString('hex');
    record.shareTokenHash = hashToken(rawToken);
    record.shareExpiresAt = new Date(Date.now() + expiresInHours * 3600 * 1000);
    record.isPublicShare = true;
    await record.save();

    return {
      shareUrl: `${env.CLIENT_URL.replace(/\/$/, '')}/api/v1/files/shared/${rawToken}`,
      apiPath: `/api/v1/files/shared/${rawToken}`,
      expiresAt: record.shareExpiresAt,
    };
  },

  async getSharedFile(rawToken) {
    const record = await FileRecord.findOne({
      shareTokenHash: hashToken(rawToken),
      isPublicShare: true,
      shareExpiresAt: { $gt: new Date() },
    }).lean();

    if (!record) throw new ApiError(404, 'Share link invalid or expired', 'NOT_FOUND');
    const safePath = path.resolve(UPLOADS_DIR, path.basename(record.storageKey));
    return { record, filePath: safePath };
  },

  async remove(id, userId) {
    const record = await FileRecord.findOneAndDelete({ _id: id, userId }).lean();
    if (!record) throw new ApiError(404, 'File not found', 'NOT_FOUND');

    const safePath = path.resolve(UPLOADS_DIR, path.basename(record.storageKey));
    await fs.unlink(safePath).catch(() => {});
    return record;
  },
};
