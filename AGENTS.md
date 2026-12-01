# Smart Campus Room Availability — Agent Instructions

## Project Overview
A React and TypeScript application that checks room availability using fictional data and a fixed current time.

## Project Structure
- src/logic.ts — availability checking logic
- src/types.ts — types and time conversion helpers
- src/data.ts — fictional rooms and bookings
- src/App.tsx — main interface
- src/components/Timeline.tsx — booking timeline

## Acceptance Criteria
- AC1: Reject invalid intervals, start >= end, and requests starting at or before the current time. Time must be within 0–1440 minutes.
- AC2: Reject durations longer than 120 minutes.
- AC3: Reject blocked rooms.
- AC4: Reject overlapping bookings. Allow touching endpoints.
- AC5: Return Available or Unavailable without modifying booking data.
- AC6: Preserve clear feedback on desktop and mobile screens.

## Engineering Rules
- Preserve existing application behavior and UI.
- Prefer minimal refactoring and pure functions.
- Introduce at most two justified design patterns.
- Do not mutate fixture data.
- Do not rename public functions or change their contracts without justification.
- Do not add authentication, databases, backends, APIs, or booking creation.
- Avoid unnecessary classes and design patterns.

## Verification
- Inspect package.json to identify available test commands.
- Preserve all existing assertions.
- Add regression tests for AC1–AC5.
- Verify desktop and mobile feedback for AC6.
- Report exact test commands, passing/failing results, changed files, and reasons.
- Do not claim tests passed unless they were actually executed.

## Practice #11 extension
- Keep the established `checkAvailability` contract and booking data unchanged.
- The optional `Explain availability` button uses `src/explanation.ts` mock adapter only.
- The reason code is derived from the existing checker result. Never re-decide availability using an LLM.
- Explanation input/output is validated. No API keys, external calls or personal information.
- Preserve all old tests. Handle mock timeout/error with a deterministic fallback.
- Invalidate in-progress explanation requests whenever room/time or result changes.
