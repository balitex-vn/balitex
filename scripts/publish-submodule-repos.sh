#!/usr/bin/env bash
# Create balitex-vn/balitex-artifacts (and optional balitex-api) on GitHub, then push all remotes.
# Prerequisites: SSH push access to balitex-vn/* and either `gh auth login` or GH_TOKEN with repo scope.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
GH="${GH_BIN:-}"
if [[ -z "$GH" ]]; then
  for c in "$ROOT/.tools/bin/gh.exe" "$ROOT/.tools/bin/gh" gh; do
    if command -v "$c" >/dev/null 2>&1; then GH="$c"; break; fi
  done
fi

ART="$ROOT/balitex-artifacts"
API="$ROOT/balitex-api"
WEB="$ROOT/balitex"
SSH_REMOTE="${SSH_REMOTE:-git@github.com-personal:balitex-vn}"

need_gh() {
  if [[ -n "${GH_TOKEN:-}" ]]; then
    export GH_TOKEN
    return 0
  fi
  if [[ -z "$GH" ]] || ! "$GH" auth status >/dev/null 2>&1; then
    echo "Run: gh auth login -h github.com -p ssh" >&2
    echo "Or set GH_TOKEN (repo scope) and re-run." >&2
    exit 1
  fi
}

create_if_missing() {
  local name="$1"
  if "$GH" repo view "balitex-vn/$name" >/dev/null 2>&1; then
    echo "Repo balitex-vn/$name already exists."
    return 0
  fi
  echo "Creating balitex-vn/$name ..."
  "$GH" repo create "balitex-vn/$name" --private --confirm
}

push_repo() {
  local dir="$1"
  local remote="${2:-origin}"
  echo "==> Pushing $(basename "$dir")"
  (cd "$dir" && command git push -u "$remote" main)
}

need_gh

create_if_missing balitex-artifacts
push_repo "$ART"

if [[ -d "$API/.git" ]]; then
  create_if_missing balitex-api
  push_repo "$API"
fi

echo "==> Pushing balitex (submodule pointer)"
(cd "$WEB" && command git submodule sync --recursive && command git push origin main)

echo "Done. Clone: git clone --recurse-submodules $SSH_REMOTE/balitex.git"