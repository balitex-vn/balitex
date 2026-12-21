# Artifacts

Shared specification and design artifacts for **Balitex ERP** (business discovery, technical overview, module design, design system previews).

This directory lives in the **balitex** repository at `artifacts/`. The NestJS backend (**balitex-api**) should carry the same paths when specs are shared across apps.

## Layout

| Path | Purpose |
|------|---------|
| `01-business-discovery/` | Business overview, domain context, job metadata |
| `02-technical-overview/` | Stack decisions, technical overview |
| `03-modules/` | Platform (`A-foundation`, `B-design-system`, `C-main-layout`), modules `M01`…, `index.yaml`, [`APP_UI_MAP.md`](03-modules/APP_UI_MAP.md) (prototype ↔ previews), [`PROTOTYPE_SCHEMA.md`](03-modules/PROTOTYPE_SCHEMA.md) (mock JSON / collections), tools |

Paths in `job.yaml` and orchestrator skills are written **relative to the app repo root** (e.g. `artifacts/03-modules/...`).

## UI previews

From the app repo root:

```bash
python tools/serve_ui_preview.py artifacts/03-modules/M02-organization/ui-preview
```

## Updating specs

Edit files under `artifacts/` and commit them in **balitex** with the related UI or tooling changes.