#!/bin/sh
# docs-evolve.sh — self-evolution engine for the viso agent docs.
#
# Modes:
#   sh scripts/docs-evolve.sh              manual: regenerate EVOLVE sections only
#   sh scripts/docs-evolve.sh --pre-push   called by .githooks/pre-push: regenerate,
#                                          prepend the push log, auto-commit doc
#                                          changes, and check code/docs drift
# Env:
#   EVOLVE_PUSH_REFS   ref lines captured from pre-push stdin (set by the hook)
#   DOCS_STRICT=1      fail the push when code changed without doc updates
#
# Dependencies: git + POSIX tools only. Keep it that way (DESIGN.md D2).
set -eu

ROOT=$(git rev-parse --show-toplevel)
cd "$ROOT"

MODE="manual"
[ "${1:-}" = "--pre-push" ] && MODE="pre-push"

ZERO="0000000000000000000000000000000000000000"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

ts() { date -u +"%Y-%m-%d %H:%M UTC"; }

# ---------------------------------------------------------------- generators

gen_repo_map() {
  files=$(find . -type f \
    -not -path './.git/*' \
    -not -path './node_modules/*' \
    -not -path './.next/*' -not -path './dist/*' -not -path './build/*' \
    -not -name '.DS_Store' \
    | sed 's|^\./||' | sort)
  if [ -z "$files" ]; then
    echo "- _(no files yet)_"
    return 0
  fi
  total=$(printf '%s\n' "$files" | wc -l | tr -d ' ')
  printf '%s\n' "$files" | head -200 | sed 's/.*/- `&`/' || true
  if [ "$total" -gt 200 ]; then
    echo "- _…and $((total - 200)) more files_"
  fi
}

gen_repo_state() {
  branch=$(git symbolic-ref --short -q HEAD 2>/dev/null || echo "unknown")
  sha=$(git rev-parse --short HEAD 2>/dev/null || echo "no-commits")
  dirty=$(git status --porcelain | wc -l | tr -d ' ')
  echo "- Last evolved: $(ts) · branch \`$branch\` · commit \`$sha\` · mode \`$MODE\`"
  echo "- Working tree: $dirty uncommitted path(s) at evolve time"
}

gen_git_log() {
  # Exclude our own docs(evolve) auto-commits: including them would make this
  # section change after every evolve commit → treadmill on the next push.
  if git rev-parse --verify HEAD >/dev/null 2>&1; then
    out=$(git log --oneline -15 --grep '^docs(evolve):' --invert-grep | sed 's/.*/- `&`/' || true)
    if [ -n "$out" ]; then
      printf '%s\n' "$out"
    else
      echo "- _(only docs(evolve) auto-commits recently)_"
    fi
  else
    echo "- _(no commits yet)_"
  fi
}

# ------------------------------------------------------- section splice io

# replace_section <file> <key> <content-file>
replace_section() {
  f="$1"; key="$2"; content="$3"
  [ -f "$f" ] || { echo "docs-evolve: skip $f (missing)"; return 0; }
  if ! grep -q "<!-- EVOLVE:BEGIN $key -->" "$f"; then
    echo "docs-evolve: WARN $f has no EVOLVE:$key marker — leaving untouched"
    return 0
  fi
  awk -v key="$key" -v content="$content" '
    $0 == "<!-- EVOLVE:BEGIN " key " -->" { print; while ((getline l < content) > 0) print l; skip=1; next }
    $0 == "<!-- EVOLVE:END " key " -->"   { skip=0; print; next }
    !skip { print }
  ' "$f" > "$TMP/section.out"
  mv "$TMP/section.out" "$f"
}

# get_section <file> <key>  → prints current body of that section
get_section() {
  f="$1"; key="$2"
  [ -f "$f" ] || return 0
  awk -v key="$key" '
    $0 == "<!-- EVOLVE:BEGIN " key " -->" { insec=1; next }
    $0 == "<!-- EVOLVE:END " key " -->"   { insec=0 }
    insec { print }
  ' "$f"
}

# section_changed <file> <key> <new-content-file> → 0 if the body would change
section_changed() {
  [ -f "$1" ] || return 1
  get_section "$1" "$2" > "$TMP/old-section"
  if cmp -s "$TMP/old-section" "$3"; then return 1; fi
  return 0
}

# ------------------------------------------------------------------ step 1
# Regenerate content AUTO sections. Only *material* changes (repo map, git
# log, push log) refresh the repo-state timestamp and trigger an auto-commit
# — otherwise every push would spawn an endless docs(evolve) treadmill.

gen_repo_map > "$TMP/repo-map"
gen_git_log  > "$TMP/git-log"

MATERIAL=0
if section_changed AGENTS.md  repo-map "$TMP/repo-map"; then MATERIAL=1; fi
if section_changed HANDOFF.md git-log  "$TMP/git-log";  then MATERIAL=1; fi

replace_section AGENTS.md  repo-map "$TMP/repo-map"
replace_section HANDOFF.md git-log  "$TMP/git-log"

if [ "$MODE" = "manual" ]; then
  gen_repo_state > "$TMP/state"
  replace_section HANDOFF.md repo-state "$TMP/state"
  echo "docs-evolve: AUTO sections regenerated"
  exit 0
fi

# ------------------------------------------------------------------ step 2
# Pre-push only: parse pushed refs → push-log entries + changed-file list.

ENTRIES="$TMP/entries";  : > "$ENTRIES"
CHANGED="$TMP/changed";  : > "$CHANGED"

printf '%s\n' "${EVOLVE_PUSH_REFS:-}" | sed '/^[[:space:]]*$/d' > "$TMP/refs"

while read -r local_ref local_sha remote_ref remote_sha; do
  [ -n "${local_sha:-}" ] || continue
  [ "$local_sha" = "$ZERO" ] && continue          # ref deletion
  branch="${local_ref#refs/heads/}"
  # Skip ranges made up entirely of our own docs(evolve) auto-commits —
  # otherwise pushing the last evolve commit spawns another one forever.
  if [ "${remote_sha:-$ZERO}" = "$ZERO" ]; then
    nonevolve=$(git log --format=%s "$local_sha" --not --remotes 2>/dev/null | grep -cv '^docs(evolve):' || true)
  else
    nonevolve=$(git log --format=%s "$remote_sha..$local_sha" 2>/dev/null | grep -cv '^docs(evolve):' || true)
  fi
  if [ "${nonevolve:-0}" = "0" ]; then
    echo "docs-evolve: \`$branch\` has only docs(evolve) commits in range — nothing to log"
    continue
  fi
  if [ "${remote_sha:-$ZERO}" = "$ZERO" ]; then
    range_desc="new branch"
    n=$(git rev-list --count "$local_sha" --not --remotes 2>/dev/null || echo "?")
    subjects=$(git log --oneline "$local_sha" --not --remotes 2>/dev/null | head -5 \
      | awk '{printf "%s%s", (NR>1 ? "; " : ""), $0}' || true)
    git log --name-only --pretty=format: "$local_sha" --not --remotes 2>/dev/null >> "$CHANGED" || true
  else
    range_desc="$(git rev-parse --short "$remote_sha")..$(git rev-parse --short "$local_sha")"
    n=$(git rev-list --count "$remote_sha..$local_sha" 2>/dev/null || echo "?")
    subjects=$(git log --oneline "$remote_sha..$local_sha" 2>/dev/null | head -5 \
      | awk '{printf "%s%s", (NR>1 ? "; " : ""), $0}' || true)
    git diff --name-only "$remote_sha" "$local_sha" >> "$CHANGED" 2>/dev/null || true
  fi
  [ -n "$subjects" ] || subjects="(no new commits)"
  echo "- $(ts) · push \`$branch\` ($range_desc) · $n commit(s): $subjects" >> "$ENTRIES"
done < "$TMP/refs"

# Prepend entries to the push log (newest first, capped at 50 lines).
if [ -s "$ENTRIES" ]; then
  MATERIAL=1
  get_section HANDOFF.md push-log | grep -v '^_(no pushes yet)_$' > "$TMP/old-log" || true
  cat "$ENTRIES" "$TMP/old-log" | head -50 > "$TMP/new-log"
  replace_section HANDOFF.md push-log "$TMP/new-log"
fi

# Refresh the repo-state timestamp only when something material changed.
if [ "$MATERIAL" = "1" ]; then
  gen_repo_state > "$TMP/state"
  replace_section HANDOFF.md repo-state "$TMP/state"
fi

# ------------------------------------------------------------------ step 3
# Staleness check: code changed without any doc update → warn (or block).

docs_touched=0
code_touched=0
if [ -s "$CHANGED" ]; then
  sort -u "$CHANGED" | sed '/^[[:space:]]*$/d' > "$TMP/changed-uniq"
  while read -r p; do
    [ -n "$p" ] || continue
    case "$p" in
      README.md|AGENTS.md|DESIGN.md|HANDOFF.md|CLAUDE.md|cursor.md) docs_touched=1 ;;
      skills/*|.cursor/*)                                            docs_touched=1 ;;
      .gitignore|.githooks/*|scripts/docs-evolve.sh|scripts/install-hooks.sh) : ;;
      *) code_touched=1 ;;
    esac
  done < "$TMP/changed-uniq"
fi

if [ "$code_touched" = 1 ] && [ "$docs_touched" = 0 ]; then
  echo "docs-evolve: WARNING code changed but no doc updates (HANDOFF.md/DESIGN.md/AGENTS.md untouched)." >&2
  echo "docs-evolve:    update HANDOFF.md before pushing — or bypass: SKIP_DOCS_EVOLVE=1 git push" >&2
  if [ "${DOCS_STRICT:-0}" = "1" ]; then
    echo "docs-evolve: DOCS_STRICT=1 — push blocked" >&2
    exit 1
  fi
fi

# ------------------------------------------------------------------ step 4
# Auto-commit doc changes so evolution rides along with this push.

DOC_PATHS=""
for p in README.md AGENTS.md DESIGN.md HANDOFF.md CLAUDE.md cursor.md skills .cursor; do
  [ -e "$p" ] && DOC_PATHS="$DOC_PATHS $p"
done

if [ -n "$DOC_PATHS" ]; then
  git add -- $DOC_PATHS 2>/dev/null || true
  if ! git diff --cached --quiet -- $DOC_PATHS; then
    git commit --no-verify -q -m "docs(evolve): auto-update before push" -- $DOC_PATHS
    echo "docs-evolve: committed auto-updated docs (docs(evolve): auto-update before push)"
  fi
fi

exit 0
