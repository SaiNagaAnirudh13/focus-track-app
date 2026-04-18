# FocusTrack

FocusTrack is a minimal personal task tracker built with Next.js App Router, Tailwind CSS, and Supabase. It is intentionally single-user, opens directly into the main dashboard without a login flow, and keeps persistence limited to only two tables: `tasks` and `task_logs`.

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Create your local environment file:

```bash
cp .env.example .env.local
```

3. Set the required variables in `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

These values are app configuration for Supabase connectivity. They are not used as user login credentials, and the UI does not prompt for a public key before entering the dashboard.

4. In Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql) to create the database schema.

If your Supabase project already had an older or conflicting schema, use [`supabase/reset-and-recreate.sql`](./supabase/reset-and-recreate.sql) instead. That script deletes the existing `tasks` and `task_logs` tables and rebuilds the exact schema required by this app.

5. Start the development server:

```bash
npm run dev
```

6. Open `http://localhost:3000` and start using the app.

## Supabase schema

The project uses exactly two tables:

- `tasks`: stores task configuration and scheduling data.
- `task_logs`: stores one daily log per task and date.

The schema file also adds a unique constraint on `(task_id, date)` so each task only has one log per day.
It also disables Row Level Security for these two tables so the app can use the Supabase anon key directly without implementing auth.

## Deploying to Vercel

1. Push the project to a Git repository.
2. Import the repository into Vercel.
3. Add these production environment variables in the Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Make sure your Supabase project already has the tables created from [`supabase/schema.sql`](./supabase/schema.sql).
5. Deploy.

Vercel will detect Next.js automatically. No extra build configuration is required.

## Notes

- All task and log data loads through a shared client state flow and uses optimistic UI updates for changes.
- The UI is mobile-first, with top tabs on mobile and a sidebar plus right panel on larger screens.
