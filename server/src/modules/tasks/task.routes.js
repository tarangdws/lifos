import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { taskController } from './task.controller.js';
import { createTaskSchema, updateTaskSchema } from './task.validation.js';

const router = Router();

router.use(requireAuth);
router.get('/', taskController.list);
router.post('/', validate(createTaskSchema), taskController.create);
router.patch('/:id', validate(updateTaskSchema), taskController.update);
router.delete('/:id', taskController.remove);

export default router;
