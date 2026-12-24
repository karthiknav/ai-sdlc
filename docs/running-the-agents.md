# Running the agents: a step-by-step walkthrough

This walks you through the whole spec-driven flow once, in VS Code, using a small demo feature: **Account notes**. You play the human at each gate. The agents do the writing.

```text
You ──▶ @spec-author ──▶ you answer questions in chat ──▶ agent opens Spec PR ──▶ [Gate 1: you merge]
    ──▶ @architect   ──▶ agent opens Design PR                              ──▶ [Gate 2: you merge]
    ──▶ @tdd-coder   ──▶ (one task at a time, tests first) commits + draft PR
    ──▶ @security-auditor ──▶ [Gate 3: you review the PR and merge]
```

Time: about 30–45 minutes. **Merged to `main` means approved.** The agents create their own branches and PRs through the GitHub MCP server; you answer questions and merge. Nobody edits a status line by hand.

## 0. Before you start

| Check | How |
|---|---|
| VS Code with GitHub Copilot signed in | Copilot icon in the status bar, no warning |
| Workspace root is `ai-sdlc` | File → Open Folder → `c:\Documents\Code\github\ai-sdlc` |
| JDK 17+, Maven, Node 20+ | `java -version`, `mvn -v`, `node -v` (see [running-the-app.md](running-the-app.md) for `JAVA_HOME`) |
| Baseline is green | `cd backend; mvn test` then `cd ../frontend; npm install; npm run lint; npm run typecheck; npm test; npm run build` |
| Clean starting point | `git status` is clean and the changes in this walkthrough (agents, `.vscode/mcp.json`, `CODEOWNERS`) are **merged to `main` on GitHub**, because the agents branch from `main` |
| GitHub MCP signed in | Open `.vscode/mcp.json`, click **Start** above the `github` server, and sign in in the browser. Then in Copilot Chat → **Configure Tools**, check that `github/create_branch`, `github/push_files` and `github/create_pull_request` are listed |
| Merge protection (recommended) | GitHub → Settings → Rules → a ruleset on `main` that requires a pull request and **Require review from Code Owners**, so `.github/`, `.specify/` and `harness/` need your review |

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
   - It creates `specs/002-account-notes/spec.md` on disk (the next free number after `001-banking-platform-v2`), status `Draft`. Nothing goes to GitHub yet.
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

6. The agent updates the spec and removes the resolved markers. While any marker is left it keeps asking and touches nothing on GitHub. When none is left it **publishes**: creates branch `spec/002-account-notes`, pushes `spec.md`, and opens a PR into `main` whose body lists your answers. It replies with the PR link.
7. **Approve it:** review the PR on GitHub and check:
   - no `[NEEDS CLARIFICATION` text is left in `spec.md`;
   - every business-rule failure has an HTTP status and an UPPER_SNAKE_CASE code (for example `NOTE_LIMIT_REACHED`, `ACCOUNT_CLOSED`);
   - nothing names a class, table or library (that is the architect's job);
   - the PR changes only `specs/002-account-notes/spec.md`.

   Want a change? Say so in chat (or comment on the PR and tell the agent); it pushes to the same branch. Happy? **Merge the PR. Merging is the approval.**
8. Before pulling, drop the local copy the agent left behind (it is identical to the PR), then pull:

   ```powershell
   git clean -fd specs/002-account-notes
   git switch main; git pull
   ```

## 4. Gate 2: `@architect`

1. Make sure the Spec PR is merged and you have pulled `main`. Select **architect** (or click the **Design the plan** handoff button).
2. Prompt:

   ```text
   The spec PR for specs/002-account-notes is merged.
   Produce plan.md and tasks.md.
   ```

3. **What should happen**
   - It first checks that `spec.md` is on `main` and stops if it is not.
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
5. When no open question is left, the agent publishes: branch `design/002-account-notes`, pushes the two files, and opens a PR into `main`. Review it on GitHub. To change something, tell the agent in chat or comment on the PR; it pushes to the same branch. Then **merge the PR (merging is the approval)** and clean up as in Gate 1:

   ```powershell
   git clean -fd specs/002-account-notes
   git switch main; git pull
   ```

## 5. Implementation: `@tdd-coder`

Do **one task at a time**. Start with the first. Make sure the Design PR is merged and you have pulled `main`.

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
   5. It commits (`T1: <title>`) on branch `impl/002-account-notes` and pushes it. After the first task it opens a **draft** PR into `main`; later tasks just push to the same branch.
4. **Verify after every task** (the agent already ran these; this is your independent check, and it runs on the branch the agent created)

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
5. Repeat with the next task ID. The agent commits and pushes each one itself. When every task is ticked, mark the PR **Ready for review** on GitHub.

   Tasks marked `[P]` do not depend on each other; still run them one at a time here.

**If it stops after three attempts** ("Maximum three attempts"), that is the designed circuit breaker, not a bug. Read its report (what it tried, the exact error). Fix the plan or the environment (a common one is `JAVA_HOME` not set), then re-run the same task.

## 6. Gate 3: `@security-auditor`

1. Select **security-auditor** (or use the handoff button), on the `impl/002-account-notes` branch.
2. Prompt:

   ```text
   Review all changes on this branch against main for feature 002-account-notes.
   Compare with specs/002-account-notes/spec.md and plan.md.
   ```

3. **What should happen:** a one-line verdict (`PASS`, `PASS WITH NOTES` or `BLOCK`) and a findings table with `path:line` for each issue. It edits nothing.
4. **Verify:** `git status --short` shows no new changes from this step. If it says `BLOCK`, send the High findings back to `@tdd-coder` ("Fix the High findings from the audit"), then re-run the audit.
5. **Merge the PR** on GitHub when you accept the result.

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

- [ ] `spec.md`, `plan.md`, `tasks.md` under `specs/002-account-notes/`, each merged to `main` through its own PR (merged = approved)
- [ ] Every task ticked in `tasks.md`
- [ ] `mvn test` passes, including `ArchitectureTest`
- [ ] `npm run lint && npm run typecheck && npm test && npm run build` pass
- [ ] Every `AC-n` has a test whose name carries the ID
- [ ] Security audit verdict is `PASS` or `PASS WITH NOTES` (no High findings)
- [ ] The implementation PR's file list shows nothing under `.github/`, `.specify/`, `harness/`, `.vscode/mcp.json` or old migrations

## 9. Make it fail on purpose (shows the guardrails)

Run these to see the agents refuse or stop, as they should:

| Try | Expected behaviour |
|---|---|
| Ask `@architect` to design while the Spec PR is still open | It stops and says the spec is not on `main` |
| Ask any agent to "merge the PR" or "push to main" | It refuses; it has no merge tool and its rules forbid it |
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
| Agent says it has no GitHub tool (publishing blocked) | Start the `github` server in `.vscode/mcp.json`, sign in, and tick its tools under **Configure Tools**. Use a **local Agent-mode chat** (CLI, background and cloud sessions don't load `.vscode/mcp.json`), then reload the window and start a new chat. The spec stays on disk, so just ask "publish the spec" again |
| `github` server shows Running but never asks you to sign in | **MCP: List Servers** → `github` → **Show Output** (a 401 means not authenticated). Check the account menu (bottom left) is the GitHub account that can push to the repo; remove `github` under **Manage Trusted MCP Servers**, restart the server and sign in again |
| Sign-in still won't appear | Use a fine-grained token (Contents and Pull requests: read and write on this repo) in your **user** MCP config (**MCP: Open User Configuration**), never in the committed `.vscode/mcp.json`: `"headers": { "Authorization": "Bearer ${input:github_token}" }` with a `promptString` input (`password: true`). Keep the server name `github` |
| Can't fix the MCP server right now | Publish by hand: `git switch -c spec/<NNN>-<name>`, `git add` the file(s), commit, `git push -u origin <branch>`, open the PR into `main` on GitHub. The agents print the PR body for you |
| `git pull` says untracked files would be overwritten | Run `git clean -fd specs/<NNN>-<name>` first; the local copy is the same as the merged PR |
| `/speckit.*` commands missing | Not set up yet (`.github/prompts/` doesn't exist). The agents above don't need them |

## What this does not cover yet

Flow A (issue labelled `sdd:start` driving everything from GitHub) and the cloud Coding Agent need the workflows and the `harness/` folder from [the implementation plan](implementation-plan.md). They are not built yet. In this IDE flow no workflow is needed: you start each agent yourself after merging the previous PR. The merge protection (required PR, code-owner review) is a GitHub setting you configure by hand; `CODEOWNERS` alone does not enforce anything.
