import { Router } from 'express';
import * as mechanicController from '../controllers/mechanic.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types/enums';

const router = Router();

router.get('/me', authenticate, authorize(UserRole.MECHANIC), mechanicController.getMe);

export default router;

