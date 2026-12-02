// M04 · El efecto placebo — "soft clay" style: warm cream studio, matte pastel clay objects (lavender, peach, mint)
import common from './m_common.js';
export default async function (A) {
  const { THREE, scene, envTex, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, M, MB, rbox, text3d, sprite } = A;
  const { GT, pop, textTex, cross, check, humanoid, BG } = common(A);
  scene.environment = envTex;
  const LAV = '#9b8cff', PEA = '#ffab8a', MIN = '#7fd6b8', CRE = '#fff4e6', INK = '#3a2f5c', RED = '#ff5d6c', YEL = '#ffd166';
  const CLAY = (c, o = {}) => M(c, { roughness: .82, metalness: 0, ...o });
  const WARM = (a = '#fff7ee', b = '#f3dccb') => `radial-gradient(ellipse at 50% 35%, ${a} 0%, ${b} 95%)`;
  const lights = (g, amb = .7) => { g.add(new THREE.AmbientLight('#fff1e0', amb)); const k = new THREE.DirectionalLight('#ffffff', 1.7); k.position.set(-4, 8, 7); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.camera.left = -12; k.shadow.camera.right = 12; k.shadow.camera.top = 12; k.shadow.camera.bottom = -12; g.add(k); const r = new THREE.DirectionalLight('#c9bfff', .7); r.position.set(6, 3, -4); g.add(r); };
  const ground = (g, c = '#f3dccb') => { const f = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), CLAY(c)); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; g.add(f); return f; };
  const sh = o => { o.traverse(m => { if (m.isMesh) m.castShadow = true; }); return o; };
  function pill(c1 = '#ffffff', c2 = LAV, s = 1) { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.CapsuleGeometry(.3 * s, .35 * s, 8, 18, 1), CLAY(c1, { roughness: .5 })); a.position.y = .18 * s; const b = new THREE.Mesh(new THREE.CapsuleGeometry(.302 * s, .35 * s, 8, 18), CLAY(c2, { roughness: .5 })); b.position.y = -.18 * s; g.add(a, b); g.rotation.z = Math.PI / 2; return sh(g); }
  function syringe(s = 1, liq = '#bfe9ff') { const g = new THREE.Group(); const barrel = new THREE.Mesh(new THREE.CylinderGeometry(.22 * s, .22 * s, 1.6 * s, 20), M('#ffffff', { transparent: true, opacity: .55, roughness: .1 })); g.add(barrel); const l = new THREE.Mesh(new THREE.CylinderGeometry(.19 * s, .19 * s, 1.0 * s, 20), CLAY(liq, { roughness: .3 })); l.position.y = -.25 * s; g.add(l); const pl = new THREE.Mesh(new THREE.CylinderGeometry(.06 * s, .06 * s, 1 * s, 10), CLAY('#e8e8f0')); pl.position.y = 1.2 * s; g.add(pl); const cap = new THREE.Mesh(new THREE.CylinderGeometry(.3 * s, .3 * s, .08 * s, 20), CLAY('#e8e8f0')); cap.position.y = 1.7 * s; g.add(cap); const n = new THREE.Mesh(new THREE.CylinderGeometry(.015 * s, .015 * s, .7 * s, 8), M('#c8ccd4', { metalness: 1, roughness: .2 })); n.position.y = -1.15 * s; g.add(n); return sh(g); }
  function bar(c) { const g = new THREE.Group(); const b = rbox(.9, 1, .9, .2, CLAY(c)); b.geometry.translate(0, .5, 0); g.add(b); g.userData.set = h => { b.scale.y = Math.max(.001, h); }; return sh(g); }
  function brain(s = 1, c = '#ffb8cf') { const g = new THREE.Group(); const m = CLAY(c, { roughness: .6 }); [-1, 1].forEach(k => { const h = new THREE.Mesh(new THREE.SphereGeometry(1.2 * s, 48, 32), m); h.scale.set(.9, .85, 1.25); h.position.x = k * .58 * s; const p = h.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1 + Math.sin(v.x * 7 / s + v.z * 5 / s) * Math.cos(v.y * 8 / s - v.z * 3 / s) * .05); p.setXYZ(i, v.x, v.y, v.z); } h.geometry.computeVertexNormals(); g.add(h); }); return sh(g); }
  function tag(txt, bg, fg = '#ffffff') { const t = textTex(320, 160, (c, W, H) => { c.fillStyle = bg; c.beginPath(); c.roundRect(4, 4, W - 8, H - 8, 30); c.fill(); c.fillStyle = fg; c.font = '900 72px Fira Sans'; c.textAlign = 'center'; c.fillText(txt, W / 2, 106); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .8), MB('#ffffff', { map: t, transparent: true })); return m; }
  const scenes = [];

  // ---------- 0 · Houston: 180 knee patients, a third get nothing ----------
  { const g = new THREE.Group(); lights(g); ground(g, '#dfe7f2');
    const table = new THREE.Group(); const top = rbox(4.2, .3, 1.6, .12, CLAY('#9fc9e8')); top.position.y = 1.4; table.add(top); const col = new THREE.Mesh(new THREE.CylinderGeometry(.25, .4, 1.3, 20), CLAY('#d8dde6')); col.position.y = .65; table.add(col); g.add(sh(table));
    const pt = humanoid({ col: '#f1c9a5', shirt: '#cfe4f7', h: 1.0 }); pt.rotation.z = -Math.PI / 2; pt.position.set(-1.9, 1.75, 0); pt.userData.pose(1); g.add(sh(pt));
    const lamp = new THREE.Group(); const arm = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.6, 10), CLAY('#d8dde6')); arm.position.y = 1.3; lamp.add(arm); const hd = new THREE.Mesh(new THREE.CylinderGeometry(1.0, .7, .35, 32), CLAY('#f4f6fa')); lamp.add(hd); const lg = new THREE.Mesh(new THREE.CircleGeometry(.65, 32), MB('#fffbe6')); lg.rotation.x = Math.PI / 2; lg.position.y = -.18; lamp.add(lg); lamp.position.set(0, 4.4, 0); g.add(lamp); const glow = sprite(GT, '#fff6d8', 2.0, .3); glow.position.set(0, 4.0, 0); g.add(glow);
    const groups = new THREE.Group(); groups.position.set(16, 0, 0); g.add(groups); const gc = [PEA, MIN, LAV]; const people = [];
    gc.forEach((c, k) => { for (let i = 0; i < 12; i++) { const p = new THREE.Group(); const body = new THREE.Mesh(new THREE.CapsuleGeometry(.18, .35, 6, 12), CLAY(c)); body.position.y = .38; p.add(body); const hh = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 12), CLAY('#f1c9a5')); hh.position.y = .82; p.add(hh); p.position.set((k - 1) * 4.2 + (i % 4 - 1.5) * .6, 0, Math.floor(i / 4) * .7 - .7); p.userData.k = k; groups.add(sh(p)); people.push(p); } });
    const leg = new THREE.Group(); const lm = new THREE.Mesh(new THREE.CapsuleGeometry(.55, 3.4, 10, 24), CLAY('#f1c9a5')); lm.rotation.z = Math.PI / 2; leg.add(lm); [[-.25, .2], [.35, .1]].forEach(([x, r]) => { const b = rbox(.55, .22, .06, .06, CLAY('#ffe0b8')); b.position.set(x, .2, .54); b.rotation.z = r; leg.add(b); }); leg.position.set(20.2, 2.4, 1.2); g.add(sh(leg));
    scenes.push({ group: g, bg: () => WARM('#f7fbff', '#dfe7f2'),
      labels: [{ html: 'Houston, EE. UU.', screen: [1600, 240], t: .4, t1: 6.0, size: 40 }, { html: '180 pacientes', p: V(0, 5.6, 0), t: 2.0, t1: 6.0, size: 40 }, { html: 'Limpieza', p: V(11.8, 1.8, -.7), t: 6.4, size: 32 }, { html: 'Lavado', p: V(16, 1.8, -.7), t: 8.6, size: 32 }, { html: '<span style="color:#7a6ae0">Nada</span>', p: V(20.2, 1.8, -.7), t: 10.9, size: 36 }, { html: 'Solo cortes en la piel', p: V(20.2, 3.6, 1.2), t: 13.3, size: 32 }],
      cam: (t, u) => { const a = easeIO(clamp((t - 6.0) / 1.4, 0, 1)), b = easeIO(clamp((t - 12.6) / 1.2, 0, 1)); return [V(lerp(lerp(1.8, 16, a), 20.2, b), lerp(lerp(4.0, 5.0, a), 3.6, b), lerp(lerp(6.8, 11, a), 7, b)), V(lerp(lerp(-.6, 16, a), 20.2, b), lerp(lerp(1.9, .6, a), 1.8, b), 0), 40]; },
      update(t) { people.forEach((p, i) => { const t0 = [6.4, 8.6, 10.7][p.userData.k] + (i % 12) * .05; pop(p, t0, t); }); pop(leg, 12.9, t); } });
  }

  // ---------- 1 · same results → placebo ----------
  { const g = new THREE.Group(); lights(g); ground(g);
    const bars = [PEA, MIN, LAV].map((c, i) => { const b = bar(c); b.position.set((i - 1) * 2.2, 0, 0); g.add(b); return b; });
    const doc = new THREE.Group(); const pg = textTex(400, 520, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = INK; c.font = '900 44px Fira Sans'; c.fillText('Estudio', 30, 70); c.fillStyle = LAV; c.font = '900 120px Fira Sans'; c.fillText('2002', 30, 210); c.fillStyle = '#c9c2e6'; for (let i = 0; i < 7; i++) c.fillRect(30, 260 + i * 34, 330 - (i % 3) * 60, 14); }); const dp = new THREE.Mesh(new THREE.PlaneGeometry(2, 2.6), new THREE.MeshStandardMaterial({ map: pg, roughness: .8 })); doc.add(dp); doc.position.set(5.2, 2.2, 0); doc.rotation.y = -.3; g.add(doc);
    const q = text3d('?', 1.8, .45, CLAY(LAV, { roughness: .4 })); q.position.set(-6.4, .8, 0); g.add(sh(q));
    const bigPill = pill('#ffffff', LAV, 2.2); bigPill.position.set(0, 2.4, 2); g.add(bigPill);
    scenes.push({ group: g, bg: () => WARM(),
      labels: [{ html: 'Dos años después', screen: [960, 220], t: .3, t1: 9.4, size: 42 }, { html: 'Menos dolor · mejor movimiento', p: V(0, 4.0, 0), t: 2.0, t1: 9.4, size: 32 }, { html: '<span style="font-size:1.4em">Efecto placebo</span>', screen: [960, 220], t: 16.5, size: 50 }],
      cam: (t, u) => [V(lerp(-.8, .8, u), 3.6, lerp(12.5, 11.5, u)), V(0, 1.8, 0), 40],
      update(t) { const out = sstep(13.4, 14.2, t); bars.forEach((b, i) => { b.userData.set(Math.max(.001, sstep(.6 + i * .2, 5.5, t) * 2.6 * (1 - out))); b.visible = out < 1; }); pop(doc, 9.6, t, 1 - out); const kq = popS(13.8, t) * (1 - sstep(16.2, 16.6, t)); q.visible = kq > .001; q.scale.setScalar(Math.max(.001, kq)); q.rotation.y = Math.sin(t) * .4; pop(bigPill, 16.3, t); bigPill.rotation.y = t * .6; } });
  }

  // ---------- 2 · what a placebo is; the body really changes ----------
  { const g = new THREE.Group(); lights(g); ground(g);
    const p1 = pill('#ffffff', '#ffffff', 1.6); p1.position.set(-4, 1.2, 0); g.add(p1); const sug = []; for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .12), CLAY('#ffffff')); s.position.set(-4 + (rnd() - .5) * 2, .1, (rnd() - .5) * 1.5); s.rotation.set(rnd(), rnd(), rnd()); g.add(s); sug.push(s); }
    const sy = syringe(1); sy.position.set(0, 1.8, 0); sy.rotation.z = .5; g.add(sy);
    const band = new THREE.Group(); const bb = rbox(2.2, .7, .12, .3, CLAY('#ffd9b0')); band.add(bb); const pad = rbox(.8, .5, .14, .1, CLAY('#fff4e6')); band.add(pad); band.position.set(4, 1.4, 0); band.rotation.z = -.3; g.add(sh(band));
    const thought = new THREE.Group(); const cl = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), CLAY('#ffffff')); cl.scale.set(1.8, 1.1, .5); thought.add(cl); const x = cross(RED, .9); x.position.z = .6; thought.add(x); thought.position.set(0, 4.6, 0); g.add(thought);
    const gauge = new THREE.Group(); const face = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, .2, 48), CLAY('#ffffff')); face.rotation.x = Math.PI / 2; gauge.add(face); const arc = new THREE.Mesh(new THREE.TorusGeometry(1.05, .1, 8, 40, Math.PI), MB(MIN)); arc.position.z = .12; gauge.add(arc); const nd = new THREE.Mesh(new THREE.BoxGeometry(.08, 1, .06), MB(INK)); nd.geometry.translate(0, .5, 0); nd.position.z = .16; gauge.add(nd); gauge.position.set(0, 2.2, 1.5); g.add(sh(gauge));
    scenes.push({ group: g, bg: () => WARM(), step: ['¿QUÉ ES?', 'Un placebo'],
      labels: [{ html: 'Pastilla de azúcar', p: V(-4, -.2, 0), t: 3.1, t1: 7.8, size: 30 }, { html: 'Agua con sal', p: V(0, -.2, 0), t: 4.6, t1: 7.8, size: 30 }, { html: 'Cirugía simulada', p: V(4, -.2, 0), t: 6.0, t1: 7.8, size: 30 }, { html: '¿Solo imaginación?', p: V(0, 6.2, 0), t: 8.3, t1: 12.0, size: 36 }, { html: 'El cuerpo cambia de verdad', p: V(0, 4.3, 1.5), t: 14.7, size: 38 }],
      cam: (t, u) => [V(lerp(-.6, .6, u), 3.4, lerp(12.5, 11.5, u)), V(0, 2.2, 0), 40],
      update(t) { const out = sstep(7.8, 8.4, t); pop(p1, 2.9, t, 1 - out); sug.forEach(s => s.visible = t > 3.2 && out < 1); pop(sy, 4.4, t, 1 - out); pop(band, 5.8, t, 1 - out); p1.rotation.y = t; pop(thought, 8.1, t, 1 - sstep(12.0, 12.5, t)); pop(gauge, 12.3, t); nd.rotation.z = lerp(1.3, -1.0, sstep(13.0, 15.5, t)) + Math.sin(t * 9) * .03; } });
  }

  // ---------- 3 · endorphins, the blocker ----------
  { const g = new THREE.Group(); lights(g, .75); const br = brain(1.1); br.position.set(0, 4.4, 0); g.add(br);
    const body = new THREE.Group(); const tor = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 1.8, 10, 24), CLAY('#ffe0c8', { transparent: true, opacity: .85 })); tor.position.y = 1.0; body.add(tor); const sp = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 3.2, 12), CLAY('#ffc0a8')); sp.position.y = 2.1; body.add(sp); body.position.set(0, -.4, -.4); g.add(body);
    const pain = sprite(GT, RED, 2.4, 0); pain.position.set(.6, .6, .5); g.add(pain);
    const N = 40, P = []; for (let i = 0; i < N; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.11, 12, 10), MB(PEA)); s.userData.o = i / N; g.add(s); P.push(s); }
    const blk = syringe(.9, '#9b8cff'); blk.position.set(3.4, 2.6, .6); blk.rotation.z = .9; g.add(blk); const shield = new THREE.Mesh(new THREE.TorusGeometry(.7, .12, 10, 32), MB(LAV)); shield.position.set(0, 2.6, .2); g.add(shield);
    scenes.push({ group: g, bg: () => WARM('#fff8f0', '#f2dcd0'), step: ['EN EL CEREBRO', 'Calmantes propios'],
      labels: [{ html: 'Endorfinas', p: V(-2.6, 3.0, 0), t: 4.6, t1: 12.0, size: 38 }, { html: 'Bloqueador', p: V(3.6, 4.2, .6), t: 7.4, t1: 15.0, size: 32 }, { html: '<span style="color:#e04a5a">Dejó de funcionar</span>', p: V(2.4, .4, .5), t: 13.1, t1: 15.2, size: 34 }, { html: 'La mente lo fabrica', screen: [960, 220], t: 15.6, size: 46 }],
      cam: (t, u) => [V(lerp(-1, 1, u), 3.0, lerp(11.5, 10.5, u)), V(0, 2.4, 0), 40],
      update(t) { br.rotation.y = Math.sin(t * .5) * .3; const flow = sstep(1.5, 2.5, t) * (1 - sstep(10.4, 11.2, t)) + sstep(15.4, 16.2, t); const blocked = t > 10.4 && t < 15.4;
        P.forEach((s, i) => { const a = (t * .35 + s.userData.o) % 1; s.position.set(Math.sin(a * 9 + i) * .3, 3.4 - a * 3.4, .3 + Math.cos(a * 7 + i) * .2); if (blocked) s.position.y = Math.max(s.position.y, 2.8); s.material.color.set(blocked ? '#c9c2e6' : PEA); s.visible = flow > .05 || blocked; s.scale.setScalar(.8 + .4 * Math.sin(t * 4 + i)); });
        pain.material.opacity = (1 - flow) * .6 * (t > 1 ? 1 : 0) + (blocked ? .35 + .25 * Math.sin(t * 6) : 0); br.children.forEach(h => h.material.emissive && h.material.emissive.set(flow > .5 ? '#ff9ab8' : '#000000')); br.children.forEach(h => { if (h.material.emissiveIntensity !== undefined) h.material.emissiveIntensity = .25 * flow; });
        pop(blk, 7.2, t, 1 - sstep(10.6, 11.2, t)); blk.position.x = lerp(3.4, 1.0, sstep(9.0, 10.4, t)); pop(shield, 10.4, t, 1 - sstep(15.2, 15.6, t)); shield.rotation.z = t; } });
  }

  // ---------- 4 · details matter: 2 > 1, injection > pill, expensive > cheap ----------
  { const g = new THREE.Group(); lights(g); ground(g);
    const sets = [[pill('#ffffff', PEA, 1)], [pill('#ffffff', PEA, 1), pill('#ffffff', PEA, 1)]]; sets[0][0].position.set(-5.2, 3.2, 0); sets[1][0].position.set(-3.4, 3.2, 0); sets[1][1].position.set(-2.6, 3.0, .3); sets.flat().forEach(p => g.add(p));
    const bA = bar(PEA), bB = bar(PEA); bA.position.set(-5.2, 0, 0); bB.position.set(-3.0, 0, 0); g.add(bA, bB);
    const sy = syringe(.7); sy.position.set(1.0, 3.6, 0); sy.rotation.z = .4; g.add(sy); const p3 = pill('#ffffff', MIN, 1); p3.position.set(-1.0, 3.2, 0); g.add(p3); const bC = bar(MIN), bD = bar(MIN); bC.position.set(-1.0, 0, 0); bD.position.set(1.0, 0, 0); g.add(bC, bD);
    const pE = pill('#ffffff', LAV, 1), pF = pill('#ffffff', LAV, 1); pE.position.set(3.4, 3.2, 0); pF.position.set(5.4, 3.2, 0); g.add(pE, pF); const tE = tag('$$$', '#7a6ae0'), tF = tag('-90 %', '#ff8a5c'); tE.position.set(3.4, 4.3, .2); tF.position.set(5.4, 4.3, .2); g.add(tE, tF); const bE = bar(LAV), bF = bar(LAV); bE.position.set(3.4, 0, 0); bF.position.set(5.4, 0, 0); g.add(bE, bF);
    scenes.push({ group: g, bg: () => WARM(), step: ['LOS DETALLES', 'Importan mucho'],
      labels: [{ html: '1 vs 2', p: V(-4.1, -.6, 1), t: 1.9, size: 32 }, { html: 'Pastilla vs inyección', p: V(0, -.6, 1), t: 5.0, size: 32 }, { html: 'Cara vs rebajada', p: V(4.4, -.6, 1), t: 9.0, size: 32 }],
      cam: (t, u) => [V(lerp(-1, 1, u), 4.0, lerp(14, 13, u)), V(0, 2.0, 0), 40],
      update(t) { [sets[0][0]].forEach(p => pop(p, 1.8, t)); sets[1].forEach((p, i) => pop(p, 2.2 + i * .15, t)); bA.userData.set(sstep(2.6, 4, t) * 1.4); bB.userData.set(sstep(2.6, 4, t) * 2.1); pop(p3, 5.0, t); pop(sy, 5.4, t); bC.userData.set(sstep(5.8, 7.2, t) * 1.5); bD.userData.set(sstep(5.8, 7.2, t) * 2.3);
        pop(pE, 8.8, t); pop(pF, 9.0, t); pop(tE, 11.4, t); pop(tF, 13.6, t); bE.userData.set(sstep(11.8, 13.2, t) * 2.5); bF.userData.set(sstep(13.8, 15.0, t) * 1.5); [pE, pF, p3].forEach(p => p.rotation.y = t); } });
  }

  // ---------- 5 · open-label placebo ----------
  { const g = new THREE.Group(); lights(g); ground(g);
    const bottle = new THREE.Group(); const bb = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.6, 40), M('#ffffff', { transparent: true, opacity: .5, roughness: .1 })); bottle.add(bb); const lid = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, .5, 40), CLAY(LAV)); lid.position.y = 1.55; bottle.add(lid);
    const lt = textTex(512, 220, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = INK; c.font = '900 64px Fira Sans'; c.textAlign = 'center'; c.fillText('PLACEBO', W / 2, 90); c.font = '700 36px Fira Sans'; c.fillStyle = '#7a6ae0'; c.fillText('Pastillas de azúcar', W / 2, 160); });
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 1.2, 40, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ map: lt, roughness: .7 })); lab.rotation.y = Math.PI; bottle.add(lab); const ps = []; for (let i = 0; i < 14; i++) { const p = pill('#ffffff', '#ffffff', .55); p.position.set((rnd() - .5) * 1.2, -1 + rnd() * 1.4, (rnd() - .5) * 1.2); bottle.add(p); ps.push(p); } bottle.position.set(-2.4, 1.4, 0); g.add(bottle);
    const bG = bar(MIN), bN = bar('#d6cfe8'); bG.position.set(2.2, 0, 0); bN.position.set(4.2, 0, 0); g.add(bG, bN);
    scenes.push({ group: g, bg: () => WARM(), step: ['EL GIRO', 'Sabiendo que es falso'],
      labels: [{ html: 'Harvard · 2010', screen: [1600, 240], t: 4.6, size: 40 }, { html: 'Con placebo', p: V(2.2, -.6, .6), t: 11.9, size: 30 }, { html: 'Sin nada', p: V(4.2, -.6, .6), t: 12.1, size: 30 }],
      cam: (t, u) => [V(lerp(-.6, .6, u), 3.0, lerp(10.5, 9.5, u)), V(.6, 1.6, 0), 40],
      update(t) { pop(bottle, 1.4, t); bottle.rotation.y = Math.PI * 0 + Math.sin(t * .6) * .4 + Math.PI; bG.userData.set(sstep(12.0, 13.6, t) * 2.6); bN.userData.set(sstep(12.0, 13.6, t) * 1.3); } });
  }

  // ---------- 6 · nocebo: the dark side ----------
  { const g = new THREE.Group(); lights(g, .45); ground(g, '#cfc6dc');
    const head = new THREE.Group(); const hm = new THREE.Mesh(new THREE.SphereGeometry(1.4, 32, 24), CLAY('#e9c3a8')); head.add(hm); [-1, 1].forEach(k => { const e = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 12), CLAY(INK)); e.position.set(k * .5, .25, 1.28); head.add(e); }); const mouth = new THREE.Mesh(new THREE.TorusGeometry(.35, .07, 8, 24, Math.PI), CLAY(INK)); mouth.position.set(0, -.5, 1.3); mouth.rotation.x = -.35; head.add(mouth); head.position.set(-1.6, 2.4, 0); g.add(sh(head));
    const stars = []; for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.22), MB(YEL)); g.add(s); stars.push(s); }
    const cloud = new THREE.Group(); [[-.6, 0, .9], [.3, .2, 1.1], [1.1, -.1, .8]].forEach(([x, y, r]) => { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), CLAY('#7a7390')); c.position.set(x, y, 0); cloud.add(c); }); cloud.position.set(-1.6, 5.2, -.4); g.add(cloud);
    const leaf = new THREE.Group(); const lt = textTex(400, 560, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = INK; c.font = '900 34px Fira Sans'; c.fillText('Efectos secundarios', 24, 56); c.font = '600 28px Fira Sans'; ['• mareos', '• dolor de cabeza', '• náuseas', '• cansancio', '• ...'].forEach((s, i) => c.fillText(s, 30, 120 + i * 60)); c.fillStyle = '#c9c2e6'; for (let i = 0; i < 4; i++) c.fillRect(30, 430 + i * 28, 320, 10); });
    const lp = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.1), MB('#ffffff', { map: lt })); leaf.add(lp); leaf.position.set(3.0, 2.4, .4); leaf.rotation.y = -.25; g.add(leaf);
    scenes.push({ group: g, bg: (t) => `radial-gradient(ellipse at 50% 35%, #e6def2 0%, #a99cc4 95%)`, step: ['EL LADO OSCURO', 'Efecto nocebo'],
      labels: [{ html: 'Nocebo', screen: [960, 220], t: 2.1, t1: 7.4, size: 50 }],
      cam: (t, u) => [V(lerp(-.6, .6, u), 3.0, lerp(10.5, 9.5, u)), V(.4, 2.6, 0), 40],
      update(t) { pop(head, .4, t); pop(cloud, 3.7, t); cloud.position.x = -1.6 + Math.sin(t) * .2; pop(leaf, 7.8, t); const dz = sstep(9.4, 10.4, t); stars.forEach((s, i) => { const a = t * 3 + i / 5 * 6.28; s.visible = dz > 0; s.position.set(-1.6 + Math.cos(a) * 1.9, 4.1 + Math.sin(a * 2) * .15, Math.sin(a) * 1.0); s.rotation.y = t * 4; s.scale.setScalar(dz); }); head.rotation.z = Math.sin(t * 3) * .08 * dz; } });
  }

  // ---------- 7 · limits: what it can and can't do; mind-body ----------
  { const g = new THREE.Group(); lights(g); ground(g);
    const can = ['Dolor', 'Mareo', 'Cansancio', 'Náuseas'], cant = ['Infección', 'Tumor', 'Hueso roto'];
    const ok = can.map((n, i) => { const c = check('#2fbf8f', .5); c.position.set(-4.6, 4.2 - i * 1.1, 0); g.add(c); return c; }); const no = cant.map((n, i) => { const c = cross(RED, .45); c.position.set(2.0, 4.2 - i * 1.1, 0); g.add(c); return c; });
    const br = brain(.7); br.position.set(-2.2, 2.4, -.5); g.add(br); const heart = new THREE.Group(); { const s = new THREE.Shape(); s.moveTo(0, -.9); s.bezierCurveTo(-1.4, .1, -.9, 1.1, 0, .5); s.bezierCurveTo(.9, 1.1, 1.4, .1, 0, -.9); const hmesh = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .4, bevelEnabled: true, bevelSize: .1, bevelThickness: .1 }), CLAY('#ff8fa3', { roughness: .5 })); hmesh.position.z = -.2; heart.add(hmesh); } heart.position.set(2.2, 2.2, -.5); g.add(sh(heart));
    const thread = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-1.4, 2.4, -.5), V(0, 3.4, -.3), V(1.4, 2.2, -.5)]), 60, .06, 8), MB(PEA)); g.add(thread); const pulses = []; for (let i = 0; i < 6; i++) { const s = sprite(GT, '#ffb08a', .6, 1); g.add(s); pulses.push(s); } const tc = new THREE.CatmullRomCurve3([V(-1.4, 2.4, -.5), V(0, 3.4, -.3), V(1.4, 2.2, -.5)]);
    const doc = new THREE.Group(); const cr1 = rbox(1.6, .5, .3, .12, CLAY(RED)), cr2 = rbox(.5, 1.6, .3, .12, CLAY(RED)); doc.add(cr1, cr2); const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, .2, 48), CLAY('#ffffff')); disc.rotation.x = Math.PI / 2; disc.position.z = -.2; doc.add(disc); doc.position.set(0, 2.4, .5); g.add(sh(doc));
    scenes.push({ group: g, bg: () => WARM(), step: ['OJO', 'Tiene límites'],
      labels: [...can.map((n, i) => ({ html: n, p: V(-3.4, 4.2 - i * 1.1, 0), t: 2.2 + i * .25, t1: 10.4, size: 30 })), ...cant.map((n, i) => ({ html: n, p: V(3.3, 4.2 - i * 1.1, 0), t: 7.4 + i * .3, t1: 10.4, size: 30 })), { html: 'Mente y cuerpo, conectados', screen: [960, 220], t: 10.8, t1: 14.9, size: 42 }, { html: 'Nunca reemplaza un tratamiento médico', screen: [960, 880], t: 22.0, size: 36 }],
      cam: (t, u) => [V(lerp(-.6, .6, u), 3.0, lerp(11.5, 10.5, u)), V(0, 2.6, 0), 40],
      update(t) { const out1 = sstep(10.4, 10.9, t), back = sstep(15.2, 15.7, t) * (1 - sstep(21.6, 22.0, t)); ok.forEach((c, i) => pop(c, 2.0 + i * .25, t, .5 * Math.max(1 - out1, back))); no.forEach((c, i) => pop(c, 7.2 + i * .3, t, .45 * Math.max(1 - out1, back))); ok.concat(no).forEach(c => { if (t > 15.2 && t < 15.3) {} });
        const mb = sstep(10.6, 11.4, t) * (1 - sstep(14.9, 15.3, t)); [br, heart].forEach(o => { o.visible = mb > .01; o.scale.setScalar(Math.max(.001, mb)); }); thread.visible = mb > .5; pulses.forEach((s, i) => { s.visible = mb > .5; s.position.copy(tc.getPointAt(((t * .5 + i / 6) % 1))); }); br.rotation.y = Math.sin(t) * .3; heart.scale.multiplyScalar(1 + .06 * Math.max(0, Math.sin(t * 7)));
        pop(doc, 21.8, t); doc.rotation.y = Math.sin(t) * .3; } });
  }

  // ---------- 8 · question ----------
  { const g = new THREE.Group(); lights(g); ground(g);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(.7, 32, 24), CLAY('#ffffff')); ball.position.set(-3.6, 1.8, 0); g.add(sh(ball)); const pent = []; for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(.2, 5), MB(INK)); const a = i / 6 * 6.28; d.position.set(Math.cos(a) * .5, Math.sin(a) * .5, .55); d.lookAt(Math.cos(a) * 3, Math.sin(a) * 3, 3); ball.add(d); pent.push(d); }
    const paper = new THREE.Group(); const pt = textTex(300, 400, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = INK; c.font = '900 40px Fira Sans'; c.fillText('PRUEBA', 24, 60); c.fillStyle = '#c9c2e6'; for (let i = 0; i < 8; i++) c.fillRect(24, 100 + i * 34, 240 - (i % 2) * 60, 12); c.fillStyle = '#2fbf8f'; c.font = '900 70px Fira Sans'; c.fillText('7,0', 170, 380); }); const pp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2), MB('#ffffff', { map: pt })); paper.add(pp); paper.position.set(0, 2.2, 0); g.add(paper);
    const mic = new THREE.Group(); const mh = new THREE.Mesh(new THREE.SphereGeometry(.45, 24, 16), CLAY('#9aa3b8', { roughness: .4 })); mh.position.y = 1.2; mic.add(mh); const mb = new THREE.Mesh(new THREE.CylinderGeometry(.14, .1, 1.3, 16), CLAY(INK)); mb.position.y = .4; mic.add(mb); mic.position.set(3.6, 1.0, 0); g.add(sh(mic));
    const q = text3d('?', 1.6, .4, CLAY(LAV, { roughness: .4 })); q.position.set(-.5, 3.9, -1.6); g.add(sh(q));
    scenes.push({ group: g, bg: () => WARM(), labels: [{ html: 'Prueba', p: V(0, .6, 0), t: 4.4, size: 30 }, { html: 'Partido', p: V(-3.6, .6, 0), t: 6.8, size: 30 }, { html: 'Presentación', p: V(3.6, .2, 0), t: 7.6, size: 30 }],
      cam: (t, u) => [V(lerp(-.6, .6, u), 3.0, lerp(10.5, 9.5, u)), V(0, 2.3, 0), 40],
      update(t) { pop(paper, 4.2, t); pop(ball, 6.6, t); pop(mic, 7.4, t); ball.rotation.y = t; const k = popS(1.6, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t) * .4; } });
  }

  // ---------- 9 · closing: the brain writes ----------
  { const g = new THREE.Group(); lights(g); ground(g); const br = brain(.8); br.position.set(-2.4, 2.4, 0); g.add(br);
    const page = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.6), CLAY('#ffffff')); page.rotation.x = -Math.PI / 2 + .5; page.position.set(1.6, .9, .6); g.add(page);
    const pts = []; for (let i = 0; i <= 80; i++) { const x = i / 80; pts.push(V(-1.6 + x * 3.2, .03, Math.sin(x * 18) * .25 * (1 - Math.abs(x - .5)))); } const ink = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, .04, 6), MB(LAV)); ink.position.copy(page.position); ink.rotation.copy(page.rotation); ink.rotation.x += Math.PI / 2; ink.rotateX(-Math.PI / 2); g.add(ink);
    const pen = new THREE.Group(); const pb = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 1.8, 16), CLAY(PEA)); pen.add(pb); const tip = new THREE.Mesh(new THREE.ConeGeometry(.1, .3, 16), CLAY(INK)); tip.position.y = -1.05; pen.add(tip); g.add(pen);
    scenes.push({ group: g, bg: () => WARM(), cam: (t, u) => [V(0, lerp(3.4, 3.0, u), lerp(10, 9, u)), V(0, 1.2, 0), 40],
      update(t) { const k = sstep(.4, 5.5, t); ink.geometry.setDrawRange(0, Math.floor(k * ink.geometry.index.count / 3) * 3); const p = pts[Math.min(80, Math.floor(k * 80))].clone(); ink.localToWorld(p); pen.position.copy(p).add(V(.3, 1.0, .2)); pen.rotation.z = -.35; br.rotation.y = Math.sin(t) * .3; } });
  }

  return {
    theme: 'm4', fonts: ['900 60px "Fira Sans"', '800 40px "Fira Sans"'],
    css: `body.m4{--tfont:'Fira Sans';--chip:${LAV};--chipt:#fff;--stepbg:${PEA};--stept:#fff;--tcol:${INK};--bar:${PEA};--lblbg:rgba(255,255,255,.94);--accent:${LAV}}
      body.m4 #titlecard .t{font-weight:900;font-size:112px;color:${INK};text-shadow:0 4px 24px rgba(255,255,255,.8)}
      body.m4 #titlecard .chip{background:${LAV};color:#fff}
      body.m4 #titlecard .bar{background:linear-gradient(90deg,${LAV},${PEA},${MIN});width:calc(420px * var(--k))}
      body.m4 .lbl.box{background:rgba(255,255,255,.95);color:${INK};border:none;border-radius:999px;box-shadow:0 8px 24px rgba(90,60,140,.18);padding-left:1em;padding-right:1em}
      body.m4 #stept{color:${INK};font-weight:900;text-shadow:0 2px 12px rgba(255,255,255,.9)}
      body.m4 #tagline span{font-weight:900;font-size:70px;color:${INK};text-shadow:0 4px 24px rgba(255,255,255,.9)}`,
    title: { chip: 'BIOLOGÍA', text: 'El efecto<br>placebo', layout: 'left', hold: 5.4 },
    tagline: 'Tu cerebro no solo recibe:<br>también ayuda a escribir.', scenes };
}
