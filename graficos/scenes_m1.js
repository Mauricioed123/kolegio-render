// M01 · ¿Por qué se calienta el celular? — "thermal tech" style: dark studio, premium PBR objects, false-color heat palette
export default async function (A) {
  const { THREE, scene, envTex, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, M, MB, rbox, shadows, text3d, glowTex, sprite } = A;
  scene.environment = envTex;
  const HEAT = ['#10153a', '#3b1d8f', '#a01f8a', '#e8352b', '#ff9a1f', '#fff3a0'].map(c => new THREE.Color(c));
  const heatCol = h => { h = clamp(h, 0, 1) * 5; const i = Math.min(4, Math.floor(h)); return HEAT[i].clone().lerp(HEAT[i + 1], h - i); };
  const css = c => '#' + c.getHexString();
  const GT = glowTex();
  const BG = (a, b, c = 'rgba(255,140,60,.10)') => `radial-gradient(ellipse at 70% 15%, ${c} 0%, transparent 55%), radial-gradient(ellipse at 50% 55%, ${a} 0%, ${b} 90%)`;
  const studio = (g, key = '#ffffff', ki = 2.2, amb = .35) => { g.add(new THREE.AmbientLight('#b8c4ff', amb)); const d = new THREE.DirectionalLight(key, ki); d.position.set(-5, 8, 7); g.add(d); const r = new THREE.DirectionalLight('#ff8a4a', .9); r.position.set(6, 3, -4); g.add(r); return d; };
  const pop = (o, t0, t) => { const k = popS(t0, t); o.visible = k > .001; o.scale.setScalar(Math.max(.001, k)); return k; };

  // ---------- textures ----------
  function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, g: c.getContext('2d'), t }; }
  function gameTex() { const T = canvasTex(256, 512); T.draw = (tm, dim = 1) => { const g = T.g; const sky = g.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, '#1a0f3d'); sky.addColorStop(.45, '#5a2a8a'); sky.addColorStop(.46, '#0e1a2a'); sky.addColorStop(1, '#091019'); g.fillStyle = sky; g.fillRect(0, 0, 256, 512);
      g.fillStyle = '#ff7a3a'; g.beginPath(); g.arc(128, 215, 46, Math.PI, 0); g.fill();
      g.strokeStyle = '#3ff0ff'; g.lineWidth = 3; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(128 + i * 6, 236); g.lineTo(128 + i * 60, 512); g.stroke(); }
      for (let k = 0; k < 9; k++) { const z = ((k / 9 + tm * .9) % 1); const y = 236 + Math.pow(z, 2.2) * 276; g.globalAlpha = z; g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } g.globalAlpha = 1;
      const cx = 128 + Math.sin(tm * 2.3) * 40; g.fillStyle = '#ff3a6a'; g.fillRect(cx - 24, 420, 48, 34); g.fillStyle = '#ffd04a'; g.fillRect(cx - 18, 410, 36, 14); g.fillStyle = '#fff'; g.fillRect(cx - 20, 448, 10, 6); g.fillRect(cx + 10, 448, 10, 6);
      g.fillStyle = '#fff'; g.font = 'bold 26px Fira Sans'; g.fillText(String(Math.floor(tm * 137) % 100000).padStart(5, '0'), 14, 40);
      if (dim < 1) { g.fillStyle = `rgba(0,0,0,${1 - dim})`; g.fillRect(0, 0, 256, 512); } T.t.needsUpdate = true; }; return T; }
  function heatTex() { const T = canvasTex(128, 256); T.draw = (I, cx = 64, cy = 70) => { const g = T.g; g.fillStyle = css(heatCol(.12 + .3 * I)); g.fillRect(0, 0, 128, 256);
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 190); for (let k = 0; k <= 5; k++) gr.addColorStop(k / 5, css(heatCol((.12 + .3 * I) + (1 - k / 5) * .75 * I))); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
      const g2 = g.createRadialGradient(64, 205, 0, 64, 205, 70); g2.addColorStop(0, css(heatCol(.25 + .55 * I)).replace(/^#/, '#') ); g2.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = .7; g.fillStyle = g2; g.fillRect(0, 0, 128, 256); g.globalAlpha = 1; T.t.needsUpdate = true; }; return T; }
  function textTex(w, h, draw) { const T = canvasTex(w, h); draw(T.g, w, h); T.t.needsUpdate = true; return T.t; }

  // ---------- builders ----------
  function phone(o = {}) { const g = new THREE.Group(); const body = rbox(1.62, 3.32, .17, .24, M(o.col || '#1c2130', { metalness: .7, roughness: .3 })); g.add(body);
    const gt = o.game ? gameTex() : null; const scrMat = MB('#ffffff', { map: gt ? gt.t : null, color: gt ? '#ffffff' : '#0b1220' });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 3.16), scrMat); scr.position.z = .132; g.add(scr);
    const ht = heatTex(); ht.draw(0); const hm = MB('#ffffff', { map: ht.t, transparent: true, opacity: 0, depthWrite: false });
    const hs = rbox(1.66, 3.36, .2, .25, hm); hs.renderOrder = 2; hs.scale.set(1,1,1.08); g.add(hs);
    const cam = rbox(.55, .55, .06, .14, M('#11141c', { metalness: .6, roughness: .25 })); cam.position.set(-.42, 1.2, -.11); g.add(cam);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .05, 24), M('#05060a', { metalness: .9, roughness: .1 })); lens.rotation.x = Math.PI / 2; lens.position.set(-.42, 1.2, -.15); g.add(lens);
    g.userData = { scr, scrMat, gt, ht, hm, heat: -1 };
    g.userData.setHeat = (I, op) => { if (Math.abs(I - g.userData.heat) > .004) { ht.draw(I); g.userData.heat = I; } hm.opacity = (o.full ? op : op * .62); };
    return g; }
  function heatPuffs(n, spread = .7, col = '#ff7a2a') { const g = new THREE.Group(); const ps = []; for (let i = 0; i < n; i++) { const s = sprite(GT, col, .6, 0); s.userData = { o: rnd(), x: (rnd() - .5) * spread * 2, z: (rnd() - .5) * spread }; g.add(s); ps.push(s); }
    g.userData.set = (t, I, h = 2.2) => ps.forEach((s, i) => { const a = (t * .45 + s.userData.o) % 1; s.position.set(s.userData.x + Math.sin(t * 2 + i) * .12 * a, a * h, s.userData.z); s.material.opacity = I * Math.sin(Math.PI * a) * .55; s.scale.setScalar(.35 + a * .9); }); return g; }
  function rings(n, col) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .03, 8, 64), MB(col, { transparent: true, depthWrite: false })); g.add(r); }
    g.userData.set = (t, on, sp = .8, amp = 1) => g.children.forEach((r, i) => { const k = (t * sp + i / n) % 1; r.scale.setScalar(.3 + k * 2.4 * amp); r.material.opacity = on * (1 - k) * .9; }); return g; }
  function chip(s = 1) { const g = new THREE.Group(); const b = rbox(3 * s, 3 * s, .35 * s, .12 * s, M('#14161c', { roughness: .5, metalness: .3 })); g.add(b);
    const lid = rbox(2.3 * s, 2.3 * s, .12 * s, .1 * s, M('#b9c0cc', { metalness: .95, roughness: .25, transparent: true })); lid.position.z = .22 * s; g.add(lid);
    const pinM = M('#d8b25a', { metalness: 1, roughness: .3 }); for (let k = 0; k < 4; k++) for (let i = 0; i < 12; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.1 * s, .3 * s, .04 * s), pinM); const off = (-1.32 + i * .24) * s; const r = 1.62 * s; const [x, y, rz] = [[off, r, 0], [off, -r, 0], [r, off, Math.PI / 2], [-r, off, Math.PI / 2]][k]; p.position.set(x, y, -.1 * s); p.rotation.z = rz; g.add(p); }
    g.userData.lid = lid; return g; }
  function battery3d(w = 2.2, h = 3.2, d = .5) { const g = new THREE.Group(); const b = rbox(w, h, d, .14, M('#2b3a55', { metalness: .5, roughness: .35 })); g.add(b);
    const tex = textTex(256, 384, (c, W, H) => { c.fillStyle = '#2b3a55'; c.fillRect(0, 0, W, H); c.fillStyle = '#3ee08a'; c.font = '900 64px Fira Sans'; c.textAlign = 'center'; c.fillText('Li-ion', W / 2, H / 2 - 10); c.font = '700 34px Fira Sans'; c.fillStyle = '#c8d4ea'; c.fillText('3,85 V', W / 2, H / 2 + 44); c.strokeStyle = '#3ee08a'; c.lineWidth = 8; c.strokeRect(24, 24, W - 48, H - 48); });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w * .9, h * .9), new THREE.MeshStandardMaterial({ map: tex, roughness: .5 })); f.position.z = d / 2 + .045; g.add(f);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(.5, .25, .08), M('#c8ccd4', { metalness: 1, roughness: .3 })); tab.position.set(0, h / 2 + .1, 0); g.add(tab); return g; }
  function bubble3d(col = '#4d64f0') { const g = new THREE.Group(); const b = rbox(2, 1.2, .35, .5, M(col, { roughness: .4 })); g.add(b); const tail = new THREE.Mesh(new THREE.ConeGeometry(.22, .5, 3), M(col, { roughness: .4 })); tail.position.set(-.6, -.75, 0); tail.rotation.z = .5; g.add(tail);
    for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.12, 14, 10), MB('#ffffff')); d.position.set(-.45 + i * .45, 0, .22); g.add(d); } return g; }
  function bar3d(col) { const g = new THREE.Group(); const back = rbox(.9, 3.2, .2, .2, M('#1a2030', { roughness: .6 })); back.position.y = 1.6; g.add(back); const fill = new THREE.Mesh(new THREE.BoxGeometry(.62, 1, .26), MB(col)); fill.geometry.translate(0, .5, 0); fill.position.set(0, .14, .08); g.add(fill); g.userData.set = h => { fill.scale.y = Math.max(.001, h * 2.9); }; return g; }
  function cross(col = '#ff3b3b') { const g = new THREE.Group(); [1, -1].forEach(s => { const b = rbox(1.5, .32, .2, .14, MB(col)); b.rotation.z = s * Math.PI / 4; g.add(b); }); return g; }
  function bolt(col = '#ffd84a') { const s = new THREE.Shape(); s.moveTo(.1, 1); s.lineTo(-.45, -.1); s.lineTo(-.02, -.1); s.lineTo(-.15, -1); s.lineTo(.45, .2); s.lineTo(.02, .2); s.lineTo(.1, 1); const geo = new THREE.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelSize: .03, bevelThickness: .03 }); geo.center(); return new THREE.Mesh(geo, MB(col)); }
  function batteryIcon(col = '#3ee08a') { const g = new THREE.Group(); const sh = rbox(2.4, 1.1, .2, .2, M('#e9edf5', { roughness: .4 })); g.add(sh); const in_ = rbox(2.16, .86, .22, .14, MB('#0e1424')); g.add(in_); const tip = rbox(.2, .45, .2, .06, M('#e9edf5')); tip.position.x = 1.32; g.add(tip);
    const fill = new THREE.Mesh(new THREE.BoxGeometry(1, .7, .26), MB(col)); fill.geometry.translate(.5, 0, 0); fill.position.x = -1; g.add(fill); g.userData.set = (lv, c) => { fill.scale.x = Math.max(.001, lv * 2); if (c) fill.material.color.set(c); }; return g; }

  const scenes = [];
  const smokeMat = c => new THREE.SpriteMaterial({ map: GT, color: c, transparent: true, opacity: 0, depthWrite: false });
  function smoke(n, col = '#8a8f99', h = 3, spread = .5) { const g = new THREE.Group(); const ps = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(smokeMat(col)); s.userData = { o: rnd(), x: (rnd() - .5) * spread, z: (rnd() - .5) * spread }; g.add(s); ps.push(s); }
    g.userData.set = (t, I) => ps.forEach((s, i) => { const a = (t * .35 + s.userData.o) % 1; s.position.set(s.userData.x + Math.sin(t + i) * .3 * a, a * h, s.userData.z); s.material.opacity = Math.min(1, I) * Math.sin(Math.PI * a) * .75; s.scale.setScalar(.4 + a * 2.2); }); return g; }
  function flames(n, spread = .6, h = 1.6) { const g = new THREE.Group(); const ps = []; for (let i = 0; i < n; i++) { const s = sprite(GT, '#ff6a1a', .8, 0); s.userData = { o: rnd(), x: (rnd() - .5) * spread }; g.add(s); ps.push(s); }
    g.userData.set = (t, I) => ps.forEach((s, i) => { const a = (t * 1.3 + s.userData.o) % 1; s.position.set(s.userData.x * (1 - a * .6), a * h, 0); s.material.color.copy(heatCol(1 - a * .45)); s.material.opacity = I * (1 - a) * .9; s.scale.setScalar((.9 - a * .5) * (.8 + I * .4)); }); return g; }
  function powerTex() { return textTex(256, 512, (c, W, H) => { c.fillStyle = '#05070c'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.arc(W / 2, H / 2, 46, -Math.PI / 2 + .6, Math.PI * 1.5 - .6); c.stroke(); c.beginPath(); c.moveTo(W / 2, H / 2 - 62); c.lineTo(W / 2, H / 2 - 8); c.stroke(); }); }
  function layerStack(w = 6, d = 3.4) { const g = new THREE.Group(); const pos = new THREE.Mesh(new THREE.BoxGeometry(w, .32, d), M('#d9773f', { metalness: .7, roughness: .35 })); const neg = new THREE.Mesh(new THREE.BoxGeometry(w, .32, d), M('#3a3f4a', { metalness: .4, roughness: .5 }));
    const sep = new THREE.Mesh(new THREE.BoxGeometry(w * 1.02, .06, d * 1.02), M('#eef3ff', { roughness: .4, transparent: true, opacity: .92 })); g.add(pos, sep, neg); g.userData = { pos, neg, sep }; g.userData.set = gap => { pos.position.y = .19 + gap; neg.position.y = -.19 - gap; }; g.userData.set(0); return g; }

  // ---------- 0 · the plane: a phone starts smoking ----------
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#ffe6c8', .7)); const d = new THREE.DirectionalLight('#ffffff', 1.0); d.position.set(2, 6, 4); g.add(d);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 40), M('#3a4560', { roughness: .95 })); floor.rotation.x = -Math.PI / 2; g.add(floor);
    const aisle = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 40), M('#5a3a4a', { roughness: .95 })); aisle.rotation.x = -Math.PI / 2; aisle.position.y = .005; g.add(aisle);
    const wallM = M('#e9e6e0', { roughness: .7 }); [-3, 3].forEach(x => { const w = new THREE.Mesh(new THREE.PlaneGeometry(40, 3.4), wallM); w.rotation.y = -Math.sign(x) * Math.PI / 2; w.position.set(x, 1.7, -6); g.add(w); for (let k = 0; k < 14; k++) { const win = rbox(.38, .55, .04, .16, MB('#bfe3ff')); win.position.set(x - Math.sign(x) * .03, 1.75, 6 - k * 1.45); win.rotation.y = -Math.sign(x) * Math.PI / 2; g.add(win); } });
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(6, 40), M('#f2f0ea', { roughness: .8 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.2, -6); g.add(ceil);
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(.25, 40), MB('#fff6e0')); strip.rotation.x = Math.PI / 2; strip.position.set(0, 3.19, -6); g.add(strip);
    const seatM = M('#24356a', { roughness: .8 }), headM = M('#e8e8f0', { roughness: .8 });
    for (let k = 0; k < 14; k++) for (const x of [-2.25, -1.3, 1.3, 2.25]) { const s = new THREE.Group(); const back = rbox(.85, 1.25, .22, .14, seatM); back.position.y = 1.15; back.rotation.x = -.12; s.add(back); const hd = rbox(.6, .25, .05, .08, headM); hd.position.set(0, 1.62, .1); s.add(hd); const cu = rbox(.85, .22, .8, .1, seatM); cu.position.set(0, .55, .38); s.add(cu); if (Math.abs(x) < 2) { const arm = rbox(.14, .1, .8, .04, M('#2a2f3c', { roughness: .6 })); arm.position.set(Math.sign(x) * .48, .84, .35); s.add(arm); } s.position.set(x, 0, 6 - k * 1.45); g.add(s); }
    const ph = phone(); ph.scale.setScalar(.22); g.add(ph); ph.userData.scrMat.color.set('#05070c');
    const burn = new THREE.Mesh(new THREE.CircleGeometry(.5, 32), MB('#140c08', { transparent: true, opacity: 0 })); burn.rotation.x = -Math.PI / 2; burn.position.set(.1, .012, -1.2); g.add(burn);
    const sm = smoke(34, '#33363c', 2.4, .35); g.add(sm); const glow = sprite(GT, '#ff5a1a', 1.2, 0); g.add(glow); const red = new THREE.PointLight('#ff4a1a', 0, 5, 1.5); g.add(red);
    const emerg = []; for (let k = 0; k < 24; k++) for (const x of [-.6, .6]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.08, .03, .3), MB('#ff3030')); e.position.set(x, .02, 7 - k * .9); g.add(e); emerg.push(e); }
    scenes.push({ group: g, bg: () => '#e9e6e0',
      labels: [{ html: 'OCTUBRE DE 2016', screen: [1580, 240], t: .6, t1: 7.4, size: 40 }, { html: '<span style="color:#ff4d4d">¡Evacuación!</span>', screen: [960, 260], t: 17.5, size: 56 }],
      cam: (t, u) => { const k = easeIO(clamp(t / 12, 0, 1)); const s = Math.sin(t * 9) * .01 * sstep(8.5, 9, t); return [V(lerp(.0, .35, k) + s, lerp(1.7, 1.5, k), lerp(8, 1.6, k)), V(lerp(0, .1, k), lerp(1.4, .5, k), lerp(-4, -1.2, k)), 50]; },
      update(t) { const drop = sstep(13.2, 13.9, t); const p = V(lerp(.84, .1, drop), lerp(.9, .03, drop * drop), lerp(-1.0, -1.2, drop)); ph.position.copy(p); ph.rotation.set(-Math.PI / 2, 0, lerp(.3, 1.2, drop));
        const I = sstep(8.5, 10, t); sm.position.copy(p); sm.userData.set(t, I); glow.position.copy(p).add(V(0, .1, 0)); glow.material.opacity = I * (.6 + .3 * Math.sin(t * 17)); red.position.copy(p).add(V(0, .4, 0)); red.intensity = I * 3;
        burn.material.opacity = sstep(14.5, 16.5, t) * .85; burn.scale.setScalar(.3 + sstep(14.5, 16.5, t) * .7);
        emerg.forEach((e, i) => { e.visible = t > 17.3; e.material.color.set(Math.floor(t * 3 + i * .5) % 2 ? '#ff3030' : '#ffffff'); }); strip.material.color.set(t > 17.3 ? (Math.floor(t * 2) % 2 ? '#ff5050' : '#fff6e0') : '#fff6e0'); } });
  }

  // ---------- 1 · the mystery: it was off, and a replacement ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 1.8, .3); const ph = phone(); ph.position.set(-1.6, .2, 0); ph.rotation.y = .2; g.add(ph); ph.userData.scrMat.map = powerTex(); ph.userData.scrMat.color.set('#ffffff'); ph.userData.scrMat.needsUpdate = true;
    const sm = smoke(18, '#7a808a', 2.8, .8); sm.position.set(-1.6, 1.4, 0); g.add(sm);
    const boxT = textTex(512, 512, (c, W, H) => { c.fillStyle = '#f2f3f6'; c.fillRect(0, 0, W, H); c.fillStyle = '#10131b'; c.fillRect(W - 150, 40, 100, 100); c.fillStyle = '#9aa0ad'; c.font = '700 40px Fira Sans'; c.fillText('NOTE', 50, 420); c.fillStyle = '#3ee08a'; c.fillRect(50, 440, 160, 26); });
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.8, .6), [M('#e3e5ea'), M('#e3e5ea'), M('#e3e5ea'), M('#e3e5ea'), new THREE.MeshStandardMaterial({ map: boxT, roughness: .6 }), M('#e3e5ea')]); box.position.set(2.2, -.2, 0); box.rotation.y = -.25; g.add(box);
    scenes.push({ group: g, bg: () => BG('#1d2236', '#07080f'),
      labels: [{ html: 'Apagado', p: V(-1.6, -2.1, 0), t: 1.6, size: 44 }, { html: 'Reemplazo', p: V(2.2, -2.2, 0), t: 4.0, size: 44 }, { html: '■ = reemplazo seguro', p: V(2.6, 1.8, .4), t: 5.6, size: 28 }],
      cam: (t, u) => [V(lerp(-.4, .4, u), .3, lerp(10.5, 9.5, u)), V(.2, .1, 0), 38],
      update(t) { sm.userData.set(t, .7); pop(box, 3.8, t); ph.userData.setHeat(.75, .35); } });
  }

  // ---------- 2 · Galaxy Note 7: banned, recalled… and the heat you know ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 2.0, .35); const grid = new THREE.Group(); g.add(grid);
    const phs = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const p = new THREE.Group(); const m = M('#1c2130', { metalness: .6, roughness: .3, emissive: '#ff3a1a', emissiveIntensity: 0 }); const b = rbox(1.1, 2.2, .12, .16, m); p.add(b); const sc = new THREE.Mesh(new THREE.PlaneGeometry(1, 2.06), MB('#0b1220')); sc.position.z = .09; p.add(sc); p.position.set(-6.4 + i * 1.6, 3.6 - j * 2.6, 0); p.userData = { m, sc, th: rnd() * 5, f: rnd() < .3 }; grid.add(p); phs.push(p); }
    const fl = []; phs.filter(p => p.userData.f).forEach(p => { const f = flames(8, .6, 1.4); f.position.copy(p.position).add(V(0, .6, .3)); grid.add(f); fl.push([f, p]); });
    const ban = new THREE.Group(); { const s = new THREE.Shape(); s.moveTo(0, 1.2); s.lineTo(.18, .4); s.lineTo(1.1, -.1); s.lineTo(1.1, -.3); s.lineTo(.18, -.05); s.lineTo(.12, -.8); s.lineTo(.4, -1.05); s.lineTo(.4, -1.2); s.lineTo(0, -1.05); s.lineTo(-.4, -1.2); s.lineTo(-.4, -1.05); s.lineTo(-.12, -.8); s.lineTo(-.18, -.05); s.lineTo(-1.1, -.3); s.lineTo(-1.1, -.1); s.lineTo(-.18, .4); s.lineTo(0, 1.2);
      const pl = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelSize: .03, bevelThickness: .03 }), MB('#ffffff')); pl.scale.setScalar(1.1); ban.add(pl); const ring = new THREE.Mesh(new THREE.TorusGeometry(1.8, .2, 12, 48), MB('#ff3b3b')); ban.add(ring); const sl = rbox(3.5, .36, .3, .12, MB('#ff3b3b')); sl.rotation.z = -Math.PI / 4; sl.position.z = .25; ban.add(sl); } ban.position.set(0, .6, 2.5); g.add(ban);
    const q = text3d('?', 2.2, .45, M('#ff9a1f', { metalness: .3, roughness: .3, emissive: '#ff5a1a', emissiveIntensity: .35 })); q.position.set(2.6, .4, 0); g.add(q);
    const gph = phone({ game: true }); gph.position.set(-1.0, .3, 0); g.add(gph); const puffs = heatPuffs(20, .8); puffs.position.set(-1.0, 1.6, .4); g.add(puffs);
    scenes.push({ group: g, bg: () => BG('#241a2a', '#08060c'),
      labels: [{ html: 'GALAXY NOTE 7 · 2016', screen: [960, 200], t: .2, t1: 10.8, size: 42 }, { html: 'Prohibido a bordo', p: V(0, -1.9, 2.5), t: 5.8, t1: 8.0, size: 40 }, { html: 'Retirado del mercado', screen: [960, 880], t: 8.2, t1: 10.8, size: 40 }, { html: 'El calor de cuando juegas', p: V(-1.0, -2.3, 0), t: 18.9, size: 36 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 10.6) / 1.2, 0, 1)); return [V(lerp(0, .4, k), lerp(.4, .4, k), lerp(16, 10.5, k)), V(lerp(0, .5, k), lerp(.4, .4, k), 0), 38]; },
      update(t) { const out = sstep(8.2, 10.6, t); grid.visible = out < 1; grid.position.y = -out * 12; phs.forEach(p => { const h = sstep(2.7 + p.userData.th * .5, 3.4 + p.userData.th * .5, t); p.userData.m.emissiveIntensity = h * (p.userData.f ? 1.4 : .5); p.userData.sc.material.color.set(css(new THREE.Color('#0b1220').lerp(heatCol(.6), h * .6))); });
        fl.forEach(([f, p]) => f.userData.set(t, sstep(3.4 + p.userData.th * .5, 4 + p.userData.th * .5, t)));
        const kb = popS(5.5, t) * (1 - sstep(7.8, 8.3, t)); ban.visible = kb > .001; ban.scale.setScalar(Math.max(.001, kb)); ban.rotation.y = Math.sin(t * 2) * .2;
        const kq = popS(11.4, t); q.visible = kq > .001; q.scale.setScalar(Math.max(.001, kq)); q.rotation.y = Math.sin(t) * .4;
        const kg = popS(11.2, t); gph.visible = kg > .001; gph.scale.setScalar(Math.max(.001, kg)); gph.userData.gt.draw(t); const I = sstep(16.3, 20, t); gph.userData.setHeat(I, I * .7); puffs.userData.set(t, I, 1.8); gph.rotation.y = Math.sin(t * .6) * .15; } });
  }

  // ---------- 3 · energy journey (retimed) ----------
  { const T = { cnt: 3.2, app: 5.2, chem: 6.5, elec: 8.3, scr: 10.8, ant: 13.0, cpu: 14.9, heat: 19.6, calor: 21.4, heater: 24.9, hand: 26.9 };
    const g = new THREE.Group(); studio(g, '#ffffff', 2.0, .35);
    const bat = battery3d(2.4, 3.4, .6); bat.position.set(-6.2, 0, 0); g.add(bat);
    const scr = new THREE.Group(); const sp = rbox(2.8, 1.6, .14, .14, M('#1c2130', { metalness: .6, roughness: .3 })); scr.add(sp); const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.4), MB('#0b1220')); sg.position.z = .1; scr.add(sg); scr.position.set(0, 2.7, 0); g.add(scr);
    const ant = new THREE.Group(); const rod = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1.6, 12), M('#c8ccd4', { metalness: 1, roughness: .25 })); ant.add(rod); const ball = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 12), M('#c8ccd4', { metalness: 1, roughness: .25 })); ball.position.y = .85; ant.add(ball); const ar = rings(3, '#45b4ee'); ar.position.y = .85; ar.scale.setScalar(.45); ant.add(ar); g.add(ant);
    const cpu = chip(.55); cpu.position.set(0, -2.6, 0); g.add(cpu); const cpuGlow = sprite(GT, '#ff7a2a', 2.4, 0); cpuGlow.position.set(0, -2.6, .3); g.add(cpuGlow);
    const targets = [V(0, 2.7, .2), V(0, .2, .2), V(0, -2.6, .3)];
    const wires = targets.map(p => new THREE.CatmullRomCurve3([V(-4.9, 0, 0), V(-3.4, p.y * .55, 0), V(-1.7, p.y, 0), V(p.x - 1.3, p.y, 0)]));
    wires.forEach(w => g.add(new THREE.Mesh(new THREE.TubeGeometry(w, 60, .035, 6), M('#4a5266', { metalness: .7, roughness: .4 }))));
    const heatCurves = targets.map((p, i) => new THREE.CatmullRomCurve3([p.clone(), V(1.8, p.y + .4, .2), V(3.8, 2 + i * .2, .2), V(6.0, 3.6 - i * .4, .3)]));
    const N = 90, P = []; for (let i = 0; i < N; i++) { const s = sprite(GT, '#3ee08a', .55, 0); s.userData = { k: i % 3, d: (i / N) * 5.2, d2: (i / N) * 3.6, j: [rnd() - .5, rnd() - .5, rnd() - .5] }; g.add(s); P.push(s); }
    const cG = new THREE.Color('#3ee08a'), cE = new THREE.Color('#ffe04a');
    const heater = new THREE.Group(); for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(.35, .07, 8, 30), MB('#ff5a2a', { transparent: true })); c.position.set(6.0, 1.5 + i * .35, 0); c.rotation.x = Math.PI / 2; heater.add(c); } g.add(heater);
    const hand = new THREE.Group(); { const pm = M('#e8b8a0', { roughness: .7 }); const palm = rbox(1.8, 1.9, .55, .45, pm); hand.add(palm); [-.6, -.2, .2, .6].forEach((x, i) => { const f = new THREE.Mesh(new THREE.CapsuleGeometry(.16, .75 - Math.abs(i - 1.5) * .1, 6, 12), pm); f.position.set(x, 1.35, 0); hand.add(f); }); const th = new THREE.Mesh(new THREE.CapsuleGeometry(.19, .7, 6, 12), pm); th.position.set(-1.05, .2, .1); th.rotation.z = .8; hand.add(th); } hand.position.set(5.8, -2.4, 0); g.add(hand);
    scenes.push({ group: g, step: ['ENERGÍA', 'No se crea ni se destruye'], bg: () => BG('#1a2238', '#070a14'),
      labels: [{ html: 'ENERGÍA TOTAL: <b style="color:#ffe04a">100 %</b>', screen: [960, 190], t: T.cnt, size: 40, cls: 'meter' },
        { html: 'Energía química', p: V(-6.2, -2.3, 0), t: T.chem, t1: T.heat, size: 36 }, { html: 'Electricidad', p: V(-3.0, 1.1, .3), t: T.elec, t1: T.heat, size: 36 },
        { html: 'Pantalla', p: V(1.9, 2.7, 0), t: T.scr, t1: T.heat, size: 34 }, { html: 'Antena', p: V(1.6, .2, 0), t: T.ant, t1: T.heat, size: 34 }, { html: 'Procesador', p: V(2.0, -2.6, 0), t: T.cpu, t1: T.heat, size: 34 },
        { html: '<span style="color:#ff8a3a">Calor</span>', p: V(4.2, 3.9, .3), t: T.calor, size: 52 }, { html: 'Tu mano', p: V(5.8, -4.0, 0), t: T.hand, size: 34 }],
      cam: (t, u) => { const k = easeIO(clamp((t - T.heater + .6) / 2.5, 0, 1)); return [V(lerp(-1.4, .2, u * .6) + k * .6, lerp(.4, .2, u), lerp(15.5, 14.6, u) + k * 1.4), V(lerp(-1.2, .3, sstep(0, T.calor, t)) + k * .4, .2, 0), 38]; },
      update(t) { P.forEach((s, i) => { const ud = s.userData; const appear = sstep(T.app + ud.d * .3, T.app + .5 + ud.d * .3, t); let pos, col, op = appear, sz = .5;
          const pb = clamp((t - T.elec - ud.d) / 2.4, 0, 1), pc = clamp((t - T.heat - ud.d2) / 3.2, 0, 1);
          if (pc > 0) { pos = heatCurves[ud.k].getPointAt(ease(pc)); col = heatCol(.55 + pc * .35); sz = .5 + pc * .5; op = 1 - sstep(.8, 1, pc) * .6; }
          else if (pb >= 1) { const tg = targets[ud.k]; const a = t * 2 + i; pos = tg.clone().add(V(Math.cos(a) * .55, Math.sin(a * 1.3) * .35, Math.sin(a) * .2)); col = cE.clone().lerp(heatCol(.7), sstep(T.heat - 2, T.heat, t) * .5); }
          else if (pb > 0) { pos = wires[ud.k].getPointAt(easeIO(pb)); col = cG.clone().lerp(cE, sstep(0, .25, pb)); }
          else { const a = t * 1.5 + i; pos = V(-6.2 + ud.j[0] * 1.6 + Math.sin(a) * .1, ud.j[1] * 2.6, .45 + ud.j[2] * .1); col = cG; }
          s.position.copy(pos); s.material.color.copy(col); s.material.opacity = op * .95; s.scale.setScalar(sz); });
        const on = sstep(T.scr, T.scr + .7, t); sg.material.color.set(css(new THREE.Color('#0b1220').lerp(new THREE.Color('#5ad0ff'), on))); ar.userData.set(t, sstep(T.ant, T.ant + .5, t), 1); cpuGlow.material.opacity = sstep(T.cpu, T.cpu + 1, t) * .8 + sstep(T.heat, T.heat + 4, t) * .4;
        heater.children.forEach((c, i) => { const k = sstep(T.heater + i * .12, T.heater + .6 + i * .12, t); c.visible = k > 0; c.material.opacity = k; c.material.color.set(css(heatCol(.6 + .3 * Math.sin(t * 3 + i) * .5 + .15))); }); pop(hand, T.hand - .2, t); } });
  }

  // ---------- 4 · inside the battery: the sandwich and the short circuit ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 2.2, .4);
    const bat = battery3d(2.4, 3.4, .5); bat.position.set(0, .4, 0); g.add(bat);
    const st = layerStack(); st.position.set(0, .2, 0); g.add(st); const { pos, neg, sep } = st.userData;
    const ghosts = []; for (let k = 1; k <= 3; k++) { const gs = layerStack(); gs.position.set(0, .2 - k * 1.0, -k * .2); gs.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .25; } }); g.add(gs); ghosts.push(gs); }
    const hole = new THREE.Mesh(new THREE.CircleGeometry(.35, 32), MB('#1a0a06')); hole.rotation.x = -Math.PI / 2; hole.position.set(.6, .231, .2); g.add(hole);
    const flash = sprite(GT, '#fff3a0', 1, 0); flash.position.set(.6, .2, .4); g.add(flash); const flash2 = sprite(GT, '#ff6a1a', 3, 0); flash2.position.copy(flash.position); g.add(flash2);
    const arcs = []; for (let i = 0; i < 6; i++) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 8 }, () => V(0, 0, 0))), new THREE.LineBasicMaterial({ color: '#bfe8ff', transparent: true })); g.add(l); arcs.push(l); }
    scenes.push({ group: g, step: ['POR DENTRO', 'La batería'], bg: () => BG('#1c2236', '#070910'),
      labels: [{ html: 'Batería', p: V(0, -1.8, 0), t: 3.1, t1: 5.8, size: 40 }, { html: 'Como un sándwich', screen: [960, 220], t: 7.9, t1: 16.5, size: 40 },
        { html: 'Capa positiva', p: V(-4.0, 1.4, 0), t: 9.9, t1: 16.5, size: 34 }, { html: 'Capa negativa', p: V(-4.0, -.9, 0), t: 11.2, t1: 16.5, size: 34 }, { html: 'Lámina separadora', p: V(4.3, .25, 0), t: 13.2, t1: 16.5, size: 34 },
        { html: '<span style="color:#ff8a3a">¡Cortocircuito!</span>', screen: [960, 230], t: 22.3, size: 58 }],
      cam: (t, u) => { const a = easeIO(clamp((t - 5.6) / 1.6, 0, 1)), b = easeIO(clamp((t - 16.4) / 1.6, 0, 1)); return [V(lerp(0, 1.5, a) - b * 1.2, lerp(.4, 3.6, a) - b * .8, lerp(9, 10.5, a) - b * 3.8), V(b * .6, lerp(.4, .1, a), b * .2), 38]; },
      update(t) { const ab = sstep(5.6, 6.8, t); bat.visible = ab < 1; bat.position.y = .4 + ab * 6; bat.rotation.y = Math.sin(t * .5) * .2;
        const show = sstep(6.2, 7.4, t); [st, ...ghosts].forEach(x => x.visible = show > 0); st.scale.setScalar(Math.max(.001, show));
        const gap = lerp(1.1, 0, sstep(7.9, 9.4, t)) + sstep(9.6, 10.4, t) * .5 * (1 - sstep(13.6, 14.8, t)); st.userData.set(gap);
        pos.material.emissive = pos.material.emissive || new THREE.Color(); pos.material.emissive.set(t > 9.9 && t < 11.2 ? '#552200' : '#000000'); neg.material.emissive.set(t > 11.2 && t < 12.6 ? '#223355' : '#000000'); sep.material.emissive.set(t > 13.2 && t < 16.5 ? '#3a4a66' : '#000000');
        pos.material.transparent = true; pos.material.opacity = 1 - .65 * sstep(16.3, 16.9, t) * (1 - sstep(21.5, 22.5, t)); hole.visible = t > 16.7; hole.scale.setScalar(sstep(16.7, 17.6, t) + .001);
        const f = sstep(18.1, 18.4, t) * (1 - sstep(19, 21.5, t) * .5); flash.material.opacity = f; flash.scale.setScalar(.6 + f * 1.4 + Math.sin(t * 30) * .1 * f); flash2.material.opacity = sstep(18.1, 19, t) * .7; flash2.scale.setScalar(2 + sstep(20.9, 22.4, t) * 2.5);
        arcs.forEach((l, i) => { const on = t > 18.1; l.visible = on; if (!on) return; const a = l.geometry.attributes.position; for (let k = 0; k < 8; k++) { const r = k / 7 * (1.2 + .4 * Math.sin(t * 13 + i)); const ang = i / 6 * Math.PI * 2 + Math.sin(t * 7 + i * 3) * .4; a.setXYZ(k, .6 + Math.cos(ang) * r + (rnd() - .5) * .12, .2 + (rnd() - .5) * .12, .2 + Math.sin(ang) * r * .6); } a.needsUpdate = true; l.material.opacity = .9 * f; }); } });
  }

  // ---------- 5 · chain reaction (thermal runaway) ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 1.8, .3);
    const loop = new THREE.Mesh(new THREE.TorusGeometry(3.2, .06, 8, 120), MB('#ff9a1f', { transparent: true, opacity: .5 })); loop.position.y = .6; g.add(loop);
    const dots = []; for (let i = 0; i < 16; i++) { const s = sprite(GT, '#ffb02a', .6, 1); g.add(s); dots.push(s); }
    const fl = flames(18, 1.0, 2.0); fl.position.set(-3.2, .0, 0); g.add(fl); const flG = sprite(GT, '#ff5a1a', 2.6, .6); flG.position.set(-3.2, .6, 0); g.add(flG);
    const cb = battery3d(1.3, 1.9, .35); cb.position.set(3.2, .6, 0); g.add(cb); const crack = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.3, .1), MB('#ff4a1a')); crack.position.set(3.25, .6, .25); crack.rotation.z = .4; g.add(crack);
    const ph = phone(); ph.scale.setScalar(.7); ph.position.set(0, .4, 1); g.add(ph); ph.userData.scrMat.map = powerTex(); ph.userData.scrMat.color.set('#ffffff'); ph.userData.scrMat.needsUpdate = true; const pf = flames(20, 1.2, 2.4); pf.position.set(0, .6, 1.3); g.add(pf);
    scenes.push({ group: g, step: ['REACCIÓN EN CADENA', ''], bg: (t) => BG(t > 8 ? '#3a1a1a' : '#1c1a2a', '#080507', 'rgba(255,90,30,.18)'),
      labels: [{ html: 'Calor', p: V(-3.2, -1.3, 0), t: 2.2, size: 42 }, { html: 'Daño', p: V(3.2, -1.3, 0), t: 2.9, size: 42 }, { html: '', screen: [960, 230], t: 8.2, size: 76, cls: 'thermo' }, { html: 'Aunque esté apagado', p: V(0, -2.4, 1), t: 12.3, size: 38 }],
      cam: (t, u) => [V(lerp(-.6, .6, u), lerp(1.2, .8, u), lerp(12, 10.5, u)), V(0, .4, 0), 38],
      update(t) { const sp = .25 + sstep(4, 12, t) * 1.2; dots.forEach((s, i) => { const a = (t * sp + i / 16) * Math.PI * 2; s.position.set(Math.cos(a) * 3.2, .6 + Math.sin(a) * 3.2, 0); s.material.color.copy(heatCol(.55 + .45 * (Math.cos(a) < 0 ? 1 : .5))); s.visible = t > 4.0; });
        fl.userData.set(t, sstep(2, 2.6, t) * (.6 + sstep(4, 12, t) * .6)); flG.material.opacity = sstep(2, 2.6, t) * .6; pop(cb, 2.7, t); crack.visible = t > 3.6; crack.scale.y = sstep(3.6, 5, t) + .001;
        const L = this.lbls[2]; const deg = Math.round(lerp(30, 450, Math.pow(sstep(8.4, 12, t), 1.6))); L.el.innerHTML = `<span style="color:${css(heatCol(.4 + deg / 450 * .6))}">${deg} °C</span>`;
        const kp = popS(12.0, t); ph.visible = kp > .001; ph.scale.setScalar(Math.max(.001, kp) * .7); pf.userData.set(t, sstep(12.4, 13.2, t)); loop.material.opacity = .5 * (1 - sstep(11.8, 12.4, t)); } });
  }

  // ---------- 6 · the investigation: two faults ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 2.2, .4);
    const L = new THREE.Group(); L.position.set(-4.2, 0, 0); g.add(L); const sL = layerStack(4, 2.4); L.add(sL); const caseM = M('#c8ccd4', { metalness: .9, roughness: .3 });
    const wallL = rbox(.25, 2.6, 2.8, .08, caseM), wallR = rbox(.25, 2.6, 2.8, .08, caseM); L.add(wallL, wallR);
    const R = new THREE.Group(); R.position.set(4.2, 0, 0); g.add(R); const sR = layerStack(4, 2.4); R.add(sR); const burr = new THREE.Mesh(new THREE.ConeGeometry(.16, .7, 12), M('#d8dde6', { metalness: 1, roughness: .2 })); burr.position.set(.4, -.1, .3); R.add(burr); const bg2 = sprite(GT, '#ff4a1a', 1.2, 0); bg2.position.set(.4, .3, .5); R.add(bg2);
    const ruler = new THREE.Group(); { const tex = textTex(1024, 128, (c, W, H) => { c.fillStyle = '#f9d64a'; c.fillRect(0, 0, W, H); c.fillStyle = '#14213d'; for (let i = 0; i <= 50; i++) { const x = 12 + i * 20; const h = i % 10 === 0 ? 70 : i % 5 === 0 ? 50 : 32; c.fillRect(x - 2, 0, 4, h); } c.font = '700 30px Fira Sans'; for (let i = 0; i <= 5; i++) c.fillText(i + ' mm', 4 + i * 200, 115); }); const r = new THREE.Mesh(new THREE.BoxGeometry(8, 1, .1), [M('#f9d64a'), M('#f9d64a'), M('#f9d64a'), M('#f9d64a'), new THREE.MeshStandardMaterial({ map: tex }), M('#f9d64a')]); ruler.add(r); } ruler.position.set(0, -2.6, .5); g.add(ruler);
    scenes.push({ group: g, step: ['LA INVESTIGACIÓN', 'Dos fallas distintas'], bg: () => BG('#1c2236', '#070910'),
      labels: [{ html: 'Primeras baterías', p: V(-4.2, 2.2, 0), t: 3.0, size: 36 }, { html: 'Carcasa estrecha', p: V(-4.2, -1.6, 0), t: 4.6, size: 32 }, { html: 'Reemplazo', p: V(4.2, 2.2, 0), t: 7.9, size: 36 }, { html: 'Soldadura defectuosa', p: V(4.2, -1.6, 0), t: 9.2, size: 32 }],
      cam: (t, u) => { const a = easeIO(clamp((t - 2.8) / 1.2, 0, 1)) * (1 - easeIO(clamp((t - 7.6) / 1.2, 0, 1))), b = easeIO(clamp((t - 7.6) / 1.2, 0, 1)) * (1 - easeIO(clamp((t - 13.0) / 1.2, 0, 1))); const x = -4.2 * a + 4.2 * b; return [V(x, 2.6 - (a + b) * .6, 13 - (a + b) * 5.5), V(x, -.2 * (1 - a - b), 0), 38]; },
      update(t) { const sq = sstep(4.4, 6.4, t); wallL.position.x = -2.15 + sq * .25; wallR.position.x = 2.15 - sq * .25; sL.userData.pos.rotation.z = -sq * .06; sL.userData.pos.position.x = -sq * .1; sL.userData.sep.rotation.z = -sq * .05; sL.userData.sep.material.emissive.set(sq > .5 ? '#552200' : '#000000');
        const bp = sstep(9.0, 11.5, t); burr.position.y = -.1 + bp * .32; bg2.material.opacity = sstep(11.0, 11.8, t) * (.6 + .3 * Math.sin(t * 15)); pop(ruler, 13.5, t); } });
  }

  // ---------- 7 · defences (retimed) ----------
  { const T = { lim: 4.1, dial: 6.3, sun: 7.4, chg: 9.6, slow: 11.5, shield: 14.5 };
    const g = new THREE.Group(); studio(g, '#ffffff', 2.0, .35);
    const ph = phone({ game: true }); ph.position.set(0, .4, 0); g.add(ph);
    const th = new THREE.Group(); const glass = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, 4.2, 24, 1, true), M('#dfe8ff', { transparent: true, opacity: .25, roughness: .05, depthWrite: false })); glass.position.y = 2.1; th.add(glass); const bulb = new THREE.Mesh(new THREE.SphereGeometry(.6, 24, 18), MB('#ff3b2b')); th.add(bulb);
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 1, 16), MB('#ff3b2b')); liq.geometry.translate(0, .5, 0); liq.position.y = .4; th.add(liq);
    const lim = new THREE.Mesh(new THREE.BoxGeometry(1.4, .06, .06), MB('#ffffff')); lim.position.y = 3.1; th.add(lim); th.position.set(-4.4, -1.8, 0); g.add(th);
    const dial = new THREE.Group(); const df = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .15, 40), M('#1c2130', { metalness: .4, roughness: .4 })); df.rotation.x = Math.PI / 2; dial.add(df); const arc = new THREE.Mesh(new THREE.TorusGeometry(.78, .07, 8, 40, Math.PI), MB('#ffb02a')); arc.position.z = .09; dial.add(arc); const needle = new THREE.Mesh(new THREE.BoxGeometry(.07, .75, .05), MB('#ffffff')); needle.geometry.translate(0, .37, 0); needle.position.z = .12; dial.add(needle); dial.position.set(4.3, 2.8, 0); g.add(dial);
    const sun = new THREE.Group(); const sc = new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 16), MB('#ffd84a')); sun.add(sc); for (let i = 0; i < 8; i++) { const r = rbox(.12, .4, .1, .05, MB('#ffd84a')); const a = i / 8 * Math.PI * 2; r.position.set(Math.cos(a) * .75, Math.sin(a) * .75, 0); r.rotation.z = a - Math.PI / 2; sun.add(r); } sun.position.set(4.3, .4, 0); g.add(sun);
    const chg = new THREE.Group(); const cb = bolt(); cb.scale.setScalar(.55); cb.position.x = -.45; chg.add(cb); [.25, .6].forEach(x => { const p = rbox(.22, .9, .15, .06, MB('#ffffff')); p.position.x = x; chg.add(p); }); chg.position.set(4.3, -2.0, 0); g.add(chg);
    const shield = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1), new THREE.MeshBasicMaterial({ color: '#5ad0ff', wireframe: true, transparent: true, opacity: .55, toneMapped: false })); shield.position.copy(ph.position); g.add(shield);
    const sh2 = new THREE.Mesh(new THREE.IcosahedronGeometry(2.58, 1), MB('#5ad0ff', { transparent: true, opacity: .08, depthWrite: false })); shield.add(sh2);
    scenes.push({ group: g, step: ['LA BUENA NOTICIA', 'Tiene defensas'], bg: () => BG('#1a1d33', '#06070f'),
      labels: [{ html: 'Límite', p: V(-3.2, 1.3, 0), t: T.lim, size: 32 }, { html: 'Velocidad', p: V(4.3, 4.1, 0), t: T.dial, size: 32 }, { html: 'Brillo', p: V(4.3, -.75, 0), t: T.sun + .2, size: 32 }, { html: 'Carga en pausa', p: V(4.3, -3.15, 0), t: T.chg, size: 32 }, { html: 'Se está cuidando', p: V(0, -2.8, 1), t: T.shield, size: 44 }],
      cam: (t, u) => [V(lerp(-1, .8, u), lerp(.8, .4, u), lerp(13, 12, u)), V(0, .4, 0), 38],
      update(t) { const temp = sstep(.3, T.lim, t) - sstep(T.chg + 1, T.shield + 1, t) * .45; liq.scale.y = .8 + temp * 2.1; ph.userData.setHeat(.4 + temp * .55, sstep(.3, 3, t) * .5 * (1 - sstep(T.shield - 1, T.shield + 1, t)));
        const dim = 1 - sstep(T.sun + .3, T.sun + 1.2, t) * .55; ph.userData.gt.draw(t > T.slow ? Math.floor(t * 3) / 3 : t, dim);
        pop(dial, T.dial - .2, t); needle.rotation.z = lerp(-1.2, 1.1, sstep(T.dial + .3, T.dial + 1.5, t)); pop(sun, T.sun - .2, t); sun.scale.multiplyScalar(lerp(1, .6, sstep(T.sun + .3, T.sun + 1.2, t))); pop(chg, T.chg - .2, t);
        const ks = popS(T.shield - .2, t); shield.visible = ks > .001; shield.scale.setScalar(Math.max(.001, ks)); shield.rotation.set(t * .2, t * .3, 0); ph.rotation.y = Math.sin(t * .6) * .15; } });
  }

  // ---------- 8 · care tips ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 2.2, .4);
    const t1 = new THREE.Group(); { const ph = phone(); ph.rotation.x = -Math.PI / 2 + .2; ph.scale.setScalar(.6); ph.position.y = .1; t1.add(ph); const pl = rbox(2.8, 1.6, .9, .5, M('#e3e4f2', { roughness: .95 })); pl.rotation.x = -Math.PI / 2 + .25; pl.position.set(.2, .55, .1); t1.add(pl); } t1.position.set(-4.6, .2, 0); g.add(t1);
    const t2 = new THREE.Group(); { const cm = M('#e84a4a', { roughness: .35, metalness: .3 }); const b = rbox(2.8, .7, 1.3, .25, cm); b.position.y = .55; t2.add(b); const c2 = rbox(1.6, .6, 1.2, .25, M('#9fc8ff', { roughness: .1, metalness: .2 })); c2.position.set(-.1, 1.15, 0); t2.add(c2); [-.9, .9].forEach(x => [-.6, .6].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .2, 20), M('#15171f')); w.rotation.x = Math.PI / 2; w.position.set(x, .25, z); t2.add(w); })); const s = new THREE.Mesh(new THREE.SphereGeometry(.45, 24, 16), MB('#ffd84a')); s.position.set(1.0, 2.6, 0); t2.add(s); const sg = sprite(GT, '#ffb02a', 2.6, .8); sg.position.copy(s.position); t2.add(sg); } t2.position.set(0, .1, 0); g.add(t2);
    const bat = battery3d(1.6, 2.4, .35); bat.position.set(4.6, .9, 0); g.add(bat); const puffs = heatPuffs(12, .8); puffs.position.set(4.6, 2.2, .3); g.add(puffs);
    const xs = [cross(), cross()]; xs[0].position.set(-4.6, 1.2, 1.2); xs[1].position.set(0, 1.2, 1.4); xs.forEach(x => g.add(x));
    const ok = new THREE.Group(); { const r = new THREE.Mesh(new THREE.TorusGeometry(.6, .1, 10, 36), MB('#3ee08a')); ok.add(r); const a = rbox(.5, .14, .1, .05, MB('#3ee08a')); a.rotation.z = -.8; a.position.set(-.12, -.08, 0); ok.add(a); const b = rbox(.8, .14, .1, .05, MB('#3ee08a')); b.rotation.z = .9; b.position.set(.18, .05, 0); ok.add(b); } ok.position.set(5.8, 2.6, .6); g.add(ok);
    scenes.push({ group: g, step: ['CUIDADOS', 'Tú también puedes ayudar'], bg: () => BG('#1c2236', '#070910'),
      labels: [{ html: 'Bajo la almohada', p: V(-4.6, -1.0, 0), t: 2.7, size: 32 }, { html: 'Al sol en el auto', p: V(0, -1.0, 0), t: 4.9, size: 32 }, { html: '¿Se hincha o se calienta solo?', p: V(4.6, -1.0, 0), t: 7.4, size: 30 }, { html: 'A revisión', p: V(4.6, 3.6, 0), t: 11.1, size: 36 }],
      cam: (t, u) => [V(lerp(-.6, .6, u), 1.6, 13.5), V(0, .6, 0), 38],
      update(t) { pop(t1, 2.5, t); pop(t2, 4.7, t); const kx0 = popS(3.6, t), kx1 = popS(5.8, t); xs[0].visible = kx0 > .001; xs[0].scale.setScalar(Math.max(.001, kx0) * .7); xs[1].visible = kx1 > .001; xs[1].scale.setScalar(Math.max(.001, kx1) * .7);
        const kb = popS(7.2, t); bat.visible = kb > .001; const sw = sstep(7.8, 9.6, t); bat.scale.set(Math.max(.001, kb) * (1 + sw * .05), Math.max(.001, kb) * (1 + sw * .03), Math.max(.001, kb) * (1 + sw * 1.6)); bat.rotation.y = .35 * sw; puffs.userData.set(t, sstep(8, 9, t), 1.4); pop(ok, 11.0, t); } });
  }

  // ---------- 9 · question: thinner than a hair ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 2.0, .35);
    const hair = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 16, 40), M('#5a3a24', { roughness: .45, metalness: .1 })); hair.rotation.z = Math.PI / 2; hair.position.set(0, 1.6, -1); g.add(hair);
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(16, .16, 4), M('#eef3ff', { roughness: .4, transparent: true, opacity: .92 })); sheet.position.set(0, -.6, -1); g.add(sheet);
    const q = text3d('?', 2.0, .45, M('#ff9a1f', { metalness: .3, roughness: .3, emissive: '#ff5a1a', emissiveIntensity: .35 })); q.position.set(3.6, .4, 1.2); g.add(q);
    scenes.push({ group: g, bg: () => BG('#241a2a', '#08060c'),
      labels: [{ html: 'Un pelo', p: V(-3.5, 2.9, -1), t: 2.0, size: 38 }, { html: 'Lámina separadora', p: V(-3.5, -1.3, -1), t: 3.0, size: 38 }],
      cam: (t, u) => [V(lerp(-2, 0, u), lerp(1.2, .6, u), lerp(11, 9.5, u)), V(lerp(-1.5, .5, u), .4, -1), 38],
      update(t) { const kh = sstep(1.8, 2.6, t); hair.scale.set(1, kh + .001, 1); const ks = sstep(3.0, 3.8, t); sheet.scale.set(ks + .001, 1, 1); const kq = popS(7.9, t); q.visible = kq > .001; q.scale.setScalar(Math.max(.001, kq)); q.rotation.y = Math.sin(t) * .4; } });
  }

  // ---------- 10 · closing ----------
  { const g = new THREE.Group(); g.add(new THREE.AmbientLight('#5a6cff', .4)); const moon = new THREE.DirectionalLight('#9fb6ff', 1.3); moon.position.set(-6, 7, -3); g.add(moon); const key = new THREE.DirectionalLight('#ffffff', .8); key.position.set(4, 6, 6); g.add(key);
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), M('#2b2233', { roughness: .85 })); desk.rotation.x = -Math.PI / 2; g.add(desk);
    const ph = phone({ game: true }); ph.rotation.x = -Math.PI / 2; ph.rotation.z = -.2; ph.position.y = .1; g.add(ph);
    const puffs = heatPuffs(18, .8); puffs.position.set(0, .2, 0); g.add(puffs);
    scenes.push({ group: g, bg: () => 'radial-gradient(ellipse at 50% 40%, #1d1838 0%, #07060f 90%)',
      cam: (t, u) => { const a = lerp(.4, -.4, u); return [V(Math.sin(a) * 6.2, lerp(5.4, 4.6, u), Math.cos(a) * 6.2), V(0, 1.0, -.3), 38]; },
      update(t, u) { const I = .8 * (1 - sstep(.5, 6.5, t)); ph.userData.setHeat(I, I * .9); puffs.userData.set(t, I, 1.6); ph.userData.gt.draw(t); } });
  }

  const WARP = [{"od": 19.564, "pts": [[0.0, 0.0], [0.867, 0.808], [1.644, 1.419], [2.42, 2.031], [3.444, 2.812], [3.813, 3.137], [4.181, 3.461], [4.549, 3.785], [4.917, 4.109], [5.285, 4.434], [5.654, 4.758], [6.022, 5.082], [6.39, 5.407], [6.758, 5.731], [7.622, 6.495], [7.956, 6.833], [8.601, 7.171], [8.962, 7.509], [9.324, 7.847], [9.686, 8.185], [10.048, 8.523], [10.41, 8.861], [10.772, 9.199], [11.133, 9.536], [11.495, 9.854], [11.857, 10.126], [12.219, 10.397], [12.581, 10.669], [13.324, 11.199], [13.748, 11.517], [14.579, 12.221], [14.937, 12.555], [15.295, 12.888], [15.652, 13.222], [16.01, 13.555], [16.368, 13.889], [16.726, 14.223], [17.616, 14.773], [17.935, 14.969], [18.255, 15.165], [18.575, 15.361], [18.894, 15.557], [19.564, 16.142]]}, {"od": 10.346, "pts": [[0.0, 0.0], [0.36, 0.378], [0.728, 0.806], [1.096, 1.234], [1.778, 1.699], [2.25, 2.251], [2.722, 2.803], [3.194, 3.355], [4.004, 4.298], [4.333, 4.585], [4.661, 4.872], [4.989, 5.159], [5.736, 5.474], [6.187, 5.852], [6.637, 6.23], [7.088, 6.609], [7.538, 6.987], [7.989, 7.365], [8.439, 7.744], [8.89, 8.122], [10.346, 8.801]]}, {"od": 22.462999999999997, "pts": [[0.0, 0.0], [0.363, 0.413], [0.739, 0.958], [1.115, 1.503], [1.491, 2.047], [1.868, 2.592], [2.772, 3.317], [3.174, 3.668], [3.577, 4.02], [3.979, 4.372], [4.381, 4.724], [4.784, 5.076], [5.186, 5.428], [5.577, 5.769], [5.939, 6.086], [6.301, 6.402], [6.663, 6.719], [7.025, 7.036], [7.387, 7.353], [7.749, 7.669], [8.119, 7.992], [8.505, 8.33], [8.891, 8.668], [9.278, 9.006], [9.664, 9.344], [10.05, 9.682], [10.437, 10.019], [11.551, 11.114], [11.923, 11.431], [12.295, 11.748], [12.667, 12.065], [13.039, 12.382], [13.411, 12.699], [13.792, 13.023], [14.191, 13.363], [14.591, 13.703], [14.991, 14.044], [15.39, 14.384], [16.37, 14.718], [16.715, 15.04], [17.06, 15.362], [17.405, 15.683], [17.75, 16.005], [18.095, 16.326], [18.44, 16.648], [19.016, 17.251], [19.394, 17.57], [19.773, 17.888], [20.151, 18.206], [20.53, 18.524], [20.908, 18.842], [22.463, 19.625]]}, {"od": 30.17600000000001, "pts": [[0.0, 0.0], [0.357, 0.354], [0.713, 0.701], [1.069, 1.048], [1.425, 1.395], [1.781, 1.742], [2.137, 2.089], [2.493, 2.436], [3.258, 2.764], [3.512, 3.046], [3.766, 3.328], [4.02, 3.611], [4.274, 3.893], [4.528, 4.176], [4.782, 4.458], [5.036, 4.74], [5.344, 5.082], [5.776, 5.563], [6.608, 6.021], [6.976, 6.428], [7.345, 6.834], [7.714, 7.241], [8.083, 7.647], [8.446, 8.047], [8.794, 8.431], [9.142, 8.816], [9.491, 9.2], [9.839, 9.584], [10.915, 10.513], [11.353, 10.991], [11.791, 11.468], [12.229, 11.945], [12.667, 12.423], [13.072, 12.865], [13.401, 13.224], [13.73, 13.583], [14.06, 13.942], [14.389, 14.301], [14.718, 14.661], [15.059, 15.032], [15.426, 15.432], [15.793, 15.833], [16.16, 16.233], [16.527, 16.634], [16.894, 17.034], [17.261, 17.434], [17.628, 17.835], [17.965, 18.202], [18.232, 18.494], [18.499, 18.785], [18.766, 19.076], [19.033, 19.367], [19.728, 19.67], [20.03, 20.0], [20.331, 20.33], [20.632, 20.66], [20.934, 20.99], [21.235, 21.32], [21.54, 21.947], [21.853, 22.265], [22.166, 22.584], [22.48, 22.903], [22.793, 23.221], [23.106, 23.54], [23.419, 23.859], [23.733, 24.177], [24.046, 24.496], [25.021, 24.794], [25.266, 25.044], [25.51, 25.295], [25.754, 25.545], [25.999, 25.795], [26.243, 26.045], [26.488, 26.296], [26.732, 26.546], [27.03, 26.851], [27.453, 27.284], [27.875, 27.717], [28.298, 28.15], [28.721, 28.583], [30.176, 29.38]]}, {"od": 23.934999999999988, "pts": [[0.0, 0.0], [0.32, 0.33], [0.555, 0.596], [0.79, 0.862], [1.025, 1.128], [1.518, 1.394], [1.76, 1.66], [2.003, 1.926], [2.245, 2.192], [2.487, 2.458], [3.146, 2.742], [3.441, 3.069], [3.736, 3.395], [4.032, 3.722], [4.327, 4.048], [4.623, 4.375], [4.918, 4.701], [5.96, 5.786], [6.245, 6.111], [6.53, 6.435], [6.815, 6.76], [7.099, 7.084], [7.384, 7.408], [7.669, 7.733], [7.969, 8.075], [8.304, 8.457], [8.64, 8.84], [8.975, 9.222], [9.311, 9.604], [9.979, 9.984], [10.338, 10.358], [10.697, 10.731], [11.303, 11.105], [11.687, 11.478], [12.319, 11.852], [12.654, 12.225], [12.989, 12.599], [13.344, 12.988], [13.743, 13.415], [14.142, 13.842], [14.541, 14.269], [14.94, 14.695], [15.339, 15.122], [15.739, 15.549], [16.804, 16.234], [17.071, 16.546], [17.339, 16.858], [17.606, 17.17], [17.873, 17.482], [18.138, 17.793], [18.4, 18.098], [18.662, 18.404], [18.923, 18.71], [19.185, 19.015], [19.447, 19.321], [19.708, 19.627], [19.97, 19.932], [20.232, 20.238], [20.493, 20.543], [20.755, 20.849], [21.015, 21.153], [21.272, 21.453], [21.529, 21.754], [21.786, 22.054], [22.562, 22.402], [22.975, 22.862], [23.389, 23.322], [23.935, 24.084]]}, {"od": 14.818000000000012, "pts": [[0.0, 0.0], [0.34, 0.332], [0.639, 0.607], [0.939, 0.882], [1.238, 1.157], [1.537, 1.432], [2.261, 1.724], [2.586, 2.059], [2.911, 2.394], [3.236, 2.728], [3.561, 3.063], [4.202, 3.691], [4.538, 4.055], [4.874, 4.419], [5.211, 4.783], [5.547, 5.146], [5.883, 5.51], [6.22, 5.874], [6.556, 6.238], [6.892, 6.602], [7.228, 6.966], [7.565, 7.329], [8.47, 7.987], [8.775, 8.333], [9.08, 8.679], [9.385, 9.024], [9.691, 9.37], [9.996, 9.716], [10.301, 10.062], [10.607, 10.408], [10.912, 10.754], [11.217, 11.1], [12.197, 11.711], [12.51, 11.946], [12.823, 12.181], [13.135, 12.417], [13.448, 12.652], [13.761, 12.888], [14.074, 13.123], [14.818, 13.691]]}, {"od": 15.165999999999983, "pts": [[0.0, 0.0], [0.368, 0.391], [0.759, 0.86], [1.151, 1.33], [1.543, 1.799], [1.935, 2.269], [2.327, 2.738], [3.178, 3.185], [3.521, 3.58], [3.863, 3.974], [4.206, 4.368], [4.541, 4.753], [4.856, 5.116], [5.172, 5.479], [5.488, 5.842], [5.803, 6.205], [6.119, 6.568], [6.435, 6.931], [6.75, 7.294], [7.066, 7.657], [7.929, 8.273], [8.124, 8.561], [8.318, 8.85], [8.512, 9.139], [9.03, 9.477], [9.469, 9.929], [9.908, 10.381], [10.347, 10.833], [10.786, 11.285], [11.207, 11.72], [11.588, 12.111], [11.968, 12.503], [12.348, 12.895], [12.729, 13.287], [13.723, 14.074], [14.116, 14.456], [14.509, 14.837], [14.903, 15.219], [15.166, 15.828]]}, {"od": 16.093000000000018, "pts": [[0.0, 0.0], [0.406, 0.349], [0.928, 0.679], [1.45, 1.008], [1.985, 1.691], [2.552, 2.149], [3.119, 2.607], [3.686, 3.065], [4.247, 3.513], [4.795, 3.937], [5.342, 4.361], [5.89, 4.785], [6.422, 5.209], [6.917, 5.633], [7.413, 6.057], [7.908, 6.454], [8.404, 6.788], [8.899, 7.122], [9.745, 7.456], [10.114, 7.79], [10.483, 8.123], [10.853, 8.457], [11.604, 9.07], [11.884, 9.294], [12.163, 9.518], [12.443, 9.742], [12.723, 9.966], [13.002, 10.19], [13.282, 10.414], [13.562, 10.637], [13.841, 10.861], [14.612, 11.423], [15.067, 11.69], [15.523, 11.956], [16.093, 12.733]]}, {"od": 13.317999999999984, "pts": [[0.0, 0.0], [0.41, 0.372], [0.945, 0.78], [1.48, 1.188], [2.015, 1.596], [2.806, 1.975], [3.124, 2.283], [3.441, 2.591], [3.758, 2.9], [4.076, 3.208], [4.393, 3.516], [4.96, 3.805], [5.235, 4.046], [5.51, 4.288], [5.785, 4.53], [6.061, 4.772], [6.336, 5.014], [6.611, 5.256], [6.886, 5.498], [7.548, 5.74], [7.891, 6.0], [8.233, 6.301], [8.576, 6.603], [8.919, 6.905], [9.262, 7.206], [9.604, 7.508], [9.947, 7.81], [10.29, 8.112], [11.193, 8.413], [11.628, 8.715], [12.063, 9.017], [13.318, 9.593]]}, {"od": 11.343000000000018, "pts": [[0.0, 0.0], [0.33, 0.354], [0.596, 0.7], [0.862, 1.047], [1.128, 1.393], [1.903, 1.733], [2.321, 2.056], [2.739, 2.379], [3.157, 2.703], [3.575, 3.026], [3.987, 3.344], [4.386, 3.652], [4.784, 3.96], [5.182, 4.268], [5.58, 4.576], [5.978, 4.884], [6.376, 5.192], [6.774, 5.5], [7.172, 5.807], [7.99, 6.35], [8.368, 6.627], [8.746, 6.903], [9.125, 7.18], [9.503, 7.457], [9.882, 7.734], [10.26, 8.01], [11.343, 8.525]]}, {"od": 12.10499999999999, "pts": [[0.0, 0.0], [0.338, 0.316], [0.632, 0.537], [0.925, 0.758], [1.219, 0.978], [1.513, 1.199], [1.806, 1.42], [2.1, 1.64], [2.394, 1.861], [2.687, 2.082], [3.305, 2.676], [3.823, 3.016], [4.341, 3.356], [4.859, 3.695], [5.377, 4.035], [6.572, 4.871], [7.028, 5.18], [7.485, 5.49], [8.217, 5.8], [8.673, 6.109], [9.129, 6.419], [9.586, 6.728], [12.105, 9.145]]}];
  const interp = (P, t, a, b) => { if (t <= P[0][a]) return P[0][b] + (t - P[0][a]); for (let k = 1; k < P.length; k++) if (t <= P[k][a]) { const f = (t - P[k - 1][a]) / (P[k][a] - P[k - 1][a]); return P[k - 1][b] + f * (P[k][b] - P[k - 1][b]); } const L = P[P.length - 1]; return L[b] + (t - L[a]); };
  scenes.forEach((sc, i) => { const Wd = WARP[i]; if (!Wd) return; const P = Wd.pts; const fwd = t => interp(P, t, 0, 1), inv = t => interp(P, t, 1, 0);
    (sc.labels || []).forEach(l => { if (l.t != null) l.t = fwd(l.t); if (l.t1 != null) l.t1 = fwd(l.t1); });
    ['cam', 'update', 'bg'].forEach(k => { const f = sc[k]; if (typeof f === 'function') sc[k] = function (t, u, d) { const o = inv(t); return f.call(this, o, clamp(o / Wd.od, 0, 1), Wd.od); }; }); });
  return {
    theme: 'm1', fonts: ['900 60px "Fira Sans"', '800 40px "Fira Sans"'],
    css: `body.m1{--tfont:'Fira Sans';--chip:linear-gradient(90deg,#3b1d8f,#e8352b,#ff9a1f);--chipt:#fff;--stepbg:#ff9a1f;--stept:#10153a;--tcol:#fff;--bar:#ff9a1f;--lblbg:rgba(12,14,26,.86);--accent:#ff9a1f}
      body.m1 #titlecard .chip{background:linear-gradient(90deg,#3b1d8f,#e8352b,#ff9a1f)}
      body.m1 #titlecard .t{font-weight:900;font-size:110px;letter-spacing:-1px;background:linear-gradient(180deg,#ffffff 0%,#ffffff 55%,#ffcf8a 100%);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 6px 24px rgba(0,0,0,.6))}
      body.m1 #titlecard .bar{background:linear-gradient(90deg,#3b1d8f,#e8352b,#ff9a1f,#fff3a0);width:calc(420px * var(--k))}
      body.m1 #stept{font-weight:900;letter-spacing:0}
      body.m1 .lbl.box{border:2px solid rgba(255,154,31,.75);box-shadow:0 0 24px rgba(255,120,40,.25)}
      body.m1 .lbl.thermo{font-weight:900;background:rgba(8,10,20,.8);padding:14px 30px 16px;border-radius:18px;border:2px solid rgba(255,154,31,.75)}
      body.m1 .lbl.rec{color:#fff;letter-spacing:4px;background:rgba(0,0,0,.45);border:2px solid #ff3b3b}
      body.m1 .lbl.rec::before{content:'';display:inline-block;width:18px;height:18px;border-radius:50%;background:#ff3b3b;margin-right:14px;vertical-align:2px}
      body.m1 .lbl.legendbox{padding:16px 18px}
      body.m1 .legend{width:44px;height:380px;margin:0 auto 10px;border-radius:10px;background:linear-gradient(0deg,#10153a,#3b1d8f,#a01f8a,#e8352b,#ff9a1f,#fff3a0)}
      body.m1 .lbl.meter{letter-spacing:2px;font-weight:800}
      body.m1 .lbl.pct{font-weight:900;font-size:40px}
      body.m1 #tagline span{font-weight:900;font-size:62px;background:linear-gradient(180deg,#fff 0%,#fff 50%,#ffcf8a 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 24px rgba(0,0,0,.7))}`,
    title: { chip: 'FÍSICA', text: '¿Por qué se calienta<br>el celular?', layout: 'left', hold: 5.4 },
    tagline: 'Es energía cambiando de forma.<br>El problema empieza cuando pierde el control.', scenes };
}
