// Online saving for the Five-Day Work Plan.
// GET  /api/plan  -> { rev, data, canEdit }   (rev and data are null until the first save)
//      Anyone can read the plan. canEdit says whether the X-Plan-Passcode header was right.
// PUT  /api/plan  <- { base, data }  -> { rev } (409 with { rev, data } if someone saved first)
//      Saving needs the passcode in the X-Plan-Passcode header. The passcode is the
//      PLAN_PASSCODE environment variable set in Netlify; it is never stored in this repository.
import { getStore } from "@netlify/blobs";
import { createHash, timingSafeEqual } from "node:crypto";

export const config = { path: "/api/plan" };

const KEY = "plan";
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
const digest = (s) => createHash("sha256").update(String(s)).digest();
const passcodeOK = (given, expected) => timingSafeEqual(digest(given), digest(expected));

export default async (req) => {
  const expected = (globalThis.Netlify?.env?.get("PLAN_PASSCODE")) ?? process.env.PLAN_PASSCODE;
  if (!expected) return json({ error: "not_configured" }, 503);
  const canEdit = passcodeOK(req.headers.get("x-plan-passcode") || "", expected);

  const store = getStore({ name: "workplan", consistency: "strong" });
  const current = async () => {
    const r = await store.getWithMetadata(KEY, { type: "json" });
    return r ? { rev: r.etag, data: r.data } : { rev: null, data: null };
  };

  if (req.method === "GET") return json({ ...(await current()), canEdit });

  if (req.method === "PUT") {
    if (!canEdit) return json({ error: "unauthorized" }, 401);
    let body;
    try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
    if (!body || !body.data || !Array.isArray(body.data.tasks)) return json({ error: "bad_plan" }, 400);
    const opts = body.base ? { onlyIfMatch: body.base } : { onlyIfNew: true };
    const res = await store.setJSON(KEY, body.data, opts);
    if (!res.modified) return json({ error: "conflict", ...(await current()) }, 409);
    return json({ rev: res.etag });
  }

  return json({ error: "method_not_allowed" }, 405);
};
