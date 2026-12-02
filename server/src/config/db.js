import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connect to MongoDB Atlas using Mongoose.
 */
export async function connectDB() {
  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`✅ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

/**
 * Check MongoDB connection health.
 * @returns {'connected' | 'disconnected' | 'connecting' | 'disconnecting'}
 */
export function getDBStatus() {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  return states[mongoose.connection.readyState] || 'unknown';
}
