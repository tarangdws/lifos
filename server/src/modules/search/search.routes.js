import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { searchController } from './search.controller.js';
import { globalSearchSchema } from './search.validation.js';

const router = Router();

router.use(requireAuth);
router.get('/', validate(globalSearchSchema), searchController.search);

export default router;
