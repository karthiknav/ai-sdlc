# Feature Spec: Account notes
 
**Feature ID:** 002-account-notes
**Status:** In review
**Source:** "Account notes. A customer can add short text notes to one of their accounts, see the notes on that account's page, and delete a note they no longer want."
**Constitution version:** 1.0.0
 
## 1. Summary
 
Customers need a way to keep short personal context alongside an account. They can add notes to an account, see its notes on its account page, and delete notes they no longer need.
 
## 2. User stories
 
- **US-1:** As a customer, I want to add a short note to an account, so that I can remember useful context about it.
- **US-2:** As a customer, I want to see an account's notes on its page, so that I can review its context where I need it.
- **US-3:** As a customer, I want to delete a note, so that I can remove context I no longer need.
 
## 3. Acceptance scenarios
 
- **AC-1:** Given an existing ACTIVE account with fewer than 20 notes and a non-blank note of no more than 200 characters after trimming surrounding whitespace, when the customer adds the note, then the request succeeds with HTTP 201 and the saved note belongs to that account with surrounding whitespace trimmed.
- **AC-2:** Given an existing FROZEN account with fewer than 20 notes and a non-blank note of no more than 200 characters after trimming surrounding whitespace, when the customer adds the note, then the request succeeds with HTTP 201 and the saved note belongs to that account with surrounding whitespace trimmed.
- **AC-3:** Given an account has notes, when the customer opens that account's page, then all notes belonging to that account are displayed newest first and notes belonging to other accounts are not, including when the account is CLOSED.
- **AC-4:** Given an account has no notes, when the customer opens that account's page, then its notes area is shown as empty, including when the account is CLOSED.
- **AC-5:** Given a note belongs to an account, when the customer deletes that note, then the request succeeds with HTTP 204 and the note is no longer shown on the account's page, including when the account is CLOSED.
- **AC-6:** Given an account does not exist, when the customer requests its notes or tries to add a note to it, then the request fails with HTTP 404 and no note is saved.
- **AC-7:** Given a note does not exist or belongs to a different account, when the customer tries to delete it through the account, then the request fails with HTTP 404 and the available notes are unchanged.
- **AC-8:** Given note text is blank after trimming surrounding whitespace or exceeds 200 characters after trimming surrounding whitespace, when the customer tries to add it, then the request fails with HTTP 400 and no note is saved.
- **AC-9:** Given a CLOSED account, when the customer tries to add a note, then the request fails with HTTP 422 and stable code `ACCOUNT_CLOSED`, and no note is saved.
- **AC-10:** Given an account already has 20 notes, when the customer tries to add another note, then the request fails with HTTP 422 and stable code `ACCOUNT_NOTE_LIMIT_REACHED`, and no note is saved.
- **AC-11:** Given a customer views an account's notes, when they inspect the available actions for a note, then they can delete it but no edit action is available.
 
## 4. Functional requirements
 
- **FR-1:** The system must trim surrounding whitespace before saving and validating the length of a text note, and allow a customer to add a non-blank note of at most 200 characters to an existing ACTIVE or FROZEN account with fewer than 20 notes. (covers AC-1, AC-2, AC-6, AC-8, AC-9, AC-10)
- **FR-2:** Each note must belong to exactly one account. (covers AC-1, AC-2, AC-3, AC-7)
- **FR-3:** The account page must display the notes belonging to that account newest first and show an empty state when there are none, regardless of account status. (covers AC-3, AC-4)
- **FR-4:** The system must allow a customer to delete an account's note and remove it from subsequent views, regardless of account status. (covers AC-5, AC-7)
- **FR-5:** Requests involving a missing account or a note not belonging to the identified account must fail with HTTP 404 and leave data unchanged. (covers AC-6, AC-7)
- **FR-6:** The system must not allow notes to be edited; customers may add or delete notes only. (covers AC-11)
 
## 5. Business rules and error codes
 
| Code | HTTP | When |
|---|---|---|
| None required | 400 | Note text is blank after trimming or exceeds 200 characters after trimming |
| None required | 404 | The account or requested account note does not exist, or the note does not belong to the identified account |
| `ACCOUNT_CLOSED` | 422 | A note is added to a closed account |
| `ACCOUNT_NOTE_LIMIT_REACHED` | 422 | The account already has 20 notes |
 
## 6. Out of scope
 
- Editing an existing note.
- Rich text, images, attachments, links, mentions, or sharing.
- Searching, filtering, tagging, or pinning notes.
- Adding notes to anything other than an account.
- Restoring deleted notes.
- Introducing authentication or an authorization model beyond the application's current baseline.
 
## 7. Non-functional notes
 
- Notes are customer-entered personal context and must not be written to application logs.
- Controls for adding and deleting notes must be keyboard-operable and labelled for screen readers; server errors must use the existing user-facing error treatment.
- Successful additions and deletions must be reflected on the account page without a full-page refresh.
- Failed operations must leave stored and displayed notes unchanged.
- Until authentication exists, note access follows the application's current unauthenticated baseline.
 
## 8. Open questions
 
- None.
 
## 9. Approval
 
- [x] All `[NEEDS CLARIFICATION]` items resolved
- [ ] Approved by: <name>, <date>