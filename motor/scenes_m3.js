// M03 · El problema de Monty Hall — "1990 TV game show" style: dark stage, neon magenta/cyan/yellow, spotlights, glossy floor
import common from './m_common.js';
export default async function (A) {
  const { THREE, scene, envTex, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, M, MB, rbox, text3d, sprite } = A;
  const { GT, pop, textTex, cross, check, BG } = common(A);
  scene.environment = envTex;
  const MAG = '#ff3ea5', CY = '#2de2e6', YEL = '#ffd23f', PUR = '#1a0b2e';
  const STAGE = () => `radial-gradient(ellipse at 50% 20%, #4a1f7a 0%, #1a0b2e 55%, #08030f 100%)`;
  const scenes = [];
  const lights = (g, amb = .45) => { g.add(new THREE.AmbientLight('#b9a8ff', amb)); const k = new THREE.DirectionalLight('#ffffff', 1.6); k.position.set(-4, 9, 8); g.add(k); const m = new THREE.DirectionalLight(MAG, .9); m.position.set(7, 3, 2); g.add(m); const c = new THREE.DirectionalLight(CY, .7); c.position.set(-7, 3, 2); g.add(c); };
  const floor = (g, col = '#241140') => { const f = new THREE.Mesh(new THREE.CircleGeometry(30, 80), M(col, { metalness: .6, roughness: .22 })); f.rotation.x = -Math.PI / 2; g.add(f); const ring = new THREE.Mesh(new THREE.RingGeometry(9, 9.15, 120), MB(MAG)); ring.rotation.x = -Math.PI / 2; ring.position.y = .01; g.add(ring); return f; };
  function numTex(n, bg = '#6a2bd0', fg = '#ffffff') { return textTex(256, 384, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, bg); gr.addColorStop(1, '#2a0d5c'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.strokeStyle = YEL; c.lineWidth = 10; c.strokeRect(14, 14, W - 28, H - 28); c.fillStyle = fg; c.font = '900 190px Anton, Fira Sans'; c.textAlign = 'center'; c.fillText(String(n), W / 2, H / 2 + 70); }); }
  function door(n, s = 1) { const g = new THREE.Group(); const fr = M('#e8e3f5', { metalness: .7, roughness: .25 }); const top = rbox(2.4 * s, .25 * s, .4 * s, .06, fr); top.position.y = 3.6 * s; g.add(top); [-1.12, 1.12].forEach(x => { const p = rbox(.22 * s, 3.6 * s, .4 * s, .06, fr); p.position.set(x * s, 1.8 * s, 0); g.add(p); });
    const bulbs = []; for (let i = 0; i < 14; i++) { const b = sprite(GT, YEL, .35 * s, .9); const k = i / 13; const px = k < .3 ? -1.12 : k > .7 ? 1.12 : lerp(-1.12, 1.12, (k - .3) / .4); const py = k < .3 ? lerp(.3, 3.6, k / .3) : k > .7 ? lerp(3.6, .3, (k - .7) / .3) : 3.6; b.position.set(px * s, py * s, .25 * s); g.add(b); bulbs.push(b); }
    const hinge = new THREE.Group(); hinge.position.set(-1.0 * s, 0, .05 * s); g.add(hinge); const panel = new THREE.Mesh(new THREE.BoxGeometry(2.0 * s, 3.45 * s, .12 * s), [M('#5a22b8'), M('#5a22b8'), M('#5a22b8'), M('#5a22b8'), new THREE.MeshStandardMaterial({ map: numTex(n), roughness: .4 }), M('#3a1680')]); panel.position.set(1.0 * s, 1.73 * s, 0); hinge.add(panel);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(2.0 * s, 3.45 * s), MB('#120624')); back.position.set(0, 1.73 * s, -.15 * s); g.add(back);
    g.userData = { hinge, bulbs, panel, open: k => { hinge.rotation.y = -k * 1.9; }, blink: t => bulbs.forEach((b, i) => b.material.opacity = .45 + .5 * (Math.sin(t * 8 + i * .9) > 0 ? 1 : 0)) }; return g; }
  function goat(s = 1) { const g = new THREE.Group(); const w = M('#f2efe8', { roughness: .85 }), d = M('#3a3330', { roughness: .6 }); const body = rbox(1.3 * s, .7 * s, .6 * s, .28 * s, w); body.position.y = .95 * s; g.add(body);
    [[-.45, -.2], [-.45, .2], [.45, -.2], [.45, .2]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.07 * s, .06 * s, .65 * s, 8), w); l.position.set(x * s, .33 * s, z * s); g.add(l); const h = new THREE.Mesh(new THREE.CylinderGeometry(.075 * s, .075 * s, .08 * s, 8), d); h.position.set(x * s, .03 * s, z * s); g.add(h); });
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(.14 * s, .18 * s, .5 * s, 10), w); neck.position.set(.7 * s, 1.35 * s, 0); neck.rotation.z = -.6; g.add(neck); const head = rbox(.5 * s, .32 * s, .3 * s, .14 * s, w); head.position.set(.95 * s, 1.6 * s, 0); head.rotation.z = -.4; g.add(head);
    [-1, 1].forEach(k => { const h = new THREE.Mesh(new THREE.ConeGeometry(.05 * s, .35 * s, 8), d); h.position.set(.85 * s, 1.85 * s, k * .09 * s); h.rotation.z = .6; g.add(h); const e = new THREE.Mesh(new THREE.SphereGeometry(.035 * s, 8, 6), d); e.position.set(1.08 * s, 1.68 * s, k * .14 * s); g.add(e); const ear = rbox(.2 * s, .06 * s, .1 * s, .03, w); ear.position.set(.8 * s, 1.68 * s, k * .2 * s); ear.rotation.x = k * .5; g.add(ear); });
    const beard = new THREE.Mesh(new THREE.ConeGeometry(.06 * s, .2 * s, 8), w); beard.position.set(1.12 * s, 1.36 * s, 0); beard.rotation.z = Math.PI; g.add(beard); return g; }
  function car(s = 1, col = '#ff2d55') { const g = new THREE.Group(); const m = M(col, { metalness: .6, roughness: .2 }); const b = rbox(2.6 * s, .6 * s, 1.2 * s, .25 * s, m); b.position.y = .55 * s; g.add(b); const c = rbox(1.4 * s, .5 * s, 1.05 * s, .22 * s, M('#9fd6ff', { metalness: .3, roughness: .05 })); c.position.set(-.1 * s, 1.05 * s, 0); g.add(c);
    [-.85, .85].forEach(x => [-.55, .55].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.28 * s, .28 * s, .18 * s, 20), M('#15171f', { roughness: .5 })); w.rotation.x = Math.PI / 2; w.position.set(x * s, .28 * s, z * s); g.add(w); })); [-1, 1].forEach(z => { const l = sprite(GT, '#fff6c0', .5 * s, .9); l.position.set(1.32 * s, .6 * s, z * .38 * s); g.add(l); }); return g; }
  function confetti(n = 80) { const g = new THREE.Group(); const cs = [MAG, CY, YEL, '#ffffff', '#7cff6b']; const ps = []; for (let i = 0; i < n; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.12, .2), MB(cs[i % 5], { side: THREE.DoubleSide })); p.userData = { x: (rnd() - .5) * 12, z: (rnd() - .5) * 4, o: rnd(), r: rnd() * 6 }; g.add(p); ps.push(p); } g.userData.set = (t, on) => ps.forEach(p => { const a = (t * .25 + p.userData.o) % 1; p.visible = on; p.position.set(p.userData.x + Math.sin(t + p.userData.r) * .4, 7 - a * 8, p.userData.z); p.rotation.set(t * 3 + p.userData.r, t * 2, 0); }); return g; }
  function spot(g, x, col = '#ffffff') { const c = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9, 32, 1, true), MB(col, { transparent: true, opacity: .08, depthWrite: false, side: THREE.DoubleSide })); c.position.set(x, 4.5, -.3); g.add(c); return c; }

  // ---------- 0 · 1990: ten thousand letters ----------
  { const g = new THREE.Group(); lights(g, .6);
    const desk = rbox(9, .3, 5, .1, M('#6b3f2a', { roughness: .5 })); desk.position.y = -.15; g.add(desk);
    const mag = new THREE.Group(); const pt = textTex(512, 680, (c, W, H) => { c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, W, H); c.fillStyle = MAG; c.fillRect(0, 0, W, 90); c.fillStyle = '#fff'; c.font = '900 56px Anton, Fira Sans'; c.fillText('PREGUNTAS', 26, 68); c.fillStyle = '#2a2140'; c.font = '800 34px Fira Sans'; c.fillText('El acertijo de las', 26, 150); c.fillText('tres puertas', 26, 190); c.fillStyle = '#9a94a8'; for (let i = 0; i < 12; i++) c.fillRect(26, 230 + i * 34, W - 52 - (i % 3) * 60, 12); [0, 1, 2].forEach(i => { c.fillStyle = '#6a2bd0'; c.fillRect(60 + i * 140, 560, 100, 90); c.fillStyle = '#fff'; c.font = '900 60px Anton'; c.fillText(String(i + 1), 92 + i * 140, 630); }); });
    const page = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.45), new THREE.MeshStandardMaterial({ map: pt, roughness: .8 })); page.rotation.x = -Math.PI / 2; mag.add(page); mag.position.set(0, .14, .4); mag.rotation.y = .12; g.add(mag);
    const N = 220, env = new THREE.InstancedMesh(new THREE.BoxGeometry(.8, .03, .5), M('#f4f0e6', { roughness: .8 }), N); g.add(env); const seals = new THREE.InstancedMesh(new THREE.CylinderGeometry(.07, .07, .035, 12), MB(YEL), N); g.add(seals);
    const E = Array.from({ length: N }, (_, i) => ({ x: (rnd() - .5) * 8, z: (rnd() - .5) * 4.2, r: rnd() * 6.28, d: rnd() * 7, phd: i % 10 === 0 })); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), sc = new THREE.Vector3();
    const big = new THREE.Group(); const bp = textTex(640, 400, (c, W, H) => { c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a2140'; c.font = 'italic 700 40px Fira Sans'; c.fillText('Estimada señora:', 40, 70); c.font = 'italic 900 64px Fira Sans'; c.fillStyle = '#c4126a'; c.fillText('¡Usted es la cabra!', 40, 200); c.fillStyle = '#9a94a8'; c.font = 'italic 34px Fira Sans'; c.fillText('Firmado: un lector, Ph.D.', 40, 330); });
    const bm = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.5), MB('#ffffff', { map: bp })); big.add(bm); g.add(big);
    const gt = goat(1.1); gt.position.set(3.2, 0, 1.0); gt.rotation.y = -.6; g.add(gt);
    scenes.push({ group: g, bg: () => 'radial-gradient(ellipse at 50% 40%, #3a2350 0%, #0e0618 90%)',
      labels: [{ html: 'SEPTIEMBRE DE 1990', screen: [1580, 240], t: .4, t1: 6.2, size: 40 }, { html: '', screen: [960, 220], t: 8.9, t1: 13.8, size: 60, cls: 'count' }, { html: '~1.000 con doctorado', screen: [960, 330], t: 11.6, t1: 13.8, size: 36 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 13.7) / 1.2, 0, 1)); return [V(lerp(.5, 0, k), lerp(6.5, 4.0, k), lerp(5.5, 6.0, k)), V(0, lerp(0, 2.0, k), 0), 42]; },
      update(t) { for (let i = 0; i < N; i++) { const e = E[i]; const a = clamp((t - 6.5 - e.d) / .8, 0, 1); const y = lerp(7, .05 + (i % 30) * .035, ease(a)); e3.set(0, e.r + (1 - a) * 3, (1 - a) * 1.2); q.setFromEuler(e3); sc.setScalar(a > 0 ? 1 : .0001); m4.compose(V(e.x, y, e.z), q, sc); env.setMatrixAt(i, m4); sc.setScalar(a > 0 && e.phd && t > 11.4 ? 1 : .0001); m4.compose(V(e.x, y + .03, e.z), q, sc); seals.setMatrixAt(i, m4); } env.instanceMatrix.needsUpdate = true; seals.instanceMatrix.needsUpdate = true;
        const L = this.lbls[1]; L.el.innerHTML = Math.min(10000, Math.round(Math.pow(sstep(8.9, 11.4, t), 1.5) * 10000)).toLocaleString('es-CL') + '<span class="s">cartas</span>';
        const kb = popS(14.0, t); big.visible = kb > .001; big.scale.setScalar(Math.max(.001, kb)); big.position.set(-.8, 2.0, 2.0); big.rotation.set(-.2, .05, -.04); pop(gt, 15.3, t); gt.rotation.z = Math.sin(t * 6) * .04; } });
  }

  // ---------- 1 · Marilyn: record IQ, an "easy" puzzle ----------
  { const g = new THREE.Group(); lights(g, .5); floor(g); spot(g, 0, '#fff2c8');
    const trophy = new THREE.Group(); const gm = M('#ffcf3a', { metalness: 1, roughness: .2 }); const cup = new THREE.Mesh(new THREE.LatheGeometry([[.6, 0], [.18, .15], [.14, .7], [.3, .85], [.95, 1.2], [1.05, 2.2], [1.0, 2.3]].map(([r, y]) => new THREE.Vector2(r, y)), 48), gm); cup.position.y = 1.1; trophy.add(cup); const st = rbox(1.6, .6, 1.6, .08, M('#2a1a40', { roughness: .4 })); st.position.y = .3; trophy.add(st); [-1, 1].forEach(k => { const h = new THREE.Mesh(new THREE.TorusGeometry(.4, .07, 8, 24, Math.PI), gm); h.position.set(k * .95, 2.5, 0); h.rotation.z = k > 0 ? -Math.PI / 2 : Math.PI / 2; trophy.add(h); }); trophy.position.set(-2.6, 0, 0); g.add(trophy);
    const piece = new THREE.Group(); { const s = new THREE.Shape(); s.moveTo(-1, -1); s.lineTo(-.25, -1); s.absarc(0, -1, .25, Math.PI, 0, true); s.lineTo(1, -1); s.lineTo(1, -.25); s.absarc(1, 0, .25, -Math.PI / 2, Math.PI / 2, false); s.lineTo(1, 1); s.lineTo(-1, 1); s.lineTo(-1, -1); const pm = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .05, bevelThickness: .05 }), M(CY, { roughness: .3, emissive: CY, emissiveIntensity: .2 })); pm.position.z = -.15; piece.add(pm); } piece.position.set(2.6, 2.0, 0); g.add(piece);
    const plate = rbox(4.4, .7, .2, .1, M('#1a0b2e', { metalness: .5, roughness: .3 })); plate.position.set(0, 4.6, -1); g.add(plate);
    scenes.push({ group: g, bg: STAGE,
      labels: [{ html: 'Marilyn vos Savant', p: V(0, 4.6, -.8), t: .3, size: 46, cls: 'neon' }, { html: 'Uno de los CI más altos registrados', p: V(-2.6, -.6, 0), t: 2.6, size: 30 }, { html: '¿Facilísimo?', p: V(2.6, .4, 0), t: 7.6, size: 36 }],
      cam: (t, u) => [V(lerp(-.8, .6, u), lerp(2.8, 2.4, u), lerp(10.5, 9, u)), V(0, 2.2, 0), 40],
      update(t) { pop(trophy, 2.4, t); trophy.rotation.y = t * .5; pop(piece, 7.4, t); piece.rotation.set(Math.sin(t) * .3, t * .8, 0); } });
  }

  // shared stage builder for scenes 2–4
  function stage(withHost = true) { const g = new THREE.Group(); lights(g, .45); floor(g); const ds = [1, 2, 3].map((n, i) => { const d = door(n); d.position.set((i - 1) * 3.4, 0, 0); g.add(d); return d; }); const cones = [-3.4, 0, 3.4].map(x => spot(g, x));
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(30, 12, 60, 1), M('#5a0f3a', { roughness: .8, side: THREE.DoubleSide })); { const p = curtain.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2.2) * .25); curtain.geometry.computeVertexNormals(); } curtain.position.set(0, 6, -3); g.add(curtain);
    let host = null; if (withHost) { host = new THREE.Group(); const pod = rbox(1.2, 1.4, .8, .1, M('#2a1a40', { metalness: .5, roughness: .3 })); pod.position.y = .7; host.add(pod); const strip = rbox(1.22, .12, .82, .04, MB(MAG)); strip.position.y = 1.2; host.add(strip); const mic = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .7, 8), M('#c8ccd4', { metalness: 1 })); mic.position.set(0, 1.7, .1); host.add(mic); const mh = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 10), M('#2a2a2a')); mh.position.set(0, 2.05, .1); host.add(mh); host.position.set(6.3, 0, 1.2); host.rotation.y = -.5; g.add(host); }
    return { g, ds, cones, host }; }

  // ---------- 2 · the game ----------
  { const { g, ds, cones } = stage(); const carM = car(1); carM.position.set(0, 0, -.9); carM.rotation.y = .5; g.add(carM); const goats = [goat(.9), goat(.9)]; goats[0].position.set(-3.4, 0, -.9); goats[0].rotation.y = .4; goats[1].position.set(3.4, 0, -.9); goats[1].rotation.y = -.6; goats.forEach(x => g.add(x));
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(.35, .8, 4), MB(YEL)); arrow.rotation.x = Math.PI; g.add(arrow);
    scenes.push({ group: g, bg: STAGE,
      labels: [{ html: '¡Un auto!', p: V(0, 4.4, 0), t: 3.6, t1: 6.6, size: 40 }, { html: 'Cabra', p: V(-3.4, 4.4, 0), t: 5.4, t1: 6.6, size: 34 }, { html: 'Cabra', p: V(3.4, 4.4, 0), t: 5.6, t1: 6.6, size: 34 }, { html: 'Tu elección', p: V(-3.4, -.5, .5), t: 7.6, size: 34 }, { html: 'Animador', p: V(6.3, 2.8, 1.2), t: 9.7, t1: 13.4, size: 32 },
        { html: '¿Te quedas?', p: V(-3.4, 4.4, 0), t: 15.4, size: 38, cls: 'neon' }, { html: '¿Te cambias?', p: V(0, 4.4, 0), t: 16.6, size: 38, cls: 'neon' }],
      cam: (t, u) => { const k = easeIO(clamp(t / 2.4, 0, 1)); return [V(lerp(0, .4, u), lerp(7, 3.4, k), lerp(20, 12.5, k)), V(0, 2.0, 0), 40]; },
      update(t) { ds.forEach(d => d.userData.blink(t)); const xr = sstep(3.4, 3.9, t) * (1 - sstep(6.4, 6.9, t)); ds.forEach((d, i) => { d.userData.panel.material.forEach(m => { m.transparent = true; m.opacity = 1 - xr * .82; }); }); carM.visible = xr > .02; goats[0].visible = xr > .02; goats[1].visible = xr > .02 || t > 12.0;
        const sel = sstep(6.8, 7.4, t); arrow.visible = sel > 0; arrow.position.set(-3.4, 4.9 + Math.sin(t * 4) * .15, .4); cones[0].material.opacity = .08 + sel * .1; ds[2].userData.open(easeIO(sstep(12.0, 13.4, t))); cones[2].material.opacity = .08 + sstep(12, 13, t) * .12; } });
  }

  // ---------- 3 · 50/50 or 2/3? ----------
  { const { g, ds } = stage(false); ds[2].userData.open(1); const gt = goat(.9); gt.position.set(3.4, 0, -.9); gt.rotation.y = -.6; g.add(gt);
    const arc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-3.4, 4.2, .4), V(-1.7, 5.4, .4), V(0, 4.2, .4)]), 40, .08, 8), MB(YEL)); g.add(arc); const tip = new THREE.Mesh(new THREE.ConeGeometry(.22, .5, 12), MB(YEL)); tip.position.set(0, 4.15, .4); tip.rotation.z = Math.PI + .9; g.add(tip);
    const N = 30, env = new THREE.InstancedMesh(new THREE.BoxGeometry(.8, .5, .03), M('#f4f0e6', { roughness: .8 }), N); g.add(env); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); const E = Array.from({ length: N }, () => ({ x: (rnd() - .5) * 14, y: rnd() * 6, s: rnd() }));
    const q3 = text3d('?', 2.0, .4, M(YEL, { metalness: .3, roughness: .3, emissive: YEL, emissiveIntensity: .3 })); q3.position.set(-.7, 1.2, 2.5); g.add(q3);
    scenes.push({ group: g, bg: STAGE,
      labels: [{ html: '50 %', p: V(-3.4, 4.6, 0), t: .8, t1: 7.0, size: 54, cls: 'big' }, { html: '50 %', p: V(0, 4.6, 0), t: 1.2, t1: 7.0, size: 54, cls: 'big' }, { html: '1/3', p: V(-3.4, 1.8, .4), t: 9.5, t1: 12.3, size: 60, cls: 'big' }, { html: '<span style="color:#ffd23f">2/3</span>', p: V(0, 1.8, .4), t: 9.6, t1: 12.3, size: 72, cls: 'big' }],
      cam: (t, u) => [V(lerp(-.4, .4, u), 3.4, lerp(12.5, 11.5, u)), V(0, 2.2, 0), 40],
      update(t) { ds.forEach(d => d.userData.blink(t)); for (let i = 0; i < N; i++) { const e = E[i]; const on = t > 4.4 && t < 7.2; q.setFromEuler(new THREE.Euler(t + i, t * .7 + i, 0)); sc.setScalar(on ? 1 : .0001); m4.compose(V(e.x + Math.sin(t + i) * .5, 8 - ((t * (1 + e.s) + e.y) % 9), 2), q, sc); env.setMatrixAt(i, m4); } env.instanceMatrix.needsUpdate = true;
        const k = sstep(7.2, 8.2, t) * (1 - sstep(12.0, 12.4, t)); arc.visible = tip.visible = k > 0; arc.geometry.setDrawRange(0, Math.floor(k * arc.geometry.index.count / 3) * 3); const kq = popS(12.5, t); q3.visible = kq > .001; q3.scale.setScalar(Math.max(.001, kq)); q3.rotation.y = Math.sin(t) * .5; } });
  }

  // ---------- 4 · the key: tokens of probability ----------
  { const { g, ds, host } = stage(); const gt = goat(.9); gt.position.set(3.4, 0, -.9); gt.rotation.y = -.6; g.add(gt);
    const tok = [0, 1, 2].map(i => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .14, 40), M(i === 0 ? CY : YEL, { metalness: .6, roughness: .25, emissive: i === 0 ? CY : YEL, emissiveIntensity: .25 })); c.rotation.x = Math.PI / 2; g.add(c); return c; });
    const bracket = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-1.2, 5.0, .4), V(-1.2, 5.5, .4), V(4.6, 5.5, .4), V(4.6, 5.0, .4)]), 60, .07, 8), MB(YEL)); g.add(bracket);
    scenes.push({ group: g, bg: STAGE, step: ['LA CLAVE', 'El animador sabe'],
      labels: [{ html: '1/3', p: V(-3.4, -.6, .6), t: 1.4, size: 46, cls: 'big' }, { html: '<span style="color:#ffd23f">2/3</span>', p: V(1.7, 6.2, .4), t: 4.3, t1: 21.0, size: 54, cls: 'big' }, { html: 'Nunca muestra el auto', p: V(6.3, 3.0, 1.2), t: 11.2, t1: 15.8, size: 30 }, { html: '<span style="color:#ffd23f">2/3</span>', p: V(0, -.6, .6), t: 19.2, size: 60, cls: 'big' }],
      cam: (t, u) => [V(lerp(-.8, .8, u), 3.8, lerp(13.5, 12.5, u)), V(.6, 2.6, 0), 40],
      update(t) { ds.forEach(d => d.userData.blink(t)); ds[2].userData.open(easeIO(sstep(9.2, 10.6, t))); gt.visible = t > 9.6; const kb = sstep(4.1, 5.0, t); bracket.visible = kb > 0; bracket.geometry.setDrawRange(0, Math.floor(kb * bracket.geometry.index.count / 3) * 3);
        const mv = easeIO(sstep(16.2, 18.4, t)); tok.forEach((c, i) => { const k = popS(1.2 + i * .25, t); c.visible = k > .001; c.scale.setScalar(Math.max(.001, k)); const home = V((i - 1) * 3.4, 4.3, .6); let p = home; if (i === 2) p = home.clone().lerp(V(.6, 4.3, .6), mv).add(V(0, Math.sin(mv * Math.PI) * 1.5, 0)); if (i === 1) p = home.clone().lerp(V(-.6, 4.3, .6), mv); c.position.copy(p); c.rotation.z = t * 1.5 + i; }); } });
  }

  // ---------- 5 · one hundred doors ----------
  { const g = new THREE.Group(); lights(g, .5); floor(g);
    const N = 100, inst = new THREE.InstancedMesh(new THREE.BoxGeometry(.7, 1.0, .08), M('#ffffff', { roughness: .4 }), N); g.add(inst); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); const pos = Array.from({ length: N }, (_, i) => V(-5.4 + (i % 10) * 1.2, .9 + Math.floor(i / 10) * 1.3, 0));
    const order = Array.from({ length: N }, (_, i) => i).filter(i => i !== 0 && i !== 47).sort(() => rnd() - .5); const openAt = {}; order.forEach((i, k) => openAt[i] = 4.5 + k * .035);
    const cPick = new THREE.Color(CY), cKeep = new THREE.Color(YEL), cBase = new THREE.Color('#6a2bd0'), cOpen = new THREE.Color('#1c0e33');
    const hl = [sprite(GT, CY, 2.2, 0), sprite(GT, YEL, 2.2, 0)]; hl[0].position.copy(pos[0]).add(V(0, 0, .2)); hl[1].position.copy(pos[47]).add(V(0, 0, .2)); hl.forEach(h => g.add(h));
    scenes.push({ group: g, bg: STAGE,
      labels: [{ html: '100 puertas', screen: [960, 220], t: 1.6, t1: 4.3, size: 48, cls: 'neon' }, { html: 'Tu puerta', p: V(-5.4, .0, .3), t: 2.8, size: 30 }, { html: 'Abre 98', screen: [960, 220], t: 4.5, t1: 8.2, size: 48, cls: 'neon' }, { html: '¿Por qué evitó esta?', p: V(3.0, 7.0, .3), t: 12.7, size: 34 }],
      cam: (t, u) => [V(lerp(0, .6, u), 6.6, lerp(16, 14.5, u)), V(0, 6.2, 0), 40],
      update(t) { for (let i = 0; i < N; i++) { const op = openAt[i] !== undefined && t > openAt[i]; const a = op ? sstep(openAt[i], openAt[i] + .3, t) : 0; q.setFromEuler(new THREE.Euler(0, -a * 1.3, 0)); sc.setScalar(1); m4.compose(pos[i], q, sc); inst.setMatrixAt(i, m4); inst.setColorAt(i, i === 0 && t > 2.6 ? cPick : i === 47 && t > 8.4 ? cKeep : op ? cOpen : cBase); } inst.instanceMatrix.needsUpdate = true; inst.instanceColor.needsUpdate = true;
        hl[0].material.opacity = sstep(2.6, 3, t) * .6; hl[1].material.opacity = sstep(8.4, 9, t) * (.6 + .3 * Math.sin(t * 5)); } });
  }

  // ---------- 6 · Erdős and the computer simulation ----------
  { const g = new THREE.Group(); lights(g, .55); floor(g, '#1b1030');
    const board = rbox(7, 3.6, .2, .1, M('#1f3b2e', { roughness: .9 })); board.position.set(-3.2, 3.2, -1.5); g.add(board); const bt = textTex(700, 360, (c, W, H) => { c.fillStyle = '#1f3b2e'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(240,240,230,.9)'; c.font = 'italic 46px Fira Sans'; c.fillText('P(auto) = 1/3  ?', 40, 90); c.fillText('1/2  vs  2/3 ...', 40, 170); c.fillText('¡¿cambiar?!', 40, 250); }); const bf = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 3.3), MB('#ffffff', { map: bt })); bf.position.set(-3.2, 3.2, -1.24); g.add(bf);
    const crt = new THREE.Group(); const cb = rbox(3.4, 2.8, 2.6, .25, M('#d8d0bc', { roughness: .6 })); crt.add(cb); const cc = document.createElement('canvas'); cc.width = 400; cc.height = 300; const ct = new THREE.CanvasTexture(cc); const cs = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.1), MB('#ffffff', { map: ct })); cs.position.z = 1.57; crt.add(cs); crt.position.set(3.0, 1.6, 0); crt.rotation.y = -.25; g.add(crt);
    const drawCRT = (t) => { const c = cc.getContext('2d'); c.fillStyle = '#04140a'; c.fillRect(0, 0, 400, 300); c.fillStyle = '#5bff8a'; c.font = '700 26px monospace'; const n = Math.floor(sstep(9.8, 13.2, t) * 10000); c.fillText('SIMULACION: ' + n, 20, 40); const sw = n ? .667 : 0, st = n ? .333 : 0; c.fillText('CAMBIAR', 20, 110); c.fillRect(150, 88, 220 * sw * (.85 + .15 * Math.min(1, n / 3000)), 26); c.fillText('QUEDARSE', 20, 180); c.fillStyle = '#2fa858'; c.fillRect(150, 158, 220 * st * (.85 + .15 * Math.min(1, n / 3000)), 26); c.fillStyle = '#5bff8a'; if (n > 2000) { c.fillText('66,7 %', 250, 250); } if (Math.floor(t * 3) % 2) c.fillRect(20, 270, 14, 20); ct.needsUpdate = true; };
    const desks = []; for (let i = 0; i < 9; i++) { const d = new THREE.Group(); const top = rbox(1.1, .1, .7, .04, M('#c99a6a')); top.position.y = .75; d.add(top); [-1, 1].forEach(x => [-1, 1].forEach(z => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .75, 6), M('#555')); l.position.set(x * .45, .37, z * .28); d.add(l); })); for (let k = 0; k < 3; k++) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(.08, .11, .2, 12), M([MAG, CY, YEL][k])); cup.position.set(-.3 + k * .3, .9, 0); d.add(cup); } const b = new THREE.Mesh(new THREE.BoxGeometry(.18, 1, .18), MB(YEL)); b.geometry.translate(0, .5, 0); b.position.set(0, 1.0, 0); d.add(b); d.userData.b = b; d.position.set(-4 + (i % 3) * 4, 0, 3 + Math.floor(i / 3) * 2.2 - 4.4 + 8); desks.push(d); g.add(d); }
    scenes.push({ group: g, bg: STAGE,
      labels: [{ html: '<span style="color:#7cff6b">Marilyn tenía razón ✓</span>', screen: [960, 220], t: .2, t1: 4.0, size: 48 }, { html: 'Paul Erdős', p: V(-3.2, 5.5, -1.5), t: 4.2, t1: 9.6, size: 40, cls: 'neon' }, { html: 'Tampoco lo creyó', p: V(-3.2, 1.0, -1.4), t: 7.7, t1: 9.6, size: 32 }, { html: 'Simulación', p: V(3.0, 3.6, 0), t: 9.8, t1: 13.2, size: 34 }, { html: 'Cursos enteros lo comprobaron', screen: [960, 220], t: 13.5, size: 42 }],
      cam: (t, u) => { const a = easeIO(clamp((t - 9.4) / 1.4, 0, 1)), b = easeIO(clamp((t - 13.0) / 1.6, 0, 1)); return [V(lerp(lerp(-1.5, 3.0, a), 0, b), lerp(lerp(3.4, 2.4, a), 6.5, b), lerp(lerp(10, 6.5, a), 15, b)), V(lerp(lerp(-1.5, 2.6, a), 0, b), lerp(lerp(2.8, 1.6, a), .8, b), lerp(lerp(-1, 0, a), 3, b)), 40]; },
      update(t) { drawCRT(t); desks.forEach((d, i) => { const k = popS(13.4 + i * .12, t); d.visible = k > .001; d.scale.setScalar(Math.max(.001, k)); d.userData.b.scale.y = Math.max(.001, sstep(14 + i * .15, 15.5 + i * .15, t) * (1.4 + Math.sin(i * 7) * .15)); }); } });
  }

  // ---------- 7 · the brain thinks in halves ----------
  { const g = new THREE.Group(); lights(g, .6); const bm = M('#ff8fc8', { roughness: .45, emissive: '#ff3ea5', emissiveIntensity: .12 });
    const brain = new THREE.Group(); [-1, 1].forEach(k => { const h = new THREE.Mesh(new THREE.SphereGeometry(1.5, 48, 32), bm); h.scale.set(.9, .85, 1.25); h.position.x = k * .72; const p = h.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const n = Math.sin(v.x * 6 + v.z * 4) * Math.cos(v.y * 7 - v.z * 3) * .06; v.multiplyScalar(1 + n); p.setXYZ(i, v.x, v.y, v.z); } h.geometry.computeVertexNormals(); brain.add(h); }); brain.position.set(-3.6, 2.4, 0); g.add(brain);
    const d1 = door(1, .6), d2 = door(2, .6); d1.position.set(1.2, .4, 0); d2.position.set(3.6, .4, 0); g.add(d1, d2);
    const bulb = new THREE.Group(); const gl = new THREE.Mesh(new THREE.SphereGeometry(.6, 24, 18), M('#fff6c0', { emissive: YEL, emissiveIntensity: .8, transparent: true, opacity: .9 })); bulb.add(gl); const base = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .5, 16), M('#c8ccd4', { metalness: 1 })); base.position.y = -.7; bulb.add(base); bulb.position.set(-3.6, 5.2, 0); g.add(bulb);
    const bars = [CY, YEL].map((c, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(1, 1, .3), MB(c)); b.geometry.translate(0, .5, 0); b.position.set(1.2 + i * 2.4, -1.6, .4); g.add(b); return b; });
    scenes.push({ group: g, bg: STAGE, step: ['¿POR QUÉ NOS ENGAÑA?', ''],
      labels: [{ html: '½ y ½', p: V(2.4, 3.4, 0), t: 1.8, t1: 8.6, size: 44, cls: 'big' }, { html: 'Lo que sabe el animador', p: V(-3.6, 6.4, 0), t: 7.0, t1: 12.6, size: 32 }, { html: 'Probabilidad condicional', screen: [960, 220], t: 10.0, size: 46, cls: 'neon' }, { html: '1/3', p: V(1.2, -2.2, .4), t: 12.9, size: 40, cls: 'big' }, { html: '<span style="color:#ffd23f">2/3</span>', p: V(3.6, -2.2, .4), t: 13.1, size: 46, cls: 'big' }],
      cam: (t, u) => [V(lerp(-.8, .8, u), 2.0, lerp(13, 12, u)), V(0, 1.8, 0), 40],
      update(t) { brain.rotation.y = Math.sin(t * .6) * .4; brain.scale.setScalar(1 + .02 * Math.sin(t * 3)); d1.userData.blink(t); d2.userData.blink(t); const kb = popS(5.6, t); bulb.visible = kb > .001; bulb.scale.setScalar(Math.max(.001, kb)); gl.material.emissiveIntensity = .6 + .4 * Math.sin(t * 6);
        const sh = sstep(12.9, 14.2, t); bars[0].scale.y = Math.max(.001, lerp(1.8, 1.2, sh) * sstep(1.8, 2.6, t)); bars[1].scale.y = Math.max(.001, lerp(1.8, 2.4, sh) * sstep(1.8, 2.6, t)); } });
  }

  // ---------- 8 · try it: three cups and a coin ----------
  { const g = new THREE.Group(); lights(g, .6); const tab = rbox(9, .3, 4.5, .1, M('#2a6b5a', { roughness: .8 })); tab.position.y = -.15; g.add(tab);
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .06, 32), M('#ffcf3a', { metalness: 1, roughness: .25 })); coin.position.set(0, .03, 0); g.add(coin);
    const cups = [MAG, CY, YEL].map((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.55, .75, 1.4, 32), M(c, { roughness: .35 })); m.position.set((i - 1) * 2.2, .7, 0); g.add(m); return m; });
    const tal = textTex(512, 256, (c, W, H) => { c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a2140'; c.font = '800 34px Fira Sans'; c.fillText('Quedarse', 20, 70); c.fillText('Cambiar', 20, 170); c.strokeStyle = '#2a2140'; c.lineWidth = 5; const marks = (y, n) => { for (let i = 0; i < n; i++) { const x = 200 + Math.floor(i / 5) * 60 + (i % 5) * 9; if (i % 5 === 4) { c.beginPath(); c.moveTo(x - 40, y - 6); c.lineTo(x + 4, y - 30); c.stroke(); } else { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 40); c.stroke(); } } }; marks(80, 7); marks(180, 13); });
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.5), new THREE.MeshStandardMaterial({ map: tal, roughness: .8 })); pad.rotation.x = -Math.PI / 2 + .4; pad.position.set(0, .3, 2.6); g.add(pad);
    scenes.push({ group: g, bg: STAGE, step: ['COMPRUÉBALO', 'En casa'],
      labels: [{ html: '20 veces + 20 veces', p: V(0, 2.9, 0), t: 5.5, size: 38 }],
      cam: (t, u) => [V(lerp(-.6, .6, u), 4.6, lerp(7.5, 7, u)), V(0, .6, .6), 42],
      update(t) { const sh = sstep(1.3, 5.2, t); cups.forEach((c, i) => { const a = sh * Math.PI * 4 + i * 2.094; c.position.set(sh > 0 && sh < 1 ? Math.cos(a) * 2.2 : (i - 1) * 2.2, .7 + (t > .3 && t < 1.2 && i === 1 ? .9 : 0), sh > 0 && sh < 1 ? Math.sin(a) * .8 : 0); }); coin.visible = t < 1.3 || t > 5.3; pop(pad, 5.4, t); } });
  }

  // ---------- 9 · question ----------
  { const { g, ds } = stage(false); const q = text3d('?', 2.4, .5, M(YEL, { metalness: .3, roughness: .3, emissive: YEL, emissiveIntensity: .3 })); q.position.set(-.8, 4.4, 1.5); g.add(q);
    scenes.push({ group: g, bg: STAGE, cam: (t, u) => [V(lerp(-.5, .5, u), 3.6, lerp(13, 12, u)), V(0, 2.6, 0), 40],
      update(t) { ds.forEach(d => d.userData.blink(t)); const k = popS(1.9, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t) * .5; } });
  }

  // ---------- 10 · closing: the car behind door 2 ----------
  { const { g, ds, cones } = stage(false); const c = car(1); c.position.set(0, 0, -.9); c.rotation.y = .5; g.add(c); const cf = confetti(90); g.add(cf);
    scenes.push({ group: g, bg: STAGE, cam: (t, u) => [V(0, lerp(4.2, 3.4, u), lerp(14.5, 12, u)), V(0, 3.0, 0), 40],
      update(t) { ds.forEach(d => d.userData.blink(t)); ds[1].userData.open(easeIO(sstep(.4, 1.8, t))); cones[1].material.opacity = .08 + sstep(.4, 1.5, t) * .14; cf.userData.set(t, t > 1.2); c.rotation.y = .5 + Math.sin(t * .8) * .2; } });
  }

  return {
    theme: 'm3', fonts: ['400 60px "Anton"', '900 60px "Fira Sans"', '800 40px "Fira Sans"'],
    css: `body.m3{--tfont:'Anton';--chip:${MAG};--chipt:#fff;--stepbg:${YEL};--stept:${PUR};--tcol:#fff;--bar:${CY};--lblbg:rgba(26,11,46,.88);--accent:${MAG}}
      body.m3 #titlecard .t{font-family:Anton;font-weight:400;font-size:116px;letter-spacing:1px;color:#fff;text-shadow:0 0 18px ${MAG},0 0 40px rgba(255,62,165,.6)}
      body.m3 #titlecard .chip{background:${CY};color:${PUR}}
      body.m3 #titlecard .bar{background:linear-gradient(90deg,${MAG},${YEL},${CY});width:calc(420px * var(--k))}
      body.m3 .lbl.box{border:2px solid ${CY};box-shadow:0 0 18px rgba(45,226,230,.35)}
      body.m3 .lbl.neon{font-family:Anton;font-weight:400;letter-spacing:2px;color:#fff;background:rgba(26,11,46,.75);border:3px solid ${MAG};box-shadow:0 0 22px ${MAG};text-shadow:0 0 12px ${MAG}}
      body.m3 .lbl.big{font-family:Anton;font-weight:400;background:rgba(26,11,46,.8);border:3px solid ${YEL};color:#fff;padding:8px 26px 10px;border-radius:16px}
      body.m3 .lbl.count{font-family:Anton;font-weight:400;font-size:70px;background:rgba(26,11,46,.85);border:3px solid ${YEL};border-radius:18px;padding:8px 34px 12px}
      body.m3 #stept{font-weight:900}
      body.m3 #tagline span{font-family:Anton;font-weight:400;font-size:84px;letter-spacing:1px;color:#fff;text-shadow:0 0 18px ${MAG},0 0 40px rgba(255,62,165,.5)}`,
    title: { chip: 'MATEMÁTICA', text: 'El problema<br>de Monty Hall', layout: 'left', hold: 5.4 },
    tagline: 'A veces la respuesta más obvia<br>es la equivocada.', scenes };
}
