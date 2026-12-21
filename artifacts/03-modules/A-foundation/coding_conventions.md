# Coding conventions

Status: accepted

Guide for implementers. Follows the locked platform bullets and, when accepted, `api_contract.md`. Describes how to write code. It does not choose a stack row or a JSON envelope.

## Naming

PostgreSQL table names are `snake_case`. Tables are plural (`users`, `role_permissions`). Columns are `camelCase`, using the designed column names with only the casing changed (`joined_on` becomes `joinedOn`, `full_name` becomes `fullName`); they are not renamed to the frontend field names. The primary key is `id`. A foreign key is `<singularTable>Id` (for example `employeeId`, `orgUnitId`). PostgreSQL folds unquoted identifiers to lowercase, so camelCase column names must be created and queried as quoted identifiers (`"joinedOn"`); Prisma quotes them automatically, while raw SQL and hand-written migrations must quote them. REST paths are lowercase plural nouns (`/users`, `/roles`). TypeScript identifiers are English `camelCase` or `PascalCase`. API JSON keys (request bodies, responses, query parameters) are camelCase, using the field names of the current frontend; database columns are camelCase (designed column names, casing only). An error code in code is one of the codes in `api_contract.md`, such as `auth_001`. Do not mint a second spelling.

## Source tree

This file does not prescribe a source-tree layout. The frontend uses TypeScript. Every variable and every function must be used. No unused variables. No unused functions.

## Errors, logs, tests

A handler returns the JSON body defined in `api_contract.md` for success, error, codes, and pagination. It does not add `request_id` to that body and it does not send a stack trace. Logs include a request id. Logs do not include passwords or JWT. When a feature test is written, it sits next to that feature. A check of a key or a constraint uses PostgreSQL, not a mock of the database.
