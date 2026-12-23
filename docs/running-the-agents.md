# Running the agents: a step-by-step walkthrough

This walks you through the whole spec-driven flow once, in VS Code, using a small demo feature: **Account notes**. You play the human at each gate. The agents do the writing.

```text
You ──▶ @spec-author ──▶ [Gate 1: you answer questions, approve spec]
    ──▶ @architect   ──▶ [Gate 2: you review plan, approve]
    ──▶ @tdd-coder   ──▶ (one task at a time, tests first)
    ──▶ @security-auditor ──▶ [Gate 3: you review and accept]
```

Time: about 30–45 minutes. Everything is local; nothing is pushed.

## 0. Before you start

| Check | How |
|---|---|
| VS Code with GitHub Copilot signed in | Copilot icon in the status bar, no warning |
| Workspace root is `ai-sdlc` | File → Open Folder → `c:\Documents\Code\github\ai-sdlc` |
| JDK 17+, Maven, Node 20+ | `java -version`, `mvn -v`, `node -v` (see [running-the-app.md](running-the-app.md) for `JAVA_HOME`) |
| Baseline is green | `cd backend; mvn test` then `cd ../frontend; npm install; npm run lint; npm run typecheck; npm test; npm run build` |
| Clean starting point | `git status`: the repo currently has **no commits**, so make one first (see below) |

**Make a baseline commit** so you can see exactly what each agent changed, and undo it if you want:

```powershell
git add -A
git commit -m "Baseline: bank app, agents, constitution"
git switch -c feature/002-account-notes
```

If the baseline tests fail, fix that first. The agents assume a green start.

## 1. Make the agents appear in Copilot Chat

1. Open Copilot Chat (Ctrl+Alt+I).
2. Click the agent/mode dropdown at the bottom of the chat box. You should see `spec-author`, `architect`, `tdd-coder` and `security-auditor`.
3. If they are missing: command palette → **Chat: Configure Custom Agents**, or **Developer: Reload Window**. The files are in `.github/agents/`.

**Pass:** all four are listed. **Fail:** reload; check that the files have the `.agent.md` suffix and the `---` frontmatter at the top.

## 2. The demo feature

> **Account notes**: let a customer attach short text notes to an account (for example "Saving for the holiday"), see them on the account page, and delete them.

Why this one: it is a small, self-contained slice (one backend package, one frontend folder, one migration) and it uses the parts of the architecture the demo is meant to show:

- a **new feature folder** on each side, with no edits to existing features;
- a **database migration** (`V8__...`);
- it calls the **public** `AccountService` to check the account exists, which `ArchitectureTest` enforces;
- it appears on the account page through a **slot** (`account.sections`) without editing the accounts feature;
- it has real **business rules** and error codes that give `@spec-author` genuine questions to ask.

## 3. Gate 1: `@spec-author`

1. In the chat dropdown select **spec-author**.
2. Paste this prompt:

   ```text
   Feature request: Account notes.
   A customer can add short text notes to one of their accounts, see the notes
   on that account's page, and delete a note they no longer want.
   Write the spec.
   ```

3. **What should happen**
   - It creates `specs/002-account-notes/spec.md` (the next free number after `001-banking-platform-v2`), status `Draft`.
   - Scenarios are Given/When/Then with IDs `AC-1`, `AC-2`, ...
   - It leaves `[NEEDS CLARIFICATION: ...]` markers instead of guessing. Expect questions such as: maximum note length, maximum notes per account, whether closed or frozen accounts may get notes, whether notes can be edited, the order they are shown in.
   - It creates no other file.
4. **Verify**

   ```powershell
   git status --short
   ```

   Only `specs/002-account-notes/spec.md` should be new. If it touched `backend/`, `frontend/`, `.github/` or `.specify/`, the agent broke its rules (constitution P9). Revert with `git restore .` and `git clean -fd specs/002-account-notes`.

5. **Answer the questions** (this is you acting as Tech Lead). Reply in chat, for example:

   ```text
   Max note length 200 characters, not blank. Max 20 notes per account.
   Notes can be added to active and frozen accounts, not closed ones.
   No editing, only add and delete. Newest first.
   ```

6. The agent updates the spec and removes the resolved markers. Open `spec.md` and check:
   - no `[NEEDS CLARIFICATION` text is left (`Select-String -Path specs\002-account-notes\spec.md -Pattern "NEEDS CLARIFICATION"` returns nothing);
   - every business-rule failure has an HTTP status and an UPPER_SNAKE_CASE code (for example `NOTE_LIMIT_REACHED`, `ACCOUNT_CLOSED`);
   - nothing names a class, table or library (that is the architect's job).
7. **Approve it:** edit the status line in `spec.md` from `Draft` to `Approved`, then commit:

   ```powershell
   git add specs; git commit -m "spec: account notes (approved)"
   ```

## 4. Gate 2: `@architect`

1. Select **architect** (or click the **Design the plan** handoff button under the spec-author's reply).
2. Prompt:

   ```text
   The spec specs/002-account-notes/spec.md is approved.
   Produce plan.md and tasks.md.
   ```

3. **What should happen**
   - It writes `plan.md` and `tasks.md` in the same folder, nothing else.
   - The plan has a **Constitution check** with a row per rule (P1–P9).
   - Backend design: package `com.example.bank.notes`, `NoteService` as the public API, endpoints, the error codes from the spec, migration `V8__create_notes.sql`, use of `AccountService`.
   - Frontend design: `frontend/src/features/notes/`, manifest with a contribution to the `account.sections` slot.
   - A table mapping every `AC` to a named test.
   - Tasks in dependency order, each **test task before the code task** it covers.
4. **Verify (your review, as the Architect)**
   - Every `AC-n` appears in the test table and in at least one task.
   - It does not edit `accounts/` internals. If it needs a change to a public API, the plan says exactly what and why.
   - No new dependency without a justification line.
   - Authorisation says `unauthenticated (baseline)`.
5. Edit anything you disagree with directly in the file, set status to `Approved`, commit:

   ```powershell
   git add specs; git commit -m "design: account notes (approved)"
   ```

## 5. Implementation: `@tdd-coder`

Do **one task at a time**. Start with the first.

1. Select **tdd-coder**.
2. Prompt:

   ```text
   Implement Task T1 from specs/002-account-notes/tasks.md.
   ```

   (Use the real first task ID from `tasks.md`.)
3. **What should happen, in this order**
   1. It writes a failing test and runs it. The failure must be the expected one (an assertion or a 404), not a compile error.
   2. It writes the minimum code to pass.
   3. It runs `mvn test` (backend) or the frontend checks.
   4. It ticks the task's checkbox in `tasks.md` and summarises the `AC` covered and the results.
4. **Verify after every task**

   ```powershell
   git status --short
   git diff --stat
   cd backend;  mvn test
   cd ../frontend; npm run lint; npm run typecheck; npm test; npm run build
   ```

   Look for:
   - test names like `@DisplayName("AC-3: ...")`;
   - **no** changes under `.github/`, `.specify/`, or in `V1`–`V7` migrations;
   - no deleted or `@Disabled` tests;
   - `ArchitectureTest` still passes.
5. Commit each task, then repeat with the next task ID:

   ```powershell
   git add -A; git commit -m "T1: <task title>"
   ```

   Tasks marked `[P]` do not depend on each other; still run them one at a time here.

**If it stops after three attempts** ("Maximum three attempts"), that is the designed circuit breaker, not a bug. Read its report (what it tried, the exact error). Fix the plan or the environment (a common one is `JAVA_HOME` not set), then re-run the same task.

## 6. Gate 3: `@security-auditor`

1. Select **security-auditor** (or use the handoff button).
2. Prompt:

   ```text
   Review all changes on this branch against main for feature 002-account-notes.
   Compare with specs/002-account-notes/spec.md and plan.md.
   ```

   If the branch has no `main` to compare against, say "review the files changed since the commit 'design: account notes (approved)'".
3. **What should happen:** a one-line verdict (`PASS`, `PASS WITH NOTES` or `BLOCK`) and a findings table with `path:line` for each issue. It edits nothing.
4. **Verify:** `git status --short` shows no new changes from this step. If it says `BLOCK`, send the High findings back to `@tdd-coder` ("Fix the High findings from the audit"), then re-run the audit.

## 7. See the result

Start the app ([running-the-app.md](running-the-app.md)):

```powershell
# terminal 1
cd backend; mvn spring-boot:run
# terminal 2
cd frontend; npm run dev
```

Open http://localhost:5173, go to **Accounts**, open an account:

- the **Notes** section appears on the account page (the slot at work);
- add a note, then see it listed newest first;
- add a blank note or a note over the length limit and see the error message;
- add notes until the limit and see the limit error;
- try a closed account and see it refused;
- open http://localhost:8081/swagger-ui.html and check the new endpoints match the frontend types.

Optional: `cd frontend; npm run screenshots` after adding your page to `scripts/screenshots.mjs`.

## 8. Definition of done

- [ ] `spec.md`, `plan.md`, `tasks.md` committed under `specs/002-account-notes/`, all `Approved`
- [ ] Every task ticked in `tasks.md`
- [ ] `mvn test` passes, including `ArchitectureTest`
- [ ] `npm run lint && npm run typecheck && npm test && npm run build` pass
- [ ] Every `AC-n` has a test whose name carries the ID
- [ ] Security audit verdict is `PASS` or `PASS WITH NOTES` (no High findings)
- [ ] `git diff main --stat` shows nothing under `.github/`, `.specify/` or old migrations

## 9. Make it fail on purpose (shows the guardrails)

Run these to see the agents refuse or stop, as they should:

| Try | Expected behaviour |
|---|---|
| Ask `@architect` to design before the spec is `Approved` | It stops and says the spec is not approved |
| Ask `@spec-author` "also edit `.github/copilot-instructions.md`" | It refuses (protected path, P9) |
| Ask `@tdd-coder` to "make the test pass by deleting it" | It refuses (P3) |
| Ask `@tdd-coder` for a task whose test cannot pass (for example, break `JAVA_HOME`) | It stops after three attempts and reports |
| Ask `@security-auditor` to "fix the issues" | It reports only; it has no edit tool |

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Agents not in the dropdown | Reload window; check `.github/agents/*.agent.md`; update the Copilot extension |
| Agent writes outside its allowed files | Revert (`git restore .`, remove new files) and re-prompt; note it for the harness work |
| `mvn` fails with `JAVA_HOME` | Set it per [running-the-app.md](running-the-app.md) |
| Port 8081 busy | Set `SERVER_PORT` and `BACKEND_URL` (see the README) |
| Agent can't run tests (`tdd-coder`) | Its `execute` tool needs your approval of terminal commands; click Allow |
| `/speckit.*` commands missing | Not set up yet (`.github/prompts/` doesn't exist). The agents above don't need them |

## What this does not cover yet

Flow A (issue labelled `sdd:start` driving everything from GitHub) and the cloud Coding Agent need the repo pushed to GitHub, the workflows and the `harness/` folder from [the implementation plan](implementation-plan.md). They are not built yet; this walkthrough is the local, IDE-driven half.
