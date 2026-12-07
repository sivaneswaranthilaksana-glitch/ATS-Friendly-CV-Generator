import Anthropic from '@anthropic-ai/sdk';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

const SYSTEM_PROMPT = `You are an expert career editor helping ICT undergraduates and fresh graduates improve the clarity, grammar, and professional tone of their CV text.

STRICT FACTUAL INTEGRITY RULES (MUST NEVER BE VIOLATED):
1. Use ONLY the facts, technologies, roles, dates, and outcomes explicitly present in the user's input text.
2. NEVER invent, guess, or add:
   - New skills, programming languages, frameworks, or tools
   - Qualifications, degrees, or certifications
   - Job titles, company names, or dates
   - New responsibilities or project outcomes not stated by the user
   - Numerical achievements, percentages, user counts, or performance metrics not present in the input
3. Improve only grammar, sentence structure, conciseness, clarity, and professional phrasing.
4. Keep the length appropriate for an ATS-friendly single-column CV (no emojis, no decorative symbols, no markdown headings).
5. Return ONLY the rewritten text itself — no preamble, no quotes, no commentary.`;

function buildUserPrompt({ fieldType, text, contextLabel }) {
  const fieldNames = {
    summary: 'Professional Summary',
    project: 'Academic Project Description',
    experience: 'Work Experience Description',
  };

  const label = fieldNames[fieldType] || 'CV Section';
  const contextLine = contextLabel ? `Context title (do not embellish): ${contextLabel}\n` : '';

  return `${contextLine}Section type: ${label}
Original user text:
"""
${text}
"""

Rewrite the original user text to be clearer, grammatically correct, concise, and professional while strictly preserving only the facts stated above.`;
}

export function detectPotentialFabrications(original, suggestion) {
  const warnings = [];
  const numberPattern = /\b\d+(?:\.\d+)?(?:%|\b)/g;
  const origNumbers = new Set(original.match(numberPattern) || []);
  const suggNumbers = suggestion.match(numberPattern) || [];
  const newNumbers = suggNumbers.filter((n) => !origNumbers.has(n));

  if (newNumbers.length > 0) {
    warnings.push(
      `Notice: The suggestion contains numbers (${newNumbers.join(', ')}) not detected in your original text. Verify accuracy before accepting.`,
    );
  }
  return warnings;
}

async function callAnthropic(userPrompt) {
  if (!env.anthropicApiKey) {
    throw new AppError(
      'ANTHROPIC_API_KEY is not configured in backend/.env. Add your API key to use AI suggestions.',
      503,
    );
  }
  const client = new Anthropic({ apiKey: env.anthropicApiKey });
  const message = await client.messages.create({
    model: env.anthropicModel,
    max_tokens: 450,
    temperature: 0.2,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userPrompt }],
  });

  const block = message.content?.find((item) => item.type === 'text');
  return (block?.text || '').trim();
}

async function callOpenAI(userPrompt) {
  if (!env.openaiApiKey) {
    throw new AppError(
      'OPENAI_API_KEY is not configured in backend/.env.',
      503,
    );
  }
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.openaiApiKey}`,
    },
    body: JSON.stringify({
      model: env.openaiModel,
      temperature: 0.2,
      max_tokens: 450,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!res.ok) {
    throw new AppError('OpenAI API request failed.', 502);
  }
  const data = await res.json();
  return (data.choices?.[0]?.message?.content || '').trim();
}

async function callGemini(userPrompt) {
  if (!env.geminiApiKey) {
    throw new AppError(
      'GEMINI_API_KEY is not configured in backend/.env.',
      503,
    );
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    env.geminiModel,
  )}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 450 },
    }),
  });
  if (!res.ok) {
    throw new AppError('Gemini API request failed.', 502);
  }
  const data = await res.json();
  return (data.candidates?.[0]?.content?.parts?.[0]?.text || '').trim();
}

export async function generateContentSuggestion({ fieldType, text, contextLabel }) {
  const userPrompt = buildUserPrompt({ fieldType, text, contextLabel });

  let suggestion = '';
  const provider = env.llmProvider;

  if (provider === 'anthropic') {
    suggestion = await callAnthropic(userPrompt);
  } else if (provider === 'openai') {
    suggestion = await callOpenAI(userPrompt);
  } else if (provider === 'gemini') {
    suggestion = await callGemini(userPrompt);
  } else {
    throw new AppError(`Unsupported LLM_PROVIDER: ${provider}`, 500);
  }

  if (!suggestion) {
    throw new AppError('The AI service returned an empty suggestion. Please try again.', 502);
  }

  // Strip surrounding quotation marks if the model added them
  suggestion = suggestion.replace(/^["']|["']$/g, '').trim();

  const warnings = detectPotentialFabrications(text, suggestion);

  return {
    provider,
    originalText: text,
    suggestedText: suggestion,
    warnings,
    reviewNotice: 'Review every statement for accuracy before accepting into your CV.',
  };
}
