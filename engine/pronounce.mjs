#!/usr/bin/env node
// What the voice is sent, made from what the script says (standards/PRONUNCIATION.json). One word in, one
// word out, so the timings map back onto the script and the captions never show a respelling.
//
//   node engine/pronounce.mjs <script.txt>     print the text the voice will receive
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = path.join(ROOT, "standards/PRONUNCIATION.json");
export const loadLexicon = (f = FILE) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : { words: {}, gaf: { prefix: "", stems: [] } });

const MARKS = /[\u064B-\u0652\u0640]/g;
const bare = (w) => w.replace(MARKS, "");
const fold = (w) => bare(w).replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
export const isGaf = (word, lex) => lex.gaf.stems.length > 0 && new RegExp(`^${lex.gaf.prefix}(?:${lex.gaf.stems.join("|")})$`).test(fold(word));

export function sayWord(token, lex) {
  const m = token.match(/^([^\u0621-\u0652]*)([\u0621-\u0652]+)(.*)$/su);
  if (!m) return token;
  let [, pre, w, post] = m;
  const known = lex.words?.[bare(w)];
  if (known) w = known;
  // A spoken word has no case ending: a vowel or tanween on the last letter is what makes it formal.
  w = w.replace(/[\u064C\u064D\u064E\u064F\u0650]+$/u, "");
  if (isGaf(w, lex)) w = w.replace(/ق/g, "گ");
  return pre + w + post;
}
export const toVoice = (text, lex = loadLexicon()) => text.split(/(\s+)/).map((t) => (/^\s*$/.test(t) ? t : sayWord(t, lex))).join("");

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) { console.error("usage: pronounce.mjs <script.txt>"); process.exit(2); }
  console.log(toVoice(fs.readFileSync(process.argv[2], "utf8")));
}
