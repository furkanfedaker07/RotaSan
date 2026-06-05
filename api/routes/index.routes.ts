import { Router } from 'express';
import authRoutes from './auth.routes';
import customerRoutes from './customer.routes';
import mechanicRoutes from './mechanic.routes';
import vehicleRoutes from './vehicle.routes';
import serviceRecordRoutes from './service-record.routes';
import partRoutes from './part.routes';
import exportRoutes from './export.routes';
import { prisma } from '../utils/prisma';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
router.use('/auth', authRoutes);
router.use('/customers', customerRoutes);
router.use('/mechanics', mechanicRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/service-records', serviceRecordRoutes);
router.use('/parts', partRoutes);
router.use('/export', exportRoutes);
// Payment routes are handled within service-record routes as /:id/payments

// Helper routes for dropdowns
router.get('/brands', async (req, res) => {
  try {
    const brands = await prisma.brand.findMany({
      orderBy: { name: 'asc' },
    });
    res.json(brands);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch brands' });
  }
});

router.get('/service-types', async (req, res) => {
  try {
    const serviceTypes = await prisma.serviceType.findMany({
      orderBy: { name: 'asc' },
    });
    res.json(serviceTypes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch service types' });
  }
});

// Moved to customer.routes.ts with authentication

export default router;

