# ATS-Friendly CV Generator with AI-Assisted Content Suggestions and Job Keyword Matching

An academic software engineering individual project (**TICT3153 — Software Engineering**, ICT Expo 5.0) built for ICT, IT, and Computer Science undergraduates and fresh graduates applying for internships and entry-level roles.

## Key Features

- **Figma-Faithful Responsive UI (Light & Dark Mode)**:
  - Split authentication screen, Saved CVs dashboard, Profile & Theme Settings, and a dual-pane CV workspace (desktop `Build | ATS check | Job match` + sticky Live Preview; mobile 4-tab `Build | Preview | ATS check | Job match`).
  - Full Light Mode and Dark Mode support persisted in `localStorage` and user profile settings (`preferredTheme`).
- **Complete 7-Section CV Builder & Live Preview**:
  - Personal Details, Professional Summary, Education (multi-entry), Technical Skills (chips & comma-separated), Academic Projects (multi-entry), Work Experience (multi-entry), and Certifications (multi-entry).
  - Real-time single-column ATS-friendly live preview with standard headings and clean typography.
- **Transparent Rule-Based ATS Readiness Checker**:
  - Weighted checks for contact details, standard headings, single-column layout, summary length (60–600 chars), core section completeness, plain ASCII characters, and project/experience description clarity.
  - Displays an overall score, pass/warning badges, explanations, and actionable recommendations with an explicit non-guarantee disclaimer.
- **Python NLP Job Description Keyword Matching**:
  - Cleans pasted job advertisements, extracts and normalises technical terms and synonyms (e.g., `React.js` -> `react`, `NodeJS` -> `node`, `REST APIs` -> `api`), and computes `(matched / total) × 100`.
  - Displays matched keywords, missing keywords, and relevant suggestions without auto-modifying the CV.
- **Fact-Preserving AI Wording Suggestions**:
  - Backend-only LLM integration (Anthropic Claude, OpenAI, or Google Gemini) for Professional Summary, Academic Projects, and Work Experience.
  - Strict anti-fabrication prompt + numeric drift warning; users must review, optionally edit, and explicitly accept or dismiss every suggestion.
- **ATS-Friendly Export (PDF & Word `.docx`)**:
  - Multi-page A4 PDF export via `pdfkit` and editable Microsoft Word `.docx` export via `docx`, preserving the single-column layout.

---

## Project Structure

```text
SE-project/
├── frontend/               # React 19 + TypeScript + Vite + Tailwind CSS v4
│   ├── src/
│   │   ├── components/     # Reusable UI, Header, CV Builder, Preview, ATS, Job Match, AI box
│   │   ├── context/        # AuthContext, ThemeContext, ToastContext
│   │   ├── pages/          # AuthPage, DashboardPage, WorkspacePage, ProfileSettingsPage
│   │   ├── services/       # API client & file download helper
│   │   └── types/          # TypeScript interfaces
├── backend/                # Node.js + Express 5 + Mongoose + Zod
│   ├── src/
│   │   ├── config/         # Environment & MongoDB connection
│   │   ├── controllers/    # Auth, CV, Analysis, Export controllers
│   │   ├── middleware/     # JWT auth, error handling, rate limiting
│   │   ├── models/         # User & CV Mongoose schemas
│   │   ├── routes/         # REST API route definitions
│   │   ├── services/       # ATS checker, AI service, NLP client, PDF & DOCX exporters
│   │   └── utils/          # Zod schemas & error helpers
│   └── tests/              # Automated Node test suite
├── nlp-service/            # Python FastAPI + NLTK
│   ├── app/                # NLP engine & ICT synonym dictionary
│   ├── tests/              # Python unittest suite
│   └── main.py
├── docs/                   # API and testing documentation
├── .env.example            # Environment variable template
└── README.md
```

---

## Prerequisites

- **Node.js** 20+ and **npm**
- **MongoDB** (Local Community Server or MongoDB Atlas URI)
- **Python** 3.10+ (for `nlp-service`)
- An **LLM API Key** (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, or `GEMINI_API_KEY`) for AI wording suggestions

---

## Windows PowerShell Quick Start

Open the extracted project folder in VS Code. Configure the root `.env` from `.env.example`, then open three separate terminals. Run these commands from the project root (use `npm.cmd` in PowerShell if `npm` is blocked by execution policy):

**Terminal 1 — NLP service**

```powershell
cd nlp-service
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

**Terminal 2 — Backend**

```powershell
cd backend
npm.cmd install
npm.cmd run dev
```

**Terminal 3 — Frontend**

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173`. MongoDB must be running locally or `MONGODB_URI` must point to a MongoDB Atlas database. AI suggestions additionally require a supported provider API key configured in the backend `.env`.

## Installation & Setup

### 1. Configure Environment Variables

Copy `.env.example` to `.env` in the project root (or `backend/.env`) and fill in your values:

```bash
cp .env.example .env
```

Update `MONGODB_URI`, `JWT_SECRET`, `LLM_PROVIDER`, and the corresponding API key. Never place API keys in `frontend/`.

### 2. Start the Python NLP Microservice

```bash
cd nlp-service
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

### 3. Start the Backend API

```bash
cd backend
npm install
npm run dev
```

The backend runs on `http://localhost:5000` (health check: `GET /api/health`).

### 4. Start the Frontend Application

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Deployment

For a production deployment of the frontend, API, and NLP service on Render
with MongoDB Atlas, follow [the deployment guide](docs/DEPLOYMENT.md). The
repository includes a `render.yaml` Blueprint to configure the services.

---

## Running Tests & Linting

```bash
# Backend automated tests & ESLint
cd backend
npm test
npm run lint

# Frontend TypeScript check, production build & ESLint
cd frontend
npm run build
npm run lint

# Python NLP unit tests
cd nlp-service
python -m unittest discover -s tests
```
#