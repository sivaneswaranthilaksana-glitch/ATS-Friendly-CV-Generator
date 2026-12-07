import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import cvRoutes from './routes/cvRoutes.js';
import analysisRoutes from './routes/analysisRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp({ beforeRoutes } = {}) {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  if (beforeRoutes) {
    app.use(beforeRoutes);
  }

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      status: 'ok',
      service: 'ats-cv-generator-backend',
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/cvs', cvRoutes);
  app.use('/api', analysisRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
