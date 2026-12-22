# Nirmal Khadka — portfolio

Personal site for recruiters and hiring managers: who I am, the Super Krishak case study, my work in
development and QA, and a contact form that lands in Supabase.

Live: [portfolio-nirmal-pi.vercel.app](https://portfolio-nirmal-pi.vercel.app) ·
custom domain [nirmalkhadka1.com.np](https://nirmalkhadka1.com.np) once its DNS records are added (see below).

## Stack

- **Next.js 16** (App Router, Cache Components) + **TypeScript** + **Tailwind CSS 4**
- **Three.js** via **React Three Fiber** for the hero's terraced hillside, with a static SVG fallback
- **Supabase** (Postgres + Row Level Security) for projects, skills, contact submissions and analytics
- **Supabase Auth** for the private `/admin` area (inbox and analytics)
- Deploys to **Vercel**; GitHub Actions runs typecheck, lint, build and Playwright e2e

## How it fits together

```
Browser ──► Next.js on Vercel ──► Supabase
             │                      ├─ projects, skills       (public read via RLS, cached 1 min)
             │                      ├─ contact_submissions    (insert-only for visitors, DB rate limit)
             │                      └─ analytics_events       (insert-only for visitors)
             ├─ Server Action: submitContact   (zod validation, honeypot, min fill time)
             ├─ /admin                         (Supabase Auth; admins only, enforced by RLS)
             ├─ POST /api/track                (page views, project clicks, CV downloads)
             └─ POST /api/revalidate           (refresh cached projects/skills on demand)
```

- The browser never talks to Supabase. The site uses only the **publishable** key, server-side;
  there is no secret / service_role key anywhere. Row Level Security decides what that key can do:
  read published projects and skills, insert contact messages and analytics events. Only accounts
  listed in `public.admin_users` can read or change messages and analytics.
- A database trigger rate-limits contact messages (3 per hashed IP per 10 minutes).
- Projects and skills are cached with `"use cache"` + `cacheLife("minutes")`, so edits in Supabase
  appear within about a minute without a redeploy. If Supabase is missing or down, the site falls
  back to `src/content/seed.ts` and still renders fully.
- The hero loads the WebGL scene only on capable devices. It shows the SVG instead when the visitor prefers
  reduced motion, has Save-Data on, has fewer than 4 CPU cores or under 4 GB memory, has no WebGL,
  or drops below ~28 fps in the first seconds. Add `?lite=1` to any URL to force the SVG.
  Rendering pauses when the hero scrolls out of view.

## Project layout

```
src/
  app/
    page.tsx              Home page (static shell + cached data)
    layout.tsx            Fonts, SEO metadata, JSON-LD Person schema
    opengraph-image.tsx   Generated 1200×630 social image
    actions/contact.ts    Contact form Server Action
    admin/                Private inbox, message view, analytics, settings, login
    api/track/            First-party analytics endpoint
    api/revalidate/       On-demand cache refresh
    robots.ts, sitemap.ts, icon.svg
  components/
    hero/                 3D scene, SVG fallback, shared terrain geometry
    CaseStudy.tsx, Work.tsx, Experience.tsx, Contact.tsx, ContactForm.tsx, Nav.tsx
  content/
    profile.ts            Bio, experience, Super Krishak case study (edit here)
    seed.ts               Fallback projects and skills (mirror of supabase/seed.sql)
  lib/                    Supabase clients, cached data loaders, tracking helpers
  proxy.ts                Guards /admin (session refresh, redirects to login)
tests/e2e/                Playwright tests (public site, contact form, admin flow)
docs/linkedin/            LinkedIn profile copy and banner
supabase/
  schema.sql              Tables, constraints, RLS policies, reporting views
  seed.sql                Projects and skills
public/
  cv/Nirmal_Khadka_CV.pdf The downloadable CV
```

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in values, or leave Supabase empty to use seed data
npm run dev
```

Checks:

```bash
npm run typecheck
npm run lint
npm run build
npm run test:e2e   # needs E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD in .env.local
```

## Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste and run `supabase/schema.sql`, then `supabase/seed.sql`.
3. In **Project Settings → API Keys**, copy the project URL and the **publishable** key
   (older projects: `anon`) into `.env.local` and Vercel. Do not add the secret key.
4. Create your admin login: **Authentication → Users → Add user** (email + password, auto-confirm),
   then run `insert into public.admin_users (user_id) select id from auth.users where email = '<you>';`

Update content later in **Table Editor**: edit `projects` or `skills` rows, untick `is_published` to
hide one, change `sort_order` to reorder.

## Admin area

Sign in at **`/admin`** to read contact messages (search, mark replied, archive, delete, reply by
email) and see analytics (page views, CV downloads, project clicks, referrers, devices). Change your
password at **`/admin/settings`**. Admin pages are `noindex` and disallowed in `robots.txt`.

The same data in the SQL editor:

```sql
select * from contact_submissions order by created_at desc;
select * from project_click_counts;
select * from daily_page_views limit 30;
select * from recruiter_signals;   -- CV downloads and email clicks
```

Optional instant refresh: add a **Database Webhook** on `projects` and `skills`
(insert, update, delete) that sends `POST https://<your-domain>/api/revalidate` with header
`x-revalidate-secret: <REVALIDATE_SECRET>`.

Optional email alerts for new messages: add a Database Webhook on `contact_submissions` (insert) to
your email or Slack tool of choice.

## Deploy to Vercel

1. Import the GitHub repository at [vercel.com/new](https://vercel.com/new). Framework: Next.js (auto-detected).
2. Add the environment variables from `.env.example` under **Settings → Environment Variables**.
3. Deploy.
4. Custom domain: **Settings → Domains → Add** `nirmalkhadka1.com.np`, then create the DNS
   records Vercel shows you in Cloudflare (the domain's nameservers are on Cloudflare).
   Set the Cloudflare records to **DNS only** (grey cloud) so Vercel can issue the certificate.
