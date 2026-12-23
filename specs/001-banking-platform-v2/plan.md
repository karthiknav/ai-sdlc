# Implementation Plan: Banking platform v2

**Feature ID:** 001-banking-platform-v2
**Spec:** `specs/001-banking-platform-v2/spec.md`
**Status:** Implemented, awaiting review

## 1. Approach

Keep the slice rule and grow it: one backend package and one frontend folder per feature, one migration per schema change. Two existing features (accounts, transactions) gain fields and endpoints through their own public services. Four features are new (payees, cards, goals, dashboard). `demodata` is a removable fixture nobody depends on. The frontend gains a design-token layer, a shared UI kit and an extension mechanism (slots) so features can add to each other's screens without editing them.

## 2. Constitution check

| Rule | Complies? | Notes |
|---|---|---|
| P1 | Partly | Spec written alongside the code at the owner's request; needs human approval |
| P2 | Yes | New packages/folders. Changes to accounts and transactions only extend their public services (`findByNumber`, status operations, `search`, `export`, `findInRange`, `recent`, `getTransfer`). Cards, payees, goals and dashboard use other features only through `*Service` and `*Response`. `PageResponse` lives in `common` |
| P3 | Yes | Tests for every scenario (section 7) |
| P4 | Yes | `BigDecimal` scale 2; purchases are withdrawals in the same DB transaction; accounts are locked before card spend and goal earmarking |
| P5 | Yes | Unauthenticated (baseline). Card numbers never stored; CSV injection and LIKE wildcards handled; no new secrets |
| P6 | Yes | All errors via `NotFoundException` / `BusinessRuleException` and the global handler |
| P7 | Yes | V3 to V7 migrations; no existing migration edited |
| P8 | Partly | The scope is large by request; each feature is independent. Existing tests were adapted to the new UI, not weakened (behaviours kept, more added) |
| P9 | Yes | Nothing under `.github/`, `.specify/`, `harness/`. **Follow-up for a human:** `.github/copilot-instructions.md` could mention slots and `npm run screenshots` |

## 3. Backend design

| Method | Path | Notes |
|---|---|---|
| PATCH | `/api/accounts/{id}` | `{nickname}` |
| POST | `/api/accounts/{id}/freeze\|unfreeze\|close` | status changes |
| GET | `/api/transactions` | filters `accountId,type,category,from,to,q,page,size` → `PageResponse` |
| GET | `/api/transactions/export` | CSV, same filters, max 5000 rows |
| GET | `/api/transactions/categories` | enum values |
| GET | `/api/transfers/{transferId}` | both legs |
| GET/POST | `/api/payees`, PATCH/DELETE `/api/payees/{id}` | |
| GET/POST | `/api/cards`; POST `/{id}/freeze\|unfreeze\|cancel`; PUT `/{id}/limit`; POST/GET `/{id}/purchases` | |
| GET/POST | `/api/goals`; PUT/DELETE `/{id}`; POST `/{id}/contributions\|withdrawals` | |
| GET | `/api/dashboard?currency&days` | one call for the overview |

- **Migrations:** V3 account `status`, `nickname`; V4 transaction `category` + index; V5 `payees`; V6 `cards`, `card_purchases`; V7 `goals`.
- **Dependencies between features (no cycles, enforced by ArchUnit):** payees → accounts; cards → accounts, transactions; goals → accounts; dashboard → accounts, transactions; transactions → accounts; demodata → all.
- **Architecture rules added:** repositories, controllers and entities must be non-public; `common` depends on no feature; nothing depends on `demodata`.
- **New dependencies:** none on the backend.

## 4. Frontend design

- **Styles:** `src/styles/` tokens (light/dark/density), base, layout, components, charts, visuals.
- **Shared:** `shared/ui` (Button, Card, Form fields, Modal/FormModal/ConfirmDialog, Toast, Menu, Pagination, Badge, Stat, charts), `shared/hooks` (`useQuery`, `useMutation`, `invalidateQueries`, `useDebouncedValue`), `shared/theme` (settings), `shared/api/client` (GET/POST/PUT/PATCH/DELETE, query strings, 204).
- **Extension points:** `FeatureModule` gains `icon`, `section`, `nav`, `quickActions`, `slots`. Slots: `account.actions`, `account.sections`, `dashboard.widgets`. `Slot` isolates failures.
- **Features:** dashboard, accounts (+detail), transactions (activity, transfer), cards, payees, goals, settings, design.
- **Frontend dependency graph:** transactions → accounts, payees; cards → accounts, transactions; goals → accounts; design → cards, goals (public visuals only); settings → accounts.
- **New dependency:** `playwright-core` (dev only), to drive the already-installed Edge/Chrome for `npm run screenshots`. No browser download; no runtime dependency added.

## 5. Edge cases

- Frozen account: allowed to receive (deposit, transfer in), refuses everything outgoing including card spend.
- Earmarks are soft: they are not re-checked when cash leaves the account.
- Daily buckets are UTC days; the dashboard never adds currencies together.
- Demo data back-dates ledger rows after creation; that is the one write that bypasses the services, and it is limited to the fixture.

## 6. Risks and open decisions

- Demo data on by default for developer convenience; set `BANK_DEMO_DATA=false` for an empty bank. Deployments must not enable it.
- `invalidateQueries` refetches every mounted query after a write: simple and correct, slightly chatty.

## 7. Test strategy

| Scenarios | Test |
|---|---|
| ACC-1..6 | `AccountLifecycleApiTest` |
| TXN-1..7 | `TransactionSearchApiTest` (and the original `TransactionApiTest`) |
| PAY-1..5 | `PayeeApiTest` |
| CRD-1..8 | `CardApiTest` |
| GOL-1..6 | `GoalApiTest` |
| DSH-1..4 | `DashboardApiTest` |
| DEMO-1..3 | `DemoDataTest` |
| Architecture | `ArchitectureTest` |
| UI-1, UI-2 | `registry.test.ts`, `Slot.test.tsx` |
| UI-3 | `Modal.test.tsx` and the dialog tests of each page |
| UI-4 | `SettingsPage.test.tsx` |
| UI-5 | `DesignPage.test.tsx`; `npm run screenshots` |
| UI-6 | page tests that write and then see refreshed data (Activity deposit, Goals add money, Payees favourite) |
| Pages | `AccountsPage`, `AccountDetailPage`, `ActivityPage`, `TransferPage`, `PayeesPage`, `CardsPage`, `GoalsPage`, `DashboardPage` tests |
