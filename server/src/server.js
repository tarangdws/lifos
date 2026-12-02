import http from 'node:http';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { connectRedis, redis } from './config/redis.js';
import { createApp } from './app.js';
import { startReminderWorker, stopReminderWorker } from './queues/workers/reminder.worker.js';

let server;

async function bootstrap() {
  await connectDB();
  await connectRedis();
  startReminderWorker();

  const app = createApp();
  server = http.createServer(app);

  server.listen(env.PORT, () => {
    console.log(`🚀 LIFOS server running in ${env.NODE_ENV} mode on http://localhost:${env.PORT}`);
  });
}

async function shutdown(signal) {
  console.log(`\n🛑 Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await stopReminderWorker();
      await mongoose.connection.close();
      if (redis.status === 'ready') {
        await redis.quit();
      }
      console.log('👋 LIFOS server stopped cleanly.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

bootstrap().catch((err) => {
  console.error('❌ Failed to start LIFOS server:', err);
  process.exit(1);
});
