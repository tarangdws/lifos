import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { noteController } from './note.controller.js';
import { createNoteSchema, updateNoteSchema } from './note.validation.js';

const router = Router();

router.use(requireAuth);
router.get('/', noteController.list);
router.post('/', validate(createNoteSchema), noteController.create);
router.patch('/:id', validate(updateNoteSchema), noteController.update);
router.delete('/:id', noteController.remove);

export default router;
