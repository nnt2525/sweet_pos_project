/**
 * server.ts — Entry Point
 * Sweet Shop API — Express.js Server
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';

import routes from './routes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { generalLimiter } from './middleware/rateLimiter';

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================================
// Security Middleware
// ============================================================
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow serving images
}));

// ============================================================
// CORS
// ============================================================
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ============================================================
// Body Parser
// ============================================================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ============================================================
// Request Logger
// ============================================================
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ============================================================
// Rate Limiting
// ============================================================
app.use(generalLimiter);

// ============================================================
// Static Files — serve uploaded images
// ============================================================
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// ============================================================
// API Routes
// ============================================================
app.use('/api', routes);

// ============================================================
// Error Handlers
// ============================================================
app.use(notFoundHandler);
app.use(errorHandler);

// ============================================================
// Start Server
// ============================================================
app.listen(PORT, () => {
  console.log('\n🍰 ================================');
  console.log(`🚀 Sweet Shop API started!`);
  console.log(`📍 Port: ${PORT}`);
  console.log(`🌍 ENV: ${process.env.NODE_ENV}`);
  console.log(`🔗 URL: http://localhost:${PORT}/api`);
  console.log(`❤️  Health: http://localhost:${PORT}/api/health`);
  console.log('================================\n');
});

export default app;
