import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { aiController } from './ai.controller.js';
import { aiPromptSchema } from './ai.validation.js';

const router = Router();

router.use(requireAuth);
router.get('/usage', aiController.usage);
router.post('/chat', validate(aiPromptSchema), aiController.chat);
router.post('/email-draft', validate(aiPromptSchema), aiController.emailDraft);
router.post('/summarize', validate(aiPromptSchema), aiController.summarize);
router.post('/grammar', validate(aiPromptSchema), aiController.grammar);
router.post('/notes-to-actions', validate(aiPromptSchema), aiController.notesToActions);
router.post('/task-plan', validate(aiPromptSchema), aiController.taskPlan);

export default router;
