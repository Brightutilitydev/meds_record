# Ozoheve Clinic and Maternity — EHR Hub (Next.js + Neon)

This is the Next.js (App Router + TypeScript) conversion of the `meds_record` PHP/MySQL EHR application, backed by **Neon PostgreSQL**.

## Features & Routes

- `/` — Portal Entry & Staff Sign-In
- `/forgot-password` — Account Recovery (password reset with strength validation + audit log)
- `/settings` — Operator Profile & Avatar Upload (profile images stored in PostgreSQL)
- `/dashboard/receptionist` — New patient admission (`PAT-XXXXXX` MRN generation), returning patient re-queue, and recent admissions
- `/dashboard/nurse` — Triage waiting queue, returning patient lookup, vitals entry (`blood_pressure`, `temperature`, `pulse_rate`, `weight`), and previous vitals history
- `/dashboard/doctor` — Active patient registry queue, metrics, patient purge, and SQL backup export (`/api/backup`)
- `/patients/[id]` — Patient case file: latest vitals banner, clinical encounter & prescription form, visit billing & balance clearing, timeline, and fulfilled Rx clearing
- `/dashboard/pharmacist` — Active prescription fulfillment queue, dispensation logging, auto-discharge when all Rx are fulfilled, and dispensed orders history

## Environment Variables

Configured in `.env.local` (see `.env.example`):

- `DATABASE_URL` — Neon PostgreSQL connection string
- `AUTH_SECRET` — Secret used to sign HTTP-only session cookies

## Scripts

```bash
npm run dev    # Start development server
npm run seed   # Seed demo staff accounts into Neon
npm run build  # Production build
npm run start  # Start production server
```

## Demo Accounts (created by `npm run seed`)

| Role | Email | Password |
| --- | --- | --- |
| Receptionist | `receptionist@hospital.com` | `rcpt123` |
| Nurse | `nurse@hospital.com` | `nurse123` |
| Doctor | `doctor@hospital.com` | `doctor123` |
| Pharmacist | `pharmacist@hospital.com` | `pharm123` |
| Admin | `admin@hospital.com` | `admin123` |
