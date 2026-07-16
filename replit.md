# Smart University Event Management System

A full-stack platform that manages the entire lifecycle of university events — from planning and discovery to registration, attendance, and analytics. Serves three roles: **Student**, **Event Organizer**, and **University Admin**.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/university-events run dev` — run the frontend (port 24371)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + wouter + TanStack React Query
- API: Express 5 with JWT authentication
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — Single source of truth for all API contracts
- `lib/db/src/schema/` — Database schema (users, events, registrations, attendance, feedback, notifications)
- `artifacts/api-server/src/routes/` — Express route handlers (auth, events, registrations, attendance, feedback, notifications, analytics, ai)
- `artifacts/api-server/src/lib/auth.ts` — JWT signing/verification
- `artifacts/api-server/src/middlewares/requireAuth.ts` — Auth middleware + role guard
- `artifacts/university-events/src/` — React frontend

## Seed Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@university.edu | admin123 |
| Organizer | tech.club@university.edu | organizer123 |
| Organizer | career.center@university.edu | organizer123 |
| Student | ali@student.edu | student123 |
| Student | lina@student.edu | student123 |

## Architecture decisions

- JWT tokens stored in localStorage; injected into every API call via `lib/api-client-react/src/custom-fetch.ts`
- Role-based access: students browse/register, organizers create/manage events, admin oversees everything
- AI features are heuristic-based (no external AI API key needed): event planning generates structured plans, recommendations score events by student profile match, learning paths built from career goals
- Waiting list promoted automatically when a registration is cancelled
- Notifications sent automatically on registration and waiting list promotion

## Product

- **Students**: Discover events with AI match scores, register, track attendance, get a personalized learning path, submit feedback
- **Organizers**: Create and manage events, view participants, check attendance (QR/manual), send notifications, use AI event planner, view analytics dashboard
- **Admin**: University-wide analytics, all events/users overview, monthly activity trends

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change before building routes
- `req.params.id` is `string | string[]` in Express 5 — always parse with the Array.isArray guard
- Auth token key in localStorage: `"auth_token"`
