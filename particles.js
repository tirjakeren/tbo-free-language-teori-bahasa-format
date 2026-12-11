// Lapisan partikel WebGL: kunang-kunang (hutan), debu emas (savana), kilau (gerbang) + potongan kertas yang berputar jatuh.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const cv = document.getElementById('fx3d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const done = () => window.dispatchEvent(new Event('fx3d-ready'));

if (!cv || reduce) { done(); } else {
  try { start(); } catch (e) { cv.remove(); done(); }
}

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  cam.position.z = 10;
  scene.add(new THREE.AmbientLight(0xffffff, 1.6));
  const sun = new THREE.DirectionalLight(0xfff2d6, 2.2);
  sun.position.set(2, 4, 6);
  scene.add(sun);

  // ---- titik bercahaya: satu shader untuk tiga suasana ----
  const ZONES = {
    gerbang: { color: new THREE.Color('#fff4c7'), size: 26, drift: [0.05, 0.12], tw: 2.2, count: 70 },
    hutan:   { color: new THREE.Color('#d9ff7a'), size: 34, drift: [0.0, 0.05], tw: 3.0, count: 120 },
    savana:  { color: new THREE.Color('#ffd27a'), size: 20, drift: [0.18, 0.06], tw: 1.2, count: 120 }
  };
  const systems = {};
  for (const [z, c] of Object.entries(ZONES)) {
    const n = c.count, pos = new Float32Array(n * 3), ph = new Float32Array(n), sp = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 11;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      ph[i] = Math.random() * 6.28; sp[i] = 0.5 + Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    g.setAttribute('aSpeed', new THREE.BufferAttribute(sp, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uColor: { value: c.color }, uSize: { value: c.size * renderer.getPixelRatio() }, uOpacity: { value: 0 }, uTw: { value: c.tw }, uDrift: { value: new THREE.Vector2(...c.drift) } },
      vertexShader: `
        attribute float aPhase; attribute float aSpeed;
        uniform float uTime; uniform float uSize; uniform float uTw; uniform vec2 uDrift;
        varying float vA;
        void main(){
          vec3 p = position;
          float t = uTime * aSpeed;
          p.x += sin(t*0.6 + aPhase)*0.6 + uDrift.x*uTime;
          p.y += cos(t*0.5 + aPhase*1.3)*0.5 + uDrift.y*uTime;
          p.x = mod(p.x + 9.0, 18.0) - 9.0;
          p.y = mod(p.y + 5.5, 11.0) - 5.5;
          vec4 mv = modelViewMatrix * vec4(p,1.0);
          vA = 0.45 + 0.55*sin(uTime*uTw*aSpeed + aPhase);
          gl_PointSize = uSize * (0.55 + 0.45*vA) / -mv.z * 4.0;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uColor; uniform float uOpacity; varying float vA;
        void main(){
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d);
          a = a*a*(0.35 + 0.65*vA);
          gl_FragColor = vec4(uColor, a*uOpacity);
        }`
    });
    const pts = new THREE.Points(g, m);
    scene.add(pts);
    systems[z] = m;
  }

  // ---- potongan kertas / daun yang berputar jatuh ----
  const PAL = {
    gerbang: ['#e06b4c', '#3f8a52', '#e39314', '#2a8fbd', '#f2a1c4'],
    hutan: ['#3f8a52', '#2f6e3b', '#6fb06a', '#e39314', '#9ccc65'],
    savana: ['#c8651b', '#e39314', '#a9573a', '#f0c060', '#7d8a3e']
  };
  const N = 46;
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, -0.16); leafShape.quadraticCurveTo(0.12, 0, 0, 0.16); leafShape.quadraticCurveTo(-0.12, 0, 0, -0.16);
  const geo = new THREE.ShapeGeometry(leafShape, 6);
  const mat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.95, metalness: 0, transparent: true, opacity: 0 });
  const bits = new THREE.InstancedMesh(geo, mat, N);
  scene.add(bits);
  const B = [...Array(N)].map(() => ({
    x: (Math.random() - 0.5) * 18, y: Math.random() * 12 - 6, z: (Math.random() - 0.5) * 5,
    vy: 0.25 + Math.random() * 0.45, sway: Math.random() * 6.28, rx: Math.random() * 6, ry: Math.random() * 6,
    sr: 0.6 + Math.random() * 1.6, s: 0.7 + Math.random() * 0.9
  }));
  const dummy = new THREE.Object3D(), col = new THREE.Color();
  function paint(z) { B.forEach((b, i) => { col.set(PAL[z][i % PAL[z].length]); bits.setColorAt(i, col); }); bits.instanceColor.needsUpdate = true; }
  paint('gerbang');

  // ---- tekstur kanvas kecil untuk satwa & cahaya ----
  function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  const paperEdge = (g, path) => { g.save(); g.lineJoin = 'round'; g.strokeStyle = '#fffaf0'; g.lineWidth = 7; path(); g.stroke(); g.restore(); path(); g.fill(); };
  // kupu-kupu kertas (hutan)
  const BCOL = [['#ff9f43', '#e8590c'], ['#4dabf7', '#1c7ed6'], ['#ffd43b', '#f08c00'], ['#f783ac', '#d6336c']];
  const flies = BCOL.concat(BCOL.slice(0, 2)).map((c, i) => {
    const t = tex(128, 128, (g, w, h) => {
      g.translate(64, 64);
      for (const sx of [-1, 1]) {
        g.save(); g.scale(sx, 1);
        g.fillStyle = c[0]; paperEdge(g, () => { g.beginPath(); g.ellipse(-26, -16, 26, 30, -0.5, 0, 7); });
        g.fillStyle = c[1]; paperEdge(g, () => { g.beginPath(); g.ellipse(-18, 22, 16, 20, 0.5, 0, 7); });
        g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(-30, -22, 6, 0, 7); g.fill();
        g.restore();
      }
      g.fillStyle = '#2b2b2b'; g.fillRect(-3, -30, 6, 60);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0 }));
    m.userData = { x: (Math.random() - 0.5) * 16, y: (Math.random() - 0.5) * 8, z: 1 + Math.random() * 2.5, ph: Math.random() * 6.28, sp: 0.25 + Math.random() * 0.3, dir: i % 2 ? 1 : -1 };
    scene.add(m); return m;
  });
  // berkas cahaya menembus kanopi (hutan)
  const beamT = tex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,250,215,.9)'); gr.addColorStop(1, 'rgba(255,250,215,0)'); g.fillStyle = gr; const hg = g.createLinearGradient(0, 0, w, 0); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; hg.addColorStop(0, 'rgba(0,0,0,0)'); hg.addColorStop(.5, 'rgba(0,0,0,1)'); hg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hg; g.fillRect(0, 0, w, h); });
  const beams = [-5.5, -2, 1.8, 5].map((x, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4 + i * 0.3, 15), new THREE.MeshBasicMaterial({ map: beamT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); m.position.set(x, 3, -2); m.rotation.z = -0.32; m.userData.ph = i * 1.7; scene.add(m); return m; });
  // benih ilalang / dandelion tertiup angin (savana)
  const seedT = tex(64, 64, (g) => { g.translate(32, 32); g.strokeStyle = 'rgba(255,250,235,.95)'; g.lineWidth = 2; for (let a = 0; a < 12; a++) { const r = a / 12 * 6.28; g.beginPath(); g.moveTo(0, -6); g.lineTo(Math.cos(r) * 18, -6 + Math.sin(r) * 18); g.stroke(); } g.strokeStyle = '#c9a06a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, -6); g.lineTo(0, 22); g.stroke(); g.fillStyle = '#8a5a2e'; g.beginPath(); g.ellipse(0, 24, 2.6, 4, 0, 0, 7); g.fill(); });
  const NS = 46, sPos = new Float32Array(NS * 3), sMeta = [];
  for (let i = 0; i < NS; i++) { sPos[i * 3] = (Math.random() - 0.5) * 18; sPos[i * 3 + 1] = (Math.random() - 0.5) * 10; sPos[i * 3 + 2] = (Math.random() - 0.5) * 4; sMeta.push({ v: 0.5 + Math.random() * 0.9, ph: Math.random() * 6.28 }); }
  const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const sMat = new THREE.PointsMaterial({ map: seedT, size: 0.42, transparent: true, depthWrite: false, opacity: 0 });
  const seeds = new THREE.Points(sGeo, sMat); scene.add(seeds);
  // siluet burung savana di kejauhan
  const birdT = tex(64, 32, (g) => { g.strokeStyle = '#4a2316'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(4, 12); g.quadraticCurveTo(18, 2, 32, 16); g.quadraticCurveTo(46, 2, 60, 12); g.stroke(); });
  const birds = [0, 1, 2, 3, 4].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: birdT, transparent: true, depthWrite: false, opacity: 0 })); m.userData = { x: -12 - i * 2.4, y: 3.2 + (i % 3) * 0.6, sp: 0.5 + i * 0.07, ph: i }; m.position.z = -5; scene.add(m); return m; });
  const fadeTo = (m, v) => { m.opacity += (v - m.opacity) * 0.03; };
  // ---- hujan perayaan: daun & kelopak bunga kertas ----
  const petal = new THREE.Shape();
  petal.moveTo(0, -0.15); petal.bezierCurveTo(0.14, -0.08, 0.12, 0.12, 0, 0.16); petal.bezierCurveTo(-0.12, 0.12, -0.14, -0.08, 0, -0.15);
  const CN = 90, cMatL = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9, transparent: true, opacity: 0 }), cMatP = cMatL.clone();
  const cLeaf = new THREE.InstancedMesh(geo, cMatL, CN), cPet = new THREE.InstancedMesh(new THREE.ShapeGeometry(petal, 6), cMatP, CN);
  cLeaf.frustumCulled = cPet.frustumCulled = false; scene.add(cLeaf, cPet);
  const LC = ['#4f9a4a', '#7fbf5a', '#a9d46b', '#e0a23a', '#d9663b', '#3d8550'], PC = ['#f7b6c9', '#fff3f6', '#f49ac1', '#ffd36b', '#ffffff', '#f08c9e'];
  const CP = [...Array(CN * 2)].map((_, i) => ({ m: i < CN ? cLeaf : cPet, i: i % CN, x: 0, y: -20, z: 0, vy: 0, sw: Math.random() * 6.28, rx: Math.random() * 6, ry: Math.random() * 6, sr: 1 + Math.random() * 2.2, s: 1 + Math.random() * 1.2 }));
  CP.forEach(c => { col.set((c.m === cLeaf ? LC : PC)[c.i % 6]); c.m.setColorAt(c.i, col); });
  cLeaf.instanceColor.needsUpdate = cPet.instanceColor.needsUpdate = true;
  let celOn = false;
  const halfW = () => Math.tan(25 * Math.PI / 180) * 10 * cam.aspect;
  const spawn = (c, top) => { const w = halfW(); c.x = (Math.random() - 0.5) * 2 * w; c.y = top ? 5.2 + Math.random() * 1.5 : 5.2 + Math.random() * 9; c.z = Math.random() * 3; c.vy = 1.1 + Math.random() * 1.3; };
  window.addEventListener('kebun-rayakan', e => { celOn = !!(e.detail && e.detail.on); if (celOn) { CP.forEach(c => spawn(c, false)); cMatL.opacity = cMatP.opacity = 1; if (!run) { run = true; loop(); } } });
  function celStep(dt) {
    const tgt = celOn ? 1 : 0; cMatL.opacity += (tgt - cMatL.opacity) * 0.06; cMatP.opacity = cMatL.opacity;
    if (cMatL.opacity < 0.01 && !celOn) { cLeaf.visible = cPet.visible = false; return; }
    cLeaf.visible = cPet.visible = true;
    for (const c of CP) {
      c.y -= c.vy * dt; c.sw += dt * 1.6; c.rx += dt * c.sr; c.ry += dt * c.sr * 0.8;
      if (c.y < -6 && celOn) spawn(c, true);
      dummy.position.set(c.x + Math.sin(c.sw) * 0.6, c.y, c.z); dummy.rotation.set(c.rx, c.ry, Math.sin(c.sw) * 0.8); dummy.scale.setScalar(cam.aspect < 1 ? (c.i % 3 ? 0 : c.s * 0.5) : (c.i % 2 ? c.s : c.s * 0.8));
      dummy.updateMatrix(); c.m.setMatrixAt(c.i, dummy.matrix);
    }
    cLeaf.instanceMatrix.needsUpdate = cPet.instanceMatrix.needsUpdate = true;
  }

  // ---- ukuran, tetikus, zona ----
  function size() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  size(); addEventListener('resize', size);
  let mx = 0, my = 0, cx = 0, cy = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  let zone = document.body.dataset.zone || 'gerbang';
  new MutationObserver(() => { const z = document.body.dataset.zone; if (z !== zone) { zone = z; paint(z); } }).observe(document.body, { attributes: true, attributeFilter: ['data-zone'] });

  const clock = new THREE.Clock();
  let run = true;
  document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) { clock.getDelta(); loop(); } });
  function loop() {
    if (!run) return;
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    cx += (mx - cx) * 0.04; cy += (my - cy) * 0.04;
    cam.position.x = cx * 0.7; cam.position.y = -cy * 0.4; cam.lookAt(0, 0, 0);
    const sc = (scrollY || 0) * 0.0025;
    for (const [z, m] of Object.entries(systems)) {
      m.uniforms.uTime.value = t;
      const target = z === zone ? 1 : 0;
      m.uniforms.uOpacity.value += (target - m.uniforms.uOpacity.value) * 0.04;
    }
    mat.opacity += ((zone === 'savana' ? 0.55 : 0.85) - mat.opacity) * 0.03;
    for (let i = 0; i < N; i++) {
      const b = B[i];
      b.y -= b.vy * dt; b.sway += dt * 0.9; b.rx += dt * b.sr; b.ry += dt * b.sr * 0.7;
      if (b.y < -6.5) { b.y = 6.5; b.x = (Math.random() - 0.5) * 18; }
      dummy.position.set(b.x + Math.sin(b.sway) * 0.8, ((b.y + sc) % 13 + 13) % 13 - 6.5, b.z);
      dummy.rotation.set(b.rx, b.ry, Math.sin(b.sway) * 0.6);
      dummy.scale.setScalar(b.s);
      dummy.updateMatrix(); bits.setMatrixAt(i, dummy.matrix);
    }
    bits.instanceMatrix.needsUpdate = true;
    // satwa & cahaya per zona
    const hut = zone === 'hutan', sav = zone === 'savana';
    flies.forEach(m => { const u = m.userData; u.x += u.dir * u.sp * dt; if (u.x > 10) u.x = -10; if (u.x < -10) u.x = 10;
      m.position.set(u.x, u.y + Math.sin(t * 0.9 + u.ph) * 0.8, u.z); m.scale.set(0.25 + 0.75 * Math.abs(Math.sin(t * 9 + u.ph)), 1, 1); m.rotation.z = Math.sin(t + u.ph) * 0.2 * u.dir;
      fadeTo(m.material, hut ? 0.95 : zone === 'gerbang' ? 0.6 : 0); });
    beams.forEach(m => fadeTo(m.material, hut ? 0.16 + 0.08 * Math.sin(t * 0.6 + m.userData.ph) : 0));
    const sp = seeds.geometry.attributes.position;
    for (let i = 0; i < NS; i++) { let x = sp.getX(i) + sMeta[i].v * dt * 1.1, y = sp.getY(i) + Math.sin(t * 1.3 + sMeta[i].ph) * dt * 0.5 + dt * 0.08; if (x > 9) x = -9; if (y > 5.5) y = -5.5; sp.setX(i, x); sp.setY(i, y); }
    sp.needsUpdate = true; fadeTo(sMat, sav ? 0.9 : 0);
    birds.forEach(m => { const u = m.userData; u.x += u.sp * dt; if (u.x > 14) u.x = -14; m.position.x = u.x; m.position.y = u.y + Math.sin(t * 0.7 + u.ph) * 0.2; m.scale.y = 0.45 + 0.55 * Math.abs(Math.sin(t * 5 + u.ph)); fadeTo(m.material, sav ? 0.75 : 0); });
    celStep(dt);
    renderer.render(scene, cam);
  }
  loop();
  done();
}
