# Résumé Builder

Turn form entries into an editable starting point for a résumé. Draft and print entirely in the browser. Optional AI assistance requires a separately configured server.

**React · Express · Groq**

## How it works

The form collects personal details and experience. The server exposes `POST /generate`. The result can be reviewed and printed from the interface.

## Run locally

For private local drafting, run npm ci and npm start on Node.js 22. No key is required. Edit the resulting draft and choose Print / Save PDF. Refreshing discards the draft.

For optional AI assistance, use Node.js 22 with npm. Use a local server environment with `GROQ_API_KEY` and `FRONTEND_ORIGIN=http://localhost:3000`. Set `REACT_APP_API_URL=http://localhost:3001` in the frontend terminal before starting React to enable optional AI assistance.

```powershell
npm ci
node server.js
```

In a second terminal, start at the repository root.

```powershell
npm start
```

## What to check

Use invented details, edit the name, and confirm that the field retains the new value. Enabling AI sends skills, work experience and education to the server and Groq. Contact fields stay local. Remove sensitive information from free text before submitting. If the provider fails, the local draft remains editable.

## Verification

Run from the project root.

```powershell
npm test -- --watchAll=false --runInBand
npm run build
```

## Scope and limitations

Check every generated claim before using the draft. Keep real résumés, API keys and exported PDFs outside Git.

## Server endpoints

- `GET /health` checks server availability.
- `POST /generate` accepts one user message with resume details and returns the generated draft.

The API rejects malformed and oversized requests, restricts browser origins to `FRONTEND_ORIGIN`, and uses a request timeout for provider calls.

## Count words as the draft changes

Edit the generated draft to see its current whitespace-separated word count. This calculation runs locally.

Run node --test server.test.cjs for the local API check. The API listens on loopback by default outside Render. Configure HOST explicitly for containers. Use an authenticated gateway and provider usage limits before sharing an AI-enabled server.
