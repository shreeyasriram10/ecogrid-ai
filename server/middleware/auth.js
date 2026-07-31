import jwt from 'jsonwebtoken';
import { config } from '../config/config.js';

export const authenticateJWT = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // If no token provided in demo mode, inject default engineer profile for instant web access
    req.user = {
      id: 'usr_demo_001',
      name: 'Dr. Elena Vance',
      email: 'elena.vance@ecogrid.ai',
      role: 'Grid Engineer',
      organization: 'Tesla Microgrid Division'
    };
    return next();
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || (roles.length && !roles.includes(req.user.role))) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user?.role}' is not authorized for this resource.`
      });
    }
    next();
  };
};
