import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { userController } from './user.controller.js';
import { updatePreferencesSchema, updateProfileSchema } from './user.validation.js';

const router = Router();

router.use(requireAuth);
router.patch('/profile', validate(updateProfileSchema), userController.updateProfile);
router.patch('/preferences', validate(updatePreferencesSchema), userController.updatePreferences);

export default router;
