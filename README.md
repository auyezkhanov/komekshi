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

### Environments

Production, Preview, and local dev use **separate Neon branches** — Vercel's `development`/`preview` env vars point at a `development` branch, `production` at its own. Local `.env.local` should use the `development` branch's connection strings (`vercel env pull` fetches the right ones automatically) so local runs — including the Playwright suite — never touch or pollute the production database.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Run a production build |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Apply Drizzle migrations to `DATABASE_URL_UNPOOLED` |
| `npm run test:e2e` | Run the Playwright suite (`tests/`) against a running app |

## Testing

`tests/` holds the persisted Playwright suite (auth, master onboarding, booking lifecycle, reviews/rating). CI (`.github/workflows/ci.yml`) runs lint, typecheck, build, and the full suite against a throwaway Postgres service container on every push and PR — it never touches the real Neon database and needs no secrets.

To run it locally, point `DATABASE_URL`/`DATABASE_URL_UNPOOLED` at any Postgres (Neon dev branch or local), then:

```bash
npm run test:e2e
```

Local runs share whatever database you point at across repeated runs, so test fixtures (phone numbers, master names) are randomized per run rather than hardcoded — safe to run over and over without manual cleanup.
