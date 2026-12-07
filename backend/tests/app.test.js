import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateAtsReadiness } from '../src/services/atsService.js';
import { detectPotentialFabrications } from '../src/services/aiService.js';
import { generateCvPdfBuffer } from '../src/services/pdfExportService.js';
import { generateCvDocxBuffer } from '../src/services/docxExportService.js';
import { buildCvTextForNlp } from '../src/services/nlpClient.js';
import {
  aiSuggestSchema,
  cvPayloadSchema,
  jobMatchSchema,
  registerSchema,
} from '../src/utils/validators.js';
import { Duplex } from 'node:stream';
import { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from '../src/app.js';

function invokeApp(app, method, url, body = null) {
  return new Promise((resolve, reject) => {
    const socket = new Duplex({
      read() {},
      write(_chunk, _encoding, cb) {
        cb();
      },
    });
    const req = new IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.headers = { host: 'localhost' };

    const rawChunks = [];
    const res = new ServerResponse(req);
    res.assignSocket(socket);
    const originalWrite = res.write.bind(res);
    const originalEnd = res.end.bind(res);

    res.write = (chunk, ...args) => {
      if (chunk) rawChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      return originalWrite(chunk, ...args);
    };
    res.end = (chunk, ...args) => {
      if (chunk) rawChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      const fullText = Buffer.concat(rawChunks).toString('utf8');
      const headerEnd = fullText.indexOf('\r\n\r\n');
      const bodyStr = headerEnd >= 0 ? fullText.slice(headerEnd + 4) : fullText;
      let json = null;
      try {
        json = JSON.parse(bodyStr);
      } catch {
        json = null;
      }
      resolve({ status: res.statusCode, body: bodyStr, json });
      return originalEnd(chunk, ...args);
    };

    if (body !== null) {
      const payload = JSON.stringify(body);
      req.headers['content-type'] = 'application/json';
      req.headers['content-length'] = String(Buffer.byteLength(payload));
      req.push(payload);
    }
    req.push(null);

    app.handle(req, res, (err) => {
      if (err) reject(err);
    });
  });
}

const SAMPLE_ICT_CV = {
  title: 'Software Engineering Intern CV',
  personalInfo: {
    fullName: 'Nimal Perera',
    email: 'nimal@example.com',
    phone: '0771234567',
    location: 'Colombo, Sri Lanka',
    linkedin: 'linkedin.com/in/nimal-perera',
    github: 'github.com/nimalperera',
    portfolio: '',
  },
  summary:
    'Final-year ICT undergraduate with hands-on experience building full-stack web applications using React, Node.js, Express, and MongoDB.',
  education: [
    {
      institution: 'University of Vavuniya',
      degree: 'BSc (Hons)',
      fieldOfStudy: 'Information and Communication Technology',
      startDate: '2022',
      endDate: '2026',
      gpaOrGrade: '3.65 / 4.00',
      description: 'Software Engineering, Data Structures, Web Technologies, Database Systems',
    },
    {
      institution: 'Royal College Colombo',
      degree: 'G.C.E. Advanced Level',
      fieldOfStudy: 'Technology Stream',
      startDate: '2019',
      endDate: '2021',
      gpaOrGrade: '3 A Passes',
      description: 'Information & Communication Technology, Science for Technology',
    },
  ],
  skills: ['React', 'Node.js', 'Express', 'MongoDB', 'Python', 'Git', 'TypeScript'],
  projects: [
    {
      title: 'Study Time Tracker',
      role: 'Full-Stack Developer',
      technologies: ['React', 'Node.js', 'MongoDB'],
      startDate: 'Jan 2026',
      endDate: 'Mar 2026',
      description:
        'Built a responsive web application for logging study sessions and tracking focus intervals using React and MongoDB.',
      url: 'https://github.com/nimalperera/study-tracker',
    },
    {
      title: 'University Timetable Assistant',
      role: 'Backend Developer',
      technologies: ['Python', 'FastAPI', 'SQL'],
      startDate: 'Aug 2025',
      endDate: 'Nov 2025',
      description:
        'Implemented REST API endpoints to parse course schedules and detect room conflicts for undergraduate cohorts.',
      url: '',
    },
  ],
  experience: [
    {
      jobTitle: 'IT Support Trainee',
      company: 'LankaTech Solutions',
      location: 'Colombo',
      startDate: 'May 2025',
      endDate: 'Aug 2025',
      isCurrent: false,
      description:
        'Assisted senior engineers with troubleshooting Linux workstations, documenting internal APIs, and verifying QA test cases.',
    },
  ],
  certifications: [
    {
      name: 'Meta Front-End Developer Certificate',
      issuer: 'Coursera',
      issueDate: 'Jan 2026',
      credentialId: 'CERT-8821',
    },
  ],
};

test('ATS checker passes a complete single-column ICT undergraduate CV with 100%', () => {
  const result = evaluateAtsReadiness(SAMPLE_ICT_CV);
  assert.equal(result.score, 100);
  assert.equal(result.warningCount, 0);
  assert.equal(result.passedCount, result.totalChecks);
  assert.ok(result.disclaimer.includes('not a guarantee'));
});

test('ATS checker flags missing contact details, long summary, and decorative symbols', () => {
  const flawedCv = {
    personalInfo: { fullName: '', email: 'invalid-email', phone: '123', location: '' },
    summary: 'A'.repeat(650) + ' ★',
    education: [],
    skills: ['React'],
    projects: [],
    experience: [],
    certifications: [],
  };

  const result = evaluateAtsReadiness(flawedCv);
  assert.ok(result.score < 50);

  const byId = Object.fromEntries(result.checks.map((c) => [c.id, c]));
  assert.equal(byId.contact_details.status, 'warning');
  assert.equal(byId.summary_length.status, 'warning');
  assert.equal(byId.important_sections.status, 'warning');
  assert.equal(byId.plain_characters.status, 'warning');
  assert.equal(byId.single_column_layout.status, 'pass');
});

test('Validators accept multiple education, project, experience, and certification entries', () => {
  const parsed = cvPayloadSchema.parse(SAMPLE_ICT_CV);
  assert.equal(parsed.education.length, 2);
  assert.equal(parsed.projects.length, 2);
  assert.equal(parsed.experience.length, 1);
  assert.equal(parsed.certifications.length, 1);

  assert.throws(() => registerSchema.parse({ fullName: 'A', email: 'bad', password: '123' }));
  assert.throws(() => jobMatchSchema.parse({ jobDescription: 'Too short' }));
  assert.throws(() => aiSuggestSchema.parse({ fieldType: 'summary', text: 'short' }));
});

test('AI fabrication guard detects newly introduced metrics or numbers', () => {
  const original = 'Built a web app for tracking student attendance using React and Node.js.';
  const safeSuggestion =
    'Developed a web application using React and Node.js to track student attendance.';
  const fabricatedSuggestion =
    'Developed a web application using React and Node.js that improved attendance by 45% for 500 students.';

  assert.equal(detectPotentialFabrications(original, safeSuggestion).length, 0);
  const warnings = detectPotentialFabrications(original, fabricatedSuggestion);
  assert.equal(warnings.length, 1);
  assert.ok(warnings[0].includes('45%'));
});

test('buildCvTextForNlp combines all relevant CV sections cleanly', () => {
  const text = buildCvTextForNlp(SAMPLE_ICT_CV);
  assert.ok(text.includes('React'));
  assert.ok(text.includes('Study Time Tracker'));
  assert.ok(text.includes('University of Vavuniya'));
  assert.ok(text.includes('LankaTech Solutions'));
  assert.ok(text.includes('Meta Front-End Developer Certificate'));
});

test('PDF export generates a valid multi-page PDF buffer without clipping', async () => {
  const shortBuffer = await generateCvPdfBuffer(SAMPLE_ICT_CV);
  assert.ok(Buffer.isBuffer(shortBuffer));
  assert.ok(shortBuffer.length > 1000);
  assert.equal(shortBuffer.subarray(0, 5).toString('utf8'), '%PDF-');

  // Create a long CV with many projects & experience entries to verify multi-page PDF generation
  const longCv = {
    ...SAMPLE_ICT_CV,
    projects: Array.from({ length: 10 }, (_, idx) => ({
      ...SAMPLE_ICT_CV.projects[0],
      title: `Academic Software Project ${idx + 1}`,
      description:
        'Designed and implemented a full-stack application with REST APIs, database indexing, input validation, automated unit testing, and responsive user interfaces for university coursework evaluation.',
    })),
    experience: Array.from({ length: 6 }, (_, idx) => ({
      ...SAMPLE_ICT_CV.experience[0],
      jobTitle: `Software Engineering Intern ${idx + 1}`,
    })),
  };

  const longBuffer = await generateCvPdfBuffer(longCv);
  assert.ok(longBuffer.length > shortBuffer.length);
  const pdfContent = longBuffer.toString('latin1');
  const pageCount = (pdfContent.match(/\/Type\s*\/Page\b/g) || []).length;
  assert.ok(pageCount >= 2, `Expected multi-page PDF (>= 2 pages), got ${pageCount}`);
});

test('DOCX export generates a valid editable Word (.docx) buffer', async () => {
  const docxBuffer = await generateCvDocxBuffer(SAMPLE_ICT_CV);
  assert.ok(Buffer.isBuffer(docxBuffer));
  assert.ok(docxBuffer.length > 2000);
  // DOCX is a ZIP archive starting with 'PK'
  assert.equal(docxBuffer.subarray(0, 2).toString('utf8'), 'PK');
});

test('Express API enforces authentication and returns health status', async () => {
  const app = createApp();

  const healthRes = await invokeApp(app, 'GET', '/api/health');
  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.json?.status, 'ok');

  const protectedRoutes = [
    { method: 'GET', path: '/api/cvs' },
    { method: 'POST', path: '/api/ats/check' },
    { method: 'POST', path: '/api/job-match/analyse' },
    { method: 'POST', path: '/api/ai/suggest' },
  ];

  for (const route of protectedRoutes) {
    const res = await invokeApp(app, route.method, route.path, route.method === 'POST' ? {} : null);
    assert.equal(res.status, 401, `Expected 401 for unauthenticated ${route.path}`);
  }
});

test('createApp runs its optional middleware before API routes', async () => {
  let middlewareRan = false;
  const app = createApp({
    beforeRoutes: (_req, _res, next) => {
      middlewareRan = true;
      next();
    },
  });

  const healthRes = await invokeApp(app, 'GET', '/api/health');
  assert.equal(healthRes.status, 200);
  assert.equal(middlewareRan, true);
});
