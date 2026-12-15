# My Study Planner
React + TS + Vite + Tailwind + Supabase PWA. Public read; only the admin account can write (enforced by Postgres RLS).

## Run locally
`npm install && cp .env.example .env` → fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Supabase > Project Settings > API; use the **anon** key only, never service_role) → `npm run dev`.

## Supabase setup
1. Create a project. 2. SQL Editor → run `supabase/schema.sql`.
3. Auth > Providers: disable "Allow new users to sign up". Auth > Users > Add user (your email + password).
4. Run: `insert into admins(user_id) select id from auth.users where email='YOUR_EMAIL';`
5. Sign in from the app's **Admin** tab.

## Deploy
Push to GitHub → import in Vercel/Netlify, add the two env vars, build `npm run build`, output `dist`. Add an SPA fallback if you add routes (none needed now).

## Install
Windows: open the site in Edge/Chrome → install icon in address bar. Android: Chrome menu → Install app. iPhone: Safari → Share → Add to Home Screen.

## Known limits
Uploaded logo updates the in-app branding; PWA home-screen icons stay the files in `public/` (replace `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `icon.svg` and redeploy). Reminders fire only while the app is open (no push server). Per-user private tasks are not implemented.
