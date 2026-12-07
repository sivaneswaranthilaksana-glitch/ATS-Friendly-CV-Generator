import { evaluateAtsReadiness } from '../services/atsService.js';
import { analyseJobMatch } from '../services/nlpClient.js';
import { generateContentSuggestion } from '../services/aiService.js';
import { findOwnedCv } from './cvController.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import {
  aiSuggestSchema,
  atsCheckSchema,
  jobMatchSchema,
} from '../utils/validators.js';

async function resolveTargetCv(body, userId) {
  if (body.cvData) return body.cvData;
  if (body.cvId) return await findOwnedCv(body.cvId, userId);
  throw new AppError('Provide either cvData or cvId to analyse.', 400);
}

export const runAtsCheck = asyncHandler(async (req, res) => {
  const payload = atsCheckSchema.parse(req.body);
  const cv = await resolveTargetCv(payload, req.user._id);
  const result = evaluateAtsReadiness(cv);

  res.json({
    success: true,
    ...result,
  });
});

export const runJobMatch = asyncHandler(async (req, res) => {
  const payload = jobMatchSchema.parse(req.body);
  const cv = await resolveTargetCv(payload, req.user._id);
  const result = await analyseJobMatch({
    cv,
    jobDescription: payload.jobDescription,
  });

  res.json({
    success: true,
    ...result,
  });
});

export const requestAiSuggestion = asyncHandler(async (req, res) => {
  const payload = aiSuggestSchema.parse(req.body);
  const result = await generateContentSuggestion(payload);

  res.json({
    success: true,
    ...result,
  });
});
