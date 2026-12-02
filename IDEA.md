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

**Anonymous by design.** We count people and measure time per bay. Nobody is identified, faces are not stored, and nothing touches patient records. This removes the first objection any trust will raise.

## The business case

- **Buyer:** NHS trusts (ED operations, patient safety). Start with private hospitals and urgent treatment centres, where sales cycles are short. Reach the NHS through innovation programmes.
- **Value:** fewer missed deteriorations, regulator evidence of observation frequency, and live corridor data for escalation calls.
- **Cost:** it runs on the CCTV they already own. No new hardware and no AI team.
- **Expansion:** the same engine covers waiting-room crowding, ambulance handover bays and ward corridors. Each new use case is a prompt, not a project.
- **Distribution:** Viso affiliate program, 30% of first-year revenue.

## Demo plan

1. Corridor footage goes into Viso.
2. A prompt defines the bays and the staff-presence and wait-time metrics.
3. A live dashboard shows patients in corridor, wait per bay and time since staff visit.
4. A bay crosses its threshold and an alert fires to Slack or Teams.
5. Close on: "This took 48 hours of custom computer vision last time. On Viso it took 20 minutes."

## Open questions

- Can Viso tell staff from patients by uniform or colour? If not, fall back to presence zones: anyone entering the bay zone counts as a check.
- Bay zones: per-camera polygon setup in Viso, or inferred?
- Which alert channel to demo (Slack or Teams)?
