# Create `balitex-vn/balitex-artifacts` on GitHub

The frontend repo already references this remote in `.gitmodules`. Until the repo exists and is pushed, new clones must use a local sibling clone (see below).

## One-time publish (from your machine)

1. On GitHub, create an **empty** repository: `balitex-vn/balitex-artifacts` (no README/license).
2. From Git Bash:

   ```bash
   cd ../balitex-artifacts
   bash scripts/publish-github-remote.sh
   ```

3. Re-sync consumers:

   ```bash
   cd ../balitex
   git submodule sync --recursive
   git submodule update --init --recursive
   ```


## Relative submodule URL

`.gitmodules` in **balitex** and **balitex-api** uses `url = ../balitex-artifacts`. After all three repos live under `balitex-vn/` on GitHub, clones resolve the sibling remote automatically. Local development uses the same layout under `vtsw/`.

## Backend (`balitex-api`)

```bash
git submodule add git@github.com-personal:balitex-vn/balitex-artifacts.git artifacts
git submodule update --init --recursive
```

Copy `artifacts/templates/backend-cursor-rule.mdc.example` to `.cursor/rules/artifacts-backend.mdc` in the API repo.

Pin the **same** `artifacts` commit as the frontend when shipping a feature.

## Local-only (before GitHub exists)

Keep `vtsw/balitex` and `vtsw/balitex-artifacts` as siblings. After `git clone` of `balitex` only:

```bash
git clone ../balitex-artifacts artifacts
git submodule init
```

Or clone both repositories into `vtsw/` and run `git submodule update --init` in `balitex`.