import express from 'express';
import { loginUser, registerUser, getCurrentUserProfile, getAllUsers, updateUserRole } from '../controllers/authController.js';
import { authenticateJWT, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', loginUser);
router.post('/register', registerUser);
router.get('/me', authenticateJWT, getCurrentUserProfile);
router.get('/users', authenticateJWT, getAllUsers);
router.put('/role', authenticateJWT, authorizeRoles('Utility Admin'), updateUserRole);

export default router;

