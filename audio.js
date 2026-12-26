/* Song + sound effects. Every effect ducks the song first, then lifts it back
   a little louder and brighter on the next beat of the song. */
const Sound = (() => {
  const BAR = 60 / 117.97 * 4, BEAT = BAR / 4, FIRST = 0.79;   // measured from the song
  const LOOP_A = FIRST, LOOP_B = FIRST + BAR * 20;             // cut on downbeats, so the loop is seamless
  const DROP = FIRST + BAR * 10;                               // the loudest section starts here (0:21)
  const SFX = ['seal','doors','dhol','fw1','finale','lantern','lid','dha','tin','bangles','whoosh','twinkle','fabric'];
  const VOL = {seal:.9,doors:1,dhol:.75,fw1:.8,finale:1,lantern:.7,lid:.6,dha:.95,tin:.8,bangles:.5,whoosh:.45,twinkle:2.4,fabric:.8};
  const LEVEL = .72, TOP = .84;                 // TOP leaves headroom so nothing clips
  let ctx, master, duck, tone, shelf, song, startedAt = 0, offset = 0, muted = false, base = LEVEL, want = null;
  const buf = {};

  /* decoded before the first tap, so the seal answers instantly */
  const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext, dec = Offline && new Offline(2, 44100, 44100);
  const get = n => grab(`assets/${n}.mp3`, 'arrayBuffer');
  const EARLY = ['song', 's_seal', 's_fabric', 's_doors'], FIRST_FILES = EARLY.length;      // the tap waits only for these; the rest follow behind
  const load = step => !dec ? Promise.resolve() : some(EARLY, step).then(() => { some(SFX.map(n => 's_' + n).filter(n => !EARLY.includes(n))); });
  const some = (list, step = () => {}) => Promise.all(list.map(n =>
    get(n).catch(() => get(n)).then(b => new Promise(res => dec.decodeAudioData(b, a => { buf[n] = a; res(); }, res))).catch(() => {})
      .then(() => { step(); if (n === 'song' && want) play(...want); })));   // on a slow line the song joins as soon as it is here

  function unlock() {                      // must run inside a tap
    if (ctx || !dec) return;
    if (navigator.audioSession) navigator.audioSession.type = 'playback';   // iPhone: play even on silent
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -4; lim.ratio.value = 14; lim.attack.value = .003; lim.release.value = .16;
    master = ctx.createGain(); master.gain.value = muted ? 0 : TOP; master.connect(lim).connect(ctx.destination);
    duck = ctx.createGain(); tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 20000; tone.Q.value = .4;
    shelf = ctx.createBiquadFilter(); shelf.type = 'highshelf'; shelf.frequency.value = 3200;
    tone.connect(shelf).connect(duck).connect(master);
    duck.gain.value = 0;
  }
  const now = () => ctx ? ctx.currentTime : 0;
  const pos = () => { let p = offset + now() - startedAt; while (p > LOOP_B) p -= LOOP_B - LOOP_A; return p; };
  const toBeat = (t = now()) => {                // time of the next beat after t
    if (!song) return t;
    const p = pos() + (t - now()), n = Math.ceil((p - FIRST) / BEAT - 1e-3);
    return t + (FIRST + n * BEAT - p);
  };
  function play(from = 0, level = LEVEL, cutoff = 20000, fade = .6) {
    if (!ctx) return; if (!buf.song) { want = [from, level, cutoff, fade]; return; } want = null;
    if (song) try { song.stop(now() + .03); } catch (e) {}
    song = ctx.createBufferSource(); song.buffer = buf.song; song.loop = true; song.loopStart = LOOP_A; song.loopEnd = LOOP_B;
    song.connect(tone); song.start(0, from); startedAt = now(); offset = from;
    base = level; hold(tone.frequency); tone.frequency.setValueAtTime(cutoff, now());
    hold(duck.gain); duck.gain.linearRampToValueAtTime(level, now() + fade);
  }
  function hold(p) {
    const t = now(), v = p.value;
    if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { p.cancelScheduledValues(t); p.setValueAtTime(v, t); }
    p.setValueAtTime(p.value, t);
  }
  /* down for the effect, up on the beat, settle one bar later */
  function dip(depth, len, lift = 1.22) {
    if (!song) return;
    const t = now(), up = toBeat(t + len);
    hold(duck.gain); hold(shelf.gain);
    duck.gain.linearRampToValueAtTime(base * depth, t + .07);
    duck.gain.setValueAtTime(base * depth, up - .1);
    duck.gain.linearRampToValueAtTime(base * lift, up + .06);
    duck.gain.setTargetAtTime(base, up + BAR, .7);
    shelf.gain.setValueAtTime(0, up - .1);
    shelf.gain.linearRampToValueAtTime(lift > 1 ? 3.5 : 0, up + .06);
    shelf.gain.setTargetAtTime(0, up + BAR, .7);
  }
  function sfx(name, o = {}) {
    const b = buf['s_' + name]; if (!ctx || !b) return;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b;
    s.playbackRate.value = o.rate || 1; g.gain.value = (VOL[name] || 1) * (o.vol || 1);
    s.connect(g);
    if (o.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p).connect(master); } else g.connect(master);
    s.start(now() + (o.delay || 0));
    if (o.duck) dip(o.duck, o.len || .6, o.lift);
  }
  function open(sec = 1.6) {                     // the muffled song behind the doors opens up
    if (!ctx) return; if (want) want = [want[0], LEVEL, 20000, want[3]]; base = LEVEL; hold(tone.frequency); tone.frequency.exponentialRampToValueAtTime(20000, now() + sec);
  }
  function mood(m) { if (!ctx || !song) return; base = LEVEL * m; hold(duck.gain); duck.gain.setTargetAtTime(base, now(), .5); }
  function hush(sec = .5) { if (!ctx) return; hold(duck.gain); duck.gain.linearRampToValueAtTime(0, now() + sec); }
  function drop() { play(DROP, LEVEL * 1.12, 20000, .02); base = LEVEL; }
  function mute(v) { muted = v; if (ctx) { hold(master.gain); master.gain.linearRampToValueAtTime(v ? 0 : TOP, now() + .15); } }
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  return { load, FIRST_FILES, unlock, play, sfx, open, mood, hush, drop, mute, toBeat, now, BEAT, BAR, get duckValue() { return duck ? duck.gain.value : null; }, get ready() { return Object.keys(buf).length; } };
})();
