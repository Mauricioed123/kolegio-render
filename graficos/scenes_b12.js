// B12 · El desierto más seco del mundo — "golden-hour documentary" style: red low-poly desert, warm low sun, cross-section diorama, Oswald type
import common, { fontFace } from './m_common.js';
export default async function (A) {
  const { THREE, V, lerp, sstep, clamp, easeIO, popS, rnd, M, MB, rbox, text3d, sprite } = A;
  const { GT, pop, textTex, check } = common(A);
  const SAND = '#c96a3c', RUST = '#a24a2c', DUNE = '#e09a62', SEA = '#2f78a8', COLD = '#7cc8ff', SNOW = '#ffffff', GOLD = '#ffc46a', INK = '#3a1e14';
  const SKY = () => 'linear-gradient(180deg, #4f74b0 0%, #9fa8c4 30%, #f3c191 62%, #ff9a5c 100%)';
  const NIGHT = () => 'radial-gradient(ellipse at 50% 100%, #2a2a5a 0%, #0c1030 55%, #04050f 100%)';
  const DUSK = () => 'linear-gradient(180deg, #2c3a78 0%, #8a5a8a 40%, #f08a5a 75%, #ffb36a 100%)';
  const S = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, flatShading: true, ...o });
  const lights = (g, sun = '#ffb070', amb = .55) => { g.add(new THREE.HemisphereLight('#bcd0ff', '#a05a3a', amb)); const k = new THREE.DirectionalLight(sun, 2.2); k.position.set(-10, 4, 4); g.add(k); const f = new THREE.DirectionalLight('#8aa8ff', .35); f.position.set(6, 5, -4); g.add(f); };
  const hN = (x, z) => Math.sin(x * .35) * .5 + Math.sin(z * .5 + x * .2) * .4 + Math.sin(x * 1.3 + z * .9) * .15 + Math.sin(x * .12 - z * .2) * 1.2;
  function terrain(w = 70, d = 50, seg = 90, amp = 1, cA = SAND, cB = DUNE) { const geo = new THREE.PlaneGeometry(w, d, seg, Math.round(seg * d / w)); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position, col = [], c1 = new THREE.Color(cA), c2 = new THREE.Color(cB), c = new THREE.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const y = hN(x, z) * amp; p.setY(i, y); c.copy(c1).lerp(c2, clamp(.5 + y * .35 + (rnd() - .5) * .25, 0, 1)); col.push(c.r, c.g, c.b); } geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); return new THREE.Mesh(geo, S('#ffffff', { vertexColors: true })); }
  function rocks(g, n, area, amp = 1) { for (let i = 0; i < n; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.2 + rnd() * .5, 0), S(i % 3 ? RUST : '#7a3a26')); const x = area[0] + rnd() * area[1], z = area[2] - rnd() * area[3]; r.position.set(x, hN(x, z) * amp + .05, z); r.scale.y = .6; r.rotation.set(rnd() * 3, rnd() * 3, 0); g.add(r); } }
  function rover() { const g = new THREE.Group(); const body = rbox(1.6, .4, 1.1, .06, S('#e8e4dc', { flatShading: false, metalness: .3 })); body.position.y = .75; g.add(body); const panel = new THREE.Mesh(new THREE.BoxGeometry(1.9, .04, 1.3), S('#2a3a6a', { metalness: .5, roughness: .4 })); panel.position.y = 1.0; g.add(panel); const mast = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .9, 8), S('#d0ccc4')); mast.position.set(.55, 1.45, .3); g.add(mast); const head = rbox(.35, .2, .25, .04, S('#e8e4dc', { flatShading: false })); head.position.set(.6, 1.95, .3); g.add(head); [-1, 1].forEach(z => { const e = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .05, 12), MB('#111')); e.rotation.z = Math.PI / 2; e.position.set(.79, 1.97, .3 + z * .07); g.add(e); });
    const wheels = []; [-.65, 0, .65].forEach(x => [-1, 1].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .18, 14), S('#3a3a3a')); w.rotation.x = Math.PI / 2; w.position.set(x, .22, z * .62); g.add(w); wheels.push(w); const s = new THREE.Mesh(new THREE.BoxGeometry(.05, .45, .05), S('#a0a0a0')); s.position.set(x, .5, z * .55); g.add(s); })); g.userData.wheels = wheels; return g; }
  function arrow(col, len = 2, r = .08) { const g = new THREE.Group(); const m = MB(col); const sh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), m); sh.rotation.z = Math.PI / 2; sh.position.x = len / 2; g.add(sh); const hd = new THREE.Mesh(new THREE.ConeGeometry(r * 2.6, r * 6, 12), m); hd.rotation.z = -Math.PI / 2; hd.position.x = len + r * 3; g.add(hd); return g; }
  function cloud(s = 1, c = '#ffffff', op = .9) { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.5 + rnd() * .4, 12, 8), S(c, { flatShading: false, transparent: true, opacity: op })); p.position.set((i - 2.5) * .5, rnd() * .3, (rnd() - .5) * .5); g.add(p); } g.scale.setScalar(s); return g; }
  // cross-section profile, west (Pacific, x<0) → east (Andes, x>0)
  const prof = x => x < -3.4 ? -1.6 : x < -2.6 ? lerp(-1.6, .9, (x + 3.4) / .8) : x < -1.2 ? .9 + Math.sin((x + 2.6) / 1.4 * Math.PI) * .8 : x < 3 ? .8 + Math.sin(x * 2.1) * .06 : .8 + Math.pow((x - 3) / 5, .8) * 3.8 + Math.abs(Math.sin(x * 3.1)) * .45;
  function diorama() { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(-8, -3); for (let x = -8; x <= 8.001; x += .2) sh.lineTo(x, prof(x)); sh.lineTo(8, -3); sh.lineTo(-8, -3); const geo = new THREE.ExtrudeGeometry(sh, { depth: 5, bevelEnabled: false, steps: 1 }); geo.translate(0, 0, -2.5);
    const strata = textTex(512, 512, (x, w, h) => { const cs = ['#8a4a2e', '#a85a36', '#7a3e28', '#b8683e', '#6a3424']; for (let i = 0; i < 16; i++) { x.fillStyle = cs[i % 5]; x.fillRect(0, i * h / 16, w, h / 16 + 1); } }); strata.wrapS = strata.wrapT = THREE.RepeatWrapping; strata.repeat.set(.06, .1);
    const m = new THREE.Mesh(geo, [S('#ffffff', { map: strata }), S(SAND)]); g.add(m);
    const sea = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.6, 5), new THREE.MeshStandardMaterial({ color: SEA, transparent: true, opacity: .75, roughness: .2 })); sea.position.set(-5.6, -.8, 0); g.add(sea);
    [[5.4, .35], [6.6, -.6], [7.6, .5], [4.6, -.9]].forEach(([x, z]) => { const pk = new THREE.Mesh(new THREE.ConeGeometry(.55, .7, 6), S(SNOW)); pk.position.set(x, prof(x) + .05, z); g.add(pk); });
    g.userData.sea = sea; return g; }
  const scenes = [];

  // ---------- 0 · NASA tests robots here — Chile, Atacama ----------
  { const g = new THREE.Group(); lights(g); const tr = terrain(); g.add(tr); rocks(g, 50, [-20, 40, 10, 30]); const rv = rover(); g.add(rv); const sun = sprite(GT, '#ffd59a', 10, .9); sun.position.set(-26, 5, -20); g.add(sun);
    const dust = []; for (let i = 0; i < 30; i++) { const d = sprite(GT, '#e8a070', .5, .5); d.userData.o = rnd(); g.add(d); dust.push(d); }
    scenes.push({ group: g, bg: SKY, labels: [{ html: 'Aquí se prueban robots para Marte', screen: [1420, 230], t: 1.9, t1: 7.0, size: 38 }, { html: 'Desierto de Atacama · Chile', screen: [960, 200], t: 8.2, size: 50, cls: 'big' }],
      cam: (t, u) => { const x = lerp(-3, 2, u); return [V(x + 3.5, lerp(1.4, 2.6, u), 4.5), V(x, .9, 0), 42]; },
      update(t, u) { const x = lerp(-3.5, 2.5, t / 10.1); rv.position.set(x, hN(x, 0) + .02, 0); rv.rotation.z = Math.atan(hN(x + .3, 0) - hN(x - .3, 0)) * .6; rv.userData.wheels.forEach(w => w.rotation.y = -t * 2.5); dust.forEach((d, i) => { const k = (t * .8 + d.userData.o) % 1; d.position.set(x - .8 - k * 2, .2 + k * .6, (i % 5 - 2) * .15); d.material.opacity = (1 - k) * .4; }); } });
  }

  // ---------- 1 · looks like Mars; a natural lab; years without rain ----------
  { const g = new THREE.Group(); lights(g); const tr = terrain(70, 50, 90, 1.2, RUST, SAND); g.add(tr); rocks(g, 60, [-20, 40, 8, 30], 1.2);
    const marsT = textTex(512, 256, (x, w, h) => { x.fillStyle = '#c4532c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { x.fillStyle = ['#a2401e', '#d8743e', '#8a3418'][i % 3]; x.globalAlpha = .35; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 40, 4 + rnd() * 18, rnd() * 3, 0, 6.28); x.fill(); } x.globalAlpha = .8; x.fillStyle = '#fff'; x.fillRect(0, 0, w, 10); });
    const mars = new THREE.Mesh(new THREE.SphereGeometry(4, 40, 30), new THREE.MeshStandardMaterial({ map: marsT, roughness: 1 })); mars.position.set(6, 9, -26); g.add(mars);
    const gauge = new THREE.Group(); const gl = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 1.4, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: .35, roughness: .1, side: THREE.DoubleSide })); gl.position.y = .7; gauge.add(gl); const fn = new THREE.Mesh(new THREE.CylinderGeometry(.5, .3, .3, 24, 1, true), S('#d8d8d8', { flatShading: false, side: THREE.DoubleSide })); fn.position.y = 1.55; gauge.add(fn); for (let i = 0; i < 6; i++) { const mk = new THREE.Mesh(new THREE.BoxGeometry(.14, .02, .02), MB('#333')); mk.position.set(0, .2 + i * .22, .31); gauge.add(mk); } const pole = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1, 6), S('#777')); pole.position.y = -.4; gauge.add(pole); gauge.position.set(.8, hN(.8, 1.5) + .9, 1.5); g.add(gauge);
    scenes.push({ group: g, bg: SKY, labels: [{ html: 'Se parece a Marte', p: V(6, 3.8, -26), t: 3.3, t1: 7.8, size: 40 }, { html: 'Un laboratorio natural', screen: [1420, 230], t: 8.0, t1: 11.7, size: 38 }, { html: 'Años sin una gota de lluvia', p: V(.8, 3.6, 1.5), t: 11.9, size: 34 }, { html: '0 mm', p: V(1.6, 2.4, 1.5), t: 12.4, size: 40, cls: 'big' }],
      cam: (t, u) => { const k = easeIO(sstep(10.8, 12.4, t)); return [V(lerp(-2, .2, k), lerp(1.6, 2.2, k), lerp(8, 5.4, k)), V(lerp(1, .8, k), lerp(2.4, 1.6, k), lerp(-8, 1.5, k)), 46]; },
      update(t) { const k = sstep(3.0, 4.2, t); mars.visible = k > 0; mars.position.y = lerp(1, 9, k); mars.rotation.y = t * .08; pop(gauge, 11.3, t); } });
  }

  // ---------- 2 · why so little rain next to the sea? → look at the map (cross-section) ----------
  { const g = new THREE.Group(); lights(g); const dio = diorama(); g.add(dio); const q = text3d('?', 1.4, .25, S(GOLD, { flatShading: false })); q.position.set(.4, 2.2, 0); g.add(q);
    scenes.push({ group: g, bg: SKY, labels: [{ html: 'Mar y desierto, uno al lado del otro', screen: [960, 200], t: .4, t1: 4.0, size: 38 }, { html: 'Corte del norte de Chile', screen: [960, 200], t: 4.2, size: 42, cls: 'big' }, { html: 'Océano Pacífico', p: V(-5.6, -1.9, 2.5), t: 4.6, size: 26 }, { html: 'Desierto', p: V(.8, .2, 2.5), t: 4.9, size: 26 }, { html: 'Cordillera de los Andes', p: V(6, .8, 2.5), t: 5.2, size: 26 }],
      cam: (t, u) => { const k = easeIO(sstep(3.6, 5.6, t)); return [V(lerp(-.5, 0, k), lerp(2.8, 5.0, k), lerp(5, 15, k)), V(lerp(-1.2, 0, k), lerp(.9, .4, k), 0), 42]; },
      update(t) { const k = popS(.8, t) * (1 - sstep(3.6, 4.1, t)); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t * 1.4) * .4; } });
  }

  // ---------- 3 · the Andes: a wall that traps the clouds; dry air crosses ----------
  { const g = new THREE.Group(); lights(g); const dio = diorama(); g.add(dio); const cl = [0, 1, 2].map(i => { const c = cloud(1.1, '#f4f6fa', .95); c.position.set(11 + i * 1.5, 4.8 + (i % 2) * .5, -1 + i * .8); g.add(c); return c; });
    const rain = []; for (let i = 0; i < 70; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .3, 4), MB('#9ad0ff', { transparent: true, opacity: .8 })); r.userData.o = rnd(); r.userData.x = 7.2 + rnd() * 2.2; r.userData.z = (rnd() - .5) * 4; g.add(r); rain.push(r); }
    const ar = arrow('#e8f4ff', 3.4, .09); ar.rotation.y = Math.PI; ar.position.set(4.2, 5.4, 0); g.add(ar); const dry = arrow(GOLD, 3.2, .09); dry.rotation.y = Math.PI; dry.position.set(2.8, 2.6, 1.0); g.add(dry);
    scenes.push({ group: g, bg: SKY, step: ['AL ESTE', 'La cordillera de los Andes'],
      labels: [{ html: 'Un muro gigante', p: V(6, 6.0, 0), t: 3.2, t1: 8.3, size: 36 }, { html: 'Aire seco', p: V(.8, 3.2, 1.0), t: 8.5, size: 38, cls: 'big' }],
      cam: (t, u) => [V(lerp(5.0, 3.6, u), 4.4, lerp(15, 14, u)), V(lerp(5.0, 3.2, u), 2.6, 0), 42],
      update(t) { cl.forEach((c, i) => { const k = sstep(1.0 + i * .4, 5.0 + i * .4, t); c.position.x = lerp(11 + i * 1.5, 8.6 + i * .5, k); c.scale.setScalar(1.1 * (1 - sstep(8, 10, t) * .5)); }); rain.forEach(r => { const on = t > 3.4 && t < 10.5; r.visible = on; const k = (t * 1.6 + r.userData.o) % 1; r.position.set(r.userData.x, lerp(4.6, prof(r.userData.x) + .1, k), r.userData.z); });
        const a = sstep(4.0, 5.5, t); ar.visible = a > 0 && t < 8.6; ar.scale.set(Math.max(.001, a), 1, 1); const d = sstep(8.3, 9.6, t); dry.visible = d > 0; dry.scale.set(Math.max(.001, d), 1, 1); } });
  }

  // ---------- 4 · the Pacific: cold Humboldt current; cold air → low fog: camanchaca ----------
  { const g = new THREE.Group(); lights(g); const dio = diorama(); g.add(dio); const cur = []; for (let i = 0; i < 5; i++) { const a = arrow(COLD, 1.4, .07); a.rotation.y = Math.PI / 2; a.userData.o = i / 5; a.userData.x = -6.8 + (i % 3) * 1.1; g.add(a); cur.push(a); }
    const coldAir = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.2, 5), new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 0, depthWrite: false })); coldAir.position.set(-5.6, .6, 0); g.add(coldAir);
    const fog = []; for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.8 + rnd() * .5, 14, 10), new THREE.MeshLambertMaterial({ color: '#f4f6fa', transparent: true, opacity: 0, depthWrite: false })); f.scale.set(1.6, .35, 1); f.userData.o = rnd(); f.userData.z = (rnd() - .5) * 4.5; g.add(f); fog.push(f); }
    const blocked = arrow('#ffffff', 1.0, .07); blocked.rotation.z = Math.PI / 2; blocked.position.set(-5.4, .4, 1.5); g.add(blocked); const xm = textTex(128, 128, (x, w, h) => { x.strokeStyle = '#ff5a4a'; x.lineWidth = 18; x.beginPath(); x.moveTo(20, 20); x.lineTo(108, 108); x.moveTo(108, 20); x.lineTo(20, 108); x.stroke(); }); const xs = new THREE.Mesh(new THREE.PlaneGeometry(.6, .6), MB('#fff', { map: xm, transparent: true })); xs.position.set(-5.4, 1.9, 1.6); g.add(xs);
    scenes.push({ group: g, bg: SKY, step: ['AL OESTE', 'El océano Pacífico'],
      labels: [{ html: 'Corriente de Humboldt · agua fría', p: V(-5.6, -1.9, 2.5), t: 2.5, t1: 13.4, size: 32 }, { html: 'El aire frío no sube', p: V(-5.4, 2.8, 1.5), t: 8.0, t1: 13.4, size: 32 }, { html: 'Neblina baja', p: V(-3, 2.7, 0), t: 13.8, t1: 15.2, size: 34 }, { html: 'Camanchaca', screen: [960, 200], t: 15.4, size: 54, cls: 'big' }],
      cam: (t, u) => { const k = easeIO(sstep(12.8, 14.8, t)); return [V(lerp(-6.5, -3, k), lerp(3.6, 2.8, k), lerp(10, 9, k)), V(lerp(-5.2, -2.6, k), lerp(.2, 1.0, k), 0), 42]; },
      update(t) { cur.forEach(a => { const on = sstep(2.3, 3.0, t); const k = (t * .35 + a.userData.o) % 1; a.visible = on > 0; a.position.set(a.userData.x, .05, lerp(2.3, -2.6, k)); a.scale.setScalar(Math.max(.001, on * Math.sin(k * Math.PI))); });
        coldAir.material.opacity = sstep(7.3, 8.5, t) * .35 * (1 - sstep(13.5, 14.5, t) * .6); const b = sstep(8.6, 9.6, t) * (1 - sstep(12.8, 13.4, t)); blocked.visible = xs.visible = b > 0; blocked.scale.setScalar(Math.max(.001, b)); xs.scale.setScalar(Math.max(.001, b)); blocked.position.y = .4 + Math.sin(t * 3) * .1;
        fog.forEach((f, i) => { const on = sstep(13.6 + (i % 6) * .15, 14.6 + (i % 6) * .15, t); const k = (t * .05 + f.userData.o) % 1; f.position.set(lerp(-6, -.6, k), 1.0 + Math.sin(i) * .3 + (k > .5 ? (k - .5) * .6 : 0), f.userData.z); f.material.opacity = on * .32 * Math.sin(k * Math.PI); f.position.y = .8 + (i % 4) * .15 + (k > .5 ? (k - .5) * .5 : 0); }); } });
  }

  // ---------- 5 · fog catchers: nets collect droplets → water in the desert ----------
  { const g = new THREE.Group(); lights(g, '#ffc890', .7); const tr = terrain(60, 40, 80, .6); g.add(tr);
    const netT = textTex(512, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#1a1a1a'; x.lineWidth = 3; for (let i = 0; i <= w; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 40, h); x.stroke(); x.beginPath(); x.moveTo(i, 0); x.lineTo(i - 40, h); x.stroke(); } });
    const net = new THREE.Group(); const nm = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), MB('#ffffff', { map: netT, transparent: true, side: THREE.DoubleSide })); nm.position.y = 2.6; net.add(nm); [-3.05, 3.05].forEach(x => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 4.4, 8), S('#8a6a4a')); p.position.set(x, 2.2, 0); net.add(p); }); const gut = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 6, 10, 1, true, 0, Math.PI), S('#d0d0d0', { side: THREE.DoubleSide })); gut.rotation.z = Math.PI / 2; gut.rotation.x = Math.PI; gut.position.y = 1.05; net.add(gut);
    const tank = new THREE.Group(); const tk = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 1.2, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#e8f2f8', transparent: true, opacity: .4, side: THREE.DoubleSide })); tk.position.y = .6; tank.add(tk); const wl = new THREE.Mesh(new THREE.CylinderGeometry(.57, .57, 1, 24), MB('#4aa8e8', { transparent: true, opacity: .8 })); wl.geometry.translate(0, .5, 0); tank.add(wl); tank.position.set(3.8, hN(3.8, .4), .4); net.add(tank); net.position.set(0, hN(0, 0) - .1, 0); g.add(net);
    const drops = []; for (let i = 0; i < 60; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshStandardMaterial({ color: '#cfeaff', roughness: .05, metalness: .2 })); d.userData.x = (rnd() - .5) * 5.6; d.userData.y = 1.3 + rnd() * 2.6; d.userData.t = 3.6 + rnd() * 4; net.add(d); drops.push(d); }
    const fog = []; for (let i = 0; i < 16; i++) { const f = sprite(GT, '#ffffff', 3 + rnd() * 2, .3); f.userData.o = rnd(); g.add(f); fog.push(f); }
    scenes.push({ group: g, bg: () => 'linear-gradient(180deg, #a9b4c8 0%, #d9c8b8 55%, #f0b88a 100%)',
      labels: [{ html: 'Mallas que atrapan gotitas', p: V(0, 4.6, 0), t: 3.6, t1: 9.2, size: 34 }, { html: 'Agua en pleno desierto', p: V(3.8, 2.0, .4), t: 7.6, size: 30 }, { html: 'Atrapanieblas', screen: [960, 200], t: 9.5, size: 54, cls: 'big' }],
      cam: (t, u) => [V(lerp(-3, 1, u), 2.4, lerp(8.5, 7.5, u)), V(.4, 2.0, 0), 44],
      update(t) { fog.forEach((f, i) => { const k = (t * .06 + f.userData.o) % 1; f.position.set(lerp(-10, 10, k), 2.2 + Math.sin(i) * .8, -1.5 + Math.cos(i) * 2.5); f.material.opacity = .4 * Math.sin(k * Math.PI); });
        drops.forEach(d => { const a = t - d.userData.t; d.visible = a > 0; const slide = clamp((a - 1.2) / 1.5, 0, 1); d.position.set(d.userData.x, lerp(d.userData.y, 1.1, slide), .03); d.scale.setScalar(Math.min(1, a * 1.5) * (slide >= 1 ? 0.001 : 1)); }); wl.scale.y = Math.max(.01, sstep(6, 11.4, t) * .8); } });
  }

  // ---------- 6 · the twist: rain → seeds wake → desierto florido ----------
  { const g = new THREE.Group(); lights(g); const tr = terrain(70, 50, 90, .7); g.add(tr);
    const rain = []; for (let i = 0; i < 90; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .35, 4), MB('#cfe8ff', { transparent: true, opacity: .7 })); r.userData.o = rnd(); r.userData.x = (rnd() - .5) * 14; r.userData.z = -rnd() * 10 + 2; g.add(r); rain.push(r); } const cl = cloud(3, '#8a90a0', .9); cl.position.set(0, 7, -6); g.add(cl);
    const cut = new THREE.Group(); const soil = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, .4), S('#8a4a2e')); cut.add(soil); const seeds = []; for (let i = 0; i < 5; i++) { const sd = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), S('#3a2418', { flatShading: false })); sd.scale.set(1.3, .8, .8); sd.position.set(-1.2 + i * .6, -.2 + Math.sin(i * 2) * .25, .22); cut.add(sd); const sp = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1, 6), S('#6cbf4a')); sp.geometry.translate(0, .5, 0); sp.position.copy(sd.position); cut.add(sp); seeds.push(sp); } cut.position.set(0, .2, 2.6); g.add(cut);
    const N = 420, pet = new THREE.InstancedMesh(new THREE.SphereGeometry(.16, 8, 6), new THREE.MeshStandardMaterial({ roughness: .7 }), N); const cen = new THREE.InstancedMesh(new THREE.SphereGeometry(.06, 6, 4), MB('#ffe060'), N); const pal = ['#e04aa8', '#c83a9a', '#f06ac0', '#ffd23a', '#ffffff', '#b45ad8'].map(c => new THREE.Color(c)); const fl = []; for (let i = 0; i < N; i++) { const x = (rnd() - .5) * 26, z = 2 - rnd() * 16; fl.push({ x, z, y: hN(x, z) * .7 + .12, d: rnd() * 2.2 + Math.abs(x) * .05 }); pet.setColorAt(i, pal[i % 6]); } g.add(pet, cen); const dm = new THREE.Object3D();
    scenes.push({ group: g, bg: SKY, step: ['EL GIRO', 'Cuando por fin llueve'],
      labels: [{ html: 'Semillas que esperaron años', p: V(0, 1.4, 2.6), t: 4.9, t1: 9.0, size: 32 }, { html: 'Desierto florido', screen: [960, 200], t: 12.4, size: 56, cls: 'big' }],
      cam: (t, u) => { const k = easeIO(sstep(8.6, 11, t)); return [V(lerp(0, -2, k), lerp(1.8, 3.4, k), lerp(6.5, 9, k)), V(lerp(0, 0, k), lerp(.4, .2, k), lerp(2, -3, k)), 44]; },
      update(t) { const rn = t > 1.4 && t < 8.5; cl.visible = t < 9; cl.position.x = lerp(-6, 0, sstep(0, 2, t)); rain.forEach(r => { r.visible = rn; const k = (t * 1.4 + r.userData.o) % 1; r.position.set(r.userData.x, lerp(6, 0, k), r.userData.z); });
        cut.visible = t > 4.6 && t < 9.6; cut.position.y = lerp(-2, .2, sstep(4.6, 5.2, t)) - sstep(9.0, 9.6, t) * 2.5; seeds.forEach((s, i) => s.scale.set(1, Math.max(.001, sstep(5.8 + i * .2, 8.2 + i * .2, t) * .9), 1));
        fl.forEach((f, i) => { const k = sstep(9.3 + f.d, 10.3 + f.d, t); const s = Math.max(.001, k); dm.position.set(f.x, f.y, f.z); dm.scale.set(s * 1.2, s * .5, s * 1.2); dm.updateMatrix(); pet.setMatrixAt(i, dm.matrix); dm.position.y = f.y + .06; dm.scale.setScalar(s); dm.updateMatrix(); cen.setMatrixAt(i, dm.matrix); }); pet.instanceMatrix.needsUpdate = cen.instanceMatrix.needsUpdate = true; } });
  }

  // ---------- 7 · clear night sky: stars and giant telescopes ----------
  { const g = new THREE.Group(); g.add(new THREE.HemisphereLight('#6a7ab8', '#2a1a2a', .7)); const moon = new THREE.DirectionalLight('#a8b8ff', .8); moon.position.set(4, 6, 3); g.add(moon); const tr = terrain(80, 50, 60, 1.0, '#3a2a3a', '#5a3a4a'); g.add(tr);
    const sp = new Float32Array(2400 * 3); for (let i = 0; i < 2400; i++) { const a = rnd() * Math.PI * 2, b = rnd() * Math.PI * .45; const r = 60; sp.set([Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r + 2, Math.sin(a) * Math.cos(b) * r - 10], i * 3); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, transparent: true })); g.add(stars);
    const mw = []; for (let i = 0; i < 40; i++) { const s = sprite(GT, i % 3 ? '#c8b8ff' : '#ffd8f0', 6 + rnd() * 6, .12); const k = i / 40; s.position.set(lerp(-40, 40, k), 10 + Math.sin(k * 3) * 6 + k * 14, -45); g.add(s); mw.push(s); }
    const domes = [[-3, -2, 1.2], [1.5, -4, 1.5], [5, -1.5, 1.0]].map(([x, z, s]) => { const d = new THREE.Group(); const base = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 28), S('#e8e8f0', { flatShading: false })); base.position.y = .5; d.add(base); const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), S('#f4f4fa', { flatShading: false, metalness: .3, roughness: .4 })); cap.position.y = 1; d.add(cap); const slit = new THREE.Mesh(new THREE.BoxGeometry(.32, 1.05, .2), MB('#0a0a18')); slit.position.set(0, 1.45, .8); slit.rotation.x = -.5; d.add(slit); const glow = sprite(GT, '#ffd8a0', 1.2, .5); glow.position.set(0, 1.4, .95); d.add(glow); d.position.set(x, hN(x, z) - .1, z); d.scale.setScalar(s); g.add(d); return d; });
    scenes.push({ group: g, bg: NIGHT, labels: [{ html: 'Uno de los mejores cielos del mundo', screen: [960, 200], t: 3.4, t1: 7.0, size: 40, cls: 'big' }, { html: 'Telescopios gigantes', screen: [960, 200], t: 7.2, size: 44, cls: 'big' }],
      cam: (t, u) => { const k = easeIO(sstep(6.4, 8.4, t)); return [V(lerp(-1, 0, u), lerp(1.6, 2.4, k), lerp(9, 11, k)), V(0, lerp(8, 1.6, k), lerp(-20, -2, k)), 50]; },
      update(t) { stars.material.opacity = .6 + .4 * sstep(0, 2, t); mw.forEach((s, i) => s.material.opacity = .14 * sstep(1, 3, t)); domes.forEach((d, i) => { pop(d, 7.0 + i * .3, t, [1.2, 1.5, 1.0][i]); d.rotation.y = Math.sin(t * .3 + i) * .6; }); } });
  }

  // ---------- 8 · question: where else might life be hiding? ----------
  { const g = new THREE.Group(); lights(g, '#ff9a60', .5); const tr = terrain(40, 30, 70, .4); g.add(tr); for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.012, .01, .5 + rnd() * .6), MB('#6a3020')); c.position.set((rnd() - .5) * 4, hN(0, 0) * .4 + .02, (rnd() - .5) * 2); c.rotation.y = rnd() * 3; g.add(c); }
    const sprout = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .6, 6), S('#6cbf4a')); st.position.y = .3; sprout.add(st); [-1, 1].forEach(s => { const lf = new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), S('#7ad05a')); lf.scale.set(1.4, .3, .7); lf.position.set(s * .2, .6, 0); lf.rotation.z = s * .4; sprout.add(lf); }); sprout.position.set(0, hN(0, 0) * .4, 0); g.add(sprout); const q = text3d('?', .8, .16, S(GOLD, { flatShading: false })); q.position.set(1.2, hN(1.2, -.3) * .4 + .5, -.3); g.add(q);
    scenes.push({ group: g, bg: DUSK, cam: (t, u) => [V(lerp(-.6, .6, u), hN(0, 0) * .4 + 1.3, lerp(3.4, 3.0, u)), V(.3, hN(0, 0) * .4 + .5, 0), 42], update(t) { sprout.scale.setScalar(Math.max(.001, sstep(.3, 2.0, t))); sprout.rotation.y = Math.sin(t) * .3; const k = popS(1.6, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t * 1.4) * .4; } });
  }

  // ---------- 9 · closing: wide desert at dusk ----------
  { const g = new THREE.Group(); lights(g, '#ff8a50', .5); const tr = terrain(); g.add(tr); rocks(g, 30, [-20, 40, 6, 26]); const sun = sprite(GT, '#ffcf8a', 14, 1); sun.position.set(0, 1.5, -30); g.add(sun);
    scenes.push({ group: g, bg: DUSK, cam: (t, u) => [V(lerp(-1, 1, u), 2.2, 9), V(0, 1.2, -6), 44], update(t) {} });
  }

  return {
    theme: 'b12', fonts: ['700 60px "Oswald"', '500 60px "Oswald"'],
    css: `${fontFace('Oswald', 'oswald/files/oswald-latin-700-normal.woff2', 700)}${fontFace('Oswald', 'oswald/files/oswald-latin-500-normal.woff2', 500)}
      body.b12{--tfont:'Oswald';--chip:${RUST};--chipt:#fff;--stepbg:${GOLD};--stept:#fff;--tcol:#fff;--bar:${GOLD};--lblbg:rgba(40,20,14,.82);--accent:${GOLD}}
      body.b12 #titlecard .t{font-family:'Oswald';font-weight:700;font-size:128px;line-height:1.02;text-transform:uppercase;color:#fff;text-shadow:0 6px 24px rgba(60,20,0,.55)}
      body.b12 #titlecard .chip{background:${GOLD};color:${INK};font-family:'Oswald';font-weight:700;letter-spacing:3px;border-radius:2px}
      body.b12 #titlecard .bar{background:linear-gradient(90deg,${GOLD},${SAND});height:6px;width:calc(440px * var(--k))}
      body.b12 .lbl.box{font-family:'Oswald';font-weight:500;font-size:1.1em;letter-spacing:.5px;background:rgba(40,20,14,.8);color:#fff;border-left:6px solid ${GOLD};border-radius:2px}
      body.b12 .lbl.big{font-family:'Oswald';font-weight:700;font-size:1.25em;letter-spacing:2px;text-transform:uppercase;background:${GOLD};color:${INK};border-radius:2px;padding:4px 32px 6px}
      body.b12 #stept{font-family:'Oswald';font-weight:700;letter-spacing:1px;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.4)} body.b12 #stepn{font-family:'Oswald';font-weight:700;color:${INK};border-radius:2px}
      body.b12 #tagline span{font-family:'Oswald';font-weight:700;font-size:96px;text-transform:uppercase;letter-spacing:2px;color:#fff;text-shadow:0 6px 30px rgba(80,20,0,.6)}`,
    title: { chip: 'GEOGRAFÍA', text: 'El desierto más<br>seco del mundo', layout: 'left', hold: 5.4 },
    tagline: 'El desierto parece vacío.<br>Pero solo está esperando.', scenes };
}
