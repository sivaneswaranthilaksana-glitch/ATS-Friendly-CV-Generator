import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';

const app = createApp();

async function start() {
  try {
    await connectDatabase();
    const server = app.listen(env.port, () => {
      console.log(`Backend API listening on http://localhost:${env.port}`);
    });

    const shutdown = async () => {
      console.log('Shutting down gracefully...');
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Failed to start backend server:', err.message);
    process.exit(1);
  }
}

start();
