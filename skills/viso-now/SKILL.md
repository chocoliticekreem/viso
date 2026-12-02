---
name: viso-now
description: Build vision AI agents on the Viso Now platform (viso.ai / now.viso.ai) — prompt-to-app workflow, media limits, credit economics, webhook/MQTT integration, event-night playbook, and demo strategy. Use when working on anything Viso-related: choosing use cases, building the vision agent, preparing footage, writing prompts, or wiring integrations.
---

# Viso Now — platform + event-night playbook

Agent-agnostic knowledge pack. Any LLM/tool can load this file. Sources: viso.ai, docs.now.viso.ai (verified 2026-12-02).

## What the platform is

- **Viso Now** ([now.viso.ai](https://now.viso.ai)) — self-serve, free tier, chat-driven agentic builder ("your AI computer vision engineer"). Runs on the **VGI engine** (Visual General Intelligence): one pre-trained model, no per-use-case training.
- **Viso Suite** — enterprise sibling: 10,000+ cameras, full lifecycle, edge/on-prem, SOC 2 · ISO 27001 · GDPR.
- **Viso Gateway** — managed edge device (VisoOS) connecting local cameras to Viso Now, outbound-only port 443. Not needed tonight.

## Docs map (agent-friendly)

- Docs home: https://docs.now.viso.ai · Full docs as plain text: **https://docs.now.viso.ai/llms-full.txt** (fetch this when you need detail — it's the whole docs site in one file)
- Key pages: `/quickstart` · `/how-viso-now-works` · `/media-processing-model` · `/webhook-api` · `/mqtt-broker` · `/plans-and-credits`
- Product/pricing: https://viso.ai/viso-now · https://viso.ai/pricing · https://viso.ai/partner-program

## How building works (5 stages)

1. **Media in** — manual drag-drop upload; cloud-storage polling (S3, Azure Blob, GCS, Drive, SharePoint, OneDrive); camera connectors (IP-camera Docker container or Gateway, RTSP/USB). Tonight: manual upload.
2. **Agent analyzes** each file **independently** — summarizes, detects conditions, counts objects, OCR, assigns severity/tags, routes to a board column (or "Skipped").
3. **Board** — every file becomes an item (`ITM-0026`) on a Kanban/List board with comments, tags, PDF export. **This is your demo surface.**
4. **Refine** — chat edits (**Build** mode = apply immediately, **Plan** mode = review proposal first); visual feedback (draw on frame, "Fix issue"); approved **Lessons** persist in **Agent Studio**.
5. **Outputs** — auto Metrics dashboards (only go live after **20+ items**), scheduled Reports, output connectors.

## Media limits (verified)

| Input | Limit | Notes |
| --- | --- | --- |
| Images | ≤ 5 MB | `.png` / `.jpg` |
| Clips | ≤ 200 MB | `.mp4` / `.mov` / `.mkv` — **MP4 H.264 recommended**, 5–30s typical |

## Credit economics (free tier = 5 credits/day, ≤30/mo, no card)

- Costs: build agent ≈ **0.4** · refine ≈ **0.1** · analyze ≈ **0.2–1** (big videos 2–3+)
- Deduction order: daily → rollover → monthly → top-up. Failed AI calls auto-refund.
- **Tonight:** 5 credits ≈ 5–20 analyses. Every teammate claims the event referral (https://now.viso.ai/r/VISIONNIGHTS) for extra headroom. Prototype prompts on **images** (cheap) before burning video analyses.

## Integration surface (outbound only — no public inbound REST API/SDK found; treat as UNVERIFIED but likely)

- **Webhook / REST connector** — HTTP POST to any HTTPS endpoint. Auth: None, Basic, Bearer, OAuth2 client-credentials, API-key header. Payload templates with `{{item.*}}` / `{{ai.*}}` variables. Event `item_processed`, source `visonow`.
- **MQTT connector** — `mqtts://` broker, topic templates (e.g. `viso/{{item.severity}}/events`), QoS 0–2.
- Plus Slack / Teams / Email connectors.
- Demo amplifier: point the webhook at a tiny receiver (e.g. a one-file Express app or webhook.site) and show findings landing live outside Viso.

## Gotchas (design your use case around these)

- **No cross-item comparison or re-identification** — each file analyzed in isolation. No before/after, no person tracking. Describe expected states in rules instead.
- **Discrete clips, not live streams** — "live demo" = film a clip on your phone, upload, show the board fill up.
- **Dashboards demo-mode until 20+ items** — demo the **board + webhook**, not dashboards.
- Items can land in "Skipped" — make your routing rules explicit in the prompt.

## Event-night workflow (build window 19:00–20:00)

1. Sign in / claim credits: https://now.viso.ai/r/VISIONNIGHTS (every teammate, own laptop).
2. Upload a compressed clip (or 2–5 images first) → one-sentence use-case prompt → iterate.
3. Paste every working prompt into `DESIGN.md` — the prompts are tonight's source code.
4. Confirm a visible on/off state change (item lands in the right board column). That moment *is* the demo.
5. Optional sizzle: wire the webhook connector to a receiver and show live output.
6. Stop building 19:50. Rehearse.

## Footage prep (before 19:00 — venue Wi-Fi is a risk)

- [Pexels](https://www.pexels.com) free stock video — 2–3 candidate clips per idea.
- [freeconvert compressor](https://www.freeconvert.com/video-compressor) → MP4 H.264, ≤200 MB, 5–30s.
- Fallback: phone clip of the room — the room is the dataset (Christmas sweater detector).

## Demo strategy (room votes at 20:15)

- Legible + fun + real-world beats technically deep. The projector is the judge.
- 3-minute narrative: problem (30s) → agent working on footage (90s) → "it's just natural language" (30s) → real-world tie-in (30s).
- Keep one backup idea with footage ready in case the primary won't converge.

## Links

- App: https://now.viso.ai · Docs: https://docs.now.viso.ai · [Partner program](https://viso.ai/partner-program) · [Discord](https://discord.gg/yJw3BpgCG) · [Event](https://luma.com/4je68w8f)
