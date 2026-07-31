import express from 'express';
import { getGridStatus, dismissAlert } from '../controllers/gridController.js';
import { authenticateJWT, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.get('/status', authenticateJWT, getGridStatus);
router.delete('/alerts/:alertId', authenticateJWT, authorizeRoles('Grid Engineer', 'Utility Admin'), dismissAlert);

export default router;
