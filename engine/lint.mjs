#!/usr/bin/env node
// Hard-rule check for a piece before any money or render time is spent on it, and again before publish.
// It is deliberately dumb: it catches what must never ship. Judgement belongs to the critic agent.
//
//   node engine/lint.mjs <piece-dir>
//
// Reads brief.json, script.txt (reels), caption.txt, slides.json (carousels) if present.
// Exit 0 pass, 1 fail (do not post), 4 hold (finished, but Musab releases it). Prints JSON.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { claimFails, withoutAllowedCount, wordsPerSecond } from "./city.mjs";
import { gameFails } from "./game.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = process.argv[2];
if (!dir) { console.error("usage: lint.mjs <piece-dir>"); process.exit(2); }
const read = (f) => (fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), "utf8") : "");
const J = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const cfg = J(path.join(ROOT, "engine/config.json"));
const people = J(path.join(ROOT, "standards/people.json"));
const brief = read("brief.json") ? JSON.parse(read("brief.json")) : {};
const script = read("script.txt").split(/\r?\n/).filter((l) => !l.trim().startsWith("#")).join("\n").trim();
const caption = read("caption.txt").trim();
const slides = read("slides.json") ? JSON.parse(read("slides.json")).map((s) => Object.values(s).filter((v) => typeof v === "string").join(" ")).join("\n") : "";
// Theme pieces (feed tiles and Stories, 2026-12-07) carry their words in tiles.json.
const tilesSpec = read("tiles.json") ? JSON.parse(read("tiles.json")) : null;
const tileText = tilesSpec ? (tilesSpec.tiles ?? []).map((t) => [t.headline, t.label, t.question, t.kicker, t.ask, t.title, t.sub, t.step, t.address, ...(t.options ?? []), t.card?.title, t.card?.line, t.card?.cta, t.chip?.text, ...(t.pins ?? []).map((p) => p.text)].filter((v) => typeof v === "string").join(" ")).join("\n") : "";
const all = [script, caption, slides, tileText].join("\n");
const fail = [], hold = [], warn = [];
const norm = (s) => s.replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").toLowerCase();
const N = norm(all);
const words = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
// Musab's own recorded take is never rewritten, so the rules about how a script is written do not apply to it.
const ownTake = brief.vo_provided === true || (fs.existsSync(path.join(dir, "vo.json")) && J(path.join(dir, "vo.json")).provided === true);

// 1. Never talk Sparr down, never talk it up beyond what is true.
const DOWN = ["ما عنا مستخدمين", "ما في مستخدمين", "ما حدا بستخدم", "ما حدا نزل", "التطبيق فاضي", "تطبيق فاضي", "لسا صغار", "ما عنا نوادي", "no users", "nobody uses", "empty app", "we have no"];
const UP = ["افضل تطبيق", "احسن تطبيق", "رقم واحد", "رقم ١", "الاول في العالم", "الاول بالعالم", "الوحيد في العالم", "الوحيد بالعالم", "#1 app", "best app", "number one", "world's first", "guaranteed", "مضمون ١٠٠", "مضمون 100", "الاف المستخدمين", "ملايين"];
for (const p of DOWN) if (N.includes(norm(p))) fail.push(`talks Sparr down: «${p}»`);
for (const p of UP) if (N.includes(norm(p))) fail.push(`overclaims: «${p}»`);
// Musab, 2026-12-27 (AMMAN.md §4): confident and exact. A claim the city can check is never false.
fail.push(...claimFails(all));
if (brief.city != null && brief.city !== "" && brief.city !== cfg.city?.name) fail.push(`brief.city «${brief.city}» is ${cfg.city?.name} or null`);
if (brief.city && caption && !/#(عمان|عمّان|amman)/i.test(caption)) fail.push("a city piece: one of the five hashtags is the city (AMMAN.md §5)");
if (brief.city && (brief.speaks_to === "gym") && !cfg.city?.gyms_contacted) fail.push("speaks to an owner in the city before Musab has messaged the gyms (config city.gyms_contacted)");
if (brief.city && N.includes(norm("فاضية بمنطقتك"))) fail.push("the empty-map lines on a city piece: here he finds the gyms (AMMAN.md §6)");
// Musab, 2027-01-02 (SHADOW.md): the game is spoken of only when everybody can play it, and its coins are never money.
{
  const sf = path.join(ROOT, "data/app/stores.json");
  fail.push(...gameFails(all, brief, cfg.game, fs.existsSync(sf) ? J(sf) : null, new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10)));
  if (brief.feature === cfg.game?.name && !brief.game) fail.push(`feature ${brief.feature} needs brief.game`);
}
if (brief.music) fail.push("brief.music: no video has music (Musab, 2026-12-27)");
// Musab, 2026-12-07: never say anything about what a gym pays. Nothing about a gym's
// price, plan or a free listing is said: not free, not paid, not a price. Fighters' use stays free (FACTS).
{
  const GYMW = ["نادي", "اندي", "نوادي", "صاله", "صالات", "جيم", "اكاديمي", "مدرب", "كوتش", "hub", "gym", "club", "academy", "coach"];
  const FREEW = ["مجان", "ببلاش", "بلاش", "free", "gratuit", "بدون رسوم", "بدون اشتراك"];
  for (const line of all.split(/\n/)) {
    const L = norm(line);
    if (FREEW.some((f) => L.includes(norm(f))) && GYMW.some((g) => L.includes(norm(g)))) fail.push(`says something about gyms or coaches being free («${line.trim().slice(0, 60)}»): Musab 2026-12-07, never mention it`);
  }
}
// Musab, 2026-12-15 (HARD_RULES §4e): pieces that speak to the gym owner or the coach himself.
{
  const to = brief.speaks_to ?? "fighter";
  const isReel = !!script || /reel/.test(path.basename(path.resolve(dir)));
  if (!["fighter", "gym", "coach"].includes(to)) fail.push(`brief.speaks_to «${to}» is fighter, gym or coach`);
  if (to !== "fighter" && isReel) fail.push(`a reel speaks to the ${to === "gym" ? "gym owner" : "coach"}: pitches to owners skipped 69 to 80% as reels; make it a carousel, tile or Story set, or a fighter's-problem reel with the ${to} as the send (HARD_RULES §4e)`);
  // /apply only as sparr.world/apply, exactly, and only to a gym.
  for (const m of all.matchAll(/(?:sparr\.world)?\/apply[^\s،.)]*/gi)) {
    if (!/^sparr\.world\/apply$/i.test(m[0])) fail.push(`«${m[0]}»: the address is written exactly sparr.world/apply, no path or plan after it (HARD_RULES §4e)`);
    if (to !== "gym") fail.push(`sparr.world/apply on a piece that speaks to the ${to}: it is only for gym owners (speaks_to gym)`);
  }
  if (caption && to === "gym" && !/sparr\.world\/apply|@sparr\.world|ابعتلنا|ابعثلنا|راسلنا/i.test(caption)) fail.push("a gym piece: the caption's one ask is sparr.world/apply or the DM («ابعتلنا رسالة على @sparr.world»)");
  if (caption && to === "coach" && !/حوّ?ل حسابك|حول حسابك|@sparr\.world|ابعتلنا|ابعثلنا|راسلنا|switch/i.test(norm(caption) + caption)) fail.push("a coach piece: the caption's one ask is the switch («نزّل Sparr وحوّل حسابك لحساب مدرّب») or the DM");
  // A result is never promised, and Sparr is never a gym management system (Musab 2026-12-14).
  const PROMISE = ["رح نعبي", "بنعبي", "نعبيلك", "نضمن", "مضمون", "زباين اكثر", "زبائن اكثر", "عملاء اكثر", "دخل اضافي", "مصاري اكثر", "فلوس اكثر", "اربح", "رح تربح", "بتربح", "عموله", "نسبه من", "commission", "more clients", "more money", "guaranteed", "fill your", "earn "];
  const GMS = ["اداره الاعضاء", "اداره النادي", "نظام اداره", "اشتراكات الاعضاء", "front desk", "membership system", "gym management"];
  for (const p of [...PROMISE, ...GMS]) if (to !== "fighter" || brief.invite) { if (N.includes(norm(p))) fail.push(`a gym or coach piece says «${p}»: a promised result, money or gym management is never said (HARD_RULES §4e, FACTS 2026-12-15)`); }
}

// 2. People. Musab, 2026-11-29: "never mention amateurs, at all, only pros". The scene is small and he
//    is two fighters away from the people it would be about. So: no amateur fighter is ever named, no
//    club or gym is ever named, and a named person is a professional with a source that says so.
//    Corrected by him the same day: "my problem is not with amateur subject, its with the names only".
//    Amateur boxing as a subject is open; the words هاوي، هواة، amateur are allowed. Names are not.
//    He also never wants to approve anything, so a Jordanian fighter is not held: he is never named.
const NEG = ["خسر", "خساره", "فشل", "انهزم", "هزيمه", "لسا ما", "ما اخذ", "ما فاز", "ما جاب", "بدون ميداليه", "ولا ميداليه", "اقترب", "ضيع", "اضاع", "سقط", "انضرب", "lost", "failed", "never won", "no medal", "still hasn't", "choked", "came close"];
const known = people.known.filter((p) => p.names.some((n) => N.includes(norm(n))));
const named = [...(brief.people ?? []).map((p) => ({ ...p, from: "brief" })), ...known];
for (const p of named) {
  const names = p.names ?? [p.name];
  for (const n of names) {
    const nn = norm(n); let i = -1;
    while ((i = N.indexOf(nn, i + 1)) !== -1) {
      const around = N.slice(Math.max(0, i - 90), i + nn.length + 90);
      for (const g of NEG) if (around.includes(norm(g)) && !(p.deceased_or_historic && p.loss_is_the_lesson)) fail.push(`negative wording («${g}») within reach of the name «${n}»`);
    }
  }
  if (p.amateur || p.never) fail.push(`names ${names[0]}, who is never named (amateur, or on Musab's list)`);
  else if (p.from === "brief" && p.professional !== true) fail.push(`${names[0]} is not marked "professional": true in brief.people. Only professionals are named`);
  else if (p.from === "brief" && !/^https?:\/\//.test(p.professional_source ?? "")) fail.push(`${names[0]} has no professional_source URL (a page that shows the professional record)`);
  else if (p.jordanian || p.personal_distance_to_musab != null) fail.push(`names a Jordanian fighter (${names[0]}): no Jordanian fighter is named, Musab approves nothing`);
  if (p.minor) fail.push(`names a minor (${names[0]})`);
}
for (const o of [...(brief.orgs ?? []), ...(people.never_named_orgs ?? []).filter((n) => N.includes(norm(n)))]) fail.push(`names a club, gym, academy or federation («${typeof o === "string" ? o : o.name}»): none is ever named`);
if (brief.type === "news") {
  const src = (brief.sources ?? []).filter((s) => /^https?:\/\//.test(s.url ?? ""));
  const hosts = new Set(src.map((s) => new URL(s.url).hostname.replace(/^www\./, "")));
  if (hosts.size < 2) fail.push(`news needs two independent sources with URLs, found ${hosts.size}`);
  if (!brief.checked_on) fail.push("news brief has no checked_on date");
}
for (const f of brief.facts ?? []) if (!f.source) fail.push(`fact without a source: «${String(f.claim).slice(0, 60)}»`);

// 3. Nothing is written from zero. Every script and every post is built on the skeleton of a piece that
//    was posted and measured, named in brief.model, with the beats mapped one to one. Musab, 2026-11-29:
//    "never generate a script from zero because it will seem like ai".
const lib = (slug, f = "") => path.join(ROOT, "data/library", slug ?? "_", f);
const hookOf = (slug) => { try { return fs.readFileSync(lib(slug, "caption.txt"), "utf8").split(/\r?\n/)[0]; } catch { return ""; } };
const flat = (s) => norm(s ?? "").replace(/[^\p{L}\p{N}]/gu, "");
if (cfg.script?.model_required && !ownTake && (script || slides)) {
  const m = brief.model ?? {};
  if (!m.slug) fail.push("brief.model.slug is missing: name the posted piece this one is built on");
  else if (!fs.existsSync(lib(m.slug))) fail.push(`brief.model.slug «${m.slug}» is not a folder in data/library`);
  else {
    if (script && !fs.existsSync(lib(m.slug, "script.txt"))) fail.push(`the model «${m.slug}» has no script.txt: choose a model whose words are on file`);
    const meta = fs.existsSync(lib(m.slug, "meta.json")) ? J(lib(m.slug, "meta.json")) : {};
    if (meta.posted !== true) fail.push(`the model «${m.slug}» was never posted, so it was never measured`);
    if (!m.why || String(m.why).length < 40) fail.push("brief.model.why must say, with its numbers, why this piece is the one to build on");
  }
  const beats = brief.beats ?? [];
  if (beats.length < (cfg.script.model_min_beats ?? 5)) fail.push(`brief.beats maps ${beats.length} beats to the model; at least ${cfg.script.model_min_beats ?? 5} (each: the model's line, what it does, our line)`);
  for (const b of beats) if (!b.model_line || !b.ours || !b.job) { fail.push("a beat in brief.beats is missing model_line, job or ours"); break; }
  // Built on, not copied: no line of ours may be the model's line.
  if (script && m.slug && fs.existsSync(lib(m.slug, "script.txt"))) {
    const theirs = new Set(fs.readFileSync(lib(m.slug, "script.txt"), "utf8").split(/\r?\n/).map(flat).filter((l) => l.length > 24));
    const same = script.split(/\r?\n/).map(flat).filter((l) => theirs.has(l));
    if (same.length > 1) fail.push(`${same.length} lines are copied word for word from the model: keep its structure, write new lines`);
  }
}
// A hook is never used twice.
if (!ownTake && brief.hook_onscreen && fs.existsSync(lib(""))) {
  const mine = flat(brief.hook_onscreen);
  for (const slug of fs.readdirSync(lib(""))) if (path.resolve(lib(slug)) !== path.resolve(dir) && mine.length > 6 && flat(hookOf(slug)).startsWith(mine)) { fail.push(`the hook «${brief.hook_onscreen}» was already used by ${slug}`); break; }
}

// 4. Reel script shape. Length is the planner's decision (slot.target_seconds, carried in the brief);
//    the engine only refuses what the platforms or the voice budget cannot take.
if (script) {
  const w = words(script.replace(/\[[^\]]*\]/g, " "));
  const lines = script.split(/\r?\n/).filter((l) => l.trim());
  const hook = brief.hook_onscreen ?? lines[0];
  if (words(hook).length > 7) fail.push(`on-screen hook is ${words(hook).length} words, the limit is 7`);
  // "سبارينغ" (the sport) is fine in an opening; "Sparr" the app, "the app" and a place are not.
  const head = " " + norm(w.slice(0, Math.min(brief.city ? 8 : 25, w.length)).join(" ")).replace(/سبارينغ|سبارنغ|سبارنج|سبارينج/g, "") + " ";
  for (const bad of ["sparr", " سبار ", "تطبيق", " عمان ", "الاردن"]) if (head.includes(norm(bad))) fail.push(`the opening needs Sparr, the app or a place («${bad.trim()}»): a boxer in Cairo must stop for it`);
  const firstSparr = w.findIndex((x) => /sparr/i.test(x) || /^(ب|ع|ل|و)?سبار[.،؟!]?$/.test(norm(x)));
  const at = firstSparr === -1 ? null : firstSparr / w.length;
  const job = brief.job ?? (brief.class === "P" ? "convert" : "reach");
  if (!["reach", "convert", "activate", "identity"].includes(job)) fail.push(`brief.job is «${job}»; it is reach, convert, activate or identity`);
  if (job === "identity") {
    // DOCTRINE §4: the belief film. Sparr is the wordmark at the end and nothing before it.
    if (at != null && at < 0.8) fail.push(`an identity film names Sparr at ${Math.round(100 * at)}%; Sparr is the last line and the wordmark (DOCTRINE §4)`);
    if (!brief.creed_line) fail.push("an identity film carries brief.creed_line, one of the five lines of DOCTRINE §1");
    if (!Array.isArray(brief.hero_shots) || brief.hero_shots.length < 4) fail.push("an identity film names at least four hero shots in brief.hero_shots (DOCTRINE §4, The hero)");
    if (!Array.isArray(brief.mechanisms) || !brief.mechanisms.length) fail.push("an identity film names the mechanisms it uses in brief.mechanisms (DOCTRINE §3)");
  } else if (job === "reach") {
    // Measured: every reel that named Sparr early stayed under 1,500 reach.
    if (at != null && at < 0.55) fail.push(`a reach reel names Sparr at ${Math.round(100 * at)}% of the script; it enters once, late (after 55%)`);
    if (at == null) warn.push("Sparr is never named in the script");
  } else {
    // Measured: the reels that moved sign-ups most named Sparr after the
    // problem was felt and before the middle, then showed it in steps.
    if (at == null) fail.push(`a ${job} reel never names Sparr`);
    else if (at < 0.12) fail.push(`Sparr is named at ${Math.round(100 * at)}%: the fighter's problem comes first, even in a ${job} reel`);
    else if (at > 0.5) fail.push(`a ${job} reel names Sparr at ${Math.round(100 * at)}%; the average viewer has left by then. Name it before the middle`);
  }
  const est = w.length / wordsPerSecond(job); // measured: hand-built Fahad takes run 2.4 to 2.7 words a second; an identity film breathes
  const target = +brief.target_seconds || null;
  if (!ownTake) {
    if (!target) fail.push("brief.target_seconds is missing: the planner sets the length, the writer carries it");
    else if (Math.abs(est - target) > Math.max(8, target * 0.2)) fail.push(`about ${Math.round(est)}s of speech (${w.length} words) against a planned ${target}s`);
  }
  if (est < cfg.reel.min_seconds) fail.push(`about ${Math.round(est)}s of speech, under the ${cfg.reel.min_seconds}s floor`);
  if (est > cfg.reel.max_seconds + 5) fail.push(`about ${Math.round(est)}s of speech (${w.length} words), over ${cfg.reel.max_seconds}s`);
  if (script.replace(/\s/g, "").length > cfg.voice.max_characters) fail.push("script is over the ElevenLabs character budget for one take");
  if (/[ً-ْ]/.test(script) && (script.match(/[ً-ْ]/g).length > w.length * 0.5)) warn.push("heavy tashkeel: costs characters and can push the voice toward formal Arabic");
  // Pronunciation: every marked word in a posted script was said right by the voice. The same word
  // unmarked here is read the formal way (Musab, 2026-11-29, on the first engine reel).
  if (!ownTake) {
    const strip = (x) => x.replace(/[ً-ْـ]/g, "");
    const arWords = (t) => t.match(/[ء-ْ]+/g) ?? [];
    const lex = new Map(), plain = new Set();
    const lib = path.join(ROOT, "data/library");
    for (const d of fs.existsSync(lib) ? fs.readdirSync(lib) : []) {
      const f = path.join(lib, d, "script.txt");
      if (!fs.existsSync(f)) continue;
      for (const x of arWords(fs.readFileSync(f, "utf8"))) (/[ً-ْ]/.test(x) ? lex.set(strip(x), x) : plain.add(x));
    }
    const miss = [...new Set(arWords(script).filter((x) => !/[ً-ْ]/.test(x) && lex.has(x) && !plain.has(x)).map((x) => `${x} → ${lex.get(x)}`))];
    if (miss.length) warn.push(`pronunciation: written without the marks the posted scripts use, so the voice may read it formally: ${miss.join("، ")}`);
  }
  if (/[گچپڤ]/.test(script)) fail.push("a respelled word in script.txt: write it as it is spelled; engine/pronounce.mjs respells it for the voice (SCRIPT_VOICE.md)");
  for (const stiff of ["قلما", "ايها", "حيث ان", "لذلك يجب", "ان تقوم", "عليك ان", "ينبغي", "لا بد ان", "هل انت"]) if (norm(script).includes(stiff)) fail.push(`formal Arabic in the script («${stiff}»): write the words said in a gym`);
}

// 4b. Musab, 2026-12-07 (HARD_RULES §4b). Frame 0 rotates: five engine reels opened on the side-on ring and the
//     skip climbed from 32% to 45%. Checked only on pieces planned under the rule (brief.frame0 present). Before
//     the render it fails; once a reel.mp4 exists it only warns, so a finished reel is never held at publish.
if (brief.type === "reel" && brief.frame0) {
  const WORLDS = ["ring-overhead", "gym-floor", "pov", "close-object", "body-part", "face-off", "low-canvas", "walked-down", "ring-profile"];
  // At publish the queue holds post.json, not reel.mp4 (media lives in releases): "ready" means built.
  const rendered = fs.existsSync(path.join(dir, "reel.mp4")) || (() => { try { return ["ready", "posting"].includes(J(path.join(dir, "post.json")).status); } catch { return false; } })();
  const bad = (m) => (rendered ? warn : fail).push(m);
  const world = brief.frame0.world, me = String(brief.id ?? path.basename(dir)), myDate = me.slice(0, 10);
  if (!WORLDS.includes(world)) bad(`brief.frame0.world «${world}» is not one of ${WORLDS.join(", ")}`);
  else {
    const tryJ = (p) => { try { return J(p); } catch { return null; } };
    const rows = [], L = path.join(ROOT, "data/library"), Qd = path.join(ROOT, "data/queue");
    for (const d of fs.existsSync(L) ? fs.readdirSync(L) : []) { const m = tryJ(path.join(L, d, "meta.json")); if (m?.posted === true && /reel/.test(m.kind ?? d)) rows.push({ id: d, date: d.slice(0, 10), world: m.frame0_world ?? tryJ(path.join(L, d, "brief.json"))?.frame0?.world }); }
    for (const d of fs.existsSync(Qd) ? fs.readdirSync(Qd) : []) { const p = tryJ(path.join(Qd, d, "post.json")); if (p?.kind === "reel" && !["rejected", "held"].includes(p.status) && d !== me) rows.push({ id: d, date: p.date ?? d.slice(0, 10), world: p.frame0_world ?? tryJ(path.join(Qd, d, "brief.json"))?.frame0?.world }); }
    const before = rows.filter((r) => r.date < myDate && r.world).sort((x, y) => y.date.localeCompare(x.date));
    const last3 = before.slice(0, 3);
    if (last3.some((r) => r.world === world)) bad(`frame 0 «${world}» repeats one of the last three reels (${last3.map((r) => `${r.id}=${r.world}`).join(", ")}): the followers learn a frame and skip it`);
    if (world === "ring-profile" && before.slice(0, 4).some((r) => r.world === "ring-profile")) bad("frame 0 «ring-profile» opens at most one reel in five");
  }
  if (!brief.frame0.picture || String(brief.frame0.picture).length < 20) bad("brief.frame0.picture must say what is on screen in the first second");
}
// 4b2. 2026-12-19: the hook rotates too. After «A or B» passed the skip target, the planner made it every
//      hook: 7 of the 8 reels from 12-11 to 12-18 opened «X… ولا Y؟», skip crept from 37% to 45% and reach
//      fell from 22,617 to 3,726, the frame-0 fatigue of 12-07 again, in words. An «A or B» hook may open a
//      reel only if at most one of the three reels before it did.
if (brief.type === "reel" && !ownTake) {
  const isAB = (h) => { const x = norm(h ?? ""); return /\sولا\s/.test(" " + x + " ") && /[؟?]/.test(h ?? ""); };
  const mine = brief.hook_onscreen ?? (script ? script.split(/\r?\n/).find((l) => l.trim()) : "");
  if (isAB(mine)) {
    const tryJ = (p) => { try { return J(p); } catch { return null; } };
    const me = String(brief.id ?? path.basename(dir)), myDate = me.slice(0, 10);
    const rows = [], L = path.join(ROOT, "data/library"), Qd = path.join(ROOT, "data/queue");
    for (const d of fs.existsSync(L) ? fs.readdirSync(L) : []) { const m = tryJ(path.join(L, d, "meta.json")); if (m?.posted === true && /reel/.test(m.kind ?? d)) rows.push({ id: d, date: d.slice(0, 10), hook: tryJ(path.join(L, d, "brief.json"))?.hook_onscreen ?? hookOf(d) }); }
    for (const d of fs.existsSync(Qd) ? fs.readdirSync(Qd) : []) { const p = tryJ(path.join(Qd, d, "post.json")); if (p?.kind === "reel" && !["rejected", "held"].includes(p.status) && d !== me && !rows.some((r) => r.id.slice(0, 10) === d.slice(0, 10) && r.id.endsWith(d.slice(16)))) rows.push({ id: d, date: p.date ?? d.slice(0, 10), hook: tryJ(path.join(Qd, d, "brief.json"))?.hook_onscreen }); }
    const last3 = rows.filter((r) => r.date < myDate && r.hook).sort((x, y) => y.date.localeCompare(x.date)).slice(0, 3);
    const ab = last3.filter((r) => isAB(r.hook));
    const built = fs.existsSync(path.join(dir, "reel.mp4")) || (tryJ(path.join(dir, "post.json"))?.status === "ready");
    if (ab.length >= 2) (built ? warn : fail).push(`the hook «${mine}» is «A or B» and so were ${ab.map((r) => r.id).join(", ")}: at most one in four reels opens that way; open on his situation, a mistake, or the opponent (HARD_RULES §4b)`);
  }
}
// 2026-12-19 (HARD_RULES §7): a gym's class is a visit, never its schedule.
for (const re of [/جدول/, /برنامج\s*(ال)?(نادي|جيم)/, /(حصص|كلاسات)(ه|ها|هم)?\s*(هالاسبوع|هاد\s*الاسبوع|بالاسبوع|الاسبوع)/, /\b(schedule|timetable)\b/i]) { const m = norm(all).match(re); if (m) fail.push(`a gym's schedule («${m[0]}»): gyms keep no schedule on Sparr, a class is one visit. Say the pain it solves (HARD_RULES §7)`); }
// 2026-12-19 (HARD_RULES §6): nothing tied between two fighters.
{
  const planText = [JSON.stringify(brief), fs.existsSync(path.join(dir, "README.md")) ? fs.readFileSync(path.join(dir, "README.md"), "utf8") : ""].join("\n");
  const rendered = fs.existsSync(path.join(dir, "reel.mp4"));
  for (const re of [/\b(tether(ed)?|leash|tied together)\b/i, /\brope (tied|tying|joining|linking|connecting|stretched) (between )?(the )?(two|both|him|them|fighters|men|bodies)\b/i, /حبل\s*بين\s*(ال)?(لاعبين|اثنين|فايترز|شباب)/, /مربوطين/]) { const m = planText.match(re); if (m) (rendered ? warn : fail).push(`the plan ties two fighters together («${m[0]}»): nothing connects two bodies on screen (HARD_RULES §6)`); }
}
// 2026-12-19 (DOCTRINE §2): cool without ego. Never these labels for the viewer.
for (const re of [/(انت|إنت|انتا)\s*(وحش|اسطوره|ملك|الفا)/, /\balpha\b/i, /(الناس|معظم الناس|اغلب الناس)\s*(ضعاف|خوافين|كسالى|soft)/]) { const m = norm(all).match(re); if (m) fail.push(`an ego label or a sneer («${m[0]}»): praise the act, never the man's rank (DOCTRINE §2)`); }
if (brief.feature != null && brief.feature !== "") {
  if (!["coaching", "gyms-map", "groups", "shadow"].includes(brief.feature)) fail.push(`brief.feature «${brief.feature}» is not coaching, gyms-map, groups or shadow`);
  if ((brief.job ?? "") !== "convert") fail.push("a feature reel has job convert: the fighter's problem first, the feature as the answer");
}
// Musab, 2026-12-11 (HARD_RULES §4d): an invite is sent by the fighter to his coach or his gym's owner.
if (brief.invite != null && brief.invite !== "") {
  if (!["coach", "gym"].includes(brief.invite)) fail.push(`brief.invite «${brief.invite}» is coach, gym or null`);
  else if (caption) {
    const C = norm(caption);
    // The ask itself, not just the word: a send verb, then the coach or the owner, within a few words.
    const ask = brief.invite === "coach" ? /(ابعث|ابعت|ارسل|شارك|send)[^\n.]{0,24}(مدرب|كوتش|coach)/ : /(ابعث|ابعت|ارسل|شارك|send)[^\n.]{0,24}(صاحب\s*(ال)?(نادي|جيم|صاله)|owner)/;
    if (!ask.test(C)) fail.push(`a ${brief.invite} invite: the caption's one ask sends it to ${brief.invite === "coach" ? "his coach («ابعثها لمدرّبك»)" : "his gym's owner («ابعثها لصاحب ناديك»)"} (HARD_RULES §4d)`);
  }
  for (const re of [/(صار|صاروا|موجود|موجودين)\s*(هلا|هلأ|الحين|الان)?\s*(علي|ع)\s*(سبار|sparr)/i, /now on sparr/i]) { const m = norm(all).match(re); if (m) fail.push(`an invite announces that coaches or gyms are on Sparr («${m[0]}»): open on his week instead (HARD_RULES §4d)`); }
}
// Never a count of gyms or coaches, never a coach's price (FACTS.md).
for (const re of [/[0-9٠-٩]+\s*(نادي|نوادي|جيم|مدرب|مدربين|كوتش)/, /(نادي|جيم)\s*شريك/, /partner gyms?/i, /[0-9٠-٩]+\s*(gyms|coaches)/i]) { const m = withoutAllowedCount(all, brief.city).match(re); if (m) fail.push(`a count of gyms or coaches, or a partner gym («${m[0]}»): FACTS.md never says it`); }

// 5. Caption.
if (caption) {
  if (caption.length > 2200) fail.push(`caption is ${caption.length} characters (limit 2200)`);
  const tags = caption.match(/#[^\s#]+/g) ?? [];
  if (tags.length !== 5) fail.push(`caption has ${tags.length} hashtags, the standard is exactly 5`);
  for (const ask of ["اكتب بالتعليقات", "اكتبلنا", "شو رايك", "علق", "comment below", "tell us in the comments", "tag a friend", "منشن"]) if (norm(caption).includes(norm(ask))) fail.push(`caption asks for comments or tags («${ask}»): ask for one send to a named kind of person`);
  for (const beg of ["لايك", "تابعنا عشان", "ادعمنا", "share to support", "please like"]) if (norm(caption).includes(norm(beg))) fail.push(`caption begs («${beg}»)`);
  if (script && brief.hook_spoken && !norm(caption.split("\n")[0]).includes(norm(brief.hook_onscreen ?? "").slice(0, 12))) warn.push("caption line 1 is not the hook");
}
// 6. No source footnotes or data labels on screen.
for (const lbl of ["من بيانات sparr", "حسب بيانات", "المصدر:", "source:"]) if (norm(slides).includes(norm(lbl))) fail.push(`data label or source on a slide («${lbl}»): sources go in the caption`);

// The accent (Musab, 2026-12-01: not «هلا», not «ابعت», "more masculine"). A warning, not a fail, so a piece that was
// voiced before the rule is not held at publish; the script review refuses a new script that carries one.
{
  const t = norm(all), B = "(^|[^ء-ي])", E = "([^ء-ي]|$)", soft = [];
  for (const [bad, good] of [["ابعت", "ابعث"], ["هلا", "هسا"], ["هلق", "هسا"], ["ايمتي", "متى"], ["تاني", "ثاني"], ["تلات", "ثلاث"], ["تنتين", "ثنتين"], ["كتير", "كثير"], ["اكتر", "أكثر"], ["متل", "مثل"]])
    if (new RegExp(B + "[ولفب]?" + bad + (["هلا", "هلق", "متل"].includes(bad) ? E : "")).test(t)) soft.push(`${bad} → ${good}`);
  const notVerb = { test: (x) => /^و?(بين[ء-ي]*|بيت[ء-ي]*|بيوت[ء-ي]*|بيض|بيضا|بيع|بيانات|بيئه|بيمين[ء-ي]*|بيسار[ء-ي]*|بيد[هكي]?|بيدين|بيديك|بيروت|بيرمنغهام)$/.test(x) };
  const bi = [...new Set((t.match(/[ء-ي]+/g) ?? []).filter((x) => /^و?بي[ء-ي]{3,}$/.test(x) && !notVerb.test(x)))];
  if (bi.length) soft.push(`«بي» verbs (write «ب»: بوصل, not بيوصل): ${bi.join("، ")}`);
  if (soft.length) warn.push(`accent: soft city forms, write the Jordanian man's form (SCRIPT_VOICE.md, The language): ${soft.join("؛ ")}`);
}
const out = { piece: path.basename(dir), fail: [...new Set(fail)], hold: [...new Set(hold)], warn: [...new Set(warn)] };
// The social theme (standards/SOCIAL_THEME.md, 2026-12-07): every photograph is licensed, credited and
// never presented as a Sparr session; no frame from the mockup's free-stock set.
if (tilesSpec) {
  const photos = (tilesSpec.tiles ?? []).map((t) => t.photo).filter((f) => f && !String(f).startsWith("theme/"));
  const credits = brief.photos ?? [];
  const LIC = /^(cc0|cc by(-sa)? [0-9.]+|cc by(-sa)?|unsplash license|public domain|own|permission)$/i;
  for (const f of photos) {
    const c = credits.find((x) => x.file === f);
    if (!c) { fail.push(`photo ${f} has no entry in brief.photos ({file, author, licence, source_url})`); continue; }
    if (!c.author || !c.source_url || !LIC.test(String(c.licence ?? "").trim())) fail.push(`photo ${f}: author, source_url and a licence that allows it (CC0, CC BY, CC BY-SA, Unsplash License, public domain, own, permission) are all required`);
    if (/pexels\.com/i.test(c.source_url ?? "")) fail.push(`photo ${f} is from Pexels: the theme's own mockup used Pexels and Musab rejected those frames; choose another source`);
    if (tilesSpec.format !== "story" && c.author && !/^(own)$/i.test(c.licence) && !caption.includes(c.author)) fail.push(`photo ${f}: the caption must credit «${c.author}»`);
  }
  if (/جلس(ه|ة) (على|في) sparr|session on sparr/i.test(norm(caption)) && photos.length) warn.push("a photo piece talks about a session on Sparr: make sure no stock photo is presented as a real session");
  const n = (tilesSpec.tiles ?? []).filter((t) => t.layout === "photo" || t.layout === "question").reduce((m, t) => Math.max(m, (t.pins ?? []).length), 0);
  if (n > 5) fail.push(`${n} pins on one tile: at most five (theme)`);
}
// Musab's waiver (2026-12-19): post.json `waived` = [{ rule, by, on, why }]. A fail whose text contains
// `rule` becomes a warning for this one piece only. Only Musab waives; the record says who and why.
{
  const pj = read("post.json") ? JSON.parse(read("post.json")) : {};
  const wv = (pj.waived ?? []).filter((w) => w && w.rule && /musab/i.test(w.by ?? ""));
  out.fail = out.fail.filter((f) => { const w = wv.find((x) => f.includes(x.rule)); if (w) out.warn.push(`waived by ${w.by} ${w.on ?? ""}: ${f}`); return !w; });
}
fs.writeFileSync(path.join(dir, "lint.json"), JSON.stringify(out, null, 1) + "\n");
console.log(JSON.stringify(out, null, 1));
process.exit(out.fail.length ? 1 : out.hold.length ? 4 : 0);
