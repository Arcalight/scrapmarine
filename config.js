// Every balance number lives here. Distances are world units, times are seconds.
window.CONFIG = {
  world: { radius: 800, viewWidth: 420, maxZoom: 1.9 },
  core: { radius: 56, healDelay: 6, healPerSec: 4 },
  marine: { radius: 15, speed: 165, health: 100, range: 200,
            boltSpeed: 640, respawn: 3, healDelay: 4, healPerSec: 6 },
  bug: { radius: 15, speed: 72, speedJitter: 16, bite: 9, coreBite: 2, biteEvery: 0.7,
         hunters: 0.35, notice: 95, // share that always chase the marine; the rest go for the reactor unless he is this close
         // Special bugs. health, speed, size and bite multiply the normal bug; scrap is how many pieces it drops.
         kinds: { runner: { health: 0.45, speed: 1.7, size: 0.8, bite: 0.7, scrap: 1 }, brute: { health: 2.5, speed: 0.6, size: 1.5, bite: 2, scrap: 3 },
                  // Spits acid over the walls. range is how far it spits at the marine, coreRange at the reactor. The marine can sidestep a shot: it flies to where he stood.
                  // Turrets shoot the bug in range that is closest to the reactor. urgent multiplies a spitter's distance in that choice, because it hurts the reactor from afar: after bugs at the reactor, before bugs held at a wall.
                  spitter: { health: 0.9, speed: 0.85, size: 1.1, bite: 1, scrap: 2, spit: { range: 165, coreRange: 285, every: 2.4, speed: 190, damage: 14, core: 3, urgent: 0.5 } },
                  // Breaks into `count` small bugs of kind `into` when it dies.
                  splitter: { health: 1.3, speed: 0.8, size: 1.3, bite: 1.3, scrap: 1, split: { into: 'mite', count: 3 } },
                  mite: { health: 0.25, speed: 1.35, size: 0.6, bite: 0.5, scrap: 0 } },
  },
  // One entry per wave: how many bugs, seconds between them, and health per bug. After the last entry, endless takes over.
  // type picks a variation; mix is the share of each special bug in a wave.
  // rest is the break after a wave is cleared; max is the most bugs alive at once; the first few of wave 1 are already on the map.
  // Difficulty multiplies the number of bugs and their health in every wave.
  difficulty: { easy: { bugs: 0.8, health: 0.55, alloy: 0.7 }, medium: { bugs: 0.9, health: 0.8, alloy: 1 }, hard: { bugs: 1, health: 1, alloy: 1.5 } },
  // Alloy is kept between runs. Clearing wave n pays n + base, and every 10th wave pays the milestone bonus on top; difficulty multiplies the total.
  alloy: { base: 1, every: 10, milestone: 25 },
  revives: 1, // per run, before upgrades; the next knockdown ends the run
  // Permanent upgrades: add is what each level gives, cost has one entry per level. damage, speed, turret and walls are shares, so 0.1 is +10%.
  // head is turrets already built when a run starts; strike is free airstrikes per run.
  // Once every upgrade is maxed, the ones with a rank keep selling small ranks without end: rank is what each gives, ranks sets their price.
  perks: {
    health:  { add: 20,   cost: [8, 16, 28, 45, 70], rank: 5 },
    damage:  { add: 0.15, cost: [8, 18, 32, 50, 75], rank: 0.03 },
    reactor: { add: 50,   cost: [6, 14, 25, 40, 60], rank: 15 },
    speed:   { add: 0.05, cost: [10, 25, 50] },
    coins:   { add: 15,   cost: [6, 14, 28, 45] },
    revive:  { add: 1,    cost: [35, 90] },
    turret:  { add: 0.1,  cost: [100, 180, 300, 450, 650], rank: 0.02 },
    walls:   { add: 0.15, cost: [80, 140, 220, 320, 450], rank: 0.03 },
    head:    { add: 1,    cost: [100, 200, 350, 500] },
    strike:  { add: 1,    cost: [150, 350, 700] } },
  ranks: { cost: 200, grow: 1.15 }, // each upgrade's ranks have their own price: the first costs this, each one after costs grow times the last
  // Starting later: every `every`th wave the player has reached on that difficulty can be picked on the start screen.
  // coins is the share of what the skipped waves would have paid; prep is the building time, in seconds per skipped wave. Skipped waves pay no alloy.
  later: { every: 10, coins: 0.7, prep: 4 },
  // skip: "Next wave" ends the break early for coins. It is the share of the coming wave's coins paid for skipping a whole break, less if part of it is gone.
  waves: { rest: 12, skip: 0.15, max: 45, list: [
    { bugs: 10, every: 1.3,  health: 3 },
    { bugs: 14, every: 1.2,  health: 3 },
    { bugs: 18, every: 1.1,  health: 4 },
    { bugs: 24, every: 1,    health: 5 },
    { bugs: 30, every: 0.9,  health: 6, type: 'rush' },
    { bugs: 36, every: 0.8,  health: 8 },
    { bugs: 42, every: 0.7,  health: 10 },
    { bugs: 50, every: 0.65, health: 12, type: 'armored' },
    { bugs: 58, every: 0.6,  health: 14 },
    { bugs: 70, every: 0.5,  health: 17 } ],
    // Variations multiply the wave's bugs, every and health, and bring their own mix.
    types: { rush:    { bugs: 1.15, every: 0.8, health: 1,   mix: { runner: 0.8 } },
             armored: { bugs: 0.6,  every: 1.4, health: 1,   mix: { brute: 0.6 } },
             swarm:   { bugs: 1.7,  every: 0.55, health: 0.5, mix: {} } },
    // Each wave past the list builds on its last entry: bugs and max are added per wave, every and health multiply per wave.
    // Every second one is a variation, taken in order.
    endless: { bugs: 6, every: 0.96, minEvery: 0.25, health: 1.12, max: 3, maxCap: 80, mix: { runner: 0.2, brute: 0.12 }, order: ['swarm', 'rush', 'armored'],
               // Bugs that join every kind of wave from wave `from` on, taking share of it. From wave slowFrom, health grows by slowHealth per wave instead, because the new bugs bring the challenge.
               late: { spitter: { from: 30, share: 0.08 }, splitter: { from: 31, share: 0.08 } }, slowFrom: 30, slowHealth: 1.06 } },
  // scrap: chance of a second piece, how close you must be, and how many pieces fit on his back
  scrap: { extraChance: 0.3, pickup: 80, maxOnGround: 140 },
  // trader: the pad is where you stand; handEvery is the time per piece the marine drops into the trader's crate.
  // Customers buy from that crate even after he leaves: serveEvery is the time per piece, payAfter the pause before they pay.
  trader: { x: 0, y: 235, radius: 34, pad: { x: 78, y: 243, r: 36 }, handEvery: 0.03, crate: { x: 6, y: 288 }, serveEvery: 0.05, payAfter: 0.2,
            line: 5, wantMin: 2, wantMax: 5, coinsPerScrap: 3, customerSpeed: 220 },
  // Each list below is one entry per level. Marine upgrades start at the first value.
  // Turret levels 4 and 5 are one of the kinds, picked by the player; each kind has one entry for level 4 and one for level 5. blast is how far a splash shot reaches.
  turret: { cost: [30, 80, 180, 300, 500], range: [165, 185, 210], fireEvery: [0.6, 0.45, 0.32], damage: [1.5, 2.5, 4], radius: 17, behindPad: 44,
            kinds: { fast:   { range: [225, 240], fireEvery: [0.2, 0.14], damage: [5, 7] },
                     long:   { range: [330, 400], fireEvery: [0.8, 0.7],  damage: [18, 32] },
                     splash: { range: [215, 235], fireEvery: [0.9, 0.8],  damage: [12, 20], blast: [60, 75] } } },
  // Scrap from a turret's kills goes into the crate beside it. x is towards the reactor, y is up from the pad.
  crate: { x: 44, y: 28, holds: 60, reach: 62, takeEvery: 0.05 },
  // Reactor: health starts at the first value. Its own gun switches on with the first upgrade.
  reactor: { cost: [80, 180, 320], health: [300, 450, 650, 900], range: [350, 375, 400], fireEvery: [1.1, 0.85, 0.65], damage: [2, 3, 5] },
  // Walls: one energy wall per side. Bugs are stopped, the marine and customers walk through. A broken side restarts by itself.
  walls: { cost: [60, 140, 260, 400, 650], health: [180, 360, 640, 900, 1200], shock: [0, 0, 0, 8, 20], // shock is the damage a bug takes each time it bites
            left: -252, right: 252, top: -222, bottom: 364, healDelay: 4, healPerSec: 12, restart: 14 },
  // The marine's gun. The last three levels are faster fire, a double shot, and shots that go through bugs (pierce is how many extra bugs one can hit).
  damage: { cost: [40, 100, 200, 300, 500, 800], value: [1, 1.5, 2, 3, 3, 3, 3], fireEvery: [0.3, 0.3, 0.3, 0.3, 0.2, 0.2, 0.2], shots: [1, 1, 1, 1, 1, 2, 2], pierce: [0, 0, 0, 0, 0, 0, 2] },
  carry: { cost: [25, 60, 120, 250, 450], value: [12, 18, 24, 32, 40, 50] },
  // Overcharge: a maxed pad listed here keeps selling boosts without end. cost is the first boost's price, and each one costs grow times the last.
  // damage is the share of that pad's own damage each boost adds (0.1 is +10%); reactorHealth is added by each reactor boost.
  overcharge: { cost: { turret: 150, damage: 150, reactor: 120 }, grow: 1.15, damage: 0.1, reactorHealth: 40 },
  // Collector drones bring loose scrap to the trader. One entry per level: how many fly, how fast, and how many pieces each one holds.
  drone: { cost: [600, 500, 900], count: [1, 1, 2], speed: [150, 230, 230], holds: [8, 12, 12], reach: 26 },
  // Emergency buys are buttons on screen from wave `from` on. cost is the first price in a run; each use multiplies it by grow.
  // The airstrike drops bombs on bugs within range of the marine; damage is a share of a normal bug's health in that wave. repair is a share of full reactor health.
  emergency: { from: 8, grow: 1.4, airstrike: { cost: 200, bombs: 12, every: 0.09, range: 340, blast: 95, damage: 1.2 }, repair: { cost: 150, share: 0.5 } },
  pads: [ { type: 'turret', x: -160, y: -90 }, { type: 'turret', x: 160, y: -90 }, { type: 'turret', x: -180, y: 75 }, { type: 'turret', x: 180, y: 75 },
          { type: 'damage', x: 198, y: 188 }, { type: 'carry', x: 198, y: 296 },
          { type: 'reactor', x: 0, y: -160, crate: { x: 48, y: -162 } }, { type: 'walls', x: -98, y: 102 }, { type: 'drone', x: -198, y: 312 } ],
  pad: { r: 30, wait: 0.3, payOver: 1.1 }, // coins only go in while he stands still: pause before they start, then seconds to pay a full price
  respawnBlast: 210
};
