import { Router } from 'express';
import * as exportController from '../controllers/export.controller';

const router = Router();

/**
 * @route   GET /api/export/all
 * @desc    Export all database tables to Excel
 * @access  Public (gerekirse auth middleware eklenebilir)
 */
router.get('/all', exportController.exportAllData);

export default router;


