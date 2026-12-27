// The voice text changes sounds, never words: node engine/pronounce.test.mjs
import assert from "node:assert";
import { toVoice, isGaf } from "./pronounce.mjs";
const lex = { gaf: { prefix: "(?:و|ف)?(?:ال|بال|عال|لل|هال|ب|ل|ع)?", stems: ["قبل", "قدام(?:ك|ه)?", "قدامي(?:ه)?", "[يتن]?لاقي(?:ها)?", "يوقف", "واقف"] }, words: { "جولة": "جُوله" } };
const v = (t) => toVoice(t, lex);
assert.equal(v("قبل الجرس،"), "گبل الجرس،");
assert.equal(v("إيده القدّامية."), "إيده الگدّامية.");
assert.equal(v("وتلاقيها فاضية"), "وتلاگيها فاضية");
assert.equal(v("من التطبيق. القاعدة:"), "من التطبيق. القاعدة:", "a word outside the list keeps its ق");
assert.equal(v("جولة... وحدة"), "جُوله... وحدة");
assert.equal(v("النفسُ دايماً"), "النفس دايماً", "case endings go, tanween fath stays");
assert.equal(v("Sparr. [pause]\n\nقبل"), "Sparr. [pause]\n\nگبل");
assert.ok(!isGaf("مستقبل", lex));
const s = "قبل ما توصل، واقف قدّامك... جولة!\nثاني سطر";
assert.equal(v(s).split(/\s+/).length, s.split(/\s+/).length, "word for word");
console.log("pronounce: ok");
