# Adding a feature

A feature is a folder on the backend and a folder on the frontend. Nothing that already exists needs editing, apart from a new database migration when the feature stores data. The existing `goals` feature is the best small example to copy (`backend/.../goals/`, `frontend/src/features/goals/`); `payees` is the smallest.

Use a made-up `rewards` feature as the running example.

## Backend: `backend/src/main/java/com/example/bank/rewards/`

1. **Create the package** `com.example.bank.rewards` with the same shape as `goals/`:

   | File | Visibility | Role |
   |---|---|---|
   | `Reward` | package-private | JPA entity |
   | `RewardRepository` | package-private | Spring Data repository |
   | `RewardService` | `public` | The feature's public API; transactional business logic |
   | `RewardController` | package-private | REST endpoints under `/api/...` |
   | `*Request` / `*Response` records | `public` | The API contract; validate input with Jakarta annotations |

2. **Add a migration** in `src/main/resources/db/migration/` with the next free number (currently `V8__create_rewards.sql`). Never edit an applied migration. Hibernate runs in `validate` mode, so the entity must match the table.
3. **Errors:** throw `NotFoundException` (404) or `BusinessRuleException("SOME_CODE", "message")` (422). Do not build error responses yourself; `GlobalExceptionHandler` does it. Use stable, upper-case codes and list them in the spec.
4. **Money** is `BigDecimal` with scale 2. Never `double`.
5. **Using another feature:** call its public `*Service` and use its `*Response` records. Do not use its entity or repository. If you need something it does not offer, add a method to its service. To move money, call `TransactionService` (see how `cards` does purchases: lock the account first, then withdraw, in one transaction).
6. **Lists that can grow** return `PageResponse` from `common/paging`. Filters on the ledger live in `transactions` (`TransactionQuery`); add a field there rather than a second search.
7. **Categories:** spending categories are the `TransactionCategory` enum. Add a value there, and the UI, filters and dashboard chart pick it up (the frontend gets the list from `/api/transactions/categories`).
8. **Tests:** extend `ApiTestSupport` (helpers `getJson`, `postJson`, `patchJson`, `putJson`, `deleteOk`, `createAccount`, `deposit`, `withdraw`) and test through HTTP, as in `GoalApiTest`. Name each test with `@DisplayName("ABC-1: ...")` after its acceptance scenario. `ArchitectureTest` checks automatically that there are no cycles, that repositories, controllers and entities are not public, that other features do not reach into yours, and that nothing depends on `demodata`.
9. **Demo data (optional):** to show your feature in the demo, add seeding to `demodata/DemoDataLoader`, through your public service only.

## Frontend: `frontend/src/features/rewards/`

1. **Create the folder** with these files:

   | File | Role |
   |---|---|
   | `types.ts` | TypeScript types that mirror the backend records |
   | `api.ts` | Calls through `@/shared/api/client` (`api.get/post/put/patch/delete`; `buildQuery` for query strings) |
   | `RewardsPage.tsx` | The UI |
   | `index.ts` | **Only if other features need something from this one**; export just that (a hook, a type, a small component) |
   | `feature.tsx` | The manifest (below) |

2. **Build the page from the kit** in `@/shared/ui`: `PageHeader`, `Card`, `Stat`, `Badge`, `EmptyState`, `Skeleton`, `Alert`, `ProgressBar`, form fields (`TextField`, `MoneyField`, `SelectField`, `SearchField`, `Segmented`), `FormModal` / `ConfirmDialog`, `Menu`, `Pagination`, `useToast`, and the charts (`TrendChart`, `DonutChart`, `Sparkline`). Open `/design` to see them all. Use only the CSS variables from `src/styles/tokens.css`; do not hard-code colours, so dark mode and density work for free.
3. **Data:**
   - Read with `useQuery('rewards', () => listRewards())`. The key is also the cache identity; add anything the result depends on to it.
   - Write with `useMutation(fn)`. `run(input)` never throws: it returns the result, or `undefined` and sets `error` (show it with `ErrorMessage`, or pass `error` to `FormModal`). After any successful write every mounted query refetches, so other screens stay fresh with no wiring.
4. **Write the manifest** `feature.tsx`. This is what makes the feature appear in the navigation, the router, the "New" menu and other screens:

   ```tsx
   import type { FeatureModule } from '@/features/types'
   import { RewardsBadge } from './contributions'
   import { RewardsPage } from './RewardsPage'

   const feature: FeatureModule = {
     id: 'rewards',
     label: 'Rewards',
     order: 60,                 // position in the sidebar
     path: '/rewards',          // sidebar link target; must be one of the routes
     icon: 'target',            // a name from shared/ui/Icon
     section: 'main',           // 'main' | 'tools' | 'system'
     quickActions: [{ label: 'New reward', path: '/rewards?new=1' }],  // "New" menu in the top bar
     routes: [{ path: '/rewards', element: <RewardsPage /> }],
     slots: {                   // optional: add to other features' screens
       'dashboard.widgets': [{ id: 'rewards.widget', order: 20, component: RewardsBadge }],
     },
   }
   export default feature
   ```

   - `nav` replaces the single `label`/`path` link with several (see `transactions`, which has Activity and Transfer).
   - A page opens its "create" dialog when the URL has `?new=1`, so that quick actions can deep-link to it.
5. **Slots** are how you put something on another feature's screen without editing it. Available: `account.actions` (header buttons on an account), `account.sections` (full-width cards under an account), `dashboard.widgets`. Each contribution is wrapped in an error boundary, so a bug in yours cannot break the host page. To create a new extension point, add it to `SlotProps` in `features/types.ts` and render `<Slot name="..." props={...} />` in the host page.
6. **Do not edit** `registry.ts`, `App.tsx` or `Layout.tsx`. The registry picks up every `features/*/feature.tsx`, and `registry.test.ts` fails if ids or route paths collide.
7. **Boundaries:** import another feature only through its index (`@/features/accounts`), never its internals. ESLint enforces this.
8. **Tests:** put `*.test.tsx` next to the page. `mockApi` (`src/test/mockApi.ts`) stubs `fetch` by method and path (handlers receive the body and query); `renderPage` (`src/test/render.tsx`) wraps a page in the providers it needs. Tests exercise the real API client.
9. **Look at it:** add your page to `frontend/scripts/screenshots.mjs` (one entry in the `shots` array) so `npm run screenshots` captures it, and open it in dark mode and at mobile width.

## Definition of done for a feature

- Backend: `mvn test` passes, including `ArchitectureTest`.
- Frontend: `npm run lint && npm run typecheck && npm test && npm run build` pass.
- The request/response shapes in `types.ts` match the backend records (check Swagger UI at `/swagger-ui.html`).
- `npm run screenshots` shows the new screen with no browser errors, and the image is in `docs/screenshots/`.
- For the SDD workflow: the feature has `specs/<NNN>-<name>/spec.md`, `plan.md` and `tasks.md` committed with it, and test names carry the acceptance-scenario IDs.
