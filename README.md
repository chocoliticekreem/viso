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
