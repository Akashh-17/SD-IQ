# Phase 0: baseline recovery

Recorded on 10 December 2026, starting from commit `a76c5c7` on
`feature/baseline-recovery`. This is the first feature of Phase 0, not a
production-readiness certification or a completed Phase 0.

## Scope and findings

The initial working tree was clean. A fresh baseline passed all 210 backend
tests and all 262 frontend tests, plus frontend lint and TypeScript checks.
The previously reported end-interview navigation test failure did not reproduce
in either an isolated run or the full initial suite. No production navigation
defect was established, and no application behavior was changed in this branch.

`InterviewTopbar.test.tsx` now checks the acceptance boundary using an explicitly
controlled promise and awaited React updates, instead of depending on a polling
timeout for navigation. Its mocked End response is reset between tests so pending
one-shot implementations cannot leak between cases. The regression coverage
checks that:

- Navigation waits for End acceptance, then proceeds while the report is still
  generating.
- The confirmation is disabled while End is pending and cannot submit twice.
- The latest diagram save finishes before End is requested.
- A failed diagram save keeps the interview open; retry saves again before End.
- An End failure keeps the interview open and allows retry.

## Verification

Environment: Windows, Node `v24.12.0`, npm `11.6.2`, Vitest `5.1.0`,
Vite `8.1.5`. Installed dependencies were used without upgrades.

| Working directory | Command | Result |
| --- | --- | --- |
| `backend/` | `npm test` | Passed: 17 files, 210 tests |
| `frontend/` | `npm run lint` | Passed |
| `frontend/` | `npx tsc -b` | Passed |
| `frontend/` | `npm test` | Passed: 41 files, 264 tests |
| `frontend/` | `npm run build` | Passed, with existing large-chunk warnings |
| `frontend/` | `npx vitest run src/components/InterviewTopbar.test.tsx` | Passed: 5 tests |
| `frontend/` | `npx playwright test` | Not run: no committed `e2e/` suite yet |

The backend suite was run outside the Windows sandbox because its localhost
integration requests and temporary directory junction require access restricted
by the sandbox. The full frontend suite was also run outside it. These runs used
the suites' offline configuration, not hosted services or live models.

## Browser smoke check

The frontend used explicit mock authentication and the backend used in-memory
Redis, persistence, checkpointing and model fixtures. Requests went through the
real local HTTP routes; responses were not intercepted in the browser.

1. Open the problem picker and dismiss first-run onboarding.
2. Open the TinyURL brief, choose SDE1, and start an interview.
3. Confirm the initial question and add a client component to the whiteboard.
4. Send a canned answer and receive a streamed reply.
5. Reload the interview and verify the saved drawing and transcript remain.
6. Send another answer and verify a subsequent question is returned.
7. Confirm End. Observe `POST /api/interview/end` returning 202 and navigation
   to the report route.
8. Observe status and report reads returning 200. Verify the final drawing,
   scored stage, and five-message transcript are present.
9. Open history and verify the attempt is listed as Completed with a report.

Screenshots were captured and inspected locally at
`.playwright-mcp/baseline-interview.png` and
`.playwright-mcp/baseline-report.png`. That directory is intentionally ignored;
these paths are local review evidence, not checked-in artifacts.

To reproduce the smoke check, start the backend from `backend/`:

```powershell
$env:PORT='5010'
$env:CORS_ORIGINS='http://127.0.0.1:5175'
npm run dev:mock
```

Start the frontend from `frontend/` in a second terminal:

```powershell
$env:VITE_API_URL='http://127.0.0.1:5010'
npm run dev:mock -- --host 127.0.0.1 --port 5175 --strictPort
```

Open `http://127.0.0.1:5175/problems`. Use a new attempt's actual route ID when
checking reload and report behavior. Offline backend state resets when its
process stops. Mock authentication does not validate hosted signup or login.

## Open baseline items

- The production build reports chunks over 500 kB. The largest emitted
  JavaScript chunk is approximately 1,821 kB before gzip. The older result in
  `PERFORMANCE.md` describes a different build and must not be presented as the
  current bundle baseline. Chunk optimization is not part of this branch.
- The browser emitted `Permissions policy violation: unload is not allowed in
  this document` while loading the interview. The smoke journey completed; the
  console message was not resolved in this branch.
- A committed, reproducible browser suite and CI integration belong to the next
  Phase 0 feature, `feature/e2e-foundation`.
- Architecture contracts and reconciliation of older architecture/setup notes
  remain for `feature/architecture-contracts`.
- Current capacity, RPS, live-model latency, browser performance and AI-quality
  measurements have not been established by this smoke check. Test-run durations
  and mock scores are not production performance or model-quality measurements.

The branch is left uncommitted for user review. Commits and pushes are performed
by the user. The next feature starts after this branch is reviewed and integrated.
