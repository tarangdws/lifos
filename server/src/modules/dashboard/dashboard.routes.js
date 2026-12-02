import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { dashboardController } from './dashboard.controller.js';
import { updateWidgetsSchema } from './dashboard.validation.js';

const router = Router();

router.use(requireAuth);
router.get('/my-day', dashboardController.getMyDay);
router.get('/widgets', dashboardController.getWidgets);
router.put('/widgets', validate(updateWidgetsSchema), dashboardController.updateWidgets);

export default router;
