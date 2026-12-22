// Plays the sounds and music described in theme.js. Everything is made on the fly, so there are no audio files to load.
{
const T = THEME.sound, AC = window.AudioContext || window.webkitAudioContext, STEPS = 16; // 16 steps to a bar
const on = { music: true, effects: true }, lastAt = {}, hz = midi => 440 * 2 ** ((midi - 69) / 12);
let ctx, fx, tune, drums, echo, hiss, mood = 'calm', step = 0, nextAt = 0, wokeAt = -1e9, pressed = false;

function setUp() {
  ctx = new AC();
  const squash = ctx.createDynamicsCompressor(); squash.threshold.value = -14; squash.ratio.value = 6; squash.connect(ctx.destination); // keeps busy fights from getting loud
  const bus = (v, to) => { const n = ctx.createGain(); n.gain.value = v; n.connect(to); return n; };
  fx = bus(on.effects ? T.volume.effects : 0, squash); tune = bus(0, squash); drums = bus(0, tune);
  echo = ctx.createDelay(1); echo.delayTime.value = 60 / T.music.bpm * .75; const back = bus(.32, echo); echo.connect(back); echo.connect(tune);
  hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  mix(); setInterval(compose, 60);
}
// One note. from and to are pitches in Hz (for noise, where the filter sits); cut softens it; attack is how long it takes to swell.
function note(out, n, at, vol = 1, bend = 1) {
  const g = ctx.createGain(), end = at + n.time, peak = n.vol * vol, a = Math.min(n.attack || .004, n.time / 2); let src, pitch;
  if (n.wave === 'noise') {
    src = ctx.createBufferSource(); src.buffer = hiss; src.loop = true; const f = ctx.createBiquadFilter(); f.type = n.filter || 'bandpass'; f.Q.value = n.q || .8; pitch = f.frequency; src.connect(f); f.connect(g);
  } else {
    src = ctx.createOscillator(); src.type = n.wave; src.detune.value = n.detune || 0; pitch = src.frequency;
    if (n.cut) { const f = ctx.createBiquadFilter(); f.frequency.value = n.cut; src.connect(f); f.connect(g); } else src.connect(g);
  }
  pitch.setValueAtTime(n.from * bend, at); if (n.to) pitch.exponentialRampToValueAtTime(n.to * bend, end);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + a);
  if (n.hold) g.gain.setValueAtTime(peak, at + Math.max(a, n.time * n.hold)); g.gain.exponentialRampToValueAtTime(.0001, end);
  g.connect(out); src.start(at, n.wave === 'noise' ? Math.random() * .5 : 0); src.stop(end + .02);
}
function play(name, vol = 1, semitones = 0) {
  if (!ctx || !on.effects || document.hidden || (ctx.state !== 'running' && performance.now() - wokeAt > 400)) return;
  const s = T.effects[name], now = ctx.currentTime; if (now - (lastAt[name] ?? -9) < (s.gap || .03)) return; lastAt[name] = now;
  const bend = 2 ** (semitones / 12) * (1 + (Math.random() - .5) * (s.vary || 0)); for (const n of s.notes) note(fx, n, now + .005 + (n.at || 0), vol, bend);
}
// Music is written a quarter of a second ahead, one step at a time.
function compose() {
  if (ctx.state !== 'running' || !on.music || mood === 'off') { nextAt = 0; return; }
  if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + .08;
  for (; nextAt < ctx.currentTime + .25; nextAt += 60 / T.music.bpm / 4) bar(step++, nextAt);
}
function bar(n, at) {
  const M = T.music, i = n % STEPS, b = Math.floor(n / STEPS) % (M.chords.length * 2), chord = M.chords[b % M.chords.length], V = M.voices, len = 60 / M.bpm * 4;
  if (!i) for (const k of chord.slice(1)) for (const detune of [-6, 6]) note(tune, { ...V.pad, from: hz(k), detune, time: len * 1.15 }, at);
  if (M.bass[i] !== '.') note(tune, { ...V.bass, from: hz(chord[0] + +M.bass[i]) }, at);
  if (M.pluck[b % 2][i] !== '.') { const v = { ...V.pluck, from: hz(chord[1 + +M.pluck[b % 2][i]] + 12) }; note(tune, v, at); note(echo, v, at, .35); }
  const lead = b >= M.chords.length && M.lead[b - M.chords.length][i / 2]; if (lead) { note(tune, { ...V.lead, from: hz(lead) }, at); note(echo, { ...V.lead, from: hz(lead) }, at, .45); }
  if (mood === 'fight') for (const k of ['kick', 'snare', 'hat']) if (M[k][i] === 'x') note(drums, V[k], at);
}
function mix() {
  if (!ctx) return; const t = ctx.currentTime, to = (p, v, s) => { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, s); };
  to(fx.gain, on.effects ? T.volume.effects : 0, .02); to(drums.gain, mood === 'fight' ? 1 : 0, .4);
  to(tune.gain, !on.music || mood === 'off' ? 0 : T.volume[mood], on.music ? .35 : .05);
}
// Browsers only allow sound after a tap or key press, and phones stop it after a call, so every press checks.
function wake() {
  if (!AC || !pressed || document.hidden) return; if (!ctx) { if (!on.music && !on.effects) return; setUp(); }
  if (ctx.state !== 'running') { wokeAt = performance.now(); ctx.resume().catch(() => {}); }
}
try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch {} // iPhone: play alongside the player's own music and obey the silent switch
for (const n of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, () => { pressed = true; wake(); }, true);
document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });

window.SOUND = { play, on, set(kind, v) { on[kind] = v; wake(); mix(); }, mood(v) { if (v !== mood) { mood = v; mix(); } } }; // mood: calm, fight, or off
}
