import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { infoController } from './info.controller.js';

const router = Router();

router.use(requireAuth);
router.get('/weather', infoController.weather);
router.get('/exchange-rates', infoController.exchangeRates);
router.get('/holidays', infoController.holidays);
router.get('/news', infoController.news);

export default router;
