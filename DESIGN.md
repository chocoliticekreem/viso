# DESIGN.md — decisions and design intent

Two parts: **principles** (stable) and the **decision log** (append-only, dated, newest first). Any agent may add a decision; never edit or delete an existing one — supersede it with a new entry that references the old ID.

## Principles

1. **Demo-first.** Every choice tonight optimizes for a working, legible 3-minute live demo at 20:00. The room votes; the room rewards visible, understandable magic — not architecture.
2. **Docs are the interface.** Teammates use different tools (Cursor, Claude, Codex, base44, …). Markdown in this repo is the only shared memory, so truth lives here, not in chat.
3. **One source of truth, thin adapters.** `AGENTS.md` holds the contract; tool-specific files only point to it. Duplicated truth drifts.
4. **No lock-in of the docs system.** The self-evolution machinery is POSIX bash + git only. No node_modules, no package manager required to keep docs alive.
5. **No secrets in git.** Ever. Names of required env vars go in `HANDOFF.md`; values go in `.env` (gitignored) or the Viso dashboard.

## Decision log

| ID | Date (UTC) | Decision | Rationale | Status |
| --- | --- | --- | --- | --- |
| D1 | 2026-12-02 | Docs system is tool-agnostic markdown (`AGENTS.md` as source of truth) with thin adapters (`CLAUDE.md`, `cursor.md`, `.cursor/rules/viso.mdc`) | Mixed-tool team tonight; `AGENTS.md` is the emerging cross-tool standard (Cursor, Codex, etc. read it natively) | active |
| D2 | 2026-12-02 | Docs self-evolve via `.githooks/pre-push` + `scripts/docs-evolve.sh` (bash+git only) regenerating `EVOLVE:` auto-sections, appending a push log, auto-committing doc changes | User requirement: docs must self-evolve before every push to GitHub; bash-only keeps it portable across every teammate's machine | active |
| D3 | 2026-12-02 | Staleness check (code changed without `HANDOFF.md` update) **warns** by default; `DOCS_STRICT=1` makes it block the push | Hackathon velocity — friction loses demos | active |
| D4 | 2026-12-02 | Auto-sections are machine-owned via `<!-- EVOLVE:BEGIN/END key -->` markers; agents never edit inside them | Prevents edit wars between agents and the evolve script | active |
| D5 | 2026-12-02 | Build direction: **CIC rebuilt on Viso** (`IDEA.md`) — A&E corridor-care observation from plain-language prompts; fresh build, no code from the old HealthHack repo | The vision pipeline is now the easy part; Viso's edge/on-prem/compliance moats clear hospital IG objections. Backup ideas stay in `HANDOFF.md` §Ideas | active |
| D6 | 2026-12-02 | Evolve auto-commit rides the *next* push; pushes containing only `docs(evolve):` commits spawn nothing new | A commit can't describe itself — lag-by-one is the correct fix for the evolve-commit treadmill | active |

## Tonight's build — product design (fill in during the night)

- **Use case chosen:** _TBD — shortlist and selection criteria live in `HANDOFF.md` §Ideas. Move the winner here once decided._
- **Why it wins the room vote:** _TBD_
- **Input footage:** _TBD (source, format, compressed?)_
- **Demo narrative (3 min):** problem (30s) → live agent on footage (90s) → "it's just natural language" (30s) → tie to real world (30s)
- **Prompt(s) used on Viso Now:** _paste exact prompts — they are our source code tonight_
- **Integrations/outputs:** _TBD (alerts, webhooks, dashboard, …)_
