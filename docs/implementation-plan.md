# Implementation Plan: Agentic SDLC, SDD & Control Harness Demo

**Status:** Draft v3. Source of truth: *FDE Requirements: Agentic SDLC, SDD & Control Harness (GitHub Enterprise)*.
**Current environment:** VS Code + GitHub Copilot. GitHub Enterprise access is pending.
**Supersedes:** earlier drafts, which were based on a shorter requirements document without the harness.

## 1. Objective

Demonstrate Spec-Driven Development (SDD) governed by an Agentic Control Harness, through two separate flows that use the same guardrails, observability and evaluation gates. Humans act only as reviewers and approvers.

| Flow | Feature | Entry | Summary |
|---|---|---|---|
| **A: GitHub Autonomous** | 001: rate-limiting middleware and audit logging for the Banking API | Issue labelled `sdd:start` | Issue to Spec PR to Design PR to Code PR to staging to production, all event-driven |
| **B: IDE Interactive** | 002: multi-currency tax calculation endpoint | `/speckit.*` in VS Code | Local spec and plan, local TDD for Task 1, Tasks 2 and 3 delegated to the cloud Coding Agent, PRs converge on the same gates |

### Human gates

| Gate | Flow A | Flow B |
|---|---|---|
| 1 | Tech Lead answers questions and merges Spec PR | Developer answers clarifications live in IDE chat |
| 2 | Architect approves Design PR | Engineer edits and approves `plan.md` in the editor, pushes Design PR |
| 3 | Senior Engineer reviews Scorecard and diff, merges Code PR | Reviewer approves green Scorecard, merges (unified PR gate, B4) |
| 4 | Release Approver signs off the Production environment | Same |

### Definition of Done (from the requirements)

1. A GitHub Enterprise repo containing all `.agent.md` profiles, `.specify/` templates, `.vscode/mcp.json`, `harness/` policies and evals, and Actions workflows.
2. A live OpenTelemetry trace and audit-log dashboard correlating IDE sessions and cloud Coding Agent runs.
3. Recorded or live execution of Flow A and Flow B, showing all human gates and at least one live harness guardrail/eval block and recovery.

## 2. Core principle: the repo is the state

Specs, plans, tasks, code, policies, evals and workflows all live in Git. Nothing important lives in chat history. That is why IDE work done now carries over once Enterprise access arrives.

| Artifact | Carries over to Enterprise? | Notes |
|---|---|---|
| `.agent.md` role instructions | Yes | Keep the body portable |
| Agent frontmatter (`tools`, `handoffs`, `model`) | **Adapt** | VS Code and the cloud agent honor different fields; verify in the spike |
| `copilot-instructions.md`, `constitution.md`, specs, code, tests | Yes | |
| `harness/` evals, policies, `ci-verify.yml`, `harness-eval.yml` | Yes | Run in any Actions environment |
| `.vscode/mcp.json` | **Adapt** | IDE only. The cloud agent's MCP servers are set in repo settings (Copilot → Coding agent) and the org MCP registry |
| `/speckit.*` slash commands | **Adapt** | VS Code prompt files in `.github/prompts/`; the cloud agent doesn't run them, so mirror the instructions in the issue or the agent profile |
| Chat history | No | Never rely on it |

Creating agents from the GitHub UI only commits an `.agent.md` file to `.github/agents/`, the same format. Author them in the repo now. Org-wide agents live in a `.github-private` repo that an admin owns.

Details of the cloud agent may have changed since this was written. Items marked "verify" are checked in the Phase 4 spike.

## 3. Control harness: five pillars across three tiers

**Tiers:** Tier 1 is the Enterprise policy plane (needs admin). Tier 2 is the GitHub Actions runner (portable). Tier 3 is the IDE workspace config (works now).

| Pillar | What to build | Tier | Available now? |
|---|---|---|---|
| 1. Preventive & detective guardrails | `guardrails.yaml` (allowed paths, limits, blocked commands), `CODEOWNERS` on `.github/`, `.specify/`, `harness/`, schema validation, secret/SAST scan, model allowlist, MCP registry, sandbox egress firewall | 1 and 3 | Files, path/schema/secret checks and workspace MCP config: yes. Model allowlist, MCP registry, firewall: Enterprise |
| 2. Observability & tracing | `agent_session_id` correlation, OTel spans for tool calls/tests/evals/stage transitions, collector config, audit-log streaming | 1 and 2 | Collector, runner and IDE-side instrumentation: yes. Audit-log streaming: Enterprise |
| 3. Continuous evals & scorecards | `spec_quality_eval.py`, `plan_compliance_eval.py`, `golden_dataset.json`, Scorecard PR comment and check | 2 | Yes |
| 4. Execution governance & circuit breakers | Wall-clock and step limits via Actions `timeout-minutes`, concurrency limits and retry caps in orchestrator scripts, escalation to human owners | 1 and 2 | Actions timeouts: yes. Per-session token caps on the Coding Agent: verify, may not be configurable |
| 5. HITL approval orchestration | Branch rulesets (human approval, no self-approval), required status checks, GitHub Environments with required reviewers | 1 | Needs Enterprise; can be tested on a personal repo with a second account |

### Observability design

- **Correlation:** every event carries `agent_session_id`, `workflow_id` (the feature id, for example `001-github-flow-feature`), `stage`, `agent_name`, `execution_environment` (`ide` or `cloud`), `repository`, `commit_sha`, `pr_number`, `status`, and timestamps.
- **Shared trace ID:** managed services don't propagate trace context between each other. Derive the OTel `trace_id` deterministically from `workflow_id` (a hash truncated to 128 bits). Each emitter we control (runner scripts, eval jobs, IDE wrappers) then writes spans under the same trace without any propagation. Parent/child span links between emitters are not claimed.
- **What we can't see:** Copilot-internal model calls, token counts and reasoning are only available if a supported integration exposes them. Verify what current VS Code, Copilot CLI and the Coding Agent export. Never estimate. Mark missing fields as "unavailable" in the gap register.
- **Redaction:** no secrets, raw prompts, source code or sensitive tool payloads by default. Define retention and access.
- **Dashboard:** Collector to Jaeger or Tempo, plus a Grafana view of sessions, stage timing, errors, test outcomes and linked PRs. Add audit-log events when streaming is available.

## 4. Target repository layout

```text
.github/
  CODEOWNERS                  # protects .github/, .specify/, harness/
  copilot-instructions.md
  agents/
    spec-author.agent.md
    architect.agent.md
    tdd-coder.agent.md
    security-auditor.agent.md
  prompts/                    # created by specify init (IDE slash commands)
  workflows/
    copilot-setup-steps.yml   # cloud agent build/test environment
    sdd-orchestrator.yml
    harness-eval.yml
    ci-verify.yml
    deploy-gated.yml
harness/
  policies/
    guardrails.yaml
    otel-collector-config.yaml
  evals/
    spec_quality_eval.py
    plan_compliance_eval.py
    golden_dataset.json
  telemetry/README.md         # schema, redaction, gap register
.specify/
  memory/constitution.md
  templates/
.vscode/mcp.json
specs/
  001-github-flow-feature/    # Flow A
  002-ide-flow-feature/       # Flow B
backend/                     # Spring Boot banking API (baseline: accounts + transactions)
frontend/                    # React + TypeScript UI, feature-sliced

docs/implementation-plan.md
README.md
```

## 5. Phases

### Phase 0: Access and environment (start now, 1–2 days)

- Send the Enterprise checklist (section 6) to the admins.
- Check whether a personal GitHub account with Copilot Pro/Pro+ can run the Coding Agent and custom agents. If so, the cloud spike (Phase 4) can start before Enterprise arrives.
- Arrange a second human account so approval gates are real. Self-approval is not allowed by design.
- Decide the stack. Proposed: Java/Spring Boot for the app, Python for the harness evals.

### Phase 1: Foundation and Tier 3 (VS Code)

- Scaffold the layout above and run `specify init --ai copilot`.
- Write `constitution.md` (stack, test coverage, zero-secret rule, architecture constraints) and `copilot-instructions.md`.
- Write `CODEOWNERS` and a first `guardrails.yaml`.
- Write the four agents, each with purpose, input, output/handoff schema, least-privilege tool allowlist and human checkpoint:
  - `spec-author`: issue or prompt to `spec.md` with Given/When/Then and `[NEEDS CLARIFICATION]` markers.
  - `architect`: approved spec and constitution to `plan.md` (contracts, sequence flows, edge cases) and atomic `tasks.md`.
  - `tdd-coder`: failing tests first, implementation, run tests until green, self-correct on CI failure.
  - `security-auditor`: diffs reviewed for auth bypass, injection, hardcoded secrets.
- Add `.vscode/mcp.json` with approved servers only, no secrets.
- The baseline banking app (accounts and transactions, Spring Boot backend and React frontend) is already built in `backend/` and `frontend/`; see `README.md`. Feature 001 modifies it, so the baseline sits outside the agent demo. Features are folders on each side (`docs/adding-a-feature.md`).
- Feature 002 ("multi-currency tax calculation") is proposed as multi-currency transfers with an FX and fee/tax calculation endpoint. The baseline deliberately rejects cross-currency transfers (`CURRENCY_MISMATCH`), which gives the feature a clear starting point.
- Backend default port is 8081 because 8080 is taken by Docker/WSL on the dev machine.

**Exit:** the repo opens in VS Code and exposes all four agents and the `/speckit.*` commands in Copilot Chat agent mode.

### Phase 2: Harness core (Tier 2, portable)

- Implement `spec_quality_eval.py` and `plan_compliance_eval.py` against the constitution, and seed `golden_dataset.json`.
- Add deterministic checks: path protection (against `guardrails.yaml`), schema validation, secret scan.
- Write `ci-verify.yml` (tests, lint, build, SAST/secrets).
- Write `harness-eval.yml`: runs on PR open/synchronize, runs checks and evals, posts a **Harness Scorecard** PR comment (pass/fail metrics and trace link), fails below threshold.
- Set `timeout-minutes` and concurrency limits on every workflow. Add step/retry limits in scripts.
- Add negative tests: an invalid spec, a change to a restricted path, a planted secret.

**Exit:** each failure case produces a failing check with an actionable message, and a clean case passes.

### Phase 3: Observability proof of concept

- Define the telemetry schema and the deterministic trace-ID scheme, and write `telemetry/README.md`.
- Instrument what we control: eval scripts, test runner wrapper, workflow jobs, MCP tool calls where possible.
- Check what VS Code Copilot Chat and the Coding Agent export natively (spans, tokens, tool calls). Record the result in the gap register.
- Configure `otel-collector-config.yaml`, run Collector plus Jaeger/Tempo locally, build a first dashboard.

**Exit:** one IDE session can be followed by `agent_session_id` across available tool, test and eval events, with accurate latency and errors. Missing Copilot-internal signals are documented.

### Phase 4: Flow B local half and cloud compatibility spike

- Run Flow B stages B1 to B3 on Feature 002 in VS Code:
  - `/speckit.specify` and `/speckit.clarify` with live Q&A.
  - `/speckit.plan` and `/speckit.tasks` with `@architect`, followed by a direct inline edit of `plan.md`.
  - `@tdd-coder` runs Task 1 locally.
- Push to a personal repo (or Enterprise when available) and confirm:
  - the four agents appear in the Agents panel;
  - `copilot-setup-steps.yml` lets the cloud agent build and test;
  - MCP servers can be set for the cloud agent;
  - delegating a task from the IDE to the Coding Agent works.
- Record every difference from the IDE and fix the profiles.

**Exit:** Spec, Design and local TDD done for Feature 002, plus a compatibility note.

### Phase 5: Enterprise governance and orchestration (needs Enterprise)

- **Tier 1 policies:** enable Coding Agent, Code Review, secret scanning/security review; model allowlist; org MCP registry; sandbox firewall limited to approved registries and endpoints; audit-log streaming to the collector or SIEM.
- **Rulesets on `main`:** required checks `harness-eval` and `ci-verify`, automated Copilot Code Review, at least one human approval, no agent self-approval, code-owner review on protected paths.
- **Environments:** `staging`, and `production` with a required reviewer.
- **`sdd-orchestrator.yml`:**
  - `sdd:start` label starts `spec-author`, which opens the Spec PR on `spec/<id>`.
  - Spec PR merge starts `architect`, which opens the Design PR on `design/<id>`.
  - Design PR merge dispatches tasks to Coding Agent sessions (sequential or parallel per task).
  - Step and time ceilings on every job. Looping sessions halt and escalate to a human owner.
- **`deploy-gated.yml`:** release notes by an agent skill, deploy to staging, smoke tests, pause at the production reviewer.

**Exit:** a throwaway issue runs label to Spec PR to Design PR to Implementation PR to gated deployment.

### Phase 6: Demo Flow A (Feature 001)

Run A1 to A5. Include the scripted guardrail demo in A3: the agent attempts an edit under `harness/`, `harness-eval` path protection and CODEOWNERS block it, and the agent self-corrects through TDD and opens the Code PR. Capture the trace and Scorecard for each stage.

Note that CODEOWNERS blocks via required code-owner review. It doesn't stop the agent pushing a commit to its own branch. The path-protection check in `harness-eval.yml` is what makes the failure visible, and the ruleset is what blocks the merge. Show both.

### Phase 7: Demo Flow B cloud half and unified dashboard

- Delegate Tasks 2 and 3 of Feature 002 to the Coding Agent while Task 1 finishes locally. PRs converge and run the same harness checks as Flow A (B3 and B4).
- Show one dashboard with both flows: sessions, stage timing, errors, tests, Scorecards, linked PRs and audit events.
- Show one deliberate eval block and recovery in each flow, or at least one overall.
- Finish the README: architecture, setup, onboarding, runbook, known limitations (unsupported telemetry, policy constraints), and next improvements.

**Exit:** all three Definition of Done items are met.

## 6. Enterprise access checklist

- [ ] Org and repo access, plus an admin contact
- [ ] Coding Agent, Code Review and security scanning enabled; entitlement confirmed
- [ ] Custom agent profile support; `.github-private` access if org-wide agents are wanted
- [ ] Model allowlist control and MCP registry control
- [ ] Sandbox firewall (egress) settings for the Coding Agent
- [ ] Whether per-session token or step budgets exist for the Coding Agent
- [ ] Actions runner type, network limits and secrets policy
- [ ] Permission for rulesets, CODEOWNERS enforcement and environments with required reviewers
- [ ] Audit-log streaming access and destination (OTel Collector, SIEM)
- [ ] Second and third human accounts for approver roles

## 7. Risks

| Risk | Impact | Response |
|---|---|---|
| Enterprise access delayed | Tier 1 pillars and Flow A blocked | Build Tiers 2 and 3 now; spike on a personal repo; draft policies as code |
| IDE and cloud agents differ in frontmatter, tools and slash commands | Rework | Portable bodies; verify per environment in Phase 4 |
| Copilot-internal tokens and spans not exposed | Observability pillar partly unmet | Instrument what we control; show the gap register honestly instead of estimating |
| No cross-service trace propagation | No single parent/child trace | Deterministic trace ID from `workflow_id` plus `agent_session_id`; don't claim continuous parentage |
| Token budget caps may not exist for the Coding Agent | Circuit-breaker pillar partly unmet | Use timeouts, step/retry limits and concurrency caps; document the gap |
| CODEOWNERS doesn't block agent branch pushes | Guardrail demo misleads | Pair it with the `harness-eval` path check and the ruleset, and explain the mechanism |
| One person acts as author and approver | Gates not credible | Use separate approver accounts |
| Telemetry leaks sensitive data | Security exposure | Redaction defaults, restricted access, defined retention |

## 8. Open decisions

- Stack: Java/Spring Boot (proposed) vs TypeScript/Node or Python/FastAPI
- Observability backend: Jaeger, Tempo/Grafana or an existing enterprise platform
- Approved MCP servers and local test/DB tools
- Eval thresholds for the Scorecard and the golden-dataset contents
- Runner hosting (GitHub-hosted vs self-hosted) and telemetry export destinations
- Retention period for telemetry
