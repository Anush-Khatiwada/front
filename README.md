# Sahara — frontend for the internproject Django API

A calm, bilingual (English / नेपाली) web frontend for the mental-health
counselling platform behind [Anush-Khatiwada/internproject](https://github.com/Anush-Khatiwada/internproject).

Built with **Next.js 16 (App Router) + TypeScript + Tailwind CSS 4**.

## Features

| Area | What it covers |
| --- | --- |
| Auth | Register, login (JWT access/refresh with auto-refresh), logout |
| Onboarding | Multi-step wizard rendered from `/api/onboarding/questions/`, with personalised `recommended_sections` |
| Professionals | Public directory with search/filters, profile detail, weekly availability, hourly slot picker (NPT, UTC+5:45) |
| Bookings | Create booking (video/audio/chat), cancel, Jitsi join link, status badges |
| Payments | eSewa (hidden-form POST) and Khalti (redirect) initiation, `/payments/[id]` status page — the redirect target the backend returns to |
| Journal | Private CRUD with 6-step mood picker (entries are Fernet-encrypted on the backend) |
| Crisis | 24/7 helpline cards with `tel:` links, sourced from `/api/crisis/resources/` |
| Support | Support topics (3 sections) + guided exercises with completion tracking |
| Talk | "I just want to talk" request queue |
| Professionals | "Join Sahara" application form (POST `/professionals/apply/`) |

## Running

```bash
npm install
npm run build
npm start        # production (recommended)
# or
npm run dev      # development — note: Turbopack dev hydration can be flaky in some sandboxes
```

## Connecting the real Django backend

The app talks to the Django API through a same-origin proxy route:
`src/app/api/django/[...path]/route.ts`.

- **Demo mode (default)** — with no `DJANGO_API_URL`, the proxy serves an
  in-memory mock backend (`src/server/mock-data.ts`, `src/server/mock-api.ts`)
  with realistic seed data, so every page is interactive. The navbar shows a
  "Demo mode" pill. Demo account: `aasha@example.com` / `Sahara@123`.
- **Live mode** — set `DJANGO_API_URL=http://127.0.0.1:8000` in `.env.local`
  and restart. All requests (including the `Authorization: Bearer` header) are
  forwarded to the Django server; the trailing slash is appended automatically
  so `APPEND_SLASH` never breaks POSTs.

## Project layout

```
src/
  app/                  pages (App Router)
    api/django/[...path]/route.ts   same-origin API gateway (proxy + demo)
  components/           UI kit, navbar, booking modal, guards
  lib/                  types, API client, auth context, formatters
  server/               demo-mode mock backend (data + router)
```

## Notes

- All times display in Nepal Time (NPT); the backend treats naive times as
  Asia/Kathmandu.
- Language preference (EN/ने) is stored locally and sent to the backend via
  `/auth/me/ PATCH` when changed on the profile page.
- Crisis helpline data in demo mode uses publicly published Nepal numbers;
  in live mode it comes from your database.
