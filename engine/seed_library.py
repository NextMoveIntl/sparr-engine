"""One-off: build data/library/ from the hand-built reels on Musab's laptop.

For every folder under SPARR/Assets/instagram/<date>/(reel-*|post-*|carousel-*) copy the text that
explains the piece (script, caption, word timings, build notes) and link it to its Instagram post by
Amman date. Media files are not copied. Safe to re-run; analysis.md is never overwritten.
"""
import json, re, shutil, sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
SRC = Path(r"C:\Users\USER\Stuff\SPARR\Assets\instagram")
LIB = ROOT / "data" / "library"
MEDIA = ROOT / "data" / "media"

# Amman post time -> (name, seconds, class). Kept from scripts/instagram-reel-table.py.
# K boxing knowledge/technique, S boxing story/fact, P fighter's problem (app as the answer),
# A about Sparr/app/network, T early type/tag reels.
R = {
 "2026-11-23": ("pressure fighter (opponent keeps coming)", 91.0, "K", "SparrPressReel", "Fahad"),
 "2026-11-21": ("light or hard sparring", 104.4, "K", "SparrLightReel", "Fahad"),
 "2026-11-10": ("night (post the night before)", 48.0, "A", "SparrNightReel", "Fahad"),
 "2026-11-08": ("footwork: 3 mistakes", 80.0, "K", "SparrFootworkReel", "Abdullah"),
 "2026-11-07": ("amateur vs pro", 124.6, "K", "SparrProAmReel", "Mansour"),
 "2026-11-05": ("remember the sparring app?", 59.4, "A", "SparrRememberReel", "Jeddawi"),
 "2026-11-04": ("vs southpaw: 3 things", 76.6, "K", "SparrSouthpawReel", None),
 "2026-11-02": ("five details", 128.8, "K", "SparrDetailsReel", "Mansour"),
 "2026-10-29": ("who starts? (waiting room)", 48.0, "P", "SparrWaitReel", None),
 "2026-10-27": ("reach: Loma vs Walters", 80.4, "K", "SparrReachReel", "Mazen"),
 "2026-10-19": ("near you in Amman", 66.8, "A", "SparrNearReel", None),
 "2026-10-14": ("gloves: 3 facts", 51.5, "K", "SparrGlovesReel", None),
 "2026-10-09": ("five mistakes", 62.9, "K", "SparrFiveReel", "Mazen"),
 "2026-10-07": ("three stances", 106.0, "K", "SparrStancesReel", "Farah"),
 "2026-10-05": ("Sparr 3 rebuilt", 25.0, "A", "SparrV3Reel", None),
 "2026-10-02": ("Ring IQ: who is he?", 60.0, "S", "SparrRingIQReel", None),
 "2026-09-27": ("pin your gym", 46.4, "A", "SparrPinReel", None),
 "2026-09-23": ("EN explainer", 110.5, "A", "SparrExplainReelEN", None),
 "2026-09-17": ("#16 most important drill", 71.4, "K", "SparrRankReel", None),
 "2026-09-15": ("don't download Sparr alone", 54.7, "A", "SparrAloneReel", None),
 "2026-09-13": ("UFC 1993", 51.6, "S", "SparrFightersReel", None),
 "2026-09-12": ("#13 same four guys", 80.0, "P", "SparrExplainReel", None),
 "2026-09-10": ("every skill has a machine", 38.1, "P", "SparrFootReel", None),
 "2026-09-09": ("Cuba", 33.9, "S", "SparrSchoolsReel", None),
 "2026-09-08": ("this isn't progress (city)", 19.9, "P", "SparrCityReel", None),
 "2026-09-02": ("Brave collab", 15.1, "A", "SparrBraveReel", None),
 "2026-08-30": ("how it works", 17.7, "A", "SparrHowReel", None),
 "2026-08-28": ("the bag doesn't hit back", 16.0, "P", "SparrPartnerReel", None),
 "2026-08-15": ("Arabic launch (flip)", None, "A", "SparrFlipReel", None),
 "2026-08-13": ("every gym has these three", None, "T", "SparrPickReel", None),
 "2026-08-10": ("every gym has one", None, "T", "SparrTagReel", None),
 "2026-08-09": ("launch: gym chat 200", 17.5, "A", "SparrLaunchReel", None),
}

media = [json.loads(p.read_text(encoding="utf-8")) for p in MEDIA.glob("*.json")]
by_day = {}
for m in media:
    by_day.setdefault((m["posted_amman"][:10], m["kind"]), []).append(m)

KEEP = ["script.txt", "script_marked.txt", "aligned.json", "caption.txt", "CAPTIONS.txt", "README.md", "README.txt", "BRIEF.md", "HANDOFF.md"]
made = 0
for folder in sorted(SRC.glob("*/*")):
    if not folder.is_dir() or folder.parent.name in ("reads",) or folder.name.startswith("_"):
        continue
    if not re.match(r"(reel|post|carousel|about)", folder.name):
        continue
    day = folder.parent.name
    kind = "reel" if folder.name.startswith("reel") else "carousel"
    out = LIB / f"{day}_{folder.name}"
    out.mkdir(parents=True, exist_ok=True)
    for name in KEEP:
        for cand in (folder / name, folder / "build" / name):
            if cand.exists() and cand.stat().st_size < 400_000:
                shutil.copyfile(cand, out / name)
                break
    meta_p = out / "meta.json"
    meta = json.loads(meta_p.read_text(encoding="utf-8")) if meta_p.exists() else {}
    meta.update({"slug": out.name, "kind": kind, "made_by": "musab+claude (live session)", "posted": day != "unscheduled"})
    if kind == "reel" and day in R:
        name, dur, cls, comp, voice = R[day]
        meta.update({"name": name, "duration_s": dur, "class": cls, "composition": comp, "voice": voice})
    hit = by_day.get((day, kind), [])
    if len(hit) == 1:
        meta["media_id"] = hit[0]["id"]
        meta["permalink"] = hit[0]["permalink"]
        mp = MEDIA / f"{hit[0]['id']}.json"
        rec = json.loads(mp.read_text(encoding="utf-8")); rec["library"] = out.name
        mp.write_text(json.dumps(rec, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        if not (out / "caption.txt").exists():
            (out / "caption.txt").write_text(hit[0]["caption"], encoding="utf-8")
    elif len(hit) > 1:
        meta["media_candidates"] = [h["id"] for h in hit]
    meta_p.write_text(json.dumps(meta, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    made += 1
    print(f"{out.name:55} {'->' + meta.get('media_id', '') if meta.get('media_id') else ('?? ' + str(len(hit)) + ' posts that day') if day != 'unscheduled' else 'unposted'}")

# Posts on Instagram with no library folder: make a stub so nothing is invisible to the analyst.
linked = {json.loads(p.read_text(encoding='utf-8')).get("media_id") for p in LIB.glob("*/meta.json")}
for m in media:
    if m["id"] in linked or m.get("library"):
        continue
    day = m["posted_amman"][:10]
    out = LIB / f"{day}_{m['kind']}-{m['id'][-6:]}"
    out.mkdir(parents=True, exist_ok=True)
    (out / "caption.txt").write_text(m["caption"], encoding="utf-8")
    meta = {"slug": out.name, "kind": m["kind"], "media_id": m["id"], "permalink": m["permalink"], "posted": True, "made_by": "unknown (no local folder)", "stub": True}
    if m["kind"] == "reel" and day in R:
        name, dur, cls, comp, voice = R[day]
        meta.update({"name": name, "duration_s": dur, "class": cls, "composition": comp, "voice": voice})
    (out / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    mp = MEDIA / f"{m['id']}.json"
    rec = json.loads(mp.read_text(encoding="utf-8")); rec["library"] = out.name
    mp.write_text(json.dumps(rec, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"stub {out.name}")
print(made, "folders")
