import mongoose from 'mongoose';
import { env } from './env.js';

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Returns the current Mongoose connection status without exposing credentials.
 */
export function getDBStatus() {
  const { readyState, name, host } = mongoose.connection;
  return {
    status: READY_STATES[readyState] || 'unknown',
    readyState,
    dbName: readyState === 1 ? name : null,
    host: readyState === 1 ? host : null,
  };
}

/**
 * Connects to MongoDB via Mongoose.
 * In production, connection failure throws to fail fast; in development,
 * returns status so the health endpoint can report degraded state clearly.
 */
export async function connectDB() {
  mongoose.set('strictQuery', true);

  try {
    const conn = await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[DB] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return { connected: true, status: getDBStatus() };
  } catch (error) {
    console.error(`[DB] MongoDB connection failed: ${error.message}`);
    if (env.isProduction) {
      throw error;
    }
    return { connected: false, error: error.message, status: getDBStatus() };
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('[DB] MongoDB disconnected');
  }
}
