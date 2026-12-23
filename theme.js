// All art, names, colours and sounds. Swap this file to change the setting; game.js never draws a character itself.
{
const TAU = Math.PI * 2;
const C = { sky: '#140b1c', cliff: '#2a1430', ground: '#4b2747', patch: '#56304f', pit: '#36193a', lip: '#7a4767',
  rock: '#6d4560', rockLit: '#a06f82', rockDark: '#3f2440', suit: '#f3ead9', suitDark: '#c3ab9d', trim: '#ff7a2f',
  visor: '#2b4a63', visorLit: '#a9ecff', gun: '#3a3244', shell: '#1f9a8a', shellDark: '#126158', shellLit: '#7fe3c4',
  kinds: { runner: { shell: '#c9c43a', shellDark: '#6f6a1c', shellLit: '#fbf6a0' }, brute: { shell: '#c4452f', shellDark: '#6e1f1c', shellLit: '#ff9a78' },
    spitter: { shell: '#8a4fc4', shellDark: '#47246f', shellLit: '#d3a6ff' }, splitter: { shell: '#d9648f', shellDark: '#7a2850', shellLit: '#ffc0d6' }, mite: { shell: '#f08bb0', shellDark: '#7a2850', shellLit: '#ffd9e6' } },
  acid: '#b6f23c', acidDark: '#5c8a12',
  leg: '#0f3f3c', eye: '#ffe45c', bolt: '#c9f6ff', boltGlow: '#4fd3ff', goo: '#8df0c4', shadow: 'rgba(18,6,24,.42)' };
const oval = (g, x, y, a, b, f, r = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const box = (g, x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

// Repeatable random, so the map is the same every time.
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const spot = (min, max) => { const a = rnd() * TAU, d = Math.sqrt(rnd()) * (max - min) + min; return { x: Math.cos(a) * d, y: Math.sin(a) * d }; };
const R = CONFIG.world.radius;
const patches = Array.from({ length: 34 }, () => ({ ...spot(0, R - 130), a: 50 + rnd() * 75, r: rnd() * 3 }));
const F = CONFIG.walls, nearWall = o => o.x > F.left - 50 && o.x < F.right + 50 && o.y > F.top - 35 && o.y < F.bottom + 45 &&
  !(o.x > F.left + 50 && o.x < F.right - 50 && o.y > F.top + 45 && o.y < F.bottom - 35);
const clear = o => (Math.abs(o.x - CONFIG.trader.x) > 270 || Math.abs(o.y - CONFIG.trader.y) > 85) && CONFIG.pads.every(p => Math.hypot(p.x - o.x, p.y + 15 - o.y) > 105) && !nearWall(o); // keep the trader's spot tidy
const pits = Array.from({ length: 24 }, () => ({ ...spot(150, R - 70), a: 16 + rnd() * 34 })).filter(clear);
const rocks = Array.from({ length: 46 }, () => ({ ...spot(130, R - 25), a: 7 + rnd() * 15 })).filter(clear);
const stars = Array.from({ length: 90 }, () => ({ x: rnd(), y: rnd(), a: .6 + rnd() * 1.4 }));

window.THEME = {
  text: { down: 'Marine down', pick: 'Walk over scrap to pick it up', carry: 'Stand on the trader\'s pad to sell your scrap', full: 'Full', build: 'Stop on a turret pad to build it',
    wave: n => 'Wave ' + n, start: (n, type) => 'Wave ' + n + (type ? ': ' + THEME.text.types[type] : ''), clear: (n, bonus) => 'Wave ' + n + (bonus ? '! +' + bonus + ' alloy' : ' clear!'),
    next: (n, s, type) => (type ? THEME.text.types[type] + ' wave' : 'Wave ' + n) + ' in ' + s, types: { rush: 'Rush', armored: 'Armored', swarm: 'Swarm' }, bestWave: (n, d) => `Best on ${d}: wave ${n}`,
    left: n => n + ' left',
    alloy: n => n + ' alloy', earned: n => '+' + n + ' alloy', maxed: 'Maxed',
    revives: n => n ? n + (n === 1 ? ' revive' : ' revives') + ' left' : 'No revives left',
    perks: { health: ['Tougher suit', n => `+${n} health`], damage: ['Hotter gun', n => `+${Math.round(n * 100)}% gun damage`], reactor: ['Reactor shell', n => `+${n} reactor health`],
      speed: ['Quick boots', n => `+${n * 100}% speed`], coins: ['Pocket money', n => `Start with +${n} coins`], revive: ['Spare suit', n => `+${n} revive per run`],
      turret: ['Turret power', n => `+${Math.round(n * 100)}% turret damage`], walls: ['Stronger walls', n => `+${Math.round(n * 100)}% wall health`],
      head: ['Head start', n => `Start with +${n} turret built`], strike: ['Free airstrike', n => `+${n} free per run`] },
    rank: n => 'Rank ' + n, ranksLater: 'Max every upgrade to unlock endless ranks.', ranksOpen: 'Endless ranks unlocked!', free: n => n > 1 ? 'Free x' + n : 'Free',
    lose: { title: 'Reactor destroyed', down: 'Marine down', body: (n, t, k, d) => `You reached wave ${n} on ${d}, held out for ${t} and stopped ${k} bugs.` },
    tally: { marine: 'Marine', reactor: () => 'Reactor gun', walls: () => 'Shock walls', turret: p => (p.y < 0 ? 'Upper ' : 'Lower ') + (p.x < 0 ? 'left' : 'right'),
      note: p => [p.type !== 'turret' ? 'Level ' + p.level : p.level > 3 ? THEME.text.kinds[p.kind][0] + ' ' + p.level : 'Turret ' + p.level, p.boost && '+' + p.boost + (p.boost === 1 ? ' boost' : ' boosts'), p.blasts && (p.struck / p.blasts).toFixed(1) + ' bugs per shot'].filter(Boolean).join(', ') },
    pad: { turret: ['Turret', 'Turret 2', 'Turret 3', 'Choose', 'Turret 5'], damage: ['Damage', 'Damage 2', 'Damage 3', 'Fast fire', 'Double shot', 'Piercing'], carry: ['Carry', 'Carry 2', 'Carry 3', 'Carry 4', 'Carry 5'],
      reactor: ['Reactor', 'Reactor 2', 'Reactor 3'], walls: ['Walls', 'Walls 2', 'Walls 3', 'Shock walls', 'Shock 2'], drone: ['Drone', 'Fast drone', 'Drone 2'] },
    done: { turret: ['Turret built!', 'Turret level 2!', 'Turret level 3!', 'Turret level 4!', 'Turret maxed!'], damage: ['More damage!', 'More damage!', 'More damage!', 'Faster fire!', 'Double shot!', 'Piercing shots!'], carry: ['Bigger load!', 'Bigger load!', 'Bigger load!', 'Bigger load!', 'Carry maxed!'],
      reactor: ['Reactor gun online!', 'Stronger reactor!', 'Reactor maxed!'], walls: ['Walls up!', 'Stronger walls!', 'Stronger walls!', 'Shock walls!', 'Walls maxed!'], drone: ['Drone online!', 'Faster drone!', 'Second drone!'] },
    kinds: { fast: ['Fast', 'Rapid shots'], long: ['Long range', 'Hard hits from far away'], splash: ['Splash', 'Hits a whole group'] }, airstrike: 'Airstrike', repair: 'Repair', repaired: 'Reactor repaired!',
    boost: n => 'Boost ' + n, boosted: (type, share, health) => `+${Math.round(share * 100)}% damage` + (type === 'reactor' ? `, +${health} health` : '') },
  // Sound recipes, played by sound.js. Each effect is a few notes: at is when it starts, from and to are pitch in Hz, time is seconds.
  // gap is the shortest time between two of the same effect; vary makes each one slightly different.
  sound: {
    volume: { effects: 1.6, calm: 1.3, fight: 1.5 },
    effects: {
      shot: { gap: .08, vary: .1, notes: [{ wave: 'triangle', from: 1250, to: 320, time: .09, vol: .13 }, { wave: 'noise', from: 3200, to: 900, time: .04, vol: .05 }] },
      turret: { gap: .09, vary: .12, notes: [{ wave: 'square', cut: 2200, from: 760, to: 260, time: .09, vol: .06 }] },
      cannon: { gap: .1, vary: .06, notes: [{ wave: 'sawtooth', cut: 1600, from: 520, to: 110, time: .22, vol: .13 }, { wave: 'noise', from: 1400, to: 300, time: .14, vol: .1 }] },
      boom: { gap: .07, vary: .2, notes: [{ wave: 'noise', filter: 'lowpass', from: 1500, to: 120, time: .32, vol: .22 }, { wave: 'sine', from: 170, to: 50, time: .26, vol: .2 }] },
      squish: { gap: .06, vary: .3, notes: [{ wave: 'noise', from: 1500, to: 350, time: .12, vol: .2, q: 1.6 }, { wave: 'sine', from: 420, to: 130, time: .11, vol: .14 }] },
      pickup: { gap: .04, notes: [{ wave: 'triangle', from: 620, to: 930, time: .07, vol: .13 }] },
      sell: { gap: .05, vary: .06, notes: [{ wave: 'triangle', from: 500, to: 380, time: .06, vol: .15 }] },
      coins: { gap: .1, notes: [{ wave: 'square', cut: 4200, from: 988, time: .09, vol: .07 }, { wave: 'square', cut: 4200, from: 1319, time: .3, vol: .08, at: .08 }, { wave: 'sine', from: 2637, time: .25, vol: .04, at: .08 }] },
      pay: { gap: .07, vary: .04, notes: [{ wave: 'sine', from: 1400, to: 1750, time: .05, vol: .09 }] },
      build: { notes: [{ wave: 'noise', from: 500, to: 2600, time: .25, vol: .12 }, { wave: 'triangle', from: 392, time: .14, vol: .17 }, { wave: 'triangle', from: 523, time: .14, vol: .17, at: .09 }, { wave: 'triangle', from: 659, time: .14, vol: .17, at: .18 }, { wave: 'triangle', from: 1047, time: .45, vol: .17, at: .27 }] },
      hurt: { gap: .2, vary: .1, notes: [{ wave: 'sawtooth', cut: 1400, from: 330, to: 140, time: .16, vol: .2 }, { wave: 'noise', from: 900, to: 300, time: .1, vol: .16 }] },
      spit: { gap: .1, vary: .2, notes: [{ wave: 'sine', from: 300, to: 720, time: .12, vol: .14 }, { wave: 'noise', from: 900, to: 2200, time: .1, vol: .08 }] },
      core: { gap: 1.1, notes: [{ wave: 'square', cut: 1500, from: 440, to: 330, time: .16, vol: .11 }, { wave: 'square', cut: 1500, from: 440, to: 330, time: .16, vol: .09, at: .2 }] },
      zap: { gap: .14, vary: .3, notes: [{ wave: 'sawtooth', cut: 3000, from: 1500, to: 500, time: .07, vol: .05 }, { wave: 'noise', from: 5200, to: 2600, time: .06, vol: .06 }] },
      wallDown: { gap: .3, notes: [{ wave: 'sawtooth', cut: 2200, from: 900, to: 90, time: .55, vol: .16 }, { wave: 'noise', from: 4000, to: 300, time: .5, vol: .16 }] },
      down: { notes: [{ wave: 'triangle', from: 523, to: 494, time: .18, vol: .22 }, { wave: 'triangle', from: 392, to: 370, time: .18, vol: .22, at: .17 }, { wave: 'triangle', from: 294, to: 175, time: .55, vol: .24, at: .34 }] },
      revive: { notes: [{ wave: 'sawtooth', cut: 1800, from: 160, to: 1100, time: .4, vol: .1 }, { wave: 'noise', from: 400, to: 3500, time: .5, vol: .15 }, { wave: 'triangle', from: 784, time: .4, vol: .15, at: .3 }] },
      wave: { notes: [{ wave: 'sawtooth', cut: 1300, from: 220, time: .3, vol: .13, hold: .6 }, { wave: 'sawtooth', cut: 1300, from: 330, time: .6, vol: .14, at: .28, hold: .5 }, { wave: 'sawtooth', cut: 1300, from: 220, time: .6, vol: .1, at: .28, hold: .5 }] },
      clear: { notes: [{ wave: 'triangle', from: 523, time: .16, vol: .17 }, { wave: 'triangle', from: 659, time: .16, vol: .17, at: .12 }, { wave: 'triangle', from: 784, time: .5, vol: .18, at: .24 }, { wave: 'sine', from: 1568, time: .5, vol: .06, at: .24 }] },
      win: { notes: [[523, 0], [523, .15], [523, .3], [698, .45], [880, .75], [784, 1], [1047, 1.25]].flatMap(([from, at], i) => [{ wave: 'square', cut: 2600, from, at, time: i === 6 ? 1.3 : .28, vol: .09 }, { wave: 'triangle', from: from / 2, at, time: i === 6 ? 1.3 : .28, vol: .16 }]) },
      lose: { notes: [{ wave: 'noise', filter: 'lowpass', from: 2400, to: 90, time: 1.3, vol: .3 }, ...[[440, 0], [392, .3], [349, .6], [220, .9]].map(([from, at], i) => ({ wave: 'triangle', from, at, time: i === 3 ? 1.2 : .34, vol: .2 }))] },
      tap: { notes: [{ wave: 'sine', from: 660, to: 880, time: .05, vol: .12 }] },
      buy: { notes: [{ wave: 'triangle', from: 659, time: .1, vol: .15 }, { wave: 'triangle', from: 988, time: .3, vol: .15, at: .08 }] } },
    // Music: a loop of 8 chords played twice, with the tune only the second time. Notes are MIDI numbers and the first in each chord is the bass.
    // Patterns have 16 steps to a bar: bass is semitones above the bass note, pluck picks a chord note, lead has 8 steps where 0 is silent. Drums only play during a wave.
    music: { bpm: 92,
      chords: [[45, 57, 60, 64, 67], [41, 57, 60, 65, 69], [48, 55, 60, 64, 67], [43, 55, 59, 62, 67], [45, 57, 60, 64, 67], [41, 57, 60, 65, 69], [38, 57, 60, 62, 65], [40, 56, 59, 62, 64]],
      bass: '0.....0...0.....', pluck: ['0..1..2..3..2.1.', '3..2..1..2..3...'],
      lead: [[76, 0, 0, 74, 72, 0, 69, 0], [72, 0, 0, 0, 0, 0, 0, 0], [76, 0, 0, 79, 76, 0, 72, 0], [74, 0, 0, 0, 0, 0, 0, 0], [76, 0, 0, 74, 72, 0, 69, 0], [81, 0, 0, 79, 77, 0, 72, 0], [74, 0, 72, 0, 69, 0, 72, 0], [71, 0, 0, 0, 68, 0, 0, 0]],
      kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx',
      voices: { pad: { wave: 'sawtooth', cut: 700, vol: .022, attack: .7, hold: .7 }, bass: { wave: 'triangle', time: .42, vol: .2 }, pluck: { wave: 'triangle', time: .32, vol: .1 }, lead: { wave: 'square', cut: 1500, time: .6, vol: .05, attack: .02 },
        kick: { wave: 'sine', from: 170, to: 48, time: .16, vol: .3 }, snare: { wave: 'noise', from: 1900, to: 1300, time: .11, vol: .11 }, hat: { wave: 'noise', filter: 'highpass', from: 7500, time: .035, vol: .05 } } }
  },
  colors: C, rocks,

  sky(g, w, h, cx, cy) {
    g.fillStyle = C.sky; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e7c9dc';
    for (const s of stars) g.fillRect(((s.x * w - cx * .06) % w + w) % w, ((s.y * h - cy * .06) % h + h) % h, s.a, s.a);
  },
  ground(g, seen) {
    oval(g, 0, 46, R, R, C.cliff); oval(g, 0, 0, R, R, C.lip); oval(g, 0, 5, R - 5, R - 5, C.ground);
    for (const p of patches) if (seen(p, 130)) oval(g, p.x, p.y, p.a, p.a * .55, C.patch, 0);
    for (const p of pits) if (seen(p, 60)) { oval(g, p.x, p.y + 2, p.a + 3, p.a * .6 + 3, C.lip); oval(g, p.x, p.y, p.a, p.a * .6, C.pit); }
    // landing pad
    oval(g, 0, 14, 116, 84, C.pit); oval(g, 0, 8, 114, 82, '#8a6a7c'); oval(g, 0, 6, 104, 73, '#5f4660');
    // trader's rug and pad
    const t = CONFIG.trader, p = t.pad;
    g.fillStyle = C.pit; g.beginPath(); g.roundRect(t.x - 245, t.y - 12, 215, 38, 19); g.fill();
    oval(g, p.x, p.y + 4, p.r + 4, p.r * .72 + 4, C.pit); oval(g, p.x, p.y, p.r + 4, p.r * .72 + 4, C.trim); oval(g, p.x, p.y, p.r - 1, p.r * .72 - 1, '#5f4660');
    this.scrap(g, p.x, p.y + 4, 1.25, .5);
    g.strokeStyle = C.trim; g.lineWidth = 4; g.setLineDash([26, 18]); g.beginPath(); g.ellipse(0, 6, 90, 62, 0, 0, TAU); g.stroke(); g.setLineDash([]);
  },
  scrap(g, x, y, k = 1, turn = 0) {
    g.save(); g.translate(x, y); g.scale(k, k); g.rotate(turn);
    box(g, -8, -4, 16, 10, 2.5, '#6b7688'); box(g, -8, -6, 16, 9, 2.5, '#b9c6d4'); box(g, -6, -5, 7, 2.5, 1, '#eef5fa');
    oval(g, 4, -1.5, 2, 1.7, '#6b7688'); g.restore();
  },
  coin(g, x, y, k = 1) { oval(g, x, y + 1.5 * k, 7 * k, 7 * k, '#b06a12'); oval(g, x, y, 7 * k, 6.6 * k, '#ffc93d'); oval(g, x - k, y - k, 3.6 * k, 3.3 * k, '#fff0a8'); },
  stackGap: n => Math.min(5.2, 88 / n), // tall loads pack tighter
  stack(g, n, x, y, lean) { const h = this.stackGap(n); for (let i = 0; i < n; i++) { const k = i * h / 5.2; this.scrap(g, x + lean * k * k * .12, y - i * h, .95, i % 2 ? .06 : -.06); } },
  pad(g, p, cost, afford, on) {
    const r = CONFIG.pad.r, v = r * .72, left = cost - p.paid;
    oval(g, 0, 4, r + 4, v + 4, C.pit); oval(g, 0, 0, r + 4, v + 4, '#7d5a72'); oval(g, 0, 0, r, v, on ? '#7a5578' : '#5f4660');
    g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = afford ? C.trim : '#a98a9a'; g.setLineDash(afford ? [] : [7, 9]); g.beginPath(); g.ellipse(0, 0, r + 1.5, v + 1.5, 0, 0, TAU); g.stroke(); g.setLineDash([]);
    if (p.paid) { g.strokeStyle = '#ffc93d'; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, r + 1.5, v + 1.5, 0, -Math.PI / 2, -Math.PI / 2 + TAU * p.paid / cost); g.stroke(); }
    if (p.type === 'turret') { box(g, -9, 0, 18, 9, 3, C.suitDark); box(g, 0, -9, 17, 5, 2, C.gun); oval(g, -1, -3, 9, 8, C.suit); }
    else if (p.type === 'damage') { box(g, -15, -5, 22, 10, 3, C.gun); box(g, -9, 2, 7, 9, 2, C.gun); box(g, 7, -3, 8, 5, 2, C.boltGlow); box(g, -11, -8, 11, 4, 2, C.trim); }
    else if (p.type === 'reactor') { box(g, -10, 2, 20, 9, 3, C.suitDark); oval(g, 0, -4, 10, 10, C.boltGlow); oval(g, -3, -7, 4, 4, '#fff'); }
    else if (p.type === 'walls') { box(g, -12, -8, 24, 14, 0, 'rgba(79,211,255,.55)'); for (const s of [-1, 1]) { box(g, s * 13 - 3, -11, 6, 21, 2, C.suit); oval(g, s * 13, -12, 4, 4, C.boltGlow); } }
    else if (p.type === 'drone') { g.save(); g.scale(.8, .8); this.drone(g, 0, 0, 0); g.restore(); }
    else for (let i = 0; i < 3; i++) this.scrap(g, 0, 7 - i * 6, 1.05);
    this.coin(g, -13, v + 17, .95); g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = C.cliff;
    g.font = '400 19px "Lilita One",Nunito,sans-serif'; g.strokeText(left, -3, v + 18); g.fillStyle = afford ? '#ffd86b' : C.suit; g.fillText(left, -3, v + 18);
    g.textAlign = 'center'; g.font = '800 14px Nunito,sans-serif'; g.lineWidth = 4; const s = (p.type === 'turret' && p.level === 3 && p.kind && this.text.kinds[p.kind][0]) || this.text.pad[p.type][p.level] || this.text.boost(p.boost + 1); g.strokeText(s, 0, v + 35); g.fillStyle = C.suit; g.fillText(s, 0, v + 35);
  },
  crate(g, n, full) {
    oval(g, 6, 5, 21, 8, C.shadow); box(g, -17, -14, 34, 20, 4, '#5a3446'); 
    const show = Math.min(9, Math.ceil(n / 3)); for (let i = 0; i < show; i++) this.scrap(g, [-8, 7, 0, -6, 6, 0, -4, 4, 0][i], -11 - Math.floor(i / 3) * 6, .9, [.2, -.3, .1][i % 3]);
    box(g, -18, -9, 36, 17, 4, '#b8622f'); box(g, -18, -9, 26, 17, 4, C.trim); box(g, -18, -9, 36, 4, 2, '#ffb07c'); box(g, -6, -2, 12, 6, 2, C.suit);
    if (n) this.label(g, full ? n + ' ' + this.text.full : n, 21);
  },
  reach(g, r) { g.strokeStyle = 'rgba(169,236,255,.5)'; g.lineWidth = 3; g.setLineDash([10, 12]); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.setLineDash([]); },
  turret(g, p) {
    const L = Math.min(3, p.level), kind = p.level > 3 && p.kind, k = p.pop > 0 ? 1 + Math.sin(p.pop * 9) * p.pop * .5 : 1; g.scale(2 - k, k);
    oval(g, 9, 4, 27, 11, C.shadow);
    for (const s of [-1, 1]) { g.fillStyle = s < 0 ? '#cdb9b4' : '#8d7480'; g.beginPath(); g.moveTo(s * 8, -14); g.lineTo(s * 24, 3); g.lineTo(s * 19, 9); g.lineTo(s * 5, 2); g.fill(); }
    box(g, -13, -28, 26, 34, 7, '#a88f95'); box(g, -13, -28, 17, 34, 7, '#e2d3c6');
    for (let i = 0; i < p.level; i++) box(g, -8 + i * (kind ? 4 : 6), -8, kind ? 3 : 4, 7, 1.5, C.trim);
    const up = Math.sin(p.aim) < -.1, barrel = () => { g.save(); g.translate(0, -36); g.rotate(p.aim); const q = p.kick * 5;
      if (kind) { const [ys, len, w] = { fast: [[-8, 0, 8], 30, 6], long: [[0], 48, 9], splash: [[0], 26, 18] }[kind];
        for (const y of ys) { box(g, 6 - q, y - w / 2, len, w, 3, C.gun); box(g, 4 + len - q, y - w / 2, 6, w, 2, kind === 'splash' ? C.trim : C.boltGlow); if (p.kick > .6) oval(g, 14 + len, y, 8, w * .6, '#fff'); } }
      else for (const y of L === 1 ? [0] : [-5, 5]) { box(g, 6 - q, y - 4, 22 + L * 3, 8, 3, C.gun); box(g, 26 + L * 3 - q, y - 3, 6, 6, 2, C.boltGlow); if (p.kick > .6) oval(g, 38 + L * 3, y, 7, 5, '#fff'); } g.restore(); };
    if (up) barrel();
    oval(g, 0, -34, 15 + L, 13 + L, C.suitDark); oval(g, -2, -36, 13 + L, 11 + L, C.suit);
    if (L > 1) { g.strokeStyle = C.trim; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -33, 14 + L, 6, 0, 0, Math.PI); g.stroke(); }
    if (L > 2) { box(g, -2, -60, 4, 14, 1, C.gun); oval(g, 0, -61, 5, 5, C.boltGlow); oval(g, -1.5, -62.5, 2, 2, '#fff'); }
    if (!up) barrel();
  },
  trader(g, t, busy) {
    oval(g, 10, 14, 52, 18, C.shadow);
    for (const s of [-1, 1]) box(g, s * 36 - 3, -66, 6, 74, 2, s < 0 ? '#cdb9b4' : '#8d7480');
    const b = Math.sin(t * (busy ? 13 : 2.6)) * 2, arm = busy ? Math.sin(t * 13) * 5 : 0;
    box(g, -17, -34 + b, 34, 34, 9, '#6f8aa0'); box(g, -17, -34 + b, 24, 34, 9, '#9fbccf');
    box(g, -3, -44 + b, 6, 12, 1, C.gun); box(g, -20, -62 + b, 40, 24, 9, '#7f9cb1'); box(g, -20, -62 + b, 31, 22, 9, '#c4dbe8');
    box(g, -14, -56 + b, 28, 12, 6, C.gun); const look = Math.sin(t * .9) * 4;
    oval(g, look - 5, -50 + b, 3.2, t % 4 < .12 ? .6 : 3.6, C.boltGlow); oval(g, look + 5, -50 + b, 3.2, t % 4 < .12 ? .6 : 3.6, C.boltGlow);
    for (const s of [-1, 1]) { g.strokeStyle = '#6f8aa0'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * 17, -24 + b); g.lineTo(s * 28, -14 - arm * s); g.stroke(); }
    box(g, -44, -14, 88, 28, 5, '#8a4a3a'); box(g, -44, -14, 88, 8, 4, '#f3ead9'); box(g, -38, -1, 76, 5, 2, '#6e3630');
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? C.suit : C.trim; g.beginPath(); const x = -48 + i * 16; g.moveTo(x + 4 - i * 1.3, -92); g.lineTo(x + 17 - i * 1.3, -92); g.lineTo(x + 16, -70); g.arc(x + 8, -70, 8, 0, Math.PI); g.fill(); }
  },
  customer(g, c, t) {
    const k = c.look, hue = ['#d85a7f', '#4f8fd0', '#e0a83a', '#7a63c9'][k], tall = [0, 7, -5, 3][k], hop = c.moving ? -Math.abs(Math.sin(t * 11 + c.id)) * 4 : 0;
    oval(g, 4, 2, 15, 6, C.shadow); g.save(); g.translate(0, hop);
    box(g, -9, -8, 7, 10, 3, C.gun); box(g, 2, -8, 7, 10, 3, C.gun);
    box(g, -12, -27 - tall, 24, 23 + tall, 9, 'rgb(60,35,70)'); box(g, -12, -27 - tall, 20, 22 + tall, 9, hue);
    const y = -36 - tall, skin = ['#f0b998', '#a8e0b0', '#8d5a43', '#c4dbe8'][k];
    oval(g, 0, y, 12, 11, skin);
    if (k === 1) for (const s of [-1, 1]) { g.strokeStyle = skin; g.lineWidth = 3; g.beginPath(); g.moveTo(s * 5, y - 8); g.lineTo(s * 9, y - 18); g.stroke(); oval(g, s * 9, y - 19, 3.5, 3.5, C.eye); }
    else { g.fillStyle = k === 3 ? '#8d7480' : hue; g.beginPath(); g.arc(0, y - 2, 12.5, Math.PI, 0); g.fill(); box(g, -14, y - 4, 28, 4, 2, C.suit); }
    const f = c.gone ? -4 : 4; for (const s of [-1, 1]) oval(g, f + s * 4, y + 2, 1.8, 2.3, C.sky);
    if (c.gone) this.scrap(g, -12, -18, .9);
    g.restore();
  },
  bubble(g, n, y) {
    g.fillStyle = C.suit; g.beginPath(); g.roundRect(-25, y - 26, 50, 26, 10); g.fill(); g.beginPath(); g.moveTo(-6, y - 2); g.lineTo(6, y - 2); g.lineTo(0, y + 7); g.fill();
    this.scrap(g, -10, y - 12, .95); g.fillStyle = C.cliff; g.font = '400 18px "Lilita One",Nunito,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 11, y - 12);
  },
  label(g, s, y) { g.font = '400 17px "Lilita One",Nunito,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = C.cliff; g.strokeText(s, 0, y); g.fillStyle = C.suit; g.fillText(s, 0, y); },
  pointer(g, a) { g.save(); g.rotate(a); g.fillStyle = C.cliff; g.beginPath(); g.moveTo(80, 0); g.lineTo(54, -16); g.lineTo(60, 0); g.lineTo(54, 16); g.fill(); g.fillStyle = C.trim; g.beginPath(); g.moveTo(75, 0); g.lineTo(58, -10); g.lineTo(63, 0); g.lineTo(58, 10); g.fill(); g.restore(); },
  rock(g, o) {
    const a = o.a; oval(g, o.x + a * .35, o.y + 2, a * 1.2, a * .5, C.shadow);
    g.fillStyle = C.rockDark; g.beginPath(); g.moveTo(o.x - a, o.y); g.quadraticCurveTo(o.x - a * .9, o.y - a * 1.3, o.x, o.y - a * 1.35);
    g.quadraticCurveTo(o.x + a, o.y - a, o.x + a, o.y); g.quadraticCurveTo(o.x, o.y + a * .5, o.x - a, o.y); g.fill();
    g.fillStyle = C.rock; g.beginPath(); g.moveTo(o.x - a, o.y); g.quadraticCurveTo(o.x - a * .9, o.y - a * 1.3, o.x, o.y - a * 1.35);
    g.quadraticCurveTo(o.x + a * .5, o.y - a * .6, o.x + a * .1, o.y + a * .2); g.quadraticCurveTo(o.x - a * .5, o.y + a * .2, o.x - a, o.y); g.fill();
    oval(g, o.x - a * .32, o.y - a * .95, a * .34, a * .15, C.rockLit, -.4);
  },
  // One stretch of wall between two posts. force is 0 to 1, or -1 when that side is down.
  wall(g, a, b, level, force, flash) {
    const h = 24 + Math.min(3, level) * 6, c = flash > 0 ? '255,255,255' : level > 3 ? '150,140,255' : '79,211,255';
    if (force >= 0) {
      const o = .16 + force * .26; g.fillStyle = `rgba(${c},${o})`;
      if (a.y === b.y) g.fillRect(a.x, a.y - h, b.x - a.x, h); else g.fillRect(a.x - 4, a.y - h, 8, b.y - a.y + h);
      g.strokeStyle = `rgba(${flash > 0 ? c : '201,246,255'},${.35 + force * .65})`; g.lineWidth = 2 + level * .6; g.beginPath();
      if (a.y === b.y) { g.moveTo(a.x, a.y - h); g.lineTo(b.x, b.y - h); g.moveTo(a.x, a.y - 3); g.lineTo(b.x, b.y - 3); } else { g.moveTo(a.x, a.y - h); g.lineTo(b.x, b.y - h); }
      g.stroke();
      if (level > 3) { // a spark that jumps around on shock walls
        g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 6; i++) { const k = i / 6, j = i % 6 ? (Math.random() - .5) * 12 : 0, x = a.x + (b.x - a.x) * k + (a.y === b.y ? 0 : j), y = a.y + (b.y - a.y) * k - h / 2 + (a.y === b.y ? j : 0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
        g.globalAlpha = .55; g.stroke(); g.globalAlpha = 1;
      }
    }
  },
  post(g, level, live) {
    const h = 30 + Math.min(3, level) * 6; oval(g, 5, 3, 13, 6, C.shadow); box(g, -8, -6, 16, 11, 4, '#8d7480'); box(g, -5, -h, 10, h, 3, '#a88f95'); box(g, -5, -h, 6, h, 3, '#e2d3c6');
    for (let i = 0; i < level; i++) box(g, -5, -12 - i * 8, 10, 3, 0, C.trim);
    oval(g, 0, -h - 2, 6, 6, live ? C.boltGlow : '#6d4560'); if (live) oval(g, -1.5, -h - 4, 2.4, 2.4, '#fff');
  },
  plan(g) { const f = CONFIG.walls; g.strokeStyle = 'rgba(169,236,255,.6)'; g.lineWidth = 3; g.setLineDash([10, 12]); g.strokeRect(f.left, f.top, f.right - f.left, f.bottom - f.top); g.setLineDash([]); },
  core(g, t, level = 0, hurt = false, kick = 0) {
    oval(g, 16, 14, 62, 30, C.shadow);
    for (const s of [-1, 1]) { g.fillStyle = s < 0 ? '#cdb9b4' : '#8d7480'; g.beginPath(); g.moveTo(s * 18, -30); g.lineTo(s * 56, 6); g.lineTo(s * 50, 18); g.lineTo(s * 16, 4); g.fill(); }
    box(g, -34, -42, 68, 62, 14, '#a88f95'); box(g, -34, -42, 46, 62, 14, '#e2d3c6');
    box(g, -34, -4, 68, 9, 0, C.trim);
    box(g, -9, 0, 18, 20, 5, C.gun);
    oval(g, 0, -42, 36, 15, '#f7ecdc'); oval(g, 0, -42, 28, 11, C.gun);
    const p = 1 + Math.sin(t * 2.4) * .04;
    oval(g, 0, -62, (38 + level * 3 + kick * 6) * p, (38 + level * 3 + kick * 6) * p, hurt ? 'rgba(255,90,60,.45)' : 'rgba(79,211,255,.16)');
    for (let i = 0; i < level; i++) box(g, -24 + i * 9, -22, 6, 10, 2, C.boltGlow);
    const q = g.createRadialGradient(-9, -73, 2, 0, -62, 27); q.addColorStop(0, '#fff'); q.addColorStop(.45, hurt ? '#ffb199' : '#8be4ff'); q.addColorStop(1, hurt ? '#e0452f' : '#2d8fd0');
    oval(g, 0, -62, 26 * p, 26 * p, q);
    g.strokeStyle = '#f7ecdc'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, -56, 31, 11, 0, 0, Math.PI); g.stroke();
    if (level > 1) { g.strokeStyle = C.trim; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -66, 32, 11, 0, 0, Math.PI); g.stroke(); }
    if (level > 2) { g.beginPath(); g.ellipse(0, -76, 29, 10, 0, 0, Math.PI); g.stroke(); }
  },
  marine(g, m, load) {
    const step = m.moving ? Math.sin(m.walk * 13) : 0, bob = m.moving ? Math.abs(step) * -2.5 : 0;
    const side = Math.cos(m.aim) < 0 ? -1 : 1, up = Math.sin(m.aim) < -.35;
    const gun = () => { g.save(); g.translate(0, -17 + bob); g.rotate(m.aim); if (side < 0) g.scale(1, -1); const k = m.kick * 5;
      box(g, 4 - k, -5, 25, 10, 3, C.gun); box(g, 27 - k, -3, 8, 5, 2, C.boltGlow); box(g, 9 - k, -7, 11, 4, 2, C.trim);
      oval(g, 9 - k, 4, 5, 5, C.suitDark); if (m.kick > .5) oval(g, 38, 0, 8, 6, '#fff'); g.restore(); };
    oval(g, 5, 2, 19, 8, C.shadow);
    box(g, -11, -9 - Math.max(0, step) * 5, 9, 12, 4, C.suitDark); box(g, 2, -9 - Math.max(0, -step) * 5, 9, 12, 4, C.suitDark);
    const pack = () => { if (load) this.stack(g, load, m.back * 17, -27 + bob, m.back * .5 + step * .3); };
    if (up) gun(); else pack();
    box(g, -side * 15 - 6, -29 + bob, 12, 20, 5, '#8d7480');
    box(g, -13, -29 + bob, 26, 24, 9, C.suitDark); box(g, -13, -29 + bob, 20, 23, 9, C.suit); box(g, -13, -13 + bob, 26, 5, 1, C.trim);
    const hx = Math.cos(m.aim) * 2, hy = -40 + bob;
    oval(g, hx, hy, 16, 15, C.suitDark); oval(g, hx - 2, hy - 1.5, 14, 13, C.suit);
    if (!up) { const vx = hx + Math.cos(m.aim) * 5, vy = hy + 1 + Math.sin(m.aim) * 2; oval(g, vx, vy, 10.5, 8, C.visor); oval(g, vx - 3, vy - 3, 4.5, 2.4, C.visorLit, -.3); }
    else box(g, hx - 7, hy - 2, 14, 5, 2, C.trim);
    if (!up) gun(); else pack();
  },
  bug(g, b, t) {
    const w = Math.sin(t * (b.kind === 'runner' || b.kind === 'mite' ? 26 : b.kind === 'brute' ? 9 : 16) + b.id), hit = b.flash > 0, c = C.kinds[b.kind] || C, k = b.r / CONFIG.bug.radius; g.scale(k, k);
    oval(g, 4, 6, 19, 12, C.shadow);
    g.save(); g.rotate(b.dir); g.lineCap = 'round'; g.strokeStyle = hit ? '#fff' : C.leg; g.lineWidth = 3.5;
    for (const s of [-1, 1]) for (let i = -1; i < 2; i++) { const k = w * (i ? 1 : -1) * s * 3;
      g.beginPath(); g.moveTo(i * 7, s * 7); g.lineTo(i * 10 + k, s * 17); g.lineTo(i * 13 + k + 2, s * 22); g.stroke(); }
    g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(18, s * 5); g.quadraticCurveTo(28, s * (9 + w), 28, s * 2); g.stroke(); }
    if (b.kind === 'brute') { g.fillStyle = hit ? '#fff' : C.suit; for (const s of [-1, 1]) for (const x of [-10, 0]) { g.beginPath(); g.moveTo(x - 4, s * 10); g.lineTo(x - 4, s * 20); g.lineTo(x + 5, s * 10); g.fill(); } }
    const thin = b.kind === 'runner' ? .72 : 1; oval(g, 15, 0, 9, 9 * thin, hit ? '#fff' : c.shellDark);
    oval(g, -2, 0, 17, 13.5 * thin, hit ? '#fff' : c.shellDark); oval(g, -2, -1, 15.5, 11.5 * thin, hit ? '#fff' : c.shell);
    if (!hit) { oval(g, -5, -6 * thin, 8, 2.8, c.shellLit, -.15); g.strokeStyle = c.shellDark; g.lineWidth = 2; g.beginPath(); g.moveTo(-18, 0); g.lineTo(12, 0); g.stroke();
      for (const s of [-1, 1]) { oval(g, 18, s * 4.5, 3.4, 3.4, C.eye); oval(g, 19, s * 4.5, 1.4, 1.8, C.sky); }
      if (b.kind === 'spitter') { const full = 1 - Math.max(0, Math.min(1, b.bite / 2)); oval(g, -7, 0, 9, 9, C.acidDark); oval(g, -7, 0, 5 + full * 3, 5 + full * 3, C.acid); oval(g, -9, -2, 2.2, 2.2, '#fff'); box(g, 20, -3, 10, 6, 3, c.shellDark); oval(g, 30, 0, 3, 3, C.acid); } // the sac fills up before each shot
      if (b.kind === 'splitter') for (const [x, y] of [[-10, -4], [-9, 5], [2, 1]]) { oval(g, x, y, 5.5, 5, c.shellDark); oval(g, x, y, 4.2, 3.8, c.shellLit); oval(g, x + 1, y, 1.5, 1.5, C.sky); } } // three small ones showing through the shell
    g.restore();
  },
  // A ball of acid in the air, with its shadow on the ground. k runs from 0 to 1 along its path.
  spit(g, k) { const h = 14 + Math.sin(k * Math.PI) * 34; oval(g, 0, 0, 8, 4, C.shadow); oval(g, 0, -h, 8.5, 8.5, C.acidDark); oval(g, 0, -h, 6.5, 6.5, C.acid); oval(g, -2, -h - 2, 2.2, 2.2, '#fff'); },
  shade(g) { oval(g, 0, 0, 15, 6, C.shadow); },
  // A flying collector. load is how many pieces hang under it.
  drone(g, t, load, id) {
    const y = Math.sin(t * 5 + id * 2) * 3; for (let i = 0; i < Math.min(4, Math.ceil(load / 3)); i++) this.scrap(g, i % 2 ? 6 : -6, y + 12 + (i > 1 ? 5 : 0), .9);
    for (const s of [-1, 1]) { box(g, s * 15 - 7, y - 4, 14, 4, 2, C.gun); oval(g, s * 19, y - 8, t ? 12 * Math.abs(Math.sin(t * 40 + s)) + 2 : 11, 2.5, 'rgba(243,234,217,.75)'); }
    box(g, -12, y - 9, 24, 17, 7, C.suitDark); box(g, -12, y - 9, 19, 16, 7, C.suit); box(g, -12, y + 2, 24, 4, 1, C.trim); oval(g, 0, y - 2, 5, 4, C.gun); oval(g, 0, y - 2, 3, 2.6, C.boltGlow);
  },
  // An explosion. k runs from 0 to 1; beam is true for the airstrike.
  ring(g, r, k, beam) {
    g.globalAlpha = (1 - k) * .8; if (beam) { g.fillStyle = C.bolt; g.fillRect(-7 * (1 - k), -900, 14 * (1 - k), 900); }
    oval(g, 0, 0, r * (.4 + k * .6), r * (.4 + k * .6) * .8, 'rgba(255,122,47,.35)'); g.strokeStyle = '#ffd86b'; g.lineWidth = 5 * (1 - k) + 1; g.beginPath(); g.ellipse(0, 0, r * (.4 + k * .6), r * (.4 + k * .6) * .8, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
  },
  bolt(g, b) {
    g.lineCap = 'round'; const dx = Math.cos(b.dir), dy = Math.sin(b.dir);
    const f = b.big || 1; for (const [w, c] of [[9 * f, 'rgba(79,211,255,.35)'], [4 * f, C.bolt]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(b.x - dx * 18, b.y - dy * 18); g.lineTo(b.x, b.y); g.stroke(); }
  }
};
}
