import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server.mjs';

let app;
let base;

before(async () => {
  app = createApp({ statePath: null });
  await new Promise((r) => app.server.listen(0, r));
  base = `http://127.0.0.1:${app.server.address().port}`;
});

after(() => app.server.close());

const post = (path, body, headers = {}) =>
  fetch(base + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

test('unknown webhook shapes return 200 and do not crash', async () => {
  for (const body of [
    { source: 'viso', event: 'x', item: { id: 1 }, aiResult: { summary: 'nothing useful' } },
    [1, 2, 3],
    'not json at all {',
    {},
    { aiResult: '{"broken":' },
  ]) {
    const res = await post('/api/viso', body);
    assert.equal(res.status, 200);
  }
  const state = await (await fetch(base + '/api/state')).json();
  assert.equal(state.patients.length, 3);
});

test('default Viso payload with nested bays array is parsed', async () => {
  const res = await post('/api/viso', {
    source: 'viso',
    item: { name: 'clip' },
    aiResult: JSON.stringify({ bays: [{ bay: 3, occupied: true, distress: true }] }),
  });
  const out = await res.json();
  assert.equal(out.applied, 1);
  const state = await (await fetch(base + '/api/state')).json();
  assert.equal(state.patients.find((p) => p.bay === 3).status, 'distress');
});

test('webhook token is enforced when set', async () => {
  const guarded = createApp({ token: 'secret' });
  await new Promise((r) => guarded.server.listen(0, r));
  const url = `http://127.0.0.1:${guarded.server.address().port}/api/viso`;
  const opts = (h) => ({ method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: '{}' });
  assert.equal((await fetch(url, opts({}))).status, 401);
  assert.equal((await fetch(url, opts({ 'x-api-key': 'secret' }))).status, 200);
  guarded.server.close();
});

test('tag, patch, confirm and delete patients', async () => {
  assert.equal((await post('/api/patients', { id: 'P-3001', bay: 7, news2: 3 })).status, 201);
  assert.equal((await post('/api/patients', { id: 'P-3002', bay: 7, news2: 3 })).status, 409);
  assert.equal((await post('/api/patients', { id: 'Jane Doe', bay: 8, news2: 3 })).status, 400);
  const patch = await fetch(base + '/api/patients/P-3001', {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ news2: 8 }),
  });
  assert.equal(patch.status, 200);
  assert.equal((await post('/api/patients/P-3001/confirm', {})).status, 200);
  assert.equal((await fetch(base + '/api/patients/P-3001', { method: 'DELETE' })).status, 200);
  assert.equal((await fetch(base + '/api/patients/P-3001', { method: 'DELETE' })).status, 404);
});
