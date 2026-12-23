# Bank: feature-sliced demo app

A small but complete banking application (Spring Boot backend, React frontend) built so that **a new feature is a new folder on each side**, not edits scattered through the code. It is the baseline application for the agentic SDLC / spec-driven development demo described in [docs/implementation-plan.md](docs/implementation-plan.md).

![Dashboard](docs/screenshots/dashboard.png)

## What it does

| Area | Features |
|---|---|
| **Dashboard** | Balances per currency, income vs spending with previous-period change, a daily trend chart, spending by category, recent activity, goal progress |
| **Accounts** | Open with an optional nickname, rename, freeze / unfreeze, close (zero balance only), per-account detail with deposits, withdrawals and history |
| **Activity** | Search and filter the whole ledger (account, type, category, text, dates), paging, CSV export, transaction and transfer receipts |
| **Transfer** | Three steps (details, review, receipt), saved payees, same-currency only |
| **Payees** | Saved recipients resolved from an account number, favourites, rename, delete |
| **Cards** | Issue debit cards (only the last four digits are stored), freeze, cancel, monthly limit, simulated purchases that hit the ledger |
| **Goals** | Savings goals that earmark part of a balance, with progress rings; no money moves |
| **Settings** | Theme (system / light / dark), density, API status |
| **Design system** | `/design` shows every shared component, with no backend needed |

Rules enforced by the backend: amounts are positive with at most 2 decimals, no overdrafts, no self-transfers, no cross-currency transfers, transfers are atomic and lock accounts in a fixed order, frozen accounts cannot send money, closed accounts accept nothing. The full list of error codes is in [specs/001-banking-platform-v2/spec.md](specs/001-banking-platform-v2/spec.md).

There is no authentication yet. It is intentionally left out of the baseline (it is a good next feature to add).

## Screens

| | |
|---|---|
| ![Accounts](docs/screenshots/accounts.png) Accounts | ![Account detail](docs/screenshots/account-detail.png) Account detail |
| ![Activity](docs/screenshots/activity.png) Activity | ![Transfer](docs/screenshots/transfer-review.png) Transfer review |
| ![Cards](docs/screenshots/cards.png) Cards | ![Goals](docs/screenshots/goals.png) Goals |
| ![Payees](docs/screenshots/payees.png) Payees | ![Dark](docs/screenshots/dashboard-dark.png) Dark theme |
| ![Mobile](docs/screenshots/dashboard-mobile.png) Mobile | ![Design system](docs/screenshots/design-system.png) Design system |

All images are generated, not hand-made: `npm run screenshots` (see below) re-captures them from the running app.

## Layout

```text
backend/                    Spring Boot 3.5, Java 17, Maven
  src/main/java/com/example/bank/
    common/                 shared exceptions + one RFC 7807 error handler, PageResponse
    accounts/ transactions/ payees/ cards/ goals/ dashboard/
                            one package per feature: entity, repository, service (public API),
                            controller, request/response records
    demodata/               optional fixture loader (nothing depends on it)
  src/main/resources/db/migration/   Flyway: one numbered SQL file per schema change (V1..V7)
  src/test/                 API tests (MockMvc) + ArchitectureTest guarding the boundaries
frontend/                   React 19, TypeScript, Vite
  src/features/<name>/      feature.tsx (manifest), pages, api.ts, types.ts, index.ts (public API)
  src/features/registry.ts  auto-discovers every features/*/feature.tsx
  src/shared/ui/            the component kit: Button, Card, forms, Modal, Toast, Menu, charts...
  src/shared/               api client, useQuery / useMutation, formatting, theme settings
  src/styles/               design tokens (light, dark, density) and component CSS
  src/app/                  app shell: routes, sidebar and "New" menu built from the registry
  scripts/screenshots.mjs   captures every screen into docs/screenshots/
docs/                       implementation plan, how to add a feature, how to run, screenshots
specs/                      spec, plan and tasks per feature (spec-driven development)
```

## Run it

Prerequisites: JDK 17+, Maven 3.9+, Node 20+.

```bash
# terminal 1: API on http://localhost:8081 (Swagger UI at /swagger-ui.html)
cd backend
mvn spring-boot:run

# terminal 2: UI on http://localhost:5173 (proxies /api and /actuator to the backend)
cd frontend
npm install
npm run dev
```

On start the backend loads **fictional demo data** (six accounts, two months of history, payees, cards, goals) so every screen has something to show. Set `BANK_DEMO_DATA=false` for an empty bank. Data is in memory and resets on restart. Never enable demo data in a real deployment.

Ports: the backend defaults to 8081 (set `SERVER_PORT` to change it). If you do, tell the frontend with `BACKEND_URL`, for example `BACKEND_URL=http://localhost:9000 npm run dev`.

## Check it

```bash
cd backend  && mvn test
cd frontend && npm run lint && npm run typecheck && npm test && npm run build
```

## Confirm it visually

- Open **http://localhost:5173/design** for every component in light and dark.
- With the app running, `cd frontend && npm run screenshots` captures every screen (light, dark, mobile) into `docs/screenshots/` and reports any browser console error. It drives an installed Edge or Chrome through `playwright-core`; nothing is downloaded. Use `BASE_URL` if the UI is not on port 5173 and `OUT` to change the output folder.

## Adding a feature

A feature is one folder per side plus a migration. Its manifest adds the navigation entry, routes, "New" menu actions and even widgets on other features' screens (slots), without editing them. See [docs/adding-a-feature.md](docs/adding-a-feature.md).
