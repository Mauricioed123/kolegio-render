// M05 · ¿Cómo funciona la red eléctrica? — "night grid" style: deep navy, glowing city lights, electric yellow/cyan lines, Chile map
import common from './m_common.js';
export default async function (A) {
  const { THREE, scene, envTex, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, M, MB, rbox, text3d, sprite } = A;
  const { GT, pop, textTex, cross, check, smoke, BG } = common(A);
  scene.environment = envTex;
  const NAVY = '#06122b', ELEC = '#ffd23a', CY = '#4fd8ff', RED = '#ff4a4a', INK = '#e8f1ff';
  const NIGHT = () => 'radial-gradient(ellipse at 50% 30%, #12285a 0%, #06122b 60%, #020611 100%)';
  const lights = (g, amb = .35) => { g.add(new THREE.AmbientLight('#7f9cff', amb)); const k = new THREE.DirectionalLight('#bcd0ff', 1.2); k.position.set(-4, 8, 6); g.add(k); const r = new THREE.DirectionalLight(CY, .5); r.position.set(6, 3, -4); g.add(r); };
  const scenes = [];
  // Chile outline (lat, lon), width exaggerated ×3
  const coast = [[-17.5, -70.37], [-18.48, -70.33], [-19.6, -70.2], [-20.2, -70.15], [-21.0, -70.15], [-22.1, -70.22], [-23.1, -70.45], [-23.65, -70.4], [-24.6, -70.55], [-25.4, -70.48], [-26.35, -70.65], [-27.1, -70.95], [-28.0, -71.15], [-29.0, -71.5], [-29.9, -71.35], [-30.6, -71.7], [-31.6, -71.55], [-32.5, -71.45], [-33.0, -71.65], [-33.9, -71.85], [-34.6, -72.05], [-35.4, -72.45], [-36.2, -72.8], [-36.8, -73.15], [-37.6, -73.65], [-38.5, -73.5], [-39.4, -73.2], [-40.2, -73.7], [-41.0, -73.85], [-41.8, -73.9], [-42.6, -74.2], [-43.4, -74.1], [-43.8, -73.9], [-44.6, -74.6], [-45.5, -74.7], [-46.6, -75.6], [-47.5, -74.8], [-48.5, -75.5], [-49.5, -75.6], [-50.5, -75.3], [-51.5, -75.0], [-52.5, -74.5], [-53.2, -73.4], [-53.8, -72.2], [-54.5, -71.0], [-55.0, -69.7], [-55.2, -68.6]];
  const border = [[-52.65, -68.6], [-52.2, -69.4], [-52.0, -71.9], [-51.0, -72.3], [-50.0, -73.4], [-49.0, -73.1], [-48.0, -72.5], [-47.0, -72.0], [-46.0, -71.7], [-45.0, -71.6], [-44.0, -71.8], [-43.0, -71.8], [-42.0, -71.7], [-41.0, -71.9], [-40.0, -71.7], [-39.0, -71.3], [-38.0, -71.1], [-37.0, -71.1], [-36.0, -70.6], [-35.0, -70.3], [-34.0, -70.0], [-33.0, -70.05], [-32.0, -70.3], [-31.0, -70.3], [-30.0, -69.9], [-29.0, -69.9], [-28.0, -69.0], [-27.0, -68.6], [-26.0, -68.4], [-25.0, -68.5], [-24.0, -67.3], [-23.0, -67.1], [-22.0, -68.1], [-21.0, -68.5], [-20.0, -68.6], [-19.0, -68.9], [-18.4, -69.1], [-17.5, -69.5]];
  const K = .34, LON0 = -71.0, LAT0 = -36.0; const P2 = (la, lo) => [(lo - LON0) * K * Math.cos(la * Math.PI / 180), (la - LAT0) * K];
  const poly = [...coast, ...border].map(([la, lo]) => P2(la, lo));
  function inside(x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; }
  const cities = [[-33.45, -70.65, 9], [-33.05, -71.6, 4], [-36.8, -73.05, 4], [-23.65, -70.4, 3], [-18.48, -70.3, 2], [-20.2, -70.15, 2], [-29.9, -71.25, 3], [-38.73, -72.6, 3], [-41.47, -72.94, 2], [-39.8, -73.2, 2], [-35.4, -71.65, 2], [-34.2, -70.75, 2], [-27.37, -70.33, 2], [-28.57, -70.76, 1], [-45.57, -72.07, 1], [-53.16, -70.91, 2], [-22.46, -68.93, 2]];
  function chileMap() { const g = new THREE.Group(); const sh = new THREE.Shape(); poly.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const land = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .15, bevelEnabled: false }), M('#14264d', { roughness: .7, metalness: .2 })); g.add(land);
    const edge = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...poly, poly[0]].map(([x, y]) => V(x, y, .16))), new THREE.LineBasicMaterial({ color: '#4f7bd8', transparent: true, opacity: .8 })); g.add(edge);
    const pts = []; cities.forEach(([la, lo, w]) => { const [cx, cy] = P2(la, lo); for (let i = 0; i < w * 14; i++) { const r = Math.sqrt(rnd()) * .2 * Math.sqrt(w), a = rnd() * 6.28; const x = cx + Math.cos(a) * r * .6, y = cy + Math.sin(a) * r; if (inside(x, y)) pts.push([x, y, la]); } }); for (let i = 0; i < 260; i++) { const y = lerp(-55, -17.6, rnd()); const [x0, yy] = P2(y, -71 + (rnd() - .5) * 4.5); if (inside(x0, yy)) pts.push([x0, yy, y]); }
    const N = pts.length, inst = new THREE.InstancedMesh(new THREE.SphereGeometry(.03, 6, 4), MB('#ffffff'), N); const m4 = new THREE.Matrix4(); pts.forEach(([x, y], i) => { m4.makeTranslation(x, y, .2); inst.setMatrixAt(i, m4); inst.setColorAt(i, new THREE.Color(ELEC)); }); g.add(inst);
    const glows = cities.filter(c => c[2] >= 3).map(([la, lo, w]) => { const [x, y] = P2(la, lo); const s = sprite(GT, '#ffcf6a', .6 + w * .18, .6); s.position.set(x, y, .3); s.userData.la = la; g.add(s); return s; });
    const cOn = new THREE.Color(ELEC), cOff = new THREE.Color('#1a2a4c');
    g.userData = { inst, pts, glows, set: f => { pts.forEach(([x, y, la], i) => { const on = f(la, i); inst.setColorAt(i, on ? cOn : cOff); }); inst.instanceColor.needsUpdate = true; glows.forEach(s => s.material.opacity = f(s.userData.la, -1) ? .6 : 0); } };
    return g; }
  const out = (la, t, t0) => !(la <= -17.5 && la >= -41.8 && t > t0 + (Math.abs(la + 29) * .012)); // blackout from Arica to Los Lagos
  function tower(s = 1) { const g = new THREE.Group(); const m = M('#8fa6c8', { metalness: .7, roughness: .4 }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.04 * s, .08 * s, 6 * s, 6), m); l.position.set(x * .35 * s, 3 * s, z * .35 * s); l.rotation.z = -x * .06; l.rotation.x = z * .06; g.add(l); }); [3.8, 5.0].forEach(y => { const a = new THREE.Mesh(new THREE.BoxGeometry(2.6 * s, .08 * s, .08 * s), m); a.position.y = y * s; g.add(a); }); for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(.04 * s, .9 * s, .04 * s), m); d.position.set(0, (1 + i * .8) * s, .35 * s); d.rotation.z = i % 2 ? .6 : -.6; g.add(d); } return g; }
  function flowLine(pts, col = ELEC, n = 30) { const c = new THREE.CatmullRomCurve3(pts); const g = new THREE.Group(); const w = new THREE.Mesh(new THREE.TubeGeometry(c, 120, .025, 6), MB('#3a4f78')); g.add(w); const ps = []; for (let i = 0; i < n; i++) { const s = sprite(GT, col, .35, .9); s.userData.o = i / n; g.add(s); ps.push(s); } g.userData = { c, ps, wire: w, set: (t, on, sp = .25) => ps.forEach(s => { s.visible = on > .02; s.material.opacity = on * .9; s.position.copy(c.getPointAt((t * sp + s.userData.o) % 1)); }) }; return g; }
  function house(s = 1, lit = true) { const g = new THREE.Group(); const b = rbox(1.6 * s, 1.2 * s, 1.4 * s, .06, M('#2a3d66', { roughness: .7 })); b.position.y = .6 * s; g.add(b); const r = new THREE.Mesh(new THREE.ConeGeometry(1.25 * s, .8 * s, 4), M('#1c2a4a', { roughness: .7 })); r.position.y = 1.6 * s; r.rotation.y = Math.PI / 4; g.add(r); const w = new THREE.Mesh(new THREE.PlaneGeometry(.45 * s, .45 * s), MB(ELEC)); w.position.set(.35 * s, .7 * s, .71 * s + .03); g.add(w); const w2 = w.clone(); w2.material = w.material; w2.position.x = -.35 * s; g.add(w2); g.userData.win = w.material; return g; }
  function kettle(s = 1) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.35 * s, .45 * s, .7 * s, 20), M('#dfe6f2', { metalness: .8, roughness: .2 })); b.position.y = .35 * s; g.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(.22 * s, .05 * s, 8, 16, Math.PI), M('#2a2a2a')); h.position.set(-.38 * s, .45 * s, 0); h.rotation.z = Math.PI / 2; g.add(h); const sp = new THREE.Mesh(new THREE.CylinderGeometry(.05 * s, .09 * s, .35 * s, 10), M('#dfe6f2', { metalness: .8 })); sp.position.set(.42 * s, .5 * s, 0); sp.rotation.z = -.8; g.add(sp); return g; }

  // ---------- 0 · 25 Feb 2025: Chile goes dark ----------
  { const g = new THREE.Group(); lights(g); const map = chileMap(); g.add(map);
    const tl = new THREE.Group(); const box = rbox(.7, 2.0, .6, .12, M('#1a1f2a', { roughness: .5 })); tl.add(box); const lamps = ['#ff3b3b', '#ffcc2a', '#3bff7a'].map((c, i) => { const l = new THREE.Mesh(new THREE.CircleGeometry(.2, 24), MB(c)); l.position.set(0, .6 - i * .6, .38); tl.add(l); return l; }); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 3, 8), M('#3a4458')); pole.position.y = -2.4; tl.add(pole); tl.position.set(-6.2, .6, 0); g.add(tl);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(.7, 32, 24), MB('#f2f0d8')); moon.position.set(5.6, 4.6, -1); g.add(moon);
    scenes.push({ group: g, bg: NIGHT,
      labels: [{ html: '25 de febrero de 2025', screen: [1560, 240], t: .4, t1: 9.0, size: 40 }, { html: '15:16', screen: [1560, 330], t: 4.2, t1: 9.0, size: 60, cls: 'big' }, { html: 'Arica', p: V(1.6, P2(-18.5, -70)[1], 0), t: 6.4, t1: 15.0, size: 28 }, { html: 'Los Lagos', p: V(2.8, P2(-41.5, -72)[1], 0), t: 7.0, t1: 15.0, size: 28 },
        { html: '', screen: [1560, 520], t: 15.8, size: 64, cls: 'big' }, { html: 'Toque de queda', p: V(5.6, 3.3, -1), t: 19.5, size: 34 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 5.6) / 2.2, 0, 1)); return [V(0, lerp(-1, -.3, k), lerp(9, 22, k)), V(0, lerp(-1, -.1, k), 0), 40]; },
      update(t) { map.userData.set(la => out(la, t, 9.6)); lamps.forEach((l, i) => l.material.color.set(t > 9.8 ? '#20242c' : ['#ff3b3b', '#ffcc2a', '#3bff7a'][i] && (Math.floor(t / 1.5) % 3 === i ? ['#ff3b3b', '#ffcc2a', '#3bff7a'][i] : '#3a2a2a'))); pop(tl, 12.0, t); pop(moon, 19.3, t);
        this.lbls[4].el.innerHTML = Math.round(sstep(15.8, 17.6, t) * 19) + ' millones<span class="s">de personas sin luz</span>'; } });
  }

  // ---------- 1 · the line between Vallenar and Coquimbo: no real fault ----------
  { const g = new THREE.Group(); lights(g, .4); const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 60, 80, 40), M('#2a2236', { roughness: .95, flatShading: true })); { const p = ground.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * .2) * .8 + Math.cos(p.getY(i) * .25) * .6); ground.geometry.computeVertexNormals(); } ground.rotation.x = -Math.PI / 2; ground.position.y = -.4; g.add(ground);
    const tws = []; for (let i = 0; i < 6; i++) { const tw = tower(1); tw.position.set(-14 + i * 6, 0, -i * .8); g.add(tw); tws.push(tw); } const lines = [-1.2, 0, 1.2].map(dx => flowLine(tws.map(tw => V(tw.position.x + dx, 5.0, tw.position.z)), ELEC, 24)); lines.forEach(l => g.add(l));
    const cab = new THREE.Group(); const cb = rbox(1.6, 2.2, 1.0, .08, M('#c8d0dc', { metalness: .5, roughness: .4 })); cb.position.y = 1.1; cab.add(cb); const sw = new THREE.Group(); const lever = rbox(.16, .9, .16, .05, MB(RED)); lever.position.y = .45; sw.add(lever); sw.position.set(0, 1.2, .55); cab.add(sw); const lamp = sprite(GT, RED, 1.2, 0); lamp.position.set(0, 2.5, .6); cab.add(lamp); cab.position.set(2.5, 0, 3); g.add(cab);
    const spark = sprite(GT, '#ffffff', 1.4, 0); spark.position.set(2.5, 1.7, 3.7); g.add(spark);
    const q = text3d('?', 1.6, .35, M(ELEC, { emissive: ELEC, emissiveIntensity: .4 })); q.position.set(-1.0, 3.0, 3); g.add(q);
    scenes.push({ group: g, bg: () => 'linear-gradient(180deg, #0a1636 0%, #1a1430 100%)',
      labels: [{ html: 'Entre Vallenar y Coquimbo', screen: [960, 220], t: 6.3, t1: 9.4, size: 40 }, { html: '<span style="color:#7cff9a">Sin falla real</span>', p: V(-4, 6.4, 0), t: 7.4, t1: 9.4, size: 36 }, { html: 'Protección', p: V(2.5, 3.6, 3), t: 9.7, t1: 14.0, size: 32 }, { html: 'Un solo error', screen: [960, 220], t: 14.2, t1: 17.4, size: 46 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 9.2) / 1.6, 0, 1)); return [V(lerp(-6, 1.0, k), lerp(4.0, 3.0, k), lerp(14, 9.5, k)), V(lerp(-2, 1.6, k), lerp(4.2, 2.0, k), lerp(0, 2, k)), 42]; },
      update(t) { const off = t > 11.0; lines.forEach(l => l.userData.set(t, off ? 0 : 1, .2)); sw.rotation.x = off ? -1.2 * sstep(11.0, 11.2, t) : 0; lamp.material.opacity = off ? (Math.floor(t * 4) % 2 ? .9 : .2) : 0; spark.material.opacity = sstep(11.0, 11.1, t) * (1 - sstep(11.2, 11.8, t)); const kq = popS(17.4, t); q.visible = kq > .001; q.scale.setScalar(Math.max(.001, kq)); q.rotation.y = Math.sin(t) * .5; } });
  }

  // ---------- 2 · no tank: produced the instant you use it ----------
  { const g = new THREE.Group(); lights(g, .5);
    const tank = new THREE.Group(); const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 3, 40, 1, true), M('#bcd6ff', { transparent: true, opacity: .25, roughness: .05, side: THREE.DoubleSide, depthWrite: false })); glass.position.y = 1.5; tank.add(glass); const water = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 1, 40), M('#3a8bff', { transparent: true, opacity: .75, roughness: .1 })); water.geometry.translate(0, .5, 0); tank.add(water); const bt = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, .15, 40), M('#8fa6c8', { metalness: .6 })); tank.add(bt); tank.position.set(-3.8, -.8, 0); g.add(tank); const tx = cross(RED, 1.1); tx.position.set(-3.8, .8, 1.6); g.add(tx);
    const gen = new THREE.Group(); const gb = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 1.4, 32), M('#8fa6c8', { metalness: .7, roughness: .3 })); gb.rotation.z = Math.PI / 2; gen.add(gb); const fan = new THREE.Group(); for (let i = 0; i < 4; i++) { const bl = rbox(.25, 1.2, .05, .06, M('#dfe6f2', { metalness: .6 })); bl.position.y = .6; const p = new THREE.Group(); p.add(bl); p.rotation.x = i * Math.PI / 2; fan.add(p); } fan.position.x = -.85; fan.rotation.y = Math.PI / 2; gen.add(fan); gen.position.set(1.6, .4, 0); g.add(gen);
    const bulb = new THREE.Group(); const gl = new THREE.Mesh(new THREE.SphereGeometry(.6, 24, 16), M('#fff6c0', { emissive: ELEC, emissiveIntensity: 0, transparent: true, opacity: .9 })); bulb.add(gl); const base = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .5, 16), M('#8fa6c8', { metalness: 1 })); base.position.y = -.75; bulb.add(base); bulb.position.set(5.2, 1.0, 0); g.add(bulb); const bglow = sprite(GT, ELEC, 3, 0); bglow.position.copy(bulb.position); g.add(bglow);
    const wire = flowLine([V(2.4, .4, 0), V(3.6, .0, 0), V(5.2, .25, 0)], ELEC, 12); g.add(wire);
    scenes.push({ group: g, bg: NIGHT,
      labels: [{ html: '¿Se guarda como el agua?', p: V(-3.8, 3.4, 0), t: 3.3, t1: 8.0, size: 34 }, { html: 'Se produce al instante', screen: [960, 220], t: 9.7, size: 44 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 8.0) / 1.4, 0, 1)); return [V(lerp(-2.4, 2.6, k), 1.6, lerp(10, 9, k)), V(lerp(-2.4, 2.8, k), .6, 0), 40]; },
      update(t) { water.scale.y = Math.max(.001, sstep(1.0, 6.0, t) * 2.6); pop(tx, 8.2, t); const on = sstep(9.6, 10.0, t); fan.rotation.x = t * 10 * on; wire.userData.set(t, on, 1.6); gl.material.emissiveIntensity = on; bglow.material.opacity = on * .7; pop(gen, 8.4, t); pop(bulb, 8.6, t); } });
  }

  // ---------- 3 · the journey: plants → towers → transformer → plug ----------
  { const g = new THREE.Group(); lights(g, .45); const fl = new THREE.Mesh(new THREE.PlaneGeometry(120, 40), M('#0f1d3c', { roughness: .9 })); fl.rotation.x = -Math.PI / 2; g.add(fl);
    const dam = new THREE.Group(); const wall = rbox(4, 2.6, .8, .1, M('#8a96ad', { roughness: .8 })); wall.position.y = 1.3; dam.add(wall); const res = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), M('#2a6bd8', { roughness: .1, metalness: .3 })); res.rotation.x = -Math.PI / 2; res.position.set(0, 2.2, -1.9); dam.add(res); const fall = smoke(16, '#9fd0ff', -2.2, 1.6, .5); fall.position.set(0, 2.2, .5); dam.add(fall); dam.position.set(-8, 0, 0); g.add(dam);
    const wind = new THREE.Group(); const mast = new THREE.Mesh(new THREE.CylinderGeometry(.08, .16, 5, 12), M('#e8eef8', { roughness: .4 })); mast.position.y = 2.5; wind.add(mast); const rot = new THREE.Group(); for (let i = 0; i < 3; i++) { const bl = rbox(.25, 2.2, .06, .1, M('#f2f6fc', { roughness: .4 })); bl.position.y = 1.1; const p = new THREE.Group(); p.add(bl); p.rotation.z = i * 2.094; rot.add(p); } rot.position.set(0, 5, .2); wind.add(rot); wind.position.set(-3.4, 0, 0); g.add(wind);
    const solar = new THREE.Group(); for (let i = 0; i < 6; i++) { const pnl = rbox(1.1, .05, .7, .02, M('#1a3a8a', { metalness: .8, roughness: .2 })); pnl.position.set((i % 3) * 1.2 - 1.2, .6, Math.floor(i / 3) * 1.0); pnl.rotation.x = -.5; solar.add(pnl); } solar.position.set(.6, 0, 0); g.add(solar);
    const tws = []; for (let i = 0; i < 4; i++) { const tw = tower(.9); tw.position.set(5 + i * 4.2, 0, -1); g.add(tw); tws.push(tw); } const line = flowLine([V(1.8, .8, 0), V(5, 4.5, -1), V(9.2, 4.5, -1), V(13.4, 4.5, -1), V(17.6, 4.5, -1), V(20.4, 1.6, 0)], ELEC, 30); g.add(line);
    const trf = rbox(1.4, 1.6, 1.2, .08, M('#5a6a88', { metalness: .5 })); trf.position.set(20.6, .8, 0); g.add(trf); const hs = house(1.1); hs.position.set(23.6, 0, 0); g.add(hs); const line2 = flowLine([V(21.3, 1.2, 0), V(23.0, 1.0, .8)], ELEC, 8); g.add(line2);
    scenes.push({ group: g, bg: NIGHT, step: ['EL VIAJE', 'De la central a tu casa'],
      labels: [{ html: 'Agua', p: V(-8, 3.6, 0), t: 1.9, t1: 9.0, size: 30 }, { html: 'Viento', p: V(-3.4, 6.8, 0), t: 3.3, t1: 9.0, size: 30 }, { html: 'Sol', p: V(.6, 2.0, 0), t: 6.0, t1: 9.0, size: 30 }, { html: '500.000 volts', p: V(11.3, 6.2, -1), t: 13.9, t1: 15.6, size: 38, cls: 'big' }, { html: 'Transformador', p: V(20.6, 2.6, 0), t: 16.7, size: 28 }, { html: 'Tu enchufe', p: V(23.6, 3.0, 0), t: 18.3, size: 28 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 9.0) / 7.5, 0, 1)); return [V(lerp(-3.6, 21.6, k), lerp(3.4, 3.0, k), lerp(12, 9, k)), V(lerp(-3.6, 21.6, k), lerp(2.2, 1.6, k), 0), 42]; },
      update(t) { fall.userData.set(t, 1, .9); rot.rotation.z = t * 1.6; line.userData.set(t, sstep(9.2, 9.8, t), .18); line2.userData.set(t, sstep(16, 16.5, t), .6); } });
  }

  // ---------- 4 · the balance ----------
  { const g = new THREE.Group(); lights(g, .5); const sm = M('#c8d4ea', { metalness: .8, roughness: .25 });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.12, .3, 4, 16), sm); post.position.y = 2; g.add(post); const beam = new THREE.Group(); beam.position.y = 4.0; g.add(beam); const bm = rbox(8, .16, .2, .06, sm); beam.add(bm);
    const pans = [-1, 1].map(k => { const p = new THREE.Group(); const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.3, .15, 32), sm); p.add(plate); [0, 1, 2].forEach(i => { const a = i * 2.094; const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(Math.cos(a) * 1.4, .05, Math.sin(a) * 1.4), V(0, 2.1, 0)]), new THREE.LineBasicMaterial({ color: '#c8d4ea' })); p.add(l); }); p.userData.k = k; g.add(p); return p; });
    const plant = new THREE.Group(); const pb = rbox(1.4, .9, 1.0, .06, M('#5a6a88', { metalness: .4 })); pb.position.y = .5; plant.add(pb); const ch = new THREE.Mesh(new THREE.CylinderGeometry(.18, .24, 1.2, 12), M('#7a8aa8')); ch.position.set(.4, 1.4, 0); plant.add(ch); pans[0].add(plant);
    const plant2 = plant.clone(); plant2.position.x = .0; plant2.scale.setScalar(.7); pans[0].add(plant2);
    const hs = house(.6); pans[1].add(hs); const ks = []; for (let i = 0; i < 6; i++) { const k = kettle(.5); k.position.set((i % 3 - 1) * .7, .1, Math.floor(i / 3) * .6 - .3); pans[1].add(k); ks.push(k); }
    scenes.push({ group: g, bg: NIGHT, step: ['EL SECRETO', 'Siempre en equilibrio'],
      labels: [{ html: 'Producción', p: V(-4, .6, 0), t: 2.6, size: 34 }, { html: 'Consumo', p: V(4, .6, 0), t: 3.4, size: 34 }, { html: 'La hora de la once', screen: [960, 220], t: 9.2, t1: 12.8, size: 42 }, { html: 'Responden al instante', screen: [960, 220], t: 12.9, size: 42 }],
      cam: (t, u) => [V(lerp(-.6, .6, u), 3.0, lerp(12.5, 11.5, u)), V(0, 2.4, 0), 40],
      update(t) { const tilt = sstep(10.0, 11.2, t) * .14 * (1 - sstep(12.9, 13.8, t)) + Math.sin(t * 2) * .004; beam.rotation.z = -tilt; pans.forEach(p => { const k = p.userData.k; p.position.set(k * 3.8 * Math.cos(tilt), 4.0 - k * 3.8 * Math.sin(tilt) - 2.1, 0); }); ks.forEach((k, i) => { const kk = popS(9.6 + i * .2, t); k.visible = kk > .001; k.scale.setScalar(Math.max(.001, kk) * .5 / .5); }); pop(plant2, 12.9, t, .7); } });
  }

  // ---------- 5 · that day: flow from the north stops → dominoes ----------
  { const g = new THREE.Group(); lights(g); const map = chileMap(); map.position.set(-3, 0, 0); g.add(map);
    const spine = flowLine([P2(-18.5, -69.8), P2(-22.5, -69.4), P2(-26, -70), P2(-28.6, -70.6), P2(-31, -71), P2(-33.4, -70.9), P2(-37, -72.2), P2(-40.5, -72.8)].map(([x, y]) => V(x - 3, y, .35)), ELEC, 40); g.add(spine);
    const suns = []; for (let i = 0; i < 4; i++) { const s = sprite(GT, '#ffe08a', .8, .8); const [x, y] = P2(-20 - i * 1.6, -69.5); s.position.set(x - 3, y, .4); g.add(s); suns.push(s); }
    const brk = cross(RED, .5); const [bx, by] = P2(-29.2, -70.9); brk.position.set(bx - 3, by, .6); g.add(brk);
    const dom = []; for (let i = 0; i < 12; i++) { const d = rbox(.3, 1.4, .8, .05, M(i % 2 ? '#4fd8ff' : '#ffd23a', { roughness: .4 })); d.geometry.translate(0, .7, 0); d.position.set(2.0 + i * .62, -2.6, 0); d.rotation.y = 0; g.add(d); dom.push(d); }
    scenes.push({ group: g, bg: NIGHT, step: ['ESE DÍA', 'Efecto dominó'],
      labels: [{ html: 'Energía solar del norte', p: V(P2(-21, -69)[0] - .5, P2(-21, -69)[1], 0), t: 3.8, t1: 10.2, size: 30 }, { html: '<span style="color:#ff6a6a">¡Corte!</span>', p: V(bx - 1, by - .8, .6), t: 7.7, t1: 13.8, size: 34 }, { html: 'Como fichas de dominó', p: V(5.4, .4, 0), t: 14.0, size: 32 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 13.2) / 1.6, 0, 1)); return [V(lerp(-3, 3.4, k), lerp(1.5, -1.6, k), lerp(14, 9, k)), V(lerp(-3, 4.2, k), lerp(1.5, -1.8, k), 0), 40]; },
      update(t) { const stop = t > 7.7; spine.userData.set(t, 1, .12); spine.userData.ps.forEach(s => { const p = s.position.y; if (stop && p < by) s.visible = false; }); pop(brk, 7.7, t, .5); suns.forEach((s, i) => s.material.opacity = .6 + .2 * Math.sin(t * 2 + i));
        map.userData.set(la => out(la, t, 10.5)); dom.forEach((d, i) => { d.rotation.z = -1.25 * easeIO(sstep(14.0 + i * .28, 14.4 + i * .28, t)); }); } });
  }

  // ---------- 6 · restarting a country, piece by piece ----------
  { const g = new THREE.Group(); lights(g); const map = chileMap(); map.position.set(2.2, 0, 0); g.add(map);
    const car = new THREE.Group(); const cb = rbox(2.6, .7, 1.2, .25, M('#ff5a5f', { metalness: .5, roughness: .3 })); cb.position.y = .6; car.add(cb); const cab = rbox(1.4, .55, 1.05, .22, M('#9fd6ff', { roughness: .1 })); cab.position.set(-.1, 1.1, 0); car.add(cab); [-.85, .85].forEach(x => [-.55, .55].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .18, 20), M('#15171f')); w.rotation.x = Math.PI / 2; w.position.set(x, .28, z); car.add(w); }));
    const bat = new THREE.Group(); const bb = rbox(.9, .6, .5, .06, M('#2a2a32')); bat.add(bb); [-.22, .22].forEach((x, i) => { const tm = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .15, 12), MB(i ? RED : '#4fd8ff')); tm.position.set(x, .36, 0); bat.add(tm); }); bat.position.set(.3, 2.2, 0); car.add(bat); car.position.set(-5.6, -1.2, 0); g.add(car);
    const zones = [[-33.4, -36.5], [-36.5, -39.5], [-30, -33.4], [-39.5, -41.8], [-25, -30], [-17.5, -25]]; const zT = zones.map((z, i) => 12.3 + i * 1.0);
    const sun = new THREE.Mesh(new THREE.SphereGeometry(.6, 24, 16), MB('#ffe08a')); sun.position.set(-5.4, 4.2, -1); g.add(sun); const mn = new THREE.Mesh(new THREE.SphereGeometry(.55, 24, 16), MB('#f2f0d8')); mn.position.set(-5.4, 4.2, -1); g.add(mn);
    scenes.push({ group: g, bg: NIGHT, step: ['VOLVER A ENCENDER', 'No es apretar un botón'],
      labels: [{ html: 'Como un auto necesita batería', p: V(-5.6, 3.2, 0), t: 6.7, t1: 12.0, size: 30 }, { html: 'Arranque autónomo', p: V(P2(-34.5, -71)[0] + 4, P2(-34.5, -71)[1], 0), t: 8.8, t1: 12.2, size: 30 }, { html: 'Por partes, con cuidado', screen: [1500, 300], t: 12.3, t1: 18.4, size: 38 }, { html: 'Noche o día siguiente', p: V(-5.4, 5.4, -1), t: 18.6, size: 32 }],
      cam: (t, u) => [V(lerp(-1.4, -.6, u), lerp(0, -.3, u), lerp(22, 21, u)), V(-1.2, -.1, 0), 40],
      update(t) { pop(car, 6.5, t); pop(bat, 7.0, t); map.userData.set(la => { if (la > -17.5 || la < -41.8) return true; const z = zones.findIndex(([a, b]) => la <= a && la > b); const blackStart = Math.abs(la + 35) < .4 && t > 9.4; return blackStart || (z >= 0 && t > zT[z]); }); const ms = sstep(18.6, 19.6, t); mn.visible = ms > .01 && ms < .99 || t > 18.6; mn.scale.setScalar(Math.max(.001, popS(18.4, t))); sun.visible = false; } });
  }

  // ---------- 7 · the future: storing sunshine ----------
  { const g = new THREE.Group(); lights(g, .55); const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), M('#1c2c4a', { roughness: .9 })); fl.rotation.x = -Math.PI / 2; g.add(fl);
    const bats = []; for (let i = 0; i < 4; i++) { const c = new THREE.Group(); const box = rbox(2.2, 1.6, 1.2, .06, M('#e8eef8', { roughness: .4 })); box.position.y = .8; c.add(box); const lvl = new THREE.Mesh(new THREE.BoxGeometry(1.6, .2, .05), MB('#3bff7a')); lvl.geometry.translate(.8, 0, 0); lvl.position.set(-.8, .9, .63); c.add(lvl); c.userData.lvl = lvl; c.position.set(-3.6 + i * 2.5, 0, 0); g.add(c); bats.push(c); }
    const sky = new THREE.Group(); g.add(sky); const sun = new THREE.Mesh(new THREE.SphereGeometry(.8, 24, 16), MB('#ffd23a')); const moon = new THREE.Mesh(new THREE.SphereGeometry(.6, 24, 16), MB('#f2f0d8')); sky.add(sun, moon);
    scenes.push({ group: g, bg: (t) => { const d = 1 - sstep(4.6, 5.6, t); return d > .5 ? 'linear-gradient(180deg, #3a7bd5 0%, #9fd0ff 100%)' : NIGHT(); }, step: ['EL FUTURO', 'Guardar energía'],
      labels: [{ html: 'De día: cargan', screen: [960, 220], t: 2.3, t1: 5.2, size: 40 }, { html: 'De noche: entregan', screen: [960, 220], t: 5.4, size: 40 }],
      cam: (t, u) => [V(lerp(-.5, .5, u), 3.0, lerp(10, 9, u)), V(0, 1.6, 0), 40],
      update(t) { const a = sstep(.5, 6.5, t) * Math.PI; sun.position.set(-5 * Math.cos(a), 1 + 4 * Math.sin(a), -4); moon.position.set(5 * Math.cos(a), 1 + 4 * Math.sin(a) * -1 + (a > 1.6 ? 8 * Math.sin(a - 1.6) : 0) - 0, -4); moon.visible = t > 4.8; moon.position.set(lerp(5, 0, sstep(4.8, 7, t)), lerp(1, 4.6, sstep(4.8, 7, t)), -4); sun.visible = t < 5.6;
        const lv = sstep(1.0, 4.8, t) * (1 - sstep(5.6, 7.4, t) * .7); bats.forEach((b, i) => { b.userData.lvl.scale.x = Math.max(.02, lv); b.userData.lvl.material.color.set(lv < .5 ? ELEC : '#3bff7a'); }); } });
  }

  // ---------- 8 · question: design a safer grid ----------
  { const g = new THREE.Group(); lights(g); const nodes = []; for (let i = 0; i < 14; i++) { const n = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), MB(i % 4 ? CY : ELEC)); n.position.set((rnd() - .5) * 11, (rnd() - .5) * 5 + 1, (rnd() - .5) * 2); g.add(n); nodes.push(n); }
    const edges = []; nodes.forEach((a, i) => nodes.forEach((b, j) => { if (j > i && a.position.distanceTo(b.position) < 3.6) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a.position, b.position]), new THREE.LineBasicMaterial({ color: '#4f7bd8', transparent: true, opacity: .7 })); g.add(l); edges.push(l); } }));
    const q = text3d('?', 2.0, .4, M(ELEC, { emissive: ELEC, emissiveIntensity: .4 })); q.position.set(-.7, -.2, 2); g.add(q);
    scenes.push({ group: g, bg: NIGHT, cam: (t, u) => [V(lerp(-.6, .6, u), 1.2, lerp(11, 10, u)), V(0, 1.0, 0), 40],
      update(t) { nodes.forEach((n, i) => n.scale.setScalar(1 + .3 * Math.sin(t * 3 + i))); edges.forEach((e, i) => e.material.opacity = .4 + .4 * Math.sin(t * 2 + i)); const k = popS(4.6, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t) * .5; } });
  }

  // ---------- 9 · closing: a window lights up ----------
  { const g = new THREE.Group(); lights(g, .45); const fl = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), M('#0f1d3c', { roughness: .9 })); fl.rotation.x = -Math.PI / 2; g.add(fl);
    const hs = house(1.6); hs.position.set(2.6, 0, 0); g.add(hs); const tws = []; for (let i = 0; i < 3; i++) { const tw = tower(.8); tw.position.set(-9 + i * 4, 0, -2); g.add(tw); tws.push(tw); } const line = flowLine([V(-9, 4, -2), V(-5, 4, -2), V(-1, 4, -2), V(1.6, 1.8, .6)], ELEC, 20); g.add(line);
    scenes.push({ group: g, bg: NIGHT, cam: (t, u) => [V(lerp(-1, .6, u), 2.0, lerp(11, 9.5, u)), V(-.6, 2.6, 0), 40],
      update(t) { const on = sstep(.6, .9, t); line.userData.set(t, on, .5); hs.userData.win.color.set(on > .5 ? ELEC : '#1a2238'); } });
  }

  return {
    theme: 'm5', fonts: ['400 60px "Anton"', '900 60px "Fira Sans"', '800 40px "Fira Sans"'],
    css: `body.m5{--tfont:'Fira Sans';--chip:${ELEC};--chipt:${NAVY};--stepbg:${CY};--stept:${NAVY};--tcol:#fff;--bar:${ELEC};--lblbg:rgba(6,18,43,.85);--accent:${ELEC}}
      body.m5 #titlecard .t{font-weight:900;font-size:108px;color:#fff;text-shadow:0 0 24px rgba(255,210,58,.45)}
      body.m5 #titlecard .chip{background:${ELEC};color:${NAVY}}
      body.m5 #titlecard .bar{background:linear-gradient(90deg,${ELEC},${CY});width:calc(420px * var(--k))}
      body.m5 .lbl.box{border:2px solid ${ELEC};box-shadow:0 0 18px rgba(255,210,58,.3)}
      body.m5 .lbl.big{font-family:Anton;font-weight:400;font-size:64px;color:${ELEC};background:rgba(6,18,43,.85);border:3px solid ${ELEC};border-radius:16px;padding:6px 26px 10px;letter-spacing:1px}
      body.m5 .lbl.big .s{display:block;font-family:'Fira Sans';font-size:26px;color:#cfe0ff}
      body.m5 #stept{font-weight:900}
      body.m5 #tagline span{font-weight:900;font-size:64px;color:#fff;text-shadow:0 0 24px rgba(255,210,58,.5)}`,
    title: { chip: 'FÍSICA', text: '¿Cómo funciona<br>la red eléctrica?', layout: 'left', hold: 5.4 },
    tagline: 'Una red de miles de kilómetros<br>responde en el mismo segundo.', scenes };
}
