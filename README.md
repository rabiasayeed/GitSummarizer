# GitSummarizer

GitSummarizer analyzes a public GitHub repository or a specific commit and creates a beginner-friendly overview, feature highlights, prerequisites, and a recent commit digest.

## Stack
- React + Vite + Tailwind CSS
- Node.js + Express
- Supabase Auth and Supabase PostgreSQL
- GitHub REST API
- OpenAI API (with a metadata-based fallback when no OpenAI key is configured)

## Local setup

### 1. Configure Supabase
1. Create a Supabase project.
2. In **SQL Editor**, run `server/database/schema.sql`. It is designed to be re-runnable and compatible with the earlier `repository_summaries` table that may have a TEXT `summary` column; structured output is stored in `summary_data`.
3. In Authentication settings, enable Email provider. Choose whether email confirmation is required.
4. Copy the Project URL, publishable key, and secret key from the Supabase project settings.

### 2. Configure the backend
```powershell
cd server
npm install
Copy-Item .env.example .env
```
Fill in `server/.env`:
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY` (backend only; never expose in Vite or commit it)
- `OPENAI_API_KEY`
- `GITHUB_TOKEN` (optional but recommended to increase GitHub API rate limits)
- `CLIENT_URL=http://localhost:5173`

Start the API:
```powershell
npm run dev
```
Check `http://localhost:5000/api/health`.

### 3. Configure the frontend
In another terminal:
```powershell
cd client
npm install
npm run dev
```
The frontend defaults to `http://localhost:5000`. For deployment, set `VITE_API_URL` to the deployed API base URL before building.

## Features
- Email/password registration and login through Supabase Auth
- Public repository and commit URL parsing
- Repository metadata, README, recent commits, and selected commit diffs from GitHub
- AI-generated overview, features, prerequisites, and release notes
- Per-user persistent analysis history in Supabase
- Anonymous analysis works, but anonymous history is held only in the running API process

## Deployment
- Deploy `server` to Render using `render.yaml` and set all backend environment variables in Render.
- Deploy `client` to Vercel with root directory `client` and `VITE_API_URL` set to the Render API URL.
- Set `CLIENT_URL` on Render to the exact deployed Vercel origin.
- Do not deploy or commit `.env`; configure secrets in the hosting provider's environment settings.

## Security notes
- `SUPABASE_SECRET_KEY` is privileged and must remain server-side.
- The API validates Supabase access tokens before associating analyses with a user.
- Database tables have RLS enabled. Server-side service-role/secret access bypasses RLS, so all privileged operations must remain behind backend routes.
