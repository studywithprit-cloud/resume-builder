# Résumé Builder

Turn form entries into an editable starting point for a résumé. A separate server handles the generation request so the provider credential stays outside the browser.

**React · Express · Groq**

## How it works

The form collects personal details and experience. The server exposes `POST /generate`. The result can be reviewed and printed from the interface.

## Run locally

Use Node.js 22 with npm. Use a local server environment with `GROQ_API_KEY` and `FRONTEND_ORIGIN=http://localhost:3000`. Set `REACT_APP_API_URL=http://localhost:3001` in the frontend terminal before starting React to avoid the hosted fallback.

```powershell
npm ci
node server.js
```

In a second terminal, start at the repository root.

```powershell
npm start
```

## What to check

Use invented details, edit the name, and confirm that the field retains the new value. Only request generation if you intend to send those details to the configured provider.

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
