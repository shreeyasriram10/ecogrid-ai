import express from 'express';
import { runCustomForecastScenario } from '../controllers/aiController.js';
import { authenticateJWT } from '../middleware/auth.js';

const router = express.Router();

router.post('/forecast', authenticateJWT, runCustomForecastScenario);

export default router;
