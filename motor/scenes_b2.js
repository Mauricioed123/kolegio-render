// B02 · ¿Por qué se extinguieron los dinosaurios? — low-poly museum diorama style
export default async function (A) {
  const { THREE, scene, envTex, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, C, M, MB, rbox, shadows, text3d, glowTex, sprite } = A;
  const GT = glowTex();
  const F = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .9, flatShading: true }, o));
  scene.environment = null;
  const sunLights = (g, warm = '#ffe2b0', k = 1) => { g.add(new THREE.HemisphereLight('#ffe9cc', '#4a3a28', .8 * k)); const d = new THREE.DirectionalLight(warm, 2.4 * k); d.position.set(-14, 16, 10); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -30, right: 30, top: 25, bottom: -25, near: 1, far: 90 }); d.shadow.bias = -.0005; g.add(d); return d; };
  function terrain(w, d, seg = 70, amp = 1, cA = '#7aa850', cB = '#c9a46a', seed = 1) { const g = new THREE.PlaneGeometry(w, d, seg, Math.round(seg * d / w)); g.rotateX(-Math.PI / 2); const p = g.attributes.position; const col = [];
    const cg = new THREE.Color(cA), cs = new THREE.Color(cB);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const h = (Math.sin(x * .21 + seed) + Math.cos(z * .17 + seed * 1.7) + .6 * Math.sin((x + z) * .4 + seed)) * amp * (.3 + sstep(-d * .05, -d * .45, z) * 1.6) + (rnd() - .5) * .25; p.setY(i, h); }
    g.computeVertexNormals(); const ng = g.toNonIndexed(); const np = ng.attributes.position; for (let i = 0; i < np.count; i += 3) { const y = (np.getY(i) + np.getY(i + 1) + np.getY(i + 2)) / 3; const c = cs.clone().lerp(cg, clamp(.55 + y * .35 + (rnd() - .5) * .25, 0, 1)); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); }
    ng.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); ng.computeVertexNormals(); return new THREE.Mesh(ng, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })); }
  function conifer(s = 1, c = '#3f7d3a') { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.12, .16, .8, 5), F('#6b4a2f')); tr.position.y = .4; g.add(tr); for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.ConeGeometry(.9 - i * .22, 1.2, 6), F(c)); k.position.y = 1.1 + i * .55; g.add(k); } g.scale.setScalar(s); return g; }
  function cycad(s = 1, c = '#5f9a3e') { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.18, .26, 1.4, 6), F('#7a5a36')); tr.position.y = .7; g.add(tr); for (let i = 0; i < 7; i++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(.22, 1.8, 4), F(c)); lf.geometry.translate(0, .9, 0); lf.position.y = 1.4; lf.rotation.set(1.0, i / 7 * Math.PI * 2, 0, 'YXZ'); g.add(lf); } g.scale.setScalar(s); return g; }
  function fern(s = 1, c = '#6fae46') { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(.12, 1.1, 3), F(c)); lf.geometry.translate(0, .55, 0); lf.rotation.set(.7, i / 6 * Math.PI * 2, 0, 'YXZ'); g.add(lf); } g.scale.setScalar(s); g.userData.mat = g.children[0].material; g.children.forEach(m => m.material = g.userData.mat); return g; }
  const chain = (pts, r0, r1, mat, n = 9) => { const g = new THREE.Group(); const c = new THREE.CatmullRomCurve3(pts); for (let i = 0; i <= n; i++) { const u = i / n; const s = new THREE.Mesh(new THREE.IcosahedronGeometry(lerp(r0, r1, u), 1), mat); s.position.copy(c.getPoint(u)); g.add(s); } return g; };
  function sauropod(col = '#8a9a6a') { const g = new THREE.Group(); const m = F(col); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), m); b.scale.set(2.1, 1.15, 1.1); b.position.y = 2.6; g.add(b);
    g.add(chain([V(1.6, 3.0, 0), V(2.6, 4.2, 0), V(3.2, 5.6, 0), V(3.6, 6.4, 0)], .55, .28, m, 10)); const h = new THREE.Mesh(new THREE.IcosahedronGeometry(.42, 0), m); h.scale.set(1.5, .8, .8); h.position.set(3.95, 6.55, 0); g.add(h);
    g.add(chain([V(-1.8, 2.8, 0), V(-3.2, 2.3, 0), V(-4.6, 1.6, 0), V(-5.8, 1.2, 0)], .55, .1, m, 12));
    const legs = []; [[1.1, .55], [1.1, -.55], [-1.1, .55], [-1.1, -.55]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.32, .38, 2.2, 6), m); l.geometry.translate(0, -1.1, 0); l.position.set(x, 2.3, z); g.add(l); legs.push(l); });
    g.userData = { legs, mat: m }; return shadows(g); }
  function theropod(col = '#b8743a') { const g = new THREE.Group(); const m = F(col); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), m); b.scale.set(1.5, .85, .75); b.position.y = 2.4; b.rotation.z = .15; g.add(b);
    g.add(chain([V(1.0, 2.8, 0), V(1.5, 3.3, 0), V(1.9, 3.6, 0)], .5, .4, m, 4)); const h = new THREE.Mesh(new THREE.BoxGeometry(1.3, .6, .6), m); h.position.set(2.45, 3.75, 0); h.rotation.z = -.1; g.add(h); const jaw = new THREE.Mesh(new THREE.BoxGeometry(1.0, .2, .5), m); jaw.position.set(2.4, 3.35, 0); g.add(jaw);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), F('#111')); eye.position.set(2.5, 3.9, .3); g.add(eye); const eye2 = eye.clone(); eye2.position.z = -.3; g.add(eye2);
    g.add(chain([V(-1.2, 2.6, 0), V(-2.4, 2.5, 0), V(-3.6, 2.3, 0), V(-4.6, 2.1, 0)], .5, .08, m, 10));
    const legs = []; [.35, -.35].forEach(z => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.28, .2, 2.0, 6), m); l.geometry.translate(0, -1.0, 0); l.position.set(-.2, 2.1, z); g.add(l); legs.push(l); });
    [.3, -.3].forEach(z => { const a = new THREE.Mesh(new THREE.CylinderGeometry(.08, .06, .6, 5), m); a.position.set(1.1, 2.3, z); a.rotation.z = -.8; g.add(a); });
    g.userData = { legs, mat: m, jaw }; return shadows(g); }
  function stego(col = '#7c8a45') { const g = new THREE.Group(); const m = F(col); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), m); b.scale.set(2.0, 1.1, 1.0); b.position.y = 1.9; g.add(b);
    const h = new THREE.Mesh(new THREE.IcosahedronGeometry(.4, 0), m); h.scale.set(1.4, .8, .8); h.position.set(2.4, 1.4, 0); g.add(h); g.add(chain([V(1.8, 1.8, 0), V(2.2, 1.5, 0)], .45, .4, m, 3));
    g.add(chain([V(-1.8, 2.0, 0), V(-3.0, 1.6, 0), V(-4.0, 1.2, 0)], .5, .12, m, 8));
    const pm = F('#c9763a'); for (let i = 0; i < 7; i++) { const x = -1.8 + i * .6; const p = new THREE.Mesh(new THREE.ConeGeometry(.42, .9 - Math.abs(i - 3) * .1, 4), pm); p.scale.z = .25; p.position.set(x, 3.0 - Math.abs(i - 3) * .12, 0); g.add(p); }
    const legs = []; [[1.0, .5], [1.0, -.5], [-1.0, .5], [-1.0, -.5]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.26, .3, 1.4, 6), m); l.geometry.translate(0, -.7, 0); l.position.set(x, 1.5, z); g.add(l); legs.push(l); });
    g.userData = { legs, mat: m }; return shadows(g); }
  function bird(col = '#a47a4a', breast = '#e0b98a') { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 1), F(col)); b.scale.set(1.3, 1, .9); b.position.y = 1.1; g.add(b);
    const br = new THREE.Mesh(new THREE.IcosahedronGeometry(.45, 1), F(breast)); br.position.set(.35, .95, 0); g.add(br); const h = new THREE.Mesh(new THREE.IcosahedronGeometry(.36, 1), F(col)); h.position.set(.75, 1.6, 0); g.add(h);
    const bk = new THREE.Mesh(new THREE.ConeGeometry(.1, .32, 4), F('#e8b33a')); bk.rotation.z = -Math.PI / 2; bk.position.set(1.15, 1.58, 0); g.add(bk);
    [.18, -.18].forEach(z => { const e = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 4), F('#111')); e.position.set(.95, 1.7, z); g.add(e); });
    const wings = [.5, -.5].map(z => { const w = new THREE.Mesh(new THREE.ConeGeometry(.35, 1.1, 3), F('#7a5532')); w.geometry.translate(0, -.5, 0); w.rotation.set(Math.PI / 2 * Math.sign(z), 0, 1.4); w.position.set(-.1, 1.25, z * .9); g.add(w); return w; });
    const tail = new THREE.Mesh(new THREE.ConeGeometry(.25, .9, 3), F('#7a5532')); tail.rotation.z = 1.9; tail.position.set(-.95, 1.0, 0); g.add(tail);
    [.15, -.15].forEach(z => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .5, 4), F('#d9a24a')); l.position.set(0, .3, z); g.add(l); });
    g.userData = { wings }; return shadows(g); }
  function person(col = '#3b6fd8') { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.28, .36, 1.2, 6), F(col)); b.position.y = 1.3; g.add(b); const h = new THREE.Mesh(new THREE.IcosahedronGeometry(.26, 1), F('#e0b48a')); h.position.y = 2.15; g.add(h); [.15, -.15].forEach(z => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .8, 5), F('#2d3748')); l.position.set(0, .4, z); g.add(l); }); return shadows(g); }
  function xMark(s = 1) { const g = new THREE.Group(); for (const k of [-1, 1]) { const b = rbox(2.8, .42, .35, .18, M(C.r, { roughness: .4 })); b.rotation.z = k * .78; g.add(b); } g.scale.setScalar(s); return shadows(g); }
  const walk = (d, t, sp = 3) => d.userData.legs.forEach((l, i) => { l.rotation.z = Math.sin(t * sp + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * .28; });
  const SKY = (a, b, c) => `linear-gradient(180deg, ${a} 0%, ${b} 60%, ${c} 100%)`;
  const scenes = [];

  // ---------- 0 · golden-age herd, then a streak ----------
  { const g = new THREE.Group(); const dl = sunLights(g); const tr = terrain(140, 90, 80, 1.2, '#7aa850', '#d6b47a', 3); tr.position.z = -20; g.add(tr);
    for (let i = 0; i < 26; i++) { const t = rnd() < .5 ? conifer(1.2 + rnd(), rnd() < .5 ? '#3f7d3a' : '#4f8a3a') : cycad(1 + rnd() * .6); t.position.set((rnd() - .5) * 120, 0, -20 - rnd() * 50); if (Math.abs(t.position.x) < 14 && t.position.z > -34) t.position.z -= 18; g.add(shadows(t)); }
    const herd = [sauropod('#8a9a6a'), sauropod('#7e8f63'), sauropod('#93a173')]; herd.forEach((d, i) => { d.position.set(6 + i * 7, 0, -14 - i * 5); d.scale.setScalar(1 - i * .12); d.rotation.y = .15; g.add(d); });
    const ast = sprite(GT, '#ffd7a0', 2.5); g.add(ast); const trail = []; for (let i = 0; i < 14; i++) { const s = sprite(GT, '#ff9a4a', 2 - i * .1, .8 - i * .05); g.add(s); trail.push(s); }
    scenes.push({ group: g, bg: (t) => { const k = sstep(7.2, 9.4, t); return k < .5 ? SKY('#f6b562', '#f9d79c', '#fbe8c4') : SKY('#5b2a1e', '#9a4a2a', '#d9874a'); },
      cam: (t, u) => [V(lerp(-6, -2, u), lerp(4.5, 5.2, u), lerp(20, 16, u)), V(lerp(6, 10, u), lerp(4.5, 5.5, u), -14)],
      update(t) { herd.forEach((d, i) => { d.position.x = 6 + i * 7 + t * .45; walk(d, t + i, 2.4); }); dl.intensity = 2.4 * (1 - .55 * sstep(7.5, 9.4, t));
        const k = clamp((t - 7.2) / 2.3, 0, 1); const p0 = V(40, 26, -60), p1 = V(10, 4, -80); ast.visible = t > 7.2; ast.position.copy(p0.clone().lerp(p1, k)); trail.forEach((s, i) => { s.visible = ast.visible; s.position.copy(p0.clone().lerp(p1, Math.max(0, k - i * .025))); }); } });
  }

  // ---------- 1 · two myths (with red X) ----------
  { const g = new THREE.Group(); sunLights(g, '#fff0d8', 1.05);
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, .4, 6), F('#d9c3a0')); floor.position.y = -.2; g.add(shadows(floor));
    const ped = (x) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, .8, 8), F('#efe2c8')); p.position.set(x, .4, 0); g.add(shadows(p)); const top = terrain(8, 8, 12, .15, '#7aa850', '#c9a46a', x); top.position.set(x, .85, 0); top.scale.set(.95, 1, .95); const cm = new THREE.Mesh(new THREE.CircleGeometry(4.1, 8), F('#7aa850')); cm.rotation.x = -Math.PI / 2; cm.position.set(x, .82, 0); g.add(cm); return p; };
    ped(-5.5); ped(5.5);
    const th = theropod(); th.scale.setScalar(.75); th.position.set(-4.8, .8, 0); th.rotation.y = -.5; g.add(th); const hu = person(); hu.scale.setScalar(1.05); hu.position.set(-7.5, .8, .8); hu.rotation.y = .6; g.add(hu);
    const ghost = sauropod('#9aa58a'); ghost.scale.setScalar(.55); ghost.position.set(5.0, .8, 0); ghost.rotation.y = -.3; g.add(ghost); ghost.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; } });
    const x1 = xMark(1.1), x2 = xMark(1.1); x1.position.set(-5.5, 3.6, 3); x2.position.set(5.5, 3.6, 3); g.add(x1, x2);
    scenes.push({ group: g, bg: () => 'radial-gradient(ellipse at 50% 30%, #f3e4c6 0%, #c8ab80 80%)',
      labels: [{ html: '«Convivieron con los humanos»', p: V(-5.5, -.6, 4), t: 5.7, size: 36 }, { html: '«Desaparecieron todos»', p: V(5.5, -.6, 4), t: 8.5, size: 36 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 4.4) / .9, 0, 1)), k2 = easeIO(clamp((t - 8.0) / .9, 0, 1)), k3 = easeIO(clamp((t - 12.3) / 1.2, 0, 1)); const x = lerp(lerp(lerp(0, -4.5, k), 4.5, k2), 0, k3); const z = lerp(lerp(19, 12.5, Math.max(k, k2) * (1 - k3)), 19, 0); return [V(x, lerp(6, 5, k), lerp(19, 12.5, (k + k2 > 0 ? 1 : 0) * (1 - k3) * Math.max(k, k2))), V(x, 2.6, 0)]; },
      update(t) { th.userData.jaw.rotation.z = Math.max(0, Math.sin(t * 3)) * .2; ghost.traverse(o => { if (o.isMesh) o.material.opacity = 1 - .7 * sstep(9.5, 11, t); });
        [[x1, 7.9], [x2, 11.6]].forEach(([x, t0]) => { const k = popS(t0, t); x.visible = k > .001; x.scale.setScalar(Math.max(.001, k) * 1.1); }); } });
  }

  // ---------- 2 · reign: geological timeline + three dinos ----------
  { const g = new THREE.Group(); sunLights(g, '#fff0d8', 1.05); const tr = terrain(120, 70, 70, .8, '#86b05a', '#d8bc86', 9); tr.position.z = -18; g.add(tr);
    for (let i = 0; i < 20; i++) { const t = rnd() < .5 ? conifer(1 + rnd()) : cycad(.9 + rnd() * .5); t.position.set((rnd() - .5) * 100, 0, -26 - rnd() * 30); g.add(shadows(t)); }
    const seg = [['TRIÁSICO', '#d98b4a', 51], ['JURÁSICO', '#6aa84f', 56], ['CRETÁCICO', '#4d8fbf', 79]]; const L = 22, x0 = -11; let acc = 0;
    const bars = seg.map(([n, c, w]) => { const len = w / 186 * L; const b = rbox(len - .08, .9, .5, .12, M(c, { roughness: .5 })); b.position.set(x0 + (acc + len / 2), 6.2, 2); acc += len; g.add(shadows(b)); b.userData = { len, n, x: x0 + acc - len / 2 }; return b; });
    const d1 = sauropod(), d2 = theropod(), d3 = stego(); d1.scale.setScalar(.8); d1.position.set(-8, 0, -2); d2.position.set(0, 0, 0); d3.position.set(7.5, 0, -1); [d1, d2, d3].forEach(d => { d.rotation.y = .3; g.add(d); });
    scenes.push({ group: g, step: ['1', 'Su reinado'], bg: () => SKY('#8ec5e8', '#cfe6f2', '#f1e6cc'),
      labels: [...bars.map((b, i) => ({ html: b.userData.n, p: V(b.userData.x, 6.2, 2.4), t: 2.4 + i * 1.6, t1: 10.3, box: false, size: 30 })), { html: '230 millones de años', p: V(x0, 7.6, 2), t: 2.4, t1: 10.3, size: 34 }, { html: '66 millones', p: V(x0 + L, 7.6, 2), t: 7.4, t1: 10.3, size: 34 },
        { html: 'Gigantes de cuello largo', p: V(-8, -.4, 2), t: 11.7, size: 32 }, { html: 'Cazadores veloces', p: V(0, -.4, 2.5), t: 13.8, size: 32 }, { html: 'Cubiertos de placas', p: V(7.5, -.4, 2), t: 15.3, size: 32 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 10.6) / 1.4, 0, 1)); return [V(0, lerp(7.5, 5.5, k), lerp(25, 21, k)), V(0, lerp(5.6, 2.8, k), lerp(0, -1, k))]; },
      update(t) { const fo = 1 - sstep(10.4, 11.0, t); bars.forEach((b, i) => { const k = ease((t - 2.2 - i * 1.6) / 1.0) * fo; b.visible = k > 0.01; b.scale.x = Math.max(.001, k); b.position.x = b.userData.x - b.userData.len / 2 * (1 - k); });
        [[d1, 11.5], [d2, 13.6], [d3, 15.1]].forEach(([d, t0]) => { const k = popS(t0, t); d.visible = k > .001; d.scale.setScalar(Math.max(.001, k) * (d === d1 ? .8 : 1)); walk(d, t, 2); }); } });
  }

  // ---------- 3 · impact: space, then fire, waves and dust ----------
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#ffffff', .25)); const sd = new THREE.DirectionalLight('#fff4e0', 2.6); sd.position.set(-10, 4, 8); g.add(sd);
    const earthG = new THREE.IcosahedronGeometry(5, 9); const ep = earthG.attributes.position; const ecol = []; const ng = earthG.toNonIndexed(); const np = ng.attributes.position;
    for (let i = 0; i < np.count; i += 3) { const c = V(np.getX(i), np.getY(i), np.getZ(i)).normalize(); const nz = Math.sin(c.x * 3.1 + 1.3) + Math.cos(c.y * 2.7 + .5) + Math.sin(c.z * 3.8 + .4) + .5 * Math.sin(c.x * 9 + c.z * 7); const land = nz > .55; const col = new THREE.Color(land ? (rnd() < .5 ? '#6f9a4a' : '#a88a52') : (rnd() < .5 ? '#2a5f9e' : '#2f6aaa')); for (let k = 0; k < 3; k++) ecol.push(col.r, col.g, col.b); }
    ng.setAttribute('color', new THREE.Float32BufferAttribute(ecol, 3)); ng.computeVertexNormals(); const earth = new THREE.Mesh(ng, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .9 })); g.add(earth); const halo = sprite(GT, '#5aa0ff', 15, .35); g.add(halo);
    const hitDir = V(.35, .55, .76).normalize(); const pin = new THREE.Mesh(new THREE.ConeGeometry(.18, .5, 6), MB('#ffea7a')); g.add(pin);
    const astG = new THREE.DodecahedronGeometry(.16, 0); const ast = new THREE.Mesh(astG, F('#5a4a3e')); g.add(ast); const glow = sprite(GT, '#ffcf8a', 1.5); g.add(glow);
    const trail = []; for (let i = 0; i < 18; i++) { const s = sprite(GT, i < 6 ? '#ffd29a' : '#ff7a2a', 1.1 - i * .045, .85 - i * .04); g.add(s); trail.push(s); }
    const flash = sprite(GT, '#fff4d0', 1); g.add(flash); const shock = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 64), MB('#ffcf8a', { transparent: true, side: THREE.DoubleSide })); g.add(shock);
    // ground part (offset at x=300)
    const G2 = new THREE.Group(); G2.position.set(300, 0, 0); g.add(G2); const gl = sunLights(G2, '#ff9a5a', .9); const tr2 = terrain(120, 70, 70, 1, '#5b7a3a', '#8a6a42', 4); tr2.position.z = -18; G2.add(tr2);
    const fires = []; for (let i = 0; i < 40; i++) { const f = sprite(GT, rnd() < .5 ? '#ff7a2a' : '#ffb347', 2 + rnd() * 2.5, .9); f.position.set((rnd() - .5) * 50, 1 + rnd() * 2, -10 - rnd() * 30); G2.add(f); fires.push(f); }
    const trees2 = []; for (let i = 0; i < 18; i++) { const t = conifer(1.2 + rnd(), '#3f5d2a'); t.position.set((rnd() - .5) * 60, 0, -12 - rnd() * 26); G2.add(shadows(t)); trees2.push(t); }
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(60, 20, 60, 20), F('#2f5f8a')); sea.rotation.x = -Math.PI / 2; sea.position.set(26, .3, -26); G2.add(sea);
    const wave = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 22, 8, 1, false, 0, Math.PI), F('#4a86b8')); wave.rotation.set(Math.PI / 2, 0, 0); wave.position.set(34, .8, -26); G2.add(wave);
    const dust = []; for (let i = 0; i < 60; i++) { const d = sprite(GT, '#5a3a24', 8 + rnd() * 8, 0); d.material.blending = THREE.NormalBlending; d.position.set((rnd() - .5) * 80, 8 + rnd() * 14, -20 - rnd() * 30); G2.add(d); dust.push(d); }
    const sun2 = sprite(GT, '#ffd08a', 14); sun2.position.set(-20, 22, -60); G2.add(sun2);
    scenes.push({ group: g, step: ['2', 'El impacto'], bg: (t) => t < 12.4 ? 'radial-gradient(ellipse at 40% 40%, #121a33 0%, #03050b 75%)' : SKY(t < 17 ? '#7a3a22' : '#2e2018', t < 17 ? '#c2643a' : '#4a3424', t < 17 ? '#e0904a' : '#5a4430'),
      labels: [{ html: 'Asteroide de unos 10 km', p: () => ast.position.clone().add(V(0, 1.4, 0)), t: 4.6, t1: 8.6, size: 34 }, { html: 'Península de Yucatán', p: hitDir.clone().multiplyScalar(5.4).add(V(0, -1.4, 0)), t: 9.8, t1: 12.2, size: 36 }, { html: 'Incendios', p: V(292, 6, -20), t: 12.8, t1: 17.3, size: 36 }, { html: 'Olas gigantes', p: V(326, 5, -26), t: 13.8, t1: 17.3, size: 36 }, { html: 'El polvo tapó el Sol', p: V(285, 14, -40), t: 18.0, size: 38 }],
      cam: (t, u) => { if (t < 12.4) { const k = easeIO(clamp((t - 1.0) / 7.5, 0, 1)); const tgt = hitDir.clone().multiplyScalar(5 * k); return [V(lerp(4, 9, k), lerp(4, 7, k), lerp(20, 14, k)), tgt]; } const k = clamp((t - 12.4) / 8.8, 0, 1); return [V(300 + lerp(-6, 4, k), lerp(6, 8, k), lerp(26, 22, k)), V(300 + lerp(0, 2, k), lerp(4, 7, k), -14)]; },
      update(t) { earth.rotation.y = 0; const k = clamp((t - 2.6) / 6.4, 0, 1); const target = hitDir.clone().multiplyScalar(5.05); const start = target.clone().add(V(13, 4, 8)); const p = start.clone().lerp(target, easeIO(k));
        ast.position.copy(p); glow.position.copy(p); ast.rotation.set(t, t * .7, 0); ast.visible = glow.visible = t > 2.6 && t < 9.0; trail.forEach((s, i) => { s.visible = ast.visible; s.position.copy(start.clone().lerp(target, easeIO(Math.max(0, k - i * .02)))); });
        pin.visible = t > 9.6 && t < 12.4; pin.position.copy(hitDir.clone().multiplyScalar(5.6)); pin.quaternion.setFromUnitVectors(V(0, -1, 0), hitDir.clone().negate().negate().multiplyScalar(-1));
        const fk = clamp((t - 9.0) / 1.2, 0, 1); flash.visible = t > 9.0 && t < 10.4; flash.position.copy(target.clone().multiplyScalar(1.02)); flash.scale.setScalar(2 + fk * 14); flash.material.opacity = 1 - fk;
        shock.visible = t > 9.1 && t < 12.4; shock.position.copy(target); shock.lookAt(target.clone().multiplyScalar(2)); const sk = clamp((t - 9.1) / 2.5, 0, 1); shock.scale.setScalar(.2 + sk * 4); shock.material.opacity = 1 - sk;
        fires.forEach((f, i) => { f.visible = t > 12.5; f.material.opacity = (.6 + .4 * Math.sin(t * 9 + i)) * (1 - sstep(19, 21, t) * .5); f.scale.setScalar((2 + (i % 5) * .5) * (1 + .15 * Math.sin(t * 7 + i))); });
        
        const wk = clamp((t - 13.6) / 2.4, 0, 1); wave.position.x = lerp(44, 22, wk); wave.scale.y = 1; wave.scale.x = 1 + wk * 1.5; wave.visible = t > 13.4;
        dust.forEach((d, i) => { d.material.opacity = .85 * sstep(17.4 + (i % 10) * .15, 19 + (i % 10) * .15, t); d.position.x += 0; }); sun2.material.opacity = 1 - .85 * sstep(17.5, 20, t); gl.intensity = 2.2 * (1 - .7 * sstep(17.5, 20, t)); } });
  }

  // ---------- 4 · food chain collapse + 3/4 of species ----------
  { const g = new THREE.Group(); const dl = sunLights(g, '#ffe8c8', 1); const tr = terrain(100, 60, 60, .6, '#7aa850', '#c9a46a', 12); tr.position.z = -16; g.add(tr);
    const sunS = sprite(GT, '#ffe0a0', 7); sunS.position.set(-12, 10, -6); g.add(sunS);
    const ferns = []; for (let i = 0; i < 9; i++) { const f = fern(1.4 + rnd() * .5); f.position.set(-9 + (i % 3) * 1.4 + rnd() * .5, 0, -1 + Math.floor(i / 3) * 1.2); g.add(shadows(f)); ferns.push(f); }
    const herb = sauropod(); herb.scale.setScalar(.6); herb.position.set(1, 0, -1); herb.rotation.y = .3; g.add(herb);
    const carn = theropod(); carn.scale.setScalar(.85); carn.position.set(9, 0, 0); carn.rotation.y = -.4; g.add(carn);
    const arrows = [[-5.6, 2.2], [5.0, 2.6]].map(([x, y]) => { const a = new THREE.Group(); const sh = new THREE.Mesh(new THREE.BoxGeometry(1.6, .22, .22), M('#ffffff')); a.add(sh); const hd = new THREE.Mesh(new THREE.ConeGeometry(.3, .5, 12), M('#ffffff')); hd.rotation.z = -Math.PI / 2; hd.position.x = 1.0; a.add(hd); a.position.set(x, y + 2.5, 1); g.add(a); return a; });
    const grid = new THREE.Group(); grid.position.set(0, 6.5, 2); g.add(grid); const icons = []; for (let i = 0; i < 20; i++) { const ic = new THREE.Mesh(new THREE.IcosahedronGeometry(.42, 0), F(['#c9763a', '#6aa84f', '#4d8fbf', '#d9b44a'][i % 4])); ic.position.set(-4.5 + (i % 10) * 1.0, Math.floor(i / 10) * -1.1, 0); ic.userData.base = ic.material.color.clone(); grid.add(ic); icons.push(ic); }
    const grey = new THREE.Color('#5a5a5a'); const dead = new THREE.Color('#7a6a4a');
    scenes.push({ group: g, step: ['3', 'La cadena'], bg: (t) => SKY(t < 2.2 ? '#8ec5e8' : '#4a4a52', t < 2.2 ? '#cfe6f2' : '#77706a', '#a89a80'),
      labels: [{ html: 'Plantas', p: V(-7.6, -.5, 2), t: 3.3, t1: 12, size: 34 }, { html: 'Herbívoros', p: V(1.4, -.5, 2), t: 4.9, t1: 12, size: 34 }, { html: 'Carnívoros', p: V(9, -.5, 2), t: 9.4, t1: 12, size: 34 }, { html: '3 de cada 4 especies desaparecieron', p: V(0, 9.2, 2), t: 12.3, size: 40 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 11.6) / 1.2, 0, 1)); return [V(0, lerp(5, 7.5, k), lerp(19, 17, k)), V(0, lerp(2.6, 5.6, k), 0)]; },
      update(t) { sunS.material.opacity = 1 - .85 * sstep(2.0, 3.0, t); dl.intensity = 2.4 * (1 - .6 * sstep(2, 3, t));
        ferns.forEach((f, i) => { const k = sstep(3.3 + i * .08, 4.6 + i * .08, t); f.userData.mat.color.set('#6fae46').lerp(dead, k); f.children.forEach(m => m.rotation.x = .7 + k * .7); });
        const hk = sstep(5.5, 7.6, t); herb.traverse(o => { if (o.isMesh && o.material.color) { o.material.color.set('#8a9a6a').lerp(grey, hk); } }); herb.rotation.z = -hk * .25; herb.position.y = -hk * .5;
        const ck = sstep(9.6, 11.4, t); carn.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHexString() !== '111111') o.material.color.set('#b8743a').lerp(grey, ck); }); carn.rotation.z = ck * .25; carn.position.y = -ck * .4;
        arrows.forEach((a, i) => { const k = popS([4.6, 8.9][i], t); a.visible = k > .001 && t < 12; a.scale.setScalar(Math.max(.001, k)); });
        grid.visible = t > 11.9; icons.forEach((ic, i) => { const k = popS(12.0 + i * .03, t); ic.scale.setScalar(Math.max(.001, k)); ic.rotation.y = t + i; ic.material.color.copy(ic.userData.base).lerp(grey, i % 4 !== 0 ? sstep(13.2 + i * .05, 14.0 + i * .05, t) : 0); ic.scale.multiplyScalar(i % 4 !== 0 ? 1 - .3 * sstep(13.2 + i * .05, 14.0 + i * .05, t) : 1); }); } });
  }

  // ---------- 5 · humans came 65 million years later ----------
  { const g = new THREE.Group(); sunLights(g, '#fff0d8', 1); const floor = new THREE.Mesh(new THREE.BoxGeometry(60, .4, 14), F('#e5d2ae')); floor.position.y = -.2; g.add(shadows(floor));
    const L = 24, x0 = -12; const bar = rbox(L, .8, .5, .2, M('#c9a46a', { roughness: .6 })); bar.position.set(0, 1.0, 0); g.add(shadows(bar));
    const dEnd = new THREE.Mesh(new THREE.BoxGeometry(.25, 1.8, .7), M(C.r)); dEnd.position.set(x0, 1.0, 0); g.add(dEnd);
    const now = new THREE.Mesh(new THREE.BoxGeometry(.25, 1.8, .7), M(C.b)); now.position.set(x0 + L, 1.0, 0); g.add(now);
    const hum = person(); hum.position.set(x0 + L, 1.4, 0); g.add(hum); const dino = theropod(); dino.scale.setScalar(.5); dino.position.set(x0, 1.4, 0); g.add(dino);
    scenes.push({ group: g, bg: () => 'radial-gradient(ellipse at 50% 30%, #f3e4c6 0%, #c8ab80 80%)',
      labels: [{ html: 'Fin de los dinosaurios<span class="s">hace 66 millones de años</span>', p: V(x0, -1.0, 1), t: .6, size: 34 }, { html: 'Humanos<span class="s">hace 300 000 años</span>', p: V(x0 + L, -1.0, 1), t: 1.6, size: 34 }, { html: '65 millones de años sin encontrarse', p: V(0, 4.6, 0), t: 4.4, size: 40 }],
      cam: (t, u) => [V(lerp(-1.5, 1.5, u), lerp(4.2, 4.8, u), lerp(19, 18, u)), V(0, 2.2, 0)],
      update(t) { const k = ease((t - .3) / 1.2); bar.scale.x = Math.max(.001, k); [dEnd, dino].forEach(o => { o.visible = t > .3; }); [now, hum].forEach(o => { const kk = popS(1.4, t); o.visible = kk > .001; o.scale.setScalar(Math.max(.001, kk) * (o === hum ? 1 : 1)); }); walk(dino, t, 2); } });
  }

  // ---------- 6 · birds are dinosaurs ----------
  { const g = new THREE.Group(); sunLights(g, '#fff0d8', 1.05); const tr = terrain(90, 50, 50, .6, '#86b05a', '#d8bc86', 21); tr.position.z = -14; g.add(tr);
    for (let i = 0; i < 14; i++) { const t = conifer(1 + rnd()); t.position.set((rnd() - .5) * 70, 0, -18 - rnd() * 20); g.add(shadows(t)); }
    const small = theropod('#9a6a3a'); small.scale.setScalar(.6); small.position.set(-6, 0, 0); small.rotation.y = .2; g.add(small);
    const feathers = new THREE.Group(); for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.18, .9, 3), F('#c99a5a')); f.position.set(-.5 + i * .25, 3.1 + Math.sin(i) * .1, (i % 2 - .5) * .4); f.rotation.z = -.4; feathers.add(f); } small.add(feathers);
    const steps = [1, 2].map(i => { const d = new THREE.Group(); const b = bird('#9a7a4a'); b.scale.setScalar(1.4 - i * .25); d.add(b); d.position.set(-6 + i * 4.3, 0, 0); g.add(d); return d; });
    const sp = bird('#a47a4a'); sp.scale.setScalar(2.2); sp.position.set(6.5, 0, .5); g.add(sp);
    const arrow = new THREE.Group(); { const sh = new THREE.Mesh(new THREE.BoxGeometry(9, .2, .2), M('#ffffff')); sh.position.x = 4.5; arrow.add(sh); const hd = new THREE.Mesh(new THREE.ConeGeometry(.35, .6, 12), M('#ffffff')); hd.rotation.z = -Math.PI / 2; hd.position.x = 9.2; arrow.add(hd); } arrow.position.set(-4.5, 5.4, 0); g.add(arrow);
    scenes.push({ group: g, step: ['DATO', 'Sobrevivientes'], bg: () => SKY('#8ec5e8', '#cfe6f2', '#f1e6cc'),
      labels: [{ html: 'Un grupo sobrevivió', p: V(-6, -.5, 2), t: 5.7, size: 34 }, { html: 'Evolución', p: V(0, 6.6, 0), t: 7.1, t1: 10.5, size: 34 }, { html: 'Las aves', p: V(6.5, -.5, 2), t: 10.8, size: 40 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 2.4) / 1.8, 0, 1)); return [V(lerp(-5, 0, k), lerp(4, 5, k), lerp(12, 19, k)), V(lerp(-6, 0, k), 2.6, 0)]; },
      update(t) { walk(small, t, 3); small.visible = true; feathers.visible = t > 5.4; arrow.visible = t > 6.9; arrow.scale.x = Math.max(.001, ease((t - 6.9) / 1.4));
        steps.forEach((d, i) => { const k = popS(7.6 + i * .7, t); d.visible = k > .001; d.scale.setScalar(Math.max(.001, k)); });
        const k = popS(10.6, t); sp.visible = k > .001; sp.scale.setScalar(Math.max(.001, k) * 2.2); sp.userData.wings.forEach((w, i) => w.rotation.x = (i ? -1 : 1) * (Math.PI / 2 + Math.sin(t * 10) * .4 * sstep(10.6, 11, t))); } });
  }

  // ---------- 7 · question: look at a chicken ----------
  { const g = new THREE.Group(); sunLights(g, '#fff0d8', 1.05); const tr = terrain(60, 40, 40, .3, '#9cc06a', '#d8bc86', 30); tr.position.z = -8; g.add(tr);
    const hen = bird('#f2efe6', '#ffffff'); hen.scale.setScalar(3.2); hen.position.set(0, 0, 0); g.add(hen); const comb = new THREE.Mesh(new THREE.ConeGeometry(.12, .3, 4), F('#d93a2a')); comb.position.set(.75, 2.05, 0); hen.add(comb);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, .08, 10, 40), MB(C.y)); ring.position.set(0, 1.0, 2); g.add(ring); const q = text3d('?', 1.6, .4, M(C.y, { roughness: .3 })); q.position.set(4.5, 5, 0); g.add(q);
    scenes.push({ group: g, bg: () => SKY('#8ec5e8', '#cfe6f2', '#f1e6cc'), labels: [{ html: 'Patas con escamas', p: V(0, -.6, 2.2), t: 5.4, size: 34 }],
      cam: (t, u) => [V(lerp(-3, 2, u), 3.8, 12), V(.5, 3, 0)],
      update(t) { hen.rotation.y = Math.sin(t * .8) * .25; hen.position.y = Math.abs(Math.sin(t * 2.4)) * .1; const k = popS(2.5, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t) * .4; const rk = popS(5.2, t); ring.visible = rk > .001; ring.scale.setScalar(Math.max(.001, rk)); } });
  }

  // ---------- 8 · closing: a sparrow on a branch ----------
  { const g = new THREE.Group(); sunLights(g, '#ffd8a0', 1.1); const tr = terrain(140, 90, 70, 1.2, '#7aa850', '#d6b47a', 3); tr.position.set(0, -6, -30); g.add(tr);
    const br = new THREE.Mesh(new THREE.CylinderGeometry(.25, .35, 16, 7), F('#6b4a2f')); br.rotation.z = Math.PI / 2 + .1; br.position.set(0, 0, 0); g.add(shadows(br));
    const sp = bird(); sp.scale.setScalar(1.8); sp.position.set(.5, .2, 0); g.add(sp);
    scenes.push({ group: g, bg: () => SKY('#f6b562', '#f9d79c', '#fbe8c4'), cam: (t, u) => [V(lerp(-2, 1, u), lerp(1.5, 2.5, u), lerp(9, 12, u)), V(.5, 2.2, 0)],
      update(t) { sp.rotation.y = Math.sin(t * 1.5) * .3; sp.children[3].rotation.y = 0; } });
  }

  return {
    theme: 'b2', fonts: ['400 60px "Archivo Black"', '700 40px Bitter'],
    css: `body.b2{--tfont:'Archivo Black';--chip:#3d2a1a;--chipt:#f6e7c8;--stepbg:#3d2a1a;--stept:#f6e7c8;--tcol:#fff;--bar:#c9763a;--lblbg:rgba(61,42,26,.88);--lblfont:'Bitter';--accent:#f2c27a}
      body.b2 #titlecard.tc-left{background:linear-gradient(90deg,rgba(246,231,200,.96) 0%,rgba(246,231,200,.92) 75%,rgba(246,231,200,0) 100%)} body.b2 #titlecard .t{color:#3d2a1a;text-shadow:none;font-size:86px;letter-spacing:-1px}
      body.b2 #stepn,body.b2 #titlecard .chip{font-weight:400} body.b2 #stept{font-weight:400;font-size:48px} body.b2 #tagline span{font-weight:400;font-size:74px;color:#fff}`,
    title: { chip: 'CIENCIAS NATURALES', text: '¿Por qué se extinguieron<br>los dinosaurios?', layout: 'left', hold: 6.6 },
    tagline: 'La próxima vez que veas un gorrión,<br>estás mirando a un dinosaurio.', scenes };
}
