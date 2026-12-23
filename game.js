{
const K = CONFIG, T = THEME, sfx = SOUND.play, TAU = Math.PI * 2, $ = id => document.getElementById(id);
const cv = $('view'), g = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let room = [0, 0]; // where the home screen's title ends and its buttons begin
let W = 1, H = 1, S = 1, mode = 'stick', paused = false, last = 0, clock = 0, shake = 0, nextId = 1;
let m, bugs, born = [], spits = [], bolts, bits, kills, time, spawnIn, started, target = null, best = 0;
let scrap, carry, stock, coins, line, flying, handIn, serveIn, lesson, selling = 0; // stock: scrap in the trader's crate; lesson: 0 move, 1 pick up, 2 sell, 3 build, 4 done
let pads, floats = [], onPad = null, onFor = 0, payDebt = 0, takeIn = 0, core, sides, over = false, drones = [], rings = [], bombs = [], bombIn = 0, used = {}, mine, wave, diff = 'medium', revives = 0, banked = 0, meta = { alloy: 0 }, from = 1; // from: the wave this run starts at, as the player sees it; meta is kept between runs; banked is how much of this run's alloy is already saved; born: bugs that join on the next frame; mine: the marine's own tally of bugs and damage, like the one each pad keeps; wave: n counts from 0, left is bugs still to come, rest is break time left, t is time since it started or was cleared; sides: top, right, bottom, left
const P = K.trader, blocks = [{ x: 0, y: 0, r: K.core.radius }, { x: P.x, y: P.y, r: P.radius }];
const level = type => pads.find(p => p.type === type).level, cap = () => K.carry.value[level('carry')], perk = k => { const p = K.perks[k], n = meta[k] || 0, l = Math.min(n, p.cost.length); return p.add * l + (p.rank || 0) * (n - l); }, power = () => K.damage.value[level('damage')] * boosted(pads.find(p => p.type === 'damage')) * (1 + perk('damage')), maxHp = () => K.marine.health + perk('health');
const mount = p => ({ x: p.x, y: p.y - K.turret.behindPad }), O = K.overcharge, boosted = p => 1 + O.damage * p.boost;
const gun = (p, l = p.level) => { const k = p.type === 'turret' && l > 3 && K.turret.kinds[p.kind], G = k || K[p.type], i = k ? l - 4 : Math.min(l, G.range.length) - 1; return { range: G.range[i], fireEvery: G.fireEvery[i], damage: G.damage[i], blast: k && k.blast ? k.blast[i] : 0 }; };
const choosing = p => p.type === 'turret' && p.level === 3; // the next level needs a kind
const price = p => K[p.type].cost[p.level] || (O.cost[p.type] && Math.round(O.cost[p.type] * O.grow ** p.boost / 5) * 5); // maxed pads sell boosts; no price means nothing left to buy
const block = p => blocks.push({ ...mount(p), r: K.turret.radius });
const stick = { on: false, id: null, x: 0, y: 0, dx: 0, dy: 0 }, keys = new Set();
const load = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), loud = o => Math.max(.2, 1 - dist(o, m) / 700); // loud: things far from the marine sound quieter

// What wave n (from 0) looks like. past counts waves beyond the list in config.js.
function waveAt(n) {
  const list = K.waves.list, E = K.waves.endless, past = Math.max(0, n - list.length + 1), w = list[n] || list[list.length - 1], d = K.difficulty[diff];
  const type = past ? (past % 2 ? null : E.order[(past / 2 - 1) % E.order.length]) : w.type, v = K.waves.types[type] || { bugs: 1, every: 1, health: 1, mix: past ? E.mix : {} };
  const late = {}, slow = Math.max(0, n + 1 - E.slowFrom); for (const k in E.late) if (n + 1 >= E.late[k].from) late[k] = E.late[k].share;
  return { type, mix: { ...late, ...v.mix }, every: Math.max(E.minEvery, w.every * E.every ** past * v.every), bugs: Math.round((w.bugs + E.bugs * past) * v.bugs * d.bugs),
    health: Math.max(1, w.health * E.health ** (past - slow) * E.slowHealth ** slow * v.health * d.health), max: Math.min(E.maxCap, K.waves.max + E.max * past) };
}
const plain = { health: 1, speed: 1, size: 1, bite: 1, scrap: 1 };
function newBug(x, y, kind = null) {
  const w = waveAt(wave.n); let roll = Math.random(); if (!kind) for (const k in w.mix) { if (roll < w.mix[k]) { kind = k; break; } roll -= w.mix[k]; }
  const s = K.bug.kinds[kind] || plain;
  return { id: nextId++, x, y, kind, r: K.bug.radius * s.size, power: s.bite, scrap: s.scrap, hp: Math.max(1, Math.round(w.health * s.health)), dir: Math.atan2(-y, -x), hunter: Math.random() < K.bug.hunters, flash: 0, bite: 0, speed: (K.bug.speed + (Math.random() - .5) * 2 * K.bug.speedJitter) * s.speed };
}
const newMarine = () => ({ x: 0, y: 95, hp: maxHp(), aim: Math.PI / 2, back: -1, fire: 0, kick: 0, walk: 0, moving: false, down: 0, hurt: 9 });
const tally = { kills: 0, dealt: 0, blasts: 0, struck: 0 }; // for the end screen; struck is how many bugs its blasts hit in all
function reset() {
  m = newMarine(); bolts = []; spits = []; born = []; bits = []; kills = 0; time = 0; spawnIn = 1; started = false; target = null;
  wave = { n: 0, left: 0, rest: 0, t: 0 }; mine = { ...tally };
  bugs = [newBug(-105, -190), newBug(120, -215), newBug(15, -265)]; wave.left = waveAt(0).bugs - bugs.length;
  pads = K.pads.map(p => ({ ...p, ...tally, level: 0, boost: 0, kind: null, paid: 0, aim: Math.atan2(p.y, p.x), fire: 0, kick: 0, pop: 0, bin: 0 })); takeIn = 0; blocks.length = 2; floats = []; onPad = null; drones = []; rings = []; bombs = []; used = { airstrike: 0, repair: 0 };
  const ready = pads.filter(p => p.type === 'turret').slice(0, perk('head')); for (const p of ready) { p.level = 1; block(p); }
  core = { hp: coreMax(), hurt: 99 }; revives = K.revives + perk('revive'); banked = 0; sides = [0, 1, 2, 3].map(() => ({ hp: 0, hurt: 9, off: 0, flash: 0 })); over = false; $('end').hidden = true;
  scrap = []; carry = 0; stock = 0; coins = perk('coins'); flying = []; handIn = 0; serveIn = 0; lesson = ready.length ? 4 : 0;
  line = Array.from({ length: P.line }, (_, i) => ({ ...newCustomer(), ...place(i) }));
  if (from > 1) { wave = { n: from - 2, left: 0, rest: K.later.prep * (from - 1), t: 9, prep: true }; bugs = []; coins += headCoins(); lesson = 4; }
  $('downMsg').hidden = true; teach(); hud();
}
const place = i => ({ x: P.x - 62 - i * 36, y: P.y + 8 });
let lastLook = 0;
const newCustomer = () => ({ id: nextId++, x: P.x - 420, y: P.y + 8, look: lastLook = (lastLook + 1 + Math.floor(Math.random() * 3)) % 4,
  want: P.wantMin + Math.floor(Math.random() * (P.wantMax - P.wantMin + 1)), got: 0, pay: 0, gone: 0, moving: false });
function teach() {
  $('hint').hidden = lesson === 4 || (lesson === 3 && coins < K.turret.cost[0]);
  $('hint').textContent = lesson === 3 ? T.text.build : lesson === 1 ? T.text.pick : lesson === 2 ? T.text.carry : mode === 'stick' ? 'Drag your thumb anywhere to move' : 'Tap the ground to walk there';
}
function drop(x, y, n) {
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 40 + Math.random() * 90; scrap.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, turn: Math.random() * 3, age: 0 }); }
  if (scrap.length > K.scrap.maxOnGround) scrap.splice(0, scrap.length - K.scrap.maxOnGround);
}
const fly = (kind, x, y, to, wait = 0) => flying.push({ kind, x, y, to, t: -wait });

function build(p) {
  if (!K[p.type].cost[p.level]) {
    p.boost++; p.paid = 0; p.pop = .7; onFor = 0; shake = 3; sfx('build'); floats.push({ x: p.x, y: p.y - 60, s: T.text.boosted(p.type, O.damage, O.reactorHealth), t: 0 });
    const at = p.type === 'turret' ? mount(p) : p; burst(at.x, at.y - 15, T.colors.boltGlow, 14, 200); if (p.type === 'reactor') core.hp += O.reactorHealth; return;
  }
  const first = p.type === 'turret' && !p.level; floats.push({ x: p.x, y: p.y - 60, s: T.text.done[p.type][p.level], t: 0 });
  p.level++; p.paid = 0; p.pop = .7; onFor = 0; shake = 5; sfx('build');
  const at = p.type === 'turret' ? mount(p) : p; burst(at.x, at.y - 15, T.colors.trim, 14, 230); burst(at.x, at.y - 15, T.colors.suit, 10, 170);
  if (first) block(p);
  if (p.type === 'reactor') core.hp += K.reactor.health[p.level] - K.reactor.health[p.level - 1];
  if (p.type === 'walls') for (const s of sides) { s.hp = wallMax(); s.off = 0; }
  if (p.type === 'turret' && lesson < 4) lesson = 4; teach();
}
function spend(dt) {
  const p = m.down ? null : pads.find(p => price(p) && Math.hypot(m.x - p.x, (m.y - p.y) / .72) < K.pad.r + 5) || null;
  if (p !== onPad) { onPad = p; onFor = 0; payDebt = 0; }
  if (!p) return; if (m.moving) { onFor = 0; return; } onFor += dt; if (onFor < K.pad.wait || !coins || (choosing(p) && !p.kind)) return;
  payDebt += Math.max(28, price(p) / K.pad.payOver) * dt; const n = Math.min(Math.floor(payDebt), coins, price(p) - p.paid);
  if (n > 0) { payDebt -= n; coins -= n; p.paid += n; sfx('pay', 1, p.paid / price(p) * 12); if (flying.length < 40) fly('coin', m.x, m.y - 24, { x: p.x, y: p.y }); if (p.paid >= price(p)) build(p); }
}
function turrets(dt) {
  for (const p of pads) {
    p.pop = Math.max(0, p.pop - dt); p.kick = Math.max(0, p.kick - dt * 9); p.fire -= dt; if (!p.level || (p.type !== 'turret' && p.type !== 'reactor')) continue;
    const L = Math.min(2, p.level - 1), big = p.type === 'reactor', G = gun(p), c = big ? { x: 0, y: 0 } : mount(p), lift = big ? 62 : 36; let near = null, nd = Infinity;
    for (const b of bugs) { const d = Math.hypot(b.x, b.y) * (K.bug.kinds[b.kind]?.spit?.urgent ?? 1); if (b.hp > 0 && d < nd && dist(c, b) < G.range) { nd = d; near = b; } } // of the bugs in range, the one closest to the reactor
    if (!near) continue; p.aim = Math.atan2(near.y - c.y + lift, near.x - c.x);
    if (p.fire <= 0) { p.fire = G.fireEvery; p.kick = 1; sfx(big ? 'cannon' : 'turret', loud(c)); bolts.push({ x: c.x + Math.cos(p.aim) * 24, y: c.y - lift + Math.sin(p.aim) * 24, dir: p.aim, left: G.range * 1.4, from: p, blast: G.blast, dmg: G.damage * boosted(p) * (big ? 1 : 1 + perk('turret')), big: (big ? 1.5 : .8) + L * .25 }); }
  }
}

// Collector drones fetch loose scrap, nearest first, and drop it into the trader's crate.
function collect(dt) {
  const L = level('drone'); if (!L) return; const D = K.drone, i = L - 1;
  while (drones.length < D.count[i]) drones.push({ id: drones.length, x: P.crate.x, y: P.crate.y, load: 0 });
  for (const d of drones) {
    const full = d.load >= D.holds[i], spot = full ? null : scrap.reduce((a, s) => s.age < .35 || drones.some(o => o !== d && o.goal === s) || (a && dist(a, d) <= dist(s, d)) ? a : s, null);
    d.goal = spot; const to = spot || P.crate, l = dist(to, d), v = Math.min(l, D.speed[i] * dt); if (l > 1) { d.x += (to.x - d.x) / l * v; d.y += (to.y - d.y) / l * v; }
    if (spot && l < D.reach) for (const s of scrap) if (!s.taken && d.load < D.holds[i] && s.age >= .35 && dist(s, d) < D.reach) { s.taken = true; d.load++; }
    if (!spot && l < 8 && d.load) { stock += d.load; for (let n = 0; n < Math.min(6, d.load); n++) fly('scrap', d.x, d.y - 40, { x: P.crate.x, y: P.crate.y - 12 }, n * .1); d.load = 0; sfx('sell', loud(d)); }
  }
  scrap = scrap.filter(s => !s.taken);
}
// Emergency buys
const freeHelp = k => k === 'airstrike' ? Math.max(0, perk('strike') - used[k]) : 0; // free airstrikes do not raise the price
const helpCost = k => freeHelp(k) ? 0 : Math.round(K.emergency[k].cost * K.emergency.grow ** (used[k] - (k === 'airstrike' ? perk('strike') : 0)) / 5) * 5;
const canHelp = k => started && !over && !paused && coins >= helpCost(k) && (k === 'repair' ? core.hp < coreMax() : bugs.length > 0 && !bombs.length);
function callHelp(k) {
  if ($('help').hidden || !canHelp(k)) return; const E = K.emergency[k]; coins -= helpCost(k); used[k]++;
  if (k === 'airstrike') { bombs = Array.from({ length: E.bombs }, () => waveAt(wave.n).health * E.damage); bombIn = 0; }
  else { core.hp = Math.min(coreMax(), core.hp + coreMax() * E.share); sfx('revive'); burst(0, -40, T.colors.boltGlow, 26, 320); floats.push({ x: 0, y: -110, s: T.text.repaired, t: 0 }); }
  hud();
}
function strike(dt) {
  if (!bombs.length || (bombIn -= dt) > 0) return; const A = K.emergency.airstrike, near = bugs.filter(b => b.hp > 0 && dist(b, m) < A.range); bombIn = A.every;
  const b = near[Math.floor(Math.random() * near.length)], dmg = bombs.pop(); if (b) { shake = Math.max(shake, 5); boom(b.x, b.y, A.blast, dmg, null, true); }
}
function boom(x, y, r, dmg, by, beam) {
  rings.push({ x, y, r, beam, t: 0 }); sfx('boom', beam ? 1 : loud({ x, y }) * .5); burst(x, y, T.colors.trim, beam ? 10 : 4, 190); if (by) by.blasts++;
  for (const e of bugs) if (e.hp > 0 && Math.hypot(e.x - x, e.y - y) < r + e.r) { if (by) by.struck++; harm(e, dmg, by); }
}
// by is whoever fired: a pad, or the marine's tally. Damage beyond what the bug had left does not count.
function harm(e, dmg, by) { if (by) by.dealt += Math.min(dmg, e.hp); e.hp -= dmg; e.flash = .08; if (e.hp <= 0) kill(e, by); }

function economy(dt) {
  spend(dt); for (const f of floats) f.t += dt / 1.3; floats = floats.filter(f => f.t < 1);
  if (lesson === 3 && $('hint').hidden === coins >= K.turret.cost[0]) teach();
  for (const f of flying) f.t += dt / .38; flying = flying.filter(f => f.t < 1);
  for (const s of scrap) {
    s.age += dt; const d = Math.hypot(m.x - s.x, m.y - s.y);
    if (!m.down && s.age > .35 && d < K.scrap.pickup && carry < cap()) {
      if (d < 16) { s.taken = true; carry++; sfx('pickup', 1, carry / cap() * 9); if (lesson < 2) { lesson = 2; teach(); } }
      else { const v = 330 * dt / d; s.x += (m.x - s.x) * Math.min(1, v); s.y += (m.y - s.y) * Math.min(1, v); }
    } else { s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= .9; s.vy *= .9; }
  }
  scrap = scrap.filter(s => !s.taken); takeIn -= dt;
  if (!m.down && takeIn <= 0 && carry < cap()) {
    const p = pads.find(p => p.bin && dist(crate(p), m) < K.crate.reach);
    if (p) { const c = crate(p); p.bin--; carry++; sfx('pickup', 1, carry / cap() * 9); takeIn = K.crate.takeEvery; fly('scrap', c.x, c.y - 14, null); if (lesson < 2) { lesson = 2; teach(); } }
  }
  if (scrap.length && lesson === 0 && started) { lesson = 1; teach(); }
  const front = line.find(c => !c.gone), pad = P.pad; handIn = Math.max(0, handIn - dt); serveIn = Math.max(0, serveIn - dt); selling = Math.max(0, selling - dt);
  if (!m.down && carry && handIn <= 0 && Math.hypot(m.x - pad.x, (m.y - pad.y) / .72) < pad.r + 6) {
    handIn = P.handEvery; carry--; stock++; sfx('sell'); fly('scrap', m.x + m.back * 17, m.y - 27 - carry * T.stackGap(carry + 1), { x: P.crate.x, y: P.crate.y - 12 });
  }
  if (stock && serveIn <= 0 && front && !front.moving && front.got < front.want) {
    serveIn = P.serveEvery; stock--; front.got++; selling = .3; fly('scrap', P.crate.x, P.crate.y - 14, { x: front.x + 8, y: front.y - 20 });
    if (front.got === front.want) front.pay = P.payAfter;
  }
  collect(dt); let i = 0;
  for (const c of line) {
    if (c.pay > 0 && (c.pay -= dt) <= 0) {
      const n = c.want * P.coinsPerScrap; coins += n; c.gone = .01; sfx('coins'); if (lesson < 3) { lesson = 3; teach(); }
      for (let j = 0; j < Math.min(n, 12); j++) fly('coin', c.x, c.y - 24, null, j * .13);
    }
    const to = c.gone ? { x: P.x - 60 - c.gone * 80, y: P.y + 58 } : place(i++);
    if (c.gone) c.gone += dt;
    const dx = to.x - c.x, dy = to.y - c.y, d = Math.hypot(dx, dy), v = P.customerSpeed * dt;
    c.moving = d > 2; if (c.moving) { const k = Math.min(1, v / d); c.x += dx * k; c.y += dy * k; }
  }
  line = line.filter(c => c.gone < 4);
  if (i < P.line) line.push(newCustomer());
}

// Slide around the reactor and the trader instead of getting stuck on it.
function walk(o, dx, dy, step, r) {
  for (const c of blocks) {
    const d = dist(o, c) || 1, nx = (o.x - c.x) / d, ny = (o.y - c.y) / d;
    if (d < c.r + r + 4 && dx * nx + dy * ny < 0) { const s = dx * -ny + dy * nx < 0 ? -1 : 1, l = Math.hypot(dx, dy); dx = -ny * s * l; dy = nx * s * l; }
  }
  o.x += dx * step; o.y += dy * step; keepOut(o, r);
}
function keepOut(o, r) {
  for (const c of blocks) { const d = dist(o, c) || 1, k = (c.r + r) / d; if (k > 1) { o.x = c.x + (o.x - c.x) * k; o.y = c.y + (o.y - c.y) * k; } }
  const e = Math.hypot(o.x, o.y), max = K.world.radius - 22; if (e > max) { o.x *= max / e; o.y *= max / e; }
}
function burst(x, y, color, n, power) {
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = power * (.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .45, r: 2 + Math.random() * 4, color }); }
}
// Energy walls. Bugs are checked once a frame, after everything that can push them.
const F = K.walls, GAP = 15, coreMax = () => K.reactor.health[level('reactor')] + O.reactorHealth * pads.find(p => p.type === 'reactor').boost + perk('reactor'), wallMax = () => F.health[level('walls') - 1] * (1 + perk('walls'));
const inside = (x, y) => x > F.left - GAP && x < F.right + GAP && y > F.top - GAP && y < F.bottom + GAP;
const sideOf = (x, y) => y <= F.top - GAP ? 0 : x >= F.right + GAP ? 1 : y >= F.bottom + GAP ? 2 : 3;
const segments = [], posts = [];
{ const nx = 5, ny = 6, X = i => F.left + (F.right - F.left) * i / nx, Y = i => F.top + (F.bottom - F.top) * i / ny;
  for (let i = 0; i < nx; i++) for (const [s, y] of [[0, F.top], [2, F.bottom]]) segments.push({ s, a: { x: X(i), y }, b: { x: X(i + 1), y } });
  for (let i = 0; i < ny; i++) for (const [s, x] of [[1, F.right], [3, F.left]]) segments.push({ s, a: { x, y: Y(i) }, b: { x, y: Y(i + 1) } });
  for (let i = 0; i <= nx; i++) posts.push({ s: 0, x: X(i), y: F.top }, { s: 2, x: X(i), y: F.bottom });
  for (let i = 1; i < ny; i++) posts.push({ s: 1, x: F.right, y: Y(i) }, { s: 3, x: F.left, y: Y(i) }); }
function guard(dt) {
  const up = level('walls') > 0;
  if (up) for (const s of sides) {
    s.hurt += dt; s.flash -= dt;
    if (s.off > 0) { s.off -= dt; if (s.off <= 0) s.hp = wallMax() / 2; } else if (s.hurt > F.healDelay) s.hp = Math.min(wallMax(), s.hp + F.healPerSec * dt);
  }
  for (const b of bugs) {
    if (b.hp > 0 && up && b.px !== undefined && !inside(b.px, b.py) && inside(b.x, b.y)) {
      const k = sideOf(b.px, b.py), s = sides[k];
      if (s.off <= 0) {
        if (k === 0) b.y = F.top - GAP; else if (k === 1) b.x = F.right + GAP; else if (k === 2) b.y = F.bottom + GAP; else b.x = F.left - GAP;
        if (b.bite <= 0) { b.bite = K.bug.biteEvery; s.hp -= K.bug.bite * b.power; s.hurt = 0; const zap = F.shock[level('walls') - 1]; if (zap && b.hp > 0) harm(b, zap, pads.find(p => p.type === 'walls')); s.flash = .07; sfx('zap', loud(b)); burst(b.x + Math.cos(b.dir) * 16, b.y + Math.sin(b.dir) * 16, T.colors.boltGlow, 3, 90);
          if (s.hp <= 0) { s.hp = 0; s.off = F.restart; shake = 7; sfx('wallDown'); for (const p of posts) if (p.s === k) burst(p.x, p.y - 20, T.colors.boltGlow, 5, 150); } }
      }
    }
    b.px = b.x; b.py = b.y;
  }
}
function hitCore(dmg, x, y) {
  core.hp -= dmg; core.hurt = 0; sfx('core'); shake = Math.max(shake, 3); burst(x, y, T.colors.trim, 4, 110);
  if (core.hp > 0) return;
  core.hp = 0; finish();
}
function hitMarine(dmg) {
  m.hp -= dmg; m.hurt = 0; sfx('hurt'); shake = 5; burst(m.x, m.y - 18, T.colors.trim, 5, 110);
  if (m.hp > 0) return;
  m.hp = 0; m.down = K.marine.respawn; drop(m.x, m.y, carry); carry = 0; target = null; burst(m.x, m.y - 15, T.colors.suit, 16, 200);
  if (revives > 0) { revives--; sfx('down'); $('livesLeft').textContent = T.text.revives(revives); $('downMsg').hidden = false; } else finish();
}
// Acid flies over walls to the spot it was aimed at. It hurts the marine or the reactor, whichever it meets first.
function spitAt(b, spit, to) {
  b.bite = spit.every; const x = b.x + Math.cos(b.dir) * b.r, y = b.y + Math.sin(b.dir) * b.r, l = Math.hypot(to.x - x, to.y - y) || 1;
  spits.push({ x, y, vx: (to.x - x) / l * spit.speed, vy: (to.y - y) / l * spit.speed, left: l + 10, far: l + 10, dmg: spit.damage, core: spit.core }); sfx('spit', loud(b));
}
function acid(dt) {
  for (const s of spits) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.left -= Math.hypot(s.vx, s.vy) * dt;
    if (!m.down && dist(s, m) < K.marine.radius + 6) { s.left = 0; hitMarine(s.dmg); }
    else if (Math.hypot(s.x, s.y) < K.core.radius) { s.left = 0; hitCore(s.core, s.x, s.y); }
    if (s.left <= 0) burst(s.x, s.y, T.colors.acid, 7, 110);
  }
  spits = spits.filter(s => s.left > 0);
}
const milestone = n => n % K.alloy.every === 0; // n is a wave number as the player sees it
const paid = n => n * (n + 1) / 2 + n * K.alloy.base + Math.floor(n / K.alloy.every) * K.alloy.milestone; // alloy for clearing waves 1 to n, before difficulty
const earned = () => Math.ceil((paid(wave.n + (wave.rest > 0)) - paid(from - 1)) * K.difficulty[diff].alloy);
const waveCoins = n => waveAt(n).bugs * (1 + K.scrap.extraChance) * P.coinsPerScrap; // roughly what wave n (from 0) pays
const headCoins = () => { let c = 0; for (let n = 0; n < from - 1; n++) c += waveCoins(n); return Math.round(c * K.later.coins / 10) * 10; };
const skipCoins = () => wave.prep ? 0 : Math.round(waveCoins(wave.n + 1) * K.waves.skip * wave.rest / K.waves.rest);
const canSkip = () => started && !over && !paused && !m.down && wave.rest > 0;
function nextWave() {
  if (!canSkip()) return; const n = skipCoins(); coins += n; wave.rest = 1e-6; // the next frame starts the wave
  if (n) { sfx('coins'); floats.push({ x: m.x, y: m.y - 70, s: '+' + n, t: 0 }); } hud();
}
const bestWave = () => +load('sd-wave-' + diff, 0) || 0;
const saveMeta = () => save('sd-meta', JSON.stringify(meta));
function bank() { const n = earned(); if (n <= banked) return; meta.alloy += n - banked; banked = n; saveMeta(); } // saves whatever is new, so closing the page keeps every cleared wave
function finish() {
  if (over) return; over = true; bank(); shake = 14; sfx('lose');
  if (core.hp <= 0) for (const c of [T.colors.boltGlow, T.colors.trim, T.colors.suit]) burst(0, -40, c, 26, 480);
  $('downMsg').hidden = true; $('hint').hidden = true; hud(); setTimeout(() => { if (over) showEnd(); }, 900);
}
function showEnd() {
  const s = Math.floor(time), text = T.text.lose; $('endTitle').textContent = core.hp <= 0 ? text.title : text.down; $('endAlloy').textContent = T.text.earned(earned());
  $('endText').textContent = text.body(wave.n + 1, Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), kills, diffName()); $('endBest').textContent = T.text.bestWave(bestWave(), diffName()); showTally('endTally'); $('end').hidden = false; $('again').focus({ preventScroll: true }); $('end').firstElementChild.scrollTop = 0;
}
// Who did the work: one row per built turret, the reactor's gun and the marine, most damage first.
function showTally(id) {
  const rows = [{ ...mine, name: T.text.tally.marine, note: '' }, ...pads.filter(p => p.level && (p.type === 'turret' || p.type === 'reactor' || p.dealt)).map(p => ({ ...p, name: T.text.tally[p.type](p), note: T.text.tally.note(p) }))].sort((a, b) => b.dealt - a.dealt), top = rows[0].dealt || 1;
  const el = (tag, s, ...kids) => { const e = document.createElement(tag); e.append(s, ...kids); return e; };
  $(id).tBodies[0].replaceChildren(...rows.map(r => {
    const bar = el('i', ''), name = el('th', r.name, el('small', r.note), bar); name.scope = 'row'; bar.style.width = r.dealt / top * 100 + '%';
    return el('tr', name, el('td', r.kills.toLocaleString()), el('td', Math.round(r.dealt).toLocaleString()));
  }));
}
function waves(dt) {
  if (over) return; const w = waveAt(wave.n); wave.t += dt;
  if (wave.rest > 0) { wave.rest -= dt; if (wave.rest <= 0) { wave = { n: wave.n + 1, left: waveAt(wave.n + 1).bugs, rest: 0, t: 0 }; spawnIn = 1; sfx('wave'); } return; }
  if (!wave.left && !bugs.length) { wave.rest = K.waves.rest; wave.t = 0; bank(); sfx(milestone(wave.n + 1) ? 'win' : 'clear'); return; }
  spawnIn -= dt; if (spawnIn > 0 || !wave.left) return;
  spawnIn = w.every; if (bugs.length < w.max && !m.down && spawn()) wave.left--;
}
const crate = p => p.crate || ({ x: p.x - Math.sign(p.x) * K.crate.x, y: p.y - K.crate.y });
function kill(b, by) {
  b.hp = 0; kills++; if (by) by.kills++; sfx('squish', loud(b)); const n = b.scrap + (Math.random() < K.scrap.extraChance);
  if (by && by.type !== 'walls' && by.bin < K.crate.holds) { by.bin = Math.min(K.crate.holds, by.bin + n); const c = crate(by); for (let i = 0; i < n; i++) fly('scrap', b.x, b.y, { x: c.x, y: c.y - 12 }, i * .2); } else drop(b.x, b.y, n);
  burst(b.x, b.y, T.colors.goo, 9, 150); burst(b.x, b.y, T.colors.shell, 5, 190);
  const split = K.bug.kinds[b.kind]?.split; if (split) for (let i = 0; i < split.count; i++) { // px and py keep the small ones on the same side of a wall
    const a = b.dir + (i + .5) / split.count * TAU; born.push({ ...newBug(b.x + Math.cos(a) * 14, b.y + Math.sin(a) * 14, split.into), hunter: b.hunter, px: b.px, py: b.py }); } }
function spawn() {
  const d = Math.hypot(W, H) / 2 / S + 30;
  for (let i = 0; i < 24; i++) {
    const a = Math.random() * TAU, x = m.x + Math.cos(a) * d, y = m.y + Math.sin(a) * d, r = Math.hypot(x, y);
    if (r < K.world.radius - 25 && (r > 380 || (!inside(x, y) && r > 260))) { bugs.push(newBug(x, y)); return true; }
  }
  return false;
}
function wish() {
  let x = (keys.has('d') || keys.has('arrowright')) - (keys.has('a') || keys.has('arrowleft'));
  let y = (keys.has('s') || keys.has('arrowdown')) - (keys.has('w') || keys.has('arrowup'));
  if (x || y) { target = null; const l = Math.hypot(x, y); return [x / l, y / l]; }
  if (stick.on && mode === 'stick') { const l = Math.hypot(stick.dx, stick.dy); return l < 8 ? [0, 0] : [stick.dx / l * Math.min(1, l / 40), stick.dy / l * Math.min(1, l / 40)]; }
  if (target) { const l = dist(m, target); if (l < 5) target = null; else return [(target.x - m.x) / l * Math.min(1, l / 14), (target.y - m.y) / l * Math.min(1, l / 14)]; }
  return [0, 0];
}

function update(dt) {
  clock += dt; shake = Math.max(0, shake - dt * 22);
  for (const p of bits) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .92; p.vy *= .92; }
  bits = bits.filter(p => p.life > 0); for (const r of rings) r.t += dt / .35; rings = rings.filter(r => r.t < 1);
  const M = K.marine, [dx, dy] = m.down || over ? [0, 0] : wish();
  m.moving = Math.hypot(dx, dy) > .05;
  if (m.moving) { walk(m, dx, dy, M.speed * (1 + perk('speed')) * dt, M.radius); m.walk += dt; if (!started) sfx('wave'); started = true; }
  m.back += ((Math.cos(m.aim) < 0 ? 1 : -1) - m.back) * Math.min(1, dt * 12);
  economy(dt);
  if (!started || over) return;
  time += dt; m.hurt += dt; m.fire -= dt; m.kick = Math.max(0, m.kick - dt * 9);
  if (m.down) {
    m.down = Math.max(0, m.down - dt); $('downIn').textContent = Math.ceil(m.down) || 1;
    if (!m.down) { // back up, with a shockwave to clear the reactor
      m = newMarine(); $('downMsg').hidden = true; shake = 8; sfx('revive'); burst(0, 0, T.colors.boltGlow, 30, 420);
      for (const b of bugs) if (Math.hypot(b.x, b.y) < K.respawnBlast) kill(b); born = [];
    }
  } else {
    if (m.hurt > M.healDelay) m.hp = Math.min(maxHp(), m.hp + M.healPerSec * dt);
    let near = null, nd = M.range;
    for (const b of bugs) { const d = dist(m, b); if (b.hp > 0 && d < nd) { nd = d; near = b; } }
    if (near) {
      m.aim = Math.atan2(near.y - m.y + 17, near.x - m.x);
      if (m.fire <= 0) {
        const W = K.damage, L = level('damage'), n = W.shots[L]; m.fire = W.fireEvery[L]; m.kick = 1; sfx('shot');
        for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 12; bolts.push({ x: m.x + Math.cos(m.aim) * 34 - Math.sin(m.aim) * o, y: m.y - 17 + Math.sin(m.aim) * 34 + Math.cos(m.aim) * o, dir: m.aim, left: M.range * 1.4, from: mine, dmg: power(), pierce: W.pierce[L], hit: [], big: 1 + Math.min(3, L) * .25 }); }
      }
    } else if (m.moving) m.aim = Math.atan2(dy, dx);
  }
  turrets(dt); strike(dt);
  for (const b of bolts) {
    const step = M.boltSpeed * dt; b.x += Math.cos(b.dir) * step; b.y += Math.sin(b.dir) * step; b.left -= step;
    for (const e of bugs) if (e.hp > 0 && dist(b, e) < e.r + 7 && !b.hit?.includes(e.id)) {
      if (b.blast) { b.left = 0; boom(b.x, b.y, b.blast, b.dmg, b.from); break; }
      if (b.pierce) { b.pierce--; b.hit.push(e.id); } else b.left = 0; e.x += Math.cos(b.dir) * 5; e.y += Math.sin(b.dir) * 5;
      burst(b.x, b.y, T.colors.bolt, 3, 90); harm(e, b.dmg, b.from); break;
    }
  }
  bolts = bolts.filter(b => b.left > 0);
  for (const b of bugs) {
    b.flash -= dt; b.bite -= dt; const d = dist(m, b) || 1, spit = K.bug.kinds[b.kind]?.spit;
    if (m.down || (!b.hunter && d > K.bug.notice)) {
      b.dir = Math.atan2(-b.y, -b.x);
      if (Math.hypot(b.x, b.y) > (spit ? spit.coreRange : K.core.radius + b.r + 6)) walk(b, Math.cos(b.dir), Math.sin(b.dir), b.speed * dt, b.r); else if (b.bite <= 0 && b.hp > 0) {
        if (spit) spitAt(b, spit, { x: 0, y: 0 }); else { b.bite = K.bug.biteEvery; hitCore(K.bug.coreBite * b.power, b.x + Math.cos(b.dir) * 14, b.y + Math.sin(b.dir) * 14); }
      }
      continue;
    }
    b.dir = Math.atan2(m.y - b.y, m.x - b.x);
    if (d > (spit ? spit.range : b.r + M.radius)) walk(b, Math.cos(b.dir), Math.sin(b.dir), b.speed * dt, b.r);
    else if (b.bite <= 0 && b.hp > 0) {
      if (spit) spitAt(b, spit, m); else { b.bite = K.bug.biteEvery; hitMarine(K.bug.bite * b.power); }
    }
  }
  acid(dt); bugs = bugs.filter(b => b.hp > 0).concat(born); born = [];
  for (let i = 0; i < bugs.length; i++) for (let j = i + 1; j < bugs.length; j++) { // keep bugs from stacking
    const a = bugs[i], b = bugs[j], d = dist(a, b) || 1, gap = (a.r + b.r) * .95 - d;
    if (gap > 0) { const x = (a.x - b.x) / d * gap / 2, y = (a.y - b.y) / d * gap / 2; a.x += x; a.y += y; b.x -= x; b.y -= y; }
  }
  guard(dt); core.hurt += dt; if (!over && core.hurt > K.core.healDelay) core.hp = Math.min(coreMax(), core.hp + K.core.healPerSec * dt);
  waves(dt); hud();
}
const put = (id, s) => { if ($(id).textContent !== s) $(id).textContent = s; }; // skip needless page updates
const picks = Object.entries(T.text.kinds).map(([k, [name, what]]) => { const b = document.createElement('button'), s = document.createElement('b'); s.textContent = name; b.append(s, what); b.dataset.kind = k; b.onclick = () => choose(k); $('pick').append(b); return b; });
function choose(k) { if (onPad && choosing(onPad)) { onPad.kind = k; hud(); } }
function hud() {
  const pick = !over && !m.down && onPad && choosing(onPad) && onFor > 0; $('pick').hidden = !pick; if (pick) for (const b of picks) b.setAttribute('aria-pressed', b.dataset.kind === onPad.kind);
  $('help').hidden = !started || over || wave.n + 1 < K.emergency.from;
  for (const k of ['airstrike', 'repair']) { const tag = freeHelp(k) ? T.text.free(freeHelp(k)) : helpCost(k), s = T.text[k] + ' ' + tag; if ($(k).ariaLabel !== s) { $(k).ariaLabel = s; const n = document.createElement('b'), c = document.createElement('span'); n.textContent = T.text[k]; c.textContent = tag; $(k).replaceChildren(n, c); } const off = !canHelp(k); if ($(k).disabled !== off) $(k).disabled = off; }
  $('coreHp').style.width = core.hp / coreMax() * 100 + '%'; $('coreBar').classList.toggle('hit', core.hurt < .4);
  $('hp').style.width = m.hp / maxHp() * 100 + '%'; $('kills').textContent = kills; $('carry').textContent = carry + '/' + cap(); $('coins').textContent = coins;
  if (kills > best) { best = kills; save('sd-best', best); } $('best').textContent = best;
  if (started && wave.n + 1 > bestWave()) save('sd-wave-' + diff, wave.n + 1);
  put('lives', '+' + revives); put('soFar', T.text.alloy(earned()));
  const n = wave.n + 1, big = wave.t < 2.5, left = wave.left + bugs.length;
  $('next').hidden = !canSkip(); if (canSkip()) { put('nextName', wave.prep ? T.text.startWave(n + 1) : T.text.nextWave); put('nextPay', skipCoins() ? '+' + skipCoins() : ''); }
  put('waveNo', T.text.wave(wave.prep ? n + 1 : n)); put('waveLeft', wave.rest > 0 || !left ? '' : T.text.left(left));
  $('banner').hidden = !started || over || m.down > 0 || (!big && wave.rest <= 0); $('banner').classList.toggle('big', big);
  put('banner', wave.rest > 0 ? (big ? T.text.clear(n, milestone(n) ? Math.ceil(K.alloy.milestone * K.difficulty[diff].alloy) : 0) : T.text.next(n + 1, Math.ceil(wave.rest), waveAt(n).type)) : T.text.start(n, waveAt(wave.n).type));
}

function at(o, draw) { g.save(); g.translate(o.x, o.y); draw(); g.restore(); }
function render() {
  const D = cv.width / W, sh = calm ? 0 : shake, ox = (Math.random() - .5) * sh, oy = (Math.random() - .5) * sh;
  g.setTransform(D, 0, 0, D, 0, 0); 
  if (onHome()) return T.home(g, W, H, calm ? 2.6 : clock, ...room);
  T.sky(g, W, H, m.x, m.y);
  g.translate(W / 2 + ox, H / 2 + oy); g.scale(S, S); g.translate(-m.x, -m.y + 10);
  const hw = W / 2 / S, hh = H / 2 / S, seen = (o, r) => Math.abs(o.x - m.x) < hw + r && Math.abs(o.y - m.y) < hh + r + 10;
  T.ground(g, seen);
  if (target && mode === 'tap') { g.strokeStyle = T.colors.trim; g.lineWidth = 3; const r = 13 + Math.sin(clock * 8) * 2; g.beginPath(); g.ellipse(target.x, target.y, r, r * .65, 0, 0, TAU); g.stroke(); }
  for (const s of scrap) if (seen(s, 20)) { const h = Math.max(0, Math.sin(Math.min(1, s.age / .35) * Math.PI)) * 22; T.scrap(g, s.x, s.y - h, 1, s.turn); }
  for (const p of pads) if (price(p) && seen(p, 80)) at(p, () => T.pad(g, p, price(p), coins + p.paid >= price(p), p === onPad));
  if (onPad && onPad.type === 'walls') T.plan(g);
  if (onPad && onPad.type === 'reactor') T.reach(g, gun(onPad, onPad.level + 1).range);
  if (onPad && onPad.type === 'turret') at(mount(onPad), () => T.reach(g, gun(onPad, Math.min(5, onPad.level + (!choosing(onPad) || onPad.kind ? 1 : 0))).range));
  const list = [{ y: P.y + 12, d: () => at(P, () => T.trader(g, clock, selling > 0)) }, { y: P.crate.y, d: () => at(P.crate, () => T.crate(g, stock, false)) }, { y: 18, d: () => at({ x: 0, y: 0 }, () => T.core(g, clock, level('reactor'), core.hp <= 0 || core.hurt < .15, pads.find(p => p.type === 'reactor').kick)) }];
  const W3 = level('walls');
  if (W3) {
    for (const q of segments) { const s = sides[q.s]; list.push({ y: q.b.y - 1, d: () => T.wall(g, q.a, q.b, W3, s.off > 0 ? -1 : s.hp / wallMax(), s.flash) }); }
    for (const p of posts) if (seen(p, 60)) list.push({ y: p.y, d: () => at(p, () => T.post(g, W3, sides[p.s].off <= 0)) });
  }
  { const p = pads.find(p => p.type === 'reactor'); if (p.level) list.push({ y: p.crate.y, d: () => at(p.crate, () => T.crate(g, p.bin, p.bin >= K.crate.holds)) }); }
  for (const r of T.rocks) if (seen(r, 40)) list.push({ y: r.y, d: () => T.rock(g, r) });
  for (const b of bugs) if (seen(b, 40)) list.push({ y: b.y, d: () => at(b, () => T.bug(g, b, clock)) });
  for (const p of pads) if (p.type === 'turret' && p.level && seen(p, 110)) { const c = mount(p); const q = crate(p); list.push({ y: c.y, d: () => at(c, () => T.turret(g, p)) }, { y: q.y, d: () => at(q, () => T.crate(g, p.bin, p.bin >= K.crate.holds)) }); }
  if (!m.down) list.push({ y: m.y, d: () => at(m, () => T.marine(g, m, carry)) });
  for (const c of line) if (seen(c, 60)) list.push({ y: c.y, d: () => at(c, () => T.customer(g, c, clock)) });
  list.sort((a, b) => a.y - b.y); for (const o of list) o.d();
  const front = line.find(c => !c.gone); if (front && !front.moving && front.got < front.want) at(front, () => T.bubble(g, front.want - front.got, -58));
  for (const d of drones) if (seen(d, 60)) { at(d, () => T.shade(g)); at({ x: d.x, y: d.y - 44 }, () => T.drone(g, clock, d.load, d.id)); }
  for (const r of rings) at(r, () => T.ring(g, r.r, r.t, r.beam));
  for (const b of bolts) T.bolt(g, b);
  for (const s of spits) if (seen(s, 60)) at(s, () => T.spit(g, 1 - s.left / s.far));
  for (const f of flying) if (f.t >= 0) {
    const to = f.to || { x: m.x, y: m.y - 22 }, k = f.t, x = f.x + (to.x - f.x) * k, y = f.y + (to.y - f.y) * k - Math.sin(k * Math.PI) * 38;
    if (f.kind === 'coin') T.coin(g, x, y); else T.scrap(g, x, y, 1, k * 5);
  }
  for (const f of floats) { g.globalAlpha = Math.min(1, (1 - f.t) * 3); at({ x: f.x, y: f.y - f.t * 34 }, () => T.label(g, f.s, 0)); g.globalAlpha = 1; }
  const free = pads.filter(p => p.type === 'turret' && !p.level).sort((a, b) => dist(a, m) - dist(b, m))[0];
  const stray = !wave.left && bugs.length < 4 && bugs.reduce((a, b) => !a || dist(b, m) < dist(a, m) ? b : a, null); // point at the last bugs of a wave
  if (!m.down && lesson === 3 && coins >= K.turret.cost[0] && free && dist(m, free) > 60) at({ x: m.x, y: m.y - 18 }, () => T.pointer(g, Math.atan2(free.y - m.y, free.x - m.x)));
  else if (!m.down && !over && core.hurt < 2 && Math.hypot(m.x, m.y) > 260) at({ x: m.x, y: m.y - 18 }, () => T.pointer(g, Math.atan2(-m.y, -m.x)));
  else if (!m.down && !over && stray && !bugs.some(b => seen(b, 0))) at({ x: m.x, y: m.y - 18 }, () => T.pointer(g, Math.atan2(stray.y - m.y, stray.x - m.x)));
  else if (!m.down && carry) at(m, () => {
    if (carry >= cap()) T.label(g, T.text.full, -45 - carry * T.stackGap(carry));
    if ((lesson === 2 || carry >= cap() / 2) && dist(m, P.pad) > 150) { g.translate(0, -18); T.pointer(g, Math.atan2(P.pad.y - m.y, P.pad.x - m.x)); }
  });
  for (const p of bits) { g.globalAlpha = Math.min(1, p.life * 3.5); g.fillStyle = p.color; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); } g.globalAlpha = 1;
  if (stick.on && mode === 'stick') {
    g.setTransform(D, 0, 0, D, 0, 0); const l = Math.hypot(stick.dx, stick.dy), k = l > 46 ? 46 / l : 1;
    g.fillStyle = 'rgba(243,234,217,.14)'; g.strokeStyle = 'rgba(243,234,217,.55)'; g.lineWidth = 2.5; g.beginPath(); g.arc(stick.x, stick.y, 58, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = T.colors.suit; g.beginPath(); g.arc(stick.x + stick.dx * k, stick.y + stick.dy * k, 25, 0, TAU); g.fill();
  }
}
function frame(now) {
  const dt = Math.min(.034, (now - last) / 1000 || 0); last = now;
  if (!paused) update(dt); SOUND.mood(over && !paused ? 'off' : paused || !started || wave.rest > 0 ? 'calm' : 'fight'); render(); requestAnimationFrame(frame);
}
function resize() {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width || 1; H = r.height || 1;
  cv.width = Math.round(W * d); cv.height = Math.round(H * d); S = Math.min(K.world.maxZoom, Math.min(W, H) / K.world.viewWidth); measure();
}
function measure() { if (!$('home').hidden) room = [$('homeTitle').getBoundingClientRect().bottom, $('homeFoot').getBoundingClientRect().top]; else if (!room[1]) room = [H * .24, H * .76]; }

function setMode(v) {
  mode = v; target = null; stick.on = false; save('sd-mode', v);
  $('mStick').setAttribute('aria-pressed', v === 'stick'); $('mTap').setAttribute('aria-pressed', v === 'tap');
  teach();
}
const diffs = [...document.querySelectorAll('[data-diff]')], diffName = () => diffs.find(b => b.dataset.diff === diff).textContent;
function setDiff(v) { diff = K.difficulty[v] ? v : 'medium'; save('sd-diff', diff); for (const b of diffs) b.setAttribute('aria-pressed', b.dataset.diff === diff); $('diffNow').textContent = diffName(); showBest(); }
function showBest() { const n = bestWave(); $('bestWave').hidden = !n; $('bestWave').textContent = T.text.bestWave(n, diffName()); showFrom(); }
// Later starts: wave 1 and the three highest waves unlocked on this difficulty.
function showFrom() {
  const E = K.later.every, list = [1]; for (let n = E; n <= bestWave(); n += E) list.push(n); if (!list.includes(from)) from = 1;
  $('fromTitle').textContent = list.length > 1 ? T.text.fromTitle : T.text.fromLater(E); $('from').hidden = list.length < 2;
  $('from').replaceChildren(...[1, ...list.slice(1).slice(-3)].map(n => { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', n === from); b.onclick = () => { from = n; save('sd-from', n); reset(); for (const o of $('from').children) o.setAttribute('aria-pressed', o === b); }; return b; }));
}
const allMaxed = () => Object.entries(K.perks).every(([k, p]) => (meta[k] || 0) >= p.cost.length);
const perkCost = k => { const p = K.perks[k], n = meta[k] || 0, past = n - p.cost.length; return past < 0 ? p.cost[n] : p.rank && allMaxed() ? Math.round(K.ranks.cost * K.ranks.grow ** past / 5) * 5 : 0; }; // 0: nothing to buy
function shop() {
  $('purse').textContent = T.text.alloy(meta.alloy); $('ranks').textContent = allMaxed() ? T.text.ranksOpen : T.text.ranksLater;
  $('perks').replaceChildren(...Object.entries(K.perks).map(([k, p]) => {
    const n = meta[k] || 0, cost = perkCost(k), past = n - p.cost.length, ranked = past >= 0 && cost > 0, b = document.createElement('button'), add = (tag, cls, s) => { const e = document.createElement(tag); e.className = cls; e.textContent = s; b.append(e); return e; };
    const [name, what] = T.text.perks[k]; add('b', '', name); add('span', '', what(ranked ? p.rank : p.add));
    if (ranked) add('span', '', T.text.rank(past)); else { const pips = add('span', 'pips', ''); pips.setAttribute('role', 'img'); pips.setAttribute('aria-label', `Level ${n} of ${p.cost.length}`); p.cost.forEach((_, i) => { const e = document.createElement('i'); if (i < n) e.className = 'on'; pips.append(e); }); }
    add('span', 'cost', cost ? T.text.alloy(cost) : T.text.maxed); b.disabled = !cost || meta.alloy < cost; b.dataset.perk = k; b.onclick = () => buy(k); return b;
  }));
}
function buy(k) { const n = meta[k] || 0, cost = perkCost(k); if (!cost || meta.alloy < cost) return; meta.alloy -= cost; meta[k] = n + 1; sfx('buy'); saveMeta(); reset(); shop(); }
const onHome = () => !$('home').hidden || !$('start').hidden; // the home picture is showing instead of the game
function openHome() { openStart(); $('start').hidden = true; $('homeBest').textContent = T.text.homeBest(bestWave(), diffName(), from); $('homeAlloy').textContent = T.text.alloy(meta.alloy); $('home').hidden = false; measure(); }
function openStart() { reset(); shop(); showBest(); pause(false); paused = true; $('home').hidden = true; $('start').hidden = false; $('startScroll').scrollTop = 0; $('play').focus({ preventScroll: true }); }
function play() { reset(); $('start').hidden = $('home').hidden = true; paused = false; }
function pause(v) { if (onHome() || (v && over)) return; paused = v; $('menu').hidden = !v; if (v) showTally('menuTally'); stick.on = false; keys.clear(); if (v) $('resume').focus(); }
const sounds = [...document.querySelectorAll('[data-sound]')];
function setSound(kind, v) { SOUND.set(kind, v); save('sd-' + kind, v ? 'on' : 'off'); for (const b of sounds) if (b.dataset.sound === kind) { b.setAttribute('aria-pressed', v); b.lastElementChild.textContent = v ? 'on' : 'off'; } }
function aimTap(e) {
  if (m.down) return; const r = cv.getBoundingClientRect(); let x = (e.clientX - r.left - W / 2) / S + m.x, y = (e.clientY - r.top - H / 2) / S + m.y - 10;
  target = { x, y }; keepOut(target, K.marine.radius + 2);
}
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); if (stick.on) return; try { cv.setPointerCapture(e.pointerId); } catch {}
  const r = cv.getBoundingClientRect(); Object.assign(stick, { on: true, id: e.pointerId, x: e.clientX - r.left, y: e.clientY - r.top, dx: 0, dy: 0 }); if (mode === 'tap') aimTap(e);
});
cv.addEventListener('pointermove', e => {
  if (!stick.on || e.pointerId !== stick.id) return; if (mode === 'tap') return aimTap(e);
  const r = cv.getBoundingClientRect(); stick.dx = e.clientX - r.left - stick.x; stick.dy = e.clientY - r.top - stick.y;
  const l = Math.hypot(stick.dx, stick.dy); // a long drag pulls the stick along, so reversing is instant
  if (l > 70) { const k = (l - 70) / l; stick.x += stick.dx * k; stick.y += stick.dy * k; stick.dx *= 1 - k; stick.dy *= 1 - k; }
});
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, e => { if (e.pointerId === stick.id) stick.on = false; });
for (const n of ['touchstart', 'touchmove']) cv.addEventListener(n, e => e.preventDefault(), { passive: false });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (k === 'escape' || k === 'p') return pause(!paused); if (paused) return; if ('123'.includes(k) && picks[k - 1]) choose(picks[k - 1].dataset.kind); if (k === 'q') callHelp('airstrike'); if (k === 'e') callHelp('repair'); if (k === 'n') nextWave(); if (k.startsWith('arrow')) e.preventDefault(); keys.add(k); });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
document.addEventListener('visibilitychange', () => { if (document.hidden && started) pause(true); });
$('pause').onclick = () => pause(true); $('resume').onclick = () => pause(false); $('restart').onclick = () => { bank(); openStart(); }; $('play').onclick = play; for (const b of diffs) b.onclick = () => setDiff(b.dataset.diff);
$('again').onclick = $('setup').onclick = openStart; $('back').onclick = openHome; $('homePlay').onclick = play;
// Emergency buttons act on touch: phones send no click for a second finger while the first one steers. A click with detail 0 comes from the keyboard.
for (const k of ['airstrike', 'repair']) { $(k).onpointerdown = e => { if (!e.button) callHelp(k); }; $(k).onclick = e => { if (!e.detail) callHelp(k); }; }
$('next').onpointerdown = e => { if (!e.button) nextWave(); }; $('next').onclick = e => { if (!e.detail) nextWave(); };
for (const b of sounds) b.onclick = () => setSound(b.dataset.sound, !SOUND.on[b.dataset.sound]);
document.addEventListener('click', e => { const b = e.target.closest?.('button'); if (b && !b.dataset.perk) sfx('tap'); });
$('mStick').onclick = () => setMode('stick'); $('mTap').onclick = () => setMode('tap');
const sizer = new ResizeObserver(resize); sizer.observe(cv);

function start(d) {
  try { const s = JSON.parse(load('sd-meta', '{}')); for (const k of ['alloy', ...Object.keys(K.perks)]) meta[k] = Math.max(0, Math.floor(+s?.[k] || 0)); for (const k in K.perks) if (!K.perks[k].rank) meta[k] = Math.min(meta[k], K.perks[k].cost.length); } catch {}
  for (const k in SOUND.on) setSound(k, load('sd-' + k, 'on') !== 'off');
  best = +load('sd-best', 0) || 0; from = +(d?.from ?? (d?.m ? 1 : load('sd-from', 1))) || 1; setDiff(d?.diff ?? load('sd-diff', 'medium')); reset(); setMode(load('sd-mode', 'stick') === 'tap' ? 'tap' : 'stick');
  if (d && d.m) { m = d.m; bugs = d.bugs.map(b => ({ r: K.bug.radius, power: 1, scrap: 1, ...b })); kills = d.kills; time = d.time; nextId = d.nextId; started = d.started; if (d.line) { ({ scrap, carry, coins, line, lesson } = d); stock = d.stock || 0; } if (d.pads) { blocks.length = 2; pads = pads.map((p, i) => ({ ...p, ...d.pads[i], ...K.pads[i] })); for (const p of pads) if (p.type === 'turret' && p.level) block(p); }
    if (d.core) ({ core, sides, over } = d); if (d.wave) ({ wave, spawnIn } = d); if (d.used) ({ used, drones } = d); if (d.mine) ({ mine } = d); if (d.banked !== undefined) ({ revives } = d), banked = d.banked === true ? earned() : +d.banked; if (over) showEnd(); teach(); $('downMsg').hidden = !m.down; hud(); if (started) pause(true); hud(); }
  if (!started) openHome();
  resize(); requestAnimationFrame(frame);
}
window.claude?.hot?.snapshot?.(() => ({ m, bugs, kills, time, nextId, started, scrap, carry, stock, coins, line, lesson, pads, core, sides, over, wave, spawnIn, diff, from, revives, banked, used, mine, drones: drones.map(o => ({ ...o, goal: null })) }));
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
}
