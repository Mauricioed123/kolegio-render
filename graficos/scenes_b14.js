// B14 · Cómo Eratóstenes midió la Tierra — "papyrus & ink" style: warm sandstone world, low sun, ink-line geometry drawn over it, Cinzel type
import common, { fontFace } from './m_common.js';
export default async function (A) {
  const { THREE, V, lerp, sstep, clamp, easeIO, popS, rnd, M, MB, text3d, sprite } = A;
  const { GT, pop, textTex } = common(A);
  const PAP = '#e9d6a6', INK = '#3b2a1a', OCHRE = '#c8873a', LAPIS = '#2f5d8a', GOLD = '#f0b429', NILE = '#3d8f8f', TERRA = '#b5532f', SAND = '#d8b47a', STONE = '#e6cf9e', RED = '#b8322a';
  const PAPYRUS = () => `repeating-linear-gradient(90deg, rgba(120,80,30,.07) 0 3px, transparent 3px 11px), repeating-linear-gradient(0deg, rgba(120,80,30,.05) 0 2px, transparent 2px 17px), radial-gradient(ellipse at 50% 40%, #f3e2b6 0%, #e2c58d 70%, #cfa96a 100%)`;
  const DUSK = () => 'linear-gradient(180deg, #f6c77a 0%, #eaa25a 45%, #b9663a 100%)';
  const S = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o });
  const inkM = c => new THREE.MeshBasicMaterial({ color: c || INK, toneMapped: false });
  const lights = (g, sunDir = V(-4, 8, 6)) => { g.add(new THREE.HemisphereLight('#fff3d6', '#b08a58', 1.1)); const k = new THREE.DirectionalLight('#fff0c8', 1.8); k.position.copy(sunDir); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); const c = k.shadow.camera; c.left = -14; c.right = 14; c.top = 14; c.bottom = -14; c.far = 60; k.shadow.bias = -.0006; g.add(k); return k; };
  // ink line along points (drawn progressively with setDrawRange)
  const ink = (pts, r = .03, col, closed = false) => { const cu = new THREE.CatmullRomCurve3(pts, closed, 'catmullrom', 0); const geo = new THREE.TubeGeometry(cu, Math.max(8, pts.length * 12), r, 6, closed); const m = new THREE.Mesh(geo, inkM(col)); m.userData.draw = k => { geo.setDrawRange(0, Math.floor(clamp(k, 0, 1) * geo.index.count / 6) * 6); m.visible = k > 0; }; return m; };
  const seg = (a, b, r, col) => ink([a, b.clone().lerp(a, .5), b], r, col);
  const arcPts = (c, r, a0, a1, n = 40, z = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return V(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, z); });
  const sunDisc = (r = 1) => { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.CircleGeometry(r, 40), MB(GOLD)); g.add(d); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const ray = new THREE.Mesh(new THREE.PlaneGeometry(r * .18, r * .55), MB(i % 2 ? '#f6c94a' : GOLD)); ray.position.set(Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35, -.01); ray.rotation.z = a - Math.PI / 2; g.add(ray); } const gl = sprite(GT, '#ffd77a', r * 5, .55); g.add(gl); return g; };
  const stick = (h = 2, col = '#6b4a2a') => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, h, 10), S(col)); m.position.y = h / 2; m.castShadow = true; g.add(m); return g; };
  const ground = (g, w = 60, d = 40, c = SAND) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d, 60, 40), S(c, { flatShading: true })); const a = p.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setZ(i, (Math.abs(x) > 6 || y > 6 ? 1 : 0) * (Math.sin(x * .4) * .3 + Math.cos(y * .5) * .25)); } p.geometry.computeVertexNormals(); p.rotation.x = -Math.PI / 2; p.receiveShadow = true; g.add(p); return p; };
  const column = (h = 4) => { const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.32, .38, h, 16), S(STONE)); sh.position.y = h / 2; g.add(sh); const cap = new THREE.Mesh(new THREE.CylinderGeometry(.6, .34, .5, 16), S(OCHRE)); cap.position.y = h + .25; g.add(cap); const base = new THREE.Mesh(new THREE.BoxGeometry(.9, .25, .9), S(STONE)); base.position.y = .12; g.add(base); g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); return g; };
  const scroll = (l = 1.2, col = PAP) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, l, 12), S(col)); m.rotation.z = Math.PI / 2; m.castShadow = true; return m; };
  const papyrusTex = (draw, w = 1024, h = 512) => textTex(w, h, (x, W, H) => { x.fillStyle = '#ecd9a8'; x.fillRect(0, 0, W, H); x.globalAlpha = .08; for (let i = 0; i < 60; i++) { x.fillStyle = '#8a6a3a'; x.fillRect(0, (i * 37) % H, W, 2); x.fillRect((i * 53) % W, 0, 2, H); } x.globalAlpha = 1; draw(x, W, H); });
  const house = (w, h, d, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), S(c)); m.position.y = h / 2; m.castShadow = m.receiveShadow = true; return m; };
  const scenes = [];

  // ---------- 0 · Alexandria's library; a curious note about a deep well in Siena ----------
  { const g = new THREE.Group(); lights(g); ground(g, 60, 40, STONE);
    const cols = []; for (let i = 0; i < 6; i++) { const c = column(4.4); c.position.set(-6 + i * 2.4, 0, -3); g.add(c); cols.push(c); } const beam = new THREE.Mesh(new THREE.BoxGeometry(14.4, .5, 1.2), S(OCHRE)); beam.position.set(0, 5.4, -3); beam.castShadow = true; g.add(beam);
    const shelf = new THREE.Group(); for (let r = 0; r < 4; r++) { const b = new THREE.Mesh(new THREE.BoxGeometry(4, .1, .7), S('#8a5a32')); b.position.y = .6 + r * .8; shelf.add(b); for (let k = 0; k < 10; k++) { const s = scroll(.6, ['#ecd9a8', '#e2c78f', '#d9b97a'][k % 3]); s.rotation.set(Math.PI / 2, 0, 0); s.position.set(-1.7 + k * .38, .78 + r * .8, 0); shelf.add(s); } } shelf.position.set(-4.2, 0, -1.6); g.add(shelf);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(3.4, .14, 1.6), S('#8a5a32')); desk.position.set(1.8, 1.2, 0); desk.castShadow = desk.receiveShadow = true; g.add(desk); [-1.5, 1.5].forEach(x => [-.6, .6].forEach(z => { const l = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.2, .12), S('#6b4426')); l.position.set(1.8 + x, .6, z); g.add(l); }));
    const pt = papyrusTex((x, W, H) => { x.fillStyle = '#3b2a1a'; x.font = '700 58px "Cinzel"'; x.textAlign = 'center'; x.fillText('SIENA', W / 2, 90); x.font = '400 40px "Cinzel"'; x.fillText('un pozo muy profundo', W / 2, 170); x.strokeStyle = '#3b2a1a'; x.lineWidth = 6; x.strokeRect(W / 2 - 90, 220, 180, 250); x.fillStyle = '#3d8f8f'; x.fillRect(W / 2 - 84, 420, 168, 44); x.fillStyle = '#f0b429'; x.beginPath(); x.arc(W / 2, 205, 26, 0, 7); x.fill(); x.globalAlpha = .4; x.fillRect(W / 2 - 40, 230, 80, 190); });
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), S('#ffffff', { map: pt })); sheet.rotation.x = -Math.PI / 2 + .25; sheet.position.set(1.8, 1.32, .1); sheet.receiveShadow = true; g.add(sheet); const r1 = scroll(1.4), r2 = scroll(1.4); r1.rotation.set(Math.PI / 2 - .25, 0, 0); r2.rotation.set(Math.PI / 2 - .25, 0, 0); g.add(r1, r2);
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .45), MB('#ffffff', { map: textTex(512, 128, (x, W, H) => { x.fillStyle = '#3b2a1a'; x.fillRect(0, 0, W, H); x.fillStyle = '#f0d69a'; x.font = '700 64px "Cinzel"'; x.textAlign = 'center'; x.fillText('ERATÓSTENES', W / 2, 88); }) })); plaque.position.set(1.8, 1.0, .82); g.add(plaque);
    const lamp = sprite(GT, '#ffcc66', 1.2, .8); lamp.position.set(.4, 1.6, -.2); g.add(lamp);
    scenes.push({ group: g, bg: PAPYRUS, labels: [{ html: 'Egipto · hace más de 2.200 años', screen: [1420, 230], t: .7, t1: 4.4, size: 38 }, { html: 'Biblioteca de Alejandría', screen: [1420, 230], t: 4.6, t1: 11.6, size: 38 }, { html: 'Un dato curioso', p: V(1.8, 2.4, 0), t: 11.8, t1: 16.2, size: 32 }, { html: 'Una vez al año, al mediodía', screen: [960, 230], t: 18.6, size: 42, cls: 'big' }],
      cam: (t, u) => { const k = easeIO(sstep(11.0, 13.4, t)); return [V(lerp(-2.5, 1.8, k), lerp(3.4, 4.0, k), lerp(10, 2.6, k)), V(lerp(-.5, 1.8, k), lerp(2.0, 1.2, k), lerp(-1.5, 0, k)), 42]; },
      update(t) { const u = sstep(11.4, 13, t); r1.position.set(1.8 - 1.3 * u, 1.36, .1 + .3 * (1 - u)); r2.position.set(1.8 + 1.3 * u, 1.36, .1); sheet.scale.x = Math.max(.02, u); lamp.material.opacity = .6 + .2 * Math.sin(t * 7); } });
  }

  // ---------- 1 · in Siena the sun is straight overhead: a vertical stick casts no shadow ----------
  { const g = new THREE.Group(); const k = lights(g, V(0, 12, .01)); ground(g); const st = stick(2.4); g.add(st);
    const well = new THREE.Group(); const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .9, 32, 1, true), S(STONE, { side: THREE.DoubleSide })); wall.position.y = .45; well.add(wall); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, .12, 8, 32), S(OCHRE)); rim.rotation.x = Math.PI / 2; rim.position.y = .9; well.add(rim); const water = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), MB('#bfe3e0')); water.rotation.x = -Math.PI / 2; water.position.y = .3; well.add(water); well.position.set(3.4, 0, 0); g.add(well);
    const houses = [[-5, 1.6, 1.4, '#e8c98f'], [-6.6, 1.2, 1.8, '#dcb878'], [6.5, 1.4, 1.6, '#e8c98f'], [-4, 1.0, 1.2, '#d9b06a']].map(([x, h, w, c]) => { const m = house(w, h, w, c); m.position.x = x; m.position.z = -3; g.add(m); return m; });
    const sun = sunDisc(.8); sun.position.set(0, 6.4, -1.5); g.add(sun); const beam = ink([V(0, 5.5, -1.2), V(0, 4, -.5), V(0, 2.5, 0)], .05, GOLD); g.add(beam);
    scenes.push({ group: g, bg: PAPYRUS, labels: [{ html: 'Siena', screen: [1500, 230], t: .2, t1: 5.4, size: 44, cls: 'big' }, { html: 'El sol, justo encima', p: V(1.8, 6.4, -1.5), t: 2.5, t1: 9.2, size: 32 }, { html: 'Ninguna sombra', p: V(0, -.4, 1), t: 5.7, size: 34 }],
      cam: (t, u) => [V(lerp(-1.5, 1.5, u), lerp(3.2, 4.5, u), lerp(9, 8, u)), V(0, lerp(2.4, 3.4, u), 0), 46],
      update(t) { beam.userData.draw(sstep(2.5, 4.5, t)); sun.rotation.z = t * .2; water.material.color.set(t > 3 ? '#fff4c0' : '#bfe3e0'); } });
  }

  // ---------- 2 · the big idea: measure the whole Earth — no satellites, no planes ----------
  { const g = new THREE.Group(); lights(g); const pt = papyrusTex((x, W, H) => {}, 1024, 1024); const pap = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), S('#ffffff', { map: pt })); pap.receiveShadow = true; g.add(pap);
    const earth = ink(arcPts(V(0, .2, .02), 2.0, 0, Math.PI * 2, 80, .02), .05); g.add(earth); const mer = [0, 1, 2].map(i => { const m = ink(Array.from({ length: 41 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 40; return V(Math.cos(a) * 2.0 * [.35, .75, 1][i] * (i === 2 ? 0 : 1), .2 + Math.sin(a) * 2.0, .02); }), .025); g.add(m); return m; }); const eq = ink([V(-2, .2, .02), V(0, .2, .02), V(2, .2, .02)], .025); g.add(eq);
    const q = text3d('?', 1.2, .2, S(RED)); q.position.set(3.4, .4, .4); g.add(q); const ques = []; [['Sin satélites', -2.6], ['Sin aviones', 0], ['Sin salir de Egipto', 2.6]].forEach(([s, x]) => ques.push(s));
    scenes.push({ group: g, bg: PAPYRUS, labels: [{ html: 'Medir la Tierra entera', screen: [960, 220], t: 2.9, size: 46, cls: 'big' }, { html: 'Sin satélites', p: V(-2.8, -2.4, .1), t: 7.1, size: 28 }, { html: 'Sin aviones', p: V(0, -2.4, .1), t: 8.2, size: 28 }, { html: 'Sin salir de Egipto', p: V(2.8, -2.4, .1), t: 9.4, size: 28 }],
      cam: (t, u) => [V(0, 0, lerp(9.5, 9, u)), V(0, 0, 0), 42],
      update(t) { earth.userData.draw(sstep(.3, 2.6, t)); mer.forEach((m, i) => m.userData.draw(sstep(2.4 + i * .4, 3.6 + i * .4, t))); eq.userData.draw(sstep(3.6, 4.4, t)); const k = popS(11.4, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t * 1.4) * .4; } });
  }

  // ---------- 3 · same day, noon, Alexandria: the stick DOES cast a shadow ----------
  { const g = new THREE.Group(); lights(g, V(-3.2, 12, .01)); ground(g); const st = stick(2.6); g.add(st); const cols = []; for (let i = 0; i < 4; i++) { const c = column(3.2); c.position.set(-6 + i * 1.6, 0, -4); g.add(c); cols.push(c); } const lh = new THREE.Group(); const t1 = house(1.4, 2.6, 1.4, STONE); lh.add(t1); const t2 = house(.9, 1.6, .9, STONE); t2.position.y = 2.6 + .8; lh.add(t2); const fire = sprite(GT, '#ffb84a', 1.4, .8); fire.position.y = 4.4; lh.add(fire); lh.position.set(5.5, 0, -5); g.add(lh);
    const sun = sunDisc(.7); sun.position.set(-3.0, 6.3, -2); g.add(sun); const shadowMark = ink([V(0, .03, 0), V(.32, .03, 0), V(.64, .03, 0)], .04, RED); g.add(shadowMark);
    scenes.push({ group: g, bg: PAPYRUS, labels: [{ html: 'Alejandría', screen: [1500, 230], t: .2, t1: 5.2, size: 44, cls: 'big' }, { html: '¡Sí hace sombra!', p: V(.6, -.3, .6), t: 5.5, t1: 8.0, size: 34 }, { html: 'Pequeña, pero sombra', p: V(.6, -.3, .6), t: 8.1, size: 34 }],
      cam: (t, u) => { const k = easeIO(sstep(5.0, 7, t)); return [V(lerp(-2, 1.8, k), lerp(3.6, 2.6, k), lerp(9, 5.4, k)), V(lerp(0, .4, k), lerp(2.2, .5, k), 0), 46]; },
      update(t) { pop(st, 2.3, t, 1); shadowMark.userData.draw(sstep(5.6, 6.4, t)); fire.material.opacity = .6 + .3 * Math.sin(t * 9); sun.rotation.z = t * .2; } });
  }

  // ---------- 4 · because the Earth is round: parallel rays, curved ground ----------
  { const g = new THREE.Group(); g.add(new THREE.HemisphereLight('#fff3d6', '#b08a58', 1.2)); const dl = new THREE.DirectionalLight('#fff0c8', 1.2); dl.position.set(0, 6, 8); g.add(dl);
    const R = 6, C0 = V(0, -6.4, 0); const earth = new THREE.Mesh(new THREE.CircleGeometry(R, 90), S('#d9b67a')); earth.position.copy(C0); g.add(earth); const crust = ink(arcPts(C0, R, 0, Math.PI, 90, .02), .045); g.add(crust); const nile = ink(arcPts(C0, R - .05, Math.PI / 2 - .32, Math.PI / 2 + .05, 20, .03), .06, NILE); g.add(nile);
    const ang = 16 * Math.PI / 180; const sPos = C0.clone().add(V(0, R, .05)), aPos = C0.clone().add(V(-Math.sin(ang) * R, Math.cos(ang) * R, .05)); const sS = stick(1.4), sA = stick(1.4); sS.position.copy(sPos); sA.position.copy(aPos); sA.rotation.z = ang; g.add(sS, sA);
    const rays = []; for (let i = 0; i < 6; i++) { const x = -4.6 + i * 1.5; const r = ink([V(x, 4.6, .05), V(x, 2.2, .05), V(x, -.2 + (Math.abs(x) < 3 ? 0 : -.6), .05)], .03, GOLD); g.add(r); rays.push(r); }
    const tilt = ink([aPos.clone().add(V(0, 0, .02)), aPos.clone().add(V(-Math.sin(ang) * 2.2, Math.cos(ang) * 2.2, .02))].map((p, i, a) => p), .03, RED); const tiltF = ink([aPos, aPos.clone().lerp(aPos.clone().add(V(-Math.sin(ang) * 2.4, Math.cos(ang) * 2.4, 0)), .5), aPos.clone().add(V(-Math.sin(ang) * 2.4, Math.cos(ang) * 2.4, .03))], .03, RED); g.add(tiltF);
    const sun = sunDisc(.7); sun.position.set(0, 5.8, -.2); g.add(sun);
    scenes.push({ group: g, bg: PAPYRUS, labels: [{ html: 'La Tierra es redonda', screen: [960, 220], t: 3.3, t1: 9.8, size: 46, cls: 'big' }, { html: 'Rayos paralelos', p: V(4.6, 2.6, 0), t: 5.3, size: 30 }, { html: 'Siena', p: sPos.clone().add(V(.7, 1.0, 0)), t: 1.0, size: 26 }, { html: 'Alejandría', p: aPos.clone().add(V(-.9, 1.1, 0)), t: 1.0, size: 26 }, { html: 'Palo inclinado respecto del sol', screen: [960, 220], t: 10.0, size: 40, cls: 'big' }],
      cam: (t, u) => { const k = easeIO(sstep(9.6, 11.6, t)); return [V(lerp(0, aPos.x * .7, k), lerp(.6, -.2, k), lerp(13, 7.5, k)), V(lerp(0, aPos.x * .8, k), lerp(-.2, -.3, k), 0), 42]; },
      update(t) { crust.userData.draw(sstep(.2, 1.5, t)); nile.userData.draw(sstep(1, 2, t)); rays.forEach((r, i) => r.userData.draw(sstep(5.3 + i * .12, 6.6 + i * .12, t))); earth.scale.setScalar(1); tiltF.userData.draw(sstep(10.4, 11.4, t)); crust.material.color.set(t > 7.7 && t < 9.8 ? RED : INK); } });
  }

  // ---------- 5 · the angle: a bit more than 7°, fits 50 times in 360° ----------
  { const g = new THREE.Group(); g.add(new THREE.HemisphereLight('#fff3d6', '#b08a58', 1.2)); const pap = new THREE.Mesh(new THREE.PlaneGeometry(20, 12), S('#ffffff', { map: papyrusTex(() => {}, 1024, 512) })); pap.position.z = -.1; g.add(pap);
    const C0 = V(-3.6, -.6, 0), R = 3.2; const circle = ink(arcPts(C0, R, Math.PI / 2, Math.PI / 2 + Math.PI * 2, 120, .02), .04); g.add(circle); const ang = 7.2 * Math.PI / 180;
    const sec = []; for (let i = 0; i < 50; i++) { const a = Math.PI / 2 + i * ang; const s = seg(C0.clone().setZ(.03), V(C0.x + Math.cos(a) * R, C0.y + Math.sin(a) * R, .03), .012, i === 1 ? RED : '#8a6a3a'); g.add(s); sec.push(s); }
    const wedge = new THREE.Mesh(new THREE.CircleGeometry(R, 6, Math.PI / 2, ang), MB(RED, { transparent: true, opacity: .45 })); wedge.position.copy(C0); wedge.position.z = .01; g.add(wedge); const arc = ink(arcPts(C0, R + .05, Math.PI / 2, Math.PI / 2 + ang, 10, .05), .07, RED); g.add(arc);
    const eqT = textTex(1024, 512, (x, W, H) => {}); const board = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), MB('#ffffff', { map: eqT, transparent: true })); board.position.set(3.6, .2, .05); g.add(board); const cvs = eqT.image;
    scenes.push({ group: g, bg: PAPYRUS, step: ['LA MATEMÁTICA', 'Un ángulo y una vuelta'],
      labels: [{ html: '7,2°', p: V(C0.x + .6, C0.y + R * .55, .1), t: 2.4, size: 40, cls: 'big' }, { html: 'Alejandría ↔ Siena = 1/50 de la vuelta', screen: [960, 905 - 60], t: 13.8, size: 34 }],
      cam: (t, u) => [V(0, 0, lerp(12, 11.4, u)), V(0, -.2, 0), 42],
      update(t) { circle.userData.draw(sstep(5.8, 7.6, t)); const sh = sstep(9.8, 12.4, t); sec.forEach((s, i) => s.userData.draw(i <= 1 ? sstep(.3 + i * .6, 1.4 + i * .6, t) : sh * 50 > i ? 1 : 0)); wedge.visible = t > 1.6; arc.userData.draw(sstep(13.8, 15, t));
        const x = cvs.getContext('2d'); x.clearRect(0, 0, 1024, 512); x.fillStyle = '#3b2a1a'; x.textAlign = 'center'; x.font = '700 92px "Cinzel"'; x.globalAlpha = sstep(6.4, 7.2, t); x.fillText('360°', 512, 150); x.globalAlpha = sstep(9.8, 10.6, t); x.fillText('360 ÷ 7,2 = 50', 512, 300); x.globalAlpha = sstep(13.8, 14.6, t); x.fillStyle = '#b8322a'; x.font = '700 70px "Cinzel"'; x.fillText('distancia = 1/50', 512, 440); x.globalAlpha = 1; eqT.needsUpdate = true; } });
  }

  // ---------- 6 · distance ≈ 800 km → 50 × 800 = 40,000 km ----------
  { const g = new THREE.Group(); lights(g); ground(g); const nile = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 40), S(NILE, { roughness: .3 })); nile.rotation.x = -Math.PI / 2; nile.rotation.z = .25; nile.position.set(1.5, .04, -6); g.add(nile);
    const steps = []; for (let i = 0; i < 30; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(.12, 10), MB(INK)); f.rotation.x = -Math.PI / 2; f.scale.set(1, 1.6, 1); f.position.set(-2 + (i % 2) * .35 + Math.sin(i * .3) * .3, .06, 3 - i * .7); g.add(f); steps.push(f); }
    const eq = new THREE.Mesh(new THREE.PlaneGeometry(8, 2.2), MB('#ffffff', { map: textTex(1024, 280, (x, W, H) => { x.fillStyle = 'rgba(236,217,168,.95)'; x.fillRect(0, 0, W, H); x.strokeStyle = '#3b2a1a'; x.lineWidth = 8; x.strokeRect(6, 6, W - 12, H - 12); x.fillStyle = '#3b2a1a'; x.font = '700 92px "Cinzel"'; x.textAlign = 'center'; x.fillText('50 × 800 km', W / 2, 120); x.fillStyle = '#b8322a'; x.fillText('= 40.000 km', W / 2, 230); }), transparent: true })); eq.position.set(0, 3.6, 0); g.add(eq);
    scenes.push({ group: g, bg: PAPYRUS, labels: [{ html: 'Unos 800 km', p: V(-2, .4, -8), t: 1.8, t1: 4.7, size: 36, cls: 'big' }],
      cam: (t, u) => [V(lerp(-4, -2, u), lerp(4, 5, u), lerp(7, 8, u)), V(0, lerp(1.2, 2.6, u), -3), 46],
      update(t) { steps.forEach((s, i) => s.visible = t > .3 + i * .1); pop(eq, 4.9, t, 1); } });
  }

  // ---------- 7 · the twist: satellites say ~40,000 km — he was very close (with a stick, a shadow, a question) ----------
  { const g = new THREE.Group(); g.add(new THREE.HemisphereLight('#ffffff', '#36507a', 1.0)); const dl = new THREE.DirectionalLight('#fff4e0', 2.2); dl.position.set(-6, 3, 6); g.add(dl);
    const et = textTex(1024, 512, (x, W, H) => { x.fillStyle = '#2f6fa6'; x.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { x.fillStyle = ['#7aa65a', '#c8a46a', '#5f8f55'][i % 3]; x.beginPath(); x.ellipse((i * 157) % W, 60 + (i * 89) % (H - 120), 20 + (i % 7) * 12, 10 + (i % 5) * 8, i, 0, 7); x.fill(); } x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, 26); x.fillRect(0, H - 26, W, 26); });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(2.4, 48, 32), new THREE.MeshStandardMaterial({ map: et, roughness: .8 })); g.add(earth); const orbit = ink(arcPts(V(0, 0, 0), 3.4, 0, Math.PI * 2, 120, 0), .015, '#ffffff'); orbit.rotation.x = 1.2; g.add(orbit); const sat = new THREE.Group(); const sb = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, .4), S('#d8d8d8', { metalness: .6 })); sat.add(sb); [-1, 1].forEach(s => { const p = new THREE.Mesh(new THREE.BoxGeometry(.7, .02, .3), S('#2a4a8a', { metalness: .5 })); p.position.x = s * .5; sat.add(p); }); g.add(sat);
    const belt = ink(arcPts(V(0, 0, 0), 2.45, 0, Math.PI * 2, 120, 0), .03, GOLD); belt.rotation.x = Math.PI / 2; g.add(belt);
    const trio = [stick(1.2), null, text3d('?', .8, .15, S(RED))]; const shadowP = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .12), MB(INK, { transparent: true, opacity: .7 })); trio[1] = shadowP; trio[0].position.set(-2.6, -2.2, 2); shadowP.position.set(.0, -2.2, 2); trio[2].position.set(2.6, -1.7, 2); trio.forEach(o => g.add(o));
    scenes.push({ group: g, bg: () => 'radial-gradient(ellipse at 50% 45%, #1f3a6a 0%, #0c1830 75%, #060c1a 100%)', step: ['EL GIRO', 'Hoy, con satélites'],
      labels: [{ html: 'Unos 40.000 km', screen: [960, 220], t: 5.2, t1: 9.4, size: 50, cls: 'big' }, { html: 'Muy cerca', p: V(0, 2.9, 0), t: 7.1, t1: 9.4, size: 34 }, { html: 'No sabemos cuánto medía su unidad', screen: [960, 220], t: 9.6, t1: 16.0, size: 36 }, { html: 'Un palo', p: V(-2.6, -2.7, 2), t: 17.3, size: 28 }, { html: 'Una sombra', p: V(0, -2.7, 2), t: 18.3, size: 28 }, { html: 'Una buena pregunta', p: V(2.6, -2.7, 2), t: 19.3, size: 28 }],
      cam: (t, u) => { const k = easeIO(sstep(15.6, 17.0, t)); return [V(0, lerp(.6, -.8, k), lerp(9, 9.6, k)), V(0, lerp(0, -.9, k), 0), 42]; },
      update(t) { earth.rotation.y = t * .2; const a = t * .8; sat.position.set(Math.cos(a) * 3.4, Math.sin(a) * 3.4 * Math.cos(1.2), Math.sin(a) * 3.4 * Math.sin(1.2)); belt.userData.draw(sstep(3.2, 5.2, t)); pop(trio[0], 16.3, t); shadowP.visible = t > 17.3; shadowP.scale.x = Math.max(.01, sstep(17.3, 17.9, t)); pop(trio[2], 18.8, t); } });
  }

  // ---------- 8 · question: what else could you measure from your city? ----------
  { const g = new THREE.Group(); lights(g, V(-8, 6, 4)); ground(g); const tree = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.15, .22, 2.2, 10), S('#6b4426')); tr.position.y = 1.1; tree.add(tr); const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), S('#5f8f55', { flatShading: true })); cr.position.y = 2.8; tree.add(cr); tree.traverse(o => { if (o.isMesh) o.castShadow = true; }); tree.position.set(-1.5, 0, 0); g.add(tree); const tw = new THREE.Group(); const b = house(1.2, 4.2, 1.2, '#e8c98f'); tw.add(b); tw.position.set(2.2, 0, -1.5); g.add(tw); const q = text3d('?', 1.4, .25, S(RED)); q.position.set(.4, 3.6, .5); g.add(q);
    scenes.push({ group: g, bg: PAPYRUS, cam: (t, u) => [V(lerp(-2, 2, u), 3, 9), V(0, 1.6, 0), 44], update(t) { const k = popS(1.9, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t * 1.4) * .4; } });
  }

  // ---------- 9 · closing: obelisk and its long shadow at dusk ----------
  { const g = new THREE.Group(); lights(g, V(-10, 2.4, 2)); ground(g); const ob = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.35, .6, 5, 4), S(STONE)); sh.rotation.y = Math.PI / 4; sh.position.y = 2.5; ob.add(sh); const tip = new THREE.Mesh(new THREE.ConeGeometry(.42, .7, 4), S(GOLD, { metalness: .5, roughness: .3 })); tip.rotation.y = Math.PI / 4; tip.position.y = 5.35; ob.add(tip); ob.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.add(ob); const sun = sunDisc(1.3); sun.position.set(-14, 3.2, -10); g.add(sun);
    scenes.push({ group: g, bg: DUSK, cam: (t, u) => [V(lerp(3, 5, u), 2.6, 9), V(1.5, 2.2, 0), 44], update(t) {} });
  }

  return {
    theme: 'b14', fonts: ['700 60px "Cinzel"', '400 60px "Cinzel"'],
    css: `${fontFace('Cinzel', 'cinzel/files/cinzel-latin-700-normal.woff2', 700)}${fontFace('Cinzel', 'cinzel/files/cinzel-latin-400-normal.woff2', 400)}
      body.b14{--tfont:'Cinzel';--chip:${LAPIS};--chipt:#f3e2b6;--stepbg:${LAPIS};--stept:${INK};--tcol:${INK};--bar:${OCHRE};--lblbg:#f3e2b6;--accent:${RED}}
      body.b14 #titlecard .t{font-family:'Cinzel';font-weight:700;font-size:104px;line-height:1.05;color:#f6e7c1;text-shadow:0 4px 0 ${INK},0 0 30px rgba(59,42,26,.5)}
      body.b14 #titlecard .chip{background:${GOLD};color:${INK};font-family:'Cinzel';font-weight:700;letter-spacing:3px;border-radius:2px}
      body.b14 #titlecard .bar{background:linear-gradient(90deg,${LAPIS},${GOLD});height:6px;width:calc(440px * var(--k))}
      body.b14 .lbl.box{font-family:'Cinzel';font-weight:700;font-size:1.0em;background:#f3e2b6;color:${INK};border:3px solid ${INK};border-radius:2px;box-shadow:0 4px 0 rgba(59,42,26,.35)}
      body.b14 .lbl.big{font-family:'Cinzel';font-weight:700;font-size:1.15em;background:${LAPIS};color:#f6e7c1;border:3px solid ${GOLD};border-radius:2px;padding:4px 30px 8px}
      body.b14 #stept{font-family:'Cinzel';font-weight:700} body.b14 #stepn{font-family:'Cinzel';font-weight:700;color:#f3e2b6}
      body.b14 #tagline span{font-family:'Cinzel';font-weight:700;font-size:78px;color:#fff3d6;text-shadow:0 4px 0 ${INK},0 0 30px rgba(0,0,0,.4)}`,
    title: { chip: 'MATEMÁTICA', text: 'Cómo Eratóstenes<br>midió la Tierra', layout: 'left', hold: 5.4 },
    tagline: 'Para medir el mundo, a veces<br>basta con mirar una sombra.', scenes };
}
