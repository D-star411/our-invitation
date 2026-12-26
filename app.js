/* The nikah, Pakistan time. Change it here if the time changes (and in index.html). */
const WEDDING = new Date('2027-12-24T15:00:00+05:00');

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const stage = $('#stage'), wipe = $('#wipe'), nextBtn = $('#next'), beads = $('#beads');
const SCENES = ['card', 'doors', 'couple', 'date', 'mehndi', 'nikah', 'baraat', 'dastar', 'walima', 'finale'].map(n => $('#s-' + n));
const NAMES = ['', '', 'Us', 'The date', 'Mehndi', 'Nikah', 'Baraat', 'Dastarkhwan', 'Walima', 'The question'];
const BAR = ['#06261d', '#0b1418', '#3a0815', '#b9a78c', '#071d2a', '#a5825c', '#050b1e', '#3c0d16', '#3b1a20', '#050b1e'];   // phone address bar, per scene
const PETALS = [null, 'rose', 'rose', null, 'marigold', 'ivory', 'rose', null, 'blush', null];
const FIRST = 2, calm = FX.calm;
let cur = 0, busy = true;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;                    // a mouse: say click and scroll, not tap and swipe
if (fine) for (const [s, t] of [['#sehraHint', 'Drag the sehra aside'], ['#drumHint', 'Click the dholki, draw the henna'], ['#s-baraat .hint', 'Click the sky'], ['#s-walima .hint', 'Move through the light'], ['#next span', 'Scroll down']]) { const e = document.querySelector(s); if (e) e.textContent = t; stage.classList.add('mouse'); }
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const bar = i => { $('meta[name=theme-color]').content = BAR[i]; };
const later = (fn, sec) => setTimeout(fn, sec * 1000);
gsap.set('.cover', { xPercent: -50, yPercent: -50, x: 0, y: 0 });

/* ---------- media: only the current scene and the next one are loaded ---------- */
const ORDER = ['couple', 'mehndi', 'nikah', 'baraat', 'dance', 'walima', 'finale', 'sway'].map(n => `assets/${n}.mp4`);     // films arrive in story order; the one she needs next jumps the queue
let ready = false;                                            // films wait until the song and pictures are in
function warm(i) {
  const s = SCENES[i]; if (!s) return;
  $$(ready ? '[data-src]' : 'img[data-src]', s).forEach(m => {
    const u = m.dataset.src; m.removeAttribute('data-src');
    if (m.tagName !== 'VIDEO') { pic(m, u); return m.decode().catch(() => {}); }
    if (!m.hasAttribute('data-hold')) m.addEventListener('playing', () => m.classList.add('live'));
    m.film = u; film(u).then(src => { if (m.film !== u) return; m.src = src; m.load(); if (m.wanted) m.play().catch(() => {}); });
  });
}
/* a phone can hold only a few open films, so let go of the ones that are not near */
const tidy = i => SCENES.forEach((s, k) => { if (k === i || k === i + 1) return; $$('video', s).forEach(v => { if (!v.film) return; v.dataset.src = v.film; v.film = null; v.pause(); v.classList.remove('live'); if (v.src) { v.removeAttribute('src'); v.load(); } }); });
const playVideo = (i, on) => { const v = $('video', SCENES[i]); if (!v) return; v.wanted = on && !calm; if (!v.src) return; v.wanted ? v.play().catch(() => {}) : v.pause(); };
const ambient = i => { $('#ambient').style.backgroundImage = `url(${CDN}assets/${SCENES[i].dataset.poster}.webp)`; };
const setCurrent = i => SCENES.forEach((s, k) => { s.inert = k !== i; });

/* ---------- tilt: hold the phone and the picture, petals and flowers lean with it ---------- */
const Tilt = (() => {
  const T = { x: 0, y: 0 }; let gx = 0, gy = 0, bx = null, by = 0, seen = -1;
  if (calm) return T;
  const lim = gsap.utils.clamp(-1, 1), layers = SCENES.map((s, i) => i < 2 ? [] : $$('.cover>img,.cover>video', s));
  addEventListener('deviceorientation', e => {
    if (e.gamma === null || Math.abs(e.beta) > 80) return;     // held upright past 80 degrees the left/right reading flips
    if (bx === null) { bx = e.gamma; by = e.beta; gsap.ticker.add(move); }
    bx += (e.gamma - bx) * .006; by += (e.beta - by) * .006;    // however she holds it becomes the new centre
    gx = lim((e.gamma - bx) / 20); gy = lim((e.beta - by) / 20);
  });
  function move(_, dt) {
    const k = 1 - Math.exp(-dt / 130); T.x += (gx - T.x) * k; T.y += (gy - T.y) * k; FX.wind = T.x * 70;
    if (cur < FIRST && !SCENES[2].classList.contains('on')) return;
    const css = `translate3d(${(-T.x * FX.W * .016).toFixed(2)}px,${(-T.y * FX.H * .01).toFixed(2)}px,0) scale(1.04)`;
    layers[Math.max(2, cur)].forEach(l => { l.style.transform = css; });
  }
  return T;
})();

/* ---------- text entrances ---------- */
function reveal(box, delay = 0) {
  if (!box) return;
  gsap.fromTo([...box.children].filter(e => !e.hidden), { autoAlpha: 0, y: calm ? 0 : 26 }, { autoAlpha: 1, y: 0, duration: .9, stagger: .09, delay, ease: 'expo.out', overwrite: true });
}
const hint = (s, on) => gsap.to($('.hint', s), { autoAlpha: on ? 1 : 0, duration: .5, delay: on ? 1.2 : 0, overwrite: true });

/* ---------- what happens on arrival ---------- */
const ENTER = {
  couple() {
    gsap.set('.wipe', { '--w': 0 }); reveal($('#names'), .1);
    gsap.to('.wipe', { '--w': 1, duration: calm ? .01 : 1.5, stagger: .75, delay: .5, ease: 'power2.inOut' });
    later(() => cur === 2 && FX.shower('rose', 46), 1.2);
  },
  date() { Sehra.start(); },
  mehndi() { reveal($('#mehndiCopy'), .35); Henna.start(); Sound.sfx('bangles', { delay: .3, duck: .5, len: .9 }); },
  nikah() { reveal($('.copy', SCENES[5]), .5); Lanterns.start(); },
  baraat() {
    reveal($('.copy', SCENES[6]), .3); Sound.sfx('dhol', { duck: .3, len: 2.3, lift: 1.3 });
    [.5, 1.1, 1.6].forEach((d, i) => FX.firework(FX.W * [.24, .78, .5][i], FX.H * [.37, .38, .36][i], { delay: d, k: i === 2 ? .5 : .7 }));
  },
  dastar() { reveal($('.copy', SCENES[7]), .5); Dishes.start(); },
  walima() { reveal($('.copy', SCENES[8]), .35); Sound.sfx('twinkle', { duck: .5, len: 1 }); FX.shower('blush', 26); },
  finale() { FX.clear(); later(() => cur === 9 && FX.plan(...skyName(0)), 1.5); later(() => cur === 9 && FX.plan(...skyName(1)), 1.9); reveal($('#ask'), .7); Sound.mood(.5); }
};
const LEAVE = { date() { Sehra.stop(); }, nikah() { Lanterns.stop(); }, finale() { Sound.mood(1); } };

/* ---------- transitions: each scene arrives in its own way ---------- */
const poly = pts => 'polygon(' + pts.map(p => p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px').join(',') + ')';
function grow(el, shape, dur, ease = 'power3.inOut') {
  const o = { k: 0 }; el.style.clipPath = shape(0);
  return gsap.to(o, { k: 1, duration: dur, ease, onUpdate() { el.style.clipPath = shape(o.k); }, onComplete() { el.style.clipPath = ''; } });
}
const archShape = k => {                                     // a pointed, scalloped Mughal arch
  const W = FX.W, H = FX.H, w = W * (.02 + k * 1.75), h = H * (.02 + k * 2.1), cx = W / 2, base = H * (.62 + k * .9), p = [[cx - w / 2, base]];
  for (let i = 0; i <= 48; i++) { const t = i / 48, a = Math.PI * (1 - t), sc = 1 + .05 * Math.abs(Math.sin(t * Math.PI * 9)), tip = 1 + .22 * Math.pow(1 - Math.abs(t - .5) * 2, 4); p.push([cx + Math.cos(a) * w / 2 * sc, base - h * .55 - Math.sin(a) * h * .3 * sc * tip]); }
  p.push([cx + w / 2, base]); return poly(p);
};
const flowerShape = k => {                                   // an opening marigold
  const W = FX.W, H = FX.H, R = Math.hypot(W, H) * .8 * k, p = [];
  for (let i = 0; i < 120; i++) { const a = i / 120 * 6.283 + k * 1.2, r = R * (1 + .09 * Math.abs(Math.sin(a * 6))); p.push([W / 2 + Math.cos(a) * r, H * .58 + Math.sin(a) * r]); }
  return poly(p);
};
const TRUCK = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="150" height="120"><rect width="150" height="120" fill="#c4152f"/><path d="M0 0l25 60L0 120z" fill="#ffc62e"/><path d="M0 18l14 42L0 102z" fill="#0c8f6a"/><path d="M150 0l-25 60 25 60z" fill="#ffc62e"/><path d="M150 18l-14 42 14 42z" fill="#0c8f6a"/><g transform="translate(75 60)"><g fill="#ff8a1f">' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<ellipse cy="-25" rx="10" ry="18" transform="rotate(${a})"/>`).join('') + '</g><g fill="#fff3d6">' + [22, 67, 112, 157, 202, 247, 292, 337].map(a => `<ellipse cy="-17" rx="5" ry="11" transform="rotate(${a})"/>`).join('') + '</g><circle r="10" fill="#1769c2"/><circle r="5" fill="#ffc62e"/></g><path d="M0 0h150v6H0zM0 114h150v6H0z" fill="#1769c2"/></svg>')}")`;
const strip = css => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;' + css; wipe.append(d); return d; };

const GOTA = 'repeating-linear-gradient(135deg,#fff0c0 0 4px,#c98f36 4px 9px)';
const ARRIVE = {
  date: n => grow(n, archShape, 1.25),
  mehndi: n => { FX.burst('marigold', FX.W / 2, FX.H * .58, 60, 420); return grow(n, flowerShape, 1.15); },
  nikah: n => {
    const glow = strip('inset:0;background:radial-gradient(circle at 50% 42%,#fffdf4 20%,#ffe9b8 70%);opacity:0');
    return gsap.timeline().set(n, { opacity: 0 }).to(glow, { opacity: 1, duration: .55, ease: 'power2.in' }).set(n, { opacity: 1 }).to(glow, { opacity: 0, duration: 1, ease: 'power2.out' });
  },
  baraat: n => {
    const rows = [0, 1, 2, 3, 4, 5, 6].map(i => strip(`left:-15%;width:130%;top:${i * 14.29 - .2}%;height:14.8%;background:${TRUCK} ${i % 2 ? '50%' : '0'} 0/auto 100%;box-shadow:0 0 18px #0008`));
    gsap.set(n, { opacity: 0 });
    return gsap.timeline().fromTo(rows, { xPercent: i => i % 2 ? -110 : 110 }, { xPercent: 0, duration: .55, stagger: .035, ease: 'power3.out' }).set(n, { opacity: 1 }).to(rows, { xPercent: i => i % 2 ? 110 : -110, duration: .6, stagger: .035, ease: 'power3.in' }, '+=.08');
  },
  dastar: n => {
    const roll = strip('left:-2%;width:104%;height:9%;top:0;border-radius:9px;background:linear-gradient(#3c0410,#a3162f 26%,#e0405a 42%,#8a0f26 68%,#2b030b);border-block:3px solid #e9bd62;box-shadow:0 18px 30px #000a');
    const H = FX.H; gsap.fromTo(roll, { y: -H * .1 }, { y: H * 1.08, scaleY: .55, duration: 1.2, ease: 'power2.inOut' });
    const o = { k: -.05 }; n.style.clipPath = 'inset(0 0 100% 0)';
    return gsap.to(o, { k: 1.12, duration: 1.2, ease: 'power2.inOut', onUpdate() { n.style.clipPath = `inset(0 0 ${Math.max(0, 100 - o.k * 100)}% 0)`; }, onComplete() { n.style.clipPath = ''; } });
  },
  walima: n => {
    const css = 'top:0;bottom:0;width:51%;background:linear-gradient(#3b1a2088,#3b1a2000 24%,#3b1a2000 70%,#3b1a2099),radial-gradient(circle at 50% 50%,#f6dc9c 0 7%,#f6dc9c00 9%) 0 0/9.09% 5.2vh,repeating-linear-gradient(90deg,#f0c9cd 0,#d998a4 5%,#a85d70 9.5%,#e2aab3 13%,#f0c9cd 18.18%);box-shadow:0 0 40px #0007;', l = strip(css + `left:0;border-right:9px solid;border-image:${GOTA} 1`), r = strip(css + `right:0;border-left:9px solid;border-image:${GOTA} 1`);
    gsap.set(n, { opacity: 0 });
    return gsap.timeline().fromTo([l, r], { xPercent: i => i ? 102 : -102 }, { xPercent: 0, duration: .5, ease: 'power3.out' }).set(n, { opacity: 1 }).to([l, r], { xPercent: i => i ? 104 : -104, duration: .95, ease: 'expo.inOut' }, '+=.05');
  },
  finale: n => gsap.fromTo(n, { opacity: 0 }, { opacity: 1, duration: 1.3, ease: 'power1.inOut' }),
  couple: n => gsap.fromTo(n, { opacity: 0 }, { opacity: 1, duration: .7 })
};
const key = i => SCENES[i].id.slice(2);

/* one step up or down. A swipe during a transition is remembered, and the date is never skipped unseen */
let queued = null, answered = false, depth = 0;
function step(dir) {
  if (cur < FIRST || answered) return;
  if (busy) { queued = () => step(dir); return; }
  if (cur === 3 && dir > 0 && !Sehra.open) return Sehra.part();
  go(cur + dir);
}
function go(i, back = false) {
  if (busy || i === cur || i < FIRST || i >= SCENES.length) return;
  if (!back) try { i > cur ? history.pushState({ s: i, n: ++depth }, '') : history.replaceState({ s: i, n: depth }, ''); } catch (e) {}
  const from = cur, a = SCENES[from], b = SCENES[i], fwd = i > from;
  busy = true; cur = i; warm(i); setCurrent(i); LEAVE[key(from)] && LEAVE[key(from)]();
  gsap.killTweensOf(nextBtn); gsap.to(nextBtn, { autoAlpha: 0, duration: .2 });
  if ($('.hint', b)) gsap.set($('.hint', b), { autoAlpha: 0 });
  $$('.copy', b).forEach(c => gsap.set(c.children, { autoAlpha: 0 }));
  b.classList.add('in'); playVideo(i, true); ambient(i); mark(); bar(i); FX.ambient(null); FX.sweep(); FX.clear(); stage.dataset.scene = key(i);
  Sound.sfx(key(i) === 'dastar' ? 'fabric' : 'whoosh', { duck: .5, len: .35 });
  const t = calm || !fwd ? gsap.fromTo(b, { opacity: 0 }, { opacity: 1, duration: calm ? .35 : .55, ease: 'power2.out' }) : ARRIVE[key(i)](b);
  if (!calm) {
    gsap.fromTo($('.cover', b), { scale: 1.14 }, { scale: 1, duration: 1.7, ease: 'expo.out', overwrite: true });
    gsap.to($('.cover', a), { y: (fwd ? -1 : 1) * FX.H * .06, scale: 1.14, duration: 1, ease: 'power2.in', overwrite: true });
  }
  later(() => cur === i && ENTER[key(i)](), calm ? .1 : .55);
  t.eventCallback('onComplete', null); t.then(() => {
    a.classList.remove('on', 'in'); b.classList.add('on'); b.classList.remove('in'); gsap.set(b, { clearProps: 'opacity,clipPath' }); gsap.set($('.cover', a), { x: 0, y: 0, scale: 1 });
    playVideo(from, false); wipe.replaceChildren(); FX.ambient(PETALS[i]); busy = false; tidy(i); later(() => cur === i && !busy && warm(i + 1), .4);   // load the next scene when nothing is moving
   
    if (queued) { const f = queued; queued = null; f(); } else if (i !== 3 || Sehra.open) offerNext(); else offerNext(3);
  });
  if ($('.hint', b)) hint(b, true);
}
function offerNext(wait = 1.4) { if (cur < SCENES.length - 1) gsap.to(nextBtn, { autoAlpha: 1, duration: .6, delay: wait }); }
function mark() { $$('button', beads).forEach((b, k) => b.setAttribute('aria-current', k + FIRST === cur)); }

/* ---------- 0: the card ---------- */
const seal = $('#seal'), cardHint = $('#cardHint');
warm(0); warm(1); warm(2); ambient(2); setCurrent(0); SCENES[1].classList.add('on'); SCENES[2].classList.add('on');
gsap.set($('#names').children, { autoAlpha: 0 }); gsap.set($('#doorCopy').children, { autoAlpha: 0 });
reveal($('#cardCopy'), .3);
const pics = $$('img', stage).filter(i => i.src).map(i => i.decode().catch(() => {}).then(() => tally()));
let got = 0; const tally = () => { got++; if (seal.disabled && !ready) cardHint.textContent = `Getting ready ${Math.min(99, got / (pics.length + Sound.FIRST_FILES) * 100 | 0)}%`; };
Promise.race([Promise.all([Sound.load(tally), document.fonts.ready, ...pics]), new Promise(r => later(r, 25))]).then(() => {
  ready = true; warm(2); later(() => { warm(3); fetchAll(ORDER); }, 1); seal.disabled = false; cardHint.textContent = fine ? 'Click the seal' : 'Tap the seal';
  if (!calm) gsap.to(seal, { scale: 1.05, duration: .52, repeat: -1, yoyo: true, ease: 'sine.inOut' });
});
seal.addEventListener('click', () => {
  if (seal.disabled) return; seal.disabled = true; Sound.unlock(); Sound.sfx('seal'); seal.classList.add('broken'); buzz(30); awake();
  gsap.killTweensOf(seal); gsap.to([cardHint, '#cardCopy'], { autoAlpha: 0, duration: .5 });
  const r = seal.getBoundingClientRect(), s = stage.getBoundingClientRect(), x = r.left + r.width / 2 - s.left, y = r.top + r.height / 2 - s.top;
  later(() => { for (let i = 0; i < 14; i++) FX.glitter(x, y, 5, 5); }, .38);
  const t = gsap.timeline({ onComplete() { SCENES[0].classList.remove('on'); setCurrent(1); cur = 1; bar(1); reveal($('#doorCopy')); knock.focus({ preventScroll: true }); } });
  t.to(seal, { scale: .93, duration: .12 }).to(seal, { scale: 1, duration: .2 })
    .to('#seal .a', { x: '-70%', y: '330%', rotation: -70, duration: 1, ease: 'power2.in' }, .4).to('#seal .b', { x: '70%', y: '330%', rotation: 62, duration: 1.05, ease: 'power2.in' }, .4)
    .add(() => { Sound.play(0.79, .3, 420, 1.2); Sound.sfx('fabric'); }, .9)
    .to('#card .l', { rotationY: calm ? 0 : -112, autoAlpha: calm ? 0 : 1, duration: 1.7, ease: 'power3.inOut' }, .85).to('#card .r', { rotationY: calm ? 0 : 112, autoAlpha: calm ? 0 : 1, duration: 1.7, ease: 'power3.inOut' }, .85)
    .to('#card .flap', { opacity: 0, duration: .5 }, 2.05).from('#doorBox', { scale: 1.16, duration: 2.2, ease: 'expo.out' }, 1);
});

/* ---------- 1: the haveli doors ---------- */
const knock = $('#knock');
knock.addEventListener('click', () => {
  if (cur !== 1 || knock.disabled) return; knock.disabled = true;
  buzz([25, 110, 25, 420, 60]); Sound.open(2.6); Sound.sfx('doors', { duck: .2, len: 1.5, lift: 1.3 });
  gsap.to('#doorCopy', { autoAlpha: 0, duration: .4 }); playVideo(2, true); FX.ambient('rose');
  gsap.timeline({ onComplete() { SCENES[1].classList.remove('on'); arrive(); } })
    .to('.leaf.l', { rotationY: 84, duration: 2.1, ease: 'power2.inOut' }, .3).to('.leaf.r', { rotationY: -84, duration: 2.1, ease: 'power2.inOut' }, .3)
    .from('#s-couple .cover', { scale: calm ? 1 : .62, duration: 3, ease: 'power2.inOut' }, .3)
    .to('#doorBox', { scale: calm ? 1 : 2.7, duration: 2, ease: 'power2.in' }, 1.1).to(SCENES[1], { opacity: 0, duration: .5 }, 2.6);
});
function arrive() {
  cur = 2; busy = false; bar(2); try { history.replaceState({ s: 2, n: 0 }, ''); } catch (e) {} setCurrent(2); ENTER.couple(); warm(4);
  beads.hidden = nextBtn.hidden = $('#mute').hidden = false; gsap.set(nextBtn, { autoAlpha: 0 }); offerNext(4.2);
  gsap.from([beads, '#mute'], { autoAlpha: 0, duration: .8, delay: 1 }); mark();
}
NAMES.forEach((n, i) => { if (i < FIRST) return; const b = document.createElement('button'); b.setAttribute('aria-label', n); b.title = n; b.onclick = () => go(i); beads.append(b); });

/* ---------- 3: the sehra ---------- */
const Sehra = (() => {
  const box = $('#sehra'), N = 12; let st = [], open = false, on = false, px = null, travel = 0, t = 0;
  for (let i = 0; i < N; i++) { const im = new Image(); im.dataset.src = `assets/strand${i % 2 + 1}.webp`; im.alt = ''; box.append(im); st.push({ im, x: 0, v: 0 }); }
  const home = i => FX.W * (i + .5) / N;
  function tick(_, dt) {
    dt = Math.min(.04, dt / 1000); t += dt; const w = st[0].im.offsetWidth || 40;
    st.forEach((s, i) => {
      const h = home(i), left = i < N / 2, k = left ? i : N - 1 - i; let target = 0;
      if (open) target = (left ? k * FX.W * .016 - w * .1 : FX.W - k * FX.W * .016 + w * .1) - h;
      else if (px !== null) { const d = h + s.x - px, r = FX.W * .24; if (Math.abs(d) < r) target = s.x + Math.sign(d || 1) * (r - Math.abs(d)); }
      s.v += ((target - s.x) * (open ? 30 : px !== null ? 90 : 34) - s.v * (open ? 7.5 : 8)) * dt; s.x += s.v * dt;
      const sway = calm ? 0 : Math.sin(t * 1.1 + i * .55) * .5;
      s.im.style.transform = `translate(${(h + s.x * (open ? .93 : .55) - w / 2).toFixed(1)}px,0) rotate(${(-(s.x * (open ? .07 : .45)) / FX.H * 57 - s.v * .006 + sway - Tilt.x * 5).toFixed(2)}deg)`;
    });
  }
  function part() {
    if (open) return; open = true; px = null; hint(SCENES[3], false);
    Sound.sfx('bangles', { vol: 1.4, duck: .3, len: 1.1, lift: 1.3 }); Sound.sfx('twinkle', { delay: .15 }); buzz(20);
    reveal($('#dateCopy'), .15); countUp(); FX.burst('rose', FX.W / 2, FX.H * .4, 46, 380); offerNext(2.4);
  }
  return {
    start() { if (!on) { on = true; gsap.ticker.add(tick); } if (open) reveal($('#dateCopy'), .2); },
    stop() { on = false; later(() => on || gsap.ticker.remove(tick), 1.4); },
    move(x, dx) { if (open) return; px = x; travel += Math.abs(dx); if (travel > FX.W * .55) part(); },
    up() { px = null; }, part, get open() { return open; }
  };
})();
const cells = Object.fromEntries($$('[data-c]').map(e => [e.dataset.c, e]));
const left = () => { const s = Math.max(0, (WEDDING - Date.now()) / 1000 | 0); return { d: s / 86400 | 0, h: s / 3600 % 24 | 0, m: s / 60 % 60 | 0, s: s % 60 }; };
let counting = false;
const paint = (k = 1) => { const n = left(); for (const c in cells) cells[c].textContent = Math.round(n[c] * k); };
function countUp() { if (calm) return paint(); counting = true; const o = { k: 0 }; gsap.to(o, { k: 1, duration: 1.8, delay: .3, ease: 'expo.out', onUpdate: () => paint(o.k), onComplete() { counting = false; } }); }
setInterval(() => counting || paint(), 1000);

/* ---------- 4: henna and dholki ---------- */
const Henna = (() => {
  const svg = $('#mandala'), NS = 'http://www.w3.org/2000/svg', rings = []; let n = 0, begun = false;
  const add = (ring, d) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('pathLength', 1); p.style.strokeDasharray = '1.02'; p.style.strokeDashoffset = '1.02'; svg.append(p); (rings[ring] = rings[ring] || []).push(p); };
  const P = (r, a) => (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1);
  const petals = (ring, c, r0, r1, w) => { for (let i = 0; i < c; i++) { const a = i / c * 6.2832; add(ring, `M${P(r0, a)}C${P((r0 + r1) / 2, a - w)} ${P(r1 * .97, a - w * .5)} ${P(r1, a)}C${P(r1 * .97, a + w * .5)} ${P((r0 + r1) / 2, a + w)} ${P(r0, a)}`); } };
  const dots = (ring, c, r, q) => { for (let i = 0; i < c; i++) { const a = (i + .5) / c * 6.2832, x = Math.cos(a) * r, y = Math.sin(a) * r; add(ring, `M${(x + q).toFixed(1)} ${y.toFixed(1)}a${q} ${q} 0 1 1 ${-2 * q} 0a${q} ${q} 0 1 1 ${2 * q} 0`); } };
  const circle = (ring, r) => add(ring, `M${r} 0a${r} ${r} 0 1 1 ${-2 * r} 0a${r} ${r} 0 1 1 ${2 * r} 0`);
  circle(0, 62); circle(0, 67); petals(1, 16, 67, 98, .2); dots(1, 16, 90, 2.4); petals(2, 16, 72, 86, .1); circle(2, 102);
  petals(3, 24, 102, 132, .14); dots(3, 24, 122, 2); petals(4, 12, 110, 164, .3); petals(4, 12, 128, 152, .12); petals(5, 36, 164, 184, .09); dots(5, 36, 190, 2.2);
  const name = document.createElementNS(NS, 'g'), [nw, nd] = URDU['دانیال']; name.innerHTML = `<path d="${nd}" transform="translate(${-nw * .02} 12) scale(.04)"/>`; name.setAttribute('class', 'name'); svg.append(name);
  const draw = i => gsap.to(rings[i], { strokeDashoffset: 0, duration: calm ? .01 : .9, stagger: { amount: .5 }, ease: 'power2.inOut' });
  function hit(e) {
    const r = $('#drum').getBoundingClientRect(), s = stage.getBoundingClientRect(), low = n % 2 === 0;
    Sound.sfx(low ? 'dha' : 'tin', { duck: .4, len: .28, lift: 1.25 }); buzz(12);
    FX.burst('marigold', r.left - s.left + r.width / 2, r.top - s.top + r.height * .3, 9, 230);
    if (!calm) gsap.fromTo('#s-mehndi .cover', { scale: 1.018 }, { scale: 1, duration: .35, ease: 'power2.out' });
    if (n < rings.length - 1) { draw(++n); if (n === rings.length - 1) later(found, 1.3); }
  }
  function found() {
    if (cur !== 4) return; hint(SCENES[4], false); Sound.sfx('twinkle', { duck: .4, len: 1.2, lift: 1.3 });
    gsap.timeline().to('#mehndiCopy', { autoAlpha: 0, duration: .5 }).to(rings.flat(), { opacity: 1, duration: .5 }, 0).to(name, { opacity: 1, duration: 1.1, ease: 'power2.out' }, .4)
      .to(rings.flat(), { opacity: .26, duration: .6 }, 5).to(name, { opacity: 0, duration: .5 }, 5).to('#mehndiCopy', { autoAlpha: 1, duration: .6 }, 5.3);
  }
  $('#drum').addEventListener('click', hit);
  return { start() { if (!begun) { begun = true; later(() => draw(0), .6); } } };
})();

/* ---------- 5: three lanterns, three times ---------- */
const Lanterns = (() => {
  const box = $('#lanterns'), line = $('#nikahLine'), swing = []; let lit = 0;
  const bs = [7, 35.5, 64].map((x, i) => { const b = document.createElement('button'); b.style.left = x + 'cqw'; b.setAttribute('aria-label', 'Light lantern ' + (i + 1)); b.innerHTML = '<i></i><img data-src="assets/lantern.webp" alt=""><em>' + urduSVG('قبول ہے') + '</em>'; box.append(b); return b; });
  bs.forEach((b, i) => {
    if (!calm) swing[i] = gsap.fromTo(b, { rotation: -2.2 }, { paused: true, rotation: 2.2, duration: 2.034, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: -i * .7 });
    b.addEventListener('click', () => {
      if (b.classList.contains('lit')) return; b.classList.add('lit'); lit++; buzz(lit === 3 ? [15, 60, 15, 60, 40] : 15);
      Sound.sfx('lantern', { rate: [1, 1.122, 1.26][lit - 1], duck: .3, len: 1, lift: lit === 3 ? 1.35 : 1.15 });
      gsap.fromTo($('em', b), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .7, delay: .15, ease: 'expo.out' });
      line.textContent = ['', 'Qubool hai.', 'Qubool hai, qubool hai.', 'Qubool hai, today and every day after.'][lit];
      if (lit === 3) { FX.shower('ivory', 60); Sound.sfx('twinkle', { delay: .9 }); }
    });
  });
  return { stop() { swing.forEach(t => t.pause()); }, start() { swing.forEach(t => t.play()); gsap.from(bs, { y: '-110%', duration: 1.3, stagger: .12, ease: 'expo.out' }); } };
})();

/* ---------- 7: dastarkhwan ---------- */
const Dishes = (() => {
  const box = $('#dishes'); let open = 0;
  const bs = [['biryani', 'Mutton biryani'], ['qorma', 'Chicken qorma'], ['kebab', 'Seekh kebab'], ['naan', 'Roghni naan'], ['halwa', 'Gajar ka halwa'], ['chai', 'Kashmiri chai']].map(([f, n]) => {
    const b = document.createElement('button'); b.setAttribute('aria-label', 'Lift the lid: ' + n); b.innerHTML = `<img class="food" data-src="assets/${f}.webp" alt=""><span>${n}</span><img class="lid" data-src="assets/lid.webp" alt="">`; box.append(b);
    b.addEventListener('click', () => {
      if (b.dataset.open) return; b.dataset.open = 1; open++; buzz(10);
      const r = b.getBoundingClientRect(), s = stage.getBoundingClientRect(), side = r.left - s.left < FX.W / 2 - 10 ? -1 : 1;
      Sound.sfx('lid', { rate: 1 + open * .03, duck: .42, len: .55, lift: 1.2 });
      gsap.timeline().to($('.lid', b), { y: -FX.H * .055, rotation: side * 10, duration: .3, ease: 'power2.out' }).to($('.lid', b), { x: side * FX.W * .6, y: -FX.H * .16, rotation: side * 60, autoAlpha: 0, duration: .65, ease: 'power2.in' });
      gsap.fromTo($('.food', b), { scale: .86 }, { scale: 1, duration: .9, ease: 'expo.out' }); gsap.to($('span', b), { opacity: 1, duration: .6, delay: .2 });
      FX.puff(r.left - s.left + r.width / 2, r.top - s.top + r.height * .42); later(() => FX.puff(r.left - s.left + r.width / 2, r.top - s.top + r.height * .42), .5);
      if (open === 6) { const l = $('.line', SCENES[7]); gsap.to(l, { opacity: 0, duration: .3, onComplete() { l.textContent = 'Bismillah. Sit next to me.'; gsap.to(l, { opacity: 1, duration: .6 }); } }); FX.burst('rose', FX.W / 2, FX.H * .4, 40, 380); }
    });
    return b;
  });
  return { start() { gsap.from(bs, { autoAlpha: 0, y: 34, duration: .8, stagger: .06, delay: .35, ease: 'expo.out' }); } };
})();

/* ---------- 9: the answer ---------- */
const skyName = i => i ? ['مریم', FX.W / 2, FX.H * .3, FX.W * .56, FX.H * .13, '#ff6b86'] : ['دانیال', FX.W / 2, FX.H * .13, FX.W * .62, FX.H * .13, '#ffc545'];
const START = 22, TURN = 32, TWIRL = 36, HEART = 62, WORDS = 75, END = 78;   // beats after the drop: turn round, dance, her twirl, the heart with their arms, closing words
$('#yes').addEventListener('click', () => {
  const s = Sound, B = s.BEAT, bar = s.BAR; busy = answered = true; $('#yes').disabled = true; buzz([20, 60, 40]);
  gsap.to('#ask', { autoAlpha: 0, y: -20, duration: .5 }); gsap.to([beads], { autoAlpha: 0, duration: .5 });
  s.hush(.35);                                                    // silence, one rocket, then the song drops at its loudest bar
  FX.firework(FX.W / 2, FX.H * .26, { kind: 'heart', delay: .35, rise: .5, k: 1.25 }); s.sfx('fw1', { delay: .55 });
  const dance = $('#dance'), sway = $('#sway'); if (!calm) for (const v of [dance, sway]) v.play().then(() => { v.pause(); v.currentTime = 0; }).catch(() => {});   // wake the films up now, so they start on the beat
  const T = 2.1; later(() => { s.drop(); buzz([60, 40, 90]); }, T);
  const at = (beats, fn) => later(fn, T + beats * B), pop = (x, y, o) => FX.firework(FX.W * x, FX.H * y, Object.assign({ rise: .45 }, o));
  const xs = [.22, .78, .5, .15, .85, .35, .68, .5];
  let dancing = false;
  for (let b = 0; b < END; b++) at(b - .9, () => {
    if (dancing) { if (b % 2 === 0 && (b < TURN || b > TURN + 9)) pop(b % 4 ? .12 : .88, .06 + (b * 37 % 9) / 100, { k: .5, from: FX.H * .27 }); return; }   // small and high, so they never cover the dance or the line
    // free sky first; then to the sides while the names are written; then above the closing words
    const names = b > 2 && b < 24, side = b % 2 ? .1 : .9, y = names ? .08 + (b * 37 % 34) / 100 : b >= 24 ? .08 + (b * 37 % 14) / 100 : .12 + (b * 37 % 26) / 100;
    pop(names ? side : xs[b % 8], y, { k: names ? .55 : b % 8 === 0 ? 1.2 : .8 }); if (b % 4 === 0 && !names) pop(xs[(b + 3) % 8], b < 24 ? .2 : .12, { k: .9, kind: 'willow' });
  });
  at(4, () => FX.word(...skyName(0), 9));
  at(8, () => FX.word(...skyName(1), 7));
  at(12, () => { s.sfx('finale', { duck: .38, len: 3.2, lift: 1.35 }); FX.shower('rose', 55); });
  at(START - 2, FX.hideWords);
  const closing = () => { const a = $('#after'); a.hidden = false; reveal(a); };
  let waits = 0;
  at(START, function begin() {                                    // they turn round and dance to the song
    if (!calm && dance.readyState < 3 && waits++ < 10) return later(begin, bar);   // slow line: wait, still on the bar
    if (calm || dance.readyState < 3) { if (calm) $('#danceStill').classList.add('live'); return later(closing, 1); }
    dancing = true; let said = false, rate = 1; const t0 = performance.now(), words = () => { if (said) return; said = true; dancing = false; closing(); }; dance.play().catch(() => {}); dance.classList.add('live'); later(() => playVideo(9, false), .9);
    dance.addEventListener('timeupdate', () => { const late = (performance.now() - t0) / 1000 - dance.currentTime; const r = late > .2 ? 1.04 : late < -.2 ? .96 : Math.abs(late) < .06 ? 1 : rate; if (r !== rate) dance.playbackRate = rate = r; });   // one steady speed; only a clear drift is corrected, gently
    FX.sweep(); FX.ambient('rose');
    later(() => gsap.timeline().fromTo('#danceLine', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .8, ease: 'expo.out' }).to('#danceLine', { autoAlpha: 0, duration: .6 }, '+=3.2'), (TURN - START) * B);
    later(() => { s.sfx('twinkle', { duck: .7, len: .5 }); FX.shower('rose', 14); }, (TWIRL - START) * B);
    later(() => { pop(.5, .16, { kind: 'heart', k: 1.05, from: FX.H * .3 }); s.sfx('fw1', { delay: .4, duck: .55, len: .6, lift: 1.3 }); buzz([20, 60, 40]); }, (HEART - .9 - START) * B);
    later(words, (WORDS - START) * B + 9);   // normally the words wait until the dance has ended, so they never cover the faces
    dance.addEventListener('ended', () => { words(); sway.currentTime = 0; sway.play().catch(() => {}); sway.classList.add('live'); later(() => { dance.classList.remove('live'); }, .12); });
  });
  at(28, () => s.sfx('fw1', { duck: .5, len: .7, lift: 1.25, pan: -.4 })); at(END, () => s.sfx('fw1', { duck: .5, len: .7, lift: 1.25, pan: .4 }));
  at(END, () => { const more = () => { if (document.hidden) return; pop(.15 + Math.random() * .7, .08 + Math.random() * .11, { k: .65, from: FX.H * .27 }); }; setInterval(more, bar * 1000); });
});
$('#again').addEventListener('click', () => location.reload());

/* ---------- swipe, wheel, keys, taps ---------- */
let p = null, swallowed = false;
const local = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
document.addEventListener('pointerdown', e => { if (p && e.isPrimary === false) return; const [x, y] = local(e); p = { x, y, lx: x, ly: y, id: e.pointerId, axis: null, btn: e.target.closest('button,a') }; swallowed = false; });
addEventListener('pointermove', e => {
  const [x, y] = local(e);
  if (!p) { if (e.pointerType === 'mouse' && !calm && !busy) { gsap.to($('.cover', SCENES[cur]), { x: -gsap.utils.clamp(-.5, .5, x / FX.W - .5) * 9, scale: 1.025, duration: .9, ease: 'power2.out' }); if (cur === 8) FX.glitter(x, y, 1); } return; }
  if (e.pointerId !== p.id) return;
  const dx = x - p.x, dy = y - p.y; if (!p.axis && Math.hypot(dx, dy) > (e.pointerType === 'mouse' ? 9 : 16)) p.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
  if (cur === 3 && p.axis === 'x') Sehra.move(x, x - p.lx);
  if (cur === 8) FX.glitter(x, y, 3);
  if (p.axis === 'y' && cur >= FIRST && !busy && !calm) gsap.set($('.cover', SCENES[cur]), { y: gsap.utils.clamp(-.02, .02, dy * .1 / FX.H) * FX.H, scale: 1.05 });
  p.lx = x; p.ly = y;
});
function end(e) {
  if (!p || e.pointerId !== p.id) return; const q = p, [x, y] = e.type === 'pointercancel' ? [q.lx, q.ly] : local(e), dy = y - q.y; p = null; Sehra.up();
  if (q.axis) swallowed = true;
  if (cur < FIRST) return;
  if (q.axis === 'y' && Math.abs(dy) > 44 && Math.abs(dy) > Math.abs(x - q.x)) { const dir = dy < 0 ? 1 : -1; if (cur + dir >= FIRST && cur + dir < SCENES.length) return step(dir); }
  if (q.axis === 'y' && !busy) gsap.to($('.cover', SCENES[cur]), { y: 0, scale: 1, duration: .5, ease: 'expo.out' });
  if (!q.axis && !q.btn && !busy && x > 0 && x < FX.W) tap(x, y);
}
addEventListener('pointerup', end); addEventListener('pointercancel', end);
stage.addEventListener('click', e => { if (swallowed) { e.stopPropagation(); e.preventDefault(); swallowed = false; } }, true);
function tap(x, y) {
  if (cur === 6) { hint(SCENES[6], false); FX.firework(x, Math.min(y, FX.H * .42), { rise: .32 }); Sound.sfx('fw1', { delay: .16, duck: .32, len: .75, lift: 1.28, pan: (x / FX.W - .5) * 1.2 }); }
  else if (cur === 3 && !Sehra.open) Sehra.part();
  else if (PETALS[cur]) FX.burst(PETALS[cur], x, y, 8, 170);
}
let wheelT = 0, wheelV = 0, wheelUsed = false;                // one flick = one scene, however long the trackpad keeps rolling
addEventListener('wheel', e => {
  const t = performance.now(), v = Math.abs(e.deltaY); if (e.ctrlKey) return;
  if (t - wheelT > 200 || (wheelUsed && v > 40 && v > wheelV * 2.2)) wheelUsed = false;
  wheelT = t; wheelV = v; if (wheelUsed || busy || v < 6) return; wheelUsed = true; step(Math.sign(e.deltaY));
}, { passive: true });
addEventListener('keydown', e => {
  if (cur < FIRST) return; if (['ArrowDown', 'PageDown', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); step(/Up/.test(e.key) ? -1 : 1); }
  if (cur === 3 && ['ArrowLeft', 'ArrowRight'].includes(e.key)) Sehra.part();
});
nextBtn.addEventListener('click', () => { step(1); });
$('#mute').addEventListener('click', e => { const b = e.currentTarget, v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); b.setAttribute('aria-label', v ? 'Turn sound on' : 'Mute sound'); Sound.mute(v); });

/* ---------- phone and computer niceties ---------- */
/* the phone's Back button walks back one scene instead of closing the invitation */
addEventListener('popstate', e => {
  const st = e.state; if (!st || !st.s || cur < FIRST) return;
  if (answered) { if (st.n > 0) history.go(-st.n); return; }
  depth = st.n; const f = () => st.s === cur ? st.n > 0 && history.back() : go(st.s, true); busy ? queued = f : f();
});
/* keep the screen on while she watches */
let lock = null;
function awake() { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').then(l => { lock = l; }).catch(() => {}); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && cur > 0) awake(); });
/* Android opens Google Calendar directly; everything else gets the calendar file */
if (/Android/i.test(navigator.userAgent)) {
  const c = $('#dateCopy a'); c.removeAttribute('download'); c.target = '_blank'; c.rel = 'noopener';
  c.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Danyal%20weds%20Maryam&dates=20271224T100000Z/20271224T180000Z&location=Islamabad&details=Nikah%203%20pm%2C%20Baraat%207%20pm';
}
