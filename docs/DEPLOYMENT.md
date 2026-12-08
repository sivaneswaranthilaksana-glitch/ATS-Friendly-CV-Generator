# Deployment

This repository includes a Render Blueprint (`render.yaml`) for the React
frontend, Express API, and Python NLP service. MongoDB is hosted separately
with MongoDB Atlas.

## Deploy with Render

1. Push this repository to a GitHub account and create a MongoDB Atlas cluster.
   In Atlas, create a least-privilege database user and allow connections from
   Render's outbound IP ranges. If your Render plan uses dynamic egress, a
   broader Atlas network allow-list may be required; use a strong database
   password and never expose the URI. Replace `<password>` in the Atlas URI
   with the database user's password.
2. In Render, choose **New → Blueprint**, connect the repository, and deploy
   the services defined in `render.yaml`.
3. When prompted, set `MONGODB_URI` to the Atlas connection URI. Render
   generates `JWT_SECRET` automatically.
4. After the frontend static site is created, copy its public `https://` URL.
   In the API service's environment settings, set `CLIENT_URL` to that exact
   origin (no trailing slash), then redeploy the API. This is required for
   browser requests to pass CORS.
5. Check the API at `<API URL>/api/health` and the NLP service at
   `<NLP URL>/health`, then open the frontend URL.

The Blueprint connects the API to the NLP service and configures the frontend
to call the API. For AI wording suggestions, optionally set `LLM_PROVIDER` and
the matching provider API key (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, or
`GEMINI_API_KEY`) in the API service's environment. Never add secrets to the
frontend or commit them to the repository.

The Blueprint uses Render's free service plans. Free web services may sleep
when idle, so the first request after inactivity can take longer. Choose paid
plans in `render.yaml` or the Render dashboard if always-on availability is
required.

## Local checks

Before deploying, run the checks described in [TESTING.md](./TESTING.md):

- Backend: `npm test` and `npm run lint` from `backend/`
- Frontend: `npm run build` and `npm run lint` from `frontend/`
- NLP: `python -m unittest discover -s tests` from `nlp-service/`
