# Artifacts submodule

Product specs live in **[balitex-artifacts](https://github.com/balitex-vn/balitex-artifacts)** and are mounted at `artifacts/` in this repo.

## First-time setup

```bash
git submodule update --init --recursive
```

Verify: `artifacts/03-modules/index.yaml` exists.

## Daily work

| Task | Command |
|------|---------|
| Pull app + artifacts | `git pull && git submodule update --init --recursive` |
| Edit specs | Work inside `artifacts/` (detached HEAD) or `cd artifacts && git checkout main` |
| Bump after spec PR | `cd artifacts && git pull origin main && cd .. && git add artifacts` |

Backend (**balitex-api**) should use the **same submodule URL and commit** as this frontend repo for each release.

## Changing API or schema

1. Merge in `balitex-artifacts` first (`M*/features/*/feature.md`, `A-foundation/api_contract.md`).
2. Bump submodule here and implement UI.
3. Bump the same commit in the API repo and implement Nest modules.

See `balitex-artifacts/README.md` for full workflow.
Submodule URL: `git@github.com-personal:balitex-vn/balitex-artifacts.git` (see `docs/create-balitex-artifacts-github-repo.md`).
