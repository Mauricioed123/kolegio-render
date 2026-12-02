// B10 · ¿Por qué los flamencos son rosados? — "pastel watercolor" style: Andean salt flat, mirror water, soft lavender volcanoes, paper grain overlay
import common, { fontFace } from './m_common.js';
export default async function (A) {
  const { THREE, V, lerp, sstep, clamp, easeIO, popS, rnd, M, MB, rbox, text3d, sprite } = A;
  const { GT, pop, textTex, check } = common(A);
  const PINK = '#f28fa8', DEEP = '#e2607e', PALE = '#f6e6e8', GREY = '#c9c4c6', SALT = '#f5efe8', WATER = '#bcd8e4', LAV = '#b8a3cc', INK = '#4a3550', ORANGE = '#f29a4a';
  const SKY = (a = '#cfe4f3', b = '#f7d9e2') => `linear-gradient(180deg, ${a} 0%, #e9e2f2 45%, ${b} 100%)`;
  const L = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const lights = (g, warm = '#fff1e6') => { g.add(new THREE.HemisphereLight('#eaf2ff', '#f6e2d8', 1.1)); const k = new THREE.DirectionalLight(warm, 1.4); k.position.set(-5, 8, 6); g.add(k); };
  const col = new THREE.Color(), cA = new THREE.Color(), cB = new THREE.Color();
  const mix = (a, b, k) => '#' + cA.set(a).lerp(cB.set(b), clamp(k, 0, 1)).getHexString();
  const scenes = [];

  // ---- flamingo: S-neck made of beads so it can bend each frame ----
  function flamingo(c = PINK, s = 1) {
    const g = new THREE.Group(); const body = new THREE.Group(); g.add(body); const mat = L(c), leg = L(mix(c, DEEP, .3)), dark = L('#2a2030');
    const b = new THREE.Mesh(new THREE.SphereGeometry(.5, 24, 16), mat); b.scale.set(1.25, .78, .72); b.position.y = 1.9; body.add(b);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(.28, .6, 12), mat); tail.rotation.z = -1.9; tail.position.set(-.68, 1.98, 0); body.add(tail);
    const wing = new THREE.Mesh(new THREE.SphereGeometry(.42, 18, 12), L(mix(c, DEEP, .25))); wing.scale.set(1.15, .6, .3); wing.position.set(-.05, 1.95, .3); body.add(wing);
    const wing2 = wing.clone(); wing2.position.z = -.3; body.add(wing2);
    [-1, 1].forEach(z => { const tip = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 8), L('#3a2a38')); tip.scale.set(.9, .3, .15); tip.position.set(-.58, 1.97, z * .3); body.add(tip); });
    const N = 30, beads = []; for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.105 - i * .0012, 10, 8), mat); g.add(m); beads.push(m); }
    const head = new THREE.Group(); const hd = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), mat); hd.scale.set(1.2, 1, .95); head.add(hd);
    const bk1 = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, .26, 10), L('#f4ece6')); bk1.rotation.z = Math.PI / 2; bk1.position.x = .25; head.add(bk1);
    const bk2 = new THREE.Mesh(new THREE.ConeGeometry(.07, .22, 10), dark); bk2.rotation.z = -Math.PI / 2 - .9; bk2.position.set(.42, -.08, 0); head.add(bk2);
    [-1, 1].forEach(z => { const e = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), MB('#1a1018')); e.position.set(.08, .05, z * .15); head.add(e); }); g.add(head);
    const legs = [0, 1].map(k => { const up = new THREE.Group(); up.position.set(.05, 1.6, k ? -.14 : .14); body.add(up); const th = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .8, 6), leg); th.position.y = -.4; up.add(th); const kn = new THREE.Group(); kn.position.y = -.8; up.add(kn); const knee = new THREE.Mesh(new THREE.SphereGeometry(.055, 8, 6), leg); kn.add(knee); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.035, .03, .8, 6), leg); sh.position.y = -.4; kn.add(sh); const ft = new THREE.Mesh(new THREE.ConeGeometry(.1, .25, 3), leg); ft.rotation.z = -Math.PI / 2; ft.scale.y = .6; ft.position.set(.08, -.8, 0); kn.add(ft); return { up, kn }; });
    const mats = [mat, tail.material];
    const U = [V(.55, 2.05, 0), V(.75, 2.6, 0), V(.45, 3.2, 0), V(.6, 3.7, 0)], F = [V(.55, 2.05, 0), V(1.1, 1.9, 0), V(1.35, .9, 0), V(1.3, .25, 0)];
    const pts = [0, 1, 2, 3].map(() => V()); const curve = new THREE.CatmullRomCurve3(pts);
    g.userData = {
      mats, legs, body,
      setCol(cc) { mat.color.set(cc); wing.material.color.set(mix(cc, DEEP, .25)); leg.color.set(mix(cc, DEEP, .3)); },
      pose(feed = 0, oneLeg = 0, walk = 0, bob = 0) {
        body.rotation.z = -feed * .25; for (let i = 0; i < 4; i++) pts[i].lerpVectors(U[i], F[i], feed); pts[3].y += bob * .15; pts[2].x += bob * .1;
        beads.forEach((m, i) => { m.position.copy(curve.getPoint(i / (N - 1))); });
        head.position.copy(pts[3]).add(V(feed * .0, feed * -.05, 0)); head.rotation.z = lerp(-.1, Math.PI * .95, feed) + bob * .3;
        legs[0].up.rotation.z = Math.sin(walk) * .35; legs[0].kn.rotation.z = -Math.max(0, Math.sin(walk + 1)) * .5;
        legs[1].up.rotation.z = lerp(-Math.sin(walk) * .35, .9, oneLeg); legs[1].kn.rotation.z = lerp(-Math.max(0, -Math.sin(walk + 1)) * .5, -2.6, oneLeg);
        legs[0].up.position.z = lerp(.14, 0, oneLeg);
      } };
    g.userData.pose(0); g.scale.setScalar(s); return g;
  }
  // mirror twin for the salt-flat reflection
  function withMirror(f, g, op = .35) { const m = f.clone(true); m.scale.y *= -1; m.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = op; o.material.side = THREE.DoubleSide; } }); g.add(m); return m; }
  function syncMirror(f, m) { m.position.set(f.position.x, -f.position.y, f.position.z); m.rotation.copy(f.rotation); m.scale.set(f.scale.x, -f.scale.y, f.scale.z); m.visible = f.visible; copyPose(f, m); }
  function copyPose(src, dst) { const a = [], b = []; src.traverse(o => a.push(o)); dst.traverse(o => b.push(o)); for (let i = 1; i < a.length && i < b.length; i++) { b[i].position.copy(a[i].position); b[i].rotation.copy(a[i].rotation); if (b[i].material && a[i].material && a[i].material.color) b[i].material.color.copy(a[i].material.color); } }
  function landscape(g, far = true) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), MB(WATER, { transparent: true, opacity: .85 })); w.rotation.x = -Math.PI / 2; g.add(w);
    for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(1.5 + rnd() * 3, 24), MB(SALT)); s.rotation.x = -Math.PI / 2; s.scale.y = .45; s.position.set((rnd() - .5) * 40, .01, -4 - rnd() * 22); g.add(s); }
    if (far) [[-14, -26, 9, LAV], [-4, -32, 12, '#c8b3d8'], [9, -28, 8, '#a995c4'], [20, -34, 11, '#c9b6da']].forEach(([x, z, h, c]) => { const v = new THREE.Mesh(new THREE.ConeGeometry(h * .9, h, 7), L(c, { flatShading: true })); v.position.set(x, h / 2 - .5, z); g.add(v); const cap = new THREE.Mesh(new THREE.ConeGeometry(h * .27, h * .3, 7), L('#ffffff', { flatShading: true })); cap.position.set(x, h - .5 - h * .15 + .02, z); g.add(cap); const r = v.clone(); r.material = MB(c, { transparent: true, opacity: .25 }); r.scale.y = -1; r.position.y = -h / 2 + .5; g.add(r); });
    const haze = new THREE.Mesh(new THREE.PlaneGeometry(120, 6), MB('#f3e8f1', { transparent: true, opacity: .55 })); haze.position.set(0, 1.5, -24); g.add(haze);
  }
  function flock(g, n, area, cfn = () => PINK) { const fs = []; for (let i = 0; i < n; i++) { const f = flamingo(cfn(i), .55 + rnd() * .15); f.position.set(area[0] + rnd() * area[1], 0, area[2] - rnd() * area[3]); f.rotation.y = (rnd() - .5) * 2.5; f.userData.ph = rnd() * 6; f.userData.leg = rnd() > .4 ? 1 : 0; f.userData.fd = rnd() > .7 ? 1 : 0; g.add(f); f.userData.mir = withMirror(f, g, .28); fs.push(f); } return fs; }
  const animFlock = (fs, t) => fs.forEach(f => { f.userData.pose(f.userData.fd * (.6 + .4 * Math.sin(t * .7 + f.userData.ph)), f.userData.leg, 0, 0); syncMirror(f, f.userData.mir); });
  function wind(g) { const ws = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3, .05), MB('#ffffff', { transparent: true, opacity: .0 })); m.position.set(0, 1 + rnd() * 4, -2 - rnd() * 8); m.userData.o = rnd() * 10; g.add(m); ws.push(m); } return ws; }
  const tex = (draw, w = 256, h = 256) => textTex(w, h, draw);

  // ---------- 0 · salar: salty water, cold wind, another planet; pink birds on one leg ----------
  { const g = new THREE.Group(); lights(g); landscape(g); const ws = wind(g); const sun = sprite(GT, '#fff4dc', 9, .9); sun.position.set(14, 7, -30); g.add(sun);
    for (let i = 0; i < 26; i++) { const h = new THREE.Mesh(new THREE.CircleGeometry(.5 + rnd() * .4, 6), MB(i % 3 ? '#fbf7f2' : '#efe6dc')); h.rotation.x = -Math.PI / 2; h.rotation.z = rnd(); h.position.set(-5 + (i % 9) * 1.3 + rnd() * .3, .02, 1 + Math.floor(i / 9) * 1.4 + rnd() * .3); g.add(h); }
    const fs = flock(g, 14, [-7, 14, -1, 6]); const silT = tex((x, w, h) => { x.fillStyle = PINK; x.beginPath(); x.ellipse(120, 120, 60, 34, 0, 0, 6.28); x.fill(); x.strokeStyle = PINK; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(170, 110); x.quadraticCurveTo(205, 60, 175, 30); x.stroke(); x.lineWidth = 5; x.strokeStyle = '#c66a80'; x.beginPath(); x.moveTo(125, 150); x.lineTo(125, 250); x.stroke(); }, 256, 256); const sil = []; for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), MB('#ffffff', { map: silT, transparent: true, depthWrite: false })); const z = -7 - rnd() * 14; m.position.set((rnd() - .5) * 40, .45, z); m.scale.set(rnd() > .5 ? 1 : -1, 1, 1); g.add(m); const r = m.clone(); r.material = m.material.clone(); r.material.opacity = .3; r.scale.y = -1; r.position.y = -.45; g.add(r); sil.push(m, r); }
    scenes.push({ group: g, bg: () => SKY(),
      labels: [{ html: 'Salares del norte de Chile', screen: [1460, 230], t: .6, t1: 4.0, size: 40 }, { html: 'Agua muy salada', p: V(0, 1.2, 3), t: 4.2, t1: 8.2, size: 36 }, { html: 'Viento frío · sol intenso', screen: [1460, 230], t: 8.6, t1: 14.0, size: 36 }, { html: 'Cientos de aves rosadas', screen: [1460, 230], t: 19.7, size: 38 }],
      cam: (t, u) => { const k = easeIO(sstep(15, 21, t)); return [V(lerp(-3, 2, u), lerp(1.4, 2.6, k), lerp(9, 10, k)), V(lerp(-1, 1, u), lerp(.8, 1.3, k), lerp(0, -3, k)), 44]; },
      update(t) { ws.forEach(w => { const x = ((t * 6 + w.userData.o * 3) % 24) - 12; w.position.x = x; w.material.opacity = sstep(8.4, 9.2, t) * (1 - sstep(13.5, 14.2, t)) * .7 * Math.sin(clamp((x + 12) / 24, 0, 1) * Math.PI); }); sun.material.opacity = .7 + .3 * sstep(9, 11, t);
        fs.forEach((f, i) => { const k = sstep(19.4 + (i % 6) * .15, 20.4 + (i % 6) * .15, t); f.visible = f.userData.mir.visible = k > 0; f.position.y = 0; f.scale.setScalar((.8 + (i % 3) * .07) * k); }); sil.forEach((m, i) => { m.visible = t > 19.6 + (i % 10) * .08; }); animFlock(fs, t); } });
  }

  // ---------- 1 · three species in Chile, altiplano ----------
  { const g = new THREE.Group(); lights(g); landscape(g); const sp = [['Flamenco chileno', '#f4a3b6', -3], ['Flamenco andino', '#f08ca4', 0], ['Flamenco de James', '#f6b8c6', 3]].map(([n, c, x]) => { const f = flamingo(c, .9); f.position.set(x, 0, 0); f.rotation.y = -.3; g.add(f); f.userData.mir = withMirror(f, g, .3); f.userData.n = n; return f; });
    scenes.push({ group: g, bg: () => SKY(),
      labels: [{ html: 'En Chile viven 3 tipos', screen: [960, 150], t: 1.5, size: 46, cls: 'big' }, ...sp.map((f, i) => ({ html: f.userData.n, p: V(f.position.x, -.35, 0), t: 2.2 + i * .4, size: 30 }))],
      cam: (t, u) => [V(lerp(-1, 1, u), 2.4, lerp(10, 9.4, u)), V(0, 1.8, 0), 40],
      update(t) { sp.forEach((f, i) => { pop(f, 1.5 + i * .4, t, .9); f.userData.pose(0, 0, 0, Math.sin(t * 1.5 + i) * .3); syncMirror(f, f.userData.mir); }); } });
  }

  // ---------- 2 · the chick is grey ----------
  { const g = new THREE.Group(); lights(g); landscape(g); const nest = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.4, .7, 24), L('#b89a84')); nest.position.y = .35; g.add(nest); const top = new THREE.Mesh(new THREE.CircleGeometry(.85, 24), L('#9c7e6a')); top.rotation.x = -Math.PI / 2; top.position.y = .71; g.add(top);
    const egg = new THREE.Mesh(new THREE.SphereGeometry(.28, 18, 14), L('#fbf6ee')); egg.scale.y = 1.25; egg.position.y = .98; g.add(egg);
    const chick = new THREE.Group(); const cb = new THREE.Mesh(new THREE.SphereGeometry(.35, 20, 14), L(GREY)); cb.position.y = .35; chick.add(cb); const ch = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), L(GREY)); ch.position.set(.18, .7, 0); chick.add(ch); const cbk = new THREE.Mesh(new THREE.ConeGeometry(.06, .2, 8), L('#333')); cbk.rotation.z = -Math.PI / 2 - .5; cbk.position.set(.38, .66, 0); chick.add(cbk); [-1, 1].forEach(z => { const e = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), MB('#111')); e.position.set(.3, .75, z * .1); chick.add(e); });
    for (let i = 0; i < 30; i++) { const fz = new THREE.Mesh(new THREE.SphereGeometry(.09, 6, 5), L('#d8d4d6')); const a = rnd() * 6.28, b = rnd() * 3.14; fz.position.set(Math.cos(a) * Math.sin(b) * .33, .35 + Math.cos(b) * .33, Math.sin(a) * Math.sin(b) * .33); chick.add(fz); } chick.position.y = .7; g.add(chick);
    const mom = flamingo(PINK, .9); mom.position.set(-2.4, 0, -.8); mom.rotation.y = .5; g.add(mom);
    const q = text3d('?', 1.2, .25, L(DEEP)); q.position.set(1.8, 2.2, 0); g.add(q);
    scenes.push({ group: g, bg: () => SKY(),
      labels: [{ html: 'Al nacer: gris o blanco', p: V(.3, 2.0, 0), t: 5.3, size: 36 }, { html: '¿De dónde sale el rosado?', screen: [960, 200], t: 8.5, size: 44, cls: 'big' }],
      cam: (t, u) => [V(lerp(1.5, .6, u), lerp(2.6, 2.2, u), lerp(6, 5, u)), V(0, 1.2, 0), 40],
      update(t) { const h = sstep(2.4, 3.2, t); egg.visible = h < 1; egg.rotation.z = Math.sin(t * 20) * .15 * sstep(1.2, 2.2, t) * (1 - h); egg.scale.set(1 - h, 1.25 * (1 - h), 1 - h); pop(chick, 2.6, t); chick.rotation.y = Math.sin(t) * .4 - .4; chick.position.y = .7 + Math.abs(Math.sin(t * 3)) * .04;
        mom.userData.pose(.3 + .1 * Math.sin(t), 0, 0, 0); const k = popS(8.5, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t * 1.4) * .4; } });
  }

  // ---------- 3 · head upside down as a strainer: algae and tiny crustaceans ----------
  { const g = new THREE.Group(); lights(g); landscape(g, false); const f = flamingo(PINK, 1); f.position.set(-1.0, 0, 0); g.add(f); const mir = withMirror(f, g, .3);
    const lens = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, .08, 10, 50), L('#ffffff')); lens.add(ring); const disc = new THREE.Mesh(new THREE.CircleGeometry(1.58, 50), MB('#d6ecf2', { transparent: true, opacity: .95 })); lens.add(disc);
    const comb = new THREE.Group(); const upper = new THREE.Mesh(new THREE.BoxGeometry(2.2, .14, .05), L('#f4ece6')); upper.position.y = .35; comb.add(upper); const lower = upper.clone(); lower.position.y = -.35; comb.add(lower); for (let i = 0; i < 22; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.03, .56, .02), L('#e9d8cc')); l.position.set(-1.0 + i * .095, 0, .01); comb.add(l); } comb.position.z = .05; lens.add(comb);
    const bits = []; for (let i = 0; i < 26; i++) { const shrimp = i % 2 === 0; const m = shrimp ? new THREE.Mesh(new THREE.CapsuleGeometry(.05, .12, 4, 8), L(ORANGE)) : new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), L('#7ab87a')); if (shrimp) m.rotation.z = Math.PI / 2; m.userData.o = rnd(); m.userData.y = (rnd() - .5) * 2.2; m.userData.s = shrimp; lens.add(m); bits.push(m); }
    const water = []; for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.03, 6, 4), MB('#7ab0d0')); d.userData.o = rnd(); d.userData.y = (rnd() - .5) * 2.2; lens.add(d); water.push(d); }
    lens.position.set(2.6, 2.2, .5); g.add(lens);
    scenes.push({ group: g, bg: () => SKY(), step: ['¿QUÉ COMEN?', 'Pico como colador'],
      labels: [{ html: 'Cabeza al revés', p: V(.3, 1.4, 0), t: 2.8, t1: 5.6, size: 32 }, { html: 'Colador', p: V(2.6, 4.2, .5), t: 5.9, size: 34 }, { html: 'Algas', p: V(1.4, .55, .5), t: 9.0, size: 28 }, { html: 'Crustáceos diminutos', p: V(3.8, .55, .5), t: 12.0, size: 28 }],
      cam: (t, u) => [V(lerp(-.5, .6, u), 2.3, lerp(8, 7.2, u)), V(.8, 1.6, 0), 42],
      update(t) { const fd = sstep(1.0, 2.8, t); f.userData.pose(fd + Math.sin(t * 2) * .03 * fd, 0, 0, 0); syncMirror(f, mir); const k = popS(5.6, t); lens.visible = k > .001; lens.scale.setScalar(Math.max(.001, k));
        bits.forEach((b, i) => { const on = b.userData.s ? sstep(11.8, 12.4, t) : sstep(8.0, 8.6, t); b.visible = on > 0; const x = ((t * .45 + b.userData.o) % 1); b.position.set(lerp(-1.5, -.05, x) + (x > .95 ? 99 : 0), b.userData.y * Math.sqrt(1 - Math.pow(lerp(-1.5, -.05, x) / 1.6, 2)) * .9, .1); if (Math.abs(b.position.y) < .3) b.position.x = Math.min(b.position.x, -1.1); });
        water.forEach(d => { const x = ((t * .7 + d.userData.o) % 1); d.position.set(lerp(-1.4, 1.4, x), d.userData.y * .25 * (1 - Math.abs(x - .5)), .08); d.visible = sstep(6, 6.5, t) > 0; }); } });
  }

  // ---------- 4 · carotenoids: carrot, tomato → feathers turn pink ----------
  { const g = new THREE.Group(); lights(g); landscape(g, false); const f = flamingo(PALE, 1); f.position.set(1.6, 0, 0); f.rotation.y = -.4; g.add(f); const mir = withMirror(f, g, .3);
    const carrot = new THREE.Group(); const cr = new THREE.Mesh(new THREE.ConeGeometry(.28, 1.3, 16), L(ORANGE)); cr.rotation.z = Math.PI; carrot.add(cr); for (let i = 0; i < 3; i++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(.06, .5, 6), L('#6aa86a')); lf.position.set((i - 1) * .08, .85, 0); lf.rotation.z = (i - 1) * .3; carrot.add(lf); } carrot.position.set(-3.4, 1.6, 0); carrot.rotation.z = .3; g.add(carrot);
    const tom = new THREE.Group(); const tb = new THREE.Mesh(new THREE.SphereGeometry(.45, 24, 16), L('#e8514a')); tb.scale.y = .85; tom.add(tb); const st = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .15, 6), L('#4a8a4a')); st.position.y = .42; tom.add(st); for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.ConeGeometry(.05, .25, 4), L('#5a9a5a')); const a = i / 5 * 6.28; s.position.set(Math.cos(a) * .12, .36, Math.sin(a) * .12); s.rotation.set(Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3); tom.add(s); } tom.position.set(-2.0, 1.2, .4); g.add(tom);
    const mol = []; for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), MB(i % 2 ? '#ff9a3c' : '#ff6a5a', { transparent: true })); m.userData.o = rnd(); m.userData.r = rnd(); g.add(m); mol.push(m); }
    scenes.push({ group: g, bg: () => SKY(), step: ['EL SECRETO', 'Carotenoides'],
      labels: [{ html: 'Carotenoides', screen: [960, 200], t: .3, t1: 4.2, size: 48, cls: 'big' }, { html: 'Zanahoria', p: V(-3.4, .6, 0), t: 4.6, size: 28 }, { html: 'Tomate', p: V(-2.0, .45, .4), t: 5.2, size: 28 }, { html: 'Plumas · piel · patas', p: V(1.6, 4.2, 0), t: 8.3, size: 32 }, { html: 'Poco a poco, rosado', screen: [960, 200], t: 14.9, size: 44, cls: 'big' }],
      cam: (t, u) => [V(lerp(-1, .2, u), 2.5, lerp(9, 8.4, u)), V(-.4, 1.8, 0), 42],
      update(t) { pop(carrot, 4.4, t); pop(tom, 5.0, t); carrot.rotation.y = t * .5; tom.rotation.y = -t * .4;
        mol.forEach((m, i) => { const x = ((t * .25 + m.userData.o) % 1); const on = sstep(.2, 1.0, t); const fl = sstep(8.1, 9, t); const sx = lerp(-3, -2, m.userData.r), sy = 1.4 + Math.sin(i) * .6; const p = fl ? V(lerp(sx, 1.6, x), sy + Math.sin(x * 3.14) * 1.2 + (2.0 - sy) * x, Math.sin(i * 3) * .5) : V(Math.cos(t * .6 + i) * (2.2 + m.userData.r), 2.2 + Math.sin(t * .9 + i * 2) * 1.2, Math.sin(t * .6 + i) * 1.2 - .5); m.position.copy(p); m.material.opacity = on * (fl ? (1 - x * .8) : .9) * (1 - sstep(15, 16, t)); });
        f.userData.setCol(mix(PALE, PINK, sstep(9, 15.5, t))); f.userData.pose(0, 0, 0, Math.sin(t) * .2); syncMirror(f, mir); } });
  }

  // ---------- 5 · the twist: colour fades; zoos give special food; pale new feathers ----------
  { const g = new THREE.Group(); lights(g); landscape(g, false); const f = flamingo(PINK, 1); f.position.set(0, 0, 0); f.rotation.y = -.3; g.add(f); const mir = withMirror(f, g, .3);
    const fence = new THREE.Group(); for (let i = 0; i < 13; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1.6, 6), L('#c9b8a8')); p.position.set(-6 + i, .8, -4); fence.add(p); } [.5, 1.3].forEach(y => { const r = new THREE.Mesh(new THREE.BoxGeometry(12, .06, .06), L('#b8a594')); r.position.set(0, y, -4); fence.add(r); }); g.add(fence);
    const bowl = new THREE.Group(); const bw = new THREE.Mesh(new THREE.CylinderGeometry(.7, .45, .35, 24), L('#9fc4d8')); bowl.add(bw); for (let i = 0; i < 26; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 5), L(i % 3 ? '#f08a5a' : '#e86a6a')); p.position.set((rnd() - .5) * 1, .2 + rnd() * .06, (rnd() - .5) * 1); bowl.add(p); } bowl.position.set(2.0, .18, .8); g.add(bowl);
    const feather = new THREE.Group(); const fv = new THREE.Mesh(new THREE.SphereGeometry(.5, 16, 10), L('#f7ecee')); fv.scale.set(.35, 1.2, .08); feather.add(fv); const fq = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 1.4, 6), L('#e0d0d0')); feather.add(fq); feather.position.set(-2.6, 2.6, .5); feather.rotation.z = .5; g.add(feather);
    scenes.push({ group: g, bg: () => SKY('#dbe6ee', '#efe2e6'), step: ['EL GIRO', 'Sin pigmentos, se apaga'],
      labels: [{ html: 'Comida especial en zoológicos', p: V(2.0, 1.1, .8), t: 6.4, size: 30 }, { html: 'Plumas nuevas pálidas', p: V(-2.6, 4.0, .5), t: 11.8, size: 32 }],
      cam: (t, u) => [V(lerp(-.5, .5, u), 2.4, lerp(8.5, 8, u)), V(0, 1.8, 0), 42],
      update(t) { const fade = sstep(1.7, 6.0, t) - sstep(7.0, 10.5, t) * .9; f.userData.setCol(mix(PINK, PALE, fade)); f.userData.pose(t > 7 && t < 10 ? sstep(7, 7.8, t) * .8 : 0, 0, 0, 0); f.position.x = lerp(0, 1.0, sstep(6.3, 7.2, t)); syncMirror(f, mir);
        fence.visible = t > 6.3; fence.position.y = lerp(-2, 0, sstep(6.3, 7, t)); pop(bowl, 6.4, t); pop(feather, 11.7, t); feather.position.y = 2.6 + Math.sin(t * 1.5) * .15; feather.rotation.z = .5 + Math.sin(t) * .2; } });
  }

  // ---------- 6 · colour as a signal: healthy, and choosing a mate ----------
  { const g = new THREE.Group(); lights(g); landscape(g); const a = flamingo(DEEP, .95), b = flamingo(PINK, .95); a.position.set(-1.2, 0, 0); a.rotation.y = .6; b.position.set(1.2, 0, 0); b.rotation.y = Math.PI - .6; g.add(a, b); const ma = withMirror(a, g, .3), mb = withMirror(b, g, .3);
    const ck = check('#5ab88a', .5); ck.position.set(-1.2, 4.3, 0); g.add(ck);
    const heart = new THREE.Shape(); heart.moveTo(0, .25); heart.bezierCurveTo(0, .4, -.45, .45, -.45, .1); heart.bezierCurveTo(-.45, -.15, -.1, -.3, 0, -.45); heart.bezierCurveTo(.1, -.3, .45, -.15, .45, .1); heart.bezierCurveTo(.45, .45, 0, .4, 0, .25); const hm = new THREE.Mesh(new THREE.ExtrudeGeometry(heart, { depth: .15, bevelEnabled: true, bevelSize: .04, bevelThickness: .04 }), L(DEEP)); hm.position.set(0, 4.3, 0); g.add(hm);
    scenes.push({ group: g, bg: () => SKY('#cfe4f3', '#f9d2dc'),
      labels: [{ html: 'Sano y bien alimentado', p: V(-1.2, 5.0, 0), t: 3.2, t1: 7.2, size: 32 }, { html: 'Señal para formar pareja', screen: [960, 150], t: 7.5, size: 42, cls: 'big' }],
      cam: (t, u) => [V(lerp(-.6, .6, u), 2.6, lerp(8.5, 8, u)), V(0, 2.2, 0), 40],
      update(t) { pop(ck, 3.2, t, .5); ck.visible = ck.visible && t < 7.3; const dance = sstep(7.4, 8.2, t); [a, b].forEach((f, i) => { f.userData.pose(0, 0, 0, dance * Math.sin(t * 4 + i * .3)); f.rotation.y = (i ? Math.PI - .6 : .6) + dance * Math.sin(t * 2) * .3; }); syncMirror(a, ma); syncMirror(b, mb); pop(hm, 8.5, t); hm.rotation.y = Math.sin(t * 2) * .5; hm.position.y = 4.0 + Math.sin(t * 3) * .1; } });
  }

  // ---------- 7 · one leg: balance without effort ----------
  { const g = new THREE.Group(); lights(g); landscape(g); const f = flamingo(PINK, 1.1); f.rotation.y = -.25; g.add(f); const mir = withMirror(f, g, .3);
    const line = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 4.3, 6), MB('#6a5ab8', { transparent: true, opacity: .7 })); line.position.set(.05, 2.15, .4); g.add(line); const dot = sprite(GT, '#8a6ad8', .4, .8); dot.position.set(.05, 2.1, .5); g.add(dot); const zz = text3d('z z', .4, .06, L('#8a7ab8')); zz.position.set(1.4, 4.4, 0); g.add(zz);
    scenes.push({ group: g, bg: () => SKY(),
      labels: [{ html: 'Se equilibra casi solo', screen: [1480, 230], t: 3.5, t1: 7.6, size: 38 }, { html: 'Así descansa', screen: [1480, 230], t: 7.8, size: 40 }],
      cam: (t, u) => [V(lerp(2.5, 1.5, u), 2.6, lerp(7, 6.4, u)), V(0, 2.0, 0), 42],
      update(t) { const ol = sstep(1.8, 3.0, t); f.userData.pose(0, ol, 0, 0); f.rotation.z = Math.sin(t * 1.3) * .02 * (1 - sstep(4, 6, t)); syncMirror(f, mir); line.visible = dot.visible = t > 3.5; line.material.opacity = .7 * sstep(3.5, 4.2, t); pop(zz, 8.0, t); zz.position.y = 4.4 + Math.sin(t * 2) * .1; } });
  }

  // ---------- 8 · question: what about you? ----------
  { const g = new THREE.Group(); lights(g); const tbl = rbox(6, .2, 3, .05, L('#f2e4d8')); tbl.position.y = .9; g.add(tbl); const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.0, .1, 40), L('#ffffff')); plate.position.set(-1, 1.06, 0); g.add(plate);
    const items = [[ORANGE, -1.4, .2], ['#e8514a', -.6, -.2], ['#7ab87a', -1.0, .4], ['#f6d36a', -.7, .5]].map(([c, x, z]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.25, 16, 12), L(c)); m.position.set(x, 1.3, z); g.add(m); return m; }); const q = text3d('?', 1.6, .3, L(DEEP)); q.position.set(1.4, 1.6, 0); g.add(q);
    scenes.push({ group: g, bg: () => SKY('#f6e8ee', '#f9dfe6'), cam: (t, u) => [V(lerp(-.5, .5, u), 3.4, lerp(6.5, 6, u)), V(0, 1.4, 0), 42], update(t) { items.forEach((m, i) => pop(m, .4 + i * .2, t)); const k = popS(1.6, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t) * .4; } });
  }

  // ---------- 9 · closing: flock at dusk, mirrored ----------
  { const g = new THREE.Group(); lights(g, '#ffc8a8'); landscape(g); const fs = flock(g, 26, [-12, 24, 0, 10]); const sun = sprite(GT, '#ffd2a0', 10, 1); sun.position.set(0, 4, -30); g.add(sun);
    scenes.push({ group: g, bg: () => SKY('#e8c8e0', '#ffc9a8'), cam: (t, u) => [V(lerp(-1, 1, u), 1.6, 11), V(0, 1.6, -4), 44], update(t) { animFlock(fs, t); } });
  }

  return {
    theme: 'b10', fonts: ['800 60px "Baloo 2"', '600 60px "Baloo 2"'],
    css: `${fontFace('Baloo 2', 'baloo-2/files/baloo-2-latin-800-normal.woff2', 800)}${fontFace('Baloo 2', 'baloo-2/files/baloo-2-latin-600-normal.woff2', 600)}
      body.b10{--tfont:'Baloo 2';--chip:${DEEP};--chipt:#fff;--stepbg:${DEEP};--stept:${INK};--tcol:${INK};--bar:${PINK};--lblbg:#ffffffee;--accent:${DEEP}}
      body.b10::after{content:'';position:fixed;inset:0;pointer-events:none;z-index:5;opacity:.18;mix-blend-mode:multiply;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/><feColorMatrix values='0 0 0 0 .55 0 0 0 0 .45 0 0 0 0 .5 0 0 0 .9 0'/></filter><rect width='400' height='400' filter='url(%23n)'/></svg>")}
      body.b10 #titlecard .t{font-family:'Baloo 2';font-weight:800;font-size:112px;line-height:1.0;color:#fff;text-shadow:0 4px 0 ${DEEP}}
      body.b10 #titlecard .chip{background:${DEEP};color:#fff;font-family:'Baloo 2';font-weight:800;border-radius:30px}
      body.b10 #titlecard .bar{background:linear-gradient(90deg,${PINK},${ORANGE});height:8px;border-radius:4px;width:calc(400px * var(--k))}
      body.b10 .lbl.box{font-family:'Baloo 2';font-weight:600;font-size:1.15em;background:#ffffffe8;color:${INK};border:3px solid ${PINK};border-radius:24px}
      body.b10 .lbl.big{font-family:'Baloo 2';font-weight:800;font-size:1.2em;background:${DEEP};color:#fff;border-radius:40px;padding:4px 34px 8px;box-shadow:0 6px 0 #c04a68}
      body.b10 #stept{font-family:'Baloo 2';font-weight:800} body.b10 #stepn{font-family:'Baloo 2';font-weight:800;border-radius:20px}
      body.b10 #tagline span{font-family:'Baloo 2';font-weight:800;font-size:84px;color:#fff;text-shadow:0 4px 0 ${DEEP},0 0 30px rgba(226,96,126,.5)}`,
    title: { chip: 'CIENCIAS NATURALES', text: '¿Por qué los flamencos<br>son rosados?', layout: 'left', hold: 5.4 },
    tagline: 'En la naturaleza, hasta un color<br>puede contar una historia.', scenes };
}
