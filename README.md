# TIDELINE — Borrow the Current

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/wuyuzun1212-ui/tideline/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/wuyuzun1212-ui/tideline/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A side-view ocean fishing game about borrowing strength you do not have.
Your red boat sits on a sunset sea; below the waterline the whole bay is
visible — sardine schools in the shallows, tuna and swordfish in the warm
current, an anglerfish glowing in the dark, a wreck, kelp beds, and something
vast cruising the deep. You cannot out-muscle the great fish. You borrow the
current.

## The loop (3-minute expedition)

1. **Choose your prey.** Drag the lure through the water. Eight species, each
   with its own behaviour: sardines school, mackerel dart, the puffer inflates
   when you approach, tuna surge in straight lines, swordfish reverse without
   warning, the anglerfish hangs by its light, the giant squid pulses toward
   the depths — and late in the expedition, the Abyssal King enters the bay.
2. **Fight with three variables.** Once hooked, watch **Tension** (the brass
   pressure gauge — red-line it and the line snaps), **Stamina** (drain it to
   land the fish) and **Distance**. Hold to **Reel**, drag or use arrow keys
   to **Pull**, let go to **Release** line and shed tension.
3. **Perfect Counter.** A fish about to dash coils first — body arched, tail
   loaded, chevrons showing its line. Pull *against* the dash at that moment
   and its own strength turns on it: big stamina drain, safe reeling window,
   slow motion, combo counter.
4. **Borrow the current.** Two visible current bands cross the bay. Steer a
   hooked fish so it must fight the flow and the sea tires it for you.
5. **Sell, fit, go deeper.** Every catch is entered in the catch log / shop
   ledger with weight and price. Every three catches the harbour chandler
   offers a choice of three upgrades (Reinforced Line, Echo Sonar,
   Counterweight, Deep Hook, Lucky Bait, Heavy Reel). When the light goes,
   the expedition settles: earnings, catches, counters, collection, rank.

## Controls

- **Mouse / touch:** drag the lure; in a fight, hold to reel and drag to pull.
- **Keyboard:** arrows / WASD move the lure and pull; hold Space to reel;
  Shift releases line; 1/2/3 choose an upgrade; R sails again.

## Architecture

Single-page game, no build step, no assets, no network. Open
`game/index.html` in a desktop browser and it plays offline. All art is
Canvas-drawn (retro maritime illustration palette, layered scene, fish with
travelling body waves) and all sound is synthesized with WebAudio.

Source is split into one-job modules under `game/src/`:

| File | Job |
| --- | --- |
| `state.js` | Game state, species table, expedition setup, seeded sea |
| `save.js` | Local records: best expedition, natural-history collection |
| `ocean.js` | Current zones, bubbles, ripples, scenery layout |
| `feedback.js` | Particles, floating text, banners, synthesized sound |
| `input.js` | Unified keyboard / mouse / touch input |
| `fish-ai.js` | Species behaviour and the telegraphed-dash fight brain |
| `progression.js` | Catch ledger, upgrades, legendary spawn, settlement |
| `line-physics.js` | Lure and bite, Tension/Stamina/Distance fight, counters |
| `render.js` | Layered scene: sky, lighthouse, currents, wreck, fish, boat, line |
| `ui.js` | Pressure gauge, depth ruler, catch log, tags, upgrade cards, settlement |
| `boot.js` | Main loop, slow-motion/freeze timing, click handling |

## Entry packaging

`main.ts` (Node 22+, standard library only) copies `game/` and
`screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes the dossier
via `vendor/makefun-game.ts`. Screenshots are real, unedited renders of the
game captured headlessly.
