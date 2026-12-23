/**
 * TRAPSHIELD Scam Report Routes
 */

import { Router } from 'express';
import { createReport, getMyReports } from '../controllers/reportController.js';
import { requireAuth } from '../middleware/auth.js';
import { scanLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(requireAuth);
router.post('/', scanLimiter, createReport);
router.get('/mine', getMyReports);

export default router;
