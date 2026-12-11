// FX: pembuka (loader), suara, GSAP ScrollSmoother + ScrollTrigger, transisi panggung, rig boneka.
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = window.gsap && window.ScrollTrigger ? window.gsap : null;
const FX = window.FX = {};
document.documentElement.classList.add(G ? 'gs' : 'nogsap');

/* ================= SUARA (Web Audio, tanpa file) ================= */
const AU = { ctx: null, sfx: false, music: false, timer: 0, step: 0 };
function ac() {
  if (!AU.ctx) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    AU.ctx = new C(); AU.master = AU.ctx.createGain(); AU.master.gain.value = 0.55; AU.master.connect(AU.ctx.destination);
  }
  if (AU.ctx.state === 'suspended') AU.ctx.resume();
  return AU.ctx;
}
function tone(f, t0, dur, type = 'triangle', vol = 0.15, f2) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(AU.master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(t0, dur, f1, f2, vol = 0.18) {
  const c = ac(); if (!c) return;
  const b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
  s.buffer = b; bp.type = 'bandpass'; bp.Q.value = 0.8; bp.frequency.setValueAtTime(f1, t0); bp.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(bp); bp.connect(g); g.connect(AU.master); s.start(t0);
}
FX.sfx = name => {
  if (!AU.sfx) return; const c = ac(); if (!c) return; const t = c.currentTime;
  switch (name) {
    case 'tick': tone(1180, t, 0.05, 'triangle', 0.05); break;
    case 'pop': tone(520, t, 0.1, 'sine', 0.14); tone(780, t + 0.04, 0.09, 'sine', 0.09); break;
    case 'push': tone(392, t, 0.16, 'triangle', 0.13, 640); break;
    case 'popS': tone(660, t, 0.16, 'triangle', 0.12, 330); break;
    case 'stamp': noise(t, 0.08, 900, 400, 0.12); tone(196, t, 0.12, 'sine', 0.12); break;
    case 'chime': [784, 988, 1175, 1568].forEach((f, i) => tone(f, t + i * 0.07, 0.6, 'sine', 0.07)); break;
    case 'win': [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.08, 0.7, 'triangle', 0.09)); break;
    case 'fail': tone(311, t, 0.22, 'square', 0.05); tone(233, t + 0.16, 0.35, 'square', 0.05); break;
    case 'whoosh': noise(t, 0.7, 300, 2400, 0.2); break;
    case 'purr': tone(196, t, 0.28, 'sine', 0.07, 247); tone(392, t + 0.05, 0.22, 'sine', 0.03, 440); break;
    case 'toot': tone(330, t, 0.32, 'sawtooth', 0.035, 560); tone(660, t + 0.02, 0.28, 'triangle', 0.03, 990); break;
    case 'paper': noise(t, 0.18, 3000, 1500, 0.08); break;
  }
};
// kotak musik pentatonis, berbeda per zona
const SCALES = { gerbang: [523, 587, 659, 784, 880, 1047], hutan: [392, 440, 523, 587, 659, 784], savana: [349, 392, 440, 523, 587, 698] };
function musicTick() {
  if (!AU.music) return; const c = ac(); if (!c) return;
  const sc = SCALES[document.body.dataset.zone] || SCALES.gerbang, t = c.currentTime + 0.05, k = AU.step++;
  const pat = [0, 2, 4, 2, 3, 1, 5, 4, 2, 0, 1, 3];
  tone(sc[pat[k % pat.length]], t, 1.6, 'sine', 0.045);
  if (k % 4 === 0) tone(sc[0] / 2, t, 2.4, 'triangle', 0.04);
  if (k % 6 === 3) tone(sc[(pat[k % pat.length] + 2) % sc.length] * 2, t + 0.18, 1.2, 'sine', 0.02);
}
function setMusic(on) {
  AU.music = on; clearInterval(AU.timer);
  if (on) { ac(); AU.timer = setInterval(musicTick, 420); }
  const b = $('#musicBtn'); if (b) { b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on); b.title = on ? 'Matikan musik' : 'Nyalakan musik'; }
  try { localStorage.setItem('kebun-musik', on ? '1' : '0'); } catch (e) {}
}
$('#musicBtn') && $('#musicBtn').addEventListener('click', () => { AU.sfx = true; setMusic(!AU.music); });
document.addEventListener('click', e => { if (e.target.closest('button,.btn,a[href^="#"]')) FX.sfx('tick'); }, true);

/* ================= DIALOG BANTUAN ================= */
const help = $('#help');
function helpOpen(on) {
  if (!help) return; help.hidden = !on;
  if (on && G && !reduce) G.fromTo(help.querySelector('.dlgcard'), { y: -60, rotation: -6, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 0.7, ease: 'back.out(1.6)' });
  FX.pause(on);
}
$('#helpBtn') && ($('#helpBtn').onclick = () => helpOpen(true));
help && help.addEventListener('click', e => { if (e.target === help || e.target.closest('[data-close]')) helpOpen(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && help && !help.hidden) helpOpen(false); });

/* ================= GSAP ================= */
let smoother = null;
if (G) {
  G.registerPlugin(ScrollTrigger);
  if (window.ScrollSmoother && !reduce) {
    G.registerPlugin(ScrollSmoother);
    smoother = ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 1.15, effects: true, smoothTouch: 0.1 });
  }
  if (window.SplitText) G.registerPlugin(SplitText);
}
const setHH = () => document.documentElement.style.setProperty('--hh', ($('.top')?.offsetHeight || 80) + 'px');
setHH(); addEventListener('resize', setHH);

FX.pause = on => { if (smoother) smoother.paused(on); };
FX.top = () => { if (smoother) smoother.scrollTo(0, false); else scrollTo(0, 0); };
FX.jumpBy = d => { if (smoother) smoother.scrollTo(smoother.scrollTop() + d, false); else scrollBy(0, d); };
// ---- cahaya kanopi mengikuti kursor; bayangan kartu bergeser berlawanan arah ----
(function sunlight() {
  const root = document.documentElement;
  if (reduce || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let tx = innerWidth * 0.7, ty = innerHeight * 0.22, x = tx, y = ty, raf = 0;
  const tick = () => {
    x += (tx - x) * 0.07; y += (ty - y) * 0.07;
    root.style.setProperty('--sx', x.toFixed(0) + 'px'); root.style.setProperty('--sy', y.toFixed(0) + 'px');
    root.style.setProperty('--shx', ((0.5 - x / innerWidth) * 26).toFixed(1)); root.style.setProperty('--shy', ((0.4 - y / innerHeight) * 10).toFixed(1));
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
  };
  addEventListener('pointermove', e => { tx = e.clientX; ty = Math.min(e.clientY, innerHeight * 0.6); if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
})();
FX.scrollTo = el => { if (smoother) smoother.scrollTo(el, true, 'top 110px'); else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); };
FX.parallax = !!G && !reduce;

// ---- parallax diorama: scroll (scrub) + tetikus (quickTo) ----
const mouse = [];
if (FX.parallax) {
  $$('.bg .ly').forEach(l => {
    const d = +l.dataset.d || 0;
    G.set(l, { transformOrigin: '50% 100%' });
    mouse.push({ d, x: G.quickTo(l, 'x', { duration: 0.9, ease: 'power3' }), r: G.quickTo(l, 'rotationY', { duration: 1.2, ease: 'power3' }) });
  });
  const val = $('.valance'), vx = val && G.quickTo(val, 'x', { duration: 1, ease: 'power3' });
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const mx = e.clientX / innerWidth * 2 - 1;
    mouse.forEach(m => { m.x(-mx * m.d * 110); });
    vx && vx(-mx * 30);
  }, { passive: true });
}
let zoneST = [];
function setupZone(h) {
  if (!G) return;
  zoneST.forEach(s => s.kill()); zoneST = [];
  if (FX.parallax) {
    $$(`.bg[data-bg="${h}"] .ly`).forEach(l => {
      const d = +l.dataset.d || 0;
      const tw = G.to(l, { y: () => d * 0.55 * innerHeight, scale: 1 + d * 0.22, ease: 'none', scrollTrigger: { trigger: '#smooth-content', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } });
      zoneST.push(tw.scrollTrigger);
    });
    const val = $('.valance');
    if (val) zoneST.push(G.to(val, { y: -70, ease: 'none', scrollTrigger: { trigger: '#smooth-content', start: 'top top', end: '+=400', scrub: 0.5 } }).scrollTrigger);
  }
  // kartu karton diletakkan ke panggung saat masuk layar
  const page = $(`.page[data-page="${h}"]`);
  const cards = [...page.querySelectorAll('.card:not(.zban), .zcards .card')].filter((c, i, a) => a.indexOf(c) === i);
  if (reduce) return;
  G.set(cards, { opacity: 0, y: 90, rotation: -2.5 });
  zoneST.push(...ScrollTrigger.batch(cards, {
    start: 'top 88%', once: true,
    onEnter: batch => batch.forEach((card, i) => revealCard(card, i * 0.12))
  }));
  ScrollTrigger.refresh();
}
function revealCard(card, delay) {
  const tl = G.timeline({ delay });
  tl.to(card, { opacity: 1, y: 0, rotation: 0, duration: 1, ease: 'back.out(1.35)', clearProps: 'transform,opacity' });
  const sign = card.querySelector('.sign');
  if (sign) tl.from(sign, { rotation: -28, x: -30, opacity: 0, duration: 1.1, ease: 'elastic.out(1,.5)', clearProps: 'transform,opacity' }, 0.15);
  const split = card.querySelector('h2')?._split;
  if (split) tl.from(split.words, { yPercent: 110, opacity: 0, rotation: 6, duration: 0.7, ease: 'back.out(1.7)', stagger: 0.04 }, 0.2);
  const tiles = card.querySelectorAll('.grid2>.tile, .chain span, .lvl>button, .steps3>div, .zcard svg');
  if (tiles.length) tl.from(tiles, { y: 30, scale: 0.85, opacity: 0, duration: 0.6, ease: 'back.out(2)', stagger: 0.05, clearProps: 'transform,opacity' }, 0.35);
  if (AU.sfx) tl.call(() => FX.sfx('paper'), null, 0.05);
}

// ---- SplitText judul ----
if (G && window.SplitText && !reduce) {
  $$('.page h1').forEach(h => { h._split = SplitText.create(h, { type: 'words,chars', mask: 'words' }); });
  $$('.card h2').forEach(h => { h._split = SplitText.create(h, { type: 'words', mask: 'words' }); });
}

// ---- masuk panggung: set pieces naik dari bawah, bendera jatuh, papan berayun ----
function enter(h) {
  if (!G || reduce) return;
  const lys = $$(`.bg[data-bg="${h}"] .ly`), page = $(`.page[data-page="${h}"]`);
  const tl = G.timeline();
  tl.from(lys, { yPercent: 14, opacity: 0, duration: 1.2, ease: 'back.out(1.2)', stagger: 0.1, clearProps: 'opacity' }, 0)
    .from('#vPieces > g', { y: -110, duration: 1, ease: 'elastic.out(1,.45)', stagger: { each: 0.03, from: 'random' } }, 0.25);
  const hs = page.querySelector('.hangsign');
  if (hs) tl.from(hs, { y: -240, rotation: 14, duration: 1.4, ease: 'elastic.out(1,.4)' }, 0.35);
  const ban = page.querySelector('.zban');
  if (ban) tl.from(ban, { y: 70, rotation: -2, opacity: 0, duration: 1, ease: 'back.out(1.4)', clearProps: 'transform,opacity' }, 0.45);
  const sp = page.querySelector('h1')?._split;
  if (sp) tl.from(sp.chars, { yPercent: 120, rotation: 10, duration: 0.8, ease: 'back.out(2)', stagger: 0.022 }, 0.65);
  if (h === 'gerbang' && !FX.doorsOpen) {
    FX.doorsOpen = true;
    tl.to('#gdL', { scaleX: 0.04, transformOrigin: '0% 50%', duration: 1.3, ease: 'power2.inOut' }, 1.0)
      .to('#gdR', { scaleX: 0.04, transformOrigin: '100% 50%', duration: 1.3, ease: 'power2.inOut' }, 1.0)
      .set('.gdoor', { display: 'none' }, 2.35)
      .call(() => FX.sfx('whoosh'), null, 1.0);
  }
  if (h === 'gerbang') {
    tl.from('.gate', { y: 80, scale: 0.86, opacity: 0, duration: 1.1, ease: 'back.out(1.5)', clearProps: 'transform,opacity' }, 0.5)
      .from('.mascot', { x: -160, rotation: -25, opacity: 0, duration: 1.2, ease: 'elastic.out(1,.55)' }, 0.9)
      .from('.cta .btn', { y: 30, scale: 0.7, opacity: 0, duration: 0.7, ease: 'back.out(2.2)', stagger: 0.1, clearProps: 'transform,opacity' }, 1.1);
  }
  const chips = page.querySelectorAll('.chips button');
  if (chips.length) tl.from(chips, { y: 20, scale: 0.6, opacity: 0, duration: 0.5, ease: 'back.out(2.4)', stagger: 0.04, clearProps: 'transform,opacity' }, 1);
}

// ---- transisi tirai panggung (GSAP) ----
if (G) G.set('.ctag', { xPercent: -50, y: -360 });
FX.transition = (h, cur, apply) => {
  if (!G || reduce) return false;
  const c = $('#curtain');
  c.style.setProperty('--cc', cur[0]); $('#ctagT').textContent = cur[1];
  FX.sfx('whoosh');
  const tl = G.timeline({ defaults: { overwrite: 'auto' } });
  tl.set(c, { pointerEvents: 'auto' })
    .fromTo('.cp.l', { x: 0, xPercent: -108 }, { xPercent: 0, duration: 0.62, ease: 'power3.inOut' }, 0)
    .fromTo('.cp.r', { x: 0, xPercent: 108 }, { xPercent: 0, duration: 0.62, ease: 'power3.inOut' }, 0)
    .fromTo('.ctag', { y: -360 }, { y: 0, duration: 1, ease: 'elastic.out(1,.5)' }, 0.3)
    .call(() => { apply(h); FX.top(); setupZone(h); })
    .to({}, { duration: 0.35 })
    .call(() => FX.sfx('whoosh'))
    .to('.cp.l', { xPercent: -108, duration: 0.8, ease: 'power3.inOut' })
    .to('.cp.r', { xPercent: 108, duration: 0.8, ease: 'power3.inOut' }, '<')
    .to('.ctag', { y: -360, duration: 0.55, ease: 'power2.in' }, '<')
    .add(() => enter(h), '<0.15')
    .set(c, { pointerEvents: 'none' });
  return true;
};
FX.routed = h => setupZone(h);

// ---- rig boneka kertas (gaya Spine, dengan GSAP) ----
function rig(root, o = {}) {
  if (!G || reduce || !root) return;
  const body = root.querySelector('.pbody'), head = root.querySelector('.phead'), arm = root.querySelector('.parm'), eyes = root.querySelectorAll('.peye');
  G.set([body, head, arm].filter(Boolean), { transformBox: 'fill-box' });
  if (body) G.to(body, { scaleY: 1.035, y: -2, transformOrigin: '50% 100%', duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  if (head) G.fromTo(head, { rotation: -5 }, { rotation: 6, transformOrigin: '50% 90%', duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  if (eyes.length) G.to(eyes, { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.08, yoyo: true, repeat: 1, repeatDelay: 0.05, ease: 'none', delay: 2, onComplete() { this.delay(2 + Math.random() * 3).restart(true); } });
  if (arm && o.wave) {
    const w = G.timeline({ repeat: -1, repeatDelay: 3.5 });
    w.to(arm, { rotation: -150, transformOrigin: '50% 8%', duration: 0.4, ease: 'back.out(2)' })
     .to(arm, { rotation: -115, duration: 0.22, yoyo: true, repeat: 3, ease: 'sine.inOut' })
     .to(arm, { rotation: 0, duration: 0.6, ease: 'elastic.out(1,.5)' });
  }
}
rig($('.mascot'), { wave: true });
// pemandu zona: boneka kertas yang berengsel pada pin kuningan
(function rigGuide() {
  if (!G || reduce) return;
  const P = [['.g-horn .gb-head', '52 62', -7, 8, 1.7], ['.g-horn .gb-wing', '40 68', -7, 9, 1.3], ['.g-meer .gb-head', '50 65', -9, 8, 1.9], ['.g-meer .gb-arm.l', '40 74', -12, 14, 1.15], ['.g-meer .gb-arm.r', '60 74', -14, 12, 1.25]];
  document.documentElement.classList.add('gs-guide');
  P.forEach(([s, o, a, b, d], i) => { const el = document.querySelector(s); if (el) G.fromTo(el, { rotation: a, svgOrigin: o }, { rotation: b, svgOrigin: o, duration: d, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.17 }); });
})();
FX.act = el => { if (!G || reduce || !el) return; G.fromTo(el, { scaleY: 0.9, scaleX: 1.06 }, { scaleY: 1, scaleX: 1, transformOrigin: '50% 100%', duration: 0.55, ease: 'elastic.out(1.2,.4)' }); };
const LINES = ['Halo! Aku Pak Bima, penjaga kebun ini.', 'Mulailah dari Hutan Tropis di kiri untuk belajar CFL.', 'Gerbang Savana di kanan terbuka setelah kamu menguji mesin PDA.', 'Klik istilah bergaris kuning agar masuk kamus.', 'Coba tebak hasil simulasi sebelum dijalankan!'];
let li = 0;
const bub = $('.bubble');
function say(i) {
  if (!bub) return; bub.textContent = LINES[i % LINES.length];
  if (G && !reduce) G.fromTo(bub, { scale: 0.6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.6, ease: 'back.out(2.2)' });
}
$('.mascot') && $('.mascot').addEventListener('click', () => { say(++li); FX.sfx('pop'); FX.act($('.mascot svg')); });
setInterval(() => { if (document.body.dataset.zone === 'gerbang' && !document.hidden) say(++li); }, 7000);

/* ================= PEMBUKA (loader) ================= */
const L = $('#loader');
const steps = { dom: true, fonts: false, gsap: !!G, three: false, paint: false };
document.fonts && document.fonts.ready.then(() => steps.fonts = true); if (!document.fonts) steps.fonts = true;
addEventListener('fx3d-ready', () => steps.three = true);
setTimeout(() => steps.three = true, 6000);
requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => steps.paint = true, 500)));
let shown = 0, readyDone = false;
function lTick() {
  if (!L || !L.isConnected) return;
  const vals = Object.values(steps), target = vals.filter(Boolean).length / vals.length * 100;
  shown += (target - shown) * 0.08 + (shown < target ? 0.25 : 0);
  shown = Math.min(shown, target);
  const p = Math.round(shown);
  $('#lpct').textContent = p + '%';
  const r = $('#lfr'); if (r) r.setAttribute('y', (176 - p * 1.52).toFixed(1));
  if (p >= 100 && !readyDone) { readyDone = true; L.classList.add('ready'); if (G) G.from('.lbtns .btn', { y: 20, scale: 0.7, opacity: 0, duration: 0.7, ease: 'back.out(2)', stagger: 0.1 }); }
  if (!readyDone) requestAnimationFrame(lTick);
}
requestAnimationFrame(lTick);
function leave(sound) {
  if (sound) { AU.sfx = true; ac(); let m = null; try { m = localStorage.getItem('kebun-musik'); } catch (e) {} setMusic(m !== '0'); FX.sfx('win'); }
  else setMusic(false);
  const h = document.body.dataset.zone || 'gerbang';
  const fin = () => { L.remove(); setupZone(h); enter(h); };
  if (!G || reduce) { L.style.transition = 'opacity .5s'; L.style.opacity = 0; setTimeout(fin, 500); return; }
  G.timeline({ onComplete: fin })
    .to('.lcore', { scale: 1.15, opacity: 0, duration: 0.5, ease: 'power2.in' })
    .to('.lp.l', { xPercent: -105, duration: 0.9, ease: 'power3.inOut' }, 0.3)
    .to('.lp.r', { xPercent: 105, duration: 0.9, ease: 'power3.inOut' }, 0.3)
    .add(() => { setupZone(h); enter(h); L.style.pointerEvents = 'none'; }, 0.55)
    .eventCallback('onComplete', () => L.remove());
}
$('#lGo') && ($('#lGo').onclick = () => leave(true));
$('#lMute') && ($('#lMute').onclick = () => leave(false));
FX.init = () => { setHH(); };
})();
