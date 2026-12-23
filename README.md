# Ramdev Clinic & Diagnostic Centre Website

A fullstack, responsive, SEO-ready web application built with **Next.js (App Router + TypeScript)**, **Tailwind CSS**, and **SQLite (`node:sqlite`)** for clinics and small-scale hospitals.

## Key Features

- **Public Clinic Website (`/`, `/about`, `/services`, `/doctors`, `/appointment`, `/contact`)**
  - Healthcare-themed blue, white, and light-green UI with responsive mobile navigation
  - Hero banner, About Us, Medical Services/Departments, Doctors & Medical Team, Why Choose Us, Patient Testimonials (shown once added), and Footer
  - Online Patient Appointment Request Form with dynamic department-to-doctor filtering, Zod validation, reference-code confirmation, and per-IP rate limiting
  - Google Maps integration, Get Directions button, WhatsApp Contact & Floating Chat button, and 24/7 emergency helpline
- **Secure Admin Portal (`/admin/login`, `/admin`)**
  - Password hashing with `bcryptjs`, HTTP-only JWT session cookies (`jose`), Next.js Middleware protection, and login rate limiting
  - Dashboard analytics: total appointment requests, unique patient submissions, status breakdown, department chart, and recent trend
  - Appointment management: search, filter, view full patient details, update status (`Pending`, `Approved`, `Rejected`, `Completed`), add admin notes, or message patients on WhatsApp
  - Full CMS: manage doctors & departments, edit homepage hero/about/why-choose-us content, manage testimonials, contact details, Google Maps, SEO metadata, Google Analytics, Google Search Console verification, and social links
- **SEO & Digital Marketing**
  - Dynamic `<title>`, meta description, healthcare keywords, OpenGraph, and `MedicalClinic` JSON-LD structured data
  - Dynamic `/sitemap.xml` and `/robots.txt`; admin pages are `noindex`
  - Configurable Google Analytics 4 (`gtag.js`) and Google Search Console verification tag
- **Security**: security headers (`X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`), required `JWT_SECRET` and `ADMIN_PASSWORD` in production, no fallback secrets

## Local Development

1. Install dependencies: `npm ci`
2. Create `.env.local` from `.env.example` and set `JWT_SECRET` (required; the app refuses to sign sessions without it).
3. Start the dev server: `npm run dev`
   - Set `SEED_DEMO_DATA=true` to load fake demo appointments and testimonials.
4. Admin login: set `ADMIN_PASSWORD` (at least 10 characters) in `.env.local` before the first start. The admin email is `ADMIN_EMAIL`. Change the password later from the admin panel under Change Password.

## Production Deployment

The app stores data in a local SQLite file, so it needs a host with persistent disk (a VPS, or Docker on any server). Serverless platforms without persistent disks are not supported.

### 1. Configure

```bash
cp .env.production.example .env.production   # fill in every blank value
```

- `JWT_SECRET`: 48+ random bytes. Generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
- `ADMIN_PASSWORD`: required before the **first** start. It creates the only admin account. Later changes to this variable have no effect.
- `NEXT_PUBLIC_SITE_URL`: the public `https://` URL, used for canonical links, sitemap, and OpenGraph.
- `SEED_DEMO_DATA`: keep `false`. Production never seeds fake patients or testimonials.

### 2. Build and run with Docker

```bash
docker compose up -d --build
docker compose logs -f clinic
```

The app listens on `127.0.0.1:3000` only. Data lives in the `clinic-data` Docker volume (`/app/data/clinic.db`). Health check: `GET /api/health`.

### 3. HTTPS and reverse proxy

Put a TLS reverse proxy in front of port 3000. Example `Caddyfile` (Caddy provisions certificates automatically):

```
www.yourclinicdomain.com {
    reverse_proxy 127.0.0.1:3000
}
```

The proxy must set `X-Forwarded-For` (Caddy does by default). Login and appointment rate limits are keyed on that header, so do not expose port 3000 directly to the internet.

### 4. Backups

SQLite can be snapshotted safely while the app is running. Create a snapshot inside the container, then copy it out:

```bash
docker compose exec clinic node -e "const {DatabaseSync}=require('node:sqlite');const d=new DatabaseSync('/app/data/clinic.db');d.exec(\"VACUUM INTO '/app/data/backup.db'\");d.close()"
docker compose cp clinic:/app/data/backup.db ./backups/clinic-$(date +%F).db
```

Outside Docker, use the bundled script: `DATABASE_PATH=./data/clinic.db npm run db:backup ./backups`. Copy backups off the server regularly.

### 5. Updating

```bash
git pull && docker compose up -d --build
```

The schema is created with `CREATE TABLE IF NOT EXISTS`, so existing data is kept across updates.

## Quality Checks

```bash
npm run check          # typecheck + lint + production build
npm audit --omit=dev   # production dependency audit
```

CI (`.github/workflows/ci.yml`) runs typecheck, lint, the high-severity audit, and build on every push and pull request.

## Before Going Live: Content Checklist

- Replace the sample doctor profiles, qualifications, and photos in the admin **Doctors & Departments** tab.
- Add real patient testimonials (with consent) under **Website Content**. The testimonials section stays hidden until at least one exists.
- Set real social media URLs in the admin panel. Seeded values are placeholders (`facebook.com`, etc.).
- Confirm phone, WhatsApp, email, opening hours, and the Google Maps embed under **Contact & Maps**.
- Set the Google Analytics ID and Search Console verification token.
