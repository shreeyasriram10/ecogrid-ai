import express from 'express';
import { getBatteryStatus, runBatteryOptimization, updateBatteryParameters } from '../controllers/batteryController.js';
import { authenticateJWT, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/status', authenticateJWT, getBatteryStatus);
router.post('/optimize', authenticateJWT, runBatteryOptimization);
router.put('/settings', authenticateJWT, authorizeRoles('Grid Engineer', 'Utility Admin'), updateBatteryParameters);

export default router;
