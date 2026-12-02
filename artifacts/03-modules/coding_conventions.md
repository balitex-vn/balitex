# Coding conventions

Status: accepted

Guide for implementers. Follows the locked platform bullets. Describes how to write code.

## Naming

- PostgreSQL tables: `snake_case`, plural (`users`, `role_permissions`).
- Columns: `snake_case`. Primary key named `id`. Foreign key named `<singular_table>_id`.
- REST routes: plural nouns, lowercase (`/users`, `/roles`).
- Error codes: `snake_case` with a module prefix (`auth.invalid_credentials`).
- TypeScript identifiers: English `camelCase` or `PascalCase`.

## Source tree

- This file does not prescribe a source-tree layout.
- The frontend uses TypeScript.
- Every variable and every function must be used. No unused variables. No unused functions.

## Errors, logs, tests

- Return one JSON error body for every REST error: `code`, `message`, `request_id`. Do not return a stack trace to the client.
- Logs include `request_id`. Do not log passwords or JWT.
- A feature's tests sit next to that feature's folder.
- Do not mock the database when checking keys and constraints.
