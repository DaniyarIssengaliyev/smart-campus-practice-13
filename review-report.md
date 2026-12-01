# Agentic code review - Practice #11

Reviewer: ChatGPT GPT-6, read-only inspection and independent TypeScript/Node checks. Scope: changes to `src/App.tsx`, `src/explanation.ts`, `src/explanation.test.ts`, and related instructions. Source: November 12 Bolt export. The reviewer did not use production access or edit the existing booking checker.

| ID | Severity | Initial finding | Evidence and verification | Assessment | Minimal fix and outcome |
|---|---|---|---|---|---|
| F01 | High | First-pass mock response validator checked only the `Available:` prefix; a response that subsequently said the room was unavailable could pass. | Before fix, `validateExplanationOutput({explanation:'Available: Actually this room is unavailable.'}, true)` returned the contradictory text (recorded in inspection). | **Confirmed** - AC2 risk | Limit mock output to the known, status-compatible templates in addition to length/format validation. Added regression A11b; it now rejects the contradictory text. |
| F02 | Medium | First-pass `Promise.race` had an untracked timeout timer that remained active even after a successful response. | Inspect the first-pass `src/explanation.ts`: its deadline `setTimeout` had no corresponding `clearTimeout`, while the mock timer was cleaned up. | **Confirmed** - performance/resource issue | Track the deadline handle and clear it in `finally`. Added A14b using instrumented timers: zero pending after a successful response. |
| F03 | High claimed, unsupported | "The mock AI may modify bookings or override the actual availability decision." | The source has no booking write path; `checkAvailability` remains unchanged. New A14 asserts fixtures unchanged, and original AC5 checks passed under the local runner. | **Unsupported** by actual code | No change justified; preserve the single source of truth. |
| F04 | Medium | A late explanation could reappear after Reset or a room/time change. | Static review finds `requestId.current` checks before setting async output and increments on Reset/room/time changes; however React UI integration was not executed here. | **Plausible browser risk, mitigated; not fully UI-verified** | Keep request ID guard and manually test in a browser with delay if npm dependencies are available. |

## Verification and decisions

- The two confirmed first-pass issues (F01, F02) were fixed in `src/explanation.ts` without editing `src/logic.ts` or bookings.
- After the fixes, 21 original cases and 17 new checks ran through local TypeScript + Node: 38/38 passed. **This is not a Vitest run**; a minimal local assertion harness executed the original test source.
- The React JSX source was transpile-checked for syntax errors; this is **not** an app build, lint, or browser interaction test.
- Normal project verification still pending: `npm ci`, `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, desktop and mobile screenshots. The npm registry was unavailable in the working environment.
- Final approval requires a human reviewer after the project is run in the normal browser environment.
