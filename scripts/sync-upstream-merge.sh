#!/usr/bin/env bash
set -euo pipefail

if [[ $# != 2 ]]; then
  echo "Pass the verified PostForge release tag and SHA. See docs/upstream-sync.md."
  exit 1
fi

cd "$(git rev-parse --show-toplevel)"
exec node scripts/postforge-sync.mjs "$1" "$2"
