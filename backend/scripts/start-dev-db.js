import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, '../.mongodb-data');

fs.mkdirSync(dbPath, { recursive: true });

const mongod = await MongoMemoryServer.create({
  instance: {
    port: 27017,
    ip: '127.0.0.1',
    dbName: 'ats_cv_generator',
    dbPath,
    storageEngine: 'wiredTiger',
  },
});

const uri = mongod.getUri('ats_cv_generator');
console.log(`Dev MongoDB listening at ${uri}`);

const shutdown = async () => {
  console.log('Stopping Dev MongoDB...');
  await mongod.stop();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
