# API contract

<style>
/* Same compact type as feature design */
h1 { font-size: 1.28rem !important; margin-bottom: 0.4rem; }
h2 { font-size: 1.02rem !important; margin-top: 1.1rem; border-bottom: 1px solid #d0d7de; padding-bottom: 0.35em; }
h3 { font-size: 0.92rem !important; }
p, li { font-size: 0.84rem; line-height: 1.45; }
table { border-collapse: collapse; width: 100%; font-size: 0.78rem !important; margin: 0.5rem 0 1rem; }
th { background: #f6f8fa; font-weight: 600; text-align: left; }
th, td { border: 1px solid #d0d7de; padding: 3px 6px !important; vertical-align: top; }
code { font-size: 0.88em; background: #eff1f3; padding: 1px 5px; border-radius: 4px; }
pre { font-size: 0.78rem; line-height: 1.45; }
</style>


Status: accepted

Shared JSON contract between backend and frontend. Follows the locked P-api bullet.

JSON keys in requests, responses, and query parameters are camelCase. Field names follow the names the current frontend uses (for example pageSize). Database column names are camelCase, using the designed column names with only the casing changed (for example joinedOn, fullName, accountStatus); table names stay snake_case. PostgreSQL folds unquoted identifiers to lowercase, so camelCase columns must be created and queried as quoted identifiers ("joinedOn").

## Success

Every JSON response uses `error`, `data`, and `message`. HTTP status is 200 or 201. `error` is `null`. `data` is one resource object, an array of resources for a list, or `null` when there is nothing to return. `message` is the string `success`. The body does not include `request_id`.

```json
{
  "error": null,
  "data": {},
  "message": "success"
}
```

A list adds `page` from the Pagination section. A response that is not a list omits `page`.

## Error

HTTP 4xx or 5xx uses the same keys. `error` is the opaque code string from the Codes section, for example `auth_001`. It is not `null` and it is not an object. `data` is `null`. `message` is one sentence the UI may show. `details` is an array of `{ "field": "email", "code": "required" }` for field errors, and `[]` otherwise. The body does not include a stack trace or `request_id`.

```json
{
  "error": "auth_001",
  "data": null,
  "message": "Email or password is wrong.",
  "details": []
}
```

Unknown user and wrong password use this same code and the same message.

## Codes

`<module>_<three digits>`. The digits do not spell the reason. Examples: `auth_001`, `common_001`. The same code always uses the same HTTP status. On an error response the code is the `error` string. Shared codes:

| code | HTTP | Meaning for implementers, not a field in the body |
|------|------|-----------------------------------------------------|
| common_001 | 400 | validation failed |
| common_002 | 401 | unauthenticated |
| common_003 | 403 | forbidden |
| common_004 | 404 | not found |
| common_005 | 409 | conflict |
| auth_001 | 401 | invalid credentials — unknown user and wrong password |

A feature may add a code only in that feature's design, using this pattern. Login failure does not get a second code.

## Pagination

A list route accepts `page` (1-based) and `pageSize` (default 20, maximum 100). The success body keeps `error`, `data`, and `message`, and adds `page`. The body does not include `request_id`.

```json
{
  "error": null,
  "data": [],
  "message": "success",
  "page": { "number": 1, "size": 20, "total": 0 }
}
```

`total` is the count of matching rows, not the length of `data`. An empty match is HTTP 200 with `data: []` and `total: 0`. A response that is not a list omits `page`.
