# 🎣 SUNFALL REEL — Golden Hour Fishing Festival

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Limit99/makefun-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Limit99/makefun-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A complete, original fishing game that plays offline in a desktop browser.
Three festival days on Lake Sunfall: beat each day's coin quota before sunset,
or the festival ends. Day 1 asks 200 coins, Day 2 asks 600, and the
Championship asks 1200.

## How to play

- **Cast** — hold `SPACE` or the mouse to charge the power meter, release to
  throw. The shallows hold minnows, mid-water holds trout and koi, and the
  deep holds pike, storm eels and worse.
- **Hook** — nibbles are liars. When the red **!** flashes over the bobber,
  press fast or the fish spits the hook.
- **Fight** — hold to reel the fish toward the dock, release when it surges.
  The tension meter is honest: sit in the red and the line snaps; let the
  fish run to deep water and it shakes free.
- **Shop (`B`)** — spend your catch on better rods (faster reels, higher
  tension cap), lures (rarer fish bite) and lines (harder to snap).
- **Journal (`J`)** — all 12 species, from the Sun Minnow to the legendary
  Moonwhale Calf, with counts and best weights. Silhouettes hint where the
  missing ones live.
- **Weather & time** — sunny, cloudy, rain and the golden hour rotate through
  each day and change what bites: storm eels wake in the rain, legends
  surface in the golden light. The sun sinks as the clock runs down.
- `P` pause · `M` mute · `R` restart the festival.

Every fish is drawn in code (patterns, whiskers, spears, teeth and all), the
lake is painted on canvas, and every sound — cast, splash, bite, reel clicks,
catch jingles — is synthesized with WebAudio. No assets, no network.

## Run it

Serve `game/` with any static server and open `index.html`, or just open the
file in desktop Chrome. Screenshot scenes: `?shot=cover|journal|shop|win`.

`main.ts` (Node 22, standard library only) hands the entry in: it copies
`game/` and `screenshots/` to `/output` and writes `dossier.json` with the
vendored make.fun library in `vendor/makefun-game.ts`.

## Layout

- `game/index.html` + `game/css/style.css` — page shell
- `game/src/state.js` — festival state machine (cast → bite → fight → caught)
- `game/src/species.js` — 12 fish, weather, tackle shop, festival days
- `game/src/render.js` — lake, dock, angler, procedural fish, effects
- `game/src/screens.js` — HUD, tension/power meters, shop, journal, day end
- `game/src/audio.js` — WebAudio synth sound bank
- `game/src/shots.js` — deterministic screenshot scenes
- `screenshots/` — 4 real renders of the game (cover first)

MIT licensed. An entry for make.fun's "Make the best fishing game" bounty.
