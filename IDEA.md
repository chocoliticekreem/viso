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
