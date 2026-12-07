# Testing and Quality Assurance Plan

This document covers automated tests and manual QA procedures aligned with the project proposal (Section 9) and Phase 12 requirements.

## 1. Automated Test Coverage

### Backend (`backend/tests/app.test.js` & `backend/tests/integration.test.js`)
Run with `npm test` inside `backend/`:
1. **ATS Readiness Engine**:
   - Verifies a complete ICT undergraduate CV scores 100% with 0 warnings and includes the non-guarantee disclaimer.
   - Verifies missing contact details, >600-char summaries, missing core sections, and emojis/decorative symbols (`★`) trigger warnings with explanations and recommendations.
2. **Input Validation (`zod`)**:
   - Verifies multiple education, project, experience, and certification entries pass `cvPayloadSchema`.
   - Verifies invalid registration payloads, short job descriptions (<20 chars), and short AI prompts (<10 chars) are rejected.
3. **AI Factual Integrity Guard (`detectPotentialFabrications`)**:
   - Verifies safe wording improvements emit no fabrication warnings.
   - Verifies newly introduced metrics/percentages not present in the original input trigger a verification warning.
4. **PDF & Word (`.docx`) Export**:
   - Verifies single-page and multi-page PDF generation (`%PDF-` header, `>= 2` pages on dense project/experience CVs).
   - Verifies `.docx` ZIP archive generation (`PK` header) with valid buffer output.
5. **Express API, MongoDB CRUD & Access Controls (`integration.test.js`)**:
   - Verifies `/api/health` returns `200 OK` and unauthenticated protected routes return `401 Unauthorized`.
   - Verifies full registration, login, profile/theme update, CV creation, retrieval, editing, duplication, deletion, ATS check by `cvId`, PDF/DOCX HTTP downloads, and `403 Forbidden` ownership isolation against an in-memory MongoDB instance.

### Python NLP Service (`nlp-service/tests/test_nlp.py`)
Run with `python -m unittest discover -s tests` inside `nlp-service/`:
1. HTML tag, URL, and email stripping during text cleaning while preserving tech tokens (`react.js`, `node.js`).
2. ICT synonym normalisation (`React.js` -> `react`, `NodeJS` -> `node`, `REST APIs` -> `api`, `CI/CD` -> `cicd`).
3. Formula verification: `match_percentage == round((matched_count / total_keywords) * 100)` and accurate separation of matched vs. missing terms.

## 2. Manual End-to-End Evaluation Checklist (ICT Expo 5.0)

| Test ID | Scenario | Expected Result |
| :--- | :--- | :--- |
| QA-01 | Register & Sign In | User registers, receives JWT, redirects to Saved CVs dashboard. |
| QA-02 | Create & Save Multi-Entry CV | Add 2 education entries, 2 academic projects, 1 internship, 6 skills, 1 certification; live preview updates immediately and persists in MongoDB. |
| QA-03 | ATS Readiness Check | Removing email or exceeding 600 summary chars lowers score and displays clear explanation & recommendation. |
| QA-04 | Job Description Match | Pasting a Sri Lankan Software Engineering Intern job ad calculates match %, lists matched/missing keywords, and does not auto-add skills. |
| QA-05 | AI Wording Suggestion | Original and suggested wording appear separately; user can Edit, Accept, or Dismiss; no invented skills or metrics. |
| QA-06 | PDF & `.docx` Export | Downloaded PDF and Word file preserve single-column ATS layout without text clipping across multiple pages. |
| QA-07 | Dark Mode & Light Mode | Toggling theme updates all views, inputs, cards, and persists across page reloads. |
| QA-08 | Responsive Mobile Layout | Mobile viewport shows 4 bottom tabs (`Build`, `Preview`, `ATS check`, `Job match`) with zero horizontal overflow. |
