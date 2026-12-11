# sparr-engine

The engine that runs Sparr's content without the laptop. It reads what every post did, on Instagram, TikTok, YouTube and **inside the app**, decides what to make next, writes it on the skeleton of a post that worked, voices it, builds it in the same Remotion project the hand-built reels came from, reviews it against written standards, and posts it.

**It is judged on people using the app** (sign-ups, sessions posted, sessions joined), not on views. `standards/GOAL.md` is the page to read first.

Built 2026-11-24. **This repository is the code only.** The engine's state (every post's numbers, the plan, the queue, the standards, the sealed logins) lives in a private repository that each run mounts at `./data` and `./standards` (`.github/actions/state`); `engine/push.sh` sends every change under those paths back to it. Paths in this README are as a run sees them.

## The loop

| When (Amman) | Workflow | What happens |
|---|---|---|
| 04:30 and 13:30 | `produce.yml` | Takes the next planned slot. **Writer** (script built on the slot's model, caption, facts with sources) → hard-rule lint → **script review** (the critic reads the words before any voice is paid for; the writer fixes, up to two rounds) → **voice** (ElevenLabs, paid key first; the free voice if no key can) → **Builder** (a new composition in `studio/`, proven on stills) → **Critic** (separate agent, up to two fix rounds) → the full render → stitch, mux, measure the real file → final check → `data/queue/` as **ready** or **held**. |
| every hour, 11:45 to 22:45 | `publish.yml` | If a ready piece is due at its hour and the last post is 20+ hours old: lint once more, **Instagram**, then the same reel to **YouTube** (public Short) and **TikTok** (a draft in the inbox; you tap post, GitHub sends you the caption). Files it in `data/library/`. One post a day at most. |
| 21:05 | `think.yml` | Pulls Instagram, TikTok, YouTube and the app's own counts → `data/insights/table.md` → **Analyst** writes each reel's post-mortem (what it did for the app first) and updates `LEARNINGS.md` → **Planner** sets the strategy, the campaign and the next 14 days. Renews the logins. |
| on your comment | `command.yml` | `/approve`, `/reject <why>`, `/note <text>`, `/pause`, `/resume` on any issue. |

## Who decides what

**The engine decides**, from the numbers, and writes down why (`data/plan/strategy.json`): what the next piece is about, whether it is a `reach`, `convert` or `activate` piece, which posted piece it is built on, how long it is, what hour it posts, how many reels a week (4 to 7), what new thing to try, what the picture is.

**Fixed, whatever the numbers say** (`standards/HARD_RULES.md`, enforced by `engine/lint.mjs` and the critic):

- Only professionals are ever mentioned. No amateur fighter, no amateur boxing as a subject, no club, gym or federation. A Jordanian professional is held for you.
- Nothing is written from zero: every script and post is built on a posted piece (`brief.model`, `brief.beats`). A hook is never reused, a line is never copied.
- Sparr is shown as it is: not better, not worse. Every fact has a source.
- One post a day at most; never more than two days empty.

## Where things are

```
standards/   GOAL (what it is for), HARD_RULES (yours, never bent), CONTENT_RULES (measured),
             SCRIPT_VOICE, REEL_STANDARD, POST_STANDARD, FACTS (what may be said about Sparr),
             people.json (who may and may never be named), reference/grid (the look)
agents/      the six roles: analyst, planner, writer, builder, critic, poster
engine/      ig.mjs, yt.mjs, tt.mjs (read and publish), app.mjs (the app's counts, read-only),
             voice.mjs + voice_free.py, lint.mjs (hard rules), qa.mjs (measures the file),
             queue.mjs (plan, queue, plan check), table.mjs, config.json
data/
  media/ tiktok/ youtube/   every post with its numbers over time
  app/       sign-ups and sessions per day, the funnel (counts only, nobody identified)
  library/   one folder per piece: script, caption, word timings, build notes, analysis.md
  insights/  table.md (generated), LEARNINGS.md, devices.md (pictures already used), PROPOSALS.md
  plan/      strategy.json, campaign.json, current.json (the next 14 days), notes/
  queue/     pieces built and waiting (ready, held)
  inbox/     drop things for the engine here (below)
studio/      the Remotion project: every reel's code, the rig, SparrPost for carousels
clock/       the Cloudflare Worker that starts every workflow on time (below)
```

## When it runs

`engine/schedule.json` is the one schedule. `clock/` is a Cloudflare Worker that fires every 5 minutes and,
for each workflow whose slot is open, starts a run unless one is already queued, running or done. It acts
as the GitHub App `sparr-engine-clock` (Actions: read & write, Variables: read, this repo only). GitHub's
own cron lines in the workflows are the fallback; `ci.yml` refuses a push where they and the schedule
disagree. Every scheduled run starts with `engine/once.sh`: the first tick run in a slot does the work and
any later one cancels itself, so no start, duplicate or late, runs a slot twice. A failed run is replaced
up to `retries` times. `ENGINE_READY` off stops the clock and the workflows together. Nothing depends on the
laptop being awake.

- Deploy the clock: `cd clock && npx wrangler deploy` (secrets `GH_APP_ID`, `GH_APP_KEY` as a PKCS#8 PEM).
- Its logs: `cd clock && npx wrangler tail`.
- New app key: GitHub ▸ NextMoveIntl ▸ Settings ▸ GitHub Apps ▸ sparr-engine-clock ▸ Generate a private key,
  `openssl pkcs8 -topk8 -nocrypt -in key.pem | npx wrangler secret put GH_APP_KEY`, then delete the file.

## Talking to it

- **Approve or reject a held piece:** GitHub sends you an issue ("Held: …"). Reply `/approve` or `/reject too formal, nobody says that`. Works from the GitHub phone app.
- **Post the TikTok draft:** GitHub sends you an issue ("TikTok draft: …") with the caption. Open TikTok, tap the inbox notification, paste, post.
- **Give feedback on anything:** `/note the hook on yesterday's reel was too long` on any issue, or add a file to `data/inbox/notes/`.
- **Show it the retention graph:** screenshot a reel's retention curve in the Instagram app and put it in `data/inbox/retention/` named after the library folder. The API gives one skip rate and one average watch time per reel, not the curve.
- **Give it a reel you voiced yourself:** put `vo_raw.mp3`, `script.txt` and `aligned.json` in `data/plan/assets/<slot id>/`. It builds to your words and changes none.
- **Name someone or somewhere it must never mention:** add them to `standards/people.json` (`"never": true`, or `never_named_orgs`).
- **Stop it:** `/pause` on any issue. `"autopost": false` in `engine/config.json` keeps it building but makes every piece wait for `/approve`.

## What it will not do

- Post a piece that fails a hard rule, a fact without a source, or a critic score under the gate. It holds and tells you.
- Post on TikTok in public by itself. TikTok does not allow that for an app like this one; it sends a draft.
- Reply to comments or DMs. Not built.
- Read anything from the app that identifies a person. `engine/app.mjs` writes counts only.
- Use Instagram's trending audio, native stickers or collab invites (the API cannot).

## How it is protected

- This repository is public so its Actions minutes are free. Nothing private is in it: no data, no standards, no keys, no sealed logins, no history from before 2026-12-11.
- Every key is a GitHub encrypted secret, handed to the one step that needs it. Secrets are never given to workflows started from forks, and a fork's pull request needs approval before any workflow runs. Every job runs on GitHub's machines (never a self-hosted runner, which a public repo must not use).
- The private state is mounted with a fine-grained token scoped to that one repository, passed only to the steps that push, and never written into a git config, so an agent reading the web cannot find it.
- The agents run with an empty environment plus the Claude token. Their output is not printed in the public run logs; the full transcripts travel between jobs only inside an artifact sealed with `ENGINE_KEY` (AES-256).
- The Instagram, YouTube and TikTok logins are sealed (`data/secrets/*_token.enc`, AES-256-GCM, key only in a secret) in the private state, so they renew themselves without permission to write secrets.
- The app is read with a view-only service account; nothing is ever written to it, and its counts are not printed in the logs.
- Issues are public: they name a piece and link to the private files, never quote unposted text.
- `NextMoveIntl/sparr-media` holds the one post about to go out, because Instagram only accepts a public link.
- Not done: the workflow's third-party actions are pinned to a major version (`@v4`), not to a commit.

## How it recovers (2026-12-10)

A delay, a dead runner or a killed run never stops the posting and never ends in a pile of catch-up posts.

- **Never posts twice.** `ig.mjs` writes the `media_id` into `post.json` the instant Instagram accepts a post, and `publish.yml` pushes it before any other step. `queue.mjs due` never picks a piece with a `media_id`. The doctor also matches ready pieces against the account's last captions, so a post from a run that died mid-air is filed, not repeated.
- **One bad piece never blocks the rest.** A piece that fails to publish twice is held with the reason; the next one goes.
- **Circuit breaker.** Three Instagram failures in a row stop publishing for six hours (`data/state/breaker.json`) instead of hitting the API every hour, which is how accounts get flagged.
- **No catch-up bursts.** A ready feed piece more than a day late becomes a reserve: it posts only when nothing fresh is due. A Story from an earlier day is dropped.
- **Stale runs stop themselves.** A scheduled run that waited too long for a machine cancels itself (`engine/fresh.sh`: publish 50 min, produce 2 h, story 4 h); `engine/reap.sh` clears runs queued over 90 min or hung over 10 h.
- **Stuck slots come back.** A slot `building` past its 9 h lease is planned again, rejected after two tries.
- **Own lanes.** publish, story, produce, doctor and think/command are separate concurrency groups, so a two-hour think never delays a post. Every push goes through `engine/push.sh` (rebase with autostash, six retries).
- **It tells you once.** No feed post for 30 h opens one `stalled` issue with the diagnosis; it closes itself when posting resumes. State: `data/state/health.json`.
- `doctor.yml` runs all of this every two hours, and publish runs it first every time. Limits: `engine/config.json` → `recovery`.

## Cost

- **Claude:** your subscription, through `claude setup-token`. Every agent starts on the best model and steps down when it cannot be used: the order is `agents.models` in `engine/config.json` (`fable`, `opus`, `sonnet`). When a model's usage limit is reached, or it is busy or not on the plan, `engine/agent.sh` runs the same role again on the next model inside the same time budget, and tells it to continue from the files the cut-off attempt left. The run log carries a notice naming the model that did the work. If every model is limited (the 5-hour session limit covers all of them), the step fails as before and the next scheduled run tries again. To change the order without a commit: `gh variable set ENGINE_MODEL --body "opus,sonnet"`.
- **ElevenLabs:** one take is about 1,300 to 2,300 characters. Twenty reels a month with a retake allowance is about 60,000 to 80,000 characters: over Starter (30,000). When the paid key runs out the other keys are tried, then the free voice; you get one issue telling you.
- **A machine:** five reels a week needs about 8,000 machine-minutes a month against GitHub's free 2,000. See `host/README.md`.

## First run

`bash setup.sh`, then the three rehearsal commands it prints.
