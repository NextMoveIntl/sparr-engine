// The engine's clock: a Cloudflare Worker that fires every 5 minutes and starts each workflow in
// engine/schedule.json at its time. GitHub's own cron is best-effort (it skipped 11 of 12 slots on the
// night of 2026-12-10), so it is only the fallback; the laptop no longer has to be awake.
//
// Every tick is stateless and idempotent: for each workflow it asks GitHub whether the open slot already
// has a tick run (queued, running, or done well). If not, it starts one. A failed run is replaced up to
// `retries` times, then the slot waits for the next one. Duplicate starts (this clock and GitHub's cron
// in the same slot) are settled inside the workflow by engine/once.sh: the first run wins.
//
// It acts as a GitHub App installed on NextMoveIntl/sparr-engine alone, with Actions: read & write and
// Variables: read. No personal token, nothing that can post or read the state. The repo variable
// ENGINE_READY is the one off switch for this clock and the workflows both.
//
// Secrets: GH_APP_ID, GH_APP_KEY (PKCS#8 PEM). Vars: REPO.
import schedule from "../../engine/schedule.json";
import { openSlot, slotState } from "../../engine/slots.mjs";

const API = "https://api.github.com";
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
const enc = (o) => b64url(new TextEncoder().encode(JSON.stringify(o)));

async function appJwt(env) {
  const der = Uint8Array.from(atob(env.GH_APP_KEY.replace(/-----[^-]+-----|\s/g, "")), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const now = Math.floor(Date.now() / 1000);
  const body = `${enc({ alg: "RS256", typ: "JWT" })}.${enc({ iat: now - 60, exp: now + 540, iss: String(env.GH_APP_ID) })}`;
  return `${body}.${b64url(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(body)))}`;
}

async function gh(token, method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "sparr-engine-clock" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${text.slice(0, 200)}`);
  return text ? JSON.parse(text) : null;
}

async function installationToken(env) {
  const jwt = await appJwt(env);
  const inst = await gh(jwt, "GET", `/repos/${env.REPO}/installation`);
  return (await gh(jwt, "POST", `/app/installations/${inst.id}/access_tokens`)).token;
}

export async function tick(env, at) {
  const log = [];
  const token = await installationToken(env);
  const ready = await gh(token, "GET", `/repos/${env.REPO}/actions/variables/ENGINE_READY`).catch(() => null);
  if (ready?.value !== "true") return [`ENGINE_READY is ${ready?.value ?? "unset"}: nothing started`];
  for (const [wf, entry] of Object.entries(schedule.workflows)) {
    const slot = openSlot(entry, at);
    if (slot === null) continue;
    const iso = new Date(slot).toISOString();
    const runs = (await gh(token, "GET", `/repos/${env.REPO}/actions/workflows/${wf}/runs?created=${encodeURIComponent(">=" + iso)}&per_page=50`)).workflow_runs;
    const { claimed, failed } = slotState(runs);
    if (claimed) continue;
    if (failed > (entry.retries ?? 0)) { log.push(`${wf} ${iso}: ${failed} failed run(s), waiting for the next slot`); continue; }
    await gh(token, "POST", `/repos/${env.REPO}/actions/workflows/${wf}/dispatches`, { ref: env.REF || "main" });
    log.push(`${wf} ${iso}: started${failed ? ` (retry ${failed})` : ""}`);
  }
  return log;
}

export default {
  async scheduled(event, env, ctx) {
    const log = await tick(env, event.scheduledTime);
    for (const l of log) console.log(l);
  },
  // No public surface: workers_dev and routes are off, so this only answers `wrangler dev`.
  async fetch(req, env) {
    if (new URL(req.url).pathname !== "/__tick") return new Response("", { status: 404 });
    return Response.json(await tick(env, Date.now()));
  },
};
