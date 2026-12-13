# My Portfolio — Setup Guide

This README explains how to run the portfolio locally and how to configure Supabase (database, storage, and policies).

Prerequisites
- Node.js (LTS) — https://nodejs.org/
- PowerShell (Windows)

Quick start (Windows PowerShell)
1. Open PowerShell in: `C:\my-portfolio`
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Create a local .env from the example and edit it:
   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```
   Add your Supabase values:
   ```
   VITE_SUPABASE_URL=your-project-url
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
   The contact form saves `Email` on `public.comments`. It does not send email, and `VITE_CONTACT_EMAIL` is not used.

Run the app
```powershell
npm run dev
# Visit http://localhost:5173
```

Supabase setup (summary)
1. Create a project at https://supabase.com
2. In Project → Settings → API copy:
   - Project URL
   - Anon public key
3. The running app uses the names below. Do not create `portfolio_comments` or a bucket named `portfolio` for this codebase. Live Row Level Security policies are not stored in this repository and must be checked in the Supabase dashboard.

Tables and columns the UI reads or writes:

- `public.projects`: `id`, `Title`, `Description`, `Img`, `Github`, `TechStack`, `Features`, `Images`
- `public.certificates`: `id`, `Img`
- `public.comments`: `id`, `Name`, `Email`, `Comment`, `Photo`, `created_at`, `IsAdmin`, `Pinned`

Client behavior:

- Projects and certificates are public reads.
- The comment list selects `id`, `Name`, `Comment`, `Photo`, `created_at`, `IsAdmin`, and `Pinned`. It does not select `Email`.
- A new comment inserts `Name`, `Email`, `Comment`, and `Photo` only. `IsAdmin` and `Pinned` are display fields and should not be settable by anonymous inserts.
- Comment photos upload to storage bucket `Portfolio`, path `comment-photos/{timestamp}-{random}.{ext}`.

`TechStack`, `Features`, and `Images` may be a JSON array or a comma-separated string.

Adding projects (via Supabase UI)
- Go to Supabase → Table Editor → public.projects → Insert row
- For JSON fields use valid JSON arrays, e.g. Features: ["Feature 1", "Feature 2"]

Notes & license
- Do not copy or redistribute this project without proper credit to the author.
- For questions or collaboration reach out on GitHub.

Contact
- Project author: Kyaw Shein
- Website: https://my-portfolio-mu-tan-89.vercel.app/
- GitHub: https://github.com/KyawShein-ai






