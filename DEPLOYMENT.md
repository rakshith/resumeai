# Deployment Guide: AWS Amplify

The whole app (Next.js site, server code, database and sign-in) runs on AWS Amplify Gen 3,
app `ai-resume-builder`, configured in `amplify.jsonc`. There is no other service to deploy.

| Part | Where it runs |
| --- | --- |
| Pages, server actions | Amplify hosting (Node.js 24) |
| Database + sign-in | Amplify Gen 3 backend (Postgres, row level security) |
| AI (optimize, builder buttons) | Vercel AI Gateway, called from server code |
| Resume upload text extraction | Mistral OCR, called from server code |
| PDF export | The user's browser (`@react-pdf/renderer`) |

## Prerequisites

- AWS CLI v2, latest version (`aws amplifygen3` is part of it)
- AWS credentials: `aws login`, then check with `aws amplifygen3 app list`
- Docker, for the local backend

## 1. Set the secrets on Amplify

```bash
aws amplifygen3 var set AI_GATEWAY_API_KEY --secret   # Vercel AI Gateway key
aws amplifygen3 var set MISTRAL_API_KEY --secret      # Mistral OCR for uploads
```

Never put secrets in `NEXT_PUBLIC_*` variables or committed files.

## 2. Deploy

```bash
npm run build                          # optional local check
aws amplifygen3 deploy                 # deploys to preview and prints the URL
aws amplifygen3 deploy -e production   # after checking preview
```

The build runs on Amplify (`npm ci`, then the Next.js adapter). The first deploy also creates
the backend database and applies `migrations/`.

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `AI_GATEWAY_API_KEY` | yes (secret) | All AI calls, through the Vercel AI Gateway |
| `MISTRAL_API_KEY` | recommended (secret) | Mistral OCR for uploads. Without it, uploads fall back to local extraction (PDF, DOCX, TXT only; no scans or images) |
| `AI_ASSIST_MODEL` | no | Builder AI buttons (default `openai/gpt-4o-mini`) |
| `AI_OPTIMIZE_MODEL` | no | Optimize Resume (default `openai/gpt-5.2` in production, `openai/gpt-4o-mini` in development) |
| `AI_CHUNK_MODEL` | no | Splitting uploaded resumes into facts (default `openai/gpt-4o-mini`) |
| `MISTRAL_OCR_MODEL` | no | OCR model (default `mistral-ocr-latest`) |
| `AMPLIFY_BACKEND_URL`, `AMPLIFY_BACKEND_PUBLISHABLE_KEY` | set by Amplify | Backend endpoint and browser key |

AI model ids are `<provider>/<model>` (`lib/ai.ts`), so a model change is a variable change.

## Resume uploads

`lib/documents/extract.ts` reads PDF (text or scanned), Word (.docx, .doc), OpenDocument (.odt),
images (PNG, JPG, WEBP) and plain text. Limits: 4 MB per file and the first 5 pages, which caps
the OCR cost per upload. The browser sends files as base64 text: the managed firewall scans request
bodies, and raw file bytes can match an attack pattern by chance (403); base64 cannot.

## Backend (database + sign-in)

Managed Postgres, email/password sign-in and row level security. Resumes built from scratch live
in `public.resumes` (one JSON document per resume), created by `migrations/`. Every user can only
read and change their own rows.

```bash
aws amplifygen3 local run        # local Postgres + sign-in in Docker, plus the dev server
aws amplifygen3 deploy           # creates the cloud backend on first deploy and applies migrations/
```

- Schema changes: `aws amplifygen3 local migration create --description "..."`, write the SQL, then
  `aws amplifygen3 local migration apply`. Never edit a migration that has been applied.
- Never commit `.secrets/` or `amplify.local.json`.

## Limits to know

- Server requests time out at **60 seconds**
- Request bodies are capped at **6 MB**

## Troubleshooting

```bash
aws amplifygen3 logs get              # runtime logs
aws amplifygen3 deployment list       # recent deployments
```

## Custom domain

```bash
aws amplifygen3 domain help
```

## Local development

```bash
aws amplifygen3 local run    # backend in Docker + `next dev` with the backend variables set
```

Put `AI_GATEWAY_API_KEY` and `MISTRAL_API_KEY` in `.env.local` (never committed).

## Rollback

```bash
aws amplifygen3 deployment list
aws amplifygen3 rollback               # see `aws amplifygen3 rollback help`
```
