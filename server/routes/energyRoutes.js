import express from 'express';
import { getRealtimeEnergyMetrics, getHistoricalTelemetry } from '../controllers/energyController.js';
import { authenticateJWT } from '../middleware/auth.js';

const router = express.Router();

router.get('/realtime', authenticateJWT, getRealtimeEnergyMetrics);
router.get('/telemetry', authenticateJWT, getHistoricalTelemetry);

export default router;
