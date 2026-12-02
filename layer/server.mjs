import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createClock, createEngine, findBays, HttpError } from './lib/engine.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const MAX_BODY = 1_000_000;

function loadState(statePath) {
  if (!statePath) return null;
  try {
    return JSON.parse(fs.readFileSync(statePath, 'utf8'));
  } catch {
    return null;
  }
}

function makePersist(statePath) {
  if (!statePath) return null;
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  return (state) => {
    const tmp = `${statePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(state));
    fs.renameSync(tmp, statePath);
  };
}

function slackSender(url) {
  if (!url) return null;
  return async (text) => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error(`slack ${res.status}`);
  };
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new HttpError(413, 'body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function parseJson(text) {
  if (!text.trim()) return {};
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function reply(res, status, body, type = 'application/json') {
  const payload = type === 'application/json' ? JSON.stringify(body) : body;
  res.writeHead(status, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' });
  res.end(payload);
}

export function createApp({
  statePath = null,
  speed = 1,
  slackUrl = null,
  token = null,
  send = slackSender(slackUrl),
  clock = null,
} = {}) {
  const initial = loadState(statePath);
  const useClock = clock ?? createClock({ speed, start: initial?.now ?? Date.now() });
  const engine = createEngine({ clock: useClock, send, persist: makePersist(statePath), initial });

  function checkToken(req) {
    if (token && req.headers['x-api-key'] !== token) throw new HttpError(401, 'bad or missing X-API-Key');
  }

  function handleViso(body, req) {
    checkToken(req);
    const bays = Array.isArray(body?.bays) ? body.bays : findBays(body);
    if (!bays) {
      engine.recordRaw(body);
      return { ok: true, applied: 0, note: 'no bays array found, stored raw' };
    }
    const applied = engine.ingest(bays, { item_url: body?.item_url });
    return { ok: true, applied };
  }

  async function route(req, res) {
    const { pathname } = new URL(req.url, 'http://localhost');
    const method = req.method;

    if (method === 'GET' && pathname === '/') {
      return reply(res, 200, fs.readFileSync(path.join(here, 'public', 'index.html'), 'utf8'), 'text/html');
    }
    if (method === 'GET' && pathname === '/api/state') {
      engine.tick();
      return reply(res, 200, engine.snapshot());
    }

    const raw = method === 'GET' || method === 'DELETE' ? '' : await readBody(req);
    const body = parseJson(raw);

    if (method === 'POST' && pathname === '/api/viso') {
      if (body === undefined) {
        checkToken(req);
        engine.recordRaw(raw);
        return reply(res, 200, { ok: true, applied: 0, note: 'body was not JSON, stored raw' });
      }
      return reply(res, 200, handleViso(body, req));
    }
    if (body === undefined) throw new HttpError(400, 'body must be JSON');

    if (method === 'POST' && pathname === '/api/simulate') {
      const applied = engine.ingest(body.bays, { source: 'simulate' });
      return reply(res, 200, { ok: true, applied });
    }
    if (method === 'POST' && pathname === '/api/reset') return reply(res, 200, engine.reset());
    if (method === 'POST' && pathname === '/api/patients') return reply(res, 201, engine.tagPatient(body));

    const m = pathname.match(/^\/api\/patients\/([^/]+)(\/confirm)?$/);
    if (m) {
      const id = decodeURIComponent(m[1]);
      if (method === 'PATCH' && !m[2]) return reply(res, 200, engine.updatePatient(id, body));
      if (method === 'DELETE' && !m[2]) {
        engine.removePatient(id);
        return reply(res, 200, { ok: true });
      }
      if (method === 'POST' && m[2]) return reply(res, 200, engine.confirmPatient(id));
    }
    throw new HttpError(404, 'not found');
  }

  const server = http.createServer((req, res) => {
    route(req, res).catch((err) => {
      const status = err instanceof HttpError ? err.status : 500;
      if (status === 500) console.error(err);
      if (!res.headersSent) reply(res, status, { error: err.message });
    });
  });

  const timer = setInterval(() => engine.tick(), 1000);
  timer.unref();
  server.on('close', () => clearInterval(timer));
  return { server, engine };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT) || 8787;
  const speed = Number(process.env.DEMO_SPEED) || 1;
  const slackUrl = process.env.SLACK_WEBHOOK_URL || null;
  const sound = process.env.ALERT_SOUND || null;
  const slack = slackSender(slackUrl);
  const send = sound
    ? (text) => {
        spawn('afplay', [sound], { stdio: 'ignore' }).on('error', () => {});
        return slack ? slack(text) : undefined;
      }
    : slack;
  const { server } = createApp({
    statePath: path.join(here, 'data', 'state.json'),
    speed,
    slackUrl,
    send,
    token: process.env.WEBHOOK_TOKEN || null,
  });
  server.listen(port, () => {
    console.log(`CIC layer on http://localhost:${port}, demo speed x${speed}, slack ${slackUrl ? 'on' : 'off'}`);
  });
}
