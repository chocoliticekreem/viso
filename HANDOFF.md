# HANDOFF.md — live state

The file any agent or human reads **before starting** and updates **before stopping**. Keep it current; the pre-push hook nags if you don't. Machine-owned blocks are inside `EVOLVE:` markers.

## Status

- **Phase:** pre-event setup ✅ — repo + agent-docs system initialized 2026-12-02.
- **Build direction: CIC — Central Imaging Control, rebuilt on Viso** (see `IDEA.md`): A&E corridor-care patient observation. The pub-themed ideas below are **backups / demo-fallbacks** if CIC won't converge on the night.
- **Blockers:** none.
- **Env vars needed:** _none yet — add names only, never values._

## Next actions

1. Pick the use case from §Ideas (decide by **18:45**, before building starts at 19:00).
2. Claim free credits: https://now.viso.ai/r/VISIONNIGHTS (**every teammate, own laptop** — free tier is only ~5 credits/day, we need the headroom).
3. Download + compress 2–3 candidate footage clips **before** 19:00 — Pexels → freeconvert → **MP4 H.264, ≤200 MB, 5–30s** (platform limits). Venue Wi-Fi is a risk.
4. Build on Viso Now (19:00–20:00). Prototype prompts on cheap **images** first, then burn video analyses. Paste every working prompt into `DESIGN.md`.
5. Rehearse the 3-minute demo at 19:50. Showcase 20:00. Vote 20:15. 🏆
6. After the event: fill `DESIGN.md` build section; move winner info from Ideas.

## Platform facts that change tonight's plan (verified 2026-12-02)

- **Credits are the bottleneck:** build ≈0.4, refine ≈0.1, analyze ≈0.2–1 per file (big videos 2–3+). Free tier 5/day. Budget analyses; iterate on images first.
- **Demo the board, not dashboards** — Metrics dashboards stay demo-mode until 20+ items; the Kanban board (one `ITM-xxxx` item per file) is the visible output.
- **No cross-item comparison / re-ID** — each file analyzed in isolation. Per-frame use cases only (sweater detector ✅, person tracking ❌).
- **Clips, not live streams** — "live" = film on phone → upload → board fills up.
- **Webhook connector = our escape hatch** — POST `item_processed` JSON to any HTTPS endpoint (auth incl. Bearer/OAuth2). Pipe to webhook.site or a tiny receiver for extra demo sizzle.
- Full detail: `skills/viso-now/SKILL.md` · docs: https://docs.now.viso.ai/llms-full.txt

## Event brief (scraped 2026-12-02)

- **Event:** *Build Your API to the Physical World: Vision AI Agent Night + Win a Prize* — hosted by **Viso Now**, year-end builder night. Registration was approval-gated; we are in (pizza form submitted ✅).
- **Venue:** The George & Vulture, 63 Pitfield St, London N1 6BU.
- **Schedule:** 18:00 doors/food → 18:30 intro + platform demo → **19:00 build** → 20:00 showcase → 20:15 vote + prize → 20:30 close.
- **Pitch:** "What if every camera around you had an API?" Build a working visual AI agent with **natural language only — no code, no datasets, no model training**. Free Viso Now credits for attendees. Prize for best use case, **voted by the room**. Ugly Christmas sweaters encouraged.
- **Bring:** laptop, a use case in mind, any footage/photos/videos to work with.
- **Links:** [Luma event](https://luma.com/4je68w8f) · [Linktree](https://linktr.ee/d.roman1) · [Extra credits](https://now.viso.ai/r/VISIONNIGHTS) · [Discord](https://discord.gg/yJw3BpgCG) · [Partner program](https://viso.ai/partner-program) · [Pexels footage](https://www.pexels.com) · [Compressor](https://www.freeconvert.com/video-compressor) · Socials: "Vision AI Agent Night" on Instagram / X / LinkedIn.

## Ideas (shortlist for the room vote)

Vote-appeal heuristics: visible on a pub projector, instantly "got", a bit fun, clearly useful in the real world. Venue is a pub — lean in.

| Idea | Why it could win | Footage source |
| --- | --- | --- |
| 🎄 Christmas sweater detector | On-theme (sweaters encouraged), hilarious live demo, room is the dataset | live camera / phone clip |
| 🍺 Bar queue pressure monitor | It's a pub; "which end of the bar is shortest" is instantly legible | Pexels bar/pub crowd |
| 🚪 Door & crowd flow counter | Venue ops story, easy to explain | Pexels entrance/crowd |
| 🍕 Empty-glass / table-service alert | "AI that tells staff your pint is empty" — room will love it | phone clip at venue |
| 🦺 PPE / kitchen-safety check | Viso's flagship template category, credible enterprise story | Pexels kitchen/industrial |

Selection rule: pick the idea with (a) footage already in hand, (b) one-sentence pitch, (c) visible on/off states a video shows clearly.

## Open threads

- _None yet. Half-finished work: describe it here with a pointer (file/branch/dashboard link) so the next agent can continue without you._

## Session log

Append a dated line when you finish a work session (newest first). Humans and agents both write here.

- **2026-12-02 ~18:50 UTC — repo born.** Scraped event + Linktree intel, initialized the agent-docs system (README, AGENTS, DESIGN, HANDOFF, CLAUDE, cursor, skills) and the self-evolving pre-push hook. Next: pick use case, claim credits, prep footage. — cursor-agent
- **2026-12-02 ~18:55 UTC — platform research merged.** Subagent digested docs.now.viso.ai (via llms-full.txt): media limits, credit costs, board-not-dashboards demo reality, no-reID constraint, webhook/MQTT connectors. Folded into `skills/viso-now/SKILL.md` + HANDOFF "Platform facts". — cursor-agent

## Push log

Auto-prepended by the pre-push hook (newest first, capped at 50).

<!-- EVOLVE:BEGIN push-log -->
- 2026-12-02 18:48 UTC · push `main` (2b430ca..b1bd691) · 2 commit(s): b1bd691 fix: exclude docs(evolve) commits from git-log section (kills treadmill); ffc4844 docs(evolve): auto-update before push
- 2026-12-02 18:47 UTC · push `main` (308f887..23a3dd2) · 1 commit(s): 23a3dd2 docs: CIC chosen as build direction (IDEA.md); fix evolve-commit treadmill in docs-evolve.sh
- 2026-12-02 18:47 UTC · push `main` (bf4b639..a20a3ec) · 4 commit(s): a20a3ec docs: merge Viso Now platform research (docs.now.viso.ai) into SKILL.md, AGENTS.md, HANDOFF.md; dabe90b docs(evolve): refresh auto sections after hook tests; 3bf2417 docs(evolve): auto-update before push; 3f6adda feat: agent-agnostic docs system (AGENTS/DESIGN/HANDOFF/README/CLAUDE/cursor) + self-evolving pre-push hook
- 2026-12-02 18:45 UTC · push `main` (new branch) · 1 commit(s): 132daed feat: agent-agnostic docs system (AGENTS/DESIGN/HANDOFF/README/CLAUDE/cursor) + self-evolving pre-push hook
<!-- EVOLVE:END push-log -->

## Repo state

<!-- EVOLVE:BEGIN repo-state -->
- Last evolved: 2026-12-02 18:48 UTC · branch `main` · commit `b1bd691` · mode `pre-push`
- Working tree: 1 uncommitted path(s) at evolve time
<!-- EVOLVE:END repo-state -->

## Recent commits

<!-- EVOLVE:BEGIN git-log -->
- `b1bd691 fix: exclude docs(evolve) commits from git-log section (kills treadmill)`
- `23a3dd2 docs: CIC chosen as build direction (IDEA.md); fix evolve-commit treadmill in docs-evolve.sh`
- `a20a3ec docs: merge Viso Now platform research (docs.now.viso.ai) into SKILL.md, AGENTS.md, HANDOFF.md`
- `3f6adda feat: agent-agnostic docs system (AGENTS/DESIGN/HANDOFF/README/CLAUDE/cursor) + self-evolving pre-push hook`
- `bf4b639 Add Viso moats section to idea doc`
- `fe2513d Add CIC rebuild-on-Viso idea doc`
<!-- EVOLVE:END git-log -->
