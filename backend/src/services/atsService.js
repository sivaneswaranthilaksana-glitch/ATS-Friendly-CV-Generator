const EMOJI_OR_DECORATIVE_REGEX =
  /[\p{Extended_Pictographic}★☆✓✔✕✖✗✘✦✧❖➢➤➔➜]/u;

const STANDARD_HEADINGS = [
  'Summary',
  'Education',
  'Skills',
  'Projects',
  'Experience',
  'Certifications',
];

function collectCvStrings(cv) {
  const strings = [];
  const p = cv.personalInfo || {};
  strings.push(p.fullName, p.email, p.phone, p.location, p.linkedin, p.github, p.portfolio);
  strings.push(cv.summary);
  (cv.skills || []).forEach((s) => strings.push(s));
  (cv.education || []).forEach((e) =>
    strings.push(e.institution, e.degree, e.fieldOfStudy, e.gpaOrGrade, e.description),
  );
  (cv.projects || []).forEach((pr) =>
    strings.push(pr.title, pr.role, ...(pr.technologies || []), pr.description),
  );
  (cv.experience || []).forEach((ex) =>
    strings.push(ex.jobTitle, ex.company, ex.location, ex.description),
  );
  (cv.certifications || []).forEach((c) => strings.push(c.name, c.issuer, c.credentialId));
  return strings.filter((v) => typeof v === 'string' && v.trim().length > 0);
}

/**
 * Evaluates a CV against transparent, rule-based ATS readiness checks.
 * Guidance only — does not claim to replicate proprietary employer ATS ranking.
 */
export function evaluateAtsReadiness(cv) {
  const personal = cv.personalInfo || {};
  const summary = (cv.summary || '').trim();
  const education = cv.education || [];
  const skills = (cv.skills || []).filter((s) => s && s.trim().length > 0);
  const projects = cv.projects || [];
  const experience = cv.experience || [];
  const certifications = cv.certifications || [];

  const hasName = Boolean((personal.fullName || '').trim());
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((personal.email || '').trim());
  const hasPhone = (personal.phone || '').trim().length >= 7;
  const hasLocation = Boolean((personal.location || '').trim());

  const checks = [];

  // 1. Contact details (Weight: 20)
  if (hasName && hasEmail && hasPhone) {
    checks.push({
      id: 'contact_details',
      title: 'Contact details',
      status: 'pass',
      weight: 20,
      message: hasLocation
        ? 'Name, email, phone, and location are present.'
        : 'Email and phone are present. Consider adding a city/country location.',
      recommendation: hasLocation
        ? null
        : 'Add your city and country (e.g., Colombo, Sri Lanka) to help local recruiters.',
    });
  } else {
    const missing = [];
    if (!hasName) missing.push('full name');
    if (!hasEmail) missing.push('valid email');
    if (!hasPhone) missing.push('phone number');
    checks.push({
      id: 'contact_details',
      title: 'Contact details',
      status: 'warning',
      weight: 20,
      message: `Missing or incomplete: ${missing.join(', ')}.`,
      recommendation:
        'Include your full name, a professional email address, and a valid phone number at the top of your CV.',
    });
  }

  // 2. Standard headings (Weight: 15)
  const activeHeadings = [];
  if (summary) activeHeadings.push('Summary');
  if (education.length > 0) activeHeadings.push('Education');
  if (skills.length > 0) activeHeadings.push('Skills');
  if (projects.length > 0) activeHeadings.push('Projects');
  if (experience.length > 0) activeHeadings.push('Experience');
  if (certifications.length > 0) activeHeadings.push('Certifications');

  const hasCoreHeadings =
    activeHeadings.includes('Education') &&
    activeHeadings.includes('Skills') &&
    (activeHeadings.includes('Projects') || activeHeadings.includes('Experience'));

  checks.push({
    id: 'standard_headings',
    title: 'Standard headings',
    status: hasCoreHeadings ? 'pass' : 'warning',
    weight: 15,
    message:
      activeHeadings.length > 0
        ? `Uses ${activeHeadings.join(', ')}.`
        : 'No standard CV sections are populated yet.',
    recommendation: hasCoreHeadings
      ? null
      : 'Populate at least Summary, Education, Skills, and Projects or Experience so standard ATS headings are present.',
  });

  // 3. Single-column layout compliance (Weight: 15)
  checks.push({
    id: 'single_column_layout',
    title: 'Single-column layout',
    status: 'pass',
    weight: 15,
    message: 'No tables, columns or graphics are used.',
    recommendation: null,
  });

  // 4. Professional summary presence and length (Weight: 15)
  const summaryLen = summary.length;
  const summaryValid = summaryLen >= 60 && summaryLen <= 600;
  let summaryMsg = 'Keep the summary between about 60 and 600 characters.';
  let summaryRec = null;
  if (summaryLen === 0) {
    summaryMsg = 'Professional summary is missing.';
    summaryRec = 'Add a concise 2–3 sentence summary (60–600 characters) stating your degree focus and core technical skills.';
  } else if (summaryLen < 60) {
    summaryMsg = `Summary is quite short (${summaryLen} characters). Keep the summary between about 60 and 600 characters.`;
    summaryRec = 'Expand your summary slightly to mention your academic focus, key technologies, and target role.';
  } else if (summaryLen > 600) {
    summaryMsg = `Summary is very long (${summaryLen} characters). Keep the summary between about 60 and 600 characters.`;
    summaryRec = 'Trim your summary to 2–4 concise sentences so recruiters and ATS parsers capture key details quickly.';
  }
  checks.push({
    id: 'summary_length',
    title: 'Summary length',
    status: summaryValid ? 'pass' : 'warning',
    weight: 15,
    message: summaryMsg,
    recommendation: summaryRec,
  });

  // 5. Important sections populated (Weight: 15)
  const missingImportant = [];
  if (education.length === 0) missingImportant.push('Education');
  if (skills.length < 3) missingImportant.push('Technical Skills (at least 3)');
  if (projects.length === 0 && experience.length === 0) {
    missingImportant.push('Academic Projects or Work Experience');
  }
  checks.push({
    id: 'important_sections',
    title: 'Core section completeness',
    status: missingImportant.length === 0 ? 'pass' : 'warning',
    weight: 15,
    message:
      missingImportant.length === 0
        ? 'Education, technical skills, and project/experience entries are populated.'
        : `Incomplete important sections: ${missingImportant.join(', ')}.`,
    recommendation:
      missingImportant.length === 0
        ? null
        : 'ICT internship/graduate CVs should list your degree, relevant technical skills, and academic projects.',
  });

  // 6. Plain characters (Weight: 10)
  const allStrings = collectCvStrings(cv);
  const flaggedText = allStrings.find((text) => EMOJI_OR_DECORATIVE_REGEX.test(text));
  checks.push({
    id: 'plain_characters',
    title: 'Plain characters',
    status: flaggedText ? 'warning' : 'pass',
    weight: 10,
    message: flaggedText
      ? 'Detected emojis or decorative symbols that some ATS parsers misread.'
      : 'No emoji or decorative symbols found.',
    recommendation: flaggedText
      ? 'Replace emojis, stars, or special Unicode icons with plain ASCII letters and standard hyphens.'
      : null,
  });

  // 7. Project & experience description clarity (Weight: 10)
  const entriesWithDescriptions = [...projects, ...experience];
  const briefEntries = entriesWithDescriptions.filter(
    (item) => (item.description || '').trim().length < 25,
  );
  const hasEntries = entriesWithDescriptions.length > 0;
  const descriptionsGood = hasEntries && briefEntries.length === 0;
  checks.push({
    id: 'description_clarity',
    title: 'Project & experience descriptions',
    status: descriptionsGood ? 'pass' : 'warning',
    weight: 10,
    message: !hasEntries
      ? 'No project or work experience descriptions to evaluate yet.'
      : descriptionsGood
        ? 'All project and work experience entries include clear descriptions.'
        : `${briefEntries.length} project/experience entry has a very short or empty description.`,
    recommendation: descriptionsGood
      ? null
      : 'Describe what you built or did, the tools used, and your role in at least 1–2 clear sentences.',
  });

  const totalWeight = checks.reduce((sum, c) => sum + c.weight, 0);
  const earnedWeight = checks
    .filter((c) => c.status === 'pass')
    .reduce((sum, c) => sum + c.weight, 0);

  const score = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  return {
    score,
    passedCount: checks.filter((c) => c.status === 'pass').length,
    warningCount: checks.filter((c) => c.status === 'warning').length,
    totalChecks: checks.length,
    standardHeadings: STANDARD_HEADINGS,
    disclaimer:
      "Rule-based checks, weighted by importance. Guidance, not a guarantee for every employer's ATS.",
    checks,
  };
}
