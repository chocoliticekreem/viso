# CLAUDE.md

Read [`AGENTS.md`](AGENTS.md) first — it is the **source of truth** for every agent in this repo (mission, ground rules, commands, docs contract). Then read [`HANDOFF.md`](HANDOFF.md) for live state before doing anything.

Claude-specific notes:

- Honor the docs contract in `AGENTS.md` §6: never edit inside `EVOLVE:` marker blocks, update `HANDOFF.md` before you finish, log decisions in `DESIGN.md`.
- `skills/viso-now/SKILL.md` is an Agent Skills pack — load it for any Viso platform work.
- The pre-push hook auto-edits these docs; expect `docs(evolve):` commits and don't fight them.
