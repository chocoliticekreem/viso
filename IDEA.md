# CIC: Central Imaging Control, rebuilt on Viso

**Viso AI Hackathon, 2 Dec 2026**

## The problem

A&E departments are full. Patients wait on trolleys in corridors for hours. "Corridor care" is now the biggest safety and operations issue in NHS emergency departments. Twelve-hour waits make the news, and the regulator flags patients who go unobserved.

When a patient deteriorates in a corridor, the question is always the same: when did a member of staff last see them? Nobody can answer it, because nobody can watch every bay. The cameras are already there. No one is looking at them.

## Where this came from

We first built CIC at Imperial HealthHack in early 2026 ([original repo](https://github.com/chocoliticekreem/Central-Imaging-Control---Hospital-Traffic-Solution---Imperial-HealthHack)). It was a custom computer-vision stack:

- YOLOv8 to detect people
- ResNet18 to re-identify them across frames
- hand-tuned perspective calibration to map them onto a floor plan
- a uniform classifier to tell staff from patients
- a mock patient-record database (EPR) for NEWS2 scores

It worked as a demo. It was never going to be a product. Each camera needed calibration. Each use case meant more models. Linking identities to patient records raises GDPR special-category data problems before anyone signs anything. That is the $300k-per-use-case trap Viso talks about. We didn't have a way out of it before.

## Why now

Viso turns a camera into metrics and alerts from a plain-language prompt. The hard part of CIC, the vision pipeline, is now the easy part. That's what makes this an insane idea now when it wasn't before: the only thing left to build is the part hospitals actually pay for.

**We are building it fresh.** No code is carried over from the HealthHack repo. We keep the insight and drop the stack.

## Why Viso is the perfect platform for this

Hospitals are the hardest buyer for computer vision. Viso's moats are what clear each of their objections.

| Viso moat | Hospital objection it clears |
|---|---|
| **Edge / on-device processing.** Inference runs locally, and video doesn't have to be sent to the cloud, stored or transmitted. | "Patient video can't leave the building." Information governance (IG) and the data protection officer (DPO) sign off far faster when no video leaves the site. |
| **On-prem, edge or cloud deployment.** | Trust IT can run it inside the hospital network. No cloud-hosting fight. |
| **Compliance: SOC 2, ISO 27001, GDPR, CCPA.** | Hospital procurement requires these certifications. A hackathon team can't show them. Viso already has them. |
| **Prompt-built apps. No training, no labelling.** Median time to first app is under 3 minutes. | "We tried a computer-vision pilot and it cost £300k." Each new ward or use case is a prompt, not a new project. |
| **Works on existing CCTV.** | No capital spend and no hardware approval cycle. |
| **Native alert outputs (Slack, Teams, email, API).** | NHS staff already use Teams. Alerts land where nurses already are, with no new app to roll out. |
| **One engine for every use case.** | Corridor care is the wedge. Waiting rooms, ambulance handover and ward corridors follow at near-zero cost. That's the land-and-expand story. |
| **Enterprise scale and track record.** Swiss company, founded 2018. Customers include IKEA, DHL, DPD, Orange and PwC. Intel partner. | "Will this vendor exist in 3 years?" Yes. Our app sits on enterprise infrastructure, not on a startup's own model stack. |
| **Momentum.** 1,000+ users and 3,500+ apps since Viso Now launched. | The builder ecosystem is real. Affiliate distribution (30% of first-year revenue) gives us a business, not just a demo. |

**Why it's perfect:** healthcare stalled computer vision on three things: privacy, cost per use case and procurement risk. Edge processing handles privacy. Prompt-built apps handle cost. Viso's certifications and enterprise backing handle procurement. Viso already provides the infrastructure, so our job is the clinical insight and the workflow.

Sources: [Viso Suite features](https://viso.ai/features), [Viso security](https://viso.ai/security), [Viso company](https://viso.ai/company), [Intel partner brief](https://intel.com/content/www/us/en/internet-of-things/ai-in-production/partners/documents/viso-ai-viso-suite-solution.html), [Viso Now adoption (PR Newswire)](https://www.prnewswire.co.uk/news-releases/rapid-market-adoption-of-viso-now-signals-a-fundamental-shift-in-how-computer-vision-applications-are-built-302860976.html), [Viso healthcare](https://viso.ai/solutions/healthcare)

## The product

**From "where is patient X" to "which bay has gone unwatched."**

From one corridor camera, Viso measures:

| Metric | What it tells you |
|---|---|
| Patients in corridor | Live corridor-care count for the bed-flow team |
| Wait time per bay | How long each trolley has been there |
| Minutes since staff presence, per bay | The safety metric. Nobody tracks this today. |

When a threshold is crossed, the alert goes to the nurse in charge on Teams or Slack:

> Bay 3: no staff presence for 30 min. Patient waiting 4h 10m.

**Second alert: a patient in distress.** Viso reads context rather than matching fixed labels. At the event they described an unmanned gym chain using it to tell a collapse from someone messing about. The same capability catches a corridor patient who is slumped, has fallen from a trolley or is visibly distressed, and that is the alert that saves a life.

**How Viso Now actually runs it.** Viso analyses each image or clip on its own, with no tracking across uploads. So the camera connector produces a **time-lapse**: one frame every 10 s, compiled every 15 min. Each item answers one question: "in this 15-minute window, which bays had a patient and no staff visit?" The board uses three columns, **Alert / Needs review / OK**, so a human confirms anything the AI isn't sure about. That matches the pattern Viso demoed with their checkout-queue agent.

**Anonymous by design.** We count people and measure time per bay. Nobody is identified, faces are not stored, and nothing touches patient records. Viso itself does no facial recognition and blurs faces for clients for GDPR reasons, so the privacy story is the platform's stance, not just ours. This removes the first objection any trust will raise.

## The business case

- **Buyer:** NHS trusts (ED operations, patient safety). Start with private hospitals and urgent treatment centres, where sales cycles are short. Reach the NHS through innovation programmes.
- **Value:** fewer missed deteriorations, regulator evidence of observation frequency, and live corridor data for escalation calls.
- **Cost:** it runs on the CCTV they already own. No new hardware and no AI team.
- **Expansion:** the same engine covers waiting-room crowding, ambulance handover bays and ward corridors. Each new use case is a prompt, not a project.
- **Distribution: Viso's "Build and Pitch" affiliate path.** We build one ready-made corridor-care app and sell it to every hospital. We keep the full app fee and also earn 30% of the customer's Viso subscription and credits for 12 months (90-day cookie tracking). For large deals, Viso will help close and we still keep the 30%.
- **Illustrative maths** (using Viso's own example per-site price of $50 a month): 1 private hospital group with 20 sites gives $12k a year in subscription and $3.6k a year to us, plus the app fee. One NHS trust at 5 EDs on a business plan adds similar recurring revenue per trust. These numbers are a sketch, not a quote.

## Demo plan

1. Corridor footage goes into Viso through a OneDrive or Google Drive watched folder (Viso polls it every 15 s to 5 min), so nothing is uploaded by hand on stage.
2. A prompt defines the bays and the staff-presence and wait-time metrics.
3. A live dashboard shows patients in corridor, wait per bay and time since staff visit.
4. A bay crosses its threshold and an alert fires to Slack or Teams.
5. Close on: "This took 48 hours of custom computer vision last time. On Viso it took 20 minutes."

## Footage and credit constraints

- **Viso's own demo used AI-generated footage** because they can't show real client video. We do the same: generate short corridor-care clips (trolleys in bays, staff walking past, one bay ignored, one patient slumping) and add a few Pexels stock clips for the expansion use cases.
- **The free tier gives 5 credits a day, about 1–3 video analyses.** Test with stills first, keep clips short (10–30 s) and use time-lapse for the long scenarios. Don't burn credits on retries.
- **The venue Wi-Fi is unreliable.** Pre-load the watched folder and keep a recorded fallback of the dashboard and alert.

## What the original CIC actually did (code audit, 2 Dec)

We read the whole HealthHack repo (~5.3k lines) before deciding what to keep.

| Piece | What the code really does | Verdict |
|---|---|---|
| Re-ID (`app_system4.py`) | YOLOv8 tracking plus ResNet18 embeddings of the body split into top and bottom halves, weighted 30% torso and 70% legs. Unmatched people get a new ID. | **Drop.** It is appearance-based, so it breaks when clothing changes (see below) |
| Patient link | EPR record = `(global_id - 1) % len(epr_database)`. That's round-robin: whoever appears first is "patient 1". The nurse-tagging flow (`state_manager.tag_patient`) was written but never wired into the running app. | **Drop.** The demo linked people to records by arrival order, not by identity |
| NEWS2 → check-up interval (`get_checkup_info`) | 7+ → 30 min, 5–6 → 60, 1–4 → 240, 0 → 720 | **Keep.** These thresholds carry straight over |
| "Minutes until next check" | `freq - (id * 17 % freq)`. A placeholder that never looked at real staff visits | **Rebuild.** Viso supplies the real signal: did staff stop at the bay |
| Staff vs patient (`classifier.py`) | HSV colour mask: a green or blue torso counts as staff | **Replace** with Viso's context reasoning (uniform plus behaviour) |
| Interaction rule (`config.py`) | Within 100 px for at least 3 s counts as a visit. Configured, never implemented | **Keep the idea.** It is the "staff stop at the bay" rule we gave Viso |
| Mock EPR (`patients.json`) | Six patients named after the team | Make a fresh fictional set |

The lesson: CIC's hard engineering was spent on *who is this person*, and that part was faked. The part that matters clinically, *did anyone check on them*, was never built. The rebuild flips that around.

## Identity: tag the bay, not the person

We never identify people on camera. **The bay is the key.** EDs already assign corridor patients to a space ("C3") on the ED tracking board or EPR. Viso reports per-bay events. A small backend joins bay → patient → NEWS2 → required observation interval.

**NEWS2-driven thresholds (from CIC and RCP NEWS2):**

| NEWS2 | Min. observation frequency | Alert if no staff stop at the bay for |
|---|---|---|
| 7+ | Continuous monitoring | 10–15 min |
| 5–6, or 3 in one parameter | Hourly | 30 min |
| 1–4 | 4–6-hourly | 60 min (corridor floor) |
| 0 | 12-hourly | 60 min (corridor floor) |

The camera **does not compute NEWS2**. It can't measure breathing rate, oxygen saturation or blood pressure. It adds a *visual deterioration flag* (slumped, fallen, unresponsive) that means "do an early set of obs now".

**Demo tonight:** red, amber and green cards on each bay, visible in frame, stand in for the EPR lookup, so Viso alone can apply NEWS2 tiers. **Production:** look up the ED tracking system (Symphony, FirstNet, Nervecentre) by bay.

## Architecture: Viso is the eyes, CIC is the clinical memory

A clip-only rule ("no staff stop in this 15-minute clip → alert") spams. It fires for every fresh arrival and every green patient who only needs obs every 4–12 h. Viso can't fix that on its own, because it analyses each clip independently with no memory. So CIC is a **layer on top of Viso**, and that layer is the product we sell.

```
camera → Viso agent (per clip, per bay facts) → webhook → CIC layer (per-patient state) → Slack / dashboard
```

- **Viso agent** records per bay: occupied, staff stop, distress, NEWS2 card colour, and a 3–6 word occupant description (clothing and position only). It routes only *distress* to "Check now", because that needs no history.
- **CIC layer** holds the tag (patient → bay, set by the nurse at intake), NEWS2 and arrival time. Each patient's clock starts at arrival or last obs. It alerts once when *time since a staff stop > NEWS2 interval* (7+ → 30 min, 5–6 → 60, 1–4 → 240, 0 → 720), escalates once at 2×, and resets on a staff stop.
- **Continuity without biometrics:** if a bay empties or the occupant description changes sharply, the patient is marked "confirm occupant" for the nurse. The system never guesses.
- **Demo:** the layer runs on the laptop behind a `cloudflared` tunnel, and the Viso webhook posts to it. `DEMO_SPEED` compresses the 30-minute interval to seconds on stage. `/api/simulate` replays bay events without spending Viso credits.

## Edge cases: outfit changes, look-alikes, visitors

| Scenario | Old CIC (appearance re-ID) | Rebuild (bay-anchored) |
|---|---|---|
| Patient changes into a gown, takes off a coat, gets a blanket | Signature changes, so a new ID is created and linked to the **wrong** EPR record | Nothing to re-identify. Whoever is in Bay 3 is Bay 3's patient |
| Several patients in identical gowns | Signatures collide and IDs swap | No effect |
| Patient moved to another bay or a cubicle | Track lost | Nurse updates the tracking board, which already happens. The join follows the board |
| Bay empty (toilet, X-ray) | "Patient lost" | Unoccupied bay, so no visit is required. Long absences can route to Viso's elopement-style rule |
| Staff out of uniform (consultant in a suit, porter, agency staff) | Classified as a patient (no green or blue) | Viso judges by behaviour as well as colour: standing at the bedside, holding an obs machine, touching the trolley. If unclear → Needs Review |
| Visitor or relative standing at the bay | Not handled | Doesn't count as a staff visit unless in uniform or doing care. If unclear → Needs Review |
| Blanket over the head, patient hidden by staff | Detection fails | "Cannot assess" → Needs Review, never silently OK |
| Camera view blocked | Silent failure | The clip lands in Needs Review, and a run of these raises a camera-health flag |

## Privacy and governance

Hospital video is special-category data: being seen on a trolley in A&E reveals health information. The design has to start from that.

- **Data minimisation by design.** No facial recognition, no re-ID, no identity in the vision layer. Output is per-bay events (occupied, visited, distress), not a record of people. Viso already blurs faces and doesn't do facial recognition.
- **Discrete clips, not continuous streaming.** Viso analyses scheduled snapshots or clips. Keep media retention short and keep board images behind role-based access.
- **Lawful basis (UK GDPR).** Art 6(1)(e) public task, plus Art 9(2)(h) provision of health care. A **DPIA is mandatory** (systematic monitoring, new technology). Follow ICO video-surveillance guidance and the Surveillance Camera Code. Signage in the ED.
- **Where processing happens.** Viso Now cloud is fine for a hackathon on staged footage. For a trust, the route is **Viso Enterprise edge/on-prem**, so video never leaves the hospital network. Supplier also needs DSPT, DCB0129 (us) and DCB0160 (the trust's clinical safety case).
- **Staff-monitoring concern (the real political risk).** "Minutes since a staff visit" can read as surveillance of nurses. Mitigations: no staff identity is ever recorded, metrics are bay-level and ward-level only, and the output is framed as **evidence for safe staffing** (corridor demand vs nurses available). Nurses can use it to argue for more staff rather than being blamed. Involve unions and nursing leads in any pilot.
- **Not a diagnostic device.** Pitch it as observation-compliance and escalation, which keeps the first pilot clear of medical-device regulation.
- **Housekeeping.** The old public repo's mock EPR uses teammates' real names. The rebuild uses fictional patients only.

## Open questions

- Can Viso tell staff from patients by uniform or colour? If not, fall back to presence zones: anyone entering the bay zone counts as a check.
- Bay zones: per-camera polygon setup in Viso, or inferred?
- Which alert channel to demo (Slack or Teams)?
