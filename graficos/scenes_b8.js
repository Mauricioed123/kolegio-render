// B08 · ¿Cómo caminaron los moáis? — "low-poly sunset" style: flat-shaded facets, warm coral/orange sky, teal ocean, volcanic stone
import common, { fontFace } from './m_common.js';
export default async function (A) {
  const { THREE, scene, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, M, MB, rbox, text3d, sprite } = A;
  const { GT, pop, textTex, cross, check, humanoid } = common(A);
  const F = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: .9, ...o });
  const STONE = '#7d6b5d', SEA = '#1f9aa6', GRASS = '#7fae4a', SUN = '#ffb347', INK = '#3a1f2a', CORAL = '#ff6f61';
  const DUSK = () => 'linear-gradient(180deg, #ff9a5a 0%, #ffcf8a 40%, #ffe9c4 60%, #9fd8d8 61%, #1f9aa6 100%)';
  const SKY = () => 'linear-gradient(180deg, #ff8a65 0%, #ffc48a 55%, #ffe6c0 100%)';
  const NIGHT = () => 'radial-gradient(ellipse at 50% 20%, #3a2a5a 0%, #160c22 90%)';
  const lights = (g, amb = .55, col = '#ffd8b0') => { g.add(new THREE.AmbientLight('#ffe8d0', amb)); const k = new THREE.DirectionalLight(col, 1.8); k.position.set(-6, 6, 5); g.add(k); const r = new THREE.DirectionalLight('#9fd8ff', .5); r.position.set(6, 3, -4); g.add(r); };
  const scenes = [];
  function moai(s = 1, lean = 0) { const g = new THREE.Group(); const m = F(STONE); const piv = new THREE.Group(); g.add(piv);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.75 * s, .9 * s, 2.2 * s, 6), m); body.position.y = 1.1 * s; piv.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.1 * s, 1.9 * s, 1.0 * s), m); head.position.set(0, 3.0 * s, .05 * s); piv.add(head);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(1.15 * s, .22 * s, .3 * s), m); brow.position.set(0, 3.35 * s, .55 * s); piv.add(brow);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(.22 * s, 1.0 * s, 4), m); nose.position.set(0, 2.85 * s, .62 * s); nose.rotation.x = Math.PI; nose.scale.z = .7; piv.add(nose);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(.6 * s, .12 * s, .25 * s), m); lip.position.set(0, 2.25 * s, .52 * s); piv.add(lip);
    [-1, 1].forEach(k => { const e = new THREE.Mesh(new THREE.BoxGeometry(.14 * s, .9 * s, .3 * s), m); e.position.set(k * .6 * s, 3.0 * s, -.05 * s); piv.add(e); });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.9 * s, .95 * s, .25 * s, 6), m); base.position.y = .12 * s; piv.add(base);
    piv.rotation.x = lean; g.userData = { piv, body, base, m }; return g; }
  function islandMesh(r = 9) { const geo = new THREE.CylinderGeometry(r * .7, r, 1.6, 9, 3); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) > .7) p.setY(i, p.getY(i) + rnd() * .6); p.setX(i, p.getX(i) * (.9 + rnd() * .2)); } geo.computeVertexNormals(); const m = new THREE.Mesh(geo, F(GRASS)); return m; }
  function sea(g, y = -.4) { const geo = new THREE.PlaneGeometry(200, 200, 60, 60); const s = new THREE.Mesh(geo, F(SEA, { roughness: .4, metalness: .1 })); s.rotation.x = -Math.PI / 2; s.position.y = y; g.add(s); g.userData.wave = t => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * .3 + t) * .12 + Math.cos(p.getY(i) * .25 + t * .8) * .12); p.needsUpdate = true; geo.computeVertexNormals(); }; return s; }
  function elephant(s = .4) { const g = new THREE.Group(); const m = F('#9a9aa8'); const b = new THREE.Mesh(new THREE.SphereGeometry(1 * s, 7, 5), m); b.scale.set(1.4, 1, 1); b.position.y = 1.2 * s; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(.6 * s, 7, 5), m); h.position.set(1.3 * s, 1.5 * s, 0); g.add(h); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.12 * s, .18 * s, 1 * s, 5), m); tr.position.set(1.75 * s, 1.0 * s, 0); tr.rotation.z = .3; g.add(tr); [-.7, .7].forEach(x => [-.4, .4].forEach(z => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.22 * s, .22 * s, .8 * s, 5), m); l.position.set(x * s, .4 * s, z * s); g.add(l); })); return g; }
  function person(col) { const h = humanoid({ col: '#a8704a', shirt: col, hair: '#1a120c', h: .55 }); return h; }

  // ---------- 0 · an island of stone giants ----------
  { const g = new THREE.Group(); lights(g); sea(g); const isl = islandMesh(9); isl.position.set(0, -.4, -6); g.add(isl);
    const row = []; for (let i = 0; i < 7; i++) { const m = moai(.55); m.position.set(-3 + i * 1.0, 1.0, -3.5); m.rotation.y = .1; g.add(m); row.push(m); } const ahu = rbox(7.6, .4, 1.4, .05, F('#6a5a4e')); ahu.position.set(0, .9, -3.5); g.add(ahu);
    const big = moai(1); big.position.set(-2.4, .9, 1.2); g.add(big); const els = []; for (let i = 0; i < 10; i++) { const e = elephant(.28); e.position.set(-.6 + (i % 5) * 1.0, .9, .6 + Math.floor(i / 5) * 1.0); e.rotation.y = -.4; g.add(e); els.push(e); }
    const sun = new THREE.Mesh(new THREE.CircleGeometry(4, 32), MB('#fff1c8')); sun.position.set(14, 6, -60); g.add(sun);
    scenes.push({ group: g, bg: DUSK,
      labels: [{ html: 'Rapa Nui · Chile', screen: [1580, 240], t: 5.4, t1: 11.0, size: 40 }, { html: 'Casi mil moáis', p: V(0, 4.4, -3.5), t: 11.1, t1: 15.5, size: 36 }, { html: 'Más que 10 elefantes', p: V(1.4, 2.8, 1.2), t: 12.6, size: 34 }],
      cam: (t, u) => { const k = easeIO(clamp(t / 10, 0, 1)); return [V(lerp(8, 3.5, k), lerp(9, 3.4, k), lerp(40, 10, k)), V(0, lerp(1, 2, k), lerp(-6, -1, k)), 40]; },
      update(t) { g.userData.wave(t); pop(big, 11.8, t); els.forEach((e, i) => pop(e, 12.6 + i * .08, t)); } });
  }

  // ---------- 1 · the mystery: no cranes, kilometers from the quarry ----------
  { const g = new THREE.Group(); lights(g); sea(g); const isl = islandMesh(14); isl.position.set(0, -.4, -2); g.add(isl);
    const crater = new THREE.Mesh(new THREE.ConeGeometry(4, 3, 9, 1, true), F('#8a7a5a', { side: THREE.DoubleSide })); crater.position.set(-6, 1.6, -6); g.add(crater); const quarry = []; for (let i = 0; i < 3; i++) { const m = moai(.5, -.15); m.position.set(-6.5 + i * 1, .9, -3.6); m.rotation.y = .2; g.add(m); quarry.push(m); }
    const dest = moai(.7); dest.position.set(7, .9, 0); g.add(dest);
    const path = new THREE.CatmullRomCurve3([V(-5.5, 1.0, -3), V(-2, 1.0, -1.5), V(2, 1.0, -.5), V(6.2, 1.0, 0)]); const dots = []; for (let i = 0; i < 26; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.09, 6, 4), MB('#ffffff')); d.position.copy(path.getPointAt(i / 25)); g.add(d); dots.push(d); }
    const crane = new THREE.Group(); { const cm = F('#ffcc33'); const tw = new THREE.Mesh(new THREE.BoxGeometry(.3, 3.2, .3), cm); tw.position.y = 1.6; crane.add(tw); const jib = new THREE.Mesh(new THREE.BoxGeometry(2.6, .25, .25), cm); jib.position.set(.9, 3.2, 0); crane.add(jib); } const truck = new THREE.Group(); { const tm = F('#3a8bd8'); const b = new THREE.Mesh(new THREE.BoxGeometry(1.8, .8, .9), tm); b.position.y = .6; truck.add(b); const c = new THREE.Mesh(new THREE.BoxGeometry(.7, .7, .9), F('#ff6f61')); c.position.set(1.2, .55, 0); truck.add(c); }
    crane.position.set(-2.0, 1.0, 2.5); truck.position.set(1.4, 1.0, 2.5); g.add(crane, truck); const xs = [cross(CORAL, .7), cross(CORAL, .7)]; xs[0].position.set(-1.6, 2.4, 3.2); xs[1].position.set(1.8, 2.0, 3.2); xs.forEach(x => g.add(x));
    scenes.push({ group: g, bg: SKY,
      labels: [{ html: '¿Cómo los movieron?', screen: [960, 220], t: 4.2, t1: 10.6, size: 44 }, { html: 'Sin grúas ni camiones', p: V(0, -.4, 3), t: 5.6, t1: 10.6, size: 32 }, { html: 'Cantera', p: V(-6, 3.6, -5), t: 13.3, size: 30 }, { html: 'Kilómetros', p: V(1.0, 2.2, -1), t: 11.0, size: 34 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 10.4) / 1.4, 0, 1)); return [V(lerp(0, 0, k), lerp(4, 11, k), lerp(12, 15, k)), V(0, lerp(1.6, 0, k), lerp(1, -1.6, k)), 40]; },
      update(t) { g.userData.wave(t); const out = sstep(10.4, 10.8, t); pop(crane, 5.6, t, 1 - out); pop(truck, 6.2, t, 1 - out); pop(xs[0], 7.0, t, .7 * (1 - out)); pop(xs[1], 7.4, t, .7 * (1 - out)); dots.forEach((d, i) => d.visible = t > 10.8 + i * .06); } });
  }

  // ---------- 2 · the legend: the moai walked ----------
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#6a5a9a', .5)); const fl = new THREE.PointLight('#ff9a3a', 18, 14, 1.6); fl.position.set(0, 1, 1); g.add(fl);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(20, 24), F('#3a3428')); ground.rotation.x = -Math.PI / 2; g.add(ground); const fire = []; for (let i = 0; i < 10; i++) { const s = sprite(GT, i % 2 ? '#ffb347' : '#ff6f3a', .9, .9); g.add(s); fire.push(s); } const logs = [0, 1, 2].map(i => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1.2, 6), F('#5a3a22')); l.rotation.set(Math.PI / 2, 0, i * 1.05); l.position.set(0, .12, 1); g.add(l); return l; });
    const sit = []; for (let i = 0; i < 5; i++) { const p = person(['#ff6f61', '#ffb347', '#1f9aa6', '#7fae4a', '#c86ad8'][i]); const a = Math.PI + (i - 2) * .45; p.position.set(Math.sin(a) * 2.4, 0, 1 + Math.cos(a) * 2.4); p.lookAt(0, 0, 1); g.add(p); sit.push(p); }
    const mo = moai(1.1); mo.position.set(0, 0, -4); g.add(mo); const stars = []; for (let i = 0; i < 80; i++) { const s = sprite(GT, '#ffffff', .1, .8); s.position.set((rnd() - .5) * 40, 4 + rnd() * 14, -16); g.add(s); stars.push(s); }
    const steps = []; for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(.25, 10), MB('#ffe6b0', { transparent: true, opacity: .7 })); f.rotation.x = -Math.PI / 2; f.position.set((i % 2 ? .4 : -.4), .02, -2.8 + i * .7); g.add(f); steps.push(f); }
    scenes.push({ group: g, bg: NIGHT,
      labels: [{ html: 'Sus historias antiguas', p: V(0, 2.4, 1), t: 3.0, t1: 6.0, size: 32 }, { html: '"Los moáis caminaron"', screen: [960, 220], t: 6.1, size: 48, cls: 'big' }],
      cam: (t, u) => [V(lerp(-1.5, 1.5, u), 2.6, lerp(8.5, 7.5, u)), V(0, 1.6, -1), 40],
      update(t) { fire.forEach((s, i) => { const a = (t * 1.3 + i / 10) % 1; s.position.set(Math.sin(i * 7) * .2, .2 + a * 1.2, 1); s.material.opacity = (1 - a) * .9; s.scale.setScalar(.9 - a * .5); }); fl.intensity = 16 + Math.sin(t * 13) * 3; mo.position.z = -4 + Math.sin(t * 2) * 0; mo.rotation.z = t > 6 ? Math.sin(t * 3) * .06 : 0; steps.forEach((f, i) => f.visible = t > 6.3 + i * .25); } });
  }

  // ---------- 3 · the log theory and its problem ----------
  { const g = new THREE.Group(); lights(g); const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), F('#c8a870')); ground.rotation.x = -Math.PI / 2; g.add(ground);
    const lying = moai(.9); lying.rotation.z = -Math.PI / 2; lying.position.set(0, .95, 0); g.add(lying); const logs = []; for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 2.4, 8), F('#8a5a32')); l.rotation.x = Math.PI / 2; l.position.set(-3 + i * 1.2, .22, 0); g.add(l); logs.push(l); }
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 4, 6), F('#d8c08a')); rope.rotation.z = Math.PI / 2; rope.position.set(5.6, .9, 0); g.add(rope); const pullers = [0, 1, 2, 3].map(i => { const p = person('#ff6f61'); p.position.set(7.4 + i * .6, 0, (i % 2 - .5) * .6); p.rotation.y = Math.PI / 2; g.add(p); return p; });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.6), F('#a88a5a')); road.rotation.x = -Math.PI / 2; road.position.y = .01; g.add(road); const bx = cross(CORAL, 1.0); bx.position.set(0, 3.4, 1); g.add(bx);
    scenes.push({ group: g, bg: SKY,
      labels: [{ html: '¿Arrastrados sobre troncos?', screen: [960, 220], t: 4.2, t1: 8.4, size: 42 }, { html: 'No calzaba con los caminos ni con su forma', screen: [960, 220], t: 10.2, size: 36 }],
      cam: (t, u) => [V(lerp(-2, 2, u), 4.0, lerp(12, 11, u)), V(1, 1, 0), 40],
      update(t) { const mv = sstep(4.2, 8.4, t); lying.position.x = mv * 1.5; pullers.forEach((p, i) => { p.userData.pose(.7, t * 6 + i); p.position.x = 7.4 + i * .6 + mv * 1.5; }); logs.forEach((l, i) => l.rotation.y = mv * 4); pop(bx, 8.5, t); } });
  }

  // ---------- 4 · 2012: a replica and three ropes ----------
  { const g = new THREE.Group(); lights(g); const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), F('#c8a870')); ground.rotation.x = -Math.PI / 2; g.add(ground);
    const rep = moai(.75, .12); rep.position.set(-1.4, 0, 0); g.add(rep); const tr = new THREE.Group(); { const tm = F('#3a8bd8'); const b = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 1.2), tm); b.position.y = .8; tr.add(b); const c = new THREE.Mesh(new THREE.BoxGeometry(.9, .9, 1.2), F('#ff6f61')); c.position.set(1.6, .7, 0); tr.add(c); [-.8, .8, 1.6].forEach(x => [-.6, .6].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .2, 8), F('#222')); w.rotation.x = Math.PI / 2; w.position.set(x, .25, z); tr.add(w); })); } tr.position.set(3.2, 0, 0); g.add(tr);
    const ropes = [[-2.8, 2.8, 1.5], [0, 2.8, 1.5], [-1.4, 2.8, -2.8]].map(([x, y, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1, 6), F('#e8d090')); g.add(l); l.userData.to = V(x, .2, z); return l; });
    scenes.push({ group: g, bg: SKY, step: ['2012', 'La prueba'],
      labels: [{ html: 'Una copia del moái', p: V(-1.4, 4.4, 0), t: 4.8, t1: 10.4, size: 32 }, { html: '~5 toneladas', p: V(3.2, 2.6, 0), t: 7.1, t1: 10.4, size: 40, cls: 'big' }, { html: 'Tres cuerdas', screen: [960, 220], t: 10.6, size: 42 }],
      cam: (t, u) => [V(lerp(-1, 1, u), 3.2, lerp(11, 10, u)), V(0, 1.6, 0), 40],
      update(t) { pop(rep, 4.6, t); pop(tr, 7.0, t, 1 - sstep(10.2, 10.6, t)); const head = V(-1.4, 3.1, .3); ropes.forEach((l, i) => { const k = sstep(10.6 + i * .5, 11.4 + i * .5, t); l.visible = k > 0; const to = head.clone().lerp(l.userData.to, k); const mid = head.clone().add(to).multiplyScalar(.5); l.position.copy(mid); l.scale.y = head.distanceTo(to) + .001; l.lookAt(to); l.rotateX(Math.PI / 2); }); } });
  }

  // ---------- 5 · eighteen people: the moai walks ----------
  { const g = new THREE.Group(); lights(g); const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), F('#c8a870')); ground.rotation.x = -Math.PI / 2; g.add(ground); const road = new THREE.Mesh(new THREE.PlaneGeometry(40, 2.4), F('#a88a5a')); road.rotation.x = -Math.PI / 2; road.position.y = .01; g.add(road);
    const mo = moai(.75, .12); g.add(mo); const teams = []; const cols = ['#ff6f61', '#1f9aa6', '#ffb347']; for (let i = 0; i < 18; i++) { const side = i < 4 ? 0 : i < 8 ? 1 : 2; const p = person(cols[side]); p.userData.side = side; p.userData.k = side === 2 ? i - 8 : i % 4; g.add(p); teams.push(p); }
    const ropes = [0, 1, 2].map(() => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1, 6), F('#e8d090')); g.add(l); return l; });
    const meter = []; for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(.06, .02, .4), MB('#ffffff')); d.position.set(-6 + i * 1.33, .03, 1.6); g.add(d); meter.push(d); }
    scenes.push({ group: g, bg: SKY,
      labels: [{ html: '18 personas', screen: [960, 220], t: .2, t1: 5.0, size: 44, cls: 'big' }, { html: '¡En zigzag!', screen: [960, 220], t: 8.7, t1: 14.8, size: 44 }, { html: '100 m en 40 minutos', screen: [960, 220], t: 14.9, size: 44, cls: 'big' }],
      cam: (t, u) => { const x = lerp(-5, 3, sstep(5, 17, t)); return [V(x + 3, 5.5, 11), V(x, 1.2, 0), 40]; },
      update(t) { const go = t > 5.0; const ph = go ? (t - 5.0) * 1.6 : 0; const rock = go ? Math.sin(ph * Math.PI) * .16 : Math.sin(t * 3) * .02 * (t > 2.6 ? 1 : 0); const adv = go ? -6 + (t - 5.0) * .7 : -6;
        mo.position.set(adv, 0, Math.sin(ph * Math.PI) * .12); mo.userData.piv.rotation.z = rock; mo.rotation.y = rock * .8;
        const head = V(adv, 3.0, 0); const anchors = [V(adv + 1.0, .3, 3.0), V(adv + 1.0, .3, -3.0), V(adv - 3.4, .3, 0)];
        teams.forEach(p => { const s = p.userData.side, k = p.userData.k; const a = anchors[s]; const pull = s < 2 ? (s === 0 ? Math.max(0, Math.sin(ph * Math.PI)) : Math.max(0, -Math.sin(ph * Math.PI))) : .5; p.position.set(a.x + (s < 2 ? .3 + k * .55 : -k * .45), 0, a.z + (s === 0 ? k * .3 + pull * .2 : s === 1 ? -k * .3 - pull * .2 : (k % 2 - .5) * .5)); p.lookAt(head.x, 0, head.z); p.rotateY(Math.PI); p.userData.pose(.75 - pull * .2, t * 4 + k); pop(p, .2 + (s * 4 + k) * .06, t, 1); });
        ropes.forEach((l, i) => { const to = anchors[i].clone(); const mid = head.clone().add(to).multiplyScalar(.5); l.position.copy(mid); l.scale.y = head.distanceTo(to); l.lookAt(to); l.rotateX(Math.PI / 2); l.visible = t > .4; }); } });
  }

  // ---------- 6 · the twist: the shape was the secret ----------
  { const g = new THREE.Group(); lights(g); const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), F('#c8a870')); ground.rotation.x = -Math.PI / 2; g.add(ground);
    const road = moai(1, .18); road.position.set(-3, 0, 0); road.rotation.y = Math.PI / 2; g.add(road); const ahuM = moai(1, 0); ahuM.position.set(3.4, .5, 0); ahuM.rotation.y = Math.PI / 2; g.add(ahuM); const ahu = rbox(3, .5, 2.4, .05, F('#6a5a4e')); ahu.position.set(3.4, .25, 0); g.add(ahu);
    const leanArrow = new THREE.Mesh(new THREE.ConeGeometry(.25, .7, 8), MB(CORAL)); g.add(leanArrow); const baseHi = new THREE.Mesh(new THREE.TorusGeometry(1.1, .06, 8, 40), MB(CORAL)); baseHi.rotation.x = Math.PI / 2; baseHi.position.set(-3, .15, 0); g.add(baseHi);
    const chips = []; for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.TetrahedronGeometry(.1), F(STONE)); c.userData = { a: rnd() * 6.28, v: .6 + rnd() }; g.add(c); chips.push(c); }
    scenes.push({ group: g, bg: SKY, step: ['EL GIRO', 'Su forma era el secreto'],
      labels: [{ html: 'Base ancha', p: V(-3, -.6, 1.2), t: 6.6, t1: 14.0, size: 32 }, { html: 'Inclinado hacia adelante', p: V(-3, 4.6, 0), t: 8.5, t1: 14.0, size: 32 }, { html: 'Tallaban la base al llegar', p: V(3.4, 4.6, 0), t: 15.7, size: 32 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 13.8) / 1.4, 0, 1)); return [V(lerp(-3, 3.4, k), 3.0, lerp(10, 9.5, k)), V(lerp(-3, 3.4, k), 1.8, 0), 40]; },
      update(t) { road.userData.piv.rotation.x = .18 + Math.sin(t * 2.4) * .05 * (t < 13.8 ? 1 : 0); road.userData.piv.rotation.z = Math.sin(t * 2.4) * .12 * (t > 10.9 && t < 13.8 ? 1 : 0); leanArrow.visible = t > 8.5 && t < 14; leanArrow.position.set(-3, 4.0, 1.2); leanArrow.rotation.x = Math.PI / 2;
        baseHi.visible = t > 6.6 && t < 14; const carve = sstep(15.7, 18.0, t); ahuM.userData.piv.rotation.x = lerp(.18, 0, carve); chips.forEach(c => { const a = ((t - 15.7) * c.userData.v) % 1; c.visible = t > 15.7 && t < 18.2; c.position.set(3.4 + Math.cos(c.userData.a) * a * 1.4, .7 + Math.sin(a * Math.PI) * .8, Math.sin(c.userData.a) * a * 1.4); }); } });
  }

  // ---------- 7 · the legend was right ----------
  { const g = new THREE.Group(); lights(g, .6, '#ffb070'); sea(g); const isl = islandMesh(10); isl.position.set(0, -.4, -2); g.add(isl); const ahu = rbox(9, .4, 1.6, .05, F('#6a5a4e')); ahu.position.set(0, .9, -1); g.add(ahu); const row = []; for (let i = 0; i < 7; i++) { const m = moai(.75); m.position.set(-3.6 + i * 1.2, 1.1, -1); g.add(m); row.push(m); }
    scenes.push({ group: g, bg: DUSK, labels: [{ html: 'La leyenda tenía razón', screen: [960, 220], t: .3, size: 46, cls: 'big' }],
      cam: (t, u) => [V(lerp(-3, 3, u), 2.6, 12), V(0, 2.2, -1), 40], update(t) { g.userData.wave(t); } });
  }

  // ---------- 8 · question ----------
  { const g = new THREE.Group(); lights(g); sea(g); const isl = islandMesh(6); isl.position.set(0, -.4, -2); g.add(isl); const m = moai(.9); m.position.set(-1.6, 1.0, -1); g.add(m); const q = text3d('?', 2.2, .45, F(SUN)); q.position.set(1.0, 2.1, -.5); g.add(q);
    scenes.push({ group: g, bg: SKY, cam: (t, u) => [V(lerp(-.5, .5, u), 3.0, lerp(10, 9, u)), V(0, 2.2, -1), 40], update(t) { g.userData.wave(t); const k = popS(1.7, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t) * .4; } });
  }

  // ---------- 9 · closing: silhouettes at sunset ----------
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#ffb070', .25)); const k = new THREE.DirectionalLight('#ff8a50', 1.0); k.position.set(0, 3, -10); g.add(k); sea(g); const row = []; for (let i = 0; i < 5; i++) { const m = moai(.9); m.position.set(-4 + i * 2, .2, 0); m.traverse(o => { if (o.isMesh) o.material = F('#2a1a22'); }); g.add(m); row.push(m); } const sun = new THREE.Mesh(new THREE.CircleGeometry(3.4, 40), MB('#ffe2a0')); sun.position.set(0, 2.6, -30); g.add(sun);
    scenes.push({ group: g, bg: () => 'linear-gradient(180deg, #ff6f61 0%, #ffb347 55%, #ffe2a0 70%, #ff8a65 100%)', cam: (t, u) => [V(0, 1.8, lerp(12, 11, u)), V(0, 3.0, 0), 40], update(t) { g.userData.wave(t); } });
  }

  return {
    theme: 'b8', fonts: ['400 60px "Lilita One"'],
    css: `${fontFace('Lilita One', 'lilita-one/files/lilita-one-latin-400-normal.woff2', 400)}
      body.b8{--tfont:'Lilita One';--chip:${CORAL};--chipt:#fff;--stepbg:${SEA};--stept:${INK};--tcol:#fff;--bar:${SUN};--lblbg:rgba(58,31,42,.82);--accent:${SUN}}
      body.b8 #titlecard .t{font-family:'Lilita One';font-weight:400;font-size:118px;color:#fff;text-shadow:0 6px 0 ${CORAL},0 12px 30px rgba(58,31,42,.5)}
      body.b8 #titlecard .chip{background:${SEA};color:#fff;font-family:'Lilita One';font-weight:400;letter-spacing:1px}
      body.b8 #titlecard .bar{background:linear-gradient(90deg,${CORAL},${SUN});width:calc(400px * var(--k))}
      body.b8 .lbl.box{font-family:'Lilita One';font-weight:400;letter-spacing:.5px;border-radius:14px;border:2px solid ${SUN}}
      body.b8 .lbl.big{font-family:'Lilita One';font-weight:400;background:${CORAL};color:#fff;border-radius:18px;padding:8px 30px 12px;box-shadow:0 6px 0 ${INK}}
      body.b8 #stept{font-family:'Lilita One';font-weight:400;color:#fff;text-shadow:0 3px 0 ${INK}}
      body.b8 #tagline span{font-family:'Lilita One';font-weight:400;font-size:76px;color:#fff;text-shadow:0 5px 0 ${INK}}`,
    title: { chip: 'HISTORIA', text: '¿Cómo caminaron<br>los moáis?', layout: 'left', hold: 5.4 },
    tagline: 'Detrás de cada gigante de piedra,<br>hay un pueblo que pensó en grande.', scenes };
}
