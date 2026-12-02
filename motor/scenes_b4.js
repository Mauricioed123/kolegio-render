// B04 · ¿Por qué me suena el estómago? — cartoon "toon" anatomy style
export default async function (A) {
  const { THREE, scene, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, C, M, MB, rbox, shadows, text3d, glowTex, sprite } = A;
  scene.environment = null;
  const grad = (() => { const d = new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
  const T = (c, o = {}) => new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: grad }, o));
  const OUT = MB('#2b1a3a', { side: THREE.BackSide });
  const outline = (g, th = .04) => { const add = []; g.traverse(o => { if (o.isMesh && !o.userData.noOutline && !o.userData.isOutline) add.push(o); }); add.forEach(o => { const m = new THREE.Mesh(o.geometry, OUT); m.userData.isOutline = true; m.scale.setScalar(1 + th / Math.max(.2, o.geometry.boundingSphere ? o.geometry.boundingSphere.radius : 1)); if (!o.geometry.boundingSphere) { o.geometry.computeBoundingSphere(); m.scale.setScalar(1 + th / Math.max(.2, o.geometry.boundingSphere.radius)); } o.add(m); }); return g; };
  const lights = g => { g.add(new THREE.AmbientLight('#ffffff', .55)); const d = new THREE.DirectionalLight('#ffffff', 2.2); d.position.set(-4, 8, 7); g.add(d); };
  const BG = (a, b) => `radial-gradient(circle at 20% 20%, rgba(255,255,255,.18) 0 14px, transparent 15px) 0 0/90px 90px, radial-gradient(ellipse at 50% 45%, ${a} 0%, ${b} 85%)`;
  function kid(col = '#ffb86b') { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.CapsuleGeometry(1, 1.3, 8, 24), T(col)); body.position.y = 1.7; g.add(body);
    const belly = new THREE.Mesh(new THREE.CylinderGeometry(1.012, 1.012, 1.1, 24, 1, true, -.6, 1.2), T('#ffd9a8')); belly.position.set(0, 1.45, 0); belly.visible = false; belly.userData.noOutline = true; g.add(belly);
    const eyes = [-.32, .32].map(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.22, 20, 14), T('#ffffff')); e.position.set(x, 2.55, .82); g.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 10), MB('#2b1a3a')); p.position.set(x, 2.53, 1.02); p.userData.noOutline = true; g.add(p); return p; });
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(.18, .04, 8, 20, Math.PI), MB('#2b1a3a')); mouth.rotation.z = Math.PI; mouth.position.set(0, 2.2, .97); mouth.userData.noOutline = true; g.add(mouth);
    [-1, 1].forEach(s => { const a = new THREE.Mesh(new THREE.CapsuleGeometry(.18, .7, 6, 12), T(col)); a.position.set(s * 1.1, 1.5, .2); a.rotation.z = s * .5; g.add(a); });
    g.userData = { eyes, mouth, belly }; return outline(g, .05); }
  function rings(n = 3, col = '#ff5d8f') { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.6, .06, 8, 40, Math.PI * .9), MB(col, { transparent: true })); r.rotation.z = -Math.PI * .45; g.add(r); } g.userData.set = (t, on = 1, sp = 1.2) => g.children.forEach((r, i) => { const k = ((t * sp + i / n) % 1); r.scale.setScalar(.6 + k * 2.2); r.material.opacity = on * (1 - k); r.position.x = k * .4; }); return g; }
  function desk() { const g = new THREE.Group(); const top = new THREE.Mesh(new THREE.BoxGeometry(3.4, .22, 2), T('#d9a066')); top.position.y = 1.6; g.add(top); [[-1.5, -.8], [1.5, -.8], [-1.5, .8], [1.5, .8]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(.16, 1.6, .16), T('#8a5a3a')); l.position.set(x, .8, z); g.add(l); }); const bk = new THREE.Mesh(new THREE.BoxGeometry(.9, .15, .6), T('#6fa8ff')); bk.position.set(-.6, 1.8, 0); g.add(bk); return outline(g, .04); }
  // peristaltic tube
  function gut(curve, radius = 1.1, tubular = 260, radial = 28, col = '#ff8fa3') { const geo = new THREE.TubeGeometry(curve, tubular, radius, radial, false); const pos = geo.attributes.position; const base = pos.array.slice(); const cen = [], us = [];
    for (let i = 0; i <= tubular; i++) { const u = i / tubular; const c = curve.getPointAt(u); for (let j = 0; j <= radial; j++) { cen.push(c); us.push(u); } }
    const mat = T(col, { transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false }); const m = new THREE.Mesh(geo, mat); m.userData.noOutline = true;
    const ringsM = []; for (let i = 1; i < 22; i++) { const u = i / 22; const r = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.02, .07, 8, 36), T('#e8506e')); const p = curve.getPointAt(u), tg = curve.getTangentAt(u); r.position.copy(p); r.quaternion.setFromUnitVectors(V(0, 0, 1), tg); r.userData = { u }; m.add(r); ringsM.push(r); }
    m.userData.set = (f) => { for (let k = 0; k < pos.count; k++) { const c = cen[k], s = f(us[k]); pos.setXYZ(k, c.x + (base[k * 3] - c.x) * s, c.y + (base[k * 3 + 1] - c.y) * s, c.z + (base[k * 3 + 2] - c.z) * s); } pos.needsUpdate = true; geo.computeVertexNormals(); ringsM.forEach(r => r.scale.setScalar(f(r.userData.u))); };
    m.userData.curve = curve; return m; }
  const wave = (u, c, w = .06, depth = .45) => 1 - depth * Math.exp(-(((u - c) / w) ** 2));
  function blob(col, r = .35) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), T(col)); return outline(m, .03); }
  function bubble(r = .28) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshToonMaterial({ color: '#e8fbff', gradientMap: grad, transparent: true, opacity: .75 })); return outline(m, .025); }
  function clockToon(r = 1.2) { const g = new THREE.Group(); const f = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .3, 40), T('#ffffff')); f.rotation.x = Math.PI / 2; g.add(f); const rim = new THREE.Mesh(new THREE.TorusGeometry(r, .12, 10, 40), T('#5b7cff')); g.add(rim);
    const hh = new THREE.Mesh(new THREE.BoxGeometry(.12, r * .5, .06), MB('#2b1a3a')); hh.geometry.translate(0, r * .25, 0); hh.position.z = .2; g.add(hh); const mh = new THREE.Mesh(new THREE.BoxGeometry(.08, r * .8, .06), MB('#ff5d8f')); mh.geometry.translate(0, r * .4, 0); mh.position.z = .22; g.add(mh); g.userData = { hh, mh }; return outline(g, .04); }
  function plateToon(full) { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1, .16, 36), T('#ffffff')); g.add(p); if (full) { const f1 = new THREE.Mesh(new THREE.SphereGeometry(.4, 16, 12), T('#ffcf4a')); f1.position.set(-.3, .25, 0); f1.scale.y = .6; g.add(f1); const f2 = new THREE.Mesh(new THREE.SphereGeometry(.35, 16, 12), T('#5fd38a')); f2.position.set(.35, .22, .2); f2.scale.y = .7; g.add(f2); } return outline(g, .04); }
  function stetho() { const g = new THREE.Group(); const c = new THREE.CatmullRomCurve3([V(0, 0, 0), V(.2, 1.2, .3), V(-.6, 2.4, .2), V(-.4, 3.4, 0)]); const tb = new THREE.Mesh(new THREE.TubeGeometry(c, 60, .07, 8), T('#3a3a5a')); g.add(tb);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .16, 28), T('#c8d0e0')); head.rotation.x = Math.PI / 2; g.add(head); const ear = new THREE.Mesh(new THREE.TorusGeometry(.35, .06, 8, 20, Math.PI), T('#3a3a5a')); ear.position.set(-.4, 3.7, 0); g.add(ear); return outline(g, .03); }
  function can() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 2.2, 32), T('#ff5d5d')); b.position.y = 1.1; g.add(b); const top = new THREE.Mesh(new THREE.CylinderGeometry(.62, .7, .14, 32), T('#c8d0e0')); top.position.y = 2.27; g.add(top); const band = new THREE.Mesh(new THREE.CylinderGeometry(.71, .71, .5, 32, 1, true), T('#ffffff')); band.position.y = 1.2; band.userData.noOutline = true; g.add(band); return outline(g, .04); }
  const comic = (txt, col = '#ff5d8f') => `<span style="font-family:'Fira Sans';font-weight:900;font-style:italic;color:#fff;-webkit-text-stroke:3px #2b1a3a;paint-order:stroke;letter-spacing:2px;text-shadow:5px 5px 0 ${col}">${txt}</span>`;
  const scenes = [];

  // ---------- 0 · classroom: the tummy rumbles ----------
  { const g = new THREE.Group(); lights(g); const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), T('#9fe3d0')); fl.rotation.x = -Math.PI / 2; g.add(fl);
    const desks = [V(-6, 0, -4), V(0, 0, -4), V(6, 0, -4), V(-3, 0, 1), V(3, 0, 1)].map(p => { const d = desk(); d.position.copy(p); g.add(d); return d; });
    const k = kid(); k.position.set(3, 0, 2.6); g.add(k); const rg = rings(3); rg.position.set(3.6, 1.45, 3.6); g.add(rg);
    const others = [V(-6, 0, -2.4), V(0, 0, -2.4), V(-3, 0, 2.6)].map((p, i) => { const o = kid(['#7fb8ff', '#b99aff', '#7fe0a0'][i]); o.position.copy(p); o.scale.setScalar(.9); g.add(o); return o; });
    scenes.push({ group: g, bg: () => BG('#c8f3e8', '#6cc7b4'),
      labels: [{ html: comic('¡GRRR!'), p: V(5.4, 3.2, 3), t: 3.0, t1: 7.8, box: false, size: 70, cls: 'rot' }],
      cam: (t, u) => [V(lerp(-2, 2, u), lerp(7, 5.5, u), lerp(16, 12, u)), V(lerp(1, 3, u), 1.8, 1)],
      update(t) { rg.userData.set(t, t > 2.9 && t < 7.8 ? 1 : 0); rg.visible = t > 2.9; k.userData.eyes.forEach(e => e.position.y = 2.53 + (t > 3 ? .04 : 0)); k.rotation.z = t > 2.9 && t < 7.8 ? Math.sin(t * 20) * .03 : 0;
        others.forEach((o, i) => { o.rotation.y = t > 4 + i * .5 ? lerp(0, (i - 1) * .4 + .6, sstep(4 + i * .5, 4.6 + i * .5, t)) : 0; }); } });
  }

  // ---------- 1 · not only when hungry ----------
  { const g = new THREE.Group(); lights(g); const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), T('#ffd6e0')); fl.rotation.x = -Math.PI / 2; g.add(fl);
    const k1 = kid(), k2 = kid('#ffb86b'); k1.position.set(-3.5, 0, 0); k2.position.set(3.5, 0, 0); g.add(k1, k2);
    const p1 = plateToon(false), p2 = plateToon(true); p1.position.set(-3.5, .1, 2.2); p2.position.set(3.5, .1, 2.2); g.add(p1, p2);
    const r1 = rings(3), r2 = rings(3); r1.position.set(-2.9, 1.45, 1.1); r2.position.set(4.1, 1.45, 1.1); g.add(r1, r2);
    scenes.push({ group: g, bg: () => BG('#ffe6ee', '#f39ab4'),
      labels: [{ html: 'Con hambre', p: V(-3.5, -.4, 2.4), t: .5, size: 40 }, { html: 'Después de comer', p: V(3.5, -.4, 2.4), t: 4.1, size: 40 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 6.9) / 2.2, 0, 1)); return [V(lerp(0, 3.5, k), lerp(4, 1.6, k), lerp(14, 3.2, k)), V(lerp(0, 3.5, k), lerp(1.8, 1.45, k), lerp(0, 1, k))]; },
      update(t) { r1.userData.set(t, t > .4 ? 1 : 0); r2.userData.set(t, t > 4.0 ? 1 : 0); r1.visible = t > .4; r2.visible = t > 4.0; const kk = popS(4.0, t); k2.visible = p2.visible = kk > .001; k2.scale.setScalar(Math.max(.001, kk)); p2.scale.setScalar(Math.max(.001, kk)); } });
  }

  // ---------- 2 · the tube and its waves (peristalsis) ----------
  { const g = new THREE.Group(); lights(g); const curve = new THREE.CatmullRomCurve3([V(-9, 2.5, 0), V(-5, 3.2, -.5), V(-1, 1.2, 0), V(3, 2.6, .5), V(7, 1.0, 0), V(10, 2.0, 0)]);
    const tube = gut(curve, 1.15); g.add(tube);
    const items = []; const kinds = [['#ffcf4a', .45], ['#5fd38a', .4], ['#ffcf4a', .35], ['bubble', .32], ['#6fb8ff', .3], ['bubble', .28], ['#ffcf4a', .4], ['bubble', .3]]; kinds.forEach(([c, r], i) => { const o = c === 'bubble' ? bubble(r) : blob(c, r); o.userData.off = i / kinds.length; g.add(o); items.push(o); });
    scenes.push({ group: g, step: ['1', 'El movimiento'], bg: () => BG('#ffe9c8', '#ff9f7a'),
      labels: [{ html: 'Estómago', p: V(-5, 5.4, -.5), t: 2.6, t1: 6.2, size: 40 }, { html: 'Intestinos', p: V(5, 4.8, .5), t: 3.6, t1: 6.2, size: 40 }, { html: 'Músculos', p: V(-1, -.7, 0), t: 6.2, t1: 9.5, size: 40 },
        { html: 'Comida', p: () => items[0].position.clone().add(V(0, 1.6, 0)), t: 9.8, t1: 13.2, size: 34 }, { html: 'Aire', p: () => items[3].position.clone().add(V(0, 1.6, 0)), t: 11.6, t1: 13.2, size: 34 }, { html: 'Peristaltismo', p: V(0, 5.8, 0), t: 13.5, size: 60 }],
      cam: (t, u) => [V(lerp(-2, 2, u), lerp(3.2, 2.6, u), lerp(17, 15, u)), V(lerp(-1, 1, u), 2.0, 0)],
      update(t) { const c1 = ((t - 5.8) * .12) % 1.2 - .1, c2 = c1 - .45; tube.userData.set(u => t > 5.8 ? Math.min(wave(u, c1), wave(u, c2)) : 1);
        items.forEach((o, i) => { const vis = t > 8.4; o.visible = vis; const uu = clamp(((t - 8.4) * .085 + o.userData.off * .9) % 1, .02, .98); const p = curve.getPointAt(uu); o.position.copy(p).add(V(0, Math.sin(i * 2.1) * .3, Math.cos(i * 1.3) * .3)); o.rotation.set(t + i, t * .7, 0); }); } });
  }

  // ---------- 3 · the noise: borborygmi ----------
  { const g = new THREE.Group(); lights(g); const curve = new THREE.CatmullRomCurve3([V(-12, 0, 0), V(-4, .8, 0), V(4, -.6, 0), V(12, .2, 0)]); const tube = gut(curve, 2.2, 200, 32, '#ff8fa3'); g.add(tube);
    const bub = []; for (let i = 0; i < 16; i++) { const b = bubble(.25 + rnd() * .35); b.userData = { o: rnd(), y: (rnd() - .5) * 2.4, z: (rnd() - .5) * 2 }; g.add(b); bub.push(b); }
    const liq = []; for (let i = 0; i < 8; i++) { const b = blob('#7fc8ff', .35 + rnd() * .2); b.userData = { o: rnd(), y: -1.2 + rnd() * .6, z: (rnd() - .5) * 2 }; g.add(b); liq.push(b); }
    const rg = []; for (let i = 0; i < 3; i++) { const r = rings(3, ['#ffcf4a', '#5b7cff', '#ff5d8f'][i]); r.scale.setScalar(1.6); r.position.set(-5 + i * 5, 3.2, 1); g.add(r); rg.push(r); }
    scenes.push({ group: g, step: ['2', 'El ruido'], bg: () => BG('#ffe0ea', '#e8708f'),
      labels: [{ html: 'Líquidos', p: V(-3, -3.2, 1), t: 2.5, t1: 8, size: 36 }, { html: 'Gases', p: V(3, 3.3, 1), t: 4.2, t1: 8, size: 36 }, { html: comic('¡GLUG!', '#5b7cff'), p: V(-5, 4.8, 1), t: 6.2, box: false, size: 72 }, { html: comic('¡BRRR!', '#ffcf4a'), p: V(4.5, 5.0, 1), t: 7.0, box: false, size: 72 }, { html: 'Borborigmos', p: V(0, -4.6, 1), t: 10.5, size: 64 }],
      cam: (t, u) => [V(lerp(-1.5, 1.5, u), lerp(1, 1.4, u), lerp(14, 13, u)), V(0, .3, 0)],
      update(t) { const c = ((t * .25) % 1.3) - .15; tube.userData.set(u => wave(u, c, .08, .35)); bub.forEach((b, i) => { const x = -11 + (((t * .9 + b.userData.o * 22) % 22)); const p = curve.getPoint(clamp((x + 12) / 24, 0, 1)); b.position.set(x, p.y + b.userData.y * .6 + Math.sin(t * 3 + i) * .1, b.userData.z); b.scale.setScalar(1 + .15 * Math.sin(t * 6 + i)); });
        liq.forEach((b, i) => { const x = -11 + (((t * .7 + b.userData.o * 22) % 22)); const p = curve.getPoint(clamp((x + 12) / 24, 0, 1)); b.position.set(x, p.y + b.userData.y, b.userData.z); });
        rg.forEach((r, i) => { r.visible = t > 5.9; r.userData.set(t + i * .3, 1, 1.4); }); } });
  }

  // ---------- 4 · hunger: hours pass, sweeping waves, louder ----------
  { const g = new THREE.Group(); lights(g); const ck = clockToon(1.3); ck.position.set(-7.5, 4.2, 0); g.add(ck);
    const curve = new THREE.CatmullRomCurve3([V(-9, 0, 0), V(-3, .6, 0), V(3, -.4, 0), V(9, .2, 0)]); const tube = gut(curve, 1.6, 200, 28); tube.position.y = 0; g.add(tube);
    const crumbs = []; for (let i = 0; i < 10; i++) { const c = blob('#ffcf4a', .18 + rnd() * .1); c.userData.o = rnd(); g.add(c); crumbs.push(c); }
    const big = rings(4, '#ff5d8f'); big.scale.setScalar(2.4); big.position.set(4, 3.0, 1); g.add(big);
    const meter = []; for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.45, 1, .45), T(i < 4 ? '#5fd38a' : '#ff5d5d')); b.position.set(6 + i * .6, 3.6, 0); g.add(outline(b, .03)); meter.push(b); }
    scenes.push({ group: g, step: ['3', 'El hambre'], bg: () => BG('#e8ecff', '#8a9bff'),
      labels: [{ html: 'Varias horas sin comer', p: V(-7.5, 1.9, 0), t: 3.0, t1: 7.4, size: 36 }, { html: 'Ondas que limpian', p: V(0, 3.2, 0), t: 7.7, t1: 10.9, size: 40 }, { html: 'Casi vacío', p: V(0, -2.6, 0), t: 11.0, t1: 13.7, size: 40 }, { html: 'Más fuerte', p: V(7.5, 5.5, 0), t: 16.2, size: 44 }],
      cam: (t, u) => [V(lerp(-2, 1.5, u), lerp(2.5, 2.2, u), lerp(17, 16, u)), V(lerp(-1, 1, u), 1.3, 0)],
      update(t) { ck.userData.mh.rotation.z = -Math.max(0, t - 2.8) * 6; ck.userData.hh.rotation.z = -Math.max(0, t - 2.8) * .5; ck.scale.setScalar(Math.max(.001, popS(.3, t)));
        const c = ((t - 7.3) * .3) % 1.2 - .1; tube.userData.set(u => t > 7.3 ? wave(u, c, .07, .6) : 1);
        crumbs.forEach((cr, i) => { const swept = clamp((t - 7.4) * .3 - cr.userData.o * .3, 0, 1); const x = lerp(-7 + cr.userData.o * 12, 10, ease(swept)); const p = curve.getPoint(clamp((x + 9) / 18, 0, 1)); cr.position.set(x, p.y - .9, (i % 3 - 1) * .4); cr.visible = x < 9.5; });
        big.visible = t > 13.6; big.userData.set(t, 1, 1.1); meter.forEach((b, i) => { const h = sstep(13.8 + i * .3, 14.3 + i * .3, t); b.visible = h > .01; b.scale.y = Math.max(.01, h * (.6 + i * .3)); b.position.y = 3.2 + b.scale.y / 2; }); } });
  }

  // ---------- 5 · doctors listen: it should sound ----------
  { const g = new THREE.Group(); lights(g); const k = kid('#ffb86b'); k.position.set(-2, 0, 0); g.add(k); const st = stetho(); st.position.set(-1.6, 1.45, 1.2); st.rotation.y = -.3; g.add(st);
    const panel = rbox(6, 3, .2, .3, T('#2b1a3a')); panel.position.set(4.6, 2.6, -.5); g.add(panel);
    const pts = []; for (let i = 0; i <= 200; i++) pts.push(V(1.9 + i / 200 * 5.4, 2.6, -.35)); const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#5fd38a', linewidth: 2 })); g.add(line);
    const thick = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, .05, 6), MB('#5fd38a')); g.add(thick);
    const ok = new THREE.Mesh(new THREE.TorusGeometry(.5, .1, 10, 32), MB('#5fd38a')); ok.position.set(7.0, 4.6, -.3); g.add(ok); const ck = text3d('✓'.replace('✓', 'OK'), .35, .05, MB('#5fd38a')); ck.position.set(7.0, 4.6, -.3); g.add(ck);
    const rg = rings(3, '#ff5d8f'); rg.position.set(-1.2, 1.45, 1.4); g.add(rg);
    scenes.push({ group: g, step: ['DATO', 'Suena todo el día'], bg: () => BG('#d8f7ff', '#59b8e0'),
      labels: [{ html: 'Estetoscopio', p: V(-1.6, -.5, 1.5), t: 6.2, t1: 11, size: 36 }, { html: 'Funciona bien', p: V(4.6, .6, 0), t: 10.4, size: 40 }],
      cam: (t, u) => [V(lerp(-1, 2, u), lerp(3.2, 3, u), lerp(13, 12, u)), V(lerp(.5, 2, u), 2.3, 0)],
      update(t) { rg.visible = t > 3; rg.userData.set(t, 1, 1.2); st.visible = t > 5.8; st.scale.setScalar(Math.max(.001, popS(5.8, t)));
        const P = thick.geometry; P.dispose(); const np = []; for (let i = 0; i <= 120; i++) { const x = i / 120; const amp = t > 7.5 ? (Math.sin(x * 40 + t * 8) * .3 + Math.sin(x * 13 - t * 5) * .25) * Math.exp(-(((x - ((t * .35) % 1.2)) / .18) ** 2)) * 2 : 0; np.push(V(1.9 + x * 5.4, 2.6 + amp, -.3)); } thick.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(np), 120, .05, 6); line.visible = false;
        const kk = popS(10.2, t); ok.visible = ck.visible = kk > .001; ok.scale.setScalar(Math.max(.001, kk)); ck.scale.setScalar(Math.max(.001, kk)); } });
  }

  // ---------- 6 · tips ----------
  { const g = new THREE.Group(); lights(g); const ck = clockToon(1.1); ck.position.set(-5, 2.4, 0); g.add(ck);
    const fork = new THREE.Group(); { const h = new THREE.Mesh(new THREE.BoxGeometry(.18, 2.2, .1), T('#c8d0e0')); fork.add(h); for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.08, .7, .08), T('#c8d0e0')); p.position.set(-.18 + i * .18, 1.4, 0); fork.add(p); } } fork.position.set(0, 2.4, 0); fork.scale.setScalar(1.5); outline(fork, .03); g.add(fork);
    const bubs = []; for (let i = 0; i < 6; i++) { const b = bubble(.3); b.position.set(4.2 + (i % 3) * .8, 1.5 + Math.floor(i / 3) * .9, 0); g.add(b); bubs.push(b); }
    scenes.push({ group: g, step: ['CONSEJO', 'Para que suene menos'], bg: () => BG('#fff4c8', '#f2c14a'),
      labels: [{ html: 'Come a tus horas', p: V(-5, .6, 0), t: 2.5, size: 38 }, { html: 'Mastica despacio', p: V(0, .6, 0), t: 3.9, size: 38 }, { html: 'Traga menos aire', p: V(5, .6, 0), t: 5.8, size: 38 }],
      cam: (t, u) => [V(0, 2.6, 13), V(0, 2.2, 0)],
      update(t) { [ck, fork].forEach((o, i) => { const kk = popS([2.4, 3.8][i], t); o.visible = kk > .001; o.scale.setScalar(Math.max(.001, kk)); }); fork.rotation.z = Math.sin(t * 6) * .15; ck.userData.mh.rotation.z = -t;
        bubs.forEach((b, i) => { const kk = popS(5.6, t); b.visible = kk > .001 && !(i > 1 && t > 6.4 + i * .1); b.scale.setScalar(Math.max(.001, kk)); }); } });
  }

  // ---------- 7 · question: fizzy drinks ----------
  { const g = new THREE.Group(); lights(g); const cn = can(); cn.position.set(-2.5, 0, 0); g.add(cn); const bubs = []; for (let i = 0; i < 18; i++) { const b = bubble(.12 + rnd() * .14); b.userData.o = rnd(); g.add(b); bubs.push(b); }
    const q = text3d('?', 2, .45, T('#ffcf4a')); q.position.set(3, 2.6, 0); g.add(outline(q, .05));
    scenes.push({ group: g, bg: () => BG('#ffe6ee', '#f39ab4'), cam: (t, u) => [V(lerp(-1, 1, u), 2.8, 11), V(.2, 2.2, 0)],
      update(t) { bubs.forEach((b, i) => { const a = (t * .35 + b.userData.o) % 1; b.position.set(-2.5 + Math.sin(i * 2 + t) * .5, 2.4 + a * 3.5, Math.cos(i) * .3); b.visible = t > 2.3; }); const k = popS(5.6, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t) * .4; } });
  }

  // ---------- 8 · closing ----------
  { const g = new THREE.Group(); lights(g); const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), T('#9fe3d0')); fl.rotation.x = -Math.PI / 2; g.add(fl); const k = kid(); k.position.set(0, 0, 0); g.add(k); const rg = rings(3, '#5fd38a'); rg.position.set(.6, 1.45, 1.1); g.add(rg);
    scenes.push({ group: g, bg: () => BG('#c8f3e8', '#6cc7b4'), cam: (t, u) => [V(lerp(-1, 1, u), lerp(2.5, 3.5, u), lerp(8, 11, u)), V(0, 2.4, 0)], update(t) { rg.userData.set(t, 1, .8); k.position.y = Math.abs(Math.sin(t * 2.4)) * .15; } });
  }

  return {
    theme: 'b4', fonts: ['900 60px "Fira Sans"', 'italic 900 60px "Fira Sans"'],
    css: `body.b4{--tfont:'Fira Sans';--chip:#2b1a3a;--chipt:#ffcf4a;--stepbg:#2b1a3a;--stept:#ffcf4a;--tcol:#fff;--bar:#2b1a3a;--lblbg:#2b1a3a;--lblfont:'Fira Sans';--accent:#ffcf4a}
      body.b4 #titlecard .t{font-weight:900;font-size:104px;-webkit-text-stroke:5px #2b1a3a;paint-order:stroke;text-shadow:8px 8px 0 #ff5d8f;transform:rotate(-2deg);transform-origin:left}
      body.b4 #titlecard.tc-plain{top:250px} body.b4 #stept{-webkit-text-stroke:3px #2b1a3a;paint-order:stroke;text-shadow:4px 4px 0 #ff5d8f}
      body.b4 .lbl.box{border:3px solid #fff;box-shadow:5px 5px 0 rgba(43,26,58,.35)} body.b4 .lbl.rot{transform:translate(-50%,-50%) rotate(-8deg)}
      body.b4 #tagline span{font-weight:900;font-size:78px;-webkit-text-stroke:4px #2b1a3a;paint-order:stroke;text-shadow:6px 6px 0 #ff5d8f}`,
    title: { chip: 'CIENCIAS NATURALES', text: '¿Por qué me suena<br>el estómago?', layout: 'plain', hold: 5.4 },
    tagline: 'Ese ruido no es un problema:<br>es tu cuerpo trabajando.', scenes };
}
