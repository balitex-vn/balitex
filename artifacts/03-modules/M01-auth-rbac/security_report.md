# Security report

## Security Assessment Report

### Scope
- Mode: Advise
- Domains: App
- Target: M01 `auth-rbac` design drafts before implementation. In scope: `features/auth/feature_draft.md`, `features/permission/feature_draft.md`, with `module_overview_draft.md` for `M-permission-check`. Feature `audit` is deferred and was not expanded. Infra and AI are out of scope. No application code was reviewed.

### Verdict
PASS_WITH_NOTES

No Critical or High finding lacks a design control. Medium and Low notes remain. They do not send the drafts back to Architecture.

### Threat model (summary)

| Threat | Asset | Likelihood | Impact | Recommended control |
|--------|-------|------------|--------|---------------------|
| Online password guessing | `users.password_hash`, account | Medium | Account takeover | Already in design: `F-auth-lockout`, generic `auth.invalid_credentials`. Add a slow hash (F1) and a minimum length (F4). |
| Stolen refresh token | Session | Medium | Up to 8 hours of access, then rotation limits replay | Already in design: `F-auth-refresh` rotation, reuse revokes the family, hash at rest. State where the client keeps the raw token (F3) and make rotation atomic (F5). |
| Forged or confused JWT | Access token claims (roles, data scope) | Low if a signed token and a fixed algorithm are implemented; High if `alg` is taken from the header | Privilege escalation until expiry | Pin algorithm, issuer, and audience. Reject `none`. Keep the key out of the repo (F2). Lifetime stays `F-auth-access-ttl`. |
| Stale role or scope after revoke | Authorization decision | Medium | Extra access until the access token expires | Accepted residual of `M-permission-check`. Do not add a database lookup on each request in this report. |
| Locked account keeps a session | Existing access token | Medium | Access until the access token expires | Refresh is already rejected while `locked` (mục 6). Access token lifetime stays the accepted window. |
| Admin with `roles.manage` edits their own roles | Role catalog and assignments | Low (insider) | Persistent privilege | Accepted: the contract allows self-edit and forbids a separate self-elevation API. |
| Scope id not in the org tree | `user_data_scopes.org_unit_id` | Low in this module | Wrong data boundary once other modules enforce scope | Accepted residual of `A-org-tree`. This module does not invent an org-tree contract. |

### Findings

| ID | Severity | Domain | Location | Issue | OWASP/CWE | Remediation |
|----|----------|--------|----------|-------|-----------|-------------|
| F1 | Medium | App | `features/auth/feature_draft.md` assumption `A-password-hash` (line 17); column `password_hash` (line 162) | The draft stores a one-way hash and does not return it. It does not name the algorithm, a per-password salt, or a cost. A fast hash makes offline guessing practical after a database copy, and `F-auth-lockout` does not apply offline. | A02:2021 / CWE-916 | In auth mục 6, require a slow password hash (Argon2id or bcrypt), a unique salt per password, and a cost parameter. Keep the algorithm out of `P-auth`. Leave `A-password-hash` `chưa chốt` until the user accepts a value. |
| F2 | Medium | App | `features/auth/feature_draft.md` assumption `A-signing-key` (line 18); mục 6 (line 210) | `P-auth` is JWT. The draft says the signing key is not chosen and does not pin the algorithm, issuer, or audience. An implementation that trusts `alg` from the token header, or that commits the key, forges role and scope claims. Those claims are trusted under `M-permission-check`. | API2:2023 / CWE-347 | Verify signature, expiry (`F-auth-access-ttl`), one pinned algorithm, issuer, and audience. Reject `none` and reject an algorithm taken from the header. Load the key from the environment or a secret store, not from source and not from the token. Do not log the key. Record the key location only when the user closes `A-signing-key`. |
| F3 | Medium | App | `features/auth/feature_draft.md` `POST /sessions` and `POST /sessions/refresh` (lines 109–110) | The contract returns the raw refresh token and does not say whether it is a cookie or a response field. A script-readable store (for example `localStorage`) makes an XSS bug a session theft. Coding conventions forbid logging passwords and JWTs, not the raw refresh token. | A07:2021 / CWE-922 | Prefer an `HttpOnly`, `Secure`, `SameSite` cookie for the refresh token, and keep the access token in memory. If the body must return it, state that the client must not put it in a script-readable store. Do not log the raw refresh token. Cookie transport needs a CSRF check on refresh and logout. |
| F4 | Medium | App | `features/auth/feature_draft.md` `POST /users` and `POST /users/{id}/password` (lines 112–113) | Any string is accepted as a password. Lockout slows online guessing and does not fix a short password. | A07:2021 / CWE-521 | Reject passwords shorter than 12 characters with an auth error code. Do not add a composition rule. Admin reset stays allowed without the current password; self-service still sends the current password. |
| F5 | Medium | App | `features/auth/feature_draft.md` rotation step (line 85) and reuse rule (line 103) | Reuse of an already rotated refresh token revokes the family. Two overlapping refresh calls can both observe the old row as active and both issue a new pair, so the family is not single-use under a race. | A07:2021 / CWE-362 | Rotate with one atomic update: only one transaction may set `revoked_at` and `replaced_by_id` while `revoked_at` is null. The loser receives `auth.refresh_reused` and does not receive a new pair. |
| F6 | Low | App | `features/auth/feature_draft.md` line 103 | `auth.invalid_credentials` hides whether the username exists. `auth.account_locked` confirms that it exists and is locked. | A07:2021 / CWE-204 | Keep the distinct lock code if the product wants that message. Otherwise return `auth.invalid_credentials` for a locked account as well. |
| F7 | Low | App | `features/permission/feature_draft.md` `POST /permissions` (line 100) | `code` is free text. A caller with `roles.manage` can register a code another module will later honor, including a look-alike code. | API8:2023 / CWE-20 | Constrain `code` to a short English token (`letters`, `digits`, one dot). Unknown codes still fail closed at the checker via `M-permission-check`. |
| F8 | Low | App | `features/auth/feature_draft.md` `POST /users` (line 112) | Creating an account requires `users.manage`, so the first account has no API path. A later unauthenticated register would bypass the control. | A01:2021 / CWE-306 | Seed the first account outside `POST /users`. Do not add a public registration route. |

### Fix guidance

1. **F1 (Medium):** Do not put the hash algorithm on a platform row. When the user accepts it, one sentence in auth mục 6 is enough: slow hash, unique salt, cost factor, never returned, never logged. `password_hash` stays the only stored form.
2. **F2 (Medium):** Validation rules belong in auth mục 6 and must cite `P-auth` and `F-auth-access-ttl` by ID. Do not copy the 15-minute value into a second decision. Do not choose a key store until `A-signing-key` is accepted.
3. **F3 (Medium):** One sentence on `POST /sessions`: cookie flags, or an explicit ban on script-readable storage. Name the raw refresh token next to passwords in the log rule.
4. **F4 (Medium):** Minimum length 12 on create and on change. Same JSON error shape as the other auth codes (`code`, `message`, `request_id`).
5. **F5 (Medium):** The update of `refresh_tokens.revoked_at` is conditional on the row still being active. A second writer does not insert a new row.

F6–F8 can wait. None of them block the user gate.

### Residual risks / ACCEPTED_RISK

- `M-permission-check` (module overview mục 3): role and data-scope claims are trusted until the access token expires. Revocation, unlock, and scope edits are visible on the next access token, not on the current one. This is the accepted choice, not a defect.
- `F-auth-refresh`: an unused stolen refresh token works until it expires or is rotated. Reuse detection is the control after theft is observed.
- `roles.manage` may change the caller's own roles (`features/permission/feature_draft.md` line 107). There is no second approver.
- `A-org-tree`: this module stores `org_unit_id` and does not walk the org tree. Child units are out of scope until Cơ cấu tổ chức has a contract.
- Feature `audit` is deferred. `account.locked`, `session.revoked`, `role_assignment.changed`, and `data_scope.changed` have no consumer. That is scope, not a missing control in `auth` or `permission`.
- No ACCEPTED_RISK row needs a new user approval beyond the choices already stored. F1–F5 are notes, not fail conditions.

### Checklist coverage
- App: 4/9
- Infra: N/A
- AI: N/A
- Items passed: AuthZ enforced from token claims (`M-permission-check`, `users.manage`, `roles.manage`); JSON responses with no HTML body; client errors are codes, and stack traces are already banned by coding conventions; API risks above are mapped to OWASP API / ASVS-style classes.
- Items failed: AuthN (algorithm pin, issuer, audience, refresh storage — F2, F3); injection (the drafts never say queries are parameterized); input validation (F4, F7); secrets (signing-key location — F2; password hash cost — F1); rate limiting and cookie flags (account lockout exists, no per-caller throttle, no cookie flags — F3).
- Dependencies: N/A at design time. No package list was reviewed.

### Next action
Proceed to the user gate. Verdict is PASS_WITH_NOTES. Do not retry Architecture unless the user asks to fold F1–F5 into the drafts.
