// B03 · ¿Por qué son tan importantes las abejas? — warm honeycomb macro style
export default async function (A) {
  const { THREE, scene, envTex, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, C, M, MB, rbox, shadows, text3d, glowTex, sprite } = A;
  const GT = glowTex();
  scene.environment = envTex; scene.environmentIntensity = .5;
  const warm = (g, k = 1) => { g.add(new THREE.HemisphereLight('#fff1d0', '#6a4a20', .9 * k)); const d = new THREE.DirectionalLight('#ffe2a8', 2.3 * k); d.position.set(-6, 10, 7); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -18, right: 18, top: 14, bottom: -14, near: 1, far: 60 }); d.shadow.bias = -.0005; g.add(d); };
  const BOKEH = (a, b) => `radial-gradient(circle at 18% 28%, rgba(255,226,140,.55) 0 60px, transparent 61px), radial-gradient(circle at 78% 22%, rgba(255,240,190,.35) 0 90px, transparent 91px), radial-gradient(circle at 88% 70%, rgba(255,210,110,.4) 0 50px, transparent 51px), radial-gradient(circle at 30% 80%, rgba(255,235,170,.3) 0 80px, transparent 81px), radial-gradient(ellipse at 50% 40%, ${a} 0%, ${b} 80%)`;
  // stripe texture for the abdomen
  const stripeTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); c.height = 256; for (let i = 0; i < 9; i++) { g.fillStyle = (i % 2 && i > 1 && i < 8) ? '#2a1a0c' : '#f5b82e'; g.fillRect(0, i * 256 / 9, 256, 256 / 9 + 1); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  function bee(s = 1) { const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
    const ab = new THREE.Mesh(new THREE.SphereGeometry(.5, 32, 24), new THREE.MeshStandardMaterial({ map: stripeTex, roughness: .55 })); ab.scale.set(1.35, .9, .9); ab.rotation.z = Math.PI / 2; ab.position.set(-.55, 0, 0); body.add(ab);
    const th = new THREE.Mesh(new THREE.SphereGeometry(.38, 24, 18), M('#e8a020', { roughness: .95 })); th.position.set(.15, .05, 0); body.add(th);
    const fuzz = new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 18), M('#f7c64a', { roughness: 1, transparent: true, opacity: .45 })); fuzz.position.copy(th.position); body.add(fuzz);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(.3, 24, 18), M('#2a1a0c', { roughness: .5 })); hd.position.set(.62, .02, 0); body.add(hd);
    [.17, -.17].forEach(z => { const e = new THREE.Mesh(new THREE.SphereGeometry(.14, 16, 12), M('#120a04', { roughness: .15, metalness: .3 })); e.scale.set(.8, 1.2, .7); e.position.set(.7, .08, z); body.add(e);
      const an = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .5, 6), M('#1a1008')); an.position.set(.82, .35, z * .8); an.rotation.set(z > 0 ? .4 : -.4, 0, -.6); body.add(an); });
    const st = new THREE.Mesh(new THREE.ConeGeometry(.06, .2, 8), M('#1a1008')); st.rotation.z = Math.PI / 2; st.position.set(-1.25, 0, 0); body.add(st);
    for (let i = 0; i < 3; i++) for (const z of [.18, -.18]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.025, .02, .45, 5), M('#1a1008')); l.position.set(.3 - i * .2, -.3, z); l.rotation.set(z > 0 ? -.5 : .5, 0, .2); body.add(l); }
    const wm = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .45, roughness: .1, side: THREE.DoubleSide, iridescence: .8, depthWrite: false });
    const wings = [1, -1].map(sd => { const w = new THREE.Mesh(new THREE.CircleGeometry(.55, 24), wm); w.scale.set(1, .45, 1); w.geometry.translate(-.15, 0, 0); const p = new THREE.Group(); p.add(w); w.rotation.x = -Math.PI / 2; w.position.z = sd * .45; p.position.set(.1, .38, sd * .05); body.add(p); return { p, sd }; });
    g.userData = { wings, body }; g.scale.setScalar(s); return shadows(g, true, false); }
  const flap = (b, t, amp = 1) => b.userData.wings.forEach(w => { w.p.rotation.x = w.sd * (Math.sin(t * 55) * .7 * amp + .2); });
  function flower(col = '#f06fa0', s = 1, center = '#f5b82e') { const g = new THREE.Group(); const stem = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, 3, 8), M('#4a8a3a')); stem.position.y = 1.5; g.add(stem);
    const lf = new THREE.Mesh(new THREE.SphereGeometry(.4, 12, 8), M('#5a9a40')); lf.scale.set(1, .15, .45); lf.position.set(.35, 1.0, 0); lf.rotation.z = .4; g.add(lf);
    const head = new THREE.Group(); head.position.y = 3.05; g.add(head); const pm = M(col, { roughness: .6 }); const petals = [];
    for (let i = 0; i < 10; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.42, 16, 10), pm); p.scale.set(1, .12, .45); p.geometry.translate(.42, 0, 0); p.rotation.set(0, i / 10 * Math.PI * 2, .25); head.add(p); petals.push(p); }
    const c = new THREE.Mesh(new THREE.SphereGeometry(.32, 24, 16), M(center, { roughness: .9 })); c.scale.y = .45; c.position.y = .05; head.add(c);
    const pol = []; for (let i = 0; i < 26; i++) { const a = rnd() * Math.PI * 2, r = rnd() * .26; const d = new THREE.Mesh(new THREE.SphereGeometry(.035, 6, 4), M('#ffd24a', { emissive: '#a07000', emissiveIntensity: .3 })); d.position.set(Math.cos(a) * r, .17, Math.sin(a) * r); head.add(d); pol.push(d); }
    g.userData = { head, petals, pol, pm, center: c }; g.scale.setScalar(s); return shadows(g); }
  function hexField(R, ring = 6, y = 0) { const g = new THREE.Group(); const wax = M('#e9a62a', { roughness: .45 }), honey = new THREE.MeshPhysicalMaterial({ color: '#f2a516', roughness: .1, transmission: 0, clearcoat: 1, emissive: '#7a4a00', emissiveIntensity: .25 });
    const geoW = new THREE.CylinderGeometry(R * .98, R * .98, .5, 6, 1, true), geoH = new THREE.CylinderGeometry(R * .86, R * .86, .42, 6);
    for (let q = -ring; q <= ring; q++) for (let r = -ring; r <= ring; r++) { if (Math.abs(q + r) > ring) continue; const x = R * 1.5 * q, z = R * Math.sqrt(3) * (r + q / 2);
      const w = new THREE.Mesh(geoW, wax); w.position.set(x, y, z); w.rotation.y = 0; g.add(w); const cap = new THREE.Mesh(geoH, rnd() < .6 ? honey : M('#f7d27a', { roughness: .8 })); cap.position.set(x, y - .02, z); g.add(cap); }
    return shadows(g); }
  const fruitApple = (s = 1) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(.5, 32, 24), M('#d8342a', { roughness: .35 })); b.scale.set(1, .92, 1); g.add(b); const st = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .25, 6), M('#5a3a1a')); st.position.y = .52; g.add(st); const lf = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 6), M('#4a9a3a')); lf.scale.set(1, .3, .55); lf.position.set(.14, .58, 0); g.add(lf); g.scale.setScalar(s); return shadows(g); };
  const fruitBerry = (s = 1) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.ConeGeometry(.42, .7, 20), M('#e2283a', { roughness: .4 })); b.rotation.x = Math.PI; g.add(b); const top = new THREE.Mesh(new THREE.ConeGeometry(.3, .12, 8), M('#3f8a2f')); top.position.y = .38; g.add(top); for (let i = 0; i < 18; i++) { const a = rnd() * Math.PI * 2, h = rnd() * .5 - .25; const sd = new THREE.Mesh(new THREE.SphereGeometry(.025, 5, 4), M('#f7d24a')); const r = .42 * (.5 - h) * .9 + .05; sd.position.set(Math.cos(a) * r, h, Math.sin(a) * r); g.add(sd); } g.scale.setScalar(s); return shadows(g); };
  const fruitAvo = (s = 1) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(.5, 24, 16), M('#3f6a2a', { roughness: .7 })); b.scale.set(.8, 1.15, .8); g.add(b); const half = new THREE.Mesh(new THREE.SphereGeometry(.5, 24, 16, 0, Math.PI), M('#cfe08a')); half.scale.set(.78, 1.12, .78); half.position.z = .01; half.rotation.y = -Math.PI / 2; g.add(half); const pit = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), M('#8a5a2a')); pit.position.set(0, -.1, .3); g.add(pit); g.scale.setScalar(s); return shadows(g); };
  const fruitAlmond = (s = 1) => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 10), M('#b07a44', { roughness: .8 })); b.scale.set(.7, .4, 1.1); b.position.set(i * .3 - .3, 0, (i % 2) * .15); b.rotation.y = i; g.add(b); } g.scale.setScalar(s); return shadows(g); };
  function plate(r = 2.4) { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .8, .18, 48), M('#fbf6ec', { roughness: .3 })); g.add(p); const rim = new THREE.Mesh(new THREE.TorusGeometry(r * .97, .06, 8, 64), M('#ffffff', { roughness: .3 })); rim.rotation.x = Math.PI / 2; rim.position.y = .09; g.add(rim); return shadows(g); }
  function table(w = 30, d = 18, col = '#c99a62') { const t = new THREE.Mesh(new THREE.BoxGeometry(w, .4, d), M(col, { roughness: .7 })); t.position.y = -.2; return shadows(t); }
  const flyTo = (b, p, look) => { b.position.copy(p); if (look) { const d = look.clone().sub(p); b.rotation.y = Math.atan2(-d.z, d.x); } };
  const scenes = [];

  // ---------- 0 · hook: a bee over the comb, then the plate ----------
  { const g = new THREE.Group(); warm(g); const hf = hexField(1, 7, 0); g.add(hf); const b = bee(1.4); g.add(b);
    const pl = plate(2.2); pl.position.set(4.5, .5, 1.5); g.add(pl); const fr = [fruitApple(1), fruitBerry(1), fruitAvo(.9)]; fr.forEach((f, i) => { f.position.set(4.0 + i * .9, 1.1, 1.3 + (i % 2) * .6); g.add(f); });
    scenes.push({ group: g, bg: () => BOKEH('#ffcf6a', '#c87a14'),
      cam: (t, u) => [V(lerp(-2, 3, u), lerp(5.5, 4.5, u), lerp(10, 8.5, u)), V(lerp(1, 3.5, sstep(5.5, 7.5, t)), 1.2, 0)],
      update(t) { flyTo(b, V(Math.sin(t * .8) * 1.2 + 3.2, 2.2 + Math.sin(t * 2.2) * .25, Math.cos(t * .7) * .8), V(Math.sin(t * .8 + .5) * 1.2 + 3.2, 2.2, Math.cos(t * .7 + .5) * .8)); flap(b, t);
        const k = popS(6.0, t); pl.visible = k > .001; pl.scale.setScalar(Math.max(.001, k)); fr.forEach((f, i) => { const kk = popS(6.3 + i * .2, t); f.visible = kk > .001; f.scale.setScalar(Math.max(.001, kk) * (i === 2 ? .9 : 1)); }); } });
  }

  // ---------- 1 · not only honey ----------
  { const g = new THREE.Group(); warm(g); g.add(table());
    const jar = new THREE.Group(); { const gl = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2.2, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: .25, roughness: .05, side: THREE.DoubleSide })); gl.position.y = 1.1; jar.add(gl);
      const hn = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, 1.7, 40), new THREE.MeshPhysicalMaterial({ color: '#f2a516', roughness: .1, clearcoat: 1, emissive: '#8a5200', emissiveIntensity: .35 })); hn.position.y = .88; jar.add(hn);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, .35, 40), M('#d8342a', { roughness: .5 })); lid.position.y = 2.35; jar.add(lid);
      const lab = new THREE.Mesh(new THREE.CylinderGeometry(1.005, 1.005, .8, 40, 1, true, -.9, 1.8), M('#fbf1d8')); lab.position.y = 1.1; jar.add(lab); }
    shadows(jar); g.add(jar);
    const field = new THREE.Group(); g.add(field); const fl = []; for (let i = 0; i < 26; i++) { const f = flower(['#f06fa0', '#b07ae8', '#ffffff', '#ff9a3a'][i % 4], .7 + rnd() * .3); f.position.set((rnd() - .5) * 22, 0, -3 - rnd() * 6); field.add(f); fl.push(f); }
    const path = []; for (let i = 0; i <= 60; i++) { const u = i / 60; path.push(V(-10 + u * 20, 2.8 + Math.sin(u * 12) * .8, -5 + Math.cos(u * 9) * 1.5)); } const pc = new THREE.CatmullRomCurve3(path);
    const trail = new THREE.Mesh(new THREE.TubeGeometry(pc, 300, .04, 6), MB('#fff2b0', { transparent: true, opacity: .8 })); g.add(trail); const b = bee(.8); g.add(b);
    scenes.push({ group: g, bg: () => BOKEH('#ffe2a0', '#d88a24'),
      labels: [{ html: 'Miel', p: V(0, 3.4, 0), t: .8, t1: 4.4, size: 48 }, { html: 'Su trabajo invisible', p: V(0, 6.3, -5), t: 6.0, size: 40 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 4.3) / 1.8, 0, 1)); return [V(0, lerp(2.8, 6, k), lerp(7, 16, k)), V(0, lerp(1.3, 2.4, k), lerp(0, -3, k))]; },
      update(t) { jar.rotation.y = t * .3; jar.position.x = lerp(0, -8, sstep(4.6, 6.0, t)); jar.position.z = lerp(0, 3, sstep(4.6, 6.0, t));
        const k = clamp((t - 5.0) / 3.2, 0, 1); trail.visible = t > 5.0; trail.geometry.setDrawRange(0, Math.floor(trail.geometry.index.count * k / 6) * 6); b.visible = t > 5.0; const p = pc.getPoint(k); flyTo(b, p, pc.getPoint(Math.min(1, k + .01))); flap(b, t); } });
  }

  // ---------- 2 · search: nectar and pollen ----------
  { const g = new THREE.Group(); warm(g); const f = flower('#f06fa0', 2.2); f.position.set(0, -4.4, 0); g.add(f); const b = bee(.85); g.add(b);
    const nectar = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#ffd86a', roughness: .05, clearcoat: 1, transmission: 0, emissive: '#c08000', emissiveIntensity: .6 })); g.add(nectar); const ng = sprite(GT, '#ffe08a', .9); g.add(ng);
    const stuck = []; for (let i = 0; i < 22; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 4), M('#ffd24a', { emissive: '#a07000', emissiveIntensity: .5 })); b.userData.body.add(d); d.userData.to = V(.15 + (rnd() - .5) * .6, (rnd() - .2) * .5, (rnd() - .5) * .7); stuck.push(d); }
    const land = V(.15, 3.05, 0);
    scenes.push({ group: g, step: ['1', 'La búsqueda'], bg: () => BOKEH('#ffd98a', '#c27a1c'),
      labels: [{ html: 'Néctar<span class="s">dulce</span>', p: V(-1.6, 2.5, 1), t: 4.9, t1: 9.6, size: 40 }, { html: 'Polen<span class="s">lleno de proteínas</span>', p: V(2.2, 2.4, 1), t: 6.9, t1: 9.6, size: 40 }, { html: 'Se pega a sus pelitos', p: V(.3, 4.6, 0), t: 10.9, size: 40 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 3.0) / 2.0, 0, 1)); return [V(lerp(-3, -.8, k), lerp(4.6, 4.2, k), lerp(9, 6.6, k)), V(lerp(0, .2, k), lerp(2.6, 2.9, k), 0)]; },
      update(t) { const k = easeIO(clamp((t - 1.5) / 2.6, 0, 1)); const start = V(-5, 5, 2); const p = start.clone().lerp(land, k); p.y += Math.sin(k * Math.PI) * .8; flyTo(b, p.add(V(0, (1 - k) * Math.sin(t * 3) * .2, 0)), land.clone().add(V(1, 0, 0))); b.rotation.y = 0; flap(b, t, k < .98 ? 1 : .15);
        b.userData.body.rotation.z = k >= .98 ? -.25 + Math.sin(t * 2) * .04 : 0;
        nectar.position.set(-.25, 2.82, .25); ng.position.copy(nectar.position); const nk = popS(4.8, t); nectar.visible = ng.visible = t > 4.7 && t < 9.6; nectar.scale.setScalar(Math.max(.001, nk));
        f.userData.pol.forEach((d, i) => { d.material.emissiveIntensity = t > 6.7 ? .6 + .4 * Math.sin(t * 6 + i) : .3; });
        stuck.forEach((d, i) => { const kk = ease((t - 9.9 - i * .08) / .6); d.visible = kk > 0; d.position.copy(V(.2, -.4, 0).lerp(d.userData.to, kk)); }); } });
  }

  // ---------- 3 · journey: pollination → fruit ----------
  { const g = new THREE.Group(); warm(g); const fA = flower('#f06fa0', 1.4), fB = flower('#ffffff', 1.4); fA.position.set(-6, 0, 0); fB.position.set(5, 0, 0); g.add(fA, fB);
    const b = bee(1.0); g.add(b); const curve = new THREE.CatmullRomCurve3([V(-5.6, 4.6, 0), V(-3, 6.4, 1.5), V(0, 5.6, -1), V(3, 6.2, 1), V(5.3, 4.6, 0)]);
    const drops = []; for (let i = 0; i < 26; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.06, 6, 4), M('#ffd24a', { emissive: '#a07000', emissiveIntensity: .6 })); g.add(d); drops.push(d); }
    const fruit = new THREE.Group(); const fb = new THREE.Mesh(new THREE.SphereGeometry(.7, 32, 24), M('#d8342a', { roughness: .35 })); fruit.add(fb); const seeds = []; for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), M('#3a2410')); s.scale.set(.6, 1, .6); s.position.set(Math.cos(i / 5 * 6.28) * .32, 0, Math.sin(i / 5 * 6.28) * .32); seeds.push(s); fruit.add(s); }
    fruit.position.set(5, 4.3, 0); g.add(shadows(fruit));
    scenes.push({ group: g, step: ['2', 'El viaje'], bg: () => BOKEH('#ffe4a8', '#d08a2a'),
      labels: [{ html: 'Semillas y frutos', p: V(5, 6.2, 0), t: 7.4, t1: 9.9, size: 38 }, { html: 'Polinización', p: V(0, 8.2, 0), t: 10.1, size: 56 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 6.2) / 1.4, 0, 1)); return [V(lerp(-1, 3.5, k), lerp(5, 5, k), lerp(17, 9, k)), V(lerp(-.5, 4.6, k), lerp(3.6, 4.4, k), 0)]; },
      update(t) { const k = easeIO(clamp((t - 1.8) / 3.4, 0, 1)); const p = curve.getPoint(k); const ex = sstep(6.0, 7.2, t); p.add(V(ex * 3, ex * 3, -ex * 2)); flyTo(b, p, curve.getPoint(Math.min(1, k + .01)).add(V(ex * 4, ex * 3, 0))); flap(b, t);
        drops.forEach((d, i) => { const u0 = i / 26; const born = 1.8 + u0 * 3.4; const age = t - born; d.visible = age > 0 && age < 2.5 && u0 < .9; const q = curve.getPoint(u0); d.position.set(q.x, q.y - Math.max(0, age) * 1.4, q.z); });
        const land = sstep(5.2, 5.6, t); fB.userData.center.material.color.set('#f5b82e').lerp(new THREE.Color('#ffe14a'), land);
        const pk = sstep(6.6, 7.6, t); fB.userData.petals.forEach((pt, i) => { pt.position.y = -pk * 3 * (.6 + (i % 3) * .2); pt.rotation.x = pk * (i - 5) * .3; pt.visible = pk < .98; });
        const fk = popS(7.4, t, .8); fruit.visible = fk > .001; fruit.scale.setScalar(Math.max(.001, fk) * (.6 + .4 * sstep(7.4, 9.6, t))); fruit.rotation.y = t * .5; fB.userData.head.visible = pk < .99 || true; } });
  }

  // ---------- 4 · result: foods and 3 of 4 crops ----------
  { const g = new THREE.Group(); warm(g); g.add(table(34, 20, '#c99a62')); const pl = plate(3.2); pl.position.set(-3.5, .1, 0); g.add(pl);
    const items = [[fruitApple(1.1), 1.9], [fruitBerry(1.1), 5.3], [fruitAvo(1.0), 6.6], [fruitAlmond(1.2), 7.7]]; items.forEach(([f, t0], i) => { f.position.set(-5.2 + i * 1.15, .9, (i % 2) * .7 - .3); f.userData.t0 = t0; g.add(f); });
    const crops = []; for (let i = 0; i < 4; i++) { const c = new THREE.Group(); const pot = new THREE.Mesh(new THREE.CylinderGeometry(.55, .45, .8, 24), M('#c97b54', { roughness: .8 })); pot.position.y = .4; c.add(pot); const fl = flower(i < 3 ? ['#f06fa0', '#ffffff', '#b07ae8'][i] : '#9aa0a8', .55); fl.position.y = .7; c.add(fl);
      const badge = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), MB(C.y)); badge.position.set(.6, 2.6, 0); c.add(badge); c.userData = { badge, fl, on: i < 3 }; c.position.set(2.5 + i * 1.7, 0, .5); g.add(c); crops.push(c); }
    scenes.push({ group: g, step: ['3', 'El resultado'], bg: () => BOKEH('#ffe4a8', '#d08a2a'),
      labels: [{ html: 'manzanas', p: V(-5.2, 2.1, 0), t: 2.2, t1: 9.6, box: false, size: 32 }, { html: 'frutillas', p: V(-4.05, 2.1, .7), t: 5.5, t1: 9.6, box: false, size: 32 }, { html: 'paltas', p: V(-2.9, 2.3, 0), t: 6.8, t1: 9.6, box: false, size: 32 }, { html: 'almendras', p: V(-1.75, 1.8, .7), t: 7.9, t1: 9.6, box: false, size: 32 },
        { html: '3 de cada 4 cultivos dependen de polinizadores', p: V(5.05, 4.4, .5), t: 10.0, size: 38 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 9.4) / 1.4, 0, 1)); return [V(lerp(-3.5, 1, k), lerp(4.5, 5, k), lerp(8, 12, k)), V(lerp(-3.5, 2.4, k), lerp(.9, 1.6, k), 0)]; },
      update(t) { items.forEach(([f]) => { const k = popS(f.userData.t0, t); f.visible = k > .001; f.scale.setScalar(Math.max(.001, k) * (f === items[3][0] ? 1.2 : 1.1)); f.rotation.y = t * .4; });
        crops.forEach((c, i) => { const k = popS(9.9 + i * .25, t); c.visible = k > .001; c.scale.setScalar(Math.max(.001, k)); c.userData.badge.visible = c.userData.on && t > 11.6 + i * .3; c.userData.badge.scale.setScalar(Math.max(.001, popS(11.6 + i * .3, t))); }); } });
  }

  // ---------- 5 · if they disappeared ----------
  { const g = new THREE.Group(); warm(g); const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), M('#b8a060', { roughness: 1 })); ground.rotation.x = -Math.PI / 2; g.add(shadows(ground));
    const stalks = []; for (let i = 0; i < 60; i++) { const s = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, 2.4, 5), M('#c9a446')); st.position.y = 1.2; s.add(st); const ear = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), M(i % 3 === 2 ? '#e8c84a' : '#d9b04a')); ear.scale.set(1, 3, 1); ear.position.y = 2.6; s.add(ear); s.position.set(-9 + (i % 12) * .7 + rnd() * .3, 0, -2 - Math.floor(i / 12) * .7); g.add(s); stalks.push(s); }
    const wind = []; for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(1.2, .03, 6, 40, Math.PI * .8), MB('#ffffff', { transparent: true, opacity: .7 })); w.position.set(-8 + i * 1.6, 3.4 + (i % 2) * .6, 0); w.rotation.z = Math.PI * .1; g.add(w); wind.push(w); }
    const pl = plate(2.6); pl.position.set(5.5, .1, 1); g.add(pl); const fr = [fruitApple(1), fruitBerry(1), fruitAvo(.9), fruitApple(.8), fruitBerry(.9)]; fr.forEach((f, i) => { f.position.set(4.4 + (i % 3) * 1.0, .75, .5 + Math.floor(i / 3) * 1.0); g.add(f); });
    scenes.push({ group: g, bg: () => BOKEH('#ffeab8', '#d8a24a'),
      labels: [{ html: 'Trigo, arroz y maíz: se polinizan con el viento', p: V(-5, 4.8, 0), t: 4.6, size: 36 }, { html: 'Menos frutas y verduras', p: V(5.5, 3.4, 1), t: 8.0, size: 38 }],
      cam: (t, u) => [V(lerp(-1.5, 1.5, u), 5, 14), V(0, 1.8, 0)],
      update(t) { stalks.forEach((s, i) => { s.rotation.z = Math.sin(t * 2 + i * .3) * .12 * (t > 4.4 ? 1.6 : .6); }); wind.forEach((w, i) => { w.visible = t > 4.4; w.position.x = -9 + ((t * 3 + i * 1.6) % 10); w.material.opacity = .7 * Math.sin(((t * 3 + i * 1.6) % 10) / 10 * Math.PI); });
        fr.forEach((f, i) => { const k = i < 2 ? 1 : 1 - sstep(8.2 + i * .4, 9.2 + i * .4, t); f.visible = k > .01; f.scale.setScalar(Math.max(.001, k) * (i === 2 ? .9 : 1)); }); } });
  }

  // ---------- 6 · waggle dance (top-down) ----------
  { const g = new THREE.Group(); warm(g, 1.1); const hf = hexField(.7, 10, 0); g.add(hf);
    const fig = []; for (let i = 0; i <= 200; i++) { const u = i / 200 * Math.PI * 2; fig.push(V(Math.sin(u) * 2.2, .5, Math.sin(u * 2) * 1.0)); } const fc = new THREE.CatmullRomCurve3(fig, true);
    const trail = new THREE.Mesh(new THREE.TubeGeometry(fc, 400, .06, 8, true), MB('#fff2b0')); g.add(trail); const b = bee(.9); g.add(b);
    const arrow = new THREE.Group(); { const sh = new THREE.Mesh(new THREE.BoxGeometry(5, .15, .15), MB('#ffffff')); sh.position.x = 2.5; arrow.add(sh); const hd = new THREE.Mesh(new THREE.ConeGeometry(.35, .7, 16), MB('#ffffff')); hd.rotation.z = -Math.PI / 2; hd.position.x = 5.2; arrow.add(hd); } arrow.position.set(0, .7, 0); arrow.rotation.y = -.5; g.add(arrow);
    const tf = flower('#b07ae8', 1); tf.position.set(5.6 * Math.cos(.5), .2, 5.6 * Math.sin(.5)); tf.rotation.x = 0; g.add(tf);
    scenes.push({ group: g, step: ['DATO', 'El baile'], bg: () => BOKEH('#ffcf6a', '#b86a10'),
      labels: [{ html: 'Hacia dónde', p: V(3.2, 1, 2.6), t: 7.0, size: 38 }, { html: 'A qué distancia', p: V(5, 1, 5.2), t: 9.1, size: 38 }],
      cam: (t, u) => [V(lerp(0, 1, u), 11, lerp(4, 5, u)), V(lerp(0, 1.2, u), 0, lerp(.6, 1.4, u))],
      update(t) { const k = clamp((t - 1.0) / 1.6, 0, 1); trail.geometry.setDrawRange(0, Math.floor(trail.geometry.index.count * (t > 5.0 ? 1 : 0) / 6) * 6); trail.visible = t > 5.0; const uu = ((t - 1) * .22) % 1; const p = fc.getPoint(uu); flyTo(b, p, fc.getPoint((uu + .01) % 1)); b.userData.body.rotation.x = Math.sin(t * 30) * .25; flap(b, t, .3);
        arrow.visible = t > 6.8; arrow.scale.x = Math.max(.001, ease((t - 6.8) / 1.0)); const tk = popS(8.8, t); tf.visible = tk > .001; tf.scale.setScalar(Math.max(.001, tk)); } });
  }

  // ---------- 7 · threats ----------
  { const g = new THREE.Group(); warm(g, .9); const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), M('#9a8a5a', { roughness: 1 })); ground.rotation.x = -Math.PI / 2; g.add(shadows(ground));
    const fl = []; for (let i = 0; i < 18; i++) { const f = flower(['#f06fa0', '#b07ae8', '#ffffff'][i % 3], .8); f.position.set(-7 + (i % 9) * 1.7, 0, -1 - Math.floor(i / 9) * 2); g.add(f); fl.push(f); }
    const spray = []; for (let i = 0; i < 70; i++) { const s = sprite(GT, '#d8d8c8', 1.2, .5); s.material.blending = THREE.NormalBlending; g.add(s); spray.push(s); }
    scenes.push({ group: g, step: ['HOY', 'Amenazas'], bg: () => 'radial-gradient(ellipse at 50% 40%, #d8c8a0 0%, #7a6a4a 85%)',
      labels: [{ html: 'Pesticidas', p: V(-4, 5.2, -1), t: 3.0, size: 40 }, { html: 'Pérdida de flores silvestres', p: V(4, 5.2, -1), t: 4.2, size: 40 }],
      cam: (t, u) => [V(0, 5, 13), V(0, 1.8, -1)],
      update(t) { spray.forEach((s, i) => { const a = ((t * .6 + i / 70) % 1); s.visible = t > 2.9; s.position.set(-8 + a * 9 + Math.sin(i) * .6, 5 - a * 3 + Math.cos(i * 1.7) * .5, -1 + Math.sin(i * 2.3)); s.material.opacity = .45 * Math.sin(a * Math.PI); });
        fl.forEach((f, i) => { const k = sstep(3.4 + (i % 9) * .15, 4.6 + (i % 9) * .15, t) * (i % 2 ? 1 : .6); f.userData.head.rotation.z = k * 1.2; f.userData.pm.color.set(['#f06fa0', '#b07ae8', '#ffffff'][i % 3]).lerp(new THREE.Color('#7a6a50'), k); f.position.y = -k * (i > 8 ? 2.5 : .3); }); } });
  }

  // ---------- 8 · question: your breakfast ----------
  { const g = new THREE.Group(); warm(g); g.add(table(30, 18, '#b88a52')); const pl = plate(2.6); pl.position.set(-1.5, .1, 0); g.add(pl);
    const cup = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(.7, .55, 1.3, 32), M('#ffffff', { roughness: .3 })); c.position.y = .65; cup.add(c); const h = new THREE.Mesh(new THREE.TorusGeometry(.32, .08, 10, 24), M('#ffffff', { roughness: .3 })); h.position.set(.75, .7, 0); cup.add(h); const milk = new THREE.Mesh(new THREE.CylinderGeometry(.64, .64, .05, 32), M('#f3e9d8')); milk.position.y = 1.25; cup.add(milk); } cup.position.set(2.8, .1, -.6); g.add(shadows(cup));
    const items = [fruitApple(.9), fruitBerry(.9), fruitAvo(.8), fruitAlmond(1)]; items.forEach((f, i) => { f.position.set(-2.6 + i * .8, .7, (i % 2) * .6 - .3); g.add(f); });
    const q = text3d('?', 1.4, .35, M(C.y, { roughness: .3 })); q.position.set(0, 3.6, 0); g.add(q); const b = bee(.8); g.add(b);
    scenes.push({ group: g, bg: () => BOKEH('#ffe4a8', '#d08a2a'), cam: (t, u) => [V(lerp(-1.5, 1.5, u), 4.5, 8.5), V(0, 1.2, 0)],
      update(t) { const k = popS(2.4, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t) * .4; flyTo(b, V(Math.cos(t * .9) * 3, 2.6 + Math.sin(t * 2) * .3, Math.sin(t * .9) * 1.6), V(Math.cos(t * .9 + .2) * 3, 2.6, Math.sin(t * .9 + .2) * 1.6)); flap(b, t); items.forEach((f, i) => f.rotation.y = t * .3 + i); } });
  }

  // ---------- 9 · closing ----------
  { const g = new THREE.Group(); warm(g, 1.1); const hf = hexField(1, 7, -1.2); hf.position.z = -4; g.add(hf); const f = flower('#f06fa0', 1.8); f.position.set(.5, -1, 0); g.add(f); const b = bee(1.1); g.add(b);
    scenes.push({ group: g, bg: () => BOKEH('#ffcf6a', '#c87a14'), cam: (t, u) => [V(lerp(-1, 1, u), lerp(4.5, 6, u), lerp(9, 12, u)), V(.5, 3.2, 0)],
      update(t) { flyTo(b, V(.5 + Math.sin(t) * .3, 5.0 + Math.sin(t * 2) * .15, .3), V(2, 5, .3)); flap(b, t); } });
  }

  return {
    theme: 'b3', fonts: ['600 60px Poppins', '500 40px Poppins'],
    css: `body.b3{--tfont:'Poppins';--chip:#2a1a0c;--chipt:#ffd36b;--stepbg:#2a1a0c;--stept:#ffd36b;--tcol:#fff;--bar:#2a1a0c;--lblbg:rgba(42,26,12,.86);--lblfont:'Poppins';--accent:#ffd36b}
      body.b3 #titlecard .t{font-weight:700;font-size:84px;letter-spacing:-2px;text-shadow:0 6px 24px rgba(90,50,0,.45)} body.b3 #titlecard .chip{clip-path:polygon(6% 0,94% 0,100% 50%,94% 100%,6% 100%,0 50%);padding:6px 40px 10px;font-weight:600}
      body.b3 #titlecard.tc-left{background:linear-gradient(90deg,rgba(120,64,0,.55) 0%,rgba(120,64,0,.35) 70%,rgba(120,64,0,0) 100%)} body.b3 #stepn{font-weight:700} body.b3 #stept{font-weight:700} body.b3 #tagline span{font-weight:700;font-size:70px}`,
    title: { chip: 'CIENCIAS NATURALES', text: '¿Por qué son tan<br>importantes las abejas?', layout: 'left', hold: 5.6 },
    tagline: 'Pequeñas y trabajadoras:<br>sostienen gran parte de lo que comemos.', scenes };
}
