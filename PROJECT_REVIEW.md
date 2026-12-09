# Project review and correction notes

## What is already present

- React + Vite + TypeScript + Tailwind frontend with authentication, dashboard, CV workspace, settings, and theme toggle.
- Express API with JWT authentication, Mongoose User/CV models, CV CRUD, ATS analysis, job-match endpoint, AI suggestion endpoint, and PDF/DOCX export endpoints.
- Python FastAPI NLP service and tests.
- Multi-entry education, projects, experience, and certifications in the CV data model and builder.
- Light/dark theme state persisted in localStorage and a preferred-theme field in the user model.

## Corrections applied in this review

1. Removed the single-document TF-IDF ranking from job-keyword extraction. Fitting TF-IDF to one document gives all terms the same IDF and cannot rank their relevance. The supplemental keyword list now uses deterministic term frequency with first-occurrence tie-breaking.
2. Fixed technology normalisation for `.NET` and `ASP.NET`. The previous punctuation trimming removed the leading dot before checking the alias dictionary.
3. Added regression tests for keyword ranking and `.NET` normalisation.
4. Removed the now-unused scikit-learn dependency and updated the README stack description.
5. Added a production startup guard so the API cannot silently use the development JWT secret when deployed with `NODE_ENV=production`.

## Important issues still requiring attention

- **Figma comparison is blocked:** the included `ATS CV Generator – UI Design.pdf` is not rendering correctly. PDF tools report malformed stream errors and the rendered page is blank. I cannot honestly confirm that the current React screens match the Figma design. Re-export the Figma frames as normal PNG/JPG screenshots or a valid PDF and include all screens.
- **Offline database fallback is not implemented:** the backend currently requires MongoDB. `backend/scripts/start-dev-db.js` starts `mongodb-memory-server` with a local data directory, but it may need to download a MongoDB binary on first run and is not a JSON-file fallback. If the expo demonstration must work with no internet and no MongoDB binary, a separate persistence adapter and JSON fallback still need to be implemented and tested.
- **Full application build was not verified in this environment:** `npm ci` for the frontend did not complete before the environment timeout, so TypeScript/Vite and backend integration tests were not run here. Do not treat the application as fully QA-approved until those commands pass locally.
- **AI suggestions require a configured provider API key** in `backend/.env` or the root `.env`.
- **Figma screen coverage cannot be signed off** until a readable design reference is supplied.

## Verification completed

- Python NLP tests: 4 passed.
- Frontend production build: not verified (dependency installation timed out).
- Backend automated tests: not run in this review environment.

## Recommended next steps

1. Re-export the Figma design to readable screenshots.
2. Confirm whether the offline Expo requirement still includes a JSON fallback; if yes, implement it behind a repository/storage abstraction rather than replacing Mongoose.
3. Run `npm ci`, `npm run build`, `npm run lint`, `npm test`, and the Python unit tests on the target Windows machine.
4. Configure MongoDB URI, a strong JWT secret, and an LLM API key before the live demonstration.
