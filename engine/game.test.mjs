// node engine/game.test.mjs : nothing about the game before both stores have it, no coin is ever money, the week holds its shape.
import assert from "node:assert";
import fs from "node:fs";
import { atLeast, phaseOf, gameFails, planErrors } from "./game.mjs";
import { merge, iosVersion, androidVersion } from "./stores.mjs";
import { houseScore, setsToday } from "./shadow_day.mjs";

const game = JSON.parse(fs.readFileSync(new URL("./config.json", import.meta.url), "utf8")).game;
const live = { ios: "3.4.0", android: "3.4.0", live_since: "2027-01-05" }, half = { ios: "3.3.1", android: "3.4.0", live_since: null };

for (const [v, min, want] of [["3.4.0", "3.4.0", true], ["3.4.0 (64)", "3.4.0", true], ["3.10.0", "3.4.0", true], ["3.3.9", "3.4.0", false], ["4.0", "3.4.0", true], ["", "3.4.0", false], [null, "3.4.0", false]]) assert.equal(atLeast(v, min), want, `${v} >= ${min}`);
assert.equal(phaseOf(game, half, "2027-01-05"), "off");
assert.equal(phaseOf(game, null, "2027-01-05"), "off");
assert.equal(phaseOf({ ...game, enabled: false }, live, "2027-01-05"), "off");
assert.equal(phaseOf(game, { ...live, ios: "3.3.1" }, "2027-01-06"), "off", "a store that goes back stops it");
assert.equal(phaseOf(game, live, "2027-01-25"), "launch");
assert.equal(phaseOf(game, live, "2027-01-26"), "steady");

// The stores: live the day both have it, once; an unreadable store keeps its version.
assert.equal(merge({}, { ios: "3.3.1", android: "3.4.0" }, game, "2027-01-02").live_since, null);
assert.equal(merge(half, { ios: "3.4.0", android: null }, game, "2027-01-05").live_since, "2027-01-05");
assert.equal(merge({ ...live, min_version: "3.4.0" }, { ios: "3.4.1", android: "3.4.0" }, game, "2027-02-01").live_since, "2027-01-05");
assert.equal(merge({ ...live, min_version: "3.4.0" }, { ios: "3.4.1", android: "3.4.0" }, { ...game, min_version: "3.5.0" }, "2027-02-01").live_since, null, "a new version is a new launch");
assert.equal(iosVersion({ results: [{ version: "3.4.0" }] }), "3.4.0");
assert.equal(iosVersion({ results: [] }), null);
assert.equal(androidVersion('x,[[["3.4.0"]],[[[36'), "3.4.0");
assert.equal(androidVersion("<html>"), null);

// The words.
const b = (game_ask) => ({ game: "shadow", game_ask }), say = (t, brief, s = live) => gameFails(t, brief, game, s, "2027-01-06");
for (const [t, ask] of [["حدّث Sparr من المتجر", "update"], ["العبها بالمتصفح: sparr.world/vs/sparr", "play"], ["ابعثها لشريكك بالتمرين", "send"], ["نزّل Sparr", "get"], ["خصمك رمى. العبها.", "play"], ["اجمع عملات والبس قفازات زرقاء. جرّبها", "play"]])
  assert.deepEqual(say(t, b(ask)), [], `should pass: ${t}`);
for (const t of ["العبها واربح مصاري", "العبها، في جوائز", "العبها، العملات رح تدخّلك جلسات", "العبها، coins soon", "العبها وراهن صاحبك", "العبها، اللعبة إدمان", "العبها أونلاين ضد فايتر", "العبها، بتحسّن ردّة فعلك"])
  assert.ok(say(t, b("play")).length, `should fail: ${t}`);
assert.ok(say("العبها", b("play"), half).some((e) => /not live/.test(e)));
assert.ok(say("شوف اللعبة", b("play")).some((e) => /no line asks/.test(e)));
assert.ok(say("العبها", b("buy")).length);
assert.ok(say("اهزم خيال Sparr", {}).length, "the game without the field");
assert.deepEqual(say("ثلاث أخطاء بملاكمة الخيال قدّام المراية", {}), [], "shadow boxing is not the game");

// The week.
const slot = (date, kind, o = {}) => ({ id: `${date}-${kind}`, date, kind, status: "planned", game: "shadow", game_ask: "play", ...(kind === "reel" ? { job: "convert", feature: "shadow" } : {}), ...o });
const week = (a) => [slot(a[0], "reel"), slot(a[1], "story", { game_ask: "update" }), slot(a[2], "story"), slot(a[3], "carousel")];
const good = [...week(["2027-01-07", "2027-01-08", "2027-01-09", "2027-01-10"]), ...week(["2027-01-14", "2027-01-15", "2027-01-16", "2027-01-17"])];
assert.deepEqual(planErrors(good, "2027-01-06", game, live), []);
assert.deepEqual(planErrors([], "2027-01-06", game, half), [], "nothing is asked for before it is live");
assert.equal(planErrors(good, "2027-01-06", game, half).length, 8, "and nothing may be planned");
assert.ok(planErrors([], "2027-01-06", game, live).length);
assert.ok(planErrors([...good, slot("2027-01-11", "reel")], "2027-01-06", game, live).some((e) => /2 game reels/.test(e)));
assert.ok(planErrors([...good, slot("2027-01-11", "story"), slot("2027-01-12", "story")], "2027-01-06", game, live).some((e) => /at most 5/.test(e)));
assert.ok(planErrors(good.map((s) => ({ ...s, game_ask: "play" })), "2027-01-06", game, live).some((e) => /asks for the update/.test(e)));
assert.ok(planErrors([...good.slice(1), slot("2027-01-07", "reel", { job: "reach" })], "2027-01-06", game, live).some((e) => /job convert/.test(e)));
assert.deepEqual(planErrors([slot("2027-03-03", "story"), slot("2027-03-10", "story")], "2027-03-01", game, live), [], "steady is light");
assert.deepEqual(planErrors([], "2027-01-06", undefined, null), []);

// The day's score: Sparr's own shadow only.
const page = (name) => `self.__next_f.push([1,"{\\"shadow\\":{\\"name\\":\\"${name}\\",\\"photo\\":\\"\\",\\"score\\":36,\\"seed\\":2008346388,"])`;
assert.equal(houseScore(page("")), 36);
assert.equal(houseScore(page("Somebody")), null);
assert.equal(houseScore("<html></html>"), null);
assert.equal(setsToday(0, 0), 0); assert.equal(setsToday(3, 0), 1); assert.equal(setsToday(1, 1), 2);
console.log("game: ok");
