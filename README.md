# code-evaluation-frontend

Next.js workspace for the Project 4 distributed code evaluation platform. The frontend
loads the published problem catalog from the API, submits Python solutions, polls judged
results, and keeps a local submission history.

## Features

- Problem catalog loaded from `GET /api/v1/problems`, enriched with examples and starter code.
- CodeMirror 6 Python editor with syntax highlighting, bracket matching, and `Ctrl/Cmd+Enter`.
- Live API readiness indicator using `GET /health/ready`.
- Sample runs against published examples only, without saving a submission.
- Full submission flow backed by the real submission API.
- Verdict details for every test, including stdout, stderr, exit code, and duration.
- Submission history persisted in browser `localStorage`.
- Dark mode by default with a persisted light/dark toggle.
- Responsive Problem / Code workspace for desktop, tablet, and mobile.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment

`API_BASE_URL` is read at request time by the Next.js server and passed to the client.
Restart or rebuild the frontend container after changing it.

- Local Compose or standalone development: `API_BASE_URL=http://localhost:8000`.
- Kubernetes behind HAProxy: leave empty so the browser calls same-origin `/api/v1`.
- The value may include or omit a trailing `/api/v1`; the frontend normalizes it.

The frontend uses these backend endpoints:

- `GET /api/v1/problems`
- `POST /api/v1/sample-runs`
- `POST /api/v1/submissions`
- `GET /api/v1/submissions/{submission_id}`
- `GET /health/ready`

The backend must allow the browser origin through `FRONTEND_ORIGINS`. Compose defaults to
`http://localhost:3000,http://127.0.0.1:3000`.

## Checks

```bash
npm run typecheck
npm run build
```
