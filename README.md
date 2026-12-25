
const nextConfig = {};\nexport default nextConfig;
/// <reference types="next" />\n/// <reference types="next/image-types/global" />\n\n// NOTE: This file should not be edited
{
  "name": "operations-team-tracker",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.49.1",
    "lucide-react": "^0.468.0",
    "next": "^14.2.21",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "recharts": "^2.15.0"
  },
  "devDependencies": {
    "@types/node": "^22.10.5",
    "@types/react": "^18.3.18",
    "@types/react-dom": "^18.3.5",
    "typescript": "^5.7.3"
  }
}
# OpsFlow — Operations Team Tracker

A dark-mode team operations dashboard built with Next.js, Supabase and Vercel.

## Included
- Task creation, assignment, priority and status updates
- Team member directory
- Dashboard metrics and progress visualization
- Overdue and next-three-days deadline watch
- Team completion report
- Optional task file attachments in Supabase Storage
- Responsive desktop/mobile layout

## 1. Create a Supabase project
1. Go to https://supabase.com and create a project.
2. In the Supabase dashboard, open **SQL Editor**.
3. Paste and run `supabase/schema.sql`.
4. Go to **Project Settings → API** and copy the Project URL and `anon` public key.

> Public-link access warning: the SQL policies in this starter intentionally allow anyone with the app link and public anon key to read, add, edit and delete workspace records and task files. This is suitable only for non-sensitive demo/team data. For real company use, add Supabase Auth and restrict Row Level Security policies before sharing.

## 2. Run locally
Install Node.js 18.17+ (or 20+), then:

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local` with your Supabase Project URL and anon key:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Then run:

```bash
npm run dev
```

Open http://localhost:3000.

Without Supabase credentials the app runs in preview mode with sample data. Changes are local to the browser and will not sync to other people.

## 3. Deploy to Vercel
1. Create a GitHub account if you do not have one.
2. Create a new GitHub repository named `operations-team-tracker`.
3. Upload the contents of this folder to that repository.
4. Go to https://vercel.com/new and import the repository.
5. Framework preset should be **Next.js**.
6. In Vercel project settings or during import, add these Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
7. Click **Deploy**. Vercel will provide a public URL such as `your-project.vercel.app`.
8. Share that URL with your team.

If you change environment variables later, redeploy the project.

## 4. Notes and next improvements
- Deadline reminders currently appear in the app's Reminders page and dashboard. They are not email, SMS or push notifications. Automated notifications need a scheduled job and an email/SMS provider.
- File attachments are stored privately in Supabase Storage and opened using temporary signed links.
- The starter includes sample tasks and team members only when the Supabase connection is not configured. After connecting Supabase, add your real team and tasks in the app.
- The current shared-link model has no sign-in or roles. Anyone with the link can modify shared data. Do not use this configuration for confidential or regulated information.
{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co\nNEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY\n
node_modules\n.next\n.env.local\n.DS_Store\n
