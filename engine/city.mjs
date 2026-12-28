// The city layer (standards/AMMAN.md, Musab 2026-12-27): what may be claimed, and how much of a week is
// about the city. Pure functions, used by lint.mjs and queue.mjs; tested by city.test.mjs.
const norm = (s) => (s ?? "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").toLowerCase();

// An identity film breathes: about 1.6 words a second (DOCTRINE §4). Everything else runs at the measured 2.55.
export const wordsPerSecond = (job) => (job === "identity" ? 1.6 : 2.55);

const GYM = "(?:نوادي|النوادي|نادي|الاندي?ه|اندي?ه|جيمات|الجيمات|جيم)";
const FALSE_CLAIMS = [
  [new RegExp(`(?:^|[^ء-ي])(?:و)?(?:كل|جميع)\\s+${GYM}[^\\n.؟?!]{0,30}(?:sparr|سبار(?!ي)|الخريطه|عمان|الاردن)`), "every gym"],
  [/(?:^|[^ء-ي])(?:و)?(?:كل|جميع)\s+(?:ال)?(?:فايتر|فايترز|ملاكم|ملاكمين|لاعب|لاعبين|شباب|ناس|عمان|الاردن)[^\n.؟?!]{0,30}(?:سمع|بعرف|يعرف|بحب|بستخدم|عندهم|علي\s+(?:sparr|سبار(?!ي)))/, "every fighter knows, loves or uses it"],
  [/(?:الكل|كلهم|الجميع)\s+[^\n.؟?!]{0,20}(?:sparr|سبار(?!ي))/, "everyone"],
  [/\b(?:every|all)\s+(?:the\s+)?(?:gyms?|fighters?|clubs?)\b[^\n.?!]{0,40}\b(?:sparr|map|heard|amman|jordan)\b/i, "every gym or fighter"],
  [/\beveryone\b[^\n.?!]{0,20}\bsparr\b/i, "everyone"],
  [new RegExp(`${GYM}[^\\n.؟?!]{0,20}(?:انضم|انضمت|انضموا|شركاء|شريك|اختار|اختارت|وثق|بتستخدم|معنا)`), "a gym joined, chose or uses Sparr"],
];
export function claimFails(text) {
  const t = norm(text), out = [];
  for (const [re, what] of FALSE_CLAIMS) { const m = t.match(re); if (m) out.push(`claims ${what} («${m[0].trim()}»): not true yet, and the first gym owner who reads it can check (AMMAN.md §4)`); }
  return out;
}
// The one count of gyms that is said, on a city piece only: exactly 70 since 2026-12-28, so «more than 70» fails. Removed before lint looks for forbidden counts.
export const withoutAllowedCount = (text, city) => (city === "amman" ? text.replace(/(?<![0-9٠-٩])(?<![أا]كثر من\s*)(?:٧٠|70)\s*(?:نادي|جيم)/g, "") : text);

export function planErrors(slots, today, city) {
  if (!city?.name) return [];
  const err = [], add = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  for (const s of slots) {
    if (s.city != null && s.city !== city.name) err.push(`${s.id}: city «${s.city}» is ${city.name} or null`);
    if (s.city && s.kind === "reel" && s.status === "planned" && s.job !== "identity" && !(s.job === "convert" && s.feature === "gyms-map")) err.push(`${s.id}: a city reel is an identity film or a convert reel with feature gyms-map (AMMAN.md §5)`);
    if (s.city && s.speaks_to === "gym" && !city.gyms_contacted) err.push(`${s.id}: speaks to an owner in ${city.name} before Musab has messaged the gyms (config city.gyms_contacted)`);
  }
  for (const [lo, hi] of [[1, 7], [8, 14]]) {
    if (add(today, hi) < add(city.from, 6)) continue; // a window that starts before the plan did
    const win = slots.filter((s) => s.city === city.name && s.date >= add(today, lo) && s.date <= add(today, hi));
    const n = (f) => win.filter(f).length, when = `${add(today, lo)} to ${add(today, hi)}`;
    const stories = n((s) => s.kind === "story"), feed = n((s) => !["reel", "story"].includes(s.kind));
    if (stories < city.per_week.stories) err.push(`${stories} ${city.name} Story sets for ${when}; at least ${city.per_week.stories} (AMMAN.md §5)`);
    if (feed < city.per_week.feed) err.push(`${feed} ${city.name} feed pieces for ${when}; at least ${city.per_week.feed} (AMMAN.md §5)`);
  }
  // One reel a week, read as spacing, so the rule holds on any day it is run: never two inside five days,
  // never ten days without one.
  const reels = slots.filter((s) => s.city === city.name && s.kind === "reel" && s.status !== "rejected").map((s) => s.date).sort();
  const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  for (let i = 1; i < reels.length; i++) if (days(reels[i - 1], reels[i]) < 5) err.push(`two ${city.name} reels ${days(reels[i - 1], reels[i])} days apart (${reels[i - 1]}, ${reels[i]}); at least 5, one a week (AMMAN.md §5)`);
  if (add(today, 9) >= add(city.from, 6)) for (const [lo, hi] of [[1, 9], [6, 14]]) if (!reels.some((d) => d >= add(today, lo) && d <= add(today, hi))) err.push(`no ${city.name} reel from ${add(today, lo)} to ${add(today, hi)}; one a week (AMMAN.md §5)`);
  return err;
}
