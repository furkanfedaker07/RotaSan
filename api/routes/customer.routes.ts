import { Router } from 'express';
import * as customerController from '../controllers/customer.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types/enums';
import { validate, createCustomerVehicleSchema } from '../utils/validation';

const router = Router();

router.get('/me', authenticate, authorize(UserRole.CUSTOMER), customerController.getMe);
router.get('/me/vehicles', authenticate, authorize(UserRole.CUSTOMER), customerController.getMyVehicles);
router.post(
  '/me/vehicles',
  authenticate,
  authorize(UserRole.CUSTOMER),
  validate(createCustomerVehicleSchema),
  customerController.createMyVehicle
);
router.delete('/me/vehicles/:id', authenticate, authorize(UserRole.CUSTOMER), customerController.deleteMyVehicle);
// Mechanic and Customer can list all customers (for vehicle assignment)
router.get('/list', authenticate, authorize(UserRole.MECHANIC, UserRole.CUSTOMER), customerController.getCustomersList);
// Mechanic can get customer vehicles by customerId
router.get('/:customerId/vehicles', authenticate, authorize(UserRole.MECHANIC), customerController.getCustomerVehiclesByCustomerId);

export default router;

