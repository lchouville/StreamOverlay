# Funny the Bear — persistent tamagotchi (design)

Status: draft, awaiting user validation. Short-form design per `.claude/rules/design.md` (small project: no DB,
no wireframes/prototype — this is an overlay creature, not a screen-based UI).

Source request: `user/game/GAMELIST.md` → Persistent game → "Funny the bear".

## 1. Functional scope (v1)

**Goal.** A shared, participative virtual pet: the whole chat cares for one bear (not one pet per viewer).
Funny has no visible stat bar; he self-reports by peeking in from the right edge of the overlay with a
speech bubble when something is low. State survives between streams (real time keeps passing while offline).

**In scope v1**
- 5 needs: `feed`, `sleep`, `play`, `love`, `hugs`. Each decays over real time, whether or not a stream is live.
- One chat command per need (open to all chatters, no mod/sub gate — this is explicitly participative).
- Spontaneous "peek + speech bubble" when a need is low, picking the most urgent one.
- `!feed` has a dedicated payoff animation: Funny walks to sit in front of the chat/cam area and eats.
- Spontaneous idle event (no command, time-based): Funny walks across the overlay and does a context-aware
  action tied to the **currently active seasonal decoration** (e.g. shovels snow when the snow theme is active).
- Persistence across streams via a dedicated git data branch (see §2), same mechanism already proven by `ciel-data`.

**Out of scope v1** (explicitly deferred, not silently dropped)
- Per-viewer pet ownership, individual stats, leaderboards, "who fed him most" rankings.
- A "game over" / death state, or any punishing failure state — Funny never disappears, needs just sit low.
- A contextual action for every seasonal decoration (Halloween/Valentine/Easter/New Year) — only snow is specified; see §6.
- Any cross-feature effect (Funny's mood changing other overlay elements, chat colors, etc.).
- A mobile/companion app, voice, or any UI outside the existing OBS browser-source overlay.
- Fossabot or any external chat-bot dependency — not needed, the repo already has its own read-only
  chat-command pipeline (see §2), so adding Fossabot would be a new, unnecessary dependency.

## 2. Architecture — reuse the existing `ciel`/`modo` pattern

The repo already solved "persistent, chat-driven, no-backend state" for `!ciel`/`!modo`
(`user/Saphirschwarz/elements/ciel-regles.js`, `ciel-commandes.js`, `.github/workflows/ciel.yml`,
`.github/scripts/ciel-update.js`, data on the orphan branch `ciel-data`). Funny should mirror it exactly
rather than invent a new mechanism:

- A pure rules module, shared between the live browser page and the Node workflow script
  (`.../elements/funny-rules.js`): parses `!feed`/`!sleep`/`!play`/`!pet`/`!hug`, applies them to state.
- A browser-side trigger (`.../elements/funny-commands.js`): listens to live Twitch chat (same anonymous
  `justinfan` WebSocket as `twitch-chat.js`), and on a recognized command, debounces and fires a
  `workflow_dispatch` on a new `funny.yml` — it transmits **nothing**, exactly like `ciel-commandes.js`; the
  workflow re-reads chat itself, so no client can fake a command.
- `.github/workflows/funny.yml` + `.github/scripts/funny-update.js`: reads recent chat history (read-only,
  `recent-messages.robotty.de`, same as `ciel-update.js`), re-applies any new `!feed`/`!sleep`/`!play`/`!pet`/`!hug`
  since the last processed message, and commits the new state to a dedicated orphan branch `funny-data`
  (separate from `ciel-data`: different lifecycle, no reason to couple them).
- The overlay reads `https://raw.githubusercontent.com/lchouville/StreamOverlay/funny-data/funny.json`
  (cache-busted the same way `banniere.js` already does), exactly like the `ciel.json` banners.

**Decision — lazy, client-computed decay (no extra cron tick).** Needs decay as a pure function of elapsed
time. Rather than running the Action every few minutes to "tick" decay (extra CI runs, extra commits, not
needed), the data file stores the needs level **as of its last write** plus that write's timestamp; the
*client* recomputes the live value as `max(0, storedValue - rate * hoursSince(lastUpdate))` at render time.
The Action only has to run when a command actually happens (same trigger as `ciel`), plus the same 5‑minute
safety-net cron already used for `ciel.yml` (reused, not a new schedule) in case the dispatch trigger misses.
This keeps the footprint identical to what already exists (no new scheduled job, no extra CI minutes) —
preferred over a periodic "tick" workflow, which would cost more CI runs for no visible benefit since decay
is linear and can always be reconstructed client-side from one timestamp.

```mermaid
sequenceDiagram
    participant Viewer as Chat viewer
    participant Twitch as Twitch chat (IRC, anon)
    participant Trigger as funny-commands.js (OBS source)
    participant GH as GitHub Actions (funny.yml)
    participant Script as funny-update.js
    participant Branch as funny-data branch (funny.json)
    participant Overlay as game-frame.html (client)

    Viewer->>Twitch: "!feed"
    Twitch-->>Trigger: live message (read-only)
    Trigger->>GH: workflow_dispatch (debounced, no payload)
    GH->>Script: run, with STREAMER env
    Script->>Twitch: fetch recent chat history (robotty, read-only)
    Script->>Script: decay needs to now, then apply new commands
    Script->>Branch: commit funny.json {needs, lastUpdate}
    Overlay->>Branch: fetch funny.json (cache-busted, ~30s)
    Overlay->>Overlay: re-apply decay(now - lastUpdate) and render
```

## 3. Data library

**Entity: `FunnyState`** (the only entity — one shared record, not per viewer).

| Field | Type | Meaning |
|---|---|---|
| `needs.feed` | number 0–100 | satisfaction, decays over time, raised by `!feed` |
| `needs.sleep` | number 0–100 | satisfaction, decays over time, raised by `!sleep` |
| `needs.play` | number 0–100 | satisfaction, decays over time, raised by `!play` |
| `needs.love` | number 0–100 | satisfaction, decays over time, raised by `!pet` |
| `needs.hugs` | number 0–100 | satisfaction, decays over time, raised by `!hug` |
| `lastUpdate` | ms epoch | when this snapshot was computed; client extrapolates decay from here |

`funny.json` (on branch `funny-data`):
```json
{ "needs": { "feed": 82, "sleep": 40, "play": 71, "love": 90, "hugs": 65 }, "lastUpdate": 1764678000000 }
```

Plus the same anti-replay pointer already used for `ciel` (`etat.json: { "dernier": <ts> }`, last processed
chat message timestamp) — lives on the same `funny-data` branch, not merged into `funny.json` (keeps the
"what the overlay needs to render" file separate from "internal bookkeeping", same split as `ciel.json` /
`etat.json` already in place).

**No table-fourre-tout, no personal data (RGPD by design).** `funny.json` holds zero pseudonyms, zero
per-viewer history, zero message content — only 5 numbers and a timestamp. This is a deliberate v1 choice:
a "last fed by @pseudo" shout-out would be a nice touch (and the repo already has a precedent for it,
`ciel.json`'s `dernier.follow/sub/gift`), but it was left out of v1 to keep the data model minimal — see §7.
If added later, follow the same pattern as `dernier`: one overwritten pointer per need, never a growing log,
no retention question because there's nothing to retain beyond "the current value".

**Decay / threshold model** (constants are placeholders for playtesting, not fixed):
- Each need decays linearly, e.g. `rate = 100/72` (→ empty after ~3 real-time days of neglect — tune per need,
  `sleep` and `hugs` could decay faster than `feed` to vary pacing). Clamped at 0, never negative, never "game over".
- A need below a threshold (e.g. `30`) is "wanting". If several needs are below threshold, the speech bubble
  picks the **lowest** one (most urgent), so only one request shows at a time.
- A command is a no-op (nothing to commit, same convention as `ciel`'s `appliquer()` returning `''`) if the
  targeted need is already at 100 — avoids pointless commits when chat spams a command.
- Command rate-limiting: reuse `ciel-commandes.js`'s existing debounce (coalesce a burst into one dispatch,
  8s) and global rate limit (one dispatch per 15s) — no per-user cooldown in v1 (open point, §7).

## 4. Chat commands

| Command | Need affected | Notes |
|---|---|---|
| `!feed` | `feed` | triggers the sit-and-eat payoff animation |
| `!sleep` | `sleep` | lets Funny rest; reaction animation pending art (§6) |
| `!play` | `play` | playful reaction animation |
| `!pet` | `love` | quick affectionate reaction near chat/cam |
| `!hug` | `hugs` | quick affectionate reaction near chat/cam |

All open to every chatter (no `droits`/role system needed, unlike `!modo` — Funny is a shared, participative
pet, not a moderated list). English verbs, matching the other `GAMELIST.md` entries (`!join`, `!guess`, `!d6`)
rather than the French `!ciel`/`!modo` naming — those are this project's two different command "families"
already (legacy French feature vs. English game commands), so this is consistent with the newer family.

## 5. Behaviour / animation mapping

Funny is otherwise **not drawn at all** (no idle sprite sitting around) — he only appears for one of these events:

| Trigger | Condition | Animation |
|---|---|---|
| Need request | lowest need < threshold, no animation currently playing, cooldown since last request elapsed | peek in from the right edge + speech bubble naming the need, sad/expectant expression |
| `!feed` | command received | walk/appear → sit in front of chat/cam area → eat → leave (content expression) |
| `!play` | command received | short playful reaction (reuse existing expressions + movement, no new art required for v1) |
| `!pet` / `!hug` | command received | short affectionate reaction (heart-eyes expression), near chat/cam, no full walk-in needed |
| `!sleep` | command received | reaction animation — **blocked on missing art**, see §6 |
| Spontaneous contextual action | random interval while live (e.g. every 1–3h, client-side timer, no server coordination needed since there is one OBS instance) | walks across, performs the action tied to the active seasonal decoration (snow → shovel; others see §6) |

```mermaid
stateDiagram-v2
    [*] --> Hidden
    Hidden --> Peeking: lowest need < threshold & cooldown elapsed
    Peeking --> Hidden: no response in time
    Hidden --> Feeding: !feed received
    Hidden --> Playing: !play received
    Hidden --> Petting: !pet or !hug received
    Hidden --> Sleeping: !sleep received
    Hidden --> Wandering: spontaneous timer fires
    Feeding --> Hidden: eat animation done
    Playing --> Hidden
    Petting --> Hidden
    Sleeping --> Hidden
    Wandering --> Hidden: walk + contextual action done
```

Spontaneous wandering is kept **client-side only, not persisted** — it's a cosmetic timer local to the one
running overlay instance, not part of `FunnyState`. Missing one occurrence on a page reload is harmless, and
it avoids growing the data schema for something that doesn't need to survive a reload.

## 6. Zoning (conceptual, pixel-level left to design-web)

Reference canvas: `game-frame.html`'s existing 1920×1080, which already masks out two transparent holes for
`cam-rect` (1500,80,420,240) and the `chat-rect` column below it (1500,360,420,700) — the actual camera/chat
are separate OBS sources layered in those holes; Funny lives inside `game-frame.html`'s own canvas, like the
constellations and medallions already do.

- **Peek-in anchor**: right edge of the canvas, around the boundary between `cam-rect` and `chat-rect`
  (≈ x=1920 sliding in, y≈320) — matches "peeks in from the right" from the brief.
- **Eating anchor**: "in front of the chat/cam" reads as sitting at/just below the `cam-rect`/`chat-rect`
  boundary, overlapping its edge slightly — this requires Funny's sprite to visually sit **above** the
  cam/chat OBS sources during that animation, which is an OBS scene stacking-order question (design-web/devops),
  not something resolvable purely in `game-frame.html`'s own DOM. Flagged in §7.
- **Wandering path**: along the frame's border band (same area where `spawnSnowCadre` already piles snow on
  `game-rect`/`cam-rect`), not across the live camera/chat holes nor over the game content itself — so the
  contextual action (e.g. shoveling) happens where the matching decoration actually sits.

Exact pixel positions, sprite sizing, and z-index relative to constellations/medallions are implementation
details for design-web once the art exists.

## 7. Open points — need a decision from you (or another specialist)

1. **Missing art — sleepy expression.** None of the 5 existing expressions (content, sad, angry, in-love,
   surprised) covers "tired/sleepy". Needed for the `!sleep` reaction and for the low-`sleep` peek request.
   Either commission it, or accept the "content" (eyes-closed) expression as a placeholder stand-in for dozing.
2. **Missing art — full-body poses.** Decided: needs full-body, animatable art in three views — front, side,
   and back — to cover walking across the overlay in either direction, sitting to eat facing the camera, and
   shoveling snow. To hand to `dessin`/`design-web` once the rest of the scope below is confirmed.
3. **Contextual actions beyond snow.** Only "shovels snow" is specified. Halloween/Valentine/Easter/New Year
   decorations have no matching action yet. Proposed fallback for v1: a generic wander with no prop when the
   active theme has no defined action, rather than blocking v1 on art for every theme — confirm if acceptable.
4. **`!pet` → love / `!hug` → hugs mapping.** Recommended 1:1 command-to-need mapping (5 commands, 5 needs,
   no ambiguity). Alternative considered and not recommended: treat "love" as a passive aggregate boosted by
   every positive interaction instead of its own command — more "alive" feeling but adds a second, implicit
   mechanic for no clear v1 benefit. Confirm the simple 1:1 mapping is fine.
5. **Decay rates and thresholds.** Numbers in §3 are placeholders; real pacing only makes sense after
   playtesting against actual stream frequency — flag if you already have a target cadence in mind
   (e.g. "should feel neglected after a week off" vs "after 2 days off").
6. **Command cooldown: global vs per-user.** v1 proposes a global cooldown only (reuses `ciel-commandes.js`'s
   existing debounce, simplest). A per-user cooldown (stop one viewer from spamming `!feed` solo) was not
   included to avoid growing the data schema with per-user bookkeeping — confirm that's acceptable for a
   participative/shared pet where "spam" mostly just wastes the global rate limit anyway.
7. **OBS stacking order for the eating animation.** Needs design-web/devops to confirm `game-frame.html`'s
   layer can render above the cam/chat holes when Funny sits there, or whether Funny needs a separate OBS
   source positioned above them instead.

## 8. RGPD / accessibility / eco-design notes

- **RGPD**: no personal data processed by this feature in v1 — `funny.json` holds only 5 numbers and a
  timestamp, no pseudonyms, no per-viewer history (see §3). Nothing to pseudonymize or set a retention
  policy on because nothing personal is kept. If a "last fed by" credit is added later, model it as one
  overwritten pointer (like `ciel.json`'s `dernier`), never a log, and revisit this section then.
- **Accessibility**: this is a broadcast overlay baked into OBS video output, not an interactive page a
  viewer navigates — classic keyboard/screen-reader criteria don't apply to the output itself. What still
  applies: the speech-bubble text needs sufficient contrast against the night theme (reuse `--text-cream`
  on the existing dark panels, already proven legible) and a readable size at stream resolution; don't rely
  on expression alone to convey which need is low — always pair it with the text in the bubble.
- **Eco-design**: no new scheduled CI job (reuses `ciel.yml`'s existing 5-minute safety cron rather than adding
  a second one), decay computed client-side instead of via periodic writes, and the sit/eat/walk animations
  should reuse the existing CSS/sprite approach already used by `banniere.js`/`constellations.js` rather than
  pulling in an animation library.

## 9. Recap for other specialists

- **dessin**: §6/§7 points 1–2 — sleepy expression + full-body walk/sit/eat/shovel poses needed before
  `backend`/`design-web` can build the animations.
- **backend/api**: §2 architecture (mirrors `ciel`), §3 data model, §4 commands — ready to implement once
  §7 points 4–6 are confirmed.
- **design-web**: §6 zoning + §7 point 7 (OBS stacking) once assets exist.
- **devops**: new `funny.yml` workflow + `funny-data` orphan branch, same permissions model as `ciel.yml`
  (`contents: write`, scoped fine-grained token already set up for `ciel-commandes.js` can likely be reused
  for `funny-commands.js`'s dispatch — same repo, same minimal permission).
