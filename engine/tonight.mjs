#!/usr/bin/env node
// «Tonight on the map»: the day's real sessions as one Story frame (Musab, 2026-12-07: "i love to post
// the daily activities, I think it makes people engage with the account because they see each other,
// but on empty days, because i dont want to stack a billion stories").
//
//   node engine/tonight.mjs plan <storiesToday>   decide; write work/<id>/tiles.json, brief.json, post.json, README.md
//
// It needs data/app/today.json (node engine/app.mjs today). It writes id= to $GITHUB_OUTPUT, empty when
// nothing goes up: a Story already went up today (any hand), the feature is off, a planned Story is
// waiting for today, or fewer than stories.tonight.min_sessions sessions are on the map (an empty-looking
// night is never shown: HARD_RULES §1). Nothing names a person, a gym or a street: the discipline, the
// intensity, the country, the local time and the places left, as the public share page shows them.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const J = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const cfg = J(path.join(ROOT, "engine/config.json"));
const st = cfg.stories ?? {}, tn = st.tonight ?? {};
const today = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
const out = (o) => { console.log(JSON.stringify(o)); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, Object.entries(o).map(([k, v]) => `${k}=${v}`).join("\n") + "\n"); };
const [cmd, a] = process.argv.slice(2);
if (cmd !== "plan") { console.error("usage: tonight.mjs plan <storiesToday>"); process.exit(2); }

if (!cfg.enabled || st.enabled === false || tn.enabled === false) { out({ id: "", why: "off in config" }); process.exit(0); }
if (+a > 0) { out({ id: "", why: `${a} Story already up today: tonight's sessions wait for an empty day` }); process.exit(0); }
const Q = path.join(ROOT, "data/queue");
const waiting = fs.existsSync(Q) ? fs.readdirSync(Q).filter((d) => d.startsWith(today) && d.includes("-story-")).map((d) => { try { return J(path.join(Q, d, "post.json")); } catch { return null; } }).filter((p) => p && p.status === "ready") : [];
if (waiting.length) { out({ id: "", why: `a planned Story (${waiting[0].id}) goes up today` }); process.exit(0); }
const tf = path.join(ROOT, "data/app/today.json");
if (!fs.existsSync(tf)) { out({ id: "", why: "no data/app/today.json" }); process.exit(0); }
const t = J(tf);
if ((t.count ?? 0) < (tn.min_sessions ?? 4)) { out({ id: "", why: `${t.count ?? 0} sessions on the map, fewer than ${tn.min_sessions ?? 4}` }); process.exit(0); }

// Up to four rows, as many countries as possible, soonest first: the point is that people everywhere train.
const rows = [], seen = new Set();
for (const s of t.sessions) if (rows.length < 4 && s.time && !seen.has(s.country)) { rows.push(s); seen.add(s.country); }
for (const s of t.sessions) if (rows.length < 4 && s.time && !rows.includes(s)) rows.push(s);
const AR = "٠١٢٣٤٥٦٧٨٩", ar = (n) => String(n).replace(/\d/g, (d) => AR[+d]);
// Arabic number agreement: 3-10 take the plural, 11+ the singular.
const count = (n, one, few, many) => (n === 1 ? one : n === 2 ? few : n <= 10 ? `${ar(n)} ${many}` : `${ar(n)} ${one}`);
const sub = t.countries > 1 ? `${count(t.count, "جلسة", "جلستان", "جلسات")} في ${count(t.countries, "دولة", "دولتين", "دول")}` : `${count(t.count, "جلسة", "جلستان", "جلسات")} على الخريطة`;
// The ask rotates so the frame is never the same twice in a row (followers learn a repeated frame: §4b).
const ASKS = ["وين بتتمرّن الليلة؟ ردّ باسم مدينتك", "مين جاي الليلة؟ ردّ بـ «أنا»", "شو بتتمرّن الليلة؟ ردّ بالرياضة", "لو في جلسة قربك، بتروح؟ ردّ بـ ١ أو ٢"];
const ask = ASKS[Math.floor(Date.parse(today) / 864e5) % ASKS.length];

const id = `${today}-story-tonight`;
const dir = path.join(ROOT, "work", id);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "tiles.json"), JSON.stringify({ format: "story", tiles: [{ layout: "tonight", title: "الليلة على الخريطة.", sub, sessions: rows, ask }] }, null, 1) + "\n");
fs.writeFileSync(path.join(dir, "brief.json"), JSON.stringify({ id, kind: "story", format: "tonight", job: "engage", source: "data/app/today.json", count: t.count, countries: t.countries, written: t.written }, null, 1) + "\n");
fs.writeFileSync(path.join(dir, "README.md"), `# ${id}\n\nTonight on the map: ${t.count} sessions in ${t.countries} countries in the ${t.window_hours} hours from ${t.written} (data/app/today.json). Four rows shown, one per country first. No names, gyms or streets. Ask: «${ask}».\n`);
fs.writeFileSync(path.join(dir, "post.json"), JSON.stringify({ id, kind: "story", images: ["s01.jpg"], status: "built", date: today, post_hour: tn.hour ?? 17, job: "engage", format: "tonight" }, null, 1) + "\n");
out({ id, why: `${t.count} sessions, ${t.countries} countries` });
