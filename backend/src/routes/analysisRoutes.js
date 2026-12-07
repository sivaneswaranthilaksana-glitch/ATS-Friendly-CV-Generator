import { Router } from 'express';
import {
  requestAiSuggestion,
  runAtsCheck,
  runJobMatch,
} from '../controllers/analysisController.js';
import { requireAuth } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(requireAuth);

router.post('/ats/check', runAtsCheck);
router.post('/job-match/analyse', runJobMatch);
router.post('/ai/suggest', aiRateLimiter, requestAiSuggestion);

export default router;
