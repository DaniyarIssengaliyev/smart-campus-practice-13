# Practice #11 - feature contract and architecture

**User story:** As a student, I want a short explanation of room availability so that I understand the checker's decision.

## Architecture

Student selects room / times -> existing `checkAvailability` (only authority) -> `CheckResult { decision, reasons }` -> `reasonCodeFromResult` -> validate structured explanation input -> local mock adapter -> validate output -> "Mock AI explanation" panel. Errors/timeouts -> safe deterministic fallback. No booking records change.

## Adapter contract

Input: `{ roomLabel: string (1-80 safe characters), startMinutes: integer, endMinutes: integer, isAvailable: boolean, reasonCode: enum }`.

Output: `{ explanation: string (1-240 characters, max 2 sentences, starts with correct status), source: "mock" | "fallback" }`.

`isAvailable` and `reasonCode` come only from the original deterministic result. No secret, live API, personal information, database, server, or booking writes. A production LLM must run on the server; this exercise intentionally uses the explicitly permitted mock only.

## Acceptance criteria

- AC1: old availability, overlap, time rules and data stay unchanged.
- AC2: generated text agrees with `CheckResult` and does not invent booking details.
- AC3: invalid, empty, malformed and overly long adapter inputs are rejected.
- AC4: mock error/timeout displays a safe fallback.
- AC5: users see "Mock AI explanation (not booking status)" separately from the confirmed Available/Unavailable card.
- AC6 (review resilience): changing room/time, pressing Reset/Check or changing mock mode cancels logically obsolete asynchronous explanations with a request ID guard.
