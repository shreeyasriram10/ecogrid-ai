import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config/config.js';
import { configureSecurityHeaders, sanitizeInput } from './middleware/security.js';
import { rateLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import { db } from './database/db.js';

import authRoutes from './routes/authRoutes.js';
import energyRoutes from './routes/energyRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import batteryRoutes from './routes/batteryRoutes.js';
import gridRoutes from './routes/gridRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Core Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(configureSecurityHeaders);
app.use(sanitizeInput);
app.use(rateLimiter({ windowMs: 15 * 60 * 1000, max: 500 }));

// Static Asset Serving (Frontend Client)
app.use(express.static(path.join(__dirname, '../client')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/energy', energyRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/battery', batteryRoutes);
app.use('/api/grid', gridRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ONLINE',
    platform: '⚡ EcoGrid AI - Renewable Energy Optimization SaaS Platform',
    version: '1.0.0-PROD',
    timestamp: new Date().toISOString()
  });
});

// Fallback to index.html for SPA Single Page Application navigation
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Process safety & crash prevention
process.on('uncaughtException', (err) => {
  console.error('[EcoGrid Critical Exception]:', err.message);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[EcoGrid Unhandled Rejection]:', reason);
});

// Central Error Middleware
app.use(errorHandler);

// Connect DB & Start Server
db.connect().then(() => {
  const server = app.listen(config.port, () => {
    console.log(`\n==================================================`);
    console.log(`⚡ EcoGrid AI Platform Running On: http://localhost:${config.port}`);
    console.log(`🌍 Environment: ${config.nodeEnv}`);
    console.log(`==================================================\n`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n❌ Port ${config.port} is in use. Please terminate existing process or set PORT env variable.\n`);
    } else {
      console.error(`\n❌ Server error:`, err.message);
    }
  });
});

