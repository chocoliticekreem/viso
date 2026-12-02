#!/usr/bin/env bash
# Stage demo: replays camera events into the CIC layer. Run with the server at DEMO_SPEED=60.
set -euo pipefail
BASE="${BASE:-http://localhost:8787}"

sim() {
  curl -s -X POST "$BASE/api/simulate" -H 'content-type: application/json' -d "$1" >/dev/null
}

echo "Reset: Bay 1 green, Bay 2 red (NEWS2 7), Bay 3 amber"
curl -s -X POST "$BASE/api/reset" >/dev/null

echo "Clip 1: nurse stops at Bay 1 and Bay 3, walks past Bay 2"
sim '{"bays":[
  {"bay":1,"occupied":true,"staff_stop":true,"distress":false,"card":"green","occupant":"brown jacket, seated"},
  {"bay":2,"occupied":true,"staff_stop":false,"distress":false,"card":"red","occupant":"dark jumper, seated"},
  {"bay":3,"occupied":true,"staff_stop":true,"distress":false,"card":"amber","occupant":"green hoodie, seated"}]}'

echo "Waiting 32 s (about 32 min at demo speed) - Bay 2 goes overdue"
sleep 32

echo "Clip 2: still no stop at Bay 2, Bay 3 slumps"
sim '{"bays":[
  {"bay":1,"occupied":true,"staff_stop":false,"distress":false,"card":"green","occupant":"brown jacket, seated"},
  {"bay":2,"occupied":true,"staff_stop":false,"distress":false,"card":"red","occupant":"dark jumper, seated"},
  {"bay":3,"occupied":true,"staff_stop":false,"distress":true,"card":"amber","occupant":"green hoodie, slumped"}]}'

echo "Done - check the dashboard and #new-channel"
