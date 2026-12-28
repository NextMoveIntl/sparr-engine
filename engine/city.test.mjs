// node engine/city.test.mjs : the false claims fail, the city lines pass, the week holds its shape.
import assert from "node:assert";
import { claimFails, withoutAllowedCount, planErrors, wordsPerSecond } from "./city.mjs";
for (const bad of ["كل نوادي عمّان على Sparr", "كل نادي بعمّان على الخريطة", "كل فايتر سمع عن Sparr", "كل الفايترز بيعرفوا سبار", "الكل بحب Sparr", "Every gym in Amman is on Sparr", "every fighter has heard of it", "نوادي عمّان انضمّت لـ Sparr"])
  assert.ok(claimFails(bad).length, `should fail: ${bad}`);
for (const ok of ["بدّك سبارينغ بعمّان؟ افتح Sparr.", "تطبيق فايترز عمّان.", "نوادي القتال بعمّان على خريطة وحدة.", "٧٠ نادي قتال بعمّان على الخريطة.", "سمعت عن Sparr؟", "كل نادي جديد، جولة جديدة.", "كل لاعب مكتوب وزنه، وكم بعيد عنك.", "كل واحد على الحيط كان جديد يوم.", "النوادي القريبة منك على نفس الخريطة", "وكل سبارينغ بعلّمك"])
  assert.deepEqual(claimFails(ok), [], `should pass: ${ok}`);
assert.ok(!/٧٠/.test(withoutAllowedCount("٧٠ نادي قتال", "amman")));
assert.ok(/٧٠/.test(withoutAllowedCount("أكثر من ٧٠ نادي قتال", "amman")));
assert.ok(/١٧٠/.test(withoutAllowedCount("١٧٠ نادي قتال", "amman")));
assert.ok(/٧٠/.test(withoutAllowedCount("٧٠ نادي قتال", null)));
assert.ok(/٩٠/.test(withoutAllowedCount("أكثر من ٩٠ نادي", "amman")));
assert.equal(Math.round(72 / wordsPerSecond("identity")), 45);
const city = { name: "amman", from: "2026-12-29", gyms_contacted: false, per_week: { reels: 1, stories: 2, feed: 1 } };
const wk = (d0) => [{ id: "r", kind: "reel", job: "identity" }, { id: "s1", kind: "story" }, { id: "s2", kind: "story" }, { id: "c", kind: "carousel" }].map((s, i) => ({ ...s, id: d0 + s.id, status: "planned", city: "amman", date: `2027-01-${String(d0 + i).padStart(2, "0")}` }));
const good = [...wk(2), ...wk(9)];
assert.deepEqual(planErrors(good, "2027-01-01", city), []);
assert.ok(planErrors(good.filter((s) => s.kind !== "reel"), "2027-01-01", city).some((e) => /no amman reel/.test(e)));
assert.ok(planErrors([...good, { ...good[0], id: "x", date: "2027-01-05" }], "2027-01-01", city).some((e) => /two amman reels/.test(e)));
const owner = { id: "g", kind: "image", status: "planned", city: "amman", speaks_to: "gym", date: "2027-01-05" };
assert.ok(planErrors([...good, owner], "2027-01-01", city).some((e) => /owner/.test(e)));
assert.deepEqual(planErrors([...good, owner], "2027-01-01", { ...city, gyms_contacted: true }), []);
// The same plan must hold on every day it is read, not only on the day it was written.
for (const day of ["2027-01-01", "2027-01-02", "2027-01-03"]) assert.ok(!planErrors([{ ...good[0], date: "2027-01-02" }, { ...good[0], id: "y", date: "2027-01-10" }], day, city).some((e) => /reel/.test(e)), day);
assert.deepEqual(planErrors([], "2027-01-01", undefined), []);
console.log("city: ok");
