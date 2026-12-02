// B13 · ¿Por qué tiembla tanto en Chile? — "papercraft" style: layered cut paper with real soft shadows, kraft background, Rubik type
import common, { fontFace } from './m_common.js';
export default async function (A) {
  const { THREE, V, lerp, sstep, clamp, easeIO, popS, rnd, M, MB, shadows, text3d, sprite } = A;
  const { GT, pop, check } = common(A);
  const CREAM = '#f4ead8', TERRA = '#d9734e', TEAL = '#3f8f8b', MUST = '#e8b44a', NAVY = '#2c3e63', SEA = '#5f9fc9', NAZ = '#6f8aa6', ROCK = '#b85c3c', RED = '#e0483a', LEAF = '#7aa65a', INK = '#2a2420';
  const KRAFT = (a = '#e9dcc3', b = '#d6c19c') => `radial-gradient(ellipse at 50% 35%, ${a} 0%, ${b} 100%)`;
  const P = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .92, metalness: 0, ...o });
  const lights = (g, ext = 12) => { g.add(new THREE.HemisphereLight('#fff8ec', '#c9b48e', 1.25)); const k = new THREE.DirectionalLight('#fff4e0', 1.6); k.position.set(-4, 7, 9); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); const c = k.shadow.camera; c.left = -ext; c.right = ext; c.top = ext; c.bottom = -ext; c.near = .5; c.far = 40; k.shadow.radius = 6; k.shadow.bias = -.0008; g.add(k); };
  // a paper cut-out: extruded 2D shape, front colour + slightly darker edge
  const cut = (sh, col, d = .07) => { const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 18 }); const m = new THREE.Mesh(geo, [P(col), P(new THREE.Color(col).multiplyScalar(.82))]); m.castShadow = m.receiveShadow = true; return m; };
  const shp = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return s; };
  const hill = (w, h, n, seed = 1, base = -1) => { const p = [[-w / 2, base]]; for (let i = 0; i <= n; i++) { const x = -w / 2 + w * i / n; p.push([x, h * (.55 + .45 * Math.sin(i * 1.7 + seed) * Math.cos(i * .6 + seed * 2))]); } p.push([w / 2, base]); return shp(p); };
  const peaks = (w, h, n, seed = 1, base = -1) => { const p = [[-w / 2, base]]; for (let i = 0; i <= n * 2; i++) { const x = -w / 2 + w * i / (n * 2); p.push([x, i % 2 ? h * (.75 + .25 * Math.sin(i * 2.3 + seed)) : h * (.25 + .15 * Math.sin(i + seed))]); } p.push([w / 2, base]); return shp(p); };
  const house = (w, h, col, roof) => { const g = new THREE.Group(); const b = cut(shp([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]), col); g.add(b); const r = cut(shp([[-w / 2 - .12, h], [w / 2 + .12, h], [0, h + w * .55]]), roof); r.position.z = .01; g.add(r); const win = cut(shp([[-.12, h * .45], [.12, h * .45], [.12, h * .72], [-.12, h * .72]]), CREAM, .02); win.position.z = .075; g.add(win); return g; };
  const cloud = (s = 1) => { const sh = new THREE.Shape(); sh.moveTo(-1, 0); sh.absarc(-.55, .1, .45, Math.PI, 0, true); sh.absarc(.1, .35, .6, Math.PI, 0, true); sh.absarc(.75, .1, .4, Math.PI, 0, true); sh.lineTo(-1, 0); const m = cut(sh, '#fffaf0', .05); m.scale.setScalar(s); return m; };
  const disc = (r, col, d = .06) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2); return cut(s, col, d); };
  const ring = (r1, r2, col) => { const s = new THREE.Shape(); s.absarc(0, 0, r2, 0, Math.PI * 2); const h = new THREE.Path(); h.absarc(0, 0, r1, 0, Math.PI * 2, true); s.holes.push(h); return cut(s, col, .04); };
  const arrowShape = (L = 2, w = .3) => shp([[0, -w / 2], [L - w * 1.4, -w / 2], [L - w * 1.4, -w * 1.2], [L, 0], [L - w * 1.4, w * 1.2], [L - w * 1.4, w / 2], [0, w / 2]]);
  const table = (g, w = 30, h = 20, col = '#e3d2b0', z = -.35) => { const t = new THREE.Mesh(new THREE.PlaneGeometry(w, h), P(col)); t.position.z = z; t.scale.setScalar(z < -1 ? 1.6 : 1); t.receiveShadow = true; g.add(t); return t; };
  const shake = (o, base, amp, t, f = 23) => { o.position.x = base.x + Math.sin(t * f) * amp + Math.sin(t * f * 1.7) * amp * .5; o.position.y = base.y + Math.cos(t * f * 1.3) * amp * .6; o.rotation.z = Math.sin(t * f * .9) * amp * .15; };
  const scenes = [];

  // Chile outline (lat, lon) — real proportions (×cos(lat))
  const coast = [[-17.5, -70.37], [-18.48, -70.33], [-19.6, -70.2], [-20.2, -70.15], [-21.0, -70.15], [-22.1, -70.22], [-23.1, -70.45], [-23.65, -70.4], [-24.6, -70.55], [-25.4, -70.48], [-26.35, -70.65], [-27.1, -70.95], [-28.0, -71.15], [-29.0, -71.5], [-29.9, -71.35], [-30.6, -71.7], [-31.6, -71.55], [-32.5, -71.45], [-33.0, -71.65], [-33.9, -71.85], [-34.6, -72.05], [-35.4, -72.45], [-36.2, -72.8], [-36.8, -73.15], [-37.6, -73.65], [-38.5, -73.5], [-39.4, -73.2], [-40.2, -73.7], [-41.0, -73.85], [-41.8, -73.9], [-42.6, -74.2], [-43.4, -74.1], [-43.8, -73.9], [-44.6, -74.6], [-45.5, -74.7], [-46.6, -75.6], [-47.5, -74.8], [-48.5, -75.5], [-49.5, -75.6], [-50.5, -75.3], [-51.5, -75.0], [-52.5, -74.5], [-53.2, -73.4], [-53.8, -72.2], [-54.5, -71.0], [-55.0, -69.7], [-55.2, -68.6]];
  const border = [[-52.65, -68.6], [-52.2, -69.4], [-52.0, -71.9], [-51.0, -72.3], [-50.0, -73.4], [-49.0, -73.1], [-48.0, -72.5], [-47.0, -72.0], [-46.0, -71.7], [-45.0, -71.6], [-44.0, -71.8], [-43.0, -71.8], [-42.0, -71.7], [-41.0, -71.9], [-40.0, -71.7], [-39.0, -71.3], [-38.0, -71.1], [-37.0, -71.1], [-36.0, -70.6], [-35.0, -70.3], [-34.0, -70.0], [-33.0, -70.05], [-32.0, -70.3], [-31.0, -70.3], [-30.0, -69.9], [-29.0, -69.9], [-28.0, -69.0], [-27.0, -68.6], [-26.0, -68.4], [-25.0, -68.5], [-24.0, -67.3], [-23.0, -67.1], [-22.0, -68.1], [-21.0, -68.5], [-20.0, -68.6], [-19.0, -68.9], [-18.4, -69.1], [-17.5, -69.5]];
  const K = .24, LON0 = -71.0, LAT0 = -36.5; const P2 = (la, lo) => [(lo - LON0) * K * Math.cos(la * Math.PI / 180), (la - LAT0) * K];
  // the paper Earth: plates as slightly separated spherical patches
  function paperGlobe(r = 2.2) { const g = new THREE.Group(); const seeds = []; for (let i = 0; i < 12; i++) { const y = 1 - (i + .5) / 12 * 2, rr = Math.sqrt(1 - y * y), a = i * 2.4; seeds.push(V(Math.cos(a) * rr, y, Math.sin(a) * rr)); } const cols = [TEAL, TERRA, MUST, SEA, LEAF, '#c98b5a', NAZ, '#d9a066', TEAL, ROCK, MUST, SEA];
    const geo = new THREE.IcosahedronGeometry(r, 5).toNonIndexed(); const pos = geo.attributes.position; const groups = seeds.map(() => []); for (let i = 0; i < pos.count; i += 3) { const c = V(pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2), pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2), pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)).normalize(); let best = 0, bd = -2; seeds.forEach((s, k) => { const d = s.dot(c) + Math.sin(c.x * 9 + c.y * 7) * .04; if (d > bd) { bd = d; best = k; } }); groups[best].push(i); }
    const plates = groups.map((ids, k) => { const arr = new Float32Array(ids.length * 9); ids.forEach((i, j) => { for (let q = 0; q < 3; q++) { arr[j * 9 + q * 3] = pos.getX(i + q); arr[j * 9 + q * 3 + 1] = pos.getY(i + q); arr[j * 9 + q * 3 + 2] = pos.getZ(i + q); } }); const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(arr, 3)); bg.computeVertexNormals(); const m = new THREE.Mesh(bg, P(cols[k], { flatShading: true })); m.castShadow = true; m.userData.dir = seeds[k].clone(); g.add(m); return m; });
    const core = new THREE.Mesh(new THREE.SphereGeometry(r * .97, 32, 24), P('#7a3a24')); g.add(core); g.userData.plates = plates; g.userData.spread = s => plates.forEach(p => p.position.copy(p.userData.dir).multiplyScalar(s)); return g; }

  // ---------- 0 · Valdivia, 22 May 1960, 3 pm — the ground starts to move ----------
  { const g = new THREE.Group(); lights(g); table(g, 30, 20, '#e3d2b0', -4.5); const layers = [];
    const L = (o, z) => { o.position.z = z; g.add(o); layers.push({ o, b: o.position.clone(), z }); return o; };
    L(cut(peaks(26, 4.2, 6, 2, -2), '#9fb3c8'), -3.2).position.y = .6; L(cut(hill(26, 2.6, 10, 1, -2), '#7fa36a'), -2.4).position.y = -.2; L(cut(hill(26, 1.8, 9, 3, -2), '#5f8f55'), -1.6).position.y = -.8;
    const river = L(cut(shp([[-13, -1.6], [13, -1.6], [13, -1.0], [-13, -1.25]]), SEA, .05), -1.0);
    const town = new THREE.Group(); [[-5.2, 1.2, 1.4, TERRA, NAVY], [-3.6, 1.0, 1.9, MUST, ROCK], [-2.0, 1.3, 1.3, CREAM, TEAL], [-.4, 1.1, 2.2, '#e9b8a0', NAVY], [1.3, 1.4, 1.5, TEAL, ROCK], [3.0, 1.0, 1.8, TERRA, NAVY], [4.6, 1.3, 1.4, MUST, TEAL], [6.2, 1.1, 2.0, CREAM, ROCK]].forEach(([x, w, h, c, r]) => { const hs = house(w, h, c, r); hs.position.set(x, 0, 0); town.add(hs); hs.userData.b = hs.position.clone(); }); town.position.set(0, -1.0, -.2); g.add(town);
    const ground = L(cut(shp([[-13, -1.0], [13, -1.0], [13, -4], [-13, -4]]), '#c9a46e'), .0); ground.position.y = -.05;
    const cl = [cloud(1.2), cloud(.9), cloud(1.1)]; cl.forEach((c, i) => { c.position.set(-6 + i * 6, 3.4 + (i % 2) * .5, -2.0); g.add(c); });
    const sun = disc(.8, MUST); sun.position.set(5.5, 4.0, -2.8); g.add(sun);
    const clock = new THREE.Group(); clock.add(disc(.95, CREAM, .06)); const rim = ring(.95, 1.08, NAVY); rim.position.z = .02; clock.add(rim); const hh = cut(shp([[-.05, 0], [.05, 0], [.04, .5], [-.04, .5]]), INK, .02); hh.position.z = .08; clock.add(hh); const mh = cut(shp([[-.035, 0], [.035, 0], [.03, .78], [-.03, .78]]), RED, .02); mh.position.z = .1; clock.add(mh); clock.position.set(-5.8, 3.0, .6); g.add(clock);
    shadows(g, true, true);
    scenes.push({ group: g, bg: () => KRAFT(),
      labels: [{ html: 'Valdivia · 22 de mayo de 1960', screen: [1440, 230], t: .6, t1: 9.0, size: 40 }, { html: '3 de la tarde', p: V(-5.8, 1.6, .6), t: 4.3, t1: 9.0, size: 34 }, { html: '1 minuto', screen: [960, 230], t: 13.7, t1: 15.0, size: 50, cls: 'big' }, { html: '2 minutos', screen: [960, 230], t: 15.2, t1: 16.1, size: 50, cls: 'big' }, { html: '5 minutos…', screen: [960, 230], t: 16.2, size: 54, cls: 'big' }],
      cam: (t, u) => [V(lerp(-1.5, 1, u), lerp(1.2, .8, u), lerp(13, 11.5, u)), V(lerp(-.5, .5, u), .6, 0), 40],
      update(t) { const q = sstep(9.2, 10, t) * (.06 + .1 * sstep(12, 17, t)); layers.forEach((l, i) => shake(l.o, l.b, q * (1 + i * .15), t + i)); town.children.forEach((h, i) => shake(h, h.userData.b, q * 1.6, t * 1.1 + i, 19 + i)); cl.forEach((c, i) => c.position.x = -6 + i * 6 + Math.sin(t * .2 + i) * .4);
        mh.rotation.z = -t * (t > 13.7 ? 6 : .4); hh.rotation.z = -1.57 - t * .05; clock.visible = t < 9.4 || t > 13.4; clock.position.y = 3.0 + Math.sin(t * 25) * q; } });
  }

  // ---------- 1 · magnitude 9.5: the strongest ever recorded ----------
  { const g = new THREE.Group(); lights(g); table(g, 30, 20, '#e7d8bb');
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 7, 48, 1, true), P('#fbf5e8', { side: THREE.DoubleSide })); drum.rotation.z = Math.PI / 2; drum.position.set(0, -1.4, -.6); g.add(drum);
    const W = 1400, cv = document.createElement('canvas'); cv.width = W; cv.height = 360; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const strip = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.6), P('#ffffff', { map: tx })); strip.position.set(0, 1.4, 0); strip.castShadow = strip.receiveShadow = true; g.add(strip);
    const pen = new THREE.Group(); const arm = cut(shp([[0, -.06], [3.2, -.03], [3.2, .03], [0, .06]]), NAVY, .05); pen.add(arm); const tip = disc(.12, RED); tip.position.x = 3.2; pen.add(tip); pen.position.set(6.6, 1.4, .3); pen.rotation.z = Math.PI; g.add(pen);
    const globe = paperGlobe(1.4); globe.position.set(4.6, -1.0, 1.2); g.add(globe); const pin = new THREE.Group(); const pb = disc(.18, RED, .08); pin.add(pb); pin.position.set(4.0, -1.1, 2.7); g.add(pin);
    shadows(g, true, true);
    const amp = x => { const e = (x - 760) / 70; const big = Math.exp(-Math.pow(Math.max(0, x - 760) / 260, 1.2)) * (x > 760 ? 1 : Math.exp(-Math.pow(e, 2) * 4)); return .04 + big * .92; };
    scenes.push({ group: g, bg: () => KRAFT(), labels: [{ html: 'Magnitud 9,5', screen: [960, 220], t: 2.3, size: 70, cls: 'big' }, { html: 'El más fuerte registrado en el mundo', p: V(4.6, .9, 1.2), t: 7.2, size: 32 }],
      cam: (t, u) => { const k = easeIO(sstep(6.4, 8, t)); return [V(lerp(-1, 2.2, k), lerp(1.4, .6, k), lerp(11, 9, k)), V(lerp(0, 2.6, k), lerp(1.2, .2, k), 0), 40]; },
      update(t) { const x = cv.getContext('2d'); x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, 360); x.strokeStyle = '#e8dcc4'; x.lineWidth = 2; for (let i = 0; i < W; i += 70) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 360); x.stroke(); } x.strokeStyle = '#2c3e63'; x.lineWidth = 3; x.beginPath(); const head = Math.min(W - 40, t * 150); for (let i = 0; i <= head; i += 2) { const a = amp(i) * 170; const y = 180 + Math.sin(i * .9 + Math.sin(i * .23) * 3) * a * (.6 + .4 * Math.sin(i * .05)); i ? x.lineTo(i, y) : x.moveTo(i, y); } x.stroke(); tx.needsUpdate = true;
        const a = amp(head) * 1.6; pen.position.y = 1.4 + Math.sin(head * .9) * a * .5; pen.position.x = -7 + head / W * 14 + 3.2; pop(globe, 6.8, t, 1); globe.rotation.y = -2.2 + t * .15; pop(pin, 7.4, t); drum.rotation.x = t; } });
  }

  // ---------- 2 · why Chile? what's under our feet? (cut-away of the ground) ----------
  { const g = new THREE.Group(); lights(g); table(g, 30, 20, '#d9c6a2'); const lay = [['#c9a46e', 1.2], ['#b8834f', .6], ['#9c6640', -.2], ['#7d4b31', -1.2], ['#5f3424', -2.4]].map(([c, y], i) => { const m = cut(hill(18, .5, 8, i * 2, -4), c, .4); m.position.set(0, y, -i * .02); g.add(m); return m; }); const q = text3d('?', 2.2, .3, P(RED)); q.position.set(0, 3.2, .8); g.add(q); shadows(g, true, true);
    scenes.push({ group: g, bg: () => KRAFT(), cam: (t, u) => [V(0, lerp(4.6, 1.0, easeIO(u)), lerp(10, 9, u)), V(0, lerp(2.6, -.4, easeIO(u)), 0), 40], update(t) { lay.forEach((l, i) => { l.position.y = [1.2, .6, -.2, -1.2, -2.4][i] - sstep(1.4, 3.6, t) * i * .25; }); const k = popS(.3, t); q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t * 2) * .4; } });
  }

  // ---------- 3 · the Earth is broken into plates, like a cracked boiled egg ----------
  { const g = new THREE.Group(); lights(g); table(g); const gl = paperGlobe(2.4); gl.position.set(-1.2, 0, 0); g.add(gl);
    const egg = new THREE.Group(); const eg = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 30), P('#fbf3e6')); eg.scale.set(.8, 1.05, .8); egg.add(eg); for (let i = 0; i < 9; i++) { const pts = []; let p = V((rnd() - .5) * 1.4, (rnd() - .5) * 1.8, 0); for (let k = 0; k < 6; k++) { p = p.clone().add(V((rnd() - .5) * .35, (rnd() - .5) * .35, 0)); const d = p.clone(); d.z = 0; const n = V(d.x / .8, d.y / 1.05, 0); const z = Math.sqrt(Math.max(0, 1 - n.lengthSq())); pts.push(V(d.x, d.y, z * .8 + .01)); } egg.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#8a6a4a' }))); } egg.position.set(4.3, -.2, .6); g.add(egg);
    const arr = [0, 1, 2].map(i => { const a = cut(arrowShape(1.1, .18), NAVY, .04); a.position.set(-3.4 + i * 1.5, -3.0, 1.2); a.rotation.z = [0, Math.PI, .5][i]; g.add(a); return a; }); shadows(g, true, true);
    scenes.push({ group: g, bg: () => KRAFT(), labels: [{ html: 'Trozos gigantes', p: V(-1.2, 2.9, 0), t: 5.1, t1: 9.6, size: 34 }, { html: 'Como un huevo duro quebrado', p: V(4.3, 1.5, .6), t: 7.2, t1: 9.6, size: 30 }, { html: 'Placas tectónicas', screen: [960, 220], t: 9.8, size: 54, cls: 'big' }],
      cam: (t, u) => [V(lerp(-.6, .6, u), .6, lerp(11, 10, u)), V(.6, 0, 0), 40],
      update(t) { gl.rotation.y = t * .25; gl.rotation.x = .3; gl.userData.spread(sstep(4.8, 7, t) * .22 + Math.sin(t * .8) * .02 * sstep(12, 13, t)); pop(egg, 7.0, t); egg.rotation.y = Math.sin(t) * .3; arr.forEach((a, i) => { pop(a, 12.4 + i * .2, t); a.position.x = -3.4 + i * 1.5 + Math.sin(t * .8 + i) * .08; }); } });
  }

  // ---------- 4 · Nazca plate dives under the South American plate (paper cross-section) ----------
  { const g = new THREE.Group(); lights(g); table(g, 30, 20, '#e1cfab');
    const nazca = cut(shp([[-10, -.2], [1.0, -.2], [5.5, -4.2], [5.5, -5.2], [.6, -1.2], [-10, -1.2]]), NAZ, .5); g.add(nazca);
    const conti = cut(shp([[1.4, -.1], [3.0, .4], [4.4, 1.6], [5.2, 2.6], [5.9, 1.9], [6.6, 2.8], [7.4, 2.1], [10, 1.4], [10, -5.4], [5.6, -5.4], [1.2, -1.0]]), TERRA, .5); conti.position.z = .02; g.add(conti);
    const snow = [[5.2, 2.6], [6.6, 2.8]].map(([x, y]) => { const s = cut(shp([[x - .35, y - .4], [x, y], [x + .35, y - .4]]), '#ffffff', .06); s.position.z = .53; g.add(s); return s; });
    const ocean = cut(shp([[-10, -.2], [1.2, -.2], [1.6, .05], [-10, .05]]), SEA, .52); ocean.position.y = .25; ocean.material[0].transparent = true; ocean.material[0].opacity = .85; g.add(ocean);
    const mantle = cut(shp([[-10, -1.2], [.6, -1.2], [5.5, -5.2], [10, -5.4], [10, -6.4], [-10, -6.4]]), '#9a4a2c', .48); mantle.position.z = -.02; g.add(mantle);
    const marks = []; for (let i = 0; i < 8; i++) { const m = cut(arrowShape(.7, .14), '#ffffff', .03); m.position.set(-9 + i * 1.3, -.75, .54); g.add(m); marks.push(m); }
    const big = cut(arrowShape(2.4, .4), MUST, .06); big.position.set(-4.2, 1.2, .6); g.add(big);
    const nail = new THREE.Group(); const fin = cut(shp([[-.45, -1.4], [.45, -1.4], [.48, .3], [0, .75], [-.48, .3]]), '#e9b8a0', .2); nail.add(fin); const nl = cut(shp([[-.3, .05], [.3, .05], [.32, .45], [0, .66], [-.32, .45]]), '#fbe2d8', .05); nl.position.z = .22; nail.add(nl); nail.position.set(-6.5, 2.6, 1); g.add(nail);
    shadows(g, true, true);
    scenes.push({ group: g, bg: () => KRAFT(), step: ['FRENTE A CHILE', 'Dos placas se encuentran'],
      labels: [{ html: 'Océano Pacífico', p: V(-6, .6, .6), t: .6, size: 28 }, { html: 'Placa de Nazca', p: V(-5.5, -1.7, .6), t: 3.4, size: 32 }, { html: 'Placa Sudamericana', p: V(7.6, -2.0, .6), t: 7.7, size: 32 }, { html: 'Unos centímetros por año', p: V(-4.2, 2.0, .6), t: 10.7, t1: 15.4, size: 32 }],
      cam: (t, u) => [V(lerp(-1.6, 0, u), lerp(.6, .2, u), lerp(14, 12.6, u)), V(lerp(-1, .2, u), -.8, 0), 42],
      update(t) { const flow = sstep(6.2, 7, t); marks.forEach((m, i) => { const k = ((t * .25 * flow + i / 8) % 1); const x = -9 + k * 10.5; m.position.x = x; m.position.y = x < .8 ? -.75 : -.75 - (x - .8) * .9; m.rotation.z = x < .8 ? 0 : -.73; m.visible = t > 6.2; }); pop(big, 6.2, t); big.position.x = -4.2 + Math.sin(t * 2) * .12; pop(nail, 12.5, t); nail.rotation.z = Math.sin(t) * .1; } });
  }

  // ---------- 5 · plates lock, pressure builds, then they slip — the ground shakes ----------
  { const g = new THREE.Group(); lights(g); table(g);
    const teeth = (dir) => { const p = [[dir * 6, -1.6], [dir * 6, 1.6]]; for (let i = 0; i <= 8; i++) { const y = 1.6 - i * .4; p.push([(i % 2 ? .25 : -.25) * dir * -1, y]); } return shp(dir > 0 ? p : p.reverse()); };
    const left = cut(teeth(-1), NAZ, .4), right = cut(teeth(1), TERRA, .4); g.add(left, right);
    const gauge = new THREE.Group(); const gbg = cut(shp([[-.35, 0], [.35, 0], [.35, 3], [-.35, 3]]), CREAM, .06); gauge.add(gbg); const fill = cut(shp([[-.25, 0], [.25, 0], [.25, 1], [-.25, 1]]), RED, .04); fill.position.set(0, .1, .07); gauge.add(fill); gauge.position.set(-7.4, -1.4, .8); g.add(gauge);
    const arL = cut(arrowShape(1.6, .3), MUST, .06), arR = cut(arrowShape(1.6, .3), MUST, .06); arL.position.set(-7.6, 2.4, .5); arR.position.set(7.6, 2.4, .5); arR.rotation.z = Math.PI; g.add(arL, arR);
    const rings = [0, 1, 2].map(() => { const r = ring(.9, 1.0, RED); r.position.z = .6; g.add(r); return r; });
    shadows(g, true, true);
    scenes.push({ group: g, bg: () => KRAFT(), labels: [{ html: 'Se traban', screen: [960, 230], t: 3.1, t1: 6.7, size: 48, cls: 'big' }, { html: 'Presión', p: V(-7.4, 2.1, .8), t: 6.9, t1: 12.2, size: 30 }, { html: '¡Se sueltan!', screen: [960, 230], t: 12.3, size: 56, cls: 'big' }],
      cam: (t, u) => [V(0, .3, lerp(12, 11, u)), V(0, 0, 0), 40],
      update(t) { const push = sstep(.2, 3, t), slip = sstep(12.3, 12.6, t), squeeze = sstep(6.9, 12.2, t) * (1 - slip); left.position.set(lerp(-1.5, 0, push) + squeeze * .15 + slip * .6, slip * -.4, 0); right.position.set(lerp(1.5, 0, push) - squeeze * .15 - slip * .2, slip * .5, .01); left.scale.x = right.scale.x = 1 - squeeze * .04; pop(gauge, 6.9, t); fill.scale.y = Math.max(.01, squeeze * 2.7); arL.position.x = -7.6 + Math.sin(t * 3) * .1 * push; arR.position.x = 7.6 - Math.sin(t * 3) * .1 * push;
        const q = slip * (1 - sstep(13.5, 15, t)) * .12; left.position.x += Math.sin(t * 40) * q; right.position.y += Math.cos(t * 37) * q; rings.forEach((r, i) => { const k = clamp((t - 12.3 - i * .25) / 1.6, 0, 1); r.visible = k > 0 && k < 1; r.scale.setScalar(.2 + k * 5); }); } });
  }

  // ---------- 6 · 1960: the rupture was ~1,000 km — almost Santiago to Puerto Montt ----------
  { const g = new THREE.Group(); lights(g, 9); table(g, 30, 20, '#dfcca6'); const sh = new THREE.Shape(); [...coast, ...border].map(([la, lo]) => P2(la, lo)).forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const map = cut(sh, TERRA, .12); g.add(map);
    const band = cut(shp([P2(-37.5, -75.2), P2(-37.5, -71.2), P2(-46.0, -71.2), P2(-46.0, -75.2)]), RED, .03); band.position.z = .13; band.material[0].transparent = true; band.material[0].opacity = .75; g.add(band);
    const [sx, sy] = P2(-33.45, -70.65), [px, py] = P2(-41.47, -72.94); const dS = disc(.12, NAVY, .1), dP = disc(.12, NAVY, .1); dS.position.set(sx, sy, .2); dP.position.set(px, py, .2); g.add(dS, dP); const dash = []; for (let i = 0; i < 14; i++) { const k = i / 13; const d = disc(.045, NAVY, .05); d.position.set(lerp(sx, px, k) + .9, lerp(sy, py, k), .2); g.add(d); dash.push(d); } const br = cut(shp([[0, 0], [.08, 0], [.08, 1], [0, 1]]), INK, .03); g.add(br);
    shadows(g, true, true); const [bx, by1] = P2(-37.5, -70.0), [, by2] = P2(-46.0, -70.0);
    scenes.push({ group: g, bg: () => KRAFT(), labels: [{ html: 'Cerca de 1.000 km', p: V(bx + 1.3, (by1 + by2) / 2, .3), t: 1.4, size: 36, cls: 'big' }, { html: 'Santiago', p: V(sx + .6, sy + .3, .2), t: 4.6, size: 26 }, { html: 'Puerto Montt', p: V(px + .7, py - .3, .2), t: 4.9, size: 26 }],
      cam: (t, u) => [V(.6, lerp(-.6, -1.2, u), lerp(8.4, 7.8, u)), V(.6, lerp(-.6, -1.2, u), 0), 40],
      update(t) { const k = sstep(.4, 1.6, t); band.material[0].opacity = .8 * k; band.visible = k > 0; br.position.set(bx + .2, by2, .2); br.scale.y = Math.max(.01, (by1 - by2) * k); dS.visible = dP.visible = t > 4.6; dash.forEach((d, i) => d.visible = t > 4.8 + i * .06); } });
  }

  // ---------- 7 · the twist: the same push raised the Andes ----------
  { const g = new THREE.Group(); lights(g); table(g, 30, 20, '#e3d2b0', -4.5); const rng = [['#c7d3e0', 5.2, -3.0, 1], ['#a9b8c9', 4.4, -2.2, 3], ['#8a6a5a', 3.4, -1.4, 5]].map(([c, h, z, s]) => { const m = cut(peaks(24, h, 7, s, -1), c, .08); m.position.set(0, -1, z); g.add(m); return m; });
    const city = new THREE.Group(); [[-3, .6, 1.4], [-2.2, .7, 2.4], [-1.3, .5, 1.6], [-.5, .8, 3.0], [.4, .6, 2.0], [1.2, .7, 2.6], [2.1, .5, 1.5], [2.9, .6, 1.9]].forEach(([x, w, h], i) => { const b = cut(shp([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]), [NAVY, TEAL, CREAM, MUST][i % 4], .1); b.position.x = x; city.add(b); }); city.position.set(0, -1.0, .6); city.scale.setScalar(1.3); g.add(city);
    const ground = cut(shp([[-14, -1], [14, -1], [14, -5], [-14, -5]]), '#c9a46e', .1); ground.position.set(0, -.6, .5); g.add(ground);
    const push = cut(arrowShape(2.6, .5), MUST, .06); push.position.set(-11, .4, 1); g.add(push);
    shadows(g, true, true);
    scenes.push({ group: g, bg: () => KRAFT('#efe2c8', '#dcc6a0'), step: ['EL GIRO', 'Los temblores hicieron montañas'],
      labels: [{ html: 'Millones de años', screen: [960, 230], t: 6.8, t1: 8.6, size: 44, cls: 'big' }, { html: 'Cordillera de los Andes', screen: [960, 230], t: 8.8, size: 50, cls: 'big' }],
      cam: (t, u) => [V(lerp(-1, 1, u), lerp(.8, .4, u), lerp(13, 11.5, u)), V(0, .9, 0), 40],
      update(t) { const r = sstep(4.8, 10.5, t); rng.forEach((m, i) => { m.scale.y = Math.max(.02, .15 + r * .85 * (1 - i * .05)); }); push.position.x = -11 + Math.sin(t * 2) * .2; pop(push, 5.0, t); push.visible = push.visible && t < 11; city.visible = t > 11.0; city.scale.y = Math.max(.01, sstep(11.0, 12, t)); } });
  }

  // ---------- 8 · Chile learned: strict building rules and drills in schools ----------
  { const g = new THREE.Group(); lights(g); table(g); const bld = new THREE.Group(); const body = cut(shp([[-1.1, 0], [1.1, 0], [1.1, 5], [-1.1, 5]]), CREAM, .5); bld.add(body); for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) { const w = cut(shp([[-.22, 0], [.22, 0], [.22, .45], [-.22, .45]]), SEA, .03); w.position.set(-.65 + c * .65, .5 + r * .75, .52); bld.add(w); } [-1.1, 1.1].forEach(x => { const col = cut(shp([[-.12, 0], [.12, 0], [.12, 5], [-.12, 5]]), TERRA, .04); col.position.set(x, 0, .52); bld.add(col); }); for (let r = 0; r < 7; r++) { const bm = cut(shp([[-1.2, -.06], [1.2, -.06], [1.2, .06], [-1.2, .06]]), TERRA, .04); bm.position.set(0, .05 + r * .75 + (r === 6 ? -.1 : 0), .53); bld.add(bm); } [-0.8, 0, .8].forEach(x => { const iso = cut(shp([[-.25, -.35], [.25, -.35], [.25, 0], [-.25, 0]]), INK, .5); iso.position.x = x; bld.add(iso); }); bld.position.set(-3.6, -2.2, 0); g.add(bld);
    const ground = cut(shp([[-14, -2.6], [14, -2.6], [14, -6], [-14, -6]]), '#c9a46e', .4); g.add(ground);
    const school = house(3.0, 1.8, MUST, ROCK); school.position.set(2.6, -2.6, .1); g.add(school); const sign = new THREE.Group(); const sp = cut(shp([[-.05, 0], [.05, 0], [.05, 1.6], [-.05, 1.6]]), INK, .05); sign.add(sp); const sb = cut(shp([[-.7, 1.4], [.7, 1.4], [.7, 2.2], [-.7, 2.2]]), '#2f9a5a', .06); sign.add(sb); const sa = cut(arrowShape(.8, .16), '#ffffff', .02); sa.position.set(-.4, 1.8, .07); sign.add(sa); sign.position.set(6.4, -2.6, .3); g.add(sign);
    const kids = []; for (let i = 0; i < 5; i++) { const k = new THREE.Group(); k.add(cut(shp([[-.16, 0], [.16, 0], [.12, .5], [-.12, .5]]), [TEAL, RED, NAVY, MUST, LEAF][i], .08)); const hd = disc(.13, '#e9b8a0', .08); hd.position.y = .66; k.add(hd); k.position.set(2.0 + i * .4, -2.6, .7); g.add(k); kids.push(k); }
    shadows(g, true, true);
    scenes.push({ group: g, bg: () => KRAFT(), labels: [{ html: 'Edificios que resisten', p: V(-3.6, 3.4, 0), t: 3.1, t1: 6.6, size: 32 }, { html: 'Zona de seguridad', p: V(6.4, .2, .3), t: 6.8, size: 30 }],
      cam: (t, u) => [V(lerp(-1, .8, u), .2, lerp(13, 12, u)), V(lerp(-1, 1, u), -.4, 0), 40],
      update(t) { bld.rotation.z = Math.sin(t * 5) * .03 * sstep(3, 3.6, t) * (1 - sstep(6.4, 7, t)); pop(sign, 6.8, t); kids.forEach((k, i) => { const w = sstep(7.2 + i * .2, 9.8, t); k.position.x = lerp(2.0 + i * .4, 5.0 + i * .35, w); k.position.y = -2.6 + Math.abs(Math.sin(t * 9 + i)) * .08 * (w > 0 && w < 1 ? 1 : 0); }); } });
  }

  // ---------- 9 · question: how will the map look in millions of years? ----------
  { const g = new THREE.Group(); lights(g); table(g); const gl = paperGlobe(2.3); gl.position.set(-1.4, 0, 0); g.add(gl); const q = text3d('?', 2, .3, P(RED)); q.position.set(3.2, .2, .6); g.add(q); shadows(g, true, true);
    scenes.push({ group: g, bg: () => KRAFT(), cam: (t, u) => [V(0, .4, lerp(10, 9.4, u)), V(.6, 0, 0), 40], update(t) { gl.rotation.y = t * .3; gl.userData.spread(.06 + .06 * Math.sin(t * 1.2)); gl.userData.plates.forEach((p, i) => p.rotation.y = Math.sin(t * .4 + i) * .04); const k = popS(1.7, t); q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t * 1.4) * .4; } });
  }

  // ---------- 10 · closing: calm paper landscape ----------
  { const g = new THREE.Group(); lights(g); table(g, 30, 20, '#e3d2b0', -4.5); [['#c7d3e0', 4.8, -3.0, 2, 'p'], ['#7fa36a', 2.4, -2.0, 1, 'h'], ['#5f8f55', 1.6, -1.2, 4, 'h']].forEach(([c, h, z, s, k]) => { const m = cut(k === 'p' ? peaks(26, h, 6, s, -2) : hill(26, h, 10, s, -2), c); m.position.set(0, k === 'p' ? .2 : -.6, z); g.add(m); }); const sun = disc(1.0, MUST); sun.position.set(4.5, 3.2, -3.4); g.add(sun); const town = new THREE.Group(); [[-2, 1.2, 1.4, TERRA, NAVY], [-.6, 1.0, 1.8, CREAM, TEAL], [.8, 1.3, 1.3, TEAL, ROCK], [2.2, 1.1, 1.6, MUST, NAVY]].forEach(([x, w, h, c, r]) => { const hs = house(w, h, c, r); hs.position.x = x; town.add(hs); }); town.position.set(0, -1.1, -.4); g.add(town); const ground = cut(shp([[-13, -1.1], [13, -1.1], [13, -4], [-13, -4]]), '#c9a46e'); g.add(ground); shadows(g, true, true);
    scenes.push({ group: g, bg: () => KRAFT('#f1e3c6', '#dcc29a'), cam: (t, u) => [V(lerp(-.8, .8, u), 1.0, 12), V(0, 1.2, 0), 40], update(t) { sun.position.y = 3.2 + Math.sin(t * .5) * .1; } });
  }

  return {
    theme: 'b13', fonts: ['800 60px "Rubik"', '600 60px "Rubik"'],
    css: `${fontFace('Rubik', 'rubik/files/rubik-latin-800-normal.woff2', 800)}${fontFace('Rubik', 'rubik/files/rubik-latin-600-normal.woff2', 600)}
      body.b13{--tfont:'Rubik';--chip:${RED};--chipt:#fff;--stepbg:${NAVY};--stept:${INK};--tcol:${INK};--bar:${TERRA};--lblbg:${CREAM};--accent:${RED}}
      body.b13::after{content:'';position:fixed;inset:0;pointer-events:none;z-index:5;opacity:.14;mix-blend-mode:multiply;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3'/><feColorMatrix values='0 0 0 0 .45 0 0 0 0 .35 0 0 0 0 .25 0 0 0 1 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")}
      body.b13 #titlecard .t{font-family:'Rubik';font-weight:800;font-size:122px;line-height:1.0;color:${CREAM};text-shadow:4px 5px 0 ${INK}}
      body.b13 #titlecard .chip{background:${MUST};color:${INK};font-family:'Rubik';font-weight:800;border-radius:6px;transform:rotate(-2deg);box-shadow:3px 4px 0 rgba(0,0,0,.25)}
      body.b13 #titlecard .bar{background:${RED};height:10px;width:calc(400px * var(--k));transform:rotate(-1deg)}
      body.b13 .lbl.box{font-family:'Rubik';font-weight:600;font-size:1.1em;background:${CREAM};color:${INK};border-radius:6px;box-shadow:4px 5px 0 rgba(42,36,32,.3);transform:translate(-50%,-50%) rotate(-1deg)}
      body.b13 .lbl.big{font-family:'Rubik';font-weight:800;font-size:1.2em;background:${RED};color:#fff;border-radius:6px;padding:4px 30px 8px;box-shadow:5px 6px 0 rgba(42,36,32,.35);transform:translate(-50%,-50%) rotate(-2deg)}
      body.b13 #stept{font-family:'Rubik';font-weight:800} body.b13 #stepn{font-family:'Rubik';font-weight:800;border-radius:6px}
      body.b13 #tagline span{font-family:'Rubik';font-weight:800;font-size:84px;color:${CREAM};text-shadow:4px 5px 0 ${INK}}`,
    title: { chip: 'CIENCIAS NATURALES', text: '¿Por qué tiembla<br>tanto en Chile?', layout: 'left', hold: 5.4 },
    tagline: 'Chile tiembla porque su tierra está viva.', scenes };
}
