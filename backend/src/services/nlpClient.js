import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

export function buildCvTextForNlp(cv) {
  const parts = [];
  if (cv.summary) parts.push(cv.summary);

  if (Array.isArray(cv.skills) && cv.skills.length > 0) {
    parts.push(`Skills: ${cv.skills.join(', ')}`);
  }

  for (const edu of cv.education || []) {
    parts.push([edu.degree, edu.fieldOfStudy, edu.institution, edu.description].filter(Boolean).join(' '));
  }

  for (const proj of cv.projects || []) {
    parts.push(
      [proj.title, proj.role, (proj.technologies || []).join(' '), proj.description]
        .filter(Boolean)
        .join(' '),
    );
  }

  for (const exp of cv.experience || []) {
    parts.push([exp.jobTitle, exp.company, exp.description].filter(Boolean).join(' '));
  }

  for (const cert of cv.certifications || []) {
    parts.push([cert.name, cert.issuer].filter(Boolean).join(' '));
  }

  return parts.join('\n').trim();
}

export async function analyseJobMatch({ cv, jobDescription }) {
  const cvText = buildCvTextForNlp(cv);
  const endpoint = `${env.nlpServiceUrl.replace(/\/$/, '')}/analyse`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cv_text: cvText,
        cv_skills: cv.skills || [],
        job_description: jobDescription,
      }),
      signal: AbortSignal.timeout(10000),
    });
  } catch (err) {
    throw new AppError(
      `Python NLP service is unreachable at ${env.nlpServiceUrl}. Start the NLP service and try again.`,
      502,
      { cause: err.message },
    );
  }

  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    throw new AppError('NLP service failed to analyse the job description.', 502, {
      status: response.status,
      body: bodyText.slice(0, 300),
    });
  }

  const data = await response.json();
  return {
    matchPercentage: data.match_percentage,
    matchedCount: data.matched_count,
    totalKeywords: data.total_keywords,
    matchedKeywords: data.matched_keywords || [],
    missingKeywords: data.missing_keywords || [],
    suggestedTerms: data.suggested_terms || [],
    disclaimer:
      'Paste a job advertisement. The score is an estimate to support CV customisation, not a shortlisting prediction.',
  };
}
