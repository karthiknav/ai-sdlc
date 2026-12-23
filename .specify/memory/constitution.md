# Bank Constitution

The non-negotiable rules for this repository. Humans and agents both follow them.
Every rule has an ID so plans, reviews and evals can cite it (for example "violates P4").

**Version:** 1.0.0 · **Ratified:** 2026-12-23 · **Amendments:** by pull request with human approval only (see Governance).

## P1. Specs are the contract

- Every feature lives in `specs/<NNN>-<kebab-name>/` as `spec.md`, then `plan.md`, then `tasks.md`.
- Work moves in that order. Do not write a plan from an unapproved spec, and do not write code from unapproved tasks.
- The files in Git are the source of truth. Decisions made in chat are not binding until they are written into the artifact.
- If something is unknown, write `[NEEDS CLARIFICATION: question]` in the artifact. Never guess, and never invent requirements.
- Every acceptance scenario has an ID (`AC-1`, `AC-2`, ...) so tasks and tests can reference it.

## P2. One feature, one slice

- Backend: a feature is one package under `com.example.bank.<feature>/` containing its entity, repository, service, controller and DTOs. Frontend: a feature is one folder `frontend/src/features/<feature>/` with a `feature.tsx` manifest.
- A feature talks to another feature only through that feature's public API: its `*Service` and `*Response` records on the backend, its `index.ts` on the frontend. Never use another feature's entity, repository, or internal files.
- Features have no dependency cycles. `common` and `shared` never depend on a feature.
- Do not edit existing features to add a new one, other than a minimal change to a public API that the new feature needs. Call this out in the plan.
- Cross-cutting behaviour (rate limiting, audit logging, authentication) is added in `common/` or as a filter or aspect. It is not copied into each feature.

## P3. Tests come first

- Write a failing test, then the code that makes it pass, then refactor.
- Every acceptance scenario (`AC-n`) has at least one automated test that names it.
- Backend: test through HTTP using `ApiTestSupport` and MockMvc. `ArchitectureTest` must stay green.
- Frontend: component tests next to the code, using `mockApi`. Lint, typecheck and build must stay green.
- A task is done only when `mvn test` (backend) and `npm run lint && npm run typecheck && npm test && npm run build` (frontend) pass for the parts it touched. Do not delete or weaken a test to make it pass.

## P4. Money is correct

- Use `BigDecimal` for money on the backend, with 2 decimal places. Never `float` or `double`. The UI never does money arithmetic that the backend has not confirmed.
- Money-changing operations are atomic. They lock every account they touch in ascending id order and write their ledger entries in the same transaction.
- Ledger entries (`transactions`) are immutable: no updates, no deletes. Corrections are new entries.
- An account balance never goes negative. A currency is an ISO 4217 code and does not change after creation.
- Any currency conversion states its rate source and rounding rule (`HALF_EVEN`, 2 decimals) in the plan.

## P5. Security and secrets

- No secrets, tokens, passwords or real personal data in the repository, logs, tests or examples. Configuration comes from environment variables.
- Validate every external input at the controller boundary with Jakarta Validation. Use parameterised queries only (Spring Data / JPA). No string-built SQL.
- Do not log full account numbers, request bodies or personal data.
- New endpoints that move or reveal money must state in the plan how they are authorised. Until the authentication feature exists, the plan says "unauthenticated (baseline)" and does not invent a scheme.
- New dependencies need a one-line justification in `plan.md`. Prefer the ones already in use.

## P6. One error contract

- The backend reports errors as RFC 7807 problem responses through `GlobalExceptionHandler`. Features throw `NotFoundException` (404) or `BusinessRuleException(code, message)` (422). They do not build error responses.
- Business-rule `code` values are stable, UPPER_SNAKE_CASE and documented in the spec. Clients may depend on them.
- Frontend features show server messages through `ErrorMessage` and the shared API client.

## P7. Schema changes are migrations

- The database schema changes only through a new numbered Flyway file in `backend/src/main/resources/db/migration/`. Never edit a migration that has been merged.
- Entities must match the schema (Hibernate runs in `validate` mode).

## P8. Keep changes small and in scope

- Implement what the spec asks for and nothing more. No unrelated refactors, renames or formatting changes.
- Keep new code in the style of the surrounding code.
- Prefer the smallest design that satisfies the spec. Explain any added abstraction in the plan.

## P9. Protected paths and human gates

- Agents must not modify: `.github/` (workflows, agents, CODEOWNERS, instructions), `.specify/` (including this file), `harness/`, or `.vscode/mcp.json`. If a task seems to require it, stop and ask a human.
- Agents write only the files their role allows (see each agent profile).
- Humans approve at four gates: Spec PR, Design PR, Code PR, Production deploy. An agent never approves or merges its own work.
- An agent that is blocked, looping or unsure stops and reports instead of retrying indefinitely. Three failed attempts at the same step means stop and escalate.

## Governance

- This constitution overrides other guidance when they conflict, except for explicit instructions in a task from a human maintainer.
- Amendments are made by pull request, approved by a human code owner, with the version bumped (major for removing or reversing a rule, minor for adding one, patch for wording).
- A plan that needs to break a rule must say so in its Constitution Check, name the rule ID, justify it, and wait for explicit human approval at the Design gate.
