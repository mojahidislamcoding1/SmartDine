import { Server } from 'socket.io';
import { env } from './env.js';

let ioInstance = null;

/**
 * Builds a tenant-scoped Socket.IO room identifier to prevent cross-restaurant leaks.
 */
export function getTenantRoom(restaurantId, channel) {
  if (!restaurantId || !channel) {
    throw new Error('restaurantId and channel are required to build a tenant room');
  }
  return `restaurant:${String(restaurantId)}:${channel}`;
}

/**
 * Initializes Socket.IO on the HTTP server.
 * Tenant room joining and role authentication will be wired in Phase 6.
 */
export function initSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    if (env.nodeEnv !== 'test') {
      console.log(`[Socket] Client connected: ${socket.id}`);
    }

    socket.on('disconnect', (reason) => {
      if (env.nodeEnv !== 'test') {
        console.log(`[Socket] Client disconnected: ${socket.id} (${reason})`);
      }
    });
  });

  return ioInstance;
}

export function getIO() {
  if (!ioInstance) {
    throw new Error('Socket.IO has not been initialized');
  }
  return ioInstance;
}
