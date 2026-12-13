# Ramdev Clinic & Diagnostic Centre Website

A fullstack, responsive, SEO-ready web application built with **Next.js (App Router + TypeScript)**, **Tailwind CSS**, and **SQLite (`node:sqlite`)** for clinics and small-scale hospitals.

## Key Features

- **Public Clinic Website (`/`, `/about`, `/services`, `/doctors`, `/appointment`, `/contact`)**
  - Healthcare-themed blue, white, and light-green UI with responsive mobile navigation
  - Hero banner, About Us, Medical Services/Departments, Doctors & Medical Team, Why Choose Us, Patient Testimonials, and Footer
  - Online Patient Appointment Request Form with dynamic department-to-doctor filtering, Zod validation, and reference-code confirmation
  - Google Maps integration, Get Directions button, WhatsApp Contact & Floating Chat button, and 24/7 emergency helpline
- **Secure Admin Portal (`/admin/login`, `/admin`)**
  - Password hashing with `bcryptjs`, HTTP-only JWT session cookies (`jose`), and Next.js Middleware protection
  - Dashboard analytics: total appointment requests, unique patient submissions, status breakdown, department chart, and recent trend
  - Appointment management: search, filter, view full patient details, update status (`Pending`, `Approved`, `Rejected`, `Completed`), add admin notes, or message patients on WhatsApp
  - Full CMS: manage doctors & departments, edit homepage hero/about/why-choose-us content, manage testimonials, contact details, Google Maps, SEO metadata, Google Analytics, Google Search Console verification, and social links
- **SEO & Digital Marketing**
  - Dynamic `<title>`, meta description, healthcare keywords, OpenGraph, and `MedicalClinic` JSON-LD structured data
  - Dynamic `/sitemap.xml` and `/robots.txt`
  - Configurable Google Analytics 4 (`gtag.js`) and Google Search Console verification tag

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (`.env.local` is pre-created for local development; copy `.env.example` for production):
   - `DATABASE_PATH=./data/clinic.db`
   - `JWT_SECRET=...`
   - `NEXT_PUBLIC_SITE_URL=http://localhost:3000`
   - `ADMIN_EMAIL=admin@ramdevclinic.in`
   - `ADMIN_PASSWORD=Admin@12345`
3. Start development server:
   ```bash
   npm run dev
   ```
4. Build and run production server:
   ```bash
   npm run build
   npm start
   ```

## Default Admin Credentials

- **URL:** `/admin/login`
- **Email:** `admin@ramdevclinic.in`
- **Password:** `Admin@12345`

# clnic
