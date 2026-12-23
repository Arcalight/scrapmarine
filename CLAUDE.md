# Scrap Marine

A sci-fi wave-defense browser game, made to be played on a phone. Plain HTML canvas and JavaScript: no build step, no dependencies.

BRIEF.md is the original plan. Where it differs from this file, this file is right.

## Files

- `config.js`: every balance number (costs, health, damage, the wave list, pad positions)
- `theme.js`: all art, in-game text, colors, sound effects and music (as short note recipes, no audio files). Swapping it should be enough for a medieval version.
- `sound.js`: plays the recipes from `theme.js`, handles volume and the browser's tap-before-sound rule
- `game.js`: rules, movement, input, camera
- `index.html`: page, health bars, home screen, pause menu, start and game-over screens
- `manifest.webmanifest`, `icons/`: home-screen name and icon

The scripts are ordinary script tags, loaded in the order config, theme, sound, game. `game.js` calls `window.claude?.hot` to keep a run going when it is hosted as a Claude artifact; elsewhere it does nothing.

## Run it

`python3 -m http.server 8000 --bind 0.0.0.0`, then open http://localhost:8000. For a phone on the same Wi-Fi, use the computer's local IP address in place of localhost.

Live at https://arcalight.github.io/scrapmarine/, deployed from `main` by GitHub Pages (public repo Arcalight/scrapmarine). Pushing to `main` updates it.

## Done

1. Marine with auto-fire, thumb joystick (default) and tap to walk, bugs, knockdown and respawn
2. Scrap drops, robot trader with a line of customers, coins
3. Four turret pads (three levels each), marine damage and carry upgrades. Turrets shoot the bug in range that is closest to the reactor, not to themselves; spitters count as closer than they are (`urgent` in `config.js`).
4. Turret crates: a turret's kills go into the crate beside it, so there is less running around
5. Walls: one pad raises all four sides, each side has its own health and restarts after breaking. The marine and customers walk through; bugs cannot.
6. Reactor health and game over. Reactor upgrades add health and a long-range gun.
7. Endless waves with a 12-second break between them and a wave counter. The first ten have their own lines in `config.js`; after that `endless` grows bug numbers and health every wave. There is no win screen: every 10th wave pays bonus alloy, and the best wave is remembered per difficulty. An arrow points to the last few bugs when they are off screen.
8. Easy, medium and hard, picked on the start screen and remembered. Coins only go into a pad while the marine stands still. The page opens on a home screen: title, moving picture (`THEME.home`, drawn in code) and Play, which starts straight away with the last difficulty and start wave, both shown on the button. The second button leads to the upgrades and difficulty screen, which is also where a finished run returns to. The picture sizes itself to the gap between title and buttons.
9. Roguelike runs: one revive, then a knockdown or a dead reactor ends the run. Cleared waves pay alloy, which buys permanent upgrades on the start screen (`perks` in `config.js`, saved in the browser as `sd-meta`). Alloy is saved after every cleared wave, so closing the page loses the run but not its alloy.
10. Sound effects and light background music with drums during waves. Separate on/off buttons on the start screen and pause menu, remembered in the browser.
11. Fast drop-off: the marine empties his whole load into the trader's crate in about a second and can leave; customers keep buying from the crate and the coins fly to him.
12. Runners (fast, weak) and brutes (slow, tough), plus Rush, Armored and Swarm waves (`waves.types` in `config.js`). Waves 5 and 8 are variations, then every second wave from 12.
13. Carry has five levels. Maxed turret, damage and reactor pads stay open and sell endless "overcharge" boosts at a rising price (`overcharge` in `config.js`), so coins always have a use.
14. Turret levels 4 and 5: the player picks fast, long range or splash per turret from buttons that appear while standing on the pad (`turret.kinds`).
15. The damage pad goes on to faster fire, a double shot and piercing shots. Walls have two shock levels that hurt bugs as they bite.
16. Collector drone pad: drones bring loose scrap to the trader. Turret crates still need the marine.
17. Emergency buys from wave 8: Airstrike and Repair buttons at the bottom right (Q and E on a keyboard). They act on touch, not click, so they work while the other thumb steers. The price rises with each use in a run (`emergency`).
18. More alloy upgrades: turret power, stronger walls, head start (turrets already built) and free airstrikes. Once every upgrade is maxed, five of them sell endless ranks (`rank` and `ranks` in `config.js`).
19. Late bugs: spitters (from wave 30) stop outside the walls and lob acid over them at the reactor or the marine, who can sidestep it. Splitters (from wave 31) break into three small bugs. Both join every wave type (`waves.endless.late`, `bug.kinds`), and bug health grows more slowly from wave 30 to make room for them (`slowFrom`, `slowHealth`).
20. "Next wave" button (N on a keyboard) during a break: starts the next wave early for a few coins (`waves.skip`).
21. Later starts: every 10th wave reached on a difficulty can be picked on the start screen (`later` in `config.js`). The run starts with coins for the skipped waves and extra building time; skipped waves pay no alloy.
22. Damage tally: the end screen and pause menu list bugs stopped and damage done by each turret, the reactor gun, shock walls and the marine, to help pick what to build and boost. Splash turrets also show how many bugs a shot hits on average.

## Next

- Sectors: reaching a set wave unlocks a tougher sector, so growing stronger always has something to push against

## Ideas, not decided

- A medieval theme

## Player feedback so far

- Joystick is the control to go with. Marine speed and the pace of upgrades feel good.
- Running all over the map for scrap was too much; keep the base compact.
- Pads were too crowded: walking past them spent coins by accident. Leave a clear path between them.
- The first version of wave 10 (now hard) felt close to unbeatable.

Work in small steps and stop after each so it can be played.
