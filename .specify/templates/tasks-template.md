# Tasks: <FEATURE NAME>

**Feature ID:** <NNN-kebab-name>
**Plan:** `specs/<NNN-kebab-name>/plan.md` (approved)

Rules: each task is small enough for one pull request or less, is ordered by dependency, and has a clear finish line.
Write the test task before the code task it covers. Mark tasks that can run in parallel with `[P]`.

- [ ] **T001** Add migration `V<next>__<name>.sql`. Depends on: none. Done when: app starts with Hibernate `validate`.
- [ ] **T002** Write failing API test for AC-1 in `<Feature>ApiTest`. Depends on: T001. Covers: AC-1. Done when: test fails for the right reason.
- [ ] **T003** Implement `<Feature>` entity, repository, service, controller and DTOs. Depends on: T002. Covers: FR-1. Done when: AC-1 test passes and `mvn test` is green.
- [ ] **T004** [P] Write failing component test for the page. Depends on: none. Covers: AC-1. Done when: test fails for the right reason.
- [ ] **T005** [P] Implement `features/<feature>/` (`types.ts`, `api.ts`, page, `feature.tsx`). Depends on: T004. Done when: frontend checks are green.

## Completion checklist

- [ ] Every AC has a passing test
- [ ] `mvn test` green
- [ ] `npm run lint && npm run typecheck && npm test && npm run build` green
- [ ] No protected path modified
