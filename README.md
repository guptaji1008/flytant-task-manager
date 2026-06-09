# TaskFlow — Task Management Dashboard

A production-style task management application built for the Flytant Full Stack
Developer assignment. Users can register, sign in, and manage their tasks with
live dashboard metrics, search, and status filtering.

**Stack:** Next.js 15 (App Router) · TypeScript · TanStack Query · ShadCN UI ·
Tailwind CSS · MongoDB (Mongoose) · JWT auth (via `jose`) · Zod.

---

## Features

- **Authentication** — register, login, logout, protected routes. JWT stored in
  an httpOnly cookie; sessions verified in middleware and again server-side.
- **Dashboard metrics** — total, completed, pending, and completion percentage,
  computed with a MongoDB aggregation and updated live after every task action.
- **Task management** — create, edit, delete, mark complete, search by text, and
  filter by status.
- **TanStack Query** — caching, loading and error states, optimistic updates for
  completing and deleting tasks (with rollback on failure), and cache
  invalidation after mutations.
- **UX** — responsive and mobile-first, keyboard-focusable controls, distinct
  loading / empty / error / filtered-empty states, toast feedback.

---

## Getting started

### Prerequisites

- Node.js 18.18+ (Node 20 LTS recommended)
- A MongoDB database — local (`mongod`) or a free MongoDB Atlas cluster

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example file and fill in the values:

```bash
cp .env.example .env
```

| Variable                 | Description                                              |
| ------------------------ | -------------------------------------------------------- |
| `MONGODB_URI`            | MongoDB connection string (local or Atlas)               |
| `JWT_SECRET`             | Long random string used to sign access tokens            |
| `JWT_EXPIRES_IN_SECONDS` | Token lifetime in seconds (optional, defaults to 7 days) |

Generate a strong secret with:

```bash
openssl rand -base64 32
```

### 3. Run the dev server

```bash
npm run dev
```

Open http://localhost:3000 — you'll be redirected to `/login`. Create an account
to reach the dashboard.

### Available scripts

| Script                 | Purpose                                |
| ---------------------- | -------------------------------------- |
| `npm run dev`          | Start the development server           |
| `npm run build`        | Production build                       |
| `npm run start`        | Run the production build               |
| `npm run lint`         | Lint with ESLint (flat config)         |
| `npm run format`       | Format the codebase with Prettier      |
| `npm run format:check` | Verify formatting without writing      |

---

## Project structure

The layout follows a **feature-based architecture**. Cross-cutting primitives
live under `lib`, `components/ui`, `hooks`, and `utils`; each domain owns its
API calls, hooks, and components under `features/<domain>`.

```
src/
├── app/
│   ├── (auth)/                 # Route group: login + register (public)
│   ├── (dashboard)/            # Route group: protected dashboard
│   ├── api/                    # REST API route handlers (Node.js runtime)
│   │   ├── auth/               #   register · login · logout · me
│   │   └── tasks/              #   list/create · [id] get/patch/delete
│   ├── layout.tsx              # Root layout, fonts, providers
│   ├── providers.tsx           # TanStack Query client provider
│   └── globals.css             # Tailwind + ShadCN design tokens
├── components/
│   ├── ui/                     # ShadCN primitives (button, dialog, …)
│   └── layout/                 # App chrome (dashboard header)
├── features/
│   ├── auth/                   # api / hooks / components
│   └── tasks/                  # api / hooks / components
├── hooks/                      # Shared hooks (useDebounce)
├── lib/                        # db, auth, validations, api-client, utils
├── models/                     # Mongoose models (User, Task)
├── services/                   # Server-side business logic (auth, tasks)
├── types/                      # Shared TypeScript types
├── utils/                      # Pure helpers (date formatting)
└── middleware.ts               # Edge route protection
```

---

## API reference

All responses use a consistent envelope: `{ data }` on success, or
`{ error: { message, details } }` on failure, with appropriate HTTP status codes.

### Auth

| Method | Endpoint             | Description                          |
| ------ | -------------------- | ------------------------------------ |
| POST   | `/api/auth/register` | Create an account, sets auth cookie  |
| POST   | `/api/auth/login`    | Sign in, sets auth cookie            |
| POST   | `/api/auth/logout`   | Clears the auth cookie               |
| GET    | `/api/auth/me`       | Returns the current session user     |

### Tasks (all require authentication)

| Method | Endpoint          | Description                                          |
| ------ | ----------------- | ---------------------------------------------------- |
| GET    | `/api/tasks`      | List tasks. Query: `search`, `status`, `includeStats` |
| POST   | `/api/tasks`      | Create a task                                        |
| GET    | `/api/tasks/:id`  | Get a single task                                    |
| PATCH  | `/api/tasks/:id`  | Update a task (partial)                              |
| DELETE | `/api/tasks/:id`  | Delete a task                                        |

### Task shape

```ts
{
  id: string;
  title: string;
  description: string;
  status: "pending" | "completed";
  dueDate: string | null; // ISO string
  createdAt: string;       // ISO string
  updatedAt: string;       // ISO string
}
```

---

## Architecture decisions

**Next.js API routes as the backend.** The brief allows either Next.js API
routes or a separate Node.js backend. I chose API routes, which run on the
Node.js runtime, so this is still a Node backend — it just lives in the same
deployable. This keeps a single codebase, shared types between client and
server, and a one-command deploy to Vercel (the brief's preferred host). If a
standalone service were required, the `services/` layer is already decoupled
from HTTP and could be lifted into Express with little change.

**Layered server code.** Route handlers stay thin: they parse and validate
input (Zod), then delegate to a `services/` layer that owns all database access
and business rules. This keeps HTTP concerns separate from domain logic and
makes the services independently testable.

**Validation with Zod, shared with forms.** The same schemas validate API
input and drive the client forms, so the input contract has a single source of
truth and the two can't drift apart.

**Auth via `jose`, not `jsonwebtoken`.** Next.js middleware runs on the Edge
runtime, where `jsonwebtoken` (which depends on Node crypto) doesn't work.
`jose` is Edge-compatible, so the same sign/verify logic runs in both middleware
and API routes. Tokens are stored in an httpOnly, SameSite=Lax cookie so they
aren't readable from JavaScript.

**Defense in depth on protected routes.** Middleware blocks unauthenticated
requests to `/dashboard` at the edge, and the dashboard layout re-checks the
session on the server before rendering. Every task query is also scoped to the
authenticated user's id, so one user can never read or mutate another's tasks.

**Stats in the database.** Dashboard metrics are computed with a single
aggregation rather than pulling every document into memory, so they scale as a
user's task count grows.

**Optimistic updates where they matter.** Toggling completion and deleting are
optimistic with rollback — those are the highest-frequency actions and benefit
most from instant feedback. Create and edit invalidate and refetch, which keeps
them simple and correct (the server assigns ids and timestamps).

**ShadCN components, not a component dependency.** The UI primitives are copied
into `components/ui` so they're fully owned and customizable, styled through CSS
variables in `globals.css` (indigo accent).

---

## Assumptions made

- **One deployable.** API routes serve as the backend (see above). No separate
  server process.
- **Single-user ownership.** Tasks belong to one user; there's no sharing or
  collaboration, which the brief doesn't ask for.
- **`dueDate` is optional.** The schema lists it, but a task is still valid
  without one; the UI treats it as optional and flags overdue pending tasks.
- **Date-only due dates.** The date picker captures a calendar day (stored at
  UTC midnight) rather than a specific time, which fits task due dates.
- **Session model.** A single httpOnly JWT cookie; no refresh-token rotation, as
  that's beyond the scope of this assignment.
- **Tailwind CSS v3.** Chosen over v4 for stability and the most predictable
  ShadCN integration.

---

## Deployment (Vercel)

1. Push this repository to GitHub.
2. Import it into Vercel.
3. Add the environment variables (`MONGODB_URI`, `JWT_SECRET`, optionally
   `JWT_EXPIRES_IN_SECONDS`) in the Vercel project settings.
4. Deploy. Use a MongoDB Atlas connection string for the hosted database, and
   allow access from Vercel's IPs (or `0.0.0.0/0` for a quick test).
