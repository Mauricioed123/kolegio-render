// M06 · La inteligencia del pulpo — "deep ocean" style: teal-blue water, caustic light shafts, bubbles, a living procedural octopus
import common from './m_common.js';
export default async function (A) {
  const { THREE, scene, envTex, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, M, MB, rbox, text3d, sprite } = A;
  const { GT, pop, textTex, cross, check, humanoid, BG } = common(A);
  scene.environment = envTex;
  const SEA = '#0a3a5a', DEEP = '#04182c', CORAL = '#ff7a4a', AQUA = '#5fe0d8', SAND = '#d8c49a';
  const OCEAN = (t = 0) => `radial-gradient(ellipse at 50% -10%, #3fb6c9 0%, #0d5577 35%, #062a46 70%, #021120 100%)`;
  const scenes = [];
  const lights = (g, amb = .55) => { g.add(new THREE.AmbientLight('#7fd0ff', amb)); const k = new THREE.DirectionalLight('#cdf6ff', 1.5); k.position.set(-2, 10, 4); g.add(k); const r = new THREE.DirectionalLight('#3a7bd5', .6); r.position.set(5, 2, -4); g.add(r); };
  function rays(g, n = 6) { const rs = []; for (let i = 0; i < n; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.2 + rnd(), 18, 16, 1, true), MB('#bff4ff', { transparent: true, opacity: .05, depthWrite: false, side: THREE.DoubleSide })); c.position.set(-8 + i * 3.2 + rnd(), 5, -4 - rnd() * 3); c.rotation.z = .25; c.userData.o = rnd() * 6; g.add(c); rs.push(c); } g.userData.rays = t => rs.forEach(c => c.material.opacity = .035 + .03 * Math.sin(t * .7 + c.userData.o)); }
  function bubbles(g, n = 30, spread = 12) { const bs = []; for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.05 + rnd() * .08, 10, 8), M('#e6fbff', { transparent: true, opacity: .55, roughness: .05 })); b.userData = { x: (rnd() - .5) * spread, z: (rnd() - .5) * 4 - 1, o: rnd(), s: .3 + rnd() * .4 }; g.add(b); bs.push(b); } g.userData.bub = t => bs.forEach(b => { const a = (t * b.userData.s * .25 + b.userData.o) % 1; b.position.set(b.userData.x + Math.sin(t * 2 + b.userData.o * 9) * .15, -3 + a * 12, b.userData.z); }); }
  function seabed(g, y = -2.5) { const f = new THREE.Mesh(new THREE.PlaneGeometry(80, 50, 60, 30), M(SAND, { roughness: .95 })); const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * .5) * .25 + Math.cos(p.getY(i) * .4) * .3); f.geometry.computeVertexNormals(); f.rotation.x = -Math.PI / 2; f.position.y = y; g.add(f); for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.4 + rnd() * .7, 0), M('#6b7a86', { roughness: .9, flatShading: true })); r.position.set((rnd() - .5) * 24, y + .1, -2 - rnd() * 8); r.scale.y = .6; g.add(r); } return f; }
  // procedural octopus: mantle + eyes + 8 arms made of tapering spheres
  function octopus(s = 1, col = CORAL) { const g = new THREE.Group(); const mat = M(col, { roughness: .45, emissive: '#000000' }); const mantle = new THREE.Mesh(new THREE.SphereGeometry(1 * s, 40, 28), mat); mantle.scale.set(1, 1.25, 1); mantle.position.y = 1.1 * s; g.add(mantle);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.75 * s, 32, 24), mat); head.position.y = .1 * s; g.add(head);
    const eyes = [-1, 1].map(k => { const e = new THREE.Group(); const w = new THREE.Mesh(new THREE.SphereGeometry(.22 * s, 20, 14), M('#fff6dc', { roughness: .3 })); e.add(w); const pu = new THREE.Mesh(new THREE.BoxGeometry(.2 * s, .07 * s, .05 * s), MB('#1a1010')); pu.position.z = .2 * s; e.add(pu); e.position.set(k * .42 * s, .35 * s, .55 * s); g.add(e); return e; });
    const N = 18, arms = []; const armMat = mat; const sucker = M('#ffd6c0', { roughness: .5 });
    for (let a = 0; a < 8; a++) { const arm = []; for (let i = 0; i < N; i++) { const r = (.24 - i * .012) * s; const b = new THREE.Mesh(new THREE.SphereGeometry(Math.max(.03 * s, r), 14, 10), armMat); g.add(b); arm.push(b); if (i % 3 === 1) { const su = new THREE.Mesh(new THREE.SphereGeometry(Math.max(.02, r * .45), 8, 6), sucker); b.add(su); su.position.y = -r * .8; } } arms.push(arm); }
    g.userData = { mat, mantle, eyes, arms, s,
      pose(t, o = {}) { const curl = o.curl ?? .6, spread = o.spread ?? 1, wave = o.wave ?? 1, reach = o.reach ?? -1, lift = o.lift ?? 0; arms.forEach((arm, a) => { const ang = a / 8 * Math.PI * 2 + .2; let p = V(Math.cos(ang) * .45 * s, -.25 * s, Math.sin(ang) * .45 * s); let dir = V(Math.cos(ang) * spread, -.55 + lift, Math.sin(ang) * spread).normalize();
          arm.forEach((b, i) => { const k = i / N; const w = Math.sin(t * 2.2 * wave + a * .9 - i * .35) * .35 * wave; const d = dir.clone(); d.applyAxisAngle(V(-Math.sin(ang), 0, Math.cos(ang)), (curl * k * 1.6 + w * k)); if (a === reach) d.lerp(V(0.2, .3, 1).normalize(), k * .8); p = p.clone().add(d.multiplyScalar(.2 * s)); b.position.copy(p); }); }); mantle.rotation.x = Math.sin(t * 1.2) * .08; mantle.scale.set(1 + .03 * Math.sin(t * 2), 1.25 - .03 * Math.sin(t * 2), 1); },
      look(t) { eyes.forEach(e => e.rotation.z = Math.sin(t * .5) * .1); } };
    g.userData.pose(0); return g; }

  // ---------- 0 · New Zealand aquarium, one night: an empty tank ----------
  { const g = new THREE.Group(); const amb = new THREE.AmbientLight('#7fa8ff', .5); g.add(amb); const key = new THREE.DirectionalLight('#ffffff', 1.0); key.position.set(-3, 8, 6); g.add(key);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), M('#3a4250', { roughness: .4, metalness: .3 })); floor.rotation.x = -Math.PI / 2; g.add(floor); const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), M('#2a3240', { roughness: .9 })); wall.position.set(0, 7, -4); g.add(wall);
    const stand = rbox(5.4, 1.4, 2.6, .08, M('#1c222c', { roughness: .5 })); stand.position.y = .7; g.add(stand);
    const tank = new THREE.Group(); const water = new THREE.Mesh(new THREE.BoxGeometry(5, 2.6, 2.2), M('#2a9bc4', { transparent: true, opacity: .45, roughness: .05, emissive: '#0a5a7a', emissiveIntensity: .6 })); water.position.y = 1.3; tank.add(water); const glass = new THREE.Mesh(new THREE.BoxGeometry(5.1, 2.9, 2.3), M('#dff6ff', { transparent: true, opacity: .12, roughness: 0, depthWrite: false })); glass.position.y = 1.45; tank.add(glass); const lid = rbox(5.2, .1, 2.4, .03, M('#20262e', { roughness: .4 })); lid.position.y = 2.95; tank.add(lid); tank.position.y = 1.4; g.add(tank);
    const tg = sprite(GT, '#4fd0ff', 6, .35); tg.position.set(0, 2.8, 1.2); g.add(tg);
    const oc = octopus(.55); oc.position.set(.4, 2.0, 0); g.add(oc);
    const q = text3d('?', 1.2, .25, M(CORAL, { emissive: CORAL, emissiveIntensity: .3 })); q.position.set(-.35, 2.0, 1.4); g.add(q);
    scenes.push({ group: g, bg: (t) => t > 4.7 && t < 6.2 ? '#02060c' : 'radial-gradient(ellipse at 50% 40%, #233046 0%, #0a0f18 90%)',
      labels: [{ html: 'Nueva Zelanda · 2016', screen: [1560, 240], t: .7, t1: 4.6, size: 40 }, { html: 'A la mañana siguiente', screen: [1560, 240], t: 6.2, t1: 10.2, size: 36 }, { html: 'Inky', p: V(0, 5.4, 0), t: 10.4, size: 50, cls: 'big' }],
      cam: (t, u) => [V(lerp(-1.2, .8, u), lerp(3.4, 3.0, u), lerp(8.5, 7.2, u)), V(0, 2.6, 0), 40],
      update(t) { const dark = sstep(4.6, 5.0, t) * (1 - sstep(6.0, 6.4, t)); amb.intensity = .5 * (1 - dark * .9); key.intensity = 1 - dark * .95; water.material.emissiveIntensity = .6 * (1 - dark * .8); tg.material.opacity = .35 * (1 - dark);
        oc.visible = t < 5.6; oc.userData.pose(t, { curl: .9, spread: .9, wave: .6 }); oc.position.x = .4 + Math.sin(t * .6) * .4; const kq = popS(10.4, t); q.visible = kq > .001; q.scale.setScalar(Math.max(.001, kq)); q.rotation.y = Math.sin(t) * .4; } });
  }

  // ---------- 1 · the escape route ----------
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#7fa8ff', .45)); const k = new THREE.DirectionalLight('#cfe0ff', .9); k.position.set(-3, 9, 5); g.add(k);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), M('#3a4250', { roughness: .35, metalness: .3 })); floor.rotation.x = -Math.PI / 2; g.add(floor);
    const stand = rbox(5.4, 1.4, 2.6, .08, M('#1c222c', { roughness: .5 })); stand.position.set(-4, .7, 0); g.add(stand); const water = new THREE.Mesh(new THREE.BoxGeometry(5, 2.6, 2.2), M('#2a9bc4', { transparent: true, opacity: .45, roughness: .05, emissive: '#0a5a7a', emissiveIntensity: .5 })); water.position.set(-4, 2.7, 0); g.add(water);
    const lid = rbox(5.2, .1, 2.4, .03, M('#20262e', { roughness: .4 })); lid.position.set(-4, 4.35, 0); g.add(lid);
    const grate = new THREE.Group(); const gr = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .05, 32), M('#9aa6b6', { metalness: .9, roughness: .3 })); grate.add(gr); const hole = new THREE.Mesh(new THREE.CircleGeometry(.42, 32), MB('#05080c')); hole.rotation.x = -Math.PI / 2; hole.position.y = .03; grate.add(hole); grate.position.set(3.6, .02, 1.6); g.add(grate);
    const path = new THREE.CatmullRomCurve3([V(-2.0, 4.4, .6), V(-1.2, 3.0, 1.4), V(-1.0, .15, 1.6), V(1.0, .15, 1.8), V(2.6, .15, 1.5), V(3.6, .15, 1.6), V(3.6, -3, 1.6)]);
    const wet = []; for (let i = 0; i < 26; i++) { const w = new THREE.Mesh(new THREE.CircleGeometry(.12 + rnd() * .12, 16), M('#1a2230', { roughness: .05, metalness: .6 })); const p = path.getPointAt(.28 + i / 26 * .5); w.rotation.x = -Math.PI / 2; w.position.set(p.x + (rnd() - .5) * .4, .012, p.z + (rnd() - .5) * .4); g.add(w); wet.push(w); }
    const oc = octopus(.38); g.add(oc);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 8, 24, 1, true), M('#5a6676', { side: THREE.DoubleSide, transparent: true, opacity: .55 })); pipe.position.set(3.6, -4, 1.6); g.add(pipe);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), M('#1e7fa8', { roughness: .1, metalness: .3, transparent: true, opacity: .9 })); sea.rotation.x = -Math.PI / 2; sea.position.set(3.6, -8.2, 1.6); g.add(sea);
    scenes.push({ group: g, bg: () => 'radial-gradient(ellipse at 50% 40%, #233046 0%, #0a0f18 90%)', step: ['LA FUGA', 'Una sola pista'],
      labels: [{ html: 'Rastro húmedo', p: V(.4, .8, 1.8), t: 2.6, t1: 10.2, size: 32 }, { html: 'Tapa apenas abierta', p: V(-4, 5.2, 0), t: 6.4, t1: 10.2, size: 30 }, { html: 'Desagüe', p: V(3.6, 1.2, 1.6), t: 12.2, t1: 15.4, size: 30 }, { html: '50 m', p: V(5.0, -4, 1.6), t: 15.6, size: 44, cls: 'big' }, { html: 'Directo al mar', p: V(3.6, -7.0, 1.6), t: 16.6, size: 34 }],
      cam: (t, u) => { const a = easeIO(clamp((t - 13.0) / 3.0, 0, 1)); return [V(lerp(0, 7, a), lerp(6.5, -2, a), lerp(9.5, 9, a)), V(lerp(-.6, 3.6, a), lerp(1.4, -5.5, a), lerp(.8, 1.6, a)), 42]; },
      update(t) { lid.position.x = -4 + sstep(4.8, 6.0, t) * .6; const pr = sstep(6.4, 18.0, t); const p = path.getPointAt(Math.min(.999, pr)); oc.position.copy(p).add(V(0, .15, 0)); oc.visible = t > 4.8 && pr < .99; oc.userData.pose(t * 2, { curl: .2, spread: 1.4, wave: 1.4, lift: .3 }); oc.scale.set(1, pr > .82 ? .6 : 1, 1);
        wet.forEach((w, i) => w.visible = t > 2.4 - 0 && (t < 6.4 || pr > .28 + i / 26 * .5)); } });
  }

  // ---------- 2 · a boneless snail cousin with a strange mind ----------
  { const g = new THREE.Group(); lights(g); rays(g); bubbles(g); seabed(g); const oc = octopus(1); oc.position.set(-1.2, .4, 0); g.add(oc);
    const shell = new THREE.Group(); { const pts = []; for (let i = 0; i < 200; i++) { const a = i / 200 * Math.PI * 6; const r = .05 * Math.exp(a * .2); pts.push(V(Math.cos(a) * r, i / 200 * .6, Math.sin(a) * r)); } shell.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, .12, 10), M('#e8c69a', { roughness: .6 }))); } shell.position.set(3.6, -2.2, .6); shell.scale.setScalar(1.6); g.add(shell);
    const glow = sprite(GT, AQUA, 4.5, 0); glow.position.set(-1.2, 1.6, .5); g.add(glow);
    scenes.push({ group: g, bg: OCEAN,
      labels: [{ html: 'Sin huesos', p: V(-1.2, -2.2, 1), t: .6, t1: 5.6, size: 32 }, { html: 'Pariente de los caracoles', p: V(3.6, -.6, .6), t: 2.4, t1: 5.6, size: 30 }, { html: 'Una mente extraña', screen: [960, 220], t: 8.4, size: 44 }],
      cam: (t, u) => [V(lerp(-.4, .4, u), .8, lerp(10, 9, u)), V(.4, .4, 0), 40],
      update(t) { g.userData.rays(t); g.userData.bub(t); oc.userData.pose(t, { curl: .7 }); oc.position.y = .4 + Math.sin(t * .8) * .3; pop(shell, 2.2, t, 1.6); glow.material.opacity = sstep(6.6, 8, t) * (.5 + .2 * Math.sin(t * 3)); } });
  }

  // ---------- 3 · body: beak, squeezing, three hearts, blue blood, camouflage ----------
  { const g = new THREE.Group(); lights(g); rays(g); bubbles(g, 20); seabed(g); const oc = octopus(.9); oc.position.set(-3.2, .2, 0); g.add(oc);
    const beak = new THREE.Group(); [-1, 1].forEach(k => { const c = new THREE.Mesh(new THREE.ConeGeometry(.16, .4, 12), MB('#1a1210')); c.position.set(0, k * .1, 0); c.rotation.z = k > 0 ? Math.PI : 0; beak.add(c); }); g.add(beak); const bg = sprite(GT, '#ffffff', .9, 0); g.add(bg);
    const plate = new THREE.Mesh(new THREE.RingGeometry(.32, 2.2, 40), M('#55606c', { roughness: .8, side: THREE.DoubleSide })); plate.position.set(.6, .6, 0); plate.rotation.y = Math.PI / 2; g.add(plate);
    const hearts = [0, 1, 2].map(i => { const s = new THREE.Shape(); s.moveTo(0, -.3); s.bezierCurveTo(-.5, .05, -.3, .38, 0, .18); s.bezierCurveTo(.3, .38, .5, .05, 0, -.3); const h = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelSize: .04, bevelThickness: .04 }), MB(i === 1 ? '#ff4a5a' : '#ff6a7a')); g.add(h); return h; });
    const blood = []; for (let i = 0; i < 20; i++) { const b = sprite(GT, '#4a8bff', .35, 1); b.userData.o = i / 20; g.add(b); blood.push(b); }
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8, 1), M('#7c8a92', { roughness: .95, flatShading: true })); rock.position.set(3.8, -1.6, -.6); rock.scale.set(1.3, .7, 1); g.add(rock);
    const cOr = new THREE.Color(CORAL), cRock = new THREE.Color('#7c8a92');
    scenes.push({ group: g, bg: OCEAN, step: ['EL CUERPO', 'Sin huesos'],
      labels: [{ html: 'Pico: su única parte dura', p: V(-3.2, -1.4, 1), t: 2.1, t1: 4.0, size: 30 }, { html: 'Pasa por un agujero pequeño', screen: [960, 220], t: 4.1, t1: 8.6, size: 38 }, { html: '3 corazones', p: V(.6, 3.2, 0), t: 8.9, t1: 12.6, size: 36 }, { html: '<span style="color:#7fb0ff">Sangre azul</span>', p: V(.6, -1.6, 0), t: 10.6, t1: 12.6, size: 34 }, { html: 'Camuflaje en menos de 1 s', p: V(3.8, 1.6, 0), t: 13.0, size: 32 }],
      cam: (t, u) => { const c = easeIO(clamp((t - 12.6) / 1.2, 0, 1)); return [V(lerp(-1.2, 2.4, c), lerp(1.0, .6, c), lerp(9.5, 8.5, c)), V(lerp(-1.0, 2.6, c), lerp(.4, -.4, c), 0), 40]; },
      update(t) { g.userData.rays(t); g.userData.bub(t); const sq = sstep(4.3, 8.6, t); let x = lerp(-3.2, 3.0, sq); let y = .2; const near = 1 - Math.min(1, Math.abs(x - .6) / 1.3); oc.scale.set(1 - near * .55, 1 + near * .25, 1 - near * .55); if (t > 8.6) { x = lerp(3.0, .6, sstep(8.6, 9.6, t)); } if (t > 12.6) { x = lerp(.6, 3.6, sstep(12.6, 13.6, t)); y = lerp(.2, -.1, sstep(12.6, 13.6, t)); } oc.position.set(x, y, 0); oc.userData.pose(t, { curl: t > 12.6 ? 1.2 : .6, spread: t > 12.6 ? 1.6 : 1, wave: t > 12.6 ? .3 : 1.2 });
        plate.visible = t > 3.9 && t < 8.9; beak.position.copy(oc.position).add(V(0, -.05, .7 * oc.scale.x)); beak.visible = t > 1.9 && t < 4.4; bg.position.copy(beak.position); bg.material.opacity = beak.visible ? .6 : 0;
        const hv = t > 8.9 && t < 12.8; hearts.forEach((h, i) => { h.visible = hv; h.position.copy(oc.position).add(V(-.35 + i * .35, 1.1, 1.0)); h.scale.setScalar(1 + .2 * Math.max(0, Math.sin(t * 7 + i))); }); oc.userData.mat.transparent = hv; oc.userData.mat.opacity = hv ? .55 : 1;
        blood.forEach((b, i) => { b.visible = t > 10.6 && t < 12.8; const a = (t * .5 + b.userData.o) * Math.PI * 2; b.position.copy(oc.position).add(V(Math.cos(a) * .8, 1.1 + Math.sin(a) * 1.0, .9)); });
        const cam = sstep(13.0, 13.8, t); oc.userData.mat.color.copy(cOr).lerp(cRock, cam); oc.userData.mat.roughness = .45 + cam * .5; } });
  }

  // ---------- 4 · the brain: 500 million neurons, 2/3 in the arms ----------
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#5a8bd5', .35)); const k = new THREE.DirectionalLight('#cdf6ff', .7); k.position.set(-2, 8, 5); g.add(k); bubbles(g, 16);
    const oc = octopus(1.1, '#ff8a5a'); oc.position.set(0, 1.0, 0); g.add(oc); oc.userData.mat.transparent = true; oc.userData.mat.opacity = .35;
    const headN = []; for (let i = 0; i < 60; i++) { const s = sprite(GT, AQUA, .25, 0); const u = rnd() * 2 - 1, a = rnd() * 6.28, r = Math.cbrt(rnd()) * .7; s.position.set(Math.cos(a) * Math.sqrt(1 - u * u) * r, 1.1 + u * r * 1.2, Math.sin(a) * Math.sqrt(1 - u * u) * r).multiplyScalar(1.1); s.position.y += 1.0; g.add(s); headN.push(s); }
    const armN = []; oc.userData.arms.forEach((arm, a) => arm.forEach((b, i) => { if (i % 2 === 0) { const s = sprite(GT, '#ffe08a', .22, 0); s.userData = { b, a, i }; g.add(s); armN.push(s); } }));
    const shell = new THREE.Mesh(new THREE.SphereGeometry(.35, 20, 14), M('#e8c69a', { roughness: .6 })); shell.position.set(2.8, -1.6, 1.2); g.add(shell);
    const crown = new THREE.Mesh(new THREE.TorusGeometry(.5, .07, 8, 24), MB('#ffd23a')); crown.rotation.x = Math.PI / 2; g.add(crown);
    scenes.push({ group: g, bg: () => 'radial-gradient(ellipse at 50% 40%, #0d3a5a 0%, #021120 90%)', step: ['EL CEREBRO', 'Repartido'],
      labels: [{ html: '', screen: [1560, 240], t: 2.5, t1: 7.2, size: 50, cls: 'big' }, { html: 'Casi como un perro', screen: [1560, 340], t: 5.5, t1: 7.2, size: 32 }, { html: '<span style="color:#ffe08a">2 de cada 3</span> en los brazos', screen: [960, 220], t: 7.4, t1: 12.4, size: 42 }, { html: 'Tocar · saborear · decidir', p: V(2.8, -.6, 1.2), t: 12.6, t1: 20.9, size: 30 }, { html: '8 jugadores y un capitán', screen: [960, 220], t: 21.2, size: 42 }],
      cam: (t, u) => [V(lerp(-1, 1, u), 1.6, lerp(9.5, 8.5, u)), V(0, .6, 0), 40],
      update(t) { g.userData.bub(t); oc.userData.pose(t, { curl: .5, spread: 1.3, wave: .8, reach: t > 12.6 && t < 21 ? 1 : -1 }); oc.updateMatrixWorld();
        const hk = sstep(2.5, 4.0, t); headN.forEach((s, i) => s.material.opacity = hk * (.5 + .4 * Math.sin(t * 5 + i)) * (t > 7.4 && t < 12.4 ? .35 : 1));
        const ak = sstep(7.4, 9.0, t); armN.forEach((s, i) => { const p = s.userData.b.getWorldPosition(new THREE.Vector3()); s.position.copy(p); s.material.opacity = ak * (.5 + .45 * Math.sin(t * 6 - s.userData.i * .5 + s.userData.a)) * (t > 12.6 && t < 21 && s.userData.a !== 1 ? .35 : 1); });
        this.lbls[0].el.innerHTML = Math.round(sstep(2.5, 4.4, t) * 500) + ' millones<span class="s">de neuronas</span>'; pop(shell, 12.4, t); const kc = popS(21.0, t); crown.visible = kc > .001; crown.scale.setScalar(Math.max(.001, kc)); crown.position.set(0, 3.1, 0); crown.rotation.z = t; } });
  }

  // ---------- 5 · jars, keepers, and Otto ----------
  { const g = new THREE.Group(); lights(g, .6); rays(g, 4); bubbles(g, 16);
    const jar = new THREE.Group(); const gl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.4, 40, 1, true), M('#e6fbff', { transparent: true, opacity: .22, roughness: 0, side: THREE.DoubleSide, depthWrite: false })); jar.add(gl); const bot = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), M('#e6fbff', { transparent: true, opacity: .3 })); bot.rotation.x = -Math.PI / 2; bot.position.y = -1.2; jar.add(bot); const lid = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, .3, 40), M('#d84a3a', { roughness: .4 })); lid.position.y = 1.35; jar.add(lid); jar.position.set(-4.2, .2, 0); g.add(jar);
    const oc1 = octopus(.42); oc1.position.set(-4.2, -.3, 0); g.add(oc1);
    const keepers = [0, 1].map(i => { const h = humanoid({ col: '#e2b99a', shirt: '#2a6bd8', hair: '#2b1d14', h: 1.2 }); h.position.set(.8 + i * 1.6, -2.2, -.5); g.add(h); return h; }); const oc2 = octopus(.4); oc2.position.set(-.9, -1.4, 1.2); g.add(oc2);
    const jet = []; for (let i = 0; i < 16; i++) { const s = sprite(GT, '#bff4ff', .35, 0); g.add(s); jet.push(s); }
    const lamp = new THREE.Group(); const lh = new THREE.Mesh(new THREE.CylinderGeometry(.3, .7, .6, 24), M('#2a2f3a', { roughness: .4 })); lamp.add(lh); const lb = new THREE.Mesh(new THREE.CircleGeometry(.6, 24), MB('#fff6c0')); lb.rotation.x = Math.PI / 2; lb.position.y = -.31; lamp.add(lb); const lgw = sprite(GT, '#fff6c0', 3, .6); lgw.position.y = -.6; lamp.add(lgw); lamp.position.set(5.2, 3.0, 0); g.add(lamp); const oc3 = octopus(.4); oc3.position.set(5.2, -1.6, 0); g.add(oc3); const spark = sprite(GT, '#ffffff', 1.6, 0); spark.position.set(5.2, 2.6, 0); g.add(spark);
    scenes.push({ group: g, bg: OCEAN, step: ['Y VAYA QUE LO USA', ''],
      labels: [{ html: 'Abre frascos desde adentro', p: V(-4.2, -2.0, 0), t: 3.3, size: 30 }, { html: 'Mismo uniforme', p: V(1.5, 1.4, -.5), t: 11.5, t1: 16.6, size: 30 }, { html: 'Otto · Alemania', p: V(5.2, 4.2, 0), t: 16.9, size: 32 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 7.2) / 1.2, 0, 1)) * (1 - easeIO(clamp((t - 16.6) / 1.2, 0, 1))), m = easeIO(clamp((t - 16.6) / 1.2, 0, 1)); const x = lerp(-4.2, 1.5, k) + m * 5.2 * 1; return [V(lerp(-4.2, 1.5, k) + m * (5.2 + .2), .8, 8.5), V(lerp(-4.2, 1.5, k) + m * 5.2, .2, 0), 42]; },
      update(t) { g.userData.rays(t); g.userData.bub(t); const tw = sstep(3.3, 6.6, t); lid.rotation.y = tw * 8; lid.position.y = 1.35 + sstep(6.0, 7.0, t) * 1.2; lid.position.x = sstep(6.4, 7.2, t) * 1.2; oc1.userData.pose(t * 1.5, { curl: 1.0, spread: .7, wave: .8, lift: .9 }); oc1.position.y = -.3 + sstep(6.6, 7.4, t) * 2.2;
        keepers.forEach((h, i) => { h.userData.pose(1, Math.sin(t * 2 + i) * .2); h.rotation.y = Math.sin(t * .7 + i) * .3; }); oc2.userData.pose(t, { curl: .7 }); const jt = t > 13.6 && t < 16.4, jt2 = t > 18.6 && t < 19.8;
        jet.forEach((s, i) => { const a = ((t * 2 + i / 16) % 1); if (jt) { s.position.copy(oc2.position).lerp(V(2.4, -.4, -.5), a).add(V(0, Math.sin(a * Math.PI) * .6, 0)); s.material.opacity = .8; } else if (jt2) { s.position.copy(oc3.position).lerp(V(5.2, 2.7, 0), a); s.material.opacity = .8; } else s.material.opacity = 0; });
        oc3.userData.pose(t, { curl: .7 }); const off = t > 19.6; lb.material.color.set(off ? '#2a2f3a' : '#fff6c0'); lgw.material.opacity = off ? 0 : .6; spark.material.opacity = sstep(19.5, 19.6, t) * (1 - sstep(19.7, 20.3, t)); } });
  }

  // ---------- 6 · the twist: intelligence evolved twice ----------
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#7fd0ff', .5)); const kk = new THREE.DirectionalLight('#cdf6ff', 1.2); kk.position.set(-2, 8, 6); g.add(kk); bubbles(g, 16);
    const worm = new THREE.Group(); for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.22 - i * .012, 14, 10), M('#e8a0a8', { roughness: .5 })); s.position.set(i * .3 - 1.2, 0, 0); worm.add(s); } worm.position.set(0, -3.0, 0); g.add(worm);
    const brM = M('#6fd6c0', { roughness: .5 }); const segs = []; const br = (a, b, r = .12) => { const c = new THREE.CatmullRomCurve3([a, V((a.x + b.x) / 2, (a.y + b.y) / 2 + .2, 0), b]); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, r, 8), brM); g.add(m); segs.push(m); };
    br(V(0, -2.6, 0), V(0, -1.2, 0), .16); br(V(0, -1.2, 0), V(-3.4, 1.6, 0)); br(V(0, -1.2, 0), V(3.4, 1.6, 0)); br(V(-3.4, 1.6, 0), V(-4.6, 3.2, 0), .08); br(V(-3.4, 1.6, 0), V(-2.4, 3.4, 0), .08); br(V(3.4, 1.6, 0), V(2.4, 3.4, 0), .08); br(V(3.4, 1.6, 0), V(4.6, 3.2, 0), .08);
    const hum = humanoid({ col: '#e2b99a', shirt: '#2a6bd8', h: 1.1 }); hum.position.set(-2.4, 3.4, 0); g.add(hum); const fish = new THREE.Mesh(new THREE.SphereGeometry(.4, 20, 14), M('#ffd23a')); fish.scale.set(1.6, .8, .5); fish.position.set(-4.6, 3.6, 0); g.add(fish);
    const oc = octopus(.4); oc.position.set(2.4, 3.6, 0); g.add(oc); const snail = new THREE.Mesh(new THREE.TorusKnotGeometry(.25, .1, 60, 8, 2, 3), M('#e8c69a')); snail.position.set(4.6, 3.6, 0); g.add(snail);
    const sparks = [V(-2.4, 5.0, .3), V(2.4, 5.0, .3)].map(p => { const s = sprite(GT, '#ffe08a', 2.2, 0); s.position.copy(p); g.add(s); return s; });
    scenes.push({ group: g, bg: OCEAN, step: ['EL GIRO', ''],
      labels: [{ html: 'Hace ~600 millones de años', p: V(0, -4.0, 0), t: 4.9, size: 32 }, { html: 'Cerebro diminuto', p: V(2.6, -2.6, 0), t: 10.1, t1: 11.6, size: 28 }, { html: 'La inteligencia apareció <b>dos veces</b>', screen: [960, 860], t: 11.7, size: 40 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 6.5) / 2.4, 0, 1)); return [V(0, lerp(-2.6, 1.0, k), lerp(6, 14, k)), V(0, lerp(-2.8, 1.2, k), 0), 40]; },
      update(t) { g.userData.bub(t); worm.children.forEach((s, i) => s.position.y = Math.sin(t * 3 - i * .7) * .1); pop(worm, 2.3, t); const gr = sstep(7.2, 11.0, t); segs.forEach((s, i) => { const k = clamp(gr * segs.length - i * .7, 0, 1); s.visible = k > 0; s.geometry.setDrawRange(0, Math.floor(k * s.geometry.index.count / 3) * 3); });
        [hum, fish, oc, snail].forEach((o, i) => pop(o, 10.2 + i * .2, t, [1, 1, 1, 1][i])); oc.scale.multiplyScalar(1); oc.userData.pose(t, { curl: .7 }); snail.rotation.y = t; sparks.forEach((s, i) => s.material.opacity = sstep(16.8 + i * 2.6, 17.4 + i * 2.6, t) * (.6 + .3 * Math.sin(t * 4))); } });
  }

  // ---------- 7 · an alien mind on Earth ----------
  { const g = new THREE.Group(); lights(g, .5); const stars = []; for (let i = 0; i < 160; i++) { const s = sprite(GT, '#ffffff', .1 + rnd() * .12, 0); s.position.set((rnd() - .5) * 30, (rnd() - .5) * 16, -6 - rnd() * 6); g.add(s); stars.push(s); }
    const planet = new THREE.Mesh(new THREE.SphereGeometry(2.4, 48, 32), M('#2a6bd8', { roughness: .6, emissive: '#0a2a5a', emissiveIntensity: .4 })); planet.position.set(4.6, -2.6, -3); g.add(planet); const oc = octopus(.9, '#ff7a4a'); oc.position.set(-1.6, .6, 0); g.add(oc);
    scenes.push({ group: g, bg: (t) => sstep(1.5, 4.0, t) > .5 ? 'radial-gradient(ellipse at 50% 40%, #15123a 0%, #02020a 90%)' : OCEAN(), labels: [{ html: 'Una mente extraterrestre… en la Tierra', screen: [960, 220], t: 4.7, size: 40 }],
      cam: (t, u) => [V(lerp(-.6, .6, u), .6, lerp(10, 9, u)), V(0, .2, 0), 40],
      update(t) { const sp = sstep(1.5, 4.0, t); stars.forEach((s, i) => s.material.opacity = sp * (.5 + .4 * Math.sin(t * 2 + i))); pop(planet, 6.6, t); planet.rotation.y = t * .3; oc.userData.pose(t * .8, { curl: .5, spread: 1.3, wave: .6 }); oc.rotation.z = Math.sin(t * .4) * .2; oc.position.y = .6 + Math.sin(t * .7) * .3; } });
  }

  // ---------- 8 · question: where is its mind? ----------
  { const g = new THREE.Group(); lights(g); rays(g, 4); bubbles(g, 14); seabed(g); const oc = octopus(.9); oc.position.set(-2.2, .2, 0); g.add(oc);
    const q = text3d('?', 1.8, .4, M(AQUA, { emissive: AQUA, emissiveIntensity: .3 })); q.position.set(2.0, .2, 0); g.add(q);
    scenes.push({ group: g, bg: OCEAN, cam: (t, u) => [V(lerp(-.5, .5, u), .8, lerp(9.5, 8.5, u)), V(0, .4, 0), 40],
      update(t) { g.userData.rays(t); g.userData.bub(t); oc.userData.pose(t, { curl: .6, reach: 1 }); const k = popS(5.0, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t) * .4; } });
  }

  // ---------- 9 · closing: Inky swims into the deep ----------
  { const g = new THREE.Group(); lights(g); rays(g, 7); bubbles(g, 30); seabed(g, -3); const oc = octopus(.8); g.add(oc);
    scenes.push({ group: g, bg: OCEAN, cam: (t, u) => [V(0, .4, lerp(9, 10, u)), V(0, -.6, 0), 40],
      update(t, u) { g.userData.rays(t); g.userData.bub(t); oc.position.set(lerp(-1.6, 3.6, u), lerp(-1.6, -.4, u), lerp(1, -6, u)); oc.rotation.z = -.6; oc.userData.pose(t * 1.6, { curl: .1, spread: .5, wave: 1.6, lift: -.6 }); } });
  }

  return {
    theme: 'm6', fonts: ['400 60px "Anton"', '900 60px "Fira Sans"', '800 40px "Fira Sans"'],
    css: `body.m6{--tfont:'Fira Sans';--chip:${CORAL};--chipt:#fff;--stepbg:${AQUA};--stept:${DEEP};--tcol:#fff;--bar:${AQUA};--lblbg:rgba(4,24,44,.8);--accent:${AQUA}}
      body.m6 #titlecard .t{font-weight:900;font-size:110px;color:#fff;text-shadow:0 4px 30px rgba(0,30,60,.7)}
      body.m6 #titlecard .chip{background:${CORAL};color:#fff}
      body.m6 #titlecard .bar{background:linear-gradient(90deg,${CORAL},${AQUA});width:calc(420px * var(--k))}
      body.m6 .lbl.box{border:2px solid ${AQUA};border-radius:999px;padding-left:1em;padding-right:1em;box-shadow:0 0 20px rgba(95,224,216,.3)}
      body.m6 .lbl.big{font-family:Anton;font-weight:400;font-size:64px;color:#fff;background:rgba(4,24,44,.8);border:3px solid ${CORAL};border-radius:18px;padding:6px 28px 10px;letter-spacing:1px}
      body.m6 .lbl.big .s{display:block;font-family:'Fira Sans';font-size:26px;color:#bfefff}
      body.m6 #stept{font-weight:900}
      body.m6 #tagline span{font-weight:900;font-size:64px;color:#fff;text-shadow:0 4px 30px rgba(0,30,60,.8)}`,
    title: { chip: 'BIOLOGÍA', text: 'La inteligencia<br>del pulpo', layout: 'left', hold: 5.4 },
    tagline: 'La inteligencia puede tener formas<br>que ni imaginamos.', scenes };
}
