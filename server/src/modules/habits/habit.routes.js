import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { habitController } from './habit.controller.js';
import { checkInHabitSchema, createHabitSchema } from './habit.validation.js';

const router = Router();

router.use(requireAuth);
router.get('/', habitController.list);
router.post('/', validate(createHabitSchema), habitController.create);
router.post('/:id/check-in', validate(checkInHabitSchema), habitController.checkIn);
router.delete('/:id', habitController.remove);

export default router;
