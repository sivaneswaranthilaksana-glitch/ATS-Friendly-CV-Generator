import express from 'express';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';

const app = express();

const api = createApp();

let connectionPromise = null;

// Connect to MongoDB before processing API requests
app.use(async (req, res, next) => {
  try {
    if (!connectionPromise) {
      connectionPromise = connectDatabase().catch((error) => {
        connectionPromise = null;
        throw error;
      });
    }

    await connectionPromise;
    next();
  } catch (error) {
    next(error);
  }
});

// Use existing API routes
app.use(api);

// Export Express application for Vercel
export default app;