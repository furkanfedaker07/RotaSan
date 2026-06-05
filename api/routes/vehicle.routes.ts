import { Router } from 'express';
import * as vehicleController from '../controllers/vehicle.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { UserRole } from '../types/enums';
import { validate, createVehicleSchema } from '../utils/validation';

const router = Router();

// Mechanics can create vehicles for customers
router.post(
  '/',
  authenticate,
  authorize(UserRole.MECHANIC),
  validate(createVehicleSchema),
  vehicleController.createVehicle
);
// Mechanics can list all vehicles
router.get('/', authenticate, authorize(UserRole.MECHANIC), vehicleController.getVehicles);
// Mechanics can update vehicle brand and model (must come before GET /:id to avoid route conflicts)
router.put('/:id', authenticate, authorize(UserRole.MECHANIC), vehicleController.updateVehicle);
router.get('/:id', authenticate, vehicleController.getVehicleById);

export default router;

