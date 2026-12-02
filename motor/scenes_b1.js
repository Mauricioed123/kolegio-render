// B01 · ¿Por qué el cielo es azul?  — luminous "light lab" style
export default async function (A) {
  const { THREE, scene, envTex, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, C, M, MB, rbox, shadows, text3d, glowTex, sprite } = A;
  const GT = glowTex();
  const SKY = (top, mid, bot) => `linear-gradient(180deg, ${top} 0%, ${mid} 55%, ${bot} 100%)`;
  const RAIN = ['#ff3b3b', '#ff8a1f', '#ffe14a', '#3ddc6a', '#3d7bff', '#9b4dff'];
  const NAMES = ['rojo', 'naranja', 'amarillo', 'verde', 'azul', 'violeta'];
  scene.environment = envTex; scene.environmentIntensity = .6;
  const lights = (g, k = 1) => { g.add(new THREE.HemisphereLight('#cfe6ff', '#2a3a2a', .9 * k)); const d = new THREE.DirectionalLight('#fff4e0', 2.2 * k); d.position.set(-6, 10, 6); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -30, right: 30, top: 20, bottom: -20, near: 1, far: 80 }); g.add(d); };
  function hills(w, d, col, amp = 1.2, seed = 1) { const g = new THREE.PlaneGeometry(w, d, 120, 60); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, (Math.sin(x * .18 + seed) * .6 + Math.sin(x * .07 + z * .11 + seed * 2) + Math.cos(z * .21 + seed) * .4) * amp * sstep(-d * .1, -d * .45, z)); }
    g.computeVertexNormals(); return new THREE.Mesh(g, M(col, { roughness: .95, flatShading: false })); }
  function cloud(s = 1) { const g = new THREE.Group(); [[0, 0, 0, 1], [-1.1, -.2, .1, .75], [1.1, -.15, 0, .8], [.4, .55, -.1, .7], [-.5, .45, .1, .62], [1.8, -.35, 0, .5], [-1.8, -.35, 0, .48]].forEach(([x, y, z, r]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), M('#ffffff', { roughness: .9 })); m.position.set(x, y, z); g.add(m); }); g.scale.setScalar(s); return g; }
  function sun(size = 6) { const g = new THREE.Group(); const core = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), MB('#fff6d8')); g.add(core); g.add(sprite(GT, '#ffe9a8', size)); g.add(sprite(GT, '#fff3c8', size * .45)); return g; }
  // glowing particles helper (photons)
  function dots(n, size, color) { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    const m = new THREE.PointsMaterial({ size, map: GT, vertexColors: true, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false }); const pts = new THREE.Points(geo, m); pts.frustumCulled = false; return pts; }
  const beam = (len, r, col, op = .9) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 16, 1, true), MB(col, { transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); m.geometry.translate(0, len / 2, 0); m.geometry.rotateZ(-Math.PI / 2); return m; };
  const scenes = [];

  // ---------- 0 · hook: a blue sky ----------
  const land = () => { const g = new THREE.Group(); lights(g); const h = hills(220, 120, '#3f8f5a', 1.6, 2); h.position.z = -30; g.add(h); const h2 = hills(260, 60, '#2f6f49', 4.5, 5); h2.position.set(0, -1, -95); g.add(h2); shadows(g); return g; };
  { const g = land(); const s = sun(16); s.position.set(26, 30, -120); g.add(s); const cl = [cloud(2.2), cloud(1.6), cloud(2.6)]; cl[0].position.set(-24, 22, -90); cl[1].position.set(8, 30, -110); cl[2].position.set(40, 18, -100); cl.forEach(c => g.add(c));
    scenes.push({ group: g, bg: () => SKY('#1e5fd6', '#4f97ec', '#bfe1ff'), cam: (t, u) => [V(0, lerp(3, 4, u), 22), V(0, lerp(6, 14, easeIO(u)), -40)],
      update(t) { cl.forEach((c, i) => c.position.x += 0); cl[0].position.x = -24 + t * .6; cl[1].position.x = 8 + t * .4; cl[2].position.x = 40 + t * .5; } });
  }

  // ---------- 1 · not the sea: ocean vs desert ----------
  { const g = new THREE.Group(); lights(g);
    const seaG = new THREE.PlaneGeometry(60, 60, 140, 140); seaG.rotateX(-Math.PI / 2); const sea = new THREE.Mesh(seaG, new THREE.MeshStandardMaterial({ color: '#1569b8', roughness: .25, metalness: .1 })); sea.position.set(-30, 0, -10); g.add(sea);
    const dune = hills(60, 60, '#e2b36b', 1.4, 7); dune.geometry.translate(0, 0, 18); dune.position.set(30, 0, -28); g.add(dune);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: {}, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 vP; void main(){ float h = clamp(vP.y/400., 0., 1.); vec3 c = mix(vec3(.75,.88,1.), vec3(.12,.38,.85), pow(h,.6)); gl_FragColor = vec4(c,1.); }' })); g.add(sky);
    const s = sun(30); s.position.set(0, 90, -300); g.add(s);
    const xm = new THREE.Group(); for (const k of [-1, 1]) { const b = rbox(3.4, .5, .4, .2, M(C.r, { roughness: .35 })); b.rotation.z = k * .78; xm.add(b); } g.add(xm);
    const sp = sun(5); g.add(sp);
    const air = dots(400, .5, '#bfe6ff'); const ap = air.geometry.attributes.position.array; const aseed = []; for (let i = 0; i < 400; i++) aseed.push([rnd() * 16 - 8, rnd() * 8 + 2, rnd() * 10 - 5, rnd() * 6.28]); g.add(air);
    scenes.push({ group: g, bg: () => '#9cc9f5',
      labels: [{ html: '¿Refleja el mar?', p: V(-30, 6, -10), t: .5, t1: 4.0, size: 52 }, { html: 'También azul sobre el desierto', p: V(30, 7, -18), t: 5.4, t1: 9.4, size: 46 }, { html: 'La luz', p: V(-4.5, 3.4, 4), t: 10.2, size: 44 }, { html: 'El aire', p: V(4.5, 3.4, 4), t: 10.6, size: 44 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 4.2) / 3.5, 0, 1)), k2 = sstep(9.2, 10.2, t); const x = lerp(lerp(-30, 30, k), 0, k2); return [V(x, lerp(7, 6, k2), lerp(26, 18, k2)), V(x, lerp(6, 4, k2), lerp(-20, -2, k2))]; },
      update(t) { const p = seaG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.sin(x * .5 + t * 1.6) * .18 + Math.sin(z * .7 + t * 1.2) * .14); } p.needsUpdate = true; seaG.computeVertexNormals();
        const kx = popS(4.1, t); xm.visible = t > 4.1 && t < 9.4; xm.scale.setScalar(Math.max(.001, kx)); xm.position.set(-30 + 0, 6, -6);
        const show = t > 9.8; sp.visible = show; sp.position.set(-4.5, 6.5, 4); sp.scale.setScalar(Math.max(.001, popS(9.9, t)));
        air.visible = show; for (let i = 0; i < 400; i++) { const s = aseed[i]; ap[i * 3] = 4.5 + Math.sin(t * .7 + s[3]) * 1.6 + (s[0] / 8) * 1.8; ap[i * 3 + 1] = 5 + (s[1] - 6) * .4 + Math.cos(t * .9 + s[3]) * .3; ap[i * 3 + 2] = 4 + s[2] * .2; } air.geometry.attributes.position.needsUpdate = true; air.material.opacity = sstep(10.3, 10.9, t); } });
  }

  // ---------- 2 · white light → prism → rainbow → waves ----------
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#ffffff', .4)); const pl = new THREE.PointLight('#ffffff', 40, 30); pl.position.set(0, 4, 6); g.add(pl);
    const s = sun(7); s.position.set(-12, 1.2, 0); g.add(s);
    const white = beam(11, .16, '#ffffff', .95); white.position.set(-11, 1.2, 0); white.rotation.z = -.06; g.add(white);
    const pr = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 3.2, 3), MB('#8fd3ff', { transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide })); pr.rotation.x = Math.PI / 2; pr.rotation.y = Math.PI / 2; pr.position.set(0, .6, 0); g.add(pr);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(pr.geometry), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 1, toneMapped: false })); edges.rotation.copy(pr.rotation); edges.position.copy(pr.position); g.add(edges);
    const fan = RAIN.map((c, i) => { const b = beam(9.6, .13, c, .9); b.position.set(.6, .7, 0); b.rotation.z = .3 - i * .12; g.add(b); return b; });
    const wv = (len, lambda, col) => { const pts = []; for (let i = 0; i <= 400; i++) { const x = i / 400 * len; pts.push(V(x - len / 2, Math.sin(x / lambda * Math.PI * 2) * .8, 0)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, .1, 8), MB(col)); m.add(sprite(GT, col, .1)); return m; };
    const wr = wv(14, 4.2, '#ff4a4a'), wb = wv(14, 1.3, '#4d7dff'); wr.position.set(0, 2.3, 0); wb.position.set(0, -1.6, 0); g.add(wr, wb);
    const RT = [7.35, 7.9, 8.55, 9.15, 9.65, 10.15];
    scenes.push({ group: g, step: ['1', 'La luz'], bg: () => 'radial-gradient(ellipse at 50% 45%, #1b2240 0%, #070912 70%)',
      labels: [...NAMES.map((n, i) => ({ html: n, p: V(10.2, .7 + Math.tan(.3 - i * .12) * 9.6, 0), t: RT[i], t1: 11.0, box: false, size: 40 })),
        { html: 'Luz blanca', p: V(-7, 2.4, 0), t: 1.0, t1: 5.4, size: 40 }, { html: 'Rojo: ondas largas', p: V(0, 4.1, 0), t: 13.4, size: 42 }, { html: 'Azul: ondas cortas', p: V(0, -3.3, 0), t: 14.8, size: 42 }],
      cam: (t, u) => { const k = sstep(10.6, 11.6, t); const a = sstep(4, 8, t); return [V(lerp(lerp(-5, 3, a), 0, k), lerp(2.2, .4, k), lerp(lerp(14, 19, a), 15, k)), V(lerp(lerp(-3, 4, a), 0, k), lerp(.8, .4, k), 0)]; },
      update(t) { const pre = 1 - sstep(10.6, 11.2, t); s.visible = pr.visible = edges.visible = white.visible = pre > .01; white.scale.x = Math.max(.001, ease((t - .5) / 1.2)); [s, pr, edges].forEach(o => o.traverse(m => { if (m.material) { m.material.transparent = true; } }));
        pr.rotation.z = Math.sin(t * .4) * .05; fan.forEach((b, i) => { const k = ease((t - 5.6 - i * .12) / .8) * pre; b.visible = k > 0.01; b.scale.x = Math.max(.001, k); b.material.opacity = .9 * pre * (t > RT[i] && t < RT[i] + .5 ? 1.1 : 1); });
        const kr = clamp((t - 11.4) / 2.2, 0, 1), kb = clamp((t - 12.4) / 2.2, 0, 1); wr.visible = kr > 0; wb.visible = kb > 0; wr.geometry.setDrawRange(0, Math.floor(wr.geometry.index.count * kr / 6) * 6); wb.geometry.setDrawRange(0, Math.floor(wb.geometry.index.count * kb / 6) * 6);
        wr.position.x = -((t * 1.2) % 4.2) * 0 ; } });
  }

  // ---------- 3 · air molecules scatter light ----------
  const molField = (n, spread) => { const g = new THREE.Group(); const geo = new THREE.SphereGeometry(.16, 16, 12); const mN = M('#8fb4ff', { roughness: .3, emissive: '#2a4dbb', emissiveIntensity: .4 }), mO = M('#bfe3ff', { roughness: .3, emissive: '#3a6aa0', emissiveIntensity: .3 });
    const im1 = new THREE.InstancedMesh(geo, mN, n), im2 = new THREE.InstancedMesh(geo, mO, n); const data = []; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) data.push({ p: V((rnd() - .5) * spread[0], (rnd() - .5) * spread[1], (rnd() - .5) * spread[2]), ax: V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), sp: .4 + rnd(), ph: rnd() * 6.28 });
    g.add(im1, im2); g.userData = { im1, im2, data, set(t) { data.forEach((d, i) => { q.setFromAxisAngle(d.ax, t * d.sp + d.ph); const off = V(.13, 0, 0).applyQuaternion(q); const c = d.p.clone().add(V(Math.sin(t * .5 + d.ph) * .15, Math.cos(t * .4 + d.ph) * .15, 0));
      m4.compose(c.clone().add(off), q, V(1, 1, 1)); im1.setMatrixAt(i, m4); m4.compose(c.clone().sub(off), q, V(1, 1, 1)); im2.setMatrixAt(i, m4); }); im1.instanceMatrix.needsUpdate = im2.instanceMatrix.needsUpdate = true; } }; return g; };
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#ffffff', .6)); const dl = new THREE.DirectionalLight('#ffffff', 1.5); dl.position.set(3, 5, 8); g.add(dl);
    const mf = molField(180, [26, 12, 10]); g.add(mf);
    const hit = mf.userData.data[0]; hit.p.set(1.2, .3, 1.5);
    const grain = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 1), M('#b08a5a', { roughness: 1, flatShading: true })); grain.position.set(-6, 2.2, -3); g.add(grain);
    const ph = dots(1, 2.2, '#ffffff'); g.add(ph); const burst = dots(36, 1.3, '#ffffff'); g.add(burst); const dirs = []; for (let i = 0; i < 36; i++) { const a = rnd() * Math.PI * 2, b = Math.acos(rnd() * 2 - 1); dirs.push(V(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a))); }
    const hl = sprite(GT, '#9fd0ff', 1.6); g.add(hl);
    scenes.push({ group: g, step: ['2', 'El aire'], bg: () => 'radial-gradient(ellipse at 50% 40%, #12224a 0%, #050a18 75%)',
      labels: [{ html: 'Grano de polvo', p: V(-6, 5, -3), t: 4.4, t1: 6.6, size: 38 }, { html: 'Partículas del aire', p: V(4, 3.4, 0), t: 2.2, t1: 6.6, size: 38 }, { html: 'Dispersión', p: V(1.2, 3.0, 1.5), t: 10.9, size: 52 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 5.8) / 1.6, 0, 1)); return [V(lerp(0, 1.2, k), lerp(1.2, .5, k), lerp(14, 6.5, k)), V(lerp(0, 1.2, k), lerp(.8, .3, k), lerp(0, 1.5, k))]; },
      update(t) { mf.userData.set(t); grain.visible = t < 7; grain.rotation.y = t * .2; grain.scale.setScalar(Math.max(.001, popS(4.3, t)) * (1 - sstep(6.4, 7, t)));
        const pa = ph.geometry.attributes.position.array; const tp = clamp((t - 6.9) / 1.6, 0, 1); const c = hit.p.clone(); const start = c.clone().add(V(-8, 0, 0)); const p = start.lerp(c, tp); pa[0] = p.x; pa[1] = p.y; pa[2] = p.z; ph.geometry.attributes.position.needsUpdate = true; ph.visible = t > 6.9 && t < 8.6;
        const bk = clamp((t - 8.5) / 2.0, 0, 1); const ba = burst.geometry.attributes.position.array; dirs.forEach((d, i) => { const q = c.clone().addScaledVector(d, bk * 6); ba[i * 3] = q.x; ba[i * 3 + 1] = q.y; ba[i * 3 + 2] = q.z; }); burst.geometry.attributes.position.needsUpdate = true; burst.visible = t > 8.5; burst.material.opacity = 1 - sstep(10, 12, t) * .6;
        hl.position.copy(c); hl.visible = t > 8.3; hl.scale.setScalar(1.6 + Math.max(0, 1 - (t - 8.5) * 2) * 2); } });
  }

  // ---------- 4 · short waves scatter more → blue sky ----------
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#ffffff', .6)); const dl = new THREE.DirectionalLight('#ffffff', 1.4); dl.position.set(3, 5, 8); g.add(dl);
    const mf = molField(90, [24, 8, 8]); mf.position.y = 1; mf.scale.setScalar(.8); mf.children.forEach(m => { m.material = m.material.clone(); m.material.emissiveIntensity = .05; m.material.color.set('#6c7fa8'); }); g.add(mf);
    const NR = 22, NB = 22; const red = dots(NR, 2.4, '#ff3030'), blue = dots(NB * 6, 2.0, '#3d7dff'); g.add(red, blue);
    const bpaths = []; for (let i = 0; i < NB; i++) { const pts = [V(-13, (rnd() - .5) * 5 + 1, (rnd() - .5) * 4)]; for (let k = 0; k < 5; k++) { const last = pts[pts.length - 1]; pts.push(last.clone().add(V(2 + rnd() * 3, (rnd() - .5) * 5, (rnd() - .5) * 4))); } bpaths.push({ pts, off: rnd() }); }
    const eye = new THREE.Group(); { const w = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), M('#ffffff', { roughness: .3 })); w.scale.set(1.4, .8, .6); eye.add(w); const ir = new THREE.Mesh(new THREE.CircleGeometry(.5, 32), M(C.b)); ir.position.z = .58; eye.add(ir); const pu = new THREE.Mesh(new THREE.CircleGeometry(.22, 24), M('#111')); pu.position.z = .59; eye.add(pu); }
    eye.position.set(-3.5, -3.6, 2); g.add(eye);
    const bars = [['#9b4dff', 1.3], ['#3d7bff', 3.0]].map(([c, h], i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.9, 1, .9), M(c, { roughness: .4, emissive: c, emissiveIntensity: .3 })); b.position.set(1.5 + i * 1.4, -5.4, 2); b.userData.h = h; g.add(b); return b; });
    scenes.push({ group: g, step: ['3', 'El secreto'], bg: (t) => { const k = sstep(6, 10, t); return `radial-gradient(ellipse at 50% 30%, ${k > .5 ? '#3b7ee8' : '#13285a'} 0%, ${k > .5 ? '#1c4cb0' : '#050a18'} 80%)`; },
      labels: [{ html: 'Onda larga: casi no rebota', p: V(8, 4.6, 0), t: 2.0, t1: 6.0, size: 38 }, { html: 'Onda corta: rebota mucho', p: V(8, -2.6, 0), t: 3.4, t1: 6.0, size: 38 }, { html: 'Sensibilidad del ojo', p: V(2.2, -7.2, 2), t: 12.4, size: 34 }],
      cam: (t, u) => { const k = sstep(10.6, 11.8, t); return [V(0, lerp(1, -2.2, k), lerp(16, 14, k)), V(0, lerp(1, -3.0, k), 0)]; },
      update(t) { mf.userData.set(t); const ra = red.geometry.attributes.position.array; for (let i = 0; i < NR; i++) { const x = -13 + ((t * 5 + i * 1.3) % 26); ra[i * 3] = x; ra[i * 3 + 1] = 4 + Math.sin(i * 2.1) * .5; ra[i * 3 + 2] = Math.cos(i) * .5; } red.geometry.attributes.position.needsUpdate = true;
        const ba = blue.geometry.attributes.position.array; bpaths.forEach((bp, i) => { for (let k = 0; k < 6; k++) { const uu = ((t * .35 + bp.off + k * .08) % 1) * 5; const s = Math.min(4, Math.floor(uu)); const p = bp.pts[s].clone().lerp(bp.pts[s + 1], uu - s); const j = (i * 6 + k) * 3; ba[j] = p.x; ba[j + 1] = p.y - 1.5; ba[j + 2] = p.z; } }); blue.geometry.attributes.position.needsUpdate = true;
        red.material.opacity = 1 - sstep(10.4, 11, t) * .7; blue.material.opacity = 1 - sstep(10.4, 11, t) * .5;
        const ke = popS(11.2, t); eye.visible = ke > .001; eye.scale.setScalar(Math.max(.001, ke)); eye.children[1].position.x = eye.children[2].position.x = Math.sin(t * 1.5) * .15;
        bars.forEach((b, i) => { const h = Math.max(.01, b.userData.h * ease((t - 12.6 - i * .3) / .7)); b.scale.y = h; b.position.y = -5.9 + h / 2; b.visible = t > 12.5; }); } });
  }

  // ---------- 5 · sunset path and Mars ----------
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#ffffff', .25)); const dl = new THREE.DirectionalLight('#fff2dd', 2.6); dl.position.set(20, 2, 6); g.add(dl);
    const earth = new THREE.Mesh(new THREE.SphereGeometry(4, 64, 48), M('#2f7fd0', { roughness: .6 })); g.add(earth);
    const land1 = new THREE.Mesh(new THREE.SphereGeometry(4.02, 64, 48, 0, 1.4, .6, 1.2), M('#3d9a52', { roughness: .8 })); land1.rotation.y = -.6; g.add(land1);
    const atm = new THREE.Mesh(new THREE.SphereGeometry(5.6, 64, 48), new THREE.MeshBasicMaterial({ color: '#6fb6ff', transparent: true, opacity: .18, depthWrite: false })); g.add(atm);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(5.6, .04, 8, 128), MB('#9fd0ff')); g.add(ring);
    const s = sun(9); s.position.set(26, 0, 0); g.add(s);
    const noon = beam(3.6, .16, '#fff6d8'); noon.position.set(7.6, 0, 0); noon.rotation.z = Math.PI; const noonG = new THREE.Group(); noonG.add(noon); noonG.rotation.z = 0; g.add(noonG);
    const p1 = V(0, 4.02, 0), dirIn = V(1, 0, 0); const long = beam(9.2, .16, '#ffd9a0'); long.position.set(9.2, 4.02, 0); long.rotation.z = Math.PI; g.add(long);
    const lost = dots(30, .55, '#5b8dff'); g.add(lost); const lseed = []; for (let i = 0; i < 30; i++) lseed.push([rnd(), (rnd() - .5) * 2, (rnd() - .5) * 2]);
    const person = new THREE.Mesh(new THREE.ConeGeometry(.12, .4, 12), M('#ffffff')); person.position.set(0, 4.2, 0); g.add(person);
    const mars = new THREE.Mesh(new THREE.SphereGeometry(3.2, 64, 48), M('#c4532d', { roughness: .9 })); mars.position.set(40, 0, 0); g.add(mars);
    const matm = new THREE.Mesh(new THREE.SphereGeometry(3.6, 48, 32), new THREE.MeshBasicMaterial({ color: '#e0a070', transparent: true, opacity: .16, depthWrite: false })); matm.position.copy(mars.position); g.add(matm);
    const sw = [['#d9a066', V(44.6, 1.6, 0)], ['#7aa5d6', V(44.6, -1.6, 0)]].map(([c, p]) => { const d = new THREE.Mesh(new THREE.CircleGeometry(1.0, 48), MB(c)); d.position.copy(p); g.add(d); const r = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.12, 48), MB('#ffffff')); r.position.copy(p); g.add(r); return [d, r]; });
    scenes.push({ group: g, step: ['DATO', 'Atardeceres'], bg: (t) => t < 10.2 ? `radial-gradient(ellipse at 70% 50%, ${t > 5.8 ? '#4a2416' : '#14203f'} 0%, #05070f 75%)` : 'radial-gradient(ellipse at 60% 50%, #3a1a10 0%, #07050a 75%)',
      labels: [{ html: 'Mediodía: poco aire', p: V(8.4, -1.1, 0), t: 3.0, t1: 9.9, size: 36 }, { html: 'Atardecer: mucho aire', p: V(4.4, 5.2, 0), t: 3.6, t1: 9.9, size: 36 }, { html: 'Marte', p: V(40, -4.3, 0), t: 10.6, size: 44 }, { html: 'Día: rojizo', p: V(47.2, 1.6, 0), t: 12.3, size: 36 }, { html: 'Atardecer: azulado', p: V(47.6, -1.6, 0), t: 14.6, size: 36 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 10.0) / 1.6, 0, 1)); return [V(lerp(4.2, 43, k), lerp(1.4, .4, k), lerp(25, 15, k)), V(lerp(4.2, 43, k), lerp(1.4, 0, k), 0)]; },
      update(t) { earth.rotation.y = t * .05; land1.rotation.y = -.6 + t * .05; noonG.visible = t > 2.6; noon.scale.x = Math.max(.001, ease((t - 2.6) / .6));
        long.visible = t > 3.2; long.scale.x = Math.max(.001, ease((t - 3.2) / .8)); long.material.color.set(t > 7.5 ? '#ff7a3d' : '#ffd9a0');
        const la = lost.geometry.attributes.position.array; for (let i = 0; i < 30; i++) { const s = lseed[i]; const x = 5.2 - s[0] * 5.0; const k = clamp((t - 5.9 - s[0]) / 1.5, 0, 1); la[i * 3] = x; la[i * 3 + 1] = 4.02 + s[1] * k * 2.5; la[i * 3 + 2] = s[2] * k * 2.5; } lost.geometry.attributes.position.needsUpdate = true; lost.visible = t > 5.8 && t < 10.2; lost.material.opacity = 1 - sstep(8.5, 10, t);
        mars.rotation.y = t * .08; sw.forEach(([d, r], i) => { const k = popS(12.1 + i * 2.4, t); d.visible = r.visible = k > .001; d.scale.setScalar(Math.max(.001, k)); r.scale.setScalar(Math.max(.001, k)); }); } });
  }

  // ---------- 6 · question: why are clouds white? ----------
  { const g = new THREE.Group(); lights(g, 1.1); const c = cloud(2.4); c.position.set(0, 1, 0); g.add(c); const q = text3d('?', 2.2, .5, M(C.y, { roughness: .3 })); q.position.set(5.6, 2.2, 0); g.add(q); shadows(g);
    scenes.push({ group: g, bg: () => SKY('#1d5bd0', '#4a92ea', '#bde0ff'), cam: (t, u) => [V(lerp(-1, 1, u), 1.6, 14), V(1.4, 1.4, 0)],
      update(t) { c.rotation.y = Math.sin(t * .3) * .2; c.position.y = 1 + Math.sin(t) * .15; const k = popS(2.9, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t * 1.2) * .4; } });
  }

  // ---------- 7 · closing ----------
  { const g = land(); const s = sun(16); s.position.set(-30, 26, -120); g.add(s); const cl = [cloud(2), cloud(1.6)]; cl[0].position.set(20, 24, -100); cl[1].position.set(-6, 32, -120); cl.forEach(c => g.add(c));
    scenes.push({ group: g, bg: () => SKY('#1e5fd6', '#4f97ec', '#bfe1ff'), cam: (t, u) => [V(0, 3.5, 22), V(0, lerp(10, 5, easeIO(u)), -40)], update(t) { cl[0].position.x = 20 + t * .5; } });
  }

  return {
    theme: 'b1', fonts: ['800 60px Montserrat', '600 40px Montserrat'],
    css: `body.b1{--tfont:'Montserrat';--chip:#ffffff;--chipt:#1e5fd6;--stepbg:#ffffff;--stept:#1e5fd6;--bar:#ffffff;--lblbg:rgba(8,20,48,.78);--lblfont:'Montserrat';--accent:#9fd0ff}
      body.b1 #titlecard .t{font-size:124px;letter-spacing:-1px} body.b1 #tagline span{font-size:70px}`,
    title: { chip: 'CIENCIAS NATURALES', text: '¿Por qué el cielo<br>es azul?', layout: 'center', hold: 4.8 },
    tagline: 'Cada vez que miras el cielo,<br>ves luz del Sol rebotando en el aire.', scenes };
}
