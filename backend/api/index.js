import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';

const app = createApp();

export default async function handler(req, res) {
  try {
    await connectDatabase();
  } catch (error) {
    console.error('Failed to connect to the database for a Vercel request:', error.message);
    return res.status(503).json({
      success: false,
      message: 'Database unavailable',
    });
  }

  return app(req, res);
}
