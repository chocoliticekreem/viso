# CIC layer

Small zero-dependency Node service that sits on top of Viso Now. Viso analyses each clip on its own, so it can only say "Bay 2 had no staff stop in this clip". The layer keeps per-patient state and alerts only when a patient is overdue against their NEWS2 observation interval.

Identity is the bay. A nurse tags a pseudonymous patient code (for example P-1002) to a bay. The camera never identifies anyone. Use codes, never names.

## Rules

| NEWS2 | Observation interval |
|---|---|
| 7 or more | 30 min |
| 5 to 6 | 60 min |
| 1 to 4 | 240 min |
| 0 | 720 min |

- Staff stop at the bay resets the clock and clears overdue, escalated and distress.
- Overdue (past the interval) posts one alert. Past 2x the interval posts one escalation. No repeats.
- Due soon (past 80% of the interval) shows on the dashboard, no alert.
- Distress posts one alert immediately and holds until the next staff stop.
- Bay reported empty, or the occupant description changing (word overlap below 0.3), sets "confirm occupant", posts one info message and pauses overdue alerts for that patient until a nurse confirms.
- A fresh patient never alerts until their interval has passed. `last_obs_minutes_ago` backdates the last observation when tagging.

## Run

Node 22 or later, no install step.

```sh
DEMO_SPEED=60 SLACK_WEBHOOK_URL=https://hooks.slack.com/services/... node layer/server.mjs
```

Open http://localhost:8787. Environment:

| Variable | Default | Purpose |
|---|---|---|
| PORT | 8787 | HTTP port |
| DEMO_SPEED | 1 | Multiplies elapsed time. 60 makes a 30-min interval pass in 30 s |
| SLACK_WEBHOOK_URL | unset | Slack incoming webhook. Alerts always go to the in-memory log too |
| WEBHOOK_TOKEN | unset | If set, `/api/viso` requires header `X-API-Key` with this value |

State is written to `layer/data/state.json` on change and loaded on start (git-ignored). The demo clock resumes from the saved time on restart.

## Connect Viso

```sh
cloudflared tunnel --url http://localhost:8787
```

Paste the printed `https://...trycloudflare.com` URL plus `/api/viso` into Viso's Webhook connector. If you set `WEBHOOK_TOKEN`, add the header `X-API-Key` there too.

Viso should return one object per bay. Either of these bodies works:

```json
{"bays":[{"bay":2,"occupied":true,"staff_stop":false,"distress":false,"occupant":"grey hoodie, blue jeans"}],"processed_at":"2026-12-02T20:15:00Z","item_url":"https://..."}
```

or Viso's default payload `{source, event, item, aiResult}`, where a `bays` array is searched for inside `item` and `aiResult` (including when `aiResult` is a JSON string). Anything else is stored as a raw camera event and answered with 200.

## API

| Method and path | Purpose |
|---|---|
| POST /api/viso | Viso webhook |
| POST /api/simulate | Same body as `{bays:[...]}`, spends no Viso credits |
| POST /api/patients | Tag `{id, bay, news2, last_obs_minutes_ago?}` |
| PATCH /api/patients/:id | Change `{news2?, bay?}` |
| DELETE /api/patients/:id | Remove |
| POST /api/patients/:id/confirm | Clear confirm occupant |
| POST /api/reset | Reseed Bay 1 P-1001 NEWS2 2, Bay 2 P-1002 NEWS2 7, Bay 3 P-1003 NEWS2 5 |
| GET /api/state | Patients with computed status, alert log, recent events |
| GET / | Dashboard |

## curl examples

```sh
curl -s -X POST localhost:8787/api/reset

# tag a new patient to bay 4, last obs 50 min ago
curl -s -X POST localhost:8787/api/patients -H 'content-type: application/json' \
  -d '{"id":"P-1004","bay":4,"news2":5,"last_obs_minutes_ago":50}'

# Bay 2 clip, nobody stopped by
curl -s -X POST localhost:8787/api/simulate -H 'content-type: application/json' \
  -d '{"bays":[{"bay":2,"occupied":true,"staff_stop":false,"distress":false}]}'

# nurse visits Bay 2
curl -s -X POST localhost:8787/api/simulate -H 'content-type: application/json' \
  -d '{"bays":[{"bay":2,"occupied":true,"staff_stop":true}]}'

# distress at Bay 3
curl -s -X POST localhost:8787/api/simulate -H 'content-type: application/json' \
  -d '{"bays":[{"bay":3,"occupied":true,"distress":true}]}'

curl -s localhost:8787/api/state
```

## Tests

```sh
node --test "layer/test/*.test.mjs"
```

Node 25 does not accept a bare directory argument to `--test`, so use the glob.
