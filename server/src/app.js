import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import apiV1Routes from './routes/index.js';
import { globalErrorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    })
  );

  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/', (_req, res) => {
    res.json({
      name: 'SmartDine SaaS API',
      version: '0.1.0',
      health: '/api/v1/health',
    });
  });

  app.use('/api/v1', apiV1Routes);

  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
}
