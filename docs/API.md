# REST API Documentation

Base URL (development): `http://localhost:5000/api`  
All protected endpoints require `Authorization: Bearer <jwt_token>`.

---

## Health Check

- **`GET /health`** (Public)
  - Returns `{ "success": true, "status": "ok", "service": "ats-cv-generator-backend" }`.

---

## Authentication (`/auth`)

- **`POST /auth/register`**
  - Body: `{ "fullName": string, "email": string, "password": string }` (password min 6 chars)
  - Response (`201`): `{ "success": true, "token": string, "user": { id, fullName, email, preferredTheme, createdAt } }`
- **`POST /auth/login`**
  - Body: `{ "email": string, "password": string }`
  - Response (`200`): `{ "success": true, "token": string, "user": ... }`
- **`GET /auth/me`** (Protected)
  - Response (`200`): `{ "success": true, "user": ... }`
- **`PUT /auth/profile`** (Protected)
  - Body: `{ "fullName"?: string, "preferredTheme"?: "light" | "dark" }`
  - Response (`200`): `{ "success": true, "user": ... }`

---

## CV Management & Export (`/cvs`) — Protected

All `/cvs` routes enforce ownership (`cv.userId === req.user._id`, returning `403` otherwise).

- **`GET /cvs`**: List all CVs owned by the authenticated user sorted by `updatedAt` descending.
- **`POST /cvs`**: Create a new CV. Automatically computes and stores `lastAtsScore`. Returns `201`.
- **`GET /cvs/:id`**: Retrieve a single owned CV.
- **`PUT /cvs/:id`**: Update an owned CV and recompute `lastAtsScore`.
- **`DELETE /cvs/:id`**: Permanently delete an owned CV.
- **`POST /cvs/:id/duplicate`**: Clone an owned CV as `"<title> (Copy)"`. Returns `201`.
- **`GET /cvs/:id/export/pdf`**: Download an ATS-friendly single-column A4 PDF (`application/pdf`).
- **`GET /cvs/:id/export/docx`**: Download an editable single-column Word document (`application/vnd.openxmlformats-officedocument.wordprocessingml.document`).

---

## ATS Checking, Job Matching & AI Suggestions — Protected

- **`POST /ats/check`**
  - Body: `{ "cvId"?: string, "cvData"?: CvData }`
  - Response (`200`):
    ```json
    {
      "success": true,
      "score": 89,
      "passedCount": 6,
      "warningCount": 1,
      "totalChecks": 7,
      "standardHeadings": ["Summary", "Education", "Skills", "Projects", "Experience", "Certifications"],
      "disclaimer": "Rule-based checks, weighted by importance. Guidance, not a guarantee for every employer's ATS.",
      "checks": [
        {
          "id": "contact_details",
          "title": "Contact details",
          "status": "pass",
          "weight": 20,
          "message": "Name, email, phone, and location are present.",
          "recommendation": null
        }
      ]
    }
    ```

- **`POST /job-match/analyse`**
  - Body: `{ "jobDescription": string (min 20 chars), "cvId"?: string, "cvData"?: CvData }`
  - Proxies cleaned CV text and skills to the Python NLP service (`POST /analyse`).
  - Response (`200`):
    ```json
    {
      "success": true,
      "matchPercentage": 64,
      "matchedCount": 16,
      "totalKeywords": 25,
      "matchedKeywords": ["react", "node", "mongodb"],
      "missingKeywords": ["docker", "typescript"],
      "suggestedTerms": ["docker", "typescript"],
      "disclaimer": "Paste a job advertisement. The score is an estimate to support CV customisation, not a shortlisting prediction."
    }
    ```

- **`POST /ai/suggest`** (Rate-limited: 15 requests/minute)
  - Body: `{ "fieldType": "summary" | "project" | "experience", "text": string (10–2500 chars), "contextLabel"?: string }`
  - Response (`200`):
    ```json
    {
      "success": true,
      "provider": "anthropic",
      "originalText": "...",
      "suggestedText": "...",
      "warnings": [],
      "reviewNotice": "Review every statement for accuracy before accepting into your CV."
    }
    ```
