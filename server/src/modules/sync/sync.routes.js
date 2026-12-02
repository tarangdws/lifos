import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { syncController } from './sync.controller.js';
import { syncPushSchema } from './sync.validation.js';

const router = Router();

router.use(requireAuth);
router.post('/push', validate(syncPushSchema), syncController.push);

export default router;
