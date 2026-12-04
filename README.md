# Dense AI — Website & Freelancer / Rater Platform

Human Data Infrastructure for AI. Built with Next.js 16 (App Router), React, TypeScript, Tailwind CSS, Supabase Postgres, and Resend.

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

See `.env.example` for all variables:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com
NEXT_PUBLIC_APP_URL=https://your-domain.com

SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

AUTH_SECRET=replace_with_a_long_random_secret_at_least_32_chars

RESEND_API_KEY=your_resend_api_key
CONTACT_FROM_EMAIL=Dense AI Website <verified-sender@your-domain.com>
CONTACT_TO_EMAIL=densee.ai@gmail.com
ADMIN_NOTIFY_EMAIL=densee.ai@gmail.com
```

Do not commit `.env.local` or secrets to source control.

## Database migrations & first Admin user

1. Run the SQL migrations in order against your Supabase Postgres database:
   - `supabase/migrations/001_rater_platform.sql`
   - `supabase/migrations/002_fk_covering_indexes.sql`
2. Seed the first `ADMIN` user:
   ```bash
   SEED_ADMIN_EMAIL=admin@your-domain.com SEED_ADMIN_PASSWORD=your_strong_password SEED_ADMIN_NAME="Dense AI Admin" node scripts/seed-admin.mjs
   ```

## Scripts

- `npm run dev` — start dev server
- `npm run typecheck` — run TypeScript compiler check
- `npm run lint` — run ESLint (`eslint .`)
- `npm run build` — production build
- `npm start` — start production server

## Key Routes

- Public site: `/`, `/services`, `/services/[slug]`, `/workforce`, `/quality`, `/solutions`, `/about`, `/careers`, `/contributors`, `/contact`, `/privacy`, `/terms`
- Freelancer onboarding & auth: `/join-as-freelancer`, `/login`, `/verification-status`
- Rater Dashboard (`role = RATER`, `status = APPROVED`): `/rater/dashboard`
- Admin Panel (`role = ADMIN`): `/admin`

## End-to-End Verification Flow

1. Click **Join as a Freelancer** (`/join-as-freelancer`), complete Step 1 (basic details + password).
2. Enter the 6-digit OTP sent via email (`email_otps` hashed storage, 10-minute expiry, 60s resend cooldown, max 5 attempts).
3. Complete Step 3 (skills, languages, domain expertise, LinkedIn URL, optional portfolio & resume link) and submit Step 4.
4. Confirm the admin receives an email at `ADMIN_NOTIFY_EMAIL`, an in-app bell notification, and a `SUBMITTED` entry under **Admin Panel -> Rater Applications**.
5. Approve the rater in `/admin`; confirm the rater receives the *"Your profile is verified"* email and sees the welcome banner on `/rater/dashboard`.
6. Create an `ACTIVE` project in `/admin -> Projects`, apply as the rater from `/rater/dashboard -> Available Projects`, then select & assign the rater in `/admin -> Project Selection`.
