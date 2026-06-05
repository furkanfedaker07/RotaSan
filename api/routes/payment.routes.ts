import { Router } from 'express';
import * as paymentController from '../controllers/payment.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types/enums';
import { validate, createPaymentSchema } from '../utils/validation';

const router = Router();

router.post(
  '/:id/payments',
  authenticate,
  authorize(UserRole.MECHANIC),
  validate(createPaymentSchema),
  paymentController.createPayment
);
router.get(
  '/:id/payments',
  authenticate,
  paymentController.getPaymentsByServiceRecord
);

export default router;

