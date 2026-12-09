
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend/.env first, falling back to root .env.
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';

const configuredJwtSecret = process.env.JWT_SECRET;

if (
  nodeEnv === 'production' &&
  (!configuredJwtSecret || configuredJwtSecret.length < 32)
) {
  throw new Error(
    'Production requires a JWT_SECRET containing at least 32 characters.'
  );
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,

  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',

  mongodbUri:
    process.env.MONGODB_URI ||
    'mongodb://127.0.0.1:27017/ats_cv_generator',

  jwtSecret:
    configuredJwtSecret || 'dev_secret_change_before_production',

  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  nlpServiceUrl:
    process.env.NLP_SERVICE_URL || 'http://127.0.0.1:8000',

  // Gemini is now the default AI provider
  llmProvider: (process.env.LLM_PROVIDER || 'gemini').toLowerCase(),

  // Anthropic
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || '',
  anthropicModel:
    process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514',

  // OpenAI
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',

  // Google Gemini
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel:
    process.env.GEMINI_MODEL || 'gemini-2.5-flash',
};
