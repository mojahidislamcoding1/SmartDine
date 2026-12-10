import { Router } from 'express';
import { getDBStatus } from '../config/db.js';
import { env } from '../config/env.js';
import authRoutes from '../modules/auth/auth.routes.js';
import restaurantRoutes from '../modules/restaurants/restaurant.routes.js';
import staffRoutes from '../modules/staff/staff.routes.js';
import { ApiResponse } from '../utils/ApiResponse.js';

const router = Router();

/**
 * GET /api/v1/health
 * Reports API uptime and live MongoDB connection state.
 */
router.get('/health', (_req, res) => {
  const database = getDBStatus();
  const isHealthy = database.status === 'connected';

  const payload = {
    service: 'SmartDine API',
    architecture: 'modular-monolith-multi-tenant',
    environment: env.nodeEnv,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database,
  };

  const statusCode = isHealthy ? 200 : 503;
  const message = isHealthy
    ? 'SmartDine API and MongoDB are healthy'
    : 'SmartDine API is running, but MongoDB is not connected';

  res.status(statusCode).json(new ApiResponse(statusCode, payload, message));
});

router.use('/auth', authRoutes);
router.use('/restaurants', restaurantRoutes);
router.use('/staff', staffRoutes);

export default router;
