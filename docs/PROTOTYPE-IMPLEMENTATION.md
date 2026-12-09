# CVReady Prototype Implementation Notes

The supplied `CVReady-Prototype-Reference.pdf` is the visual reference for the frontend. The implementation keeps the existing application architecture and feature services, while aligning the interface with the prototype.

## Screen mapping

| Prototype screen | Application implementation |
| --- | --- |
| Split Login / Create account | `frontend/src/pages/AuthPage.tsx` |
| My CVs dashboard and summary cards | `frontend/src/pages/DashboardPage.tsx` |
| Edit CV with live single-column preview | `frontend/src/pages/WorkspacePage.tsx`, `CvBuilderForm.tsx`, `CvPreview.tsx` |
| ATS readiness checks | `AtsCheckerPanel.tsx` |
| Job advertisement keyword match | `JobMatchPanel.tsx` |
| AI original / suggestion review | `AiSuggestionsPanel.tsx` and `AiSuggestionBox.tsx` |
| Light / Dark appearance | `ThemeContext.tsx`, `ThemeToggle.tsx`, `ProfileSettingsPage.tsx` |

## Visual direction

- Product name: CVReady
- Primary accent: violet / indigo
- Light mode: white surfaces, pale neutral canvas, subtle borders
- Dark mode: dark neutral surfaces with the same violet accent
- CV preview: single-column document layout
- Desktop workspace: editor and persistent live preview side by side
- Mobile workspace: bottom navigation for editing, preview, ATS, matching and AI suggestions

## Functional notes

- Existing authentication, CV CRUD, ATS checks, NLP job matching, PDF export and DOCX export are retained.
- AI suggestions are requested from the backend and can be edited, accepted or rejected. Accepted text updates the in-memory CV; use Save CV to persist it.
- The Help menu gives a short in-app workflow guide. Templates opens a new CV using the existing single-column ATS template.
- The dashboard's last job-match summary is shown as “Not checked” because the current data model does not persist a last-match percentage.

## Verification status

Source changes were reviewed. A complete frontend production build could not be confirmed in this environment because dependency installation timed out. Run `npm.cmd install` and `npm.cmd run build` in `frontend` on the development machine before treating the frontend as build-verified. Also run backend and NLP tests as documented in `docs/TESTING.md`.
