import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { goalController } from './goal.controller.js';
import { createGoalSchema, updateGoalSchema } from './goal.validation.js';

const router = Router();

router.use(requireAuth);
router.get('/', goalController.list);
router.post('/', validate(createGoalSchema), goalController.create);
router.patch('/:id', validate(updateGoalSchema), goalController.update);
router.delete('/:id', goalController.remove);

export default router;
