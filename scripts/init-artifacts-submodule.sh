#!/usr/bin/env bash
# Initialize artifacts/ after clone. Uses GitHub URL if submodule fetch works; else sibling ../balitex-artifacts.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ -f .gitmodules ]]; then
  git submodule sync --recursive
  git submodule update --init --recursive
  exit 0
fi
echo "No .gitmodules in this repo. Run from balitex after submodule migration." >&2
exit 1