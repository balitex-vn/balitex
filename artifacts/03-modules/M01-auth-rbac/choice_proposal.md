# Choice proposal

Open: 4

Does not ask runtime, database, API style, or the auth mechanism. Those are the accepted platform rows.

## Module

| ID | Decision | Recommended | Rejected | Why | Features |
|----|----------|-------------|----------|-----|----------|
| M-permission-check | Where a request reads role and data scope | Database lookup on each request. The JWT carries only the account id. | Role and data scope claims inside the JWT, trusted until the access token expires. | P-auth is JWT and does not say the token is the permission store. A role or scope change must apply before the access token expires. | auth, permission |

## Feature: auth

| ID | Decision | Recommended | Rejected | Why |
|----|----------|-------------|----------|-----|
| F-auth-access-ttl | Access token lifetime | 15 minutes | 8 hours | P-auth is JWT. The 4.1 node says the session expires. A short access token limits a stolen token. |
| F-auth-refresh | Refresh token | Refresh token, 8 hours, rotated on each use | No refresh token | The same 4.1 node includes expiry and revocation. Refresh keeps access short and gives a token that can be revoked. |
| F-auth-lockout | Failed sign-in lock | Lock the account after 5 failed attempts | No automatic lock | The 4.1 node includes locking the account. The count is not set on P-auth. |
