# MedSetu — medical-tourism coordination platform

Full-stack site for a company that coordinates international patients travelling
to India for surgery. MedSetu is a **coordination company, not a hospital**: it
manages hospital selection, itemised quotes, doctor consults, the medical visa,
travel, stay and aftercare for a flat ₹50,000 coordination fee.

## Stack

- Next.js 15 App Router + TypeScript, server actions
- Supabase (Postgres, Auth, Storage) via `@supabase/ssr` cookie sessions
- Plain CSS design system (no UI libraries)
- Security headers set in `next.config.ts`

## Setup

1. Create a Supabase project.
2. In the SQL editor, run `supabase/schema.sql` end to end.
3. Run `supabase/seed.sql` (treatments + placeholder hospitals; hospital names
   are placeholders pending signed partners).
4. Create demo users in Dashboard → Authentication (e.g. `admin@`, `staff@`,
   `patient@medsetu.example`), then promote roles as described at the bottom of
   `seed.sql`. The `on_auth_user_created` trigger creates each profile and
   patient row automatically; only admins can change roles.
5. Copy `.env.example` to `.env.local` and fill in the project URL and anon key.
   The service-role key is never used by this app.
6. `npm install && npm run dev`.

## Security model (non-negotiables, all enforced in `supabase/schema.sql`)

- RLS on every table. Anonymous visitors see zero cases and zero leads.
- Patients see only their own case and its rows; staff see everything.
- Role changes are blocked by trigger unless done by an admin.
- Public enquiries only via the `submit_enquiry` RPC: server-side validation and
  a per-IP rate limit; direct inserts to `leads` are denied by RLS.
- Uploads restricted to PDF/JPEG/PNG/HEIC/WebP and 10 MB, checked in the server
  action; the `case-documents` bucket is private with folder-scoped storage
  policies (`<uid>/<case_id>/<file>`).
- `activity_log` is append-only: staff-only reads, no update/delete grants.
- No service-role key in the client. CSP, HSTS, X-Frame-Options and nosniff set
  in `next.config.ts`.

## Areas

- **Public site**: home (savings calculator, trust strip, process, treatment and
  hospital cards, pricing, FAQ, enquiry form), treatments (list + detail),
  hospitals, how it works, cost estimator, contact, login, signup.
- **Patient portal** (`/portal`): case summary with eight-stage timeline, quote
  breakdown, document upload with 60-second expiring download links,
  appointments, read-only payments, visa status, message thread.
- **Ops console** (`/ops`, staff only): KPI cards, lead inbox with status
  changes and one-click convert-to-case, filterable case list, case workspace
  (stage, itemised quote builder, payments, visa, appointments, document
  verification, internal notes), hospital network.

## Copy rules

Indian English throughout. MedSetu never promises clinical outcomes; all costs
are labelled indicative, not binding.
