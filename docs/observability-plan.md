# Observability Plan: IDE-only, no Docker

Source requirement: *FDE Requirements: Agentic SDLC & SDD Demo (GitHub Enterprise)*, §2 Pillar 2 (Observability & Tracing), Flow B step B1.
Status: draft, branch `observability`. Revised 2026-12-24.

## 1. Scope

**In scope (IDE half of Pillar 2):**
- OTel spans for LLM calls, token usage, latency and MCP tool calls from VS Code Copilot Chat.
- A dashboard or viewer that shows them, including per-feature and per-agent breakdowns.
- Flow B demo: show agent activity from a `/speckit.*` session.

**Out of scope (by decision):** GitHub audit log streaming, Coding Agent and Actions telemetry, cross-system `agent_session_id` correlation, enterprise-managed settings, scorecard trace links. The PDF's Definition of Done #2 ("IDE sessions and cloud Coding Agent runs correlated") will therefore **not** be met. State this in the demo.

**Constraints:** target machine has no Docker and none can be requested. Assume no admin install rights unless confirmed.

## 2. How VS Code telemetry works (short)

VS Code Copilot Chat can emit OpenTelemetry data. It is **off by default** and sends only metadata (model, tokens, durations, tool names) unless `captureContent` is turned on. It can send to:

| Exporter (`exporterType`) | Needs on the machine | Notes |
|---|---|---|
| `file` (+ `outfile`) | Nothing | JSON-lines file. Zero install. |
| `dbSpanExporter.enabled` | Nothing | Local SQLite of spans; "Chat: Export Agent Traces DB" command. |
| `otlp-http` to `http://localhost:4318` | A local receiver program | Needs something listening: Jaeger, OTel Collector, Aspire. |
| `console` | Nothing | Debug only. |

Docker was only one way to run a receiver. Single-file executables also work.

## 3. Recommended approach: two tiers

**Tier A, zero install (build this first).** VS Code writes telemetry to a JSONL file. A single self-contained `viewer.html` (opened in Edge or Chrome) reads the file and shows the dashboard. Nothing is installed, and nothing leaves the machine.

**Tier B, optional upgrade if the machine allows downloading a portable `.exe`.** Run Jaeger all-in-one (or the OTel Collector) as a plain executable, no installer and no Docker. VS Code points at `http://localhost:4318` and you get a live trace UI at `http://localhost:16686`. This is the best match for "live spans" (B1). Jaeger shows traces only, not metrics, so keep the Tier A viewer for token and tool charts.

Skipped: the blog's Azure Container Apps, Application Insights and Managed Grafana stack. It needs Azure and a public endpoint, which is more than IDE-only needs.

## 4. Phases

### Phase 1: Enable and capture a sample (about 30 min)
1. Add to `.vscode/settings.json` (committed, so the repo configures itself):
   - `github.copilot.chat.otel.enabled: true`
   - `github.copilot.chat.otel.exporterType: "file"`
   - `github.copilot.chat.otel.outfile: "${workspaceFolder}/.otel/copilot-otel.jsonl"` (confirm variable expansion works for this setting; else use an absolute path or the env var `COPILOT_OTEL_FILE_EXPORTER_PATH`)
   - leave `captureContent: false`
2. Add `.otel/` to `.gitignore` (telemetry files must not be committed).
3. Run a short agent-mode session (e.g. `/speckit.specify` on `specs/002-account-notes`).
4. Inspect the file. Record: record format, which span and metric names appear, whether MCP tool calls show up, and whether token counts are present.

Exit: a sample JSONL file and a note of what it contains. **The viewer is built from the real format, not guessed.**

### Phase 2: Viewer (Tier A)
Single-file `harness/dashboards/viewer.html` (no build step, no dependencies, works offline). Open it, pick the JSONL file, and it polls for new lines every few seconds. Polling uses the browser's File System Access API (works in Edge and Chrome; test it on `file://`).

Panels:
| Panel | Source (names from VS Code docs; confirm in Phase 1) |
|---|---|
| Tokens by model (input, output, cache, reasoning) | `gen_ai.client.token.usage`, `gen_ai.usage.*` |
| LLM call latency and time to first token | `chat <model>` spans, `copilot_chat.time_to_first_token` |
| Tool and MCP calls: count, duration, errors | `execute_tool <name>` spans |
| Agent and subagent usage | `invoke_agent`, `gen_ai.agent.name`, `github.copilot.agent.type` |
| Session timeline (nested spans) | span parent and child ids |
| Totals per session | `session.id`, `gen_ai.conversation.id` |

### Phase 3: Live traces (Tier B, only if the machine allows)
1. Download the Jaeger all-in-one Windows binary (or `otelcol-contrib.exe`) and run it from a user folder.
2. Switch settings to `exporterType: "otlp-http"` and `otlpEndpoint: "http://localhost:4318"`.
3. Confirm spans appear live in the Jaeger UI during an agent run.
4. If using the Collector instead, commit its config at `harness/policies/otel-collector-config.yaml` (PDF requirement R4) with an `otlp` receiver and a `file` or `otlp` exporter.

### Phase 4: Demo script
Run Flow B step B1 and show: live or near-live spans, token counts per call, MCP tool calls, and the per-session summary. Be explicit about the scope boundary in §1.

## 5. Repo deliverables

| Path | Purpose |
|---|---|
| `.vscode/settings.json` | OTel settings (Tier 3 workspace config) |
| `.gitignore` | ignore `.otel/` |
| `harness/dashboards/viewer.html` | Zero-install dashboard (Tier A) |
| `harness/policies/otel-collector-config.yaml` | Only if Tier B uses the Collector |
| `docs/observability-runbook.md` | Setup, troubleshooting, privacy notes |

## 6. Privacy defaults
- `captureContent: false`. Prompts, code and tool results stay out of the file. Turn on only briefly for a demo, then delete the file.
- `captureIdentity`: leave off unless you need "who" in the demo (it adds account name, OS user, hostname).
- Telemetry files may contain repo, branch and tool-argument metadata. Keep `.otel/` out of git.

## 7. Risks and checks
- **VS Code version and namespaces.** The VS Code monitoring page I read was truncated. Confirm on the live page, and in the target machine's VS Code, that `github.copilot.chat.otel.*` exists. Check which Copilot harness is in use: the Local harness is deprecated and removed in February 2027.
- **Copilot plan or admin policy.** An organisation policy could disable the setting. Phase 1 will show this quickly.
- **File format unknown until Phase 1.** Viewer scope depends on it.
- **No live view with Tier A alone.** It is near-live via polling. True live tracing needs Tier B.
- **MCP tool spans** are assumed to appear as `execute_tool`. Verify in Phase 1.

## 8. Open questions
1. Can the target machine run a downloaded portable `.exe` (Tier B), or is it locked down?
2. Does it have Python or Node (would allow a scripted summary instead of or besides the HTML viewer)? If not, HTML only.
3. Does the target machine's VS Code have Copilot Chat with the OTel settings, and is it allowed to write to a workspace folder?
