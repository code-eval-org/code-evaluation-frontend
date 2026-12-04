# code-evaluation-frontend

Separate Next.js frontend for Project 4 — Distributed Code Evaluation Platform. It is intentionally outside `code-evaluation-platform` so backend and frontend dependencies stay isolated.

## Features

- LeetCode-style problem workspace with searchable problem list.
- Problem statement with examples, constraints, and tags.
- Python code editor with line numbers and starter code.
- Run and Submit actions backed by the FastAPI submission endpoints.
- Testcase output, detailed verdict table, and local submission history.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment

`NEXT_PUBLIC_API_BASE_URL` points to the FastAPI service. Default is `http://localhost:8000`.

The frontend uses these backend endpoints:

- `POST /api/v1/submissions`
- `GET /api/v1/submissions/{submission_id}`

Demo problem IDs live in `lib/problems.ts` and must match the seeded problem IDs supplied by Student 2.

The backend must allow this origin through `FRONTEND_ORIGINS`, which defaults to `http://localhost:3000,http://127.0.0.1:3000` in `code-evaluation-platform/.env.example`.

## Checks

```bash
npm run typecheck
npm run build
```
