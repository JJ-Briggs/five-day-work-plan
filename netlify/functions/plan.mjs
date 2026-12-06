// Online saving for the Five-Day Work Plan.
// GET  /api/plan  -> the saved plan (404 if nothing saved yet)
// PUT  /api/plan  -> replace the saved plan with the JSON body
// Every request needs the header "X-Plan-Passcode" matching the
// PLAN_PASSCODE environment variable set in Netlify (never in this repo).
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';

const KEY = 'plan';
const MAX_BYTES = 4 * 1024 * 1024;

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

const digest = (s) => createHash('sha256').update(String(s)).digest();
const passcodeOK = (given, expected) => timingSafeEqual(digest(given), digest(expected));

export default async (req) => {
  const expected = (globalThis.Netlify?.env?.get('PLAN_PASSCODE') ?? process.env.PLAN_PASSCODE ?? '').trim();
  if (!expected) return json(503, { error: 'not_configured' });

  const given = req.headers.get('x-plan-passcode') ?? '';
  if (!given || !passcodeOK(given.trim(), expected)) {
    await new Promise((r) => setTimeout(r, 500)); // slow down guessing
    return json(401, { error: 'bad_passcode' });
  }

  const store = getStore({ name: 'five-day-work-plan', consistency: 'strong' });

  if (req.method === 'GET') {
    const plan = await store.get(KEY, { type: 'json' });
    return plan ? json(200, plan) : json(404, { error: 'empty' });
  }

  if (req.method === 'PUT') {
    const text = await req.text();
    if (text.length > MAX_BYTES) return json(413, { error: 'too_large' });
    let plan;
    try { plan = JSON.parse(text); } catch { return json(400, { error: 'not_json' }); }
    if (!plan || typeof plan !== 'object' || !Array.isArray(plan.tasks)) return json(400, { error: 'not_a_plan' });
    await store.setJSON(KEY, plan);
    return json(200, { ok: true, tasks: plan.tasks.length });
  }

  return new Response(null, { status: 405, headers: { allow: 'GET, PUT' } });
};

export const config = { path: '/api/plan' };
