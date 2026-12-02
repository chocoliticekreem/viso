# viso

Team repo for the **Vision AI Agent Night** — *"Build Your API to the Physical World"*, hosted by [Viso Now](https://viso.ai) in London. This repo is the team's shared memory: agent docs, decisions, prompts, integration code, and demo assets for whatever we build on the night.

## Quickstart

**Humans:** `sh scripts/install-hooks.sh` after cloning, then read `HANDOFF.md`.

**Agents (any LLM, any tool):** read [`AGENTS.md`](AGENTS.md) first — it is the single source of truth. Then [`HANDOFF.md`](HANDOFF.md) for live state. That works whether you are Cursor, Claude Code, Codex, Windsurf, base44, or a chat window with this repo pasted in.

## The docs system

| File | Purpose | Read when |
| --- | --- | --- |
| `AGENTS.md` | Source of truth: mission, rules, commands, docs contract | always, first |
| `HANDOFF.md` | Live state: status, next actions, session log | starting any session |
| `DESIGN.md` | Decision log + design principles | before changing direction |
| `README.md` | Human entry point (this file) | onboarding humans |
| `CLAUDE.md` / `cursor.md` | Thin adapters pointing back to `AGENTS.md` | tool auto-load |
| `skills/` | Agent-agnostic `SKILL.md` knowledge packs | domain deep-dives |
| `.githooks/` + `scripts/docs-evolve.sh` | Docs self-evolution before every `git push` | never (automatic) |

Sections wrapped in `<!-- EVOLVE:BEGIN ... -->` / `<!-- EVOLVE:END ... -->` are **machine-owned**. The pre-push hook regenerates them and auto-commits the result — see `AGENTS.md` §6.

## Event

- **What:** Build a working vision AI agent with natural language — no code, no datasets, no model training. Best use case (voted by the room) wins a prize.
- **When:** Wednesday 2 Dec 2026, 18:00–20:30 GMT · Doors 18:00 · Demo 18:30 · **Build 19:00–20:00** · Showcase 20:00 · Vote 20:15
- **Where:** The George & Vulture, 63 Pitfield St, London N1 6BU
- **Links:** [Event page](https://luma.com/4je68w8f) · [Free credits](https://now.viso.ai/r/VISIONNIGHTS) · [Discord](https://discord.gg/yJw3BpgCG) · [Partner program](https://viso.ai/partner-program) · [Footage](https://www.pexels.com) · [Compressor](https://www.freeconvert.com/video-compressor)

Full event brief and tonight's run-of-show live in [`HANDOFF.md`](HANDOFF.md).

## What we built: CIC corridor care

Viso is the eyes, CIC is the clinical memory. See `IDEA.md` for the why, `PITCH.md` for the 3-minute script.

### Run the demo

1. Start the layer (keep the terminal open):

   ```
   SLACK_WEBHOOK_URL=<corridor-care incoming webhook> DEMO_SPEED=60 PORT=8787 ALERT_SOUND=/System/Library/Sounds/Glass.aiff node layer/server.mjs
   ```

   The webhook URL lives in the Slack app "Corridor Care" (api.slack.com/apps → Incoming Webhooks). It is never committed.

2. Expose it to Viso:

   ```
   cloudflared tunnel --url http://localhost:8787
   ```

   Quick-tunnel URLs change on every restart. If it changes, update Viso → Connectors → Webhook with `<new url>/api/viso`.

3. Open `http://localhost:8787` (CIC dashboard), the Viso board for "Corridor Care Monitor", and Slack `#new-channel`.

4. On stage:
   - Drop `footage/clips/cic_waiting_bays.mp4` into the Viso board's New column. Viso posts per-bay facts to the layer.
   - Click "Reset demo" on the dashboard, then run `bash layer/demo.sh`. About 35 s later Bay 2 (NEWS2 7) is overdue and Bay 3 shows possible distress, and both alerts land in Slack.

### Checks

```
node --test "layer/test/*.test.mjs"
```

### Known limits

- Viso analyses each clip on its own; all cross-clip timing lives in the layer.
- The webhook has no auth for the demo (fictional data only). Set `WEBHOOK_TOKEN` and an API Key header in Viso before any real use.
- State is a JSON file on the laptop. A pilot needs a real store and the ED tracking-board integration described in `IDEA.md`.
