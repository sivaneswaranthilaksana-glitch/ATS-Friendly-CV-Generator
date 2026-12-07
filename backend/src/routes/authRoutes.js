import { Router } from 'express';
import {
  getCurrentUser,
  login,
  register,
  updateProfile,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.get('/me', requireAuth, getCurrentUser);
router.put('/profile', requireAuth, updateProfile);

export default router;
