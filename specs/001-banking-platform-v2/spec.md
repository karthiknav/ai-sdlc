# Feature Spec: Banking platform v2

**Feature ID:** 001-banking-platform-v2
**Status:** Implemented on request of the repository owner (the spec was written alongside the code, not approved before it; see Approval)
**Source:** "Evolve this application into a better one with better screens and functionalities, so that it is easy to add new features and can be confirmed visually."
**Constitution version:** 1.0.0

## 1. Summary

The baseline app lists accounts and moves money. This epic turns it into a small but complete banking app: a dashboard, richer accounts, searchable activity, payees, debit cards, savings goals and settings, on a redesigned UI with a shared component kit, so that a new feature is still one folder per side and every screen can be checked by eye.

## 2. User stories

- **US-1:** As a customer I want an overview of balances, income, spending and recent activity, so I see where I stand at a glance.
- **US-2:** As a customer I want to rename, freeze and close accounts, so I control them.
- **US-3:** As a customer I want to search, filter, page and export my activity, and see a receipt for a transfer.
- **US-4:** As a customer I want saved payees (with favourites) so I can send money quickly.
- **US-5:** As a customer I want debit cards I can freeze, limit and spend with.
- **US-6:** As a customer I want savings goals that reserve part of a balance.
- **US-7:** As a developer I want to add a feature by adding a folder, and to contribute to existing screens without editing them.
- **US-8:** As a reviewer I want to see every screen, in light and dark, without clicking through the app.

## 3. Acceptance scenarios

IDs are prefixed by area. Each is named in the `@DisplayName` of a backend test, or in the title of a frontend test (see plan section 7).

### Accounts
- **ACC-1:** A new account is ACTIVE and keeps an optional nickname.
- **ACC-2:** An account can be renamed; a blank nickname clears it; over 60 characters is a 400.
- **ACC-3:** A frozen account accepts deposits and refuses withdrawals (`ACCOUNT_FROZEN`) until unfrozen.
- **ACC-4:** Closing needs a zero balance (`ACCOUNT_NOT_EMPTY`); a closed account refuses all movements (`ACCOUNT_CLOSED`).
- **ACC-5:** Only ACTIVE can be frozen (`ACCOUNT_NOT_ACTIVE`); only FROZEN can be unfrozen (`ACCOUNT_NOT_FROZEN`).
- **ACC-6:** A transfer cannot leave a frozen account but can arrive in one.

### Transactions
- **TXN-1:** The category list is served by the backend.
- **TXN-2:** Deposits and withdrawals keep an optional category; an unknown one is a 400.
- **TXN-3:** `GET /api/transactions` filters by account, type, category, text and date range, newest first, and pages.
- **TXN-4:** `%` and `_` in the text filter match literally.
- **TXN-5:** A reversed date range is `INVALID_DATE_RANGE` (422).
- **TXN-6:** `GET /api/transactions/export` returns CSV with the same filters; cells starting with `= + - @` are neutralised.
- **TXN-7:** `GET /api/transfers/{id}` returns both legs; unknown id is 404.

### Payees
- **PAY-1:** Adding a payee resolves the account behind the number (id, currency, status).
- **PAY-2:** Unknown number is `UNKNOWN_ACCOUNT_NUMBER` (422); malformed input is 400.
- **PAY-3:** The same account twice is `PAYEE_EXISTS`.
- **PAY-4:** Favourites list first.
- **PAY-5:** Payees can be renamed and deleted (204, then 404).

### Cards
- **CRD-1:** Issuing stores only the last four digits; status ACTIVE; unknown account is 404.
- **CRD-2:** A purchase withdraws from the account (ledger entry with category) and is recorded on the card.
- **CRD-3:** A purchase over the monthly limit is `CARD_LIMIT_EXCEEDED`; the limit can be changed or removed.
- **CRD-4:** A frozen card refuses purchases (`CARD_NOT_ACTIVE`) until unfrozen.
- **CRD-5:** A cancelled card is terminal (`CARD_CANCELLED`).
- **CRD-6:** A purchase the account cannot cover (`INSUFFICIENT_FUNDS`) leaves no trace.
- **CRD-7:** A frozen account blocks card purchases (`ACCOUNT_FROZEN`).
- **CRD-8:** Cards can be listed per account.

### Goals
- **GOL-1:** A goal starts empty in its account's currency; invalid input is 400/404/422 (`ACCOUNT_REQUIRED`).
- **GOL-2:** Contributions raise progress until completed; beyond target is `GOAL_TARGET_EXCEEDED`.
- **GOL-3:** Money already set aside cannot be set aside twice (`GOAL_EXCEEDS_AVAILABLE`).
- **GOL-4:** Saved money can be taken back, not more than saved (`INSUFFICIENT_GOAL_FUNDS`).
- **GOL-5:** A goal can be edited; target below saved is `GOAL_TARGET_BELOW_SAVED`.
- **GOL-6:** Goals list per account and delete (204, then 404), releasing the earmark.

### Dashboard and demo data
- **DSH-1:** Totals are per currency, never summed across currencies.
- **DSH-2:** Income (deposits), spending (withdrawals), previous-period figures, zero-filled daily points and category split cover the period; uncategorised spending is OTHER.
- **DSH-3:** `days` is clamped to 7..365.
- **DSH-4:** An unknown currency falls back to the currency with the most accounts.
- **DEMO-1..3:** With `BANK_DEMO_DATA=true` the loader seeds every feature through the real services; ledgers agree with balances; history spans about two months; one account is frozen.

### Frontend
- **UI-1:** Navigation, routes and "New" menu are built from feature manifests; a manifest may contribute to slots on other features' screens.
- **UI-2:** A crashing slot contribution does not break the host screen.
- **UI-3:** Every mutating dialog shows the server's error message and is keyboard-accessible (focus trap, Escape, focus return).
- **UI-4:** Theme (system/light/dark) and density persist; dark mode applies before first paint.
- **UI-5:** `/design` shows every shared component without a backend; `npm run screenshots` captures every screen.
- **UI-6:** After any successful write, data shown anywhere on screen refreshes.

## 4. Functional requirements

- **FR-1:** All new behaviour is exposed under `/api` as documented in plan.md. (ACC, TXN, PAY, CRD, GOL, DSH)
- **FR-2:** The UI uses only the shared kit and design tokens; no feature defines its own colours. (UI-1, UI-5)
- **FR-3:** Demo data is on by default and off in tests. (DEMO)

## 5. Business rules and error codes

| Code | HTTP | When |
|---|---|---|
| `ACCOUNT_FROZEN` | 422 | Money would leave a frozen account |
| `ACCOUNT_CLOSED` | 422 | Any movement on, or second close of, a closed account |
| `ACCOUNT_NOT_EMPTY` | 422 | Closing with a non-zero balance |
| `ACCOUNT_NOT_ACTIVE` / `ACCOUNT_NOT_FROZEN` | 422 | Freeze or unfreeze from the wrong state |
| `INVALID_DATE_RANGE` | 422 | `from` after `to` |
| `UNKNOWN_ACCOUNT_NUMBER` / `PAYEE_EXISTS` | 422 | Adding a payee |
| `CARD_NOT_ACTIVE` / `CARD_NOT_FROZEN` / `CARD_CANCELLED` / `CARD_LIMIT_EXCEEDED` | 422 | Card rules |
| `ACCOUNT_REQUIRED` / `GOAL_EXCEEDS_AVAILABLE` / `GOAL_TARGET_EXCEEDED` / `GOAL_TARGET_BELOW_SAVED` / `INSUFFICIENT_GOAL_FUNDS` | 422 | Goal rules |

## 6. Out of scope

- Authentication and authorisation (still "unauthenticated (baseline)").
- Cross-currency transfers, scheduled or recurring transfers, notifications, statements as PDF.
- Real card networks: card purchases are simulated.

## 7. Non-functional notes

- Money stays `BigDecimal` scale 2; goal earmarks never move money; card purchases are ledger withdrawals in one transaction.
- The full card number is never stored or returned.
- CSV export neutralises formula injection; text search is parameterised and escapes wildcards.
- UI is keyboard-operable, labelled for screen readers, respects `prefers-reduced-motion`, and every chart has a hidden table or legend with the values.

## 8. Open questions

- None. (Assumption made: days are UTC days.)

## 9. Approval

- [x] No `[NEEDS CLARIFICATION]` items
- [ ] Approved by: _pending human review_. The repository owner asked for the work to be done directly; this spec records what was built so reviewers can check it.
