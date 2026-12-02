import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { uploadMiddleware } from '../../middlewares/upload.middleware.js';
import { fileController } from './file.controller.js';

const router = Router();

// Public shared file access
router.get('/shared/:token', fileController.sharedDownload);

router.use(requireAuth);
router.get('/', fileController.list);
router.post('/upload', uploadMiddleware.single('file'), fileController.upload);
router.get('/:id/download', fileController.download);
router.post('/:id/share', fileController.share);
router.delete('/:id', fileController.remove);

export default router;
