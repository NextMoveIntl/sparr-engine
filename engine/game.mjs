// The game layer (standards/SHADOW.md, Musab 2027-01-02): when Shadow may be spoken about, what may be
// said, and how much of a week is about it. Pure functions, used by lint.mjs, queue.mjs, shadow_day.mjs
// and table.mjs; tested by game.test.mjs.
const norm = (s) => (s ?? "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").toLowerCase();
const add = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);

/** «3.4.0 (64)» and «3.4» both read as versions; anything else is below every version. */
export function atLeast(version, min) {
  const p = (v) => (String(v ?? "").match(/^\s*(\d+)\.(\d+)(?:\.(\d+))?/) ?? []).slice(1).map((x) => +(x ?? 0));
  const a = p(version), b = p(min);
  if (!a.length || !b.length) return false;
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return true;
}

/** off: not on both stores, or switched off. launch: the first weeks. steady: after. */
export function phaseOf(game, stores, today) {
  if (!game?.enabled || !stores?.live_since) return "off";
  if (!atLeast(stores.ios, game.min_version) || !atLeast(stores.android, game.min_version)) return "off";
  return today < add(stores.live_since, game.launch_days) ? "launch" : "steady";
}

// Each piece asks for one thing. `update` is for people who have the app, `get` for people who do not.
const ASKS = {
  update: [/حد[ثّ]+\s*(?:ال)?(?:sparr|سبار|تطبيق)/, /\bupdate\b/],
  play: [/sparr\.world\/vs\/sparr/, /(?:العب|جرب)(?:ها|ه)?(?:[^ء-ي]|$)/],
  send: [/(?:ابعث|ارسل)(?:ها|ه|لها|له)?\s/, /تحد[يى]\s/],
  get: [/نز[لّ]+\s*(?:sparr|سبار)/],
};
const MENTION = [/sparr\.world\/vs\//, /لعبه\s*(?:ال)?خيال/, /خيال\s*(?:sparr|سبار(?!ي))/, /\bsparr'?s shadow\b/];
const NEVER = [
  [/مصاري|فلوس|دينار|دولار|نقود|جائزه|جوائز|\b(?:cash|money|prizes?|rewards?)\b/, "money or a prize"],
  [/(?:عملات|العملات|كوينز|\bcoins?\b)[^\n]{0,60}(?:قريب|لاحقا|رح |بدل|استبدل|رصيد|خصم على|تدخل|اشتراك|ادفع|\bsoon\b|\blater\b|\bcredit\b|\bredeem\b|\bdiscount\b|\bentry\b)/, "what coins will buy one day"],
  [/راهن|رهان|مراهن|\bbet(?:s|ting)?\b/, "betting"],
  [/ادمان|مدمن|بتدمن|\baddict/, "addiction"],
  [/اونلاين|لايف ضد|\bonline\b|\breal[- ]time\b/, "a live opponent: it is a recorded round"],
  [/(?:بتحسن|بحسن|بيحسن|بتقوي|بقوي|بتسرع|بسرع|بتطور|بطور|improves?|trains?)\s[^\n]{0,20}(?:رده فعل|رد فعل|سرعه|عينك|عيونك|reflex|reaction)/, "that it makes him faster: nobody measured it"],
];

/** Why a piece may not go out because of what it says about the game. */
export function gameFails(text, brief, game, stores, today) {
  const t = norm(text), out = [];
  if (!brief.game) {
    const m = MENTION.map((re) => t.match(re)).find(Boolean);
    return m ? [`speaks about the game («${m[0]}») and brief.game is not set (SHADOW.md §4)`] : [];
  }
  if (brief.game !== game?.name) return [`brief.game «${brief.game}» is ${game?.name} or null`];
  if (phaseOf(game, stores, today) === "off") out.push(`a game piece, and ${game.min_version} is not live on both stores (App Store ${stores?.ios ?? "?"}, Google Play ${stores?.android ?? "?"}): half the people it reaches could not play (SHADOW.md §1)`);
  for (const [re, what] of NEVER) { const m = t.match(re); if (m) out.push(`a game piece says ${what} («${m[0].trim()}») (SHADOW.md §4)`); }
  const ask = ASKS[brief.game_ask];
  if (!ask) out.push(`brief.game_ask «${brief.game_ask}» is ${Object.keys(ASKS).join(", ")}`);
  else if (!ask.some((re) => re.test(t))) out.push(`game_ask is ${brief.game_ask} and no line asks for it (SHADOW.md §3)`);
  return out;
}

/** What the plan gets wrong about the game: too early, too little, too much. */
export function planErrors(slots, today, game, stores) {
  if (!game?.name) return [];
  const err = [], mine = slots.filter((s) => s.game), phase = phaseOf(game, stores, today);
  for (const s of mine) {
    if (s.status !== "planned") continue;
    if (s.game !== game.name) err.push(`${s.id}: game «${s.game}» is ${game.name} or null`);
    if (!ASKS[s.game_ask]) err.push(`${s.id}: game_ask «${s.game_ask}» is ${Object.keys(ASKS).join(", ")} (SHADOW.md §3)`);
    if (s.kind === "reel" && !(s.job === "convert" && s.feature === game.name)) err.push(`${s.id}: a game reel has job convert and feature ${game.name} (SHADOW.md §5)`);
    if (s.speaks_to && s.speaks_to !== "fighter") err.push(`${s.id}: a game piece speaks to the fighter`);
    if (phase === "off") err.push(`${s.id}: the game is not live on both stores yet; plan nothing about it (SHADOW.md §1)`);
  }
  for (const s of slots) if (s.feature === game.name && !s.game) err.push(`${s.id}: feature ${game.name} needs "game": "${game.name}"`);
  if (phase === "off") return err;
  for (const [lo, hi] of [[1, 7], [8, 14]]) {
    const from = add(today, lo), to = add(today, hi), when = `${from} to ${to}`;
    // A week is held to the rules of the phase it starts in.
    const want = game[phaseOf(game, stores, from)], win = mine.filter((s) => s.date >= from && s.date <= to);
    const n = { reels: win.filter((s) => s.kind === "reel").length, stories: win.filter((s) => s.kind === "story").length };
    n.feed = win.length - n.reels - n.stories;
    for (const k of ["reels", "stories", "feed"]) if (n[k] < want[k]) err.push(`${n[k]} game ${k} for ${when}; at least ${want[k]} (SHADOW.md §5)`);
    if (n.reels > 1) err.push(`${n.reels} game reels for ${when}; at most one a week (SHADOW.md §5)`);
    if (win.length > want.max) err.push(`${win.length} game pieces for ${when}; at most ${want.max}, the account is about fighters (SHADOW.md §5)`);
    if (want.update && !win.some((s) => s.game_ask === "update")) err.push(`no game piece asks for the update for ${when}; one a week while it is new (SHADOW.md §5)`);
  }
  return err;
}
