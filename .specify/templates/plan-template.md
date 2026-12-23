# Implementation Plan: <FEATURE NAME>

**Feature ID:** <NNN-kebab-name>
**Spec:** `specs/<NNN-kebab-name>/spec.md` (approved)
**Status:** Draft | In review | Approved

## 1. Approach

<Short description of the design and why it is the smallest one that satisfies the spec.>

## 2. Constitution check

One row per rule that applies. If a rule is broken, say so, justify it, and mark it for explicit approval.

| Rule | Complies? | Notes |
|---|---|---|
| P1 Specs are the contract | Yes | |
| P2 One feature, one slice | Yes / No | <new package or folder; any change to another feature's public API> |
| P3 Tests come first | Yes | <test strategy in section 7> |
| P4 Money is correct | Yes / N/A | |
| P5 Security and secrets | Yes / N/A | <authorisation: "unauthenticated (baseline)" or the scheme> |
| P6 One error contract | Yes / N/A | |
| P7 Schema changes are migrations | Yes / N/A | |
| P8 Keep changes small | Yes | |
| P9 Protected paths and gates | Yes | |

## 3. Backend design

- **Package:** `com.example.bank.<feature>`
- **Public API (service methods):** <signatures>
- **Endpoints:**

| Method | Path | Request | Response | Errors (code) |
|---|---|---|---|---|
| POST | `/api/...` | `{ ... }` | `201 { ... }` | `400`, `422 EXAMPLE_CODE` |

- **Data model and migration:** `V<next>__<name>.sql`: <tables, columns, types, constraints, indexes>
- **Changes to other features:** <none, or the minimal public-API change>
- **New dependencies:** <none, or name and one-line justification>

## 4. Frontend design

- **Folder:** `frontend/src/features/<feature>/`
- **Manifest:** id, label, order, path, routes
- **Pages and components:** <list>
- **API calls:** <endpoints used and the matching types>

## 5. Edge cases

- <Concurrency, rounding, empty states, validation failures, permissions.>

## 6. Risks and open decisions

- <Anything a reviewer should look at closely. Unresolved items use [NEEDS CLARIFICATION: ...].>

## 7. Test strategy

| Acceptance scenario | Test (class or file and name) |
|---|---|
| AC-1 | `<Feature>ApiTest.<method>` |

## 8. Approval

- [ ] Approved by: <name>, <date>
