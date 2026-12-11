// Pure slot arithmetic shared by the clock (clock/, a Cloudflare Worker) and the workflows
// (engine/schedule.mjs, engine/once.sh). No Node or Worker APIs: both runtimes import this file.
// Only the cron forms engine/schedule.json uses: "M H * * *" where M is a number and H is a
// number, a list (a,b), a range (a-b) or a step (*/n, a-b/n). Times are UTC.

function field(spec, lo, hi) {
  const out = new Set();
  for (const part of String(spec).split(",")) {
    const [range, stepS] = part.split("/");
    const step = stepS ? Number(stepS) : 1;
    let a, b;
    if (range === "*") [a, b] = [lo, hi];
    else if (range.includes("-")) [a, b] = range.split("-").map(Number);
    else { a = Number(range); b = stepS ? hi : a; }
    if (![a, b, step].every(Number.isInteger) || a < lo || b > hi || step < 1) throw new Error(`cron field "${spec}" is not supported`);
    for (let v = a; v <= b; v += step) out.add(v);
  }
  return [...out].sort((x, y) => x - y);
}

// "45 8-19 * * *" -> [[8,45],[9,45],...]: the minutes of the day it fires, as [hour, minute].
export function times(cron) {
  const list = Array.isArray(cron) ? cron : [cron];
  const out = [];
  for (const c of list) {
    const p = c.trim().split(/\s+/);
    if (p.length !== 5 || p.slice(2).some((x) => x !== "*")) throw new Error(`cron "${c}": only "M H * * *" is supported`);
    for (const h of field(p[1], 0, 23)) for (const m of field(p[0], 0, 59)) out.push([h, m]);
  }
  return out.sort((a, b) => a[0] * 60 + a[1] - (b[0] * 60 + b[1]));
}

// The latest slot at or before `at` (ms), or null when none fired in the last two days.
export function latestSlot(cron, at) {
  const t = times(cron);
  const day = Date.UTC(new Date(at).getUTCFullYear(), new Date(at).getUTCMonth(), new Date(at).getUTCDate());
  for (const d of [day, day - 864e5, day - 2 * 864e5]) {
    for (let i = t.length - 1; i >= 0; i--) {
      const s = d + (t[i][0] * 60 + t[i][1]) * 6e4;
      if (s <= at) return s;
    }
  }
  return null;
}

// The slot `at` belongs to: the latest one, if `at` is still inside its grace. Otherwise null (an
// off-schedule start, which no slot owns).
export function openSlot(entry, at) {
  const s = latestSlot(entry.cron, at);
  return s !== null && at - s <= entry.grace_min * 6e4 ? s : null;
}

// A run the slot counts as its own: started by a tick (not a hand start for one id or a rehearsal).
export const TICK = "· tick";
export const isTick = (run) => typeof run.display_title === "string" && run.display_title.endsWith(TICK);

// How the runs already in a slot decide what happens to a new tick there.
//   claimed: a tick run is queued, running, or finished well. Nothing more to start.
//   failed:  tick runs that finished badly (a cancelled one cancelled itself or was reaped: not a try).
export function slotState(runs) {
  const ticks = runs.filter(isTick);
  const claimed = ticks.some((r) => r.status !== "completed" || r.conclusion === "success");
  const failed = ticks.filter((r) => r.status === "completed" && ["failure", "timed_out", "startup_failure"].includes(r.conclusion)).length;
  return { claimed, failed };
}
