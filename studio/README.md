# remotion-playground

inside this repo — never a new project. Remotion 4.x + Three.js, $0, all real
geometry.

```console
npm i           # install
npm run dev     # preview at localhost:3000
npx remotion render <CompositionId> out/<name>.mp4 --codec=h264 --crf=17
npx remotion still <CompositionId> out/<name>.png
```

## Where output goes

`out/` is **gitignored scratch and gets emptied.** Nothing finished lives here.
A render that matters is filed under the project it belongs to, the same day:

| For | Goes to |
|---|---|
| Sparr, tied to a publish date | `Stuff\SPARR\Assets\instagram\<YYYY-MM-DD>\` |
| Sparr, no date | `Stuff\SPARR\Assets\video\` |

Frame-checks (`f120.png`, `pr_340.png`, and friends) are disposable — they are
reproducible with one `remotion still` call and should never be filed anywhere.

## Compositions

Registered in `src/Root.tsx`. Newest first.

| ID | What | Notes |
|---|---|---|
| `SparrV3Reel` / `SparrV3Cover` | 3.0 announcement, 25s — before/after wipe + five changes, synthesised SFX | **conversion**: get people to update and open the app |
| `SparrHowReel` / `SparrHowCover` | reel #8 — the product loop as a sketch | **conversion** content: shows app UI on purpose. Judge on link taps and saves |
| `SparrPartnerReel` / `SparrPartnerCover` | reel #7 — Arabic VO, "الكيس ما بيرد" | 16s, burned-in Arabic, VO+music mixed in. The reference for the current look |
| `SparrFlipReel` | Arabic UI announcement | conversion |
| `SparrPickReel`, `SparrTagReel` | audience reels, no app UI | pre-2026-08-28 palette |
| `SparrLaunchReel` | the launch reel | feature-led; ~520 reach, ~1 follow |
| `SparrTrailer` | 16:9 trailer | **stale** — still says "iOS Coming Soon" |
| `SparrStory` | story-format promo | posted 2026-08-07 |

## `public/`

Render inputs only — footage, audio, fonts, UI plates, marks. It is deliberately
self-contained so a render never touches the network.

- `reel-ar/` — ten licensed Pexels clips, Alexandria (vendored), `mix.wav`
- `reel-how/` — three clips, `mix.wav`, UI plates
- `screens/` — the **privacy-cleared** app screens. `map-ar.jpg` and
  `host-session-ar.jpg` are masked. Do not swap in a raw device capture:
  the ones in `SPARR\Assets\screenshots\` leak a face, two handles and a US map

Only the mixed-down audio lives here. Stems, VO takes and the scripts that made
them are archived with the reel they belong to, in that reel's `audio-stems/`.

The clips here are **graded and trimmed** - 1350x2400, cut to length. The raw masters they were
cut from live in `SPARR\Assets\_source\footage\`, at original resolution and untouched. Re-grade
from those, never from these.

## The rules that don't live in code

- Brand: `brain/Sparr Brand.md` (single source of truth across all surfaces)
- Motion: `brain/Sparr Reel Playbook.md` §10/§11
- 3D: `brain/3D Object Pipeline.md` — build the 2-second raymarch preview first;
  a still costs 40s and a render 8min
