import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { reminderController } from './reminder.controller.js';
import { createReminderSchema } from './reminder.validation.js';

const router = Router();

router.use(requireAuth);
router.get('/', reminderController.list);
router.post('/', validate(createReminderSchema), reminderController.create);
router.delete('/:id', reminderController.remove);

export default router;
