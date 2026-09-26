# Komekshi

On-demand home-services marketplace for Kazakhstan (naimi.kz-style) — clients find and book vetted masters (cleaning, plumbing, electrical, etc.); masters manage incoming requests and build a public rating from reviews. See [PLAN.md](./PLAN.md) for the product plan, architecture decisions, and implementation log.

**Live:** https://naimi-web.vercel.app

## Stack

- [Next.js](https://nextjs.org) App Router + Server Actions (no separate API layer — see PLAN.md ADR-001)
- [Neon](https://neon.tech) Postgres + [Drizzle ORM](https://orm.drizzle.team)
- Tailwind CSS v4
- Phone + OTP auth via a custom cookie session (no third-party auth provider; SMS is a demo on-screen code for now)
- [Playwright](https://playwright.dev) for e2e tests, run in CI on every push/PR

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in a Postgres connection string
npm run db:migrate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Local database

Develop against a **local Postgres**, never the production Neon branch — the same setup CI uses. With PostgreSQL installed (any 16+), a throwaway instance on port 5433 that won't touch an existing server:

```bash
initdb -D ~/.komekshi-pgdata -U postgres --auth=trust
pg_ctl -D ~/.komekshi-pgdata -o "-p 5433" -l ~/.komekshi-pgdata/server.log start
createdb -h localhost -p 5433 -U postgres komekshi
```

Then in `.env.local`:

```
DATABASE_URL="postgresql://postgres@localhost:5433/komekshi"
DATABASE_URL_UNPOOLED="postgresql://postgres@localhost:5433/komekshi"
```

(Docker works just as well: `docker run -d -p 5433:5432 -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=komekshi postgres:16`.)

A local database was chosen over a Neon dev branch after the dev branch silently expired (Neon child branches can carry an expiry date) — and local queries also make the e2e suite ~3× faster than over the network.

Production uses its own Neon branch via Vercel's `production` env vars.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Run a production build |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Apply Drizzle migrations to `DATABASE_URL_UNPOOLED` |
| `npm run test:e2e` | Run the Playwright suite (`tests/`) against a running app |

## Demo data

An empty catalog doesn't show much, so `scripts/seed-demo.mjs` creates ten clearly-labelled **showcase masters** (one or two per category, with sample reviews and illustrated "work photos"):

```bash
node scripts/seed-demo.mjs            # (re)create — safe to run repeatedly
node scripts/seed-demo.mjs --remove   # delete every demo account, profile, review and photo
```

It uses `DATABASE_URL_UNPOOLED` from the environment. Demo profiles are flagged `is_demo`: they carry a «Демо» badge and a banner saying the master and reviews are fictional, and they can't be booked. Their accounts use `demo-…` identifiers that the phone login can never produce, so nobody can sign in as one. Remove them once real masters join.

## Testing

`tests/` holds the persisted Playwright suite (auth, master onboarding, booking lifecycle, reviews/rating). CI (`.github/workflows/ci.yml`) runs lint, typecheck, build, and the full suite against a throwaway Postgres service container on every push and PR — it never touches the real Neon database and needs no secrets.

To run it locally, point `DATABASE_URL`/`DATABASE_URL_UNPOOLED` at any Postgres (Neon dev branch or local), then:

```bash
npm run test:e2e
```

Local runs share whatever database you point at across repeated runs, so test fixtures (phone numbers, master names) are randomized per run rather than hardcoded — safe to run over and over without manual cleanup.
