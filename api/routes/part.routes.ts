import { Router } from 'express';
import * as partController from '../controllers/part.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types/enums';
import { validate, createPartSchema } from '../utils/validation';

const router = Router();

router.post(
  '/',
  authenticate,
  authorize(UserRole.MECHANIC),
  validate(createPartSchema),
  partController.createPart
);
router.get('/', authenticate, partController.getParts);

export default router;

