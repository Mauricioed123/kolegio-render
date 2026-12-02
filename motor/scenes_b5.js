// B05 · ¿Por qué a veces se ve la Luna de día? — clean planetarium / orbital style
export default async function (A) {
  const { THREE, scene, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, C, M, MB, rbox, shadows, text3d, glowTex, sprite } = A;
  const GT = glowTex(); scene.environment = null;
  const SKYDAY = 'linear-gradient(180deg,#2f7fe0 0%,#6fb2f2 55%,#cfe8ff 100%)', SKYNIGHT = 'linear-gradient(180deg,#05081a 0%,#0f1a3d 60%,#26325e 100%)';
  const SPACE = 'radial-gradient(ellipse at 50% 50%, #101a3a 0%, #03050f 80%)';
  // moon texture (craters) on canvas
  const moonTex = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#b9b9b4'; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(90,90,95,${.25 + rnd() * .3})`; g.beginPath(); g.ellipse(rnd() * 1024, 100 + rnd() * 312, 40 + rnd() * 120, 30 + rnd() * 80, rnd() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 260; i++) { const x = rnd() * 1024, y = rnd() * 512, r = 2 + rnd() * 12; g.strokeStyle = 'rgba(70,70,75,.5)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.fillStyle = 'rgba(230,230,225,.25)'; g.beginPath(); g.arc(x - r * .2, y - r * .2, r * .7, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const moonMat = () => new THREE.MeshStandardMaterial({ map: moonTex, roughness: 1 });
  function earthMesh(r = 2) { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#2a64b8'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#3f9a56';
    [[90, 80, 60, 40], [130, 150, 30, 50], [270, 70, 70, 35], [300, 140, 40, 45], [420, 90, 50, 30], [440, 170, 30, 25]].forEach(([x, y, a, b]) => { g.beginPath(); g.ellipse(x, y, a, b, rnd(), 0, 7); g.fill(); }); g.fillStyle = '#f2f6ff'; g.fillRect(0, 0, 512, 14); g.fillRect(0, 242, 512, 14);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshStandardMaterial({ map: t, roughness: .8 })); }
  function sunBall(s = 3) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(s * .35, 32, 20), MB('#fff3c4'))); g.add(sprite(GT, '#ffd27a', s * 2.2)); g.add(sprite(GT, '#fff1c8', s)); return g; }
  function horizon(g, col = '#1f4a3a', col2 = '#2c6a4a') { const mk = (c, amp, z, seed) => { const pts = [V(-200, -20, 0)]; for (let i = 0; i <= 80; i++) { const x = -200 + i * 5; pts.push(V(x, Math.sin(x * .03 + seed) * amp + Math.sin(x * .09 + seed * 2) * amp * .4 + amp, 0)); } pts.push(V(200, -20, 0));
      const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p.x, p.y))); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), MB(c)); m.position.z = z; return m; };
    g.add(mk(col2, 6, -60, 1)); g.add(mk(col, 3, -40, 4));
    for (let i = 0; i < 14; i++) { const x = -60 + i * 9 + rnd() * 4; const t = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4, 3), MB(col)); t.position.set(x, 5.2 + rnd(), -39); g.add(t); }
    const house = new THREE.Group(); const hb = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.4), MB(col)); hb.position.y = 6.8; house.add(hb); const roof = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-3, 0), new THREE.Vector2(3, 0), new THREE.Vector2(0, 2.4)])), MB(col)); roof.position.y = 8.5; house.add(roof); const w = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), MB('#ffd27a')); w.position.set(1, 6.9, .1); house.add(w); house.position.set(14, 0, -38.5); g.add(house); return house; }
  function phaseIcon(phase, size = 128) { // phase: 0 new, .25 first quarter, .5 full, .75 last quarter
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); const r = size * .44, cx = size / 2;
    g.fillStyle = '#2a3150'; g.beginPath(); g.arc(cx, cx, r, 0, 7); g.fill(); g.fillStyle = '#eef1f6'; g.beginPath();
    const k = Math.cos(phase * Math.PI * 2); // 1 new, -1 full
    if (phase <= .5) { g.arc(cx, cx, r, -Math.PI / 2, Math.PI / 2, false); g.ellipse(cx, cx, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k > 0); }
    else { g.arc(cx, cx, r, Math.PI / 2, -Math.PI / 2, false); g.ellipse(cx, cx, Math.abs(k) * r, r, 0, -Math.PI / 2, Math.PI / 2, k > 0); }
    g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, toneMapped: false })); return s; }
  const orbitRing = (r, col = '#6f86c8', op = .7) => { const pts = []; for (let i = 0; i <= 128; i++) { const a = i / 128 * Math.PI * 2; pts.push(V(Math.cos(a) * r, 0, Math.sin(a) * r)); } const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op })); return l; };
  const tubeLine = (pts, r, col) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, r, 6), MB(col));
  // day-sky scene builder with a lit moon
  function skyScene(moonPos, sunDir, moonR = 4.4) { const g = new THREE.Group(); horizon(g); const moon = new THREE.Mesh(new THREE.SphereGeometry(moonR, 48, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: moonTex }, L: { value: sunDir.clone().normalize() } },
      vertexShader: 'varying vec3 vN; varying vec2 vUv; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 L; varying vec3 vN; varying vec2 vUv; void main(){ float d = dot(normalize(vN), L); float a = smoothstep(-0.02, 0.12, d); vec3 c = pow(texture2D(map, vUv).rgb, vec3(1.0/2.2)); c = mix(c, vec3(.97,.98,1.), .35) * (0.85 + 0.2 * clamp(d,0.,1.)); gl_FragColor = vec4(c, a * 0.95); }' })); moon.position.copy(moonPos); g.add(moon);
    const L = new THREE.DirectionalLight('#ffffff', 3.2); L.position.copy(moonPos.clone().add(sunDir.clone().multiplyScalar(50))); L.target = moon; g.add(L); g.userData = { moon, L }; return g; }
  const scenes = [];

  // ---------- 0 · a moon in the day sky ----------
  { const g = skyScene(V(14, 20, -80), V(1, -.1, .25).normalize()); const sn = sunBall(10); sn.position.set(40, 14, -90); g.add(sn);
    scenes.push({ group: g, bg: () => SKYDAY, cam: (t, u) => [V(0, lerp(4, 6, u), 30), V(lerp(2, -2, u), lerp(10, 14, u), -60)], update(t) { g.userData.moon.rotation.y = .4; } });
  }

  // ---------- 1 · the moon is up by day about as often as by night (24 h dial) ----------
  { const g = new THREE.Group(); const R = 5; const disk = new THREE.Mesh(new THREE.CircleGeometry(R + .8, 96), MB('#0e1636')); g.add(disk);
    const dayArc = new THREE.Mesh(new THREE.RingGeometry(R - .5, R, 96, 1, 0, Math.PI), MB('#ffcf4a')); g.add(dayArc); const nightArc = new THREE.Mesh(new THREE.RingGeometry(R - .5, R, 96, 1, Math.PI, Math.PI), MB('#3a4a8a')); g.add(nightArc);
    const moonArc = new THREE.Mesh(new THREE.RingGeometry(R + .15, R + .6, 96, 1, 0, .001), MB('#e8ecf5')); g.add(moonArc);
    const sunI = sunBall(1.4); g.add(sunI); const moonI = new THREE.Mesh(new THREE.SphereGeometry(.45, 32, 20), moonMat()); g.add(moonI); g.add(new THREE.AmbientLight('#ffffff', 1.2));
    for (let h = 0; h < 24; h++) { const a = Math.PI / 2 + h / 24 * Math.PI * 2; const tk = new THREE.Mesh(new THREE.PlaneGeometry(.06, h % 6 ? .25 : .5), MB('#8a9ac8')); tk.position.set(Math.cos(a) * (R - .9), Math.sin(a) * (R - .9), .01); tk.rotation.z = a - Math.PI / 2; g.add(tk); }
    const lbl = [['Día', 0, 2.2], ['Noche', 0, -2.2]].map(([s, x, y]) => ({ html: s, p: V(x, y, 0), t: .5, box: false, size: 46 }));
    scenes.push({ group: g, bg: () => SPACE,
      labels: [...lbl, { html: 'Luna en el cielo', p: V(6.4, 4.8, 0), t: 7.4, size: 38 }, { html: '¡También de día!', p: V(-6.6, 3.4, 0), t: 8.8, size: 40 }],
      cam: (t, u) => [V(0, 0, lerp(22, 21, u)), V(0, 0, 0)],
      update(t) { const a = -t * .9 + Math.PI; sunI.position.set(Math.cos(a) * (R + 1.6), Math.sin(a) * (R + 1.6), .2); const am = a - 2.2; moonI.position.set(Math.cos(am) * (R + 1.6), Math.sin(am) * (R + 1.6), .2);
        const k = ease((t - 7.2) / 2.0); const start = Math.PI * .25; moonArc.geometry.dispose(); moonArc.geometry = new THREE.RingGeometry(R + .15, R + .6, 96, 1, start, Math.max(.001, Math.PI * k)); moonArc.visible = t > 7.2; } });
  }

  // ---------- 2 · light: the moon reflects sunlight ----------
  { const g = new THREE.Group(); const sn = sunBall(6); sn.position.set(-16, 0, 0); g.add(sn); const moon = new THREE.Mesh(new THREE.SphereGeometry(2.4, 64, 48), moonMat()); moon.position.set(4, 0, 0); g.add(moon);
    const L = new THREE.DirectionalLight('#ffffff', 3.4); L.position.set(-20, 0, 2); L.target = moon; g.add(L); g.add(new THREE.AmbientLight('#4a5a8a', .15));
    const earth = earthMesh(.9); earth.position.set(10, -2.5, 4); g.add(earth); const el = new THREE.DirectionalLight('#ffffff', 1.4); el.position.set(-10, 2, 5); el.target = earth; g.add(el);
    const rays = []; for (let i = 0; i < 5; i++) { const y = -1.6 + i * .8; const r = tubeLine([V(-13, y * .6, 0), V(1.8, y, .3)], .05, '#ffe7a0'); g.add(r); rays.push(r); }
    const refl = tubeLine([V(5.5, -.6, 1), V(9.3, -2.2, 3.6)], .06, '#d8e2ff'); g.add(refl);
    scenes.push({ group: g, step: ['1', 'La luz'], bg: (t) => t < 9.1 ? SPACE : SKYDAY,
      labels: [{ html: 'Sin luz propia', p: V(4, 3.3, 0), t: 2.1, t1: 4.7, size: 40 }, { html: 'Refleja la luz del Sol', p: V(-5, 2.4, 0), t: 4.9, t1: 9, size: 40 }, { html: 'Como un espejo gris', p: V(4, -3.3, 0), t: 7.9, t1: 9, size: 40 }, { html: 'Visible con el cielo iluminado', p: V(4, -3.4, 0), t: 10.6, size: 40 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 6.8) / 1.6, 0, 1)); return t < 9.1 ? [V(lerp(-2, 3, k), lerp(1, .4, k), lerp(19, 8.5, k)), V(lerp(-2, 4, k), 0, 0)] : [V(3, .3, 12), V(4, 0, 0)]; },
      update(t) { moon.rotation.y = t * .1; const k = ease((t - 4.8) / 1.2); rays.forEach(r => { r.visible = t > 4.8 && t < 9.1; r.geometry.setDrawRange(0, Math.floor(r.geometry.index.count * k / 6) * 6); }); refl.visible = t > 6.0 && t < 9.1; sn.visible = earth.visible = t < 9.1; L.position.set(t < 9.1 ? -20 : -10, t < 9.1 ? 0 : 4, t < 9.1 ? 2 : 12); } });
  }

  // ---------- 3 · its path: orbit, +50 min a day, rises at different times ----------
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#ffffff', .25)); const L = new THREE.DirectionalLight('#fff4e0', 2.6); L.position.set(-30, 10, 0); g.add(L);
    const earth = earthMesh(1.6); g.add(earth); const ring = orbitRing(7); g.add(ring); const moon = new THREE.Mesh(new THREE.SphereGeometry(.6, 32, 20), moonMat()); g.add(moon);
    const sunArrow = new THREE.Group(); for (let i = 0; i < 4; i++) { const r = tubeLine([V(-15, 0, -3 + i * 2), V(-10.5, 0, -3 + i * 2)], .05, '#ffe7a0'); sunArrow.add(r); } g.add(sunArrow);
    const pin = new THREE.Mesh(new THREE.ConeGeometry(.18, .6, 12), MB(C.r)); g.add(pin); const extra = new THREE.Mesh(new THREE.RingGeometry(2.0, 2.4, 48, 1, 0, .001), MB('#ffcf4a', { side: THREE.DoubleSide })); extra.rotation.x = -Math.PI / 2; g.add(extra);
    const mini = [['Noche', SKYNIGHT], ['Mañana', 'linear-gradient(180deg,#5ea0e8,#f7d9a8)'], ['Tarde', 'linear-gradient(180deg,#3a86e0,#ffd39a)']];
    scenes.push({ group: g, step: ['2', 'Su recorrido'], bg: () => SPACE,
      labels: [{ html: 'Casi un mes por vuelta', p: V(0, 0, -8.6), t: 2.4, t1: 10.6, size: 40 }, { html: '+50 minutos cada día', p: V(3.2, 0, 3.4), t: 6.4, t1: 10.6, size: 40 },
        ...mini.map(([n], i) => ({ html: n, p: V(-6 + i * 6, 0, 6), t: [11.0, 12.5, 14.4][i], size: 40 }))],
      cam: (t, u) => [V(0, 18, 8), V(0, 0, .5)],
      update(t) { earth.rotation.y = t * 1.5; const ma = t * .25; moon.position.set(Math.cos(ma) * 7, 0, -Math.sin(ma) * 7); moon.rotation.y = ma;
        const pa = t * 1.5; pin.position.set(Math.cos(pa) * 1.9, 0, -Math.sin(pa) * 1.9); pin.rotation.set(0, 0, 0); pin.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(pa), 0, -Math.sin(pa)));
        const ek = ease((t - 6.3) / 1.2); extra.geometry.dispose(); extra.geometry = new THREE.RingGeometry(2.1, 2.5, 48, 1, ma, Math.max(.001, .45 * ek)); extra.visible = t > 6.3 && t < 10.7;
        earth.visible = ring.visible = moon.visible = pin.visible = t < 10.8; sunArrow.visible = t < 10.8; } ,
      extraBg: mini });
    // overlay mini skies via DOM labels styled as panels
    const sc = scenes[scenes.length - 1]; sc.labels.push(...mini.map(([n, bg], i) => ({ html: `<div style="width:420px;height:260px;border-radius:24px;background:${bg};position:relative;overflow:hidden;border:4px solid rgba(255,255,255,.85)"><div style="position:absolute;left:0;right:0;bottom:0;height:70px;background:#1f4a3a;clip-path:polygon(0 40%,20% 10%,40% 45%,60% 20%,80% 50%,100% 25%,100% 100%,0 100%)"></div><div style="position:absolute;left:${[250, 90, 280][i]}px;top:${[60, 50, 70][i]}px;width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f4f4ef,#b9b9b4)"></div></div>`, screen: [[440, 470], [960, 470], [1480, 470]][i], t: [10.9, 12.4, 14.3][i], box: false, size: 20 })));
    sc.labels.forEach(l => { if (['Noche', 'Mañana', 'Tarde'].includes(l.html)) { l.screen = [[440, 650], [960, 650], [1480, 650]][['Noche', 'Mañana', 'Tarde'].indexOf(l.html)]; delete l.p; } });
  }

  // ---------- 4 · phases (top-down orbit + appearance icons) ----------
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#ffffff', .2)); const L = new THREE.DirectionalLight('#fff4e0', 3); L.position.set(-30, 4, 0); g.add(L);
    const earth = earthMesh(1.3); g.add(earth); g.add(orbitRing(5));
    const moons = [], icons = []; for (let i = 0; i < 8; i++) { const a = Math.PI + i / 8 * Math.PI * 2; const m = new THREE.Mesh(new THREE.SphereGeometry(.6, 32, 20), moonMat()); m.position.set(Math.cos(a) * 5, 0, -Math.sin(a) * 5); g.add(m); moons.push(m);
      }
    const hl1 = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.2, 40), MB('#ffcf4a', { side: THREE.DoubleSide })); hl1.rotation.x = -Math.PI / 2; g.add(hl1); const hl2 = hl1.clone(); g.add(hl2);
    const sunArrow = new THREE.Group(); for (let i = 0; i < 4; i++) sunArrow.add(tubeLine([V(-16, 0, -3 + i * 2), V(-11.5, 0, -3 + i * 2)], .05, '#ffe7a0')); g.add(sunArrow);
    scenes.push({ group: g, step: ['3', 'Las fases'], bg: () => SPACE,
      labels: [{ html: 'Luz del Sol', p: V(-13.5, 0, -4.2), t: 1.0, size: 32 }, { html: 'Cuarto creciente<span class="s">se ve en las tardes</span>', p: V(0, 0, 6.9), t: 7.0, size: 36 }, { html: 'Cuarto menguante<span class="s">se ve en las mañanas</span>', p: V(0, 0, -6.9), t: 9.9, size: 36 }],
      cam: (t, u) => [V(0, 22, 6), V(-1.5, 0, .3)],
      update(t) { earth.rotation.y = t * .6; moons.forEach((m, i) => { const k = popS(1.0 + i * .25, t); m.visible = k > .001; m.scale.setScalar(Math.max(.001, k)); }); 
        hl1.visible = t > 6.9; hl1.position.copy(moons[2].position); hl1.scale.setScalar(1 + .1 * Math.sin(t * 5)); hl2.visible = t > 9.8; hl2.position.copy(moons[6].position); hl2.scale.setScalar(1 + .1 * Math.sin(t * 5)); } });
  }

  // ---------- 5 · full moon: opposite the sun ----------
  { const g = new THREE.Group(); const top = new THREE.Group(); g.add(top); top.add(new THREE.AmbientLight('#ffffff', .2)); const L = new THREE.DirectionalLight('#fff4e0', 3); L.position.set(-30, 4, 0); top.add(L);
    const sn = sunBall(4); sn.position.set(-13, 0, 0); top.add(sn); const earth = earthMesh(1.4); top.add(earth); const moon = new THREE.Mesh(new THREE.SphereGeometry(.6, 32, 20), moonMat()); moon.position.set(6.5, 0, 0); top.add(moon); top.add(orbitRing(6.5));
    const line = new THREE.Mesh(new THREE.BoxGeometry(18.5, .05, .05), MB('#ffcf4a')); line.position.set(-3.2, 0, 0); top.add(line);
    // horizon part (offset)
    const H = new THREE.Group(); H.position.set(400, 0, 0); g.add(H); horizon(H, '#241a3a', '#3a2a50'); const sunH = sunBall(10); H.add(sunH); const moonH = new THREE.Mesh(new THREE.SphereGeometry(3, 48, 32), moonMat()); H.add(moonH); const LH = new THREE.DirectionalLight('#ffffff', 3); LH.position.set(0, 10, 60); LH.target = moonH; H.add(LH); H.add(new THREE.AmbientLight('#ffffff', .4));
    scenes.push({ group: g, step: ['DATO', 'La Luna llena'], bg: (t) => t < 8.8 ? SPACE : `linear-gradient(180deg, ${t < 11 ? '#2c3e7a' : '#1a2350'} 0%, #f08a5a 70%, #ffc27a 100%)`,
      labels: [{ html: 'Lado opuesto del Sol', p: V(-3, 0, 1.6), t: 7.1, t1: 8.8, size: 40 }, { html: 'El Sol se pone', p: V(360, 24, -52), t: 9.6, size: 38 }, { html: 'La Luna llena sale', p: V(440, 24, -52), t: 10.6, size: 38 }],
      cam: (t, u) => t < 8.8 ? [V(-2, 20, 9), V(-2.5, 0, .5)] : [V(400, 8, 40), V(400, 9, -60)],
      update(t) { earth.rotation.y = t * .5; const k = clamp((t - 9.2) / 3.6, 0, 1); sunH.position.set(-40, lerp(16, 4, k), -52); moonH.position.set(40, lerp(4, 15, k), -52); } });
  }

  // ---------- 6 · moving away 4 cm a year ----------
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#ffffff', .25)); const L = new THREE.DirectionalLight('#fff4e0', 2.8); L.position.set(-10, 6, 10); g.add(L);
    const earth = earthMesh(2.2); earth.position.set(-6, 0, 0); g.add(earth); const moon = new THREE.Mesh(new THREE.SphereGeometry(.7, 32, 20), moonMat()); g.add(moon);
    const ruler = new THREE.Mesh(new THREE.BoxGeometry(1, .08, .08), MB('#ffcf4a')); g.add(ruler); const tick = new THREE.Mesh(new THREE.BoxGeometry(.06, .6, .06), MB('#ffcf4a')); g.add(tick);
    scenes.push({ group: g, bg: () => SPACE, labels: [{ html: '+4 cm cada año', p: () => moon.position.clone().add(V(0, 1.6, 0)), t: 2.2, size: 42 }],
      cam: (t, u) => [V(lerp(-1, 1.5, u), 2, 15), V(lerp(0, 1.5, u), 0, 0)],
      update(t) { earth.rotation.y = t * .5; const x = lerp(3, 6.5, sstep(1.2, 6.5, t)); moon.position.set(x, 0, 0); ruler.scale.x = x - (-6 + 2.4); ruler.position.set((-3.6 + x) / 2, -1.6, 0); tick.position.set(x, -1.6, 0); } });
  }

  // ---------- 7 · question: afternoon moon phase ----------
  { const g = skyScene(V(-10, 22, -80), V(1, -.05, .1).normalize()); const sn = sunBall(10); sn.position.set(30, 10, -90); g.add(sn); const q = text3d('?', 3.4, .6, M(C.y, { roughness: .3 })); q.position.set(-2, 22, -78); g.add(q);
    scenes.push({ group: g, bg: () => 'linear-gradient(180deg,#3a86e0 0%,#7fb6ee 55%,#ffd8a8 100%)', cam: (t, u) => [V(0, 5, 30), V(0, 13, -60)],
      update(t) { const k = popS(4.8, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t) * .4; } });
  }

  // ---------- 8 · closing ----------
  { const g = skyScene(V(10, 22, -80), V(-1, -.1, .3).normalize()); const sn = sunBall(10); sn.position.set(-34, 14, -90); g.add(sn);
    scenes.push({ group: g, bg: () => SKYDAY, cam: (t, u) => [V(0, lerp(3, 5, u), 30), V(lerp(-2, 2, u), lerp(8, 13, u), -60)], update(t) {} });
  }

  return {
    theme: 'b5', fonts: ['900 60px "Inter Display"', '700 40px Inter'],
    css: `body.b5{--tfont:'Inter Display';--chip:rgba(255,255,255,.16);--chipt:#fff;--stepbg:#e8ecf5;--stept:#0e1636;--tcol:#fff;--bar:#e8ecf5;--lblbg:rgba(10,16,40,.78);--lblfont:'Inter';--accent:#ffcf4a}
      body.b5 #titlecard .t{font-weight:900;font-size:108px;letter-spacing:-3px;text-shadow:0 4px 30px rgba(10,30,80,.45)} body.b5 #titlecard .chip{border:2px solid rgba(255,255,255,.7);backdrop-filter:blur(4px);font-weight:700;letter-spacing:5px;font-size:36px}
      body.b5 #stepn{font-weight:800} body.b5 #stept{font-weight:800;letter-spacing:-1px} body.b5 .lbl.box{border:1.5px solid rgba(255,255,255,.35)} body.b5 #tagline span{font-weight:900;letter-spacing:-2px;font-size:84px}`,
    title: { chip: 'CIENCIAS NATURALES', text: '¿Por qué a veces se ve<br>la Luna de día?', layout: 'plain', hold: 6.0 },
    tagline: 'Mira hacia arriba, de día:<br>la Luna podría estar esperándote.', scenes };
}
