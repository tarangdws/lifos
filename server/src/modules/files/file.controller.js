import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { fileService } from './file.service.js';

export const fileController = {
  list: asyncHandler(async (req, res) => {
    const data = await fileService.list(req.user._id, req.query);
    return ApiResponse.send(res, 200, 'Files fetched', data);
  }),

  upload: asyncHandler(async (req, res) => {
    const fileRecord = await fileService.createFromUpload(req.user._id, req.file, req.body.folder);
    return ApiResponse.send(res, 201, 'File uploaded', { file: fileRecord });
  }),

  download: asyncHandler(async (req, res) => {
    const { record, filePath } = await fileService.getForDownload(req.params.id, req.user._id);
    res.setHeader('Content-Type', record.mimeType);
    const disposition = req.query.inline === '1' ? 'inline' : 'attachment';
    res.setHeader('Content-Disposition', `${disposition}; filename="${encodeURIComponent(record.originalName)}"`);
    return res.sendFile(filePath);
  }),

  share: asyncHandler(async (req, res) => {
    const hours = Number(req.body?.expiresInHours) || 24;
    const share = await fileService.createShareLink(req.params.id, req.user._id, hours);
    return ApiResponse.send(res, 200, 'Share link generated', share);
  }),

  sharedDownload: asyncHandler(async (req, res) => {
    const { record, filePath } = await fileService.getSharedFile(req.params.token);
    res.setHeader('Content-Type', record.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(record.originalName)}"`);
    return res.sendFile(filePath);
  }),

  remove: asyncHandler(async (req, res) => {
    await fileService.remove(req.params.id, req.user._id);
    return ApiResponse.send(res, 200, 'File deleted');
  }),
};
