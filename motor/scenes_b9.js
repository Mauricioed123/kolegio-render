// B09 · El truco del pequeño Gauss — "chalk & wood" style: warm 18th-century classroom, slate and chalkboard in hand lettering, wooden number tiles
import common, { fontFace } from './m_common.js';
export default async function (A) {
  const { THREE, scene, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, M, MB, rbox, text3d, sprite } = A;
  const { GT, pop, textTex, cross, check, humanoid } = common(A);
  const WOOD = '#b07a48', DARKW = '#6b4426', BOARD = '#24453a', CHALK = '#f4f1e6', GOLD = '#f2c14e', RED = '#e8584a', INK = '#2b1d14';
  const WARM = () => 'radial-gradient(ellipse at 40% 30%, #fff1d6 0%, #e9cfa2 60%, #c79c66 100%)';
  const lights = (g, amb = .6) => { g.add(new THREE.AmbientLight('#ffe8c8', amb)); const k = new THREE.DirectionalLight('#fff0d0', 1.6); k.position.set(-6, 7, 6); g.add(k); const r = new THREE.DirectionalLight('#b8d0ff', .4); r.position.set(6, 3, -4); g.add(r); };
  const W = (c = WOOD) => M(c, { roughness: .75 });
  const scenes = [];
  function board(w = 8, h = 3.6, cw = 1600, ch = 720) { const g = new THREE.Group(); const fr = rbox(w + .4, h + .4, .2, .06, W(DARKW)); g.add(fr); const c = document.createElement('canvas'); c.width = cw; c.height = ch; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), MB('#ffffff', { map: t })); face.position.z = .19; g.add(face);
    g.userData.draw = (lines, opt = {}) => { const x = c.getContext('2d'); x.fillStyle = opt.bg || BOARD; x.fillRect(0, 0, cw, ch); x.globalAlpha = .06; for (let i = 0; i < 40; i++) { x.fillStyle = '#fff'; x.fillRect((i * 97) % cw, (i * 53) % ch, 180, 3); } x.globalAlpha = 1; x.textAlign = opt.align || 'center'; lines.forEach(l => { x.fillStyle = l.c || CHALK; x.font = `${l.w || 400} ${l.s || 90}px "Patrick Hand"`; x.globalAlpha = l.a ?? 1; x.fillText(l.t, l.x ?? cw / 2, l.y); }); x.globalAlpha = 1; t.needsUpdate = true; }; return g; }
  const numCache = {}; const numTex = n => numCache[n] || (numCache[n] = textTex(256, 256, (x, w, h) => { x.fillStyle = '#e8c48a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a8763e'; x.lineWidth = 10; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = INK; x.font = `400 ${String(n).length > 2 ? 110 : 140}px "Patrick Hand"`; x.textAlign = 'center'; x.fillText(String(n), w / 2, h / 2 + 48); }));
  function tile(n, s = 1) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(.9 * s, .9 * s, .3 * s), [W('#c9965a'), W('#c9965a'), W('#c9965a'), W('#c9965a'), new THREE.MeshStandardMaterial({ map: numTex(n), roughness: .7 }), W('#c9965a')]); g.add(b); return g; }
  function slate(lines, s = 1) { const g = new THREE.Group(); const fr = rbox(1.6 * s, 1.2 * s, .08, .04, W(DARKW)); g.add(fr); const tx = textTex(400, 300, (x, w, h) => { x.fillStyle = '#3a4a4a'; x.fillRect(0, 0, w, h); x.fillStyle = CHALK; x.textAlign = 'center'; lines.forEach(([t, y, sz]) => { x.font = `400 ${sz || 70}px "Patrick Hand"`; x.fillText(t, w / 2, y); }); }); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.42 * s, 1.04 * s), MB('#ffffff', { map: tx })); f.position.z = .09; g.add(f); return g; }
  function desk() { const g = new THREE.Group(); const top = rbox(1.8, .12, .9, .03, W()); top.position.y = .8; top.rotation.x = -.12; g.add(top); [-.75, .75].forEach(x => [-.35, .35].forEach(z => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .8, 6), W(DARKW)); l.position.set(x, .4, z); g.add(l); })); const bench = rbox(1.8, .1, .4, .03, W(DARKW)); bench.position.set(0, .45, .75); g.add(bench); return g; }
  function room(g) { const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), W('#8a5a34')); fl.rotation.x = -Math.PI / 2; g.add(fl); for (let i = 0; i < 20; i++) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(40, .03), MB('#6b4426')); ln.rotation.x = -Math.PI / 2; ln.position.set(0, .005, -15 + i * 1.5); g.add(ln); } const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), M('#e8d6b0', { roughness: .95 })); wall.position.set(0, 7, -5); g.add(wall); const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), MB('#fff6dc')); win.position.set(-6.5, 4, -4.95); g.add(win); const wg = sprite(GT, '#fff1c8', 7, .4); wg.position.set(-6.5, 4, -4.6); g.add(wg); [[0, 0, 2.7, .14], [0, 1.5, 2.7, .14], [0, -1.5, 2.7, .14], [-1.25, 0, .14, 3.1], [1.25, 0, .14, 3.1], [0, 0, .1, 3.0]].forEach(([x, y, w, h]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .08), W(DARKW)); b.position.set(-6.5 + x, 4 + y, -4.9); g.add(b); }); }
  function kid(col, hair) { const h = humanoid({ col: '#f1c9a5', shirt: col, hair, h: .75 }); return h; }

  // ---------- 0 · an 18th-century classroom; the long task ----------
  { const g = new THREE.Group(); lights(g); room(g); const bd = board(7, 3); bd.position.set(1.2, 3.6, -4.8); g.add(bd);
    const kids = []; const cols = ['#5a7ab8', '#b85a5a', '#6a9a5a', '#c8a04a', '#8a6ab8', '#5aa8a8']; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const d = desk(); d.position.set(-3 + c * 3, 0, -1 + r * 2.4); g.add(d); for (let k = 0; k < 2; k++) { const kd = kid(cols[(r * 3 + c + k) % 6], ['#3a2a1a', '#c89a4a', '#1a1a1a'][(c + k) % 3]); kd.position.set(-3.4 + c * 3 + k * .8, 0, -.25 + r * 2.4); kd.userData.pose(.9); g.add(kd); kids.push(kd); } }
    const teach = humanoid({ col: '#e9c3a0', shirt: '#3a3048', hair: '#e8e8e8', h: 1.1 }); teach.position.set(4.6, 0, -3.4); teach.rotation.y = -.4; g.add(teach);
    scenes.push({ group: g, bg: WARM,
      labels: [{ html: 'Alemania · hace más de 200 años', screen: [1500, 240], t: .6, t1: 6.0, size: 38 }, { html: '¡Silencio!', p: V(4.6, 3.0, -3.4), t: 6.3, t1: 8.6, size: 40, cls: 'big' }],
      cam: (t, u) => [V(lerp(-2, 1, u), lerp(4.2, 3.8, u), lerp(9.5, 8.5, u)), V(.6, 2.2, -2), 42],
      update(t) { kids.forEach((k, i) => { k.rotation.y = t < 6.3 ? Math.sin(t * 3 + i) * .5 : 0; k.position.y = t < 6.3 ? Math.abs(Math.sin(t * 6 + i)) * .06 : 0; }); teach.userData.pose(1, t > 6.3 && t < 8 ? Math.sin(t * 8) * .5 : 0);
        const a = sstep(8.8, 9.6, t), b = sstep(12.1, 13.2, t); bd.userData.draw([{ t: 'Sumar del 1 al 100', y: 220, s: 110, a }, { t: '1 + 2 + 3 + 4 + … + 100', y: 470, s: 120, a: b }]); } });
  }

  // ---------- 1 · scribbling slates, a long morning ----------
  { const g = new THREE.Group(); lights(g); room(g); const sl = []; for (let i = 0; i < 6; i++) { const s = board(1.6, 1.2, 400, 300); s.position.set(-4.5 + (i % 3) * 3, 1.4 + Math.floor(i / 3) * 1.8, -1 - Math.floor(i / 3) * .6); s.rotation.x = -.15; g.add(s); sl.push(s); }
    const clock = new THREE.Group(); const cf = new THREE.Mesh(new THREE.CircleGeometry(.9, 40), MB('#fbf3df')); clock.add(cf); const rim = new THREE.Mesh(new THREE.TorusGeometry(.9, .08, 8, 40), W(DARKW)); clock.add(rim); const hh = new THREE.Mesh(new THREE.BoxGeometry(.06, .5, .02), MB(INK)); hh.geometry.translate(0, .25, 0); hh.position.z = .02; clock.add(hh); const mh = new THREE.Mesh(new THREE.BoxGeometry(.04, .75, .02), MB(INK)); mh.geometry.translate(0, .37, 0); mh.position.z = .03; clock.add(mh); clock.position.set(5.6, 4.6, -4.9); g.add(clock);
    scenes.push({ group: g, bg: WARM, labels: [{ html: 'Casi toda la mañana', p: V(5.6, 3.3, -4.9), t: 6.8, size: 34 }],
      cam: (t, u) => [V(lerp(-1, 1, u), 3.0, lerp(7.5, 7, u)), V(.4, 2.2, -2), 42],
      update(t) { sl.forEach((s, i) => { const n = Math.floor(clamp((t - .4 - i * .2) * 2.2, 0, 14)); let txt = ''; let sum = 0; for (let k = 1; k <= n; k++) { sum += k; } const terms = Array.from({ length: Math.min(n, 6) }, (_, k) => k + 1).join('+'); s.userData.draw([{ t: n ? terms + (n > 6 ? '+…' : '') : '', y: 110, s: 52 }, { t: n ? '= ' + sum : '', y: 210, s: 70 }]); }); mh.rotation.z = -t * 2.4; hh.rotation.z = -t * .2; } });
  }

  // ---------- 2 · one slate: 5050 ----------
  { const g = new THREE.Group(); lights(g); room(g); const td = rbox(3.4, .2, 1.8, .04, W(DARKW)); td.position.set(0, 1.4, 0); g.add(td); const legs = [[-1.5, -.7], [1.5, -.7], [-1.5, .7], [1.5, .7]].map(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1.4, 6), W(DARKW)); l.position.set(x, .7, z); g.add(l); return l; });
    const sl = board(1.8, 1.3, 400, 290); g.add(sl); const ck = check('#5ab85a', .6); ck.position.set(1.4, 2.6, .6); g.add(ck); const kd = kid('#5a7ab8', '#c89a4a'); kd.position.set(-1.0, 0, 1.6); kd.rotation.y = Math.PI; g.add(kd);
    scenes.push({ group: g, bg: WARM, labels: [{ html: 'Un niño de unos 9 años', p: V(-1.0, 1.9, 1.6), t: 4.5, t1: 7.4, size: 32 }, { html: 'Un solo número', p: V(0, 3.2, 0), t: 7.5, t1: 12.0, size: 34 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 7.0) / 2.0, 0, 1)); return [V(lerp(2, 0, k), lerp(4, 3.2, k), lerp(6, 3.6, k)), V(0, lerp(1.6, 1.8, k), 0), 40]; },
      update(t) { const put = sstep(4.5, 6.5, t); sl.position.set(lerp(-1.0, 0, put), lerp(2.2, 1.55, put), lerp(1.4, 0, put)); sl.rotation.set(lerp(-.4, -Math.PI / 2 + .25, put), 0, 0); kd.userData.pose(1, t < 6.5 ? t * 5 : 0); kd.position.z = lerp(3.0, 1.6, sstep(2.1, 4.5, t));
        sl.userData.draw([{ t: '5050', y: 200, s: 150, a: sstep(7.5, 8.3, t) }]); pop(ck, 12.7, t, .6); } });
  }

  // ---------- 3 · Carl Friedrich Gauss: he looked for a pattern ----------
  { const g = new THREE.Group(); lights(g); room(g); const bd = board(8, 3.6); bd.position.set(0, 3.2, -4.8); g.add(bd); const mag = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(.9, .1, 10, 40), W(DARKW)); mag.add(ring); const lens = new THREE.Mesh(new THREE.CircleGeometry(.85, 40), MB('#fff6dc', { transparent: true, opacity: .25 })); mag.add(lens); const hd = rbox(.25, 1.3, .15, .06, W(WOOD)); hd.position.set(.7, -1.2, 0); hd.rotation.z = .6; mag.add(hd); g.add(mag);
    scenes.push({ group: g, bg: WARM, labels: [{ html: 'Carl Friedrich Gauss', screen: [960, 220], t: 2.0, t1: 7.0, size: 46, cls: 'big' }, { html: 'Buscó un patrón', screen: [960, 220], t: 9.6, size: 46, cls: 'big' }],
      cam: (t, u) => [V(lerp(-.5, .5, u), 3.0, lerp(7.5, 7, u)), V(0, 3.0, -4), 42],
      update(t) { bd.userData.draw([{ t: '¿Cómo lo hizo?', y: 150, s: 100 }, { t: '1   2   3   …   98   99   100', y: 430, s: 110, a: sstep(4.7, 5.6, t) }, { t: 'no sumó más rápido…', y: 620, s: 70, c: GOLD, a: sstep(4.7, 5.6, t) * (1 - sstep(7.0, 7.4, t)) }]); const k = sstep(7.1, 7.8, t); mag.visible = k > 0; mag.position.set(lerp(-5, 3, sstep(7.4, 10.5, t)), 3.0 + Math.sin(t * 2) * .2, -4.3); } });
  }

  // ---------- 4 · pairs: 1+100, 2+99, 3+98 → 101 ----------
  { const g = new THREE.Group(); lights(g); room(g); const nums = [1, 2, 3, 4, 5, 96, 97, 98, 99, 100]; const ts = nums.map((n, i) => { const t = tile(n, 1); t.position.set(-5.4 + i * 1.2 + (i > 4 ? .6 : 0), 2.0, -2); g.add(t); return t; }); const dots = text3d('…', .6, .1, W(INK)); dots.position.set(.2, 1.9, -2); g.add(dots);
    const arcs = [[0, 9], [1, 8], [2, 7]].map(([a, b], k) => { const pa = ts[a].position, pb = ts[b].position; const c = new THREE.CatmullRomCurve3([pa.clone().add(V(0, .5, 0)), V((pa.x + pb.x) / 2, 3.4 + k * .8, -2), pb.clone().add(V(0, .5, 0))]); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 60, .05, 8), MB([GOLD, RED, '#5ab8d8'][k])); g.add(m); return m; });
    scenes.push({ group: g, bg: WARM, step: ['EL TRUCO', 'Juntar en parejas'],
      labels: [{ html: '1 + 100 = 101', p: V(0, 3.9, -2), t: 4.2, size: 40, cls: 'big' }, { html: '2 + 99 = 101', p: V(0, 4.7, -2), t: 10.3, size: 36 }, { html: '3 + 98 = 101', p: V(0, 5.5, -2), t: 11.9, size: 36 }],
      cam: (t, u) => [V(lerp(-.6, .6, u), 3.6, lerp(10.5, 10, u)), V(0, 3.0, -2), 40],
      update(t) { ts.forEach((tl, i) => pop(tl, .3 + i * .1, t)); [[0, 9, 1.5], [1, 8, 6.5], [2, 7, 11.9]].forEach(([a, b, t0], k) => { const on = t > t0 && t < t0 + 3; [ts[a], ts[b]].forEach(x => x.position.y = 2.0 + (on ? .3 : 0)); const kk = sstep(t0 + .3, t0 + 1.2, t); arcs[k].visible = kk > 0; arcs[k].geometry.setDrawRange(0, Math.floor(kk * arcs[k].geometry.index.count / 3) * 3); }); } });
  }

  // ---------- 5 · fifty pairs × 101 = 5050 ----------
  { const g = new THREE.Group(); lights(g); room(g); const bd = board(8, 3.0); bd.position.set(0, 5.0, -4.8); g.add(bd); const pairs = []; const pm = W('#e8c48a'); for (let i = 0; i < 50; i++) { const p = rbox(.6, .45, .2, .04, pm); p.position.set(-4.5 + (i % 10) * 1.0, .45 + Math.floor(i / 10) * .55, -1.5); g.add(p); pairs.push(p); } const cnt = textTex(256, 128, (x, w, h) => { x.fillStyle = INK; x.font = '400 90px "Patrick Hand"'; x.textAlign = 'center'; x.fillText('101', w / 2, 95); }); pairs.forEach(p => { const f = new THREE.Mesh(new THREE.PlaneGeometry(.46, .23), MB('#ffffff', { map: cnt, transparent: true })); f.position.z = .2; p.add(f); });
    scenes.push({ group: g, bg: WARM, labels: [{ html: '50 parejas', screen: [960, 220], t: 6.8, t1: 9.0, size: 46, cls: 'big' }, { html: '¡Listo!', screen: [960, 220], t: 16.8, size: 50, cls: 'big' }],
      cam: (t, u) => [V(lerp(-.4, .4, u), 3.4, lerp(10.5, 10, u)), V(0, 3.0, -3), 42],
      update(t) { pairs.forEach((p, i) => pop(p, 2.2 + i * .07, t)); bd.userData.draw([{ t: 'Todas suman 101', y: 140, s: 90, a: sstep(.3, 1, t) }, { t: '50 × 101 = 5050', y: 420, s: 150, c: GOLD, a: sstep(11.9, 12.8, t) }, { t: 'sin sumar uno por uno', y: 620, s: 70, a: sstep(17.5, 18.2, t) }]); } });
  }

  // ---------- 6 · the twist: it works for any run of numbers ----------
  { const g = new THREE.Group(); lights(g); room(g); const bd = board(9, 4.2); bd.position.set(0, 3.4, -4.8); g.add(bd);
    scenes.push({ group: g, bg: WARM, step: ['EL GIRO', 'Funciona siempre'],
      cam: (t, u) => [V(lerp(-.4, .4, u), 3.2, lerp(8.5, 8, u)), V(0, 3.2, -4), 42],
      update(t) { bd.userData.draw([{ t: '¿Solo sirve con 100?', y: 90, s: 70, a: sstep(.4, 1.1, t) * (1 - sstep(4.8, 5.3, t)) }, { t: 'Del 1 al 10:', y: 170, s: 90, a: sstep(5.4, 6.0, t) }, { t: '5 × 11 = 55', y: 290, s: 110, c: GOLD, a: sstep(6.6, 7.4, t) }, { t: 'Del 1 al 1000:', y: 470, s: 90, a: sstep(9.5, 10.1, t) }, { t: '500 × 1001 = 500.500', y: 600, s: 110, c: GOLD, a: sstep(10.5, 11.4, t) }], { }); } });
  }

  // ---------- 7 · "prince of mathematics": stop and look ----------
  { const g = new THREE.Group(); lights(g); room(g); const crown = new THREE.Group(); const gm = M(GOLD, { metalness: .3, roughness: .35, emissive: '#5a3a00', emissiveIntensity: .3 }); const band = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .5, 32, 1, true), gm); crown.add(band); for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.ConeGeometry(.18, .5, 8), gm); const a = i / 6 * 6.28; p.position.set(Math.cos(a) * .9, .45, Math.sin(a) * .9); crown.add(p); const j = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), MB(RED)); j.position.set(Math.cos(a) * .92, 0, Math.sin(a) * .92); crown.add(j); } crown.position.set(-2.2, 2.6, 0); g.add(crown);
    const sl = slate([['5050', 190, 120]], 1.4); sl.position.set(2.2, 2.3, 0); g.add(sl); const eye = new THREE.Group(); const ew = new THREE.Mesh(new THREE.SphereGeometry(.6, 24, 16), MB('#ffffff')); ew.scale.set(1.5, .9, .5); eye.add(ew); const ei = new THREE.Mesh(new THREE.SphereGeometry(.32, 20, 14), MB('#5a8ab8')); ei.position.z = .25; eye.add(ei); const ep = new THREE.Mesh(new THREE.SphereGeometry(.16, 14, 10), MB(INK)); ep.position.z = .4; eye.add(ep); eye.position.set(0, 4.4, 0); g.add(eye);
    scenes.push({ group: g, bg: WARM, labels: [{ html: '"El príncipe de las matemáticas"', p: V(-2.2, 1.2, 0), t: 4.9, size: 32 }, { html: 'Detenerse a mirar', screen: [960, 220], t: 12.9, size: 46, cls: 'big' }],
      cam: (t, u) => [V(lerp(-.5, .5, u), 3.0, lerp(8.5, 8, u)), V(0, 2.8, 0), 42],
      update(t) { pop(crown, 1.0, t); crown.rotation.y = t * .5; pop(sl, 7.8, t); pop(eye, 11.3, t); eye.scale.y = 1 - (Math.sin(t * 2) > .97 ? .9 : 0); } });
  }

  // ---------- 8 · question ----------
  { const g = new THREE.Group(); lights(g); room(g); const pile = []; for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(2.2, .05, 1.6), M('#fbf6ea', { roughness: .9 })); p.position.set(-2 + (rnd() - .5) * .2, .5 + i * .06, (rnd() - .5) * .2); p.rotation.y = (rnd() - .5) * .3; g.add(p); pile.push(p); } const q = text3d('?', 2.0, .4, M(GOLD, { roughness: .4 })); q.position.set(1.2, 1.2, 0); g.add(q);
    scenes.push({ group: g, bg: WARM, cam: (t, u) => [V(lerp(-.5, .5, u), 3.2, lerp(8, 7.5, u)), V(0, 1.4, 0), 42], update(t) { const k = popS(1.6, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t) * .4; } });
  }

  // ---------- 9 · closing: the board with the pattern ----------
  { const g = new THREE.Group(); lights(g); room(g); const bd = board(9, 4); bd.position.set(0, 3.0, -4.8); g.add(bd);
    scenes.push({ group: g, bg: WARM, cam: (t, u) => [V(0, 2.6, lerp(8.5, 7.5, u)), V(0, 3.4, -4), 42],
      update(t) { bd.userData.draw([{ t: '1 + 100 = 2 + 99 = 3 + 98 = 101', y: 560, s: 84, a: .9 }]); } });
  }

  return {
    theme: 'b9', fonts: ['400 60px "Patrick Hand"'],
    css: `${fontFace('Patrick Hand', 'patrick-hand/files/patrick-hand-latin-400-normal.woff2', 400)}
      body.b9{--tfont:'Patrick Hand';--chip:${BOARD};--chipt:${CHALK};--stepbg:${GOLD};--stept:${INK};--tcol:${INK};--bar:${RED};--lblbg:${BOARD};--accent:${GOLD}}
      body.b9 #titlecard .t{font-family:'Patrick Hand';font-weight:400;font-size:126px;color:${CHALK};text-shadow:0 4px 0 ${BOARD},0 0 30px rgba(36,69,58,.6)}
      body.b9 #titlecard .chip{background:${GOLD};color:${INK};font-family:'Patrick Hand';font-size:40px}
      body.b9 #titlecard .bar{background:${CHALK};height:6px;width:calc(380px * var(--k))}
      body.b9 .lbl.box{font-family:'Patrick Hand';font-weight:400;font-size:1.25em;background:${BOARD};color:${CHALK};border:4px solid ${DARKW};border-radius:10px}
      body.b9 .lbl.big{font-family:'Patrick Hand';font-weight:400;font-size:1.3em;background:${BOARD};color:${GOLD};border:6px solid ${DARKW};border-radius:10px;padding:6px 30px 10px}
      body.b9 #stept{font-family:'Patrick Hand';font-weight:400;font-size:1.3em;color:${INK}} body.b9 #stepn{font-family:'Patrick Hand'}
      body.b9 #tagline span{font-family:'Patrick Hand';font-weight:400;font-size:80px;color:${CHALK};text-shadow:0 4px 0 ${BOARD}}`,
    title: { chip: 'MATEMÁTICA', text: 'El truco del<br>pequeño Gauss', layout: 'left', hold: 5.4 },
    tagline: 'Las matemáticas son encontrar<br>la forma inteligente de hacerlas.', scenes };
}
