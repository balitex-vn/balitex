# API contract proposal

Follows the locked **P-api** bullet: REST JSON. This file does not choose a stack row. Each section is open again after Contract: resume. The envelope below is the one already chosen. The code shape is the new recommendation.

## Success

Status: open

Recommended: Every JSON response uses `error`, `data`, and `message`. HTTP status is 200 or 201. `error` is `null`. `data` is one resource object, an array of resources for a list, or `null` when there is nothing to return. `message` is the string `success`. The body does not include `request_id`. A list adds `page` from the Pagination section. Any other response omits `page`.

```json
{
  "error": null,
  "data": {},
  "message": "success"
}
```

Rejected: `{ "data": <payload> }` only, with no `error` or `message`.

Why: The chosen envelope is the same on success and on failure. `message` on success is the string `success`.

## Error

Status: open

Recommended: HTTP 4xx or 5xx uses the same keys. `error` is the opaque code string from the Codes section, for example `auth_001`. It is not `null` and it is not an object. `data` is `null`. `message` is one sentence the UI may show. `details` is an array of `{ "field": "email", "code": "required" }` for field errors, and `[]` otherwise. The body does not include a stack trace or `request_id`.

```json
{
  "error": "auth_001",
  "data": null,
  "message": "Email or password is wrong.",
  "details": []
}
```

Rejected: `"error": "auth.invalid_credentials"` — a dotted name that spells the failed check.

Why: The code in the body is opaque. Unknown user and wrong password stay one code and one message, so the response does not say which check failed.

## Codes

Status: open

Recommended: `<module>_<three digits>`. The digits do not spell the reason. Examples: `auth_001`, `common_001`. The same code always uses the same HTTP status. On an error response the code is the `error` string. Shared codes:

| code | HTTP | Meaning for implementers, not a field in the body |
|------|------|-----------------------------------------------------|
| common_001 | 400 | validation failed |
| common_002 | 401 | unauthenticated |
| common_003 | 403 | forbidden |
| common_004 | 404 | not found |
| common_005 | 409 | conflict |
| auth_001 | 401 | invalid credentials — unknown user and wrong password |

A feature may add a code only in that feature's design, using this pattern. Login failure does not get a second code.

Rejected: `module.reason` in `snake_case` with a dot, such as `auth.invalid_credentials`.

Why: An opaque code does not name the check in the JSON. The security control is one login code plus one message. A readable dotted code names the check to anyone who can read the body.

## Pagination

Status: open

Recommended: A list route accepts `page` (1-based) and `page_size` (default 20, maximum 100). The success body keeps `error`, `data`, and `message`, and adds `page`. The body does not include `request_id`.

```json
{
  "error": null,
  "data": [],
  "message": "success",
  "page": { "number": 1, "size": 20, "total": 0 }
}
```

`total` is the count of matching rows, not the length of `data`. An empty match is HTTP 200 with `data: []` and `total: 0`. A response that is not a list omits `page`.

Rejected: A cursor query (`cursor`, `limit`) and `next_cursor` in the body.

Why: Office screens jump by page number. A cursor fits an infinite feed, which this ERP does not use.
