import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';

const app = createApp({
  beforeRoutes: async (_req, _res, next) => {
    try {
      await connectDatabase();
      next();
    } catch (error) {
      next(error);
    }
  },
});

export default app;