# CIC on Viso: 3-minute pitch

Spoken script. About 430 words, so roughly 3:00 at a calm pace. Stage directions are in brackets. Say the lines in bold as written.

## 0:00-0:25 The problem

[Slow. No slide needed, or one photo of a corridor.]

Right now, in A&E departments across the UK, patients are waiting on trolleys in corridors. For hours. This is called corridor care.

When one of those patients gets worse, the first question is always the same: when did a member of staff last see them?

Nobody can answer. Nobody can watch every bay. The cameras are already on the ceiling. No one is looking at them.

## 0:25-0:55 What we built before, and why it died

We built this idea once already, at Imperial HealthHack, earlier this year. It was custom computer vision: YOLO to find people, a second model to re-identify them, hand-tuned camera calibration.

I will be honest about it. It was a demo, not a product.

The re-identification broke when someone took off a coat. And the link to the patient record was faked. It matched people to records by the order they walked into frame. Round-robin. The part we spent days on, who is this person, was the part that did not work. The part that matters, did anyone check on them, we never built.

## 0:55-1:15 Why now, with Viso

Viso changes the maths. A camera becomes alerts from a plain-language prompt. No training. No labelling. No calibration per camera.

So we threw the old code away. We kept the insight and rebuilt it fresh. We stopped asking "who is this patient". We ask "which bay has gone unvisited".

## 1:15-2:10 Live demo

[Switch to the Viso board. Clips are already in the watched folder.]

Here is a corridor. Three bays. Each has a coloured card: green, amber, red. That card stands in for the patient's NEWS2 score. In a real hospital, the bay links to the tracking board.

Watch the board. [Clip lands.] A clip just arrived from the watched folder. Nobody uploaded it by hand.

The nurse visited Bay 1. She visited Bay 3. She walked past Bay 2. Bay 2 is red. Viso routes it to **Check now**.

[Point at the alert.] The alert lands in Teams, where nurses already are:

**"Bay 2 - NEWS2 7+ - no staff visit in 15 min."**

[Next clip.] Here the nurse visits every bay. That clip goes to **Seen**. No noise.

[Next clip.] Here a patient slumps sideways in Bay 3. Distress. **Check now**.

[Switch to dashboard.] The dashboard shows patients in the corridor, wait time per bay, and minutes since the last staff visit. That last number is one nobody tracks today.

If Viso is not sure, for example a blanket over a patient, it says **Unsure**. A human decides. It never fails silently.

## 2:10-2:30 Privacy

Hospital video is sensitive, so we designed around it. We tag the bay, not the person. No facial recognition. No identity in the vision layer. No patient records touch the camera. The output is per-bay events: occupied, visited, distress. Viso already blurs faces and does no facial recognition.

## 2:30-2:50 Business model

We use Viso's Build and Pitch route. We build one corridor-care app and sell it to every hospital. We keep the app fee. We also earn 30 percent of the customer's Viso spend for 12 months. Corridor care is the wedge. Waiting rooms, ambulance handover and ward corridors are the same engine with a new prompt.

## 2:50-3:00 Close

**This took 48 hours of custom computer vision last time. On Viso it took 20 minutes.**

Thank you.

---

## Likely judge questions

**What if the patient changes clothes or gets a blanket?**
It does not matter. We never recognise a person. Whoever is in Bay 3 is Bay 3's patient. If the blanket hides them, the clip goes to Unsure, not Seen. The old version broke on exactly this. This one cannot.

**Isn't this surveillance of nurses?**
It is a real risk, so we designed against it. We record no staff identity. Metrics are bay-level and ward-level only. We frame the output as evidence for safe staffing: how many corridor patients against how many nurses. Nurses can use it to argue for more staff. In any pilot we would involve nursing leads and unions from day one.

**Does the camera compute NEWS2?**
No. A camera cannot measure breathing rate, oxygen or blood pressure. NEWS2 comes from the tracking board or the patient record, joined by bay. In the demo, the coloured cards stand in for that lookup. The camera adds one thing: a visual flag for a patient who looks slumped or fallen, which means "take an early set of obs now". We position it as observation compliance, not diagnosis.

**How would an NHS trust actually buy and deploy this?**
Honestly: the hackathon version runs on Viso Now in the cloud with staged footage. A trust needs video to stay inside its network. That is Viso Enterprise, which supports edge and on-prem deployment. Viso also holds SOC 2, ISO 27001 and GDPR compliance, which a team like ours cannot show. We would start with private hospitals and urgent treatment centres, where sales cycles are shorter, and reach the NHS through innovation programmes. A trust would also need DSPT, DCB0129 from us and DCB0160 for its own clinical safety case.

**What about GDPR and a DPIA?**
A DPIA is mandatory for this: systematic monitoring with new technology. The lawful basis is public task under Article 6(1)(e), plus Article 9(2)(h) for health care. We follow ICO video-surveillance guidance and put signage in the ED. Data minimisation is the design: no faces stored, no identity, short retention, role-based access to board images. We have not done a DPIA yet. We know it comes first.
