import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { notificationController } from './notification.controller.js';

const router = Router();

router.use(requireAuth);
router.get('/', notificationController.list);
router.patch('/:id/read', notificationController.markRead);
router.post('/read-all', notificationController.markAllRead);

export default router;
