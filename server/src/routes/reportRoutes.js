/**
 * TRAPSHIELD Scam Report Routes
 */

import { Router } from 'express';
import { createReport, getMyReports } from '../controllers/reportController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.post('/', createReport);
router.get('/mine', getMyReports);

export default router;
