import { Router } from 'express';
import * as serviceRecordController from '../controllers/service-record.controller';
import * as partController from '../controllers/part.controller';
import * as paymentController from '../controllers/payment.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types/enums';
import { validate, createServiceRecordSchema, updateServiceRecordSchema, addPartToServiceRecordSchema, createPaymentSchema } from '../utils/validation';

const router = Router();

// Customer routes (must come before /:id routes to avoid route conflicts)
router.get(
  '/customer/service-records',
  authenticate,
  authorize(UserRole.CUSTOMER),
  serviceRecordController.getCustomerServiceRecords
);
router.get(
  '/customer/service-records/:id',
  authenticate,
  authorize(UserRole.CUSTOMER),
  serviceRecordController.getCustomerServiceRecordById
);

// Mechanic routes
router.post(
  '/',
  authenticate,
  authorize(UserRole.MECHANIC),
  validate(createServiceRecordSchema),
  serviceRecordController.createServiceRecord
);
router.get('/', authenticate, authorize(UserRole.MECHANIC), serviceRecordController.getServiceRecords);

// Parts for service records (must come before /:id routes)
router.post(
  '/:id/parts',
  authenticate,
  authorize(UserRole.MECHANIC),
  validate(addPartToServiceRecordSchema),
  partController.addPartToServiceRecord
);
router.delete(
  '/:id/parts/:lineId',
  authenticate,
  authorize(UserRole.MECHANIC),
  partController.removePartFromServiceRecord
);

// Payments for service records (must come before /:id routes)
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

// Service record CRUD operations (must come last)
router.get('/:id', authenticate, authorize(UserRole.MECHANIC), serviceRecordController.getServiceRecordById);
router.put(
  '/:id',
  authenticate,
  authorize(UserRole.MECHANIC),
  validate(updateServiceRecordSchema),
  serviceRecordController.updateServiceRecord
);
router.delete('/:id', authenticate, authorize(UserRole.MECHANIC), serviceRecordController.deleteServiceRecord);

export default router;

