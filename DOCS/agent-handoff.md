# Agent handoff — Phase 1 completion

Last updated: 2026-11-20
Owner: Dev 1 (auth, tenancy, RLS, case creation, frontend wiring)
Working tree: uncommitted edits only. Akash commits.

## Objective

Close the four Phase 1 rows still marked "In progress" in `DOCS/status.md`
(Authentication and sessions, Roles/organizations/case membership, Database
migrations and RLS, Case creation) and make lawyer sign-up/sign-in work
end-to-end in a browser against the real backend. Wire the frontend to the
backend so other developers can cross-check by clicking and by running the
commands below.

Out of scope: Phase 3, Dev 2 areas (`backend/src/documents`, `ai`, `analysis`,
`strategy`, `legal_kb`, migration `0009+`, worker/storage code).

## Commands and results

| Check | Command | Result |
| ----- | ------- | ------ |
| DB health | `docker compose up -d db` | pgvector/pg16 healthy at `127.0.0.1:5432` |
| Alembic heads | `uv run alembic heads` | single head `0009_phase6_strategy_engine` |
| Local DB revision | `uv run alembic current` | `0008_b13_client_case_read` |
| Upgrade to head | `uv run alembic upgrade head` | **FAILS**: `function app.has_case_access(uuid) does not exist` |
| Backend suite | `PYTHONPATH=.. uv run pytest` | **106 passed, 6 skipped** (16.5 s) |
| Frontend lint | `npm run lint` | 0 errors, 1 warning (`err` unused in `lib/api/lawyer.ts:439`) |
| Frontend types | `npx tsc --noEmit` | clean |
| Frontend build | `npm run build` | success, 13 routes |
| Backend live | `uv run uvicorn app.main:app --port 8000` | verified in W6 |
| Frontend live | `npm run dev` | verified in W6 |

Local tooling note: `uv` was not installed; installed via `pip install uv`.
`backend/.env` and `frontend/.env.local` are local-only (gitignored) and are not
part of this handoff.

## Baseline state

- Backend auth/tenancy/case endpoints already exist and are tested. Phase 1 is
  close to done; the frontend is entirely mock-driven.
- `frontend/src/lib/session.ts` only accepts `lc_session=mock.lawyer|mock.client`
  when `MOCK_AUTH=true`; `frontend/.env.example` already defaults
  `MOCK_AUTH=false`.
- `frontend/next.config.ts` already rewrites `/api/v1/:path*`, `/docs`, and
  `/openapi.json` to a hardcoded `http://127.0.0.1:8000`.
- Frontend lawyer and client layouts guard with mock `getSession()`, then
  redirect.
- No Playwright or browser-test dependency exists.

## CONFLICTS found (report, do not silently fix)

1. **`0009_phase6_strategy_engine` is broken on a real DB.** Its policies call
   `app.has_case_access(uuid)`, which no migration defines (`0001` defines only
   `current_user_id`, `is_org_member`, `is_lawyer_member`, `is_client_member`,
   `is_org_owner`, `is_org_lawyer`, `is_org_member_user`, `is_org_creator`,
   `is_case_lead_lawyer`). A fresh/current `upgrade head` fails and rolls back.
   Owner: Backend Dev 2. Dev 1 will not edit it.
2. **`DOCS/status.md` is stale.** It says the local DB is at `0003` (actual
   `0008`); Phase 1 test counts of 32/36/39/40 and the 43 in
   `phase2-handoff-dev1.md` (actual 106 passed, 6 skipped); a duplicate
   "Client invitations and activation | Not started" row despite B12 done; and
   "no `/client/*` API in Phase 1" despite B13 adding it.
3. **Password rule drift.** Backend lawyers require >= 12 characters
   (`RegisterRequest`), frontend `lib/auth.ts` still rejects under 8.
4. **Client login by Client ID is forbidden.** Security and application flow
   require email + hashed single-use invitation, then client sets a password.
   The frontend client login still posts Client ID + password from
   `sample.ts`. Dev 1 will not implement Client ID login.
5. **Audit event name drift.** Backend writes `case.created` on case creation;
   docs say `case.create`. Documentation will be aligned, code will not change.
6. **MFA challenge is not exposed.** Backend login returns a generic 401 when a
   code is missing/invalid, so the frontend cannot distinguish "MFA required"
   without enabling account enumeration. Plan: optional authentication-code
   field on the login form passed as `mfa_code`, plus a generic message. No
   backend change.
7. **Secure cookie vs local HTTP.** Backend tests expect `Secure` on the
   session cookie; local dev over `http://localhost` needs
   `SESSION_COOKIE_SECURE=false`. This is environment config, not a code fix.

## DECISIONS NEEDED

- **Dev 2:** define or remove `app.has_case_access(uuid)` so `0009` can apply.
  Until then W5 round-trip is recorded as blocked at `0008` and `alembic
  upgrade head` is expected to fail.
- **Akash:** approve auto-login immediately after successful lawyer sign-up
  (register then login in the same server action) versus sending the user to
  sign-in.
- **Akash:** approve the optional `mfa_code` field approach in item 6.

## Work packages

| ID | Scope | Status |
| -- | ----- | ------ |
| W0 | Baseline audit, env setup, this handoff | done |
| W1 | `next.config.ts` -> `BACKEND_URL`, `.env.example`, backend CORS allowlist | pending |
| W2 | Backend gap audit; mock-cookie 401 test and focused case-creation test | pending |
| W3 | Frontend real auth (sign-in, sign-up >= 12, forgot/reset, sign-out, guards, stale mock cookie) | pending |
| W4 | Live data adapters for dashboard, clients, client detail, matters, case detail, settings, client area | pending (desktop only) |
| W5 | Migration round-trip; record `0009` blocker | pending |
| W6 | Real-browser E2E vs live backend; console check | pending |
| W7 | Bilingual copy, literal, docs (status, schema review, READMEs, env examples) | pending |
| W8 | Verification: backend suite, lint, tsc, build, isolation; final report | pending |

## Changed files

- `DOCS/agent-handoff.md` (this file).
- `backend/tests/test_auth.py` (mock-cookie rejection test).
- `backend/tests/test_cases.py` (focused case-creation/authorization test).
- `frontend/next.config.ts`, `frontend/.env.example`,
  `backend/app/config.py`, `backend/app/main.py`, `backend/.env.example`.
- `frontend/src/lib/session.ts`, `frontend/src/lib/auth.ts`,
  `frontend/src/lib/api/backendClient.ts`, `frontend/src/lib/api/lawyer.ts`,
  `frontend/src/lib/api/client.ts`, `frontend/src/middleware.ts`.
- `frontend/src/app/actions.ts`, `frontend/src/app/lawyer/actions.ts`,
  `frontend/src/app/client/actions.ts`.
- `frontend/src/app/lawyer/login/page.tsx`,
  `frontend/src/app/lawyer/signup/page.tsx`,
  `frontend/src/app/lawyer/forgot-password/page.tsx` (new),
  `frontend/src/app/client/login/page.tsx`,
  `frontend/src/app/lawyer/(lawyer)/layout.tsx`,
  `frontend/src/app/client/(client)/layout.tsx`, and the pages rewritten for
  live data.
- `frontend/src/components/...` (auth forms, sign-out, forgot form, reset
  button stub).
- `frontend/src/lib/i18n.ts` (EN/BN strings).
- `DOCS/status.md`, `DOCS/phase1-schema-review.md`, `README.md`,
  `frontend/README.md`, `backend/README.md` (do not exist yet; create if the
  module needs them).

## Next three actions

1. W1: make the rewrite target configurable and document `BACKEND_URL`.
2. W2/W3: add the mock-cookie test, then replace mock auth with real session
   handling and guards.
3. W4: wire lawyer/clients/matters pages to the live API and verify against a
   live backend + database.
