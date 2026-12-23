# Repository instructions

This is a small banking app: Spring Boot backend (`backend/`) and React + TypeScript frontend (`frontend/`). It follows spec-driven development. Read `.specify/memory/constitution.md` before doing any work; its rules (P1 to P9) override everything here.

## Workflow

1. `specs/<NNN>-<name>/spec.md`: what and why. Human approves.
2. `plan.md` and `tasks.md`: how. Human approves.
3. Code and tests, one task at a time, tests first.
4. Review and security audit, then human merge.

Use the role agents when they fit: `@spec-author`, `@architect`, `@tdd-coder`, `@security-auditor`. Templates are in `.specify/templates/`.

## Publishing work (IDE flow)

Agents publish their own work as a pull request. A human approves by merging it. **Merged to `main` means approved**; nobody edits a status line by hand.

| Agent | Branch | What it pushes | PR title |
|---|---|---|---|
| `@spec-author` | `spec/<NNN>-<name>` | `specs/<NNN>-<name>/spec.md` | `spec: <feature>` |
| `@architect` | `design/<NNN>-<name>` | `plan.md`, `tasks.md` in the same folder | `design: <feature>` |
| `@tdd-coder` | `impl/<NNN>-<name>` | `backend/`, `frontend/`, that feature's `tasks.md` | `impl: <feature>` (draft) |

- Repository `karthiknav/ai-sdlc`, base branch `main`. Spec and design agents use the `github` MCP server from `.vscode/mcp.json` (VS Code asks you to sign in the first time). `@tdd-coder` uses `git` for commits and the MCP server to open the PR.
- Open a PR only when the artifact has no `[NEEDS CLARIFICATION]` left. Always branch from the latest `main`.
- Never commit or push to `main` or `develop`, never force-push, never merge, approve or close a PR, and never push anything outside the table above.
- After a PR is merged, a human starts the next agent (`@architect` after the spec, `@tdd-coder` after the design).

## Stack and commands

| Area | Stack | Check command |
|---|---|---|
| Backend | Java 17, Spring Boot 3.5, Spring Data JPA, Flyway, H2 (in memory), JUnit 5, MockMvc, ArchUnit | `cd backend && mvn test` |
| Frontend | React 19, TypeScript, Vite, React Router, Vitest + Testing Library, ESLint | `cd frontend && npm run lint && npm run typecheck && npm test && npm run build` |

- Backend runs on port 8081 (`mvn spring-boot:run`); frontend on 5173 and proxies `/api`.
- Swagger UI: `http://localhost:8081/swagger-ui.html`.
- Java needs `JAVA_HOME` pointing to a JDK 17+.

## Where things go

- Backend feature: `backend/src/main/java/com/example/bank/<feature>/`. Follow `accounts/` and `transactions/` as the pattern. Public: `*Service` and `*Response`/`*Request` records. Package-private: entity, repository, controller.
- Migration: `backend/src/main/resources/db/migration/V<next>__<name>.sql`.
- Backend tests: `backend/src/test/java/com/example/bank/<feature>/`, extending `ApiTestSupport`.
- Frontend feature: `frontend/src/features/<feature>/` with `feature.tsx`, `api.ts`, `types.ts`, pages and tests. Add an `index.ts` only for what other features may use. Do not edit `registry.ts`, `App.tsx` or `Layout.tsx`.
- Step-by-step: `docs/adding-a-feature.md`.

## Conventions

- Money is `BigDecimal` with scale 2. Errors go through `NotFoundException` and `BusinessRuleException` with a stable `code`.
- Validate inputs with Jakarta annotations on request records.
- Import other frontend features only through their `index.ts` (`@/features/accounts`). Use the `@/` alias, not long relative paths.
- Match the surrounding code style. Keep diffs small and in scope.

## Never do

- Commit secrets, tokens or real personal data, or log account numbers or request bodies.
- Edit `.github/`, `.specify/`, `harness/` or `.vscode/mcp.json` as an agent.
- Edit a Flyway migration that already exists.
- Delete or weaken a test to make a build pass.
- Guess at unclear requirements. Mark `[NEEDS CLARIFICATION: ...]` and ask.
