# Feature Spec: <FEATURE NAME>

**Feature ID:** <NNN-kebab-name>
**Status:** Draft | In review | Approved
**Source:** <issue link, ticket, or the prompt this came from>
**Constitution version:** 1.0.0

## 1. Summary

<Two or three sentences: who needs what, and why it matters.>

## 2. User stories

- **US-1:** As a <role>, I want <capability>, so that <benefit>.

## 3. Acceptance scenarios

Each scenario gets an ID. Every one must be covered by an automated test.

- **AC-1:** Given <state>, when <action>, then <observable result>.
- **AC-2:** Given <state>, when <invalid action>, then <error result, including HTTP status and business-rule `code`>.

## 4. Functional requirements

- **FR-1:** The system must <verifiable behaviour>. (covers AC-1)

## 5. Business rules and error codes

| Code | HTTP | When |
|---|---|---|
| `EXAMPLE_CODE` | 422 | <condition> |

## 6. Out of scope

- <Things this feature will not do, to prevent scope creep.>

## 7. Non-functional notes

- <Security, performance, audit, accessibility expectations that apply. Write "none" if none.>

## 8. Open questions

- [NEEDS CLARIFICATION: <question that a human must answer before the spec can be approved>]

## 9. Approval

- [ ] All `[NEEDS CLARIFICATION]` items resolved
- [ ] Approved by: <name>, <date>
