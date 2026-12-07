import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';

let mongod;
let server;
let baseUrl;

const SAMPLE_CV_PAYLOAD = {
  title: 'ICT Internship CV',
  personalInfo: {
    fullName: 'Nimal Perera',
    email: 'nimal@example.com',
    phone: '0771234567',
    location: 'Colombo, Sri Lanka',
    linkedin: 'linkedin.com/in/nimal-perera',
    github: 'github.com/nimalperera',
    portfolio: 'nimal.dev',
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
      description: 'Software Engineering, Database Systems, Web Technologies',
    },
    {
      institution: 'Royal College Colombo',
      degree: 'G.C.E. Advanced Level',
      fieldOfStudy: 'Technology Stream',
      startDate: '2019',
      endDate: '2021',
      gpaOrGrade: '3 A Passes',
      description: 'ICT, Science for Technology',
    },
  ],
  skills: ['React', 'Node.js', 'Express', 'MongoDB', 'Python', 'Git'],
  projects: [
    {
      title: 'Study Time Tracker',
      role: 'Full-Stack Developer',
      technologies: ['React', 'Node.js', 'MongoDB'],
      startDate: 'Jan 2026',
      endDate: 'Mar 2026',
      description: 'Web application for logging study sessions and focus intervals using React and MongoDB.',
      url: 'https://github.com/nimalperera/study-tracker',
    },
    {
      title: 'Timetable Conflict Checker',
      role: 'Backend Developer',
      technologies: ['Python', 'FastAPI'],
      startDate: 'Aug 2025',
      endDate: 'Nov 2025',
      description: 'Implemented REST API endpoints to parse schedules and detect lecture hall conflicts.',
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
      description: 'Assisted senior engineers with troubleshooting Linux systems and verifying API tests.',
    },
  ],
  certifications: [
    {
      name: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      issueDate: 'Jan 2026',
      credentialId: 'AWS-1234',
    },
  ],
};

async function apiJson(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, headers: res.headers, json };
}

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri('ats_cv_generator_test'));
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}/api`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});

test('Full Auth, CV CRUD, Ownership Isolation, ATS Check, PDF & DOCX Export integration', async () => {
  // 1. Register User A with dark theme preference
  const regA = await apiJson('/auth/register', {
    method: 'POST',
    body: {
      fullName: 'Nimal Perera',
      email: 'nimal.test@example.com',
      password: 'password123',
      preferredTheme: 'dark',
    },
  });
  assert.equal(regA.status, 201);
  assert.equal(regA.json.success, true);
  assert.equal(regA.json.user.preferredTheme, 'dark');
  const tokenA = regA.json.token;

  // Duplicate email returns 409
  const dupReg = await apiJson('/auth/register', {
    method: 'POST',
    body: {
      fullName: 'Nimal Duplicate',
      email: 'nimal.test@example.com',
      password: 'password123',
    },
  });
  assert.equal(dupReg.status, 409);

  // Login and profile update
  const loginA = await apiJson('/auth/login', {
    method: 'POST',
    body: { email: 'nimal.test@example.com', password: 'password123' },
  });
  assert.equal(loginA.status, 200);
  assert.ok(loginA.json.token);

  const profileRes = await apiJson('/auth/profile', {
    method: 'PUT',
    token: tokenA,
    body: { fullName: 'Nimal K. Perera', preferredTheme: 'light' },
  });
  assert.equal(profileRes.status, 200);
  assert.equal(profileRes.json.user.fullName, 'Nimal K. Perera');
  assert.equal(profileRes.json.user.preferredTheme, 'light');

  // 2. Create CV with multiple education, project, experience, and certification entries
  const createRes = await apiJson('/cvs', {
    method: 'POST',
    token: tokenA,
    body: SAMPLE_CV_PAYLOAD,
  });
  assert.equal(createRes.status, 201);
  const createdCv = createRes.json.cv;
  assert.ok(createdCv._id);
  assert.equal(createdCv.education.length, 2);
  assert.equal(createdCv.projects.length, 2);
  assert.equal(createdCv.experience.length, 1);
  assert.equal(createdCv.certifications.length, 1);
  assert.equal(createdCv.lastAtsScore, 100);

  // 3. List & Retrieve CVs
  const listRes = await apiJson('/cvs', { token: tokenA });
  assert.equal(listRes.status, 200);
  assert.equal(listRes.json.cvs.length, 1);

  const getRes = await apiJson(`/cvs/${createdCv._id}`, { token: tokenA });
  assert.equal(getRes.status, 200);
  assert.equal(getRes.json.cv.title, 'ICT Internship CV');

  // 4. ATS Check using saved cvId
  const atsByIdRes = await apiJson('/ats/check', {
    method: 'POST',
    token: tokenA,
    body: { cvId: createdCv._id },
  });
  assert.equal(atsByIdRes.status, 200);
  assert.equal(atsByIdRes.json.score, 100);

  // 5. Update CV and verify ATS score recomputation
  const updateRes = await apiJson(`/cvs/${createdCv._id}`, {
    method: 'PUT',
    token: tokenA,
    body: {
      ...SAMPLE_CV_PAYLOAD,
      title: 'Updated Internship CV',
      summary: 'Too short',
    },
  });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.json.cv.title, 'Updated Internship CV');
  assert.ok(updateRes.json.cv.lastAtsScore < 100);

  // 6. Export PDF & DOCX over HTTP
  const pdfRes = await fetch(`${baseUrl}/cvs/${createdCv._id}/export/pdf`, {
    headers: { Authorization: `Bearer ${tokenA}` },
  });
  assert.equal(pdfRes.status, 200);
  assert.equal(pdfRes.headers.get('content-type'), 'application/pdf');
  const pdfBytes = Buffer.from(await pdfRes.arrayBuffer());
  assert.equal(pdfBytes.subarray(0, 5).toString('utf8'), '%PDF-');

  const docxRes = await fetch(`${baseUrl}/cvs/${createdCv._id}/export/docx`, {
    headers: { Authorization: `Bearer ${tokenA}` },
  });
  assert.equal(docxRes.status, 200);
  assert.equal(
    docxRes.headers.get('content-type'),
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  );
  const docxBytes = Buffer.from(await docxRes.arrayBuffer());
  assert.equal(docxBytes.subarray(0, 2).toString('utf8'), 'PK');

  // 7. Duplicate CV
  const dupCvRes = await apiJson(`/cvs/${createdCv._id}/duplicate`, {
    method: 'POST',
    token: tokenA,
    body: {},
  });
  assert.equal(dupCvRes.status, 201);
  assert.equal(dupCvRes.json.cv.title, 'Updated Internship CV (Copy)');

  // 8. Ownership isolation: Register User B and verify 403 on User A's CV
  const regB = await apiJson('/auth/register', {
    method: 'POST',
    body: {
      fullName: 'Kasun Silva',
      email: 'kasun.test@example.com',
      password: 'password123',
    },
  });
  assert.equal(regB.status, 201);
  const tokenB = regB.json.token;

  for (const check of [
    { method: 'GET', path: `/cvs/${createdCv._id}` },
    { method: 'PUT', path: `/cvs/${createdCv._id}`, body: SAMPLE_CV_PAYLOAD },
    { method: 'DELETE', path: `/cvs/${createdCv._id}` },
    { method: 'POST', path: `/cvs/${createdCv._id}/duplicate`, body: {} },
    { method: 'GET', path: `/cvs/${createdCv._id}/export/pdf` },
    { method: 'GET', path: `/cvs/${createdCv._id}/export/docx` },
  ]) {
    const forbiddenRes = await apiJson(check.path, {
      method: check.method,
      token: tokenB,
      body: check.body,
    });
    assert.equal(forbiddenRes.status, 403, `Expected 403 for User B on ${check.method} ${check.path}`);
  }

  // 9. Validation check returns 400
  const invalidCvRes = await apiJson('/cvs', {
    method: 'POST',
    token: tokenA,
    body: {
      title: 'Invalid CV',
      education: [{ institution: '', degree: 'BSc' }],
    },
  });
  assert.equal(invalidCvRes.status, 400);

  // 10. Delete CV and confirm 404 on subsequent GET
  const delRes = await apiJson(`/cvs/${createdCv._id}`, {
    method: 'DELETE',
    token: tokenA,
  });
  assert.equal(delRes.status, 200);

  const afterDelRes = await apiJson(`/cvs/${createdCv._id}`, { token: tokenA });
  assert.equal(afterDelRes.status, 404);
});
