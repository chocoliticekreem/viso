#!/bin/sh
# install-hooks.sh — one-time per clone: point git at the versioned hooks.
set -eu

ROOT=$(git rev-parse --show-toplevel)
chmod +x "$ROOT/.githooks/pre-push" "$ROOT/scripts/docs-evolve.sh" "$ROOT/scripts/install-hooks.sh"
git config core.hooksPath .githooks
echo "hooks installed: core.hooksPath=.githooks"
echo "docs will self-evolve on every push (contract: AGENTS.md §6)"
