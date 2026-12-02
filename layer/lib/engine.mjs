const MIN = 60_000;
const MAX_ALERTS = 200;
const MAX_EVENTS = 60;
const STOPWORDS = new Set(['a', 'an', 'the', 'in', 'and', 'with', 'wearing', 'of', 'on', 'person']);

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function createClock({ speed = 1, start = Date.now() } = {}) {
  const realStart = Date.now();
  return () => start + (Date.now() - realStart) * speed;
}

export function intervalMinutes(news2) {
  if (news2 >= 7) return 30;
  if (news2 >= 5) return 60;
  if (news2 >= 1) return 240;
  return 720;
}

export function band(news2) {
  if (news2 >= 7) return 'red';
  if (news2 >= 5) return 'amber';
  return 'green';
}

function words(text) {
  return new Set(
    String(text)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w && !STOPWORDS.has(w)),
  );
}

export function similarity(a, b) {
  const wa = words(a);
  const wb = words(b);
  if (wa.size === 0 && wb.size === 0) return 1;
  let shared = 0;
  for (const w of wa) if (wb.has(w)) shared++;
  return shared / (wa.size + wb.size - shared);
}

function toBool(v) {
  if (typeof v === 'string') return ['true', 'yes', '1'].includes(v.trim().toLowerCase());
  return v === true || v === 1;
}

function toInt(v) {
  const n = Number(String(v).replace(/[^0-9-]/g, ''));
  return Number.isInteger(n) ? n : NaN;
}

export function normaliseBayEvent(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const bay = toInt(raw.bay);
  if (!Number.isInteger(bay) || bay < 1) return null;
  return {
    bay,
    occupied: raw.occupied == null ? undefined : toBool(raw.occupied),
    staff_stop: toBool(raw.staff_stop),
    distress: toBool(raw.distress),
    occupant: typeof raw.occupant === 'string' && raw.occupant.trim() ? raw.occupant.trim() : undefined,
    card: typeof raw.card === 'string' ? raw.card.trim().toLowerCase() : undefined,
  };
}

// In-frame NEWS2 card stands in for the EPR lookup; production reads NEWS2 by bay.
const CARD_NEWS2 = { red: 7, amber: 5, green: 2 };
const DEFAULT_NEWS2 = 5;
const EMPTY_CLIPS_TO_DISCHARGE = 2;

function parseMaybeJson(v) {
  if (typeof v !== 'string') return v;
  const t = v.trim();
  if (!t.startsWith('{') && !t.startsWith('[')) return v;
  try {
    return JSON.parse(t);
  } catch {
    return v;
  }
}

export function findBays(node, depth = 0) {
  node = parseMaybeJson(node);
  if (!node || typeof node !== 'object' || depth > 5) return null;
  if (Array.isArray(node.bays)) return node.bays;
  for (const value of Object.values(node)) {
    const found = findBays(value, depth + 1);
    if (found) return found;
  }
  return null;
}

function emptyState() {
  return { now: null, patients: {}, bayOccupants: {}, alerts: [], events: [], seq: 0 };
}

export function createEngine({ clock = Date.now, send = null, persist = null, initial = null } = {}) {
  let state = initial ? { ...emptyState(), ...initial } : null;

  function save() {
    state.now = clock();
    if (persist) persist(state);
  }

  function alert(patient, kind, text) {
    const entry = { at: clock(), bay: patient.bay, patient_id: patient.id, kind, text, delivered: 'log' };
    state.alerts.unshift(entry);
    state.alerts.length = Math.min(state.alerts.length, MAX_ALERTS);
    if (send) {
      entry.delivered = 'pending';
      Promise.resolve(send(text))
        .then(() => {
          entry.delivered = 'slack';
        })
        .catch(() => {
          entry.delivered = 'slack_failed';
        });
    }
  }

  function minutesSince(p, now) {
    return (now - p.last_staff_at) / MIN;
  }

  function computeStatus(p, now) {
    if (p.distress) return 'distress';
    if (p.confirm) return 'confirm_occupant';
    const interval = intervalMinutes(p.news2);
    const elapsed = minutesSince(p, now);
    if (elapsed > 2 * interval) return 'escalated';
    if (elapsed > interval) return 'overdue';
    if (elapsed > 0.8 * interval) return 'due_soon';
    return 'ok';
  }

  function evaluatePatient(p, now) {
    let changed = false;
    const interval = intervalMinutes(p.news2);
    const elapsed = minutesSince(p, now);
    if (elapsed <= interval && p.overdue_alerted) {
      p.overdue_alerted = false;
      changed = true;
    }
    if (elapsed <= 2 * interval && p.escalated_alerted) {
      p.escalated_alerted = false;
      changed = true;
    }
    if (p.distress || p.confirm) return changed;
    const mins = Math.floor(elapsed);
    const head = `Bay ${p.bay} - ${p.id} - NEWS2 ${p.news2} - no staff visit for ${mins} min`;
    if (elapsed > 2 * interval && !p.escalated_alerted) {
      p.overdue_alerted = true;
      p.escalated_alerted = true;
      alert(p, 'escalated', `${head} - ${interval}-min obs now 2x overdue - escalate`);
      changed = true;
    } else if (elapsed > interval && !p.overdue_alerted) {
      p.overdue_alerted = true;
      alert(p, 'overdue', `${head} - ${interval}-min obs overdue`);
      changed = true;
    }
    return changed;
  }

  function tick() {
    const now = clock();
    let changed = false;
    for (const p of Object.values(state.patients)) {
      if (evaluatePatient(p, now)) changed = true;
    }
    if (changed) save();
  }

  function patientAtBay(bay) {
    return Object.values(state.patients).find((x) => x.bay === bay);
  }

  function admit(ev, now) {
    state.seq = (state.seq ?? 0) + 1;
    const id = `P-${2000 + state.seq}`;
    const p = {
      id,
      bay: ev.bay,
      news2: CARD_NEWS2[ev.card] ?? DEFAULT_NEWS2,
      arrived_at: now,
      last_staff_at: now,
      auto: true,
      empty_clips: 0,
      confirm: null,
      distress: false,
      distress_alerted: false,
      overdue_alerted: false,
      escalated_alerted: false,
    };
    state.patients[id] = p;
    state.bayOccupants[ev.bay] = { baseline: ev.occupant ?? null, pending: null };
    return p;
  }

  function discharge(p) {
    delete state.patients[p.id];
    resetBayMemory(p.bay);
  }

  function applyBayEvent(ev) {
    const now = clock();
    let p = patientAtBay(ev.bay);

    if (ev.occupied === false) {
      // One empty clip is often a toilet trip or a misread; keep the clock running.
      if (p && ++p.empty_clips >= EMPTY_CLIPS_TO_DISCHARGE) discharge(p);
      return;
    }

    const occ = state.bayOccupants[ev.bay];
    if (p && ev.occupant && occ?.baseline && similarity(occ.baseline, ev.occupant) < 0.3) {
      discharge(p);
      p = null;
    }

    const looksOccupied = ev.occupied === true || ev.occupant || ev.distress || ev.card in CARD_NEWS2;
    if (!p) {
      if (!looksOccupied) return;
      p = admit(ev, now);
    }

    p.empty_clips = 0;
    if (ev.occupant && !state.bayOccupants[ev.bay]?.baseline) {
      state.bayOccupants[ev.bay] = { baseline: ev.occupant, pending: null };
    }
    if (ev.card in CARD_NEWS2) p.news2 = CARD_NEWS2[ev.card];
    if (ev.staff_stop) {
      p.last_staff_at = now;
      p.overdue_alerted = false;
      p.escalated_alerted = false;
      p.distress = false;
      p.distress_alerted = false;
    }
    if (ev.distress && !p.distress_alerted) {
      p.distress = true;
      p.distress_alerted = true;
      alert(p, 'distress', `Bay ${p.bay} - ${p.id} - possible distress - check now`);
    }
  }

  function ingest(rawBays, meta = {}) {
    const list = Array.isArray(rawBays) ? rawBays : [];
    let applied = 0;
    const seenBays = new Set();
    for (const raw of list) {
      const ev = normaliseBayEvent(raw);
      if (!ev) continue;
      // Viso can repeat a bay within one payload or redeliver the same clip.
      if (seenBays.has(ev.bay)) continue;
      seenBays.add(ev.bay);
      if (meta.item_url && state.events.some((e) => e.item_url === meta.item_url && e.bay === ev.bay)) continue;
      applyBayEvent(ev);
      applied++;
      state.events.unshift({ at: clock(), ...ev, source: meta.source ?? 'viso', item_url: meta.item_url });
    }
    state.events.length = Math.min(state.events.length, MAX_EVENTS);
    tick();
    save();
    return applied;
  }

  function recordRaw(body) {
    let text;
    try {
      text = JSON.stringify(body);
    } catch {
      text = String(body);
    }
    state.events.unshift({ at: clock(), source: 'viso', raw: (text ?? '').slice(0, 2000), unparsed: true });
    state.events.length = Math.min(state.events.length, MAX_EVENTS);
    save();
  }

  function validatePatient({ id, bay, news2 }) {
    if (typeof id !== 'string' || !/^[A-Za-z0-9-]{1,20}$/.test(id)) {
      throw new HttpError(400, 'id must be a pseudonymous code like P-1002 (letters, digits, dashes)');
    }
    if (!Number.isInteger(bay) || bay < 1) throw new HttpError(400, 'bay must be a positive integer');
    if (!Number.isInteger(news2) || news2 < 0 || news2 > 20) {
      throw new HttpError(400, 'news2 must be an integer from 0 to 20');
    }
  }

  function assertBayFree(bay, exceptId) {
    const other = Object.values(state.patients).find((x) => x.bay === bay && x.id !== exceptId);
    if (other) throw new HttpError(409, `Bay ${bay} already has ${other.id}`);
  }

  function resetBayMemory(bay) {
    delete state.bayOccupants[bay];
  }

  function tagPatient(input) {
    validatePatient(input);
    if (state.patients[input.id]) throw new HttpError(409, `${input.id} is already tagged`);
    assertBayFree(input.bay, input.id);
    const now = clock();
    const ago = Number(input.last_obs_minutes_ago);
    const lastObs = Number.isFinite(ago) && ago >= 0 ? now - ago * MIN : now;
    state.patients[input.id] = {
      id: input.id,
      bay: input.bay,
      news2: input.news2,
      arrived_at: now,
      last_staff_at: lastObs,
      confirm: null,
      distress: false,
      distress_alerted: false,
      overdue_alerted: false,
      escalated_alerted: false,
    };
    resetBayMemory(input.bay);
    tick();
    save();
    return state.patients[input.id];
  }

  function getPatient(id) {
    const p = state.patients[id];
    if (!p) throw new HttpError(404, `No patient ${id}`);
    return p;
  }

  function updatePatient(id, patch) {
    const p = getPatient(id);
    const next = { id, bay: patch.bay ?? p.bay, news2: patch.news2 ?? p.news2 };
    validatePatient(next);
    if (next.bay !== p.bay) {
      assertBayFree(next.bay, id);
      resetBayMemory(p.bay);
      resetBayMemory(next.bay);
      p.confirm = null;
    }
    p.bay = next.bay;
    p.news2 = next.news2;
    tick();
    save();
    return p;
  }

  function removePatient(id) {
    const p = getPatient(id);
    delete state.patients[id];
    resetBayMemory(p.bay);
    save();
  }

  function confirmPatient(id) {
    const p = getPatient(id);
    const occ = state.bayOccupants[p.bay];
    if (occ?.pending) {
      occ.baseline = occ.pending;
      occ.pending = null;
    }
    p.confirm = null;
    tick();
    save();
    return p;
  }

  function reset() {
    state = emptyState();
    save();
    return snapshot();
  }

  function snapshot() {
    const now = clock();
    const patients = Object.values(state.patients)
      .sort((a, b) => a.bay - b.bay)
      .map((p) => {
        const interval = intervalMinutes(p.news2);
        const since = minutesSince(p, now);
        return {
          id: p.id,
          bay: p.bay,
          news2: p.news2,
          band: band(p.news2),
          interval_min: interval,
          minutes_since_staff: Math.floor(since),
          minutes_until_due: Math.ceil(interval - since),
          status: computeStatus(p, now),
          confirm_reason: p.confirm,
        };
      });
    return { now, patients, alerts: state.alerts, events: state.events };
  }

  if (!state) reset();
  return { tick, ingest, recordRaw, tagPatient, updatePatient, removePatient, confirmPatient, reset, snapshot };
}
