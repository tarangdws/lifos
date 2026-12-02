import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { eventController } from './event.controller.js';
import { createEventSchema, updateEventSchema } from './event.validation.js';

const router = Router();

router.use(requireAuth);
router.get('/', eventController.list);
router.post('/', validate(createEventSchema), eventController.create);
router.patch('/:id', validate(updateEventSchema), eventController.update);
router.delete('/:id', eventController.remove);

export default router;
