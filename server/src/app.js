import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { corsOptions } from './config/cors.js';
import { env } from './config/env.js';
import { getDBStatus } from './config/db.js';
import { getRedisStatus } from './config/redis.js';
import { ApiResponse } from './utils/ApiResponse.js';
import { asyncHandler } from './utils/asyncHandler.js';
import { createRateLimiter } from './middlewares/rateLimit.middleware.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import authRoutes from './modules/auth/auth.routes.js';
import userRoutes from './modules/users/user.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import searchRoutes from './modules/search/search.routes.js';
import taskRoutes from './modules/tasks/task.routes.js';
import noteRoutes from './modules/notes/note.routes.js';
import habitRoutes from './modules/habits/habit.routes.js';
import goalRoutes from './modules/goals/goal.routes.js';
import notificationRoutes from './modules/notifications/notification.routes.js';
import reminderRoutes from './modules/reminders/reminder.routes.js';
import eventRoutes from './modules/events/event.routes.js';
import financeRoutes from './modules/finance/finance.routes.js';
import syncRoutes from './modules/sync/sync.routes.js';
import aiRoutes from './modules/ai/ai.routes.js';
import fileRoutes from './modules/files/file.routes.js';
import infoRoutes from './modules/info/info.routes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security & parsing middleware
  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());

  // Global API rate limiter
  app.use('/api/v1', createRateLimiter());

  // Health check endpoint
  app.get(
    '/api/v1/health',
    asyncHandler(async (req, res) => {
      const dbStatus = getDBStatus();
      const redisStatus = await getRedisStatus();

      return ApiResponse.send(res, 200, 'LIFOS API is healthy', {
        service: 'lifos-api',
        version: '1.0.0',
        environment: env.NODE_ENV,
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
        dependencies: {
          mongodb: dbStatus,
          redis: redisStatus,
        },
      });
    })
  );

  // Feature routes
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/users', userRoutes);
  app.use('/api/v1/dashboard', dashboardRoutes);
  app.use('/api/v1/search', searchRoutes);
  app.use('/api/v1/tasks', taskRoutes);
  app.use('/api/v1/notes', noteRoutes);
  app.use('/api/v1/habits', habitRoutes);
  app.use('/api/v1/goals', goalRoutes);
  app.use('/api/v1/notifications', notificationRoutes);
  app.use('/api/v1/reminders', reminderRoutes);
  app.use('/api/v1/events', eventRoutes);
  app.use('/api/v1/finance', financeRoutes);
  app.use('/api/v1/sync', syncRoutes);
  app.use('/api/v1/ai', aiRoutes);
  app.use('/api/v1/files', fileRoutes);
  app.use('/api/v1/info', infoRoutes);

  // Error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
