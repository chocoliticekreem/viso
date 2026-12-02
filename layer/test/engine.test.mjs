import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEngine, similarity, normaliseBayEvent } from '../lib/engine.mjs';

test('repeated bays in one clip and redelivered clips are ignored', () => {
  let now = 0;
  const engine = createEngine({ clock: () => now });
  const bays = [{ bay: 2, staff_stop: false }, { bay: 2, staff_stop: false }, { bay: 1, staff_stop: false }];
  engine.ingest(bays, { item_url: 'https://viso/item/1' });
  engine.ingest(bays, { item_url: 'https://viso/item/1' });
  const fromClip = engine.snapshot().events.filter((e) => e.item_url === 'https://viso/item/1');
  assert.equal(fromClip.length, 2);
});

test('null fields from Viso mean unknown, not empty or false', () => {
  const ev = normaliseBayEvent({ bay: 2, occupied: null, staff_stop: null, distress: null, occupant: null });
  assert.equal(ev.occupied, undefined);
  assert.equal(ev.staff_stop, false);
  assert.equal(ev.distress, false);
  assert.equal(ev.occupant, undefined);
});

const MIN = 60_000;

function setup() {
  let t = 1_000_000_000_000;
  const clock = () => t;
  const engine = createEngine({ clock });
  const advance = (minutes) => {
    t += minutes * MIN;
    engine.tick();
  };
  const bay = (n) => engine.snapshot().patients.find((p) => p.bay === n);
  const alertsFor = (n) => engine.snapshot().alerts.filter((a) => a.bay === n);
  return { engine, advance, bay, alertsFor };
}

test('fresh patient does not alert on arrival', () => {
  const { engine, bay, alertsFor } = setup();
  engine.tick();
  assert.equal(bay(2).status, 'ok');
  assert.equal(alertsFor(2).length, 0);
});

test('red patient: one alert at 30 min, quiet until 60, then one escalation', () => {
  const { advance, bay, alertsFor } = setup();
  advance(25);
  assert.equal(bay(2).status, 'due_soon');
  assert.equal(alertsFor(2).length, 0);
  advance(6);
  assert.equal(bay(2).status, 'overdue');
  assert.equal(alertsFor(2).length, 1);
  assert.match(alertsFor(2)[0].text, /^Bay 2 - P-1002 - NEWS2 7 - no staff visit for 31 min - 30-min obs overdue$/);
  advance(1);
  advance(20);
  assert.equal(alertsFor(2).length, 1);
  advance(10);
  assert.equal(bay(2).status, 'escalated');
  assert.equal(alertsFor(2).length, 2);
  advance(120);
  assert.equal(alertsFor(2).length, 2);
});

test('staff stop resets the clock and clears overdue and escalation', () => {
  const { engine, advance, bay, alertsFor } = setup();
  advance(65);
  assert.equal(bay(2).status, 'escalated');
  engine.ingest([{ bay: 2, occupied: true, staff_stop: true }]);
  assert.equal(bay(2).status, 'ok');
  assert.equal(bay(2).minutes_since_staff, 0);
  advance(31);
  assert.equal(alertsFor(2).length, 2);
  assert.equal(alertsFor(2)[0].kind, 'overdue');
});

test('green patient stays silent for 4 hours then alerts once', () => {
  const { advance, bay, alertsFor } = setup();
  advance(239);
  assert.equal(alertsFor(1).length, 0);
  assert.equal(bay(1).status, 'due_soon');
  advance(2);
  assert.equal(alertsFor(1).length, 1);
});

test('distress alerts immediately, once, and clears on staff stop', () => {
  const { engine, bay, alertsFor } = setup();
  engine.ingest([{ bay: 3, occupied: true, distress: true }]);
  assert.equal(alertsFor(3).length, 1);
  assert.equal(alertsFor(3)[0].text, 'Bay 3 - P-1003 - possible distress - check now');
  assert.equal(bay(3).status, 'distress');
  engine.ingest([{ bay: 3, occupied: true, distress: true }]);
  assert.equal(alertsFor(3).length, 1);
  engine.ingest([{ bay: 3, occupied: true, staff_stop: true }]);
  assert.equal(bay(3).status, 'ok');
});

test('bay reported empty while tagged asks for confirmation, one message', () => {
  const { engine, advance, bay, alertsFor } = setup();
  engine.ingest([{ bay: 2, occupied: false }]);
  engine.ingest([{ bay: 2, occupied: false }]);
  assert.equal(bay(2).status, 'confirm_occupant');
  assert.equal(alertsFor(2).length, 1);
  assert.equal(alertsFor(2)[0].text, 'Bay 2 - occupant changed or left - confirm patient');
  advance(90);
  assert.equal(alertsFor(2).length, 1);
  engine.confirmPatient('P-1002');
  assert.notEqual(bay(2).status, 'confirm_occupant');
});

test('occupant description change asks for confirmation, small variation does not', () => {
  const { engine, bay, alertsFor } = setup();
  engine.ingest([{ bay: 1, occupied: true, occupant: 'grey hoodie, blue jeans' }]);
  engine.ingest([{ bay: 1, occupied: true, occupant: 'grey hoodie and blue jeans, blanket' }]);
  assert.equal(bay(1).status, 'ok');
  engine.ingest([{ bay: 1, occupied: true, occupant: 'green hospital gown' }]);
  assert.equal(bay(1).status, 'confirm_occupant');
  assert.equal(alertsFor(1).length, 1);
  engine.confirmPatient('P-1001');
  engine.ingest([{ bay: 1, occupied: true, occupant: 'green hospital gown, blanket' }]);
  assert.equal(bay(1).status, 'ok');
});

test('similarity is word-overlap Jaccard', () => {
  assert.equal(similarity('red coat', 'Red Coat!'), 1);
  assert.ok(similarity('red coat', 'blue gown') < 0.3);
});

test('events for untagged bays are ignored without error', () => {
  const { engine, bay } = setup();
  engine.ingest([{ bay: 9, occupied: true, staff_stop: true }, null, { nope: 1 }]);
  assert.equal(bay(2).status, 'ok');
});

test('tag with last_obs_minutes_ago starts partway through the interval', () => {
  const { engine, advance, bay, alertsFor } = setup();
  engine.tagPatient({ id: 'P-2001', bay: 4, news2: 5, last_obs_minutes_ago: 50 });
  assert.equal(bay(4).status, 'due_soon');
  advance(11);
  assert.equal(alertsFor(4).length, 1);
});
