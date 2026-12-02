// M02 · La evolución está pasando ahora — "clean bio-lab" style: bright mint studio, glossy microbes, teal / coral / gold
import common from './m_common.js';
export default async function (A) {
  const { THREE, scene, envTex, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, M, MB, rbox, text3d, sprite } = A;
  const { GT, pop, studio, textTex, cross, check, smoke, humanoid, bacterium, BG } = common(A);
  scene.environment = envTex;
  const TEAL = '#14a39a', CORAL = '#ff5a5f', GOLD = '#f5b82e', INK = '#173a40';
  const LAB = (a = '#f4fbf9', b = '#cfe9e4') => `radial-gradient(ellipse at 50% 35%, ${a} 0%, ${b} 95%)`;
  const scenes = [];

  // ---------- 0 · hospital: 26 antibiotics fail ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 1.8, .7, '#bfe8ff');
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), M('#e6eef0', { roughness: .5 })); floor.rotation.x = -Math.PI / 2; g.add(floor);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), M('#d7ece9', { roughness: .9 })); wall.position.set(0, 7, -4); g.add(wall);
    const bed = new THREE.Group(); const frame = rbox(2.4, .5, 4.6, .12, M('#c8ced6', { metalness: .7, roughness: .3 })); frame.position.y = .9; bed.add(frame); const mat = rbox(2.2, .35, 4.4, .16, M('#ffffff', { roughness: .8 })); mat.position.y = 1.3; bed.add(mat);
    const blanket = rbox(2.3, .3, 3.0, .2, M('#7fc8c0', { roughness: .9 })); blanket.position.set(0, 1.55, .6); bed.add(blanket); const pillow = rbox(1.4, .3, .8, .2, M('#ffffff', { roughness: .9 })); pillow.position.set(0, 1.6, -1.6); bed.add(pillow);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.34, 24, 18), M('#e2b99a', { roughness: .7 })); head.position.set(0, 1.95, -1.4); bed.add(head); const hair = new THREE.Mesh(new THREE.SphereGeometry(.36, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#d8d8dc', { roughness: .9 })); hair.position.copy(head.position); hair.rotation.x = -1.2; bed.add(hair);
    [-1.9, 1.9].forEach(z => [-1, 1].forEach(x => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .9, 10), M('#c8ced6', { metalness: .8, roughness: .3 })); l.position.set(x, .45, z); bed.add(l); })); bed.position.set(-2.2, 0, 0); g.add(bed);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 4, 10), M('#c8ced6', { metalness: .8, roughness: .3 })); pole.position.set(-.4, 2, -1.8); g.add(pole); const bag = rbox(.5, .8, .15, .12, M('#e8f6ff', { transparent: true, opacity: .8, roughness: .1 })); bag.position.set(-.4, 3.6, -1.8); g.add(bag);
    const mon = new THREE.Group(); const mb = rbox(1.6, 1.1, .2, .1, M('#2a3238', { roughness: .4 })); mon.add(mb); const mc = document.createElement('canvas'); mc.width = 320; mc.height = 200; const mt = new THREE.CanvasTexture(mc); const ms = new THREE.Mesh(new THREE.PlaneGeometry(1.44, .94), MB('#ffffff', { map: mt })); ms.position.z = .11; mon.add(ms); mon.position.set(-4.6, 3.0, -2.2); mon.rotation.y = .3; g.add(mon);
    const drawMon = t => { const c = mc.getContext('2d'); c.fillStyle = '#071214'; c.fillRect(0, 0, 320, 200); c.strokeStyle = '#3ef0a0'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x < 320; x += 2) { const ph = (x / 320 * 3 + t * 1.2) % 1; const y = 110 - (ph > .48 && ph < .52 ? 70 * Math.sin((ph - .48) / .04 * Math.PI) : 0) + (ph > .52 && ph < .55 ? 25 : 0); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.fillStyle = '#3ef0a0'; c.font = '800 34px Fira Sans'; c.fillText('♥ 98', 220, 44); mt.needsUpdate = true; };
    // antibiotic tray
    const tray = new THREE.Group(); tray.position.set(3.4, 0, .5); g.add(tray); const table = rbox(4.6, .2, 3.2, .08, M('#ffffff', { roughness: .4 })); table.position.y = 2.0; tray.add(table);
    [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.2], [1.6, 1.2]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2, 8), M('#c8ced6', { metalness: .8 })); l.position.set(x, 1, z); tray.add(l); });
    const vials = []; const vcols = ['#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#8e7dff', '#ff9f1c'];
    for (let i = 0; i < 26; i++) { const v = new THREE.Group(); const glass = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .55, 16), M('#ffffff', { transparent: true, opacity: .45, roughness: .05 })); glass.position.y = .28; v.add(glass); const liq = new THREE.Mesh(new THREE.CylinderGeometry(.115, .115, .36, 16), M(vcols[i % 6], { roughness: .2, emissive: vcols[i % 6], emissiveIntensity: .2 })); liq.position.y = .2; v.add(liq); const cap = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .1, 16), M('#e8e8ee')); cap.position.y = .6; v.add(cap);
      v.position.set(-1.9 + (i % 9) * .47, 2.1, -.9 + Math.floor(i / 9) * .8); v.userData = { liq }; tray.add(v); vials.push(v); }
    const xs = [cross(CORAL, .35), cross(CORAL, .35)]; xs.forEach((x, i) => { x.position.copy(vials[i].position).add(V(0, 1.0, .3)); tray.add(x); });
    scenes.push({ group: g, bg: () => LAB('#f4fbf9', '#cfe9e4'),
      labels: [{ html: 'Reno, EE. UU. · 2016', screen: [1600, 240], t: .4, t1: 8.6, size: 40 }, { html: '', p: V(3.4, 4.3, .5), t: 14.3, size: 56, cls: 'count' }, { html: '<span style="color:#ff5a5f">Ninguno funciona</span>', p: V(3.4, 1.2, 2.2), t: 18.5, size: 44 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 8.2) / 1.6, 0, 1)); return [V(lerp(.6, 3.4, k), lerp(4.4, 3.4, k), lerp(8.2, 4.6, k)), V(lerp(-2.6, 3.4, k), lerp(1.7, 2.45, k), lerp(-.6, -.3, k)), 42]; },
      update(t) { drawMon(t); vials.forEach((v, i) => { const t0 = i === 0 ? 9.0 : i === 1 ? 12.0 : 14.3 + (i - 2) * .12; const k = popS(t0, t); v.visible = k > .001; v.scale.setScalar(Math.max(.001, k)); const fail = i === 0 ? 11.0 : i === 1 ? 13.1 : 15.0 + (i - 2) * .12; v.userData.liq.material.emissiveIntensity = t > fail ? .05 : .25; v.userData.liq.material.color.set(t > fail ? '#9aa3a8' : vcols[i % 6]); });
        pop(xs[0], 11.0, t, .35 * 1); pop(xs[1], 13.1, t, .35 * 1); xs.forEach(x => x.scale.multiplyScalar(1));
        const L = this.lbls[1]; const n = t < 14.3 ? 0 : Math.min(26, 2 + Math.floor((t - 14.3) / .12)); L.el.innerHTML = `<span style="color:${n >= 26 ? CORAL : INK}">${n}</span><span class="s">antibióticos</span>`; } });
  }

  // ---------- 1 · microscope: a tiny being beats medicine → evolution ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 1.6, .8, '#9fe6dc');
    const bs = []; for (let i = 0; i < 22; i++) { const b = bacterium(i % 5 ? TEAL : GOLD, .9); b.userData.p = V((rnd() - .5) * 11, (rnd() - .5) * 6, (rnd() - .5) * 2); b.userData.a = rnd() * 6.28; b.userData.sp = .3 + rnd() * .4; g.add(b); bs.push(b); }
    const ring = new THREE.Mesh(new THREE.RingGeometry(6.2, 14, 96), MB('#0d2a2e')); ring.position.z = 3; g.add(ring);
    const amm = new THREE.Group(); { const pts = []; for (let i = 0; i < 260; i++) { const a = i / 260 * Math.PI * 7; const r = .08 * Math.exp(a * .18); pts.push(V(Math.cos(a) * r, Math.sin(a) * r, 0)); } const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, .1, 10), M('#c9a979', { roughness: .8 })); amm.add(tube); } amm.position.set(-3.2, -.3, 1.5); g.add(amm);
    const bone = new THREE.Group(); { const bm = M('#efe3c8', { roughness: .8 }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 2.6, 16), bm); sh.rotation.z = Math.PI / 2.6; bone.add(sh); [-1, 1].forEach(k => [-1, 1].forEach(j => { const kn = new THREE.Mesh(new THREE.SphereGeometry(.32, 16, 12), bm); kn.position.set(k * Math.cos(Math.PI / 2.6 - Math.PI / 2) * 1.3 + j * .2, k * 1.3 * Math.sin(Math.PI / 2.6) * .8, 0); bone.add(kn); })); } bone.position.set(3.2, -.3, 1.5); g.add(bone);
    scenes.push({ group: g, bg: () => 'radial-gradient(circle at 50% 50%, #e9fbf6 0%, #bfe8df 60%, #0d2a2e 61%)',
      labels: [{ html: '<span style="font-size:1.6em;letter-spacing:6px">EVOLUCIÓN</span>', screen: [960, 520], t: 8.9, t1: 11.2, size: 64 }, { html: 'Ahora mismo', screen: [960, 520], t: 11.3, size: 56 }],
      cam: (t, u) => [V(0, 0, lerp(11, 9.5, u)), V(0, 0, 0), 50],
      update(t) { const fos = sstep(5.6, 6.4, t) * (1 - sstep(8.6, 9.0, t)); bs.forEach((b, i) => { const p = b.userData.p; b.position.set(p.x + Math.sin(t * b.userData.sp + i) * .8, p.y + Math.cos(t * b.userData.sp * 1.3 + i) * .5, p.z); b.rotation.z = b.userData.a + Math.sin(t * .7 + i) * .6; b.userData.wig(t + i); b.visible = fos < .5 || i > 30; });
        amm.visible = bone.visible = fos > .01; amm.scale.setScalar(Math.max(.001, fos)); bone.scale.setScalar(Math.max(.001, fos)); amm.rotation.z = t * .3; bone.rotation.z = Math.sin(t) * .2; } });
  }

  // ---------- 2 · the march of progress is wrong → it's a tree ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 2.0, .6, '#9fe6dc');
    const ground = new THREE.Mesh(new THREE.CircleGeometry(14, 64), M('#e3f1ee', { roughness: .9 })); ground.rotation.x = -Math.PI / 2; g.add(ground);
    const march = []; for (let i = 0; i < 5; i++) { const p = i / 4; const h = humanoid({ col: i < 2 ? '#6b4f3a' : '#c99a78', pose: p, h: lerp(.8, 1.25, p), hair: i > 2 ? '#3a2a20' : null }); h.position.set(-5 + i * 2.5, 0, 0); h.rotation.y = Math.PI / 2; g.add(h); march.push(h); }
    const bigX = cross(CORAL, 2.6); bigX.position.set(0, 1.4, 1.5); g.add(bigX);
    const tree = new THREE.Group(); g.add(tree); const brM = M('#5a7d6a', { roughness: .6 }); const segs = [];
    const branch = (a, b, r) => { const c = new THREE.CatmullRomCurve3([a, V((a.x + b.x) / 2, (a.y + b.y) / 2 + .3, 0), b]); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, r, 10), brM); tree.add(m); segs.push(m); return m; };
    const root = V(0, 0, 0), node = V(0, 2.4, 0), nH = V(1.6, 4.2, 0), nApe = V(-1.8, 4.0, 0);
    branch(root, node, .16); branch(node, nH, .11); branch(node, nApe, .11); branch(nApe, V(-3.4, 6.2, 0), .08); branch(nApe, V(-1.2, 6.4, 0), .08); branch(nH, V(.9, 6.6, 0), .08); branch(nH, V(2.9, 6.5, 0), .08); branch(V(0, 1.2, 0), V(4.6, 5.6, 0), .08);
    const leaves = [[-3.4, 6.2, 'Gorila'], [-1.2, 6.4, 'Chimpancé'], [.9, 6.6, 'Humano'], [2.9, 6.5, 'Bonobo'], [4.6, 5.6, 'Orangután']].map(([x, y, n]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(.28, 20, 14), MB(n === 'Humano' || n === 'Chimpancé' ? GOLD : TEAL)); s.position.set(x, y, 0); tree.add(s); return s; });
    // fix label: tree leaf at 2.9 is bonobo (closest relative pair with chimp); keep simple naming on screen
    const nodeDot = new THREE.Mesh(new THREE.SphereGeometry(.34, 20, 14), MB(CORAL)); nodeDot.position.copy(node); tree.add(nodeDot); tree.position.set(0, -.2, -1);
    scenes.push({ group: g, bg: () => LAB(),
      labels: [{ html: '<span style="color:#ff5a5f">Equivocada</span>', screen: [960, 230], t: 10.7, t1: 11.9, size: 52 },
        { html: 'Chimpancé', p: V(-1.2, 7.2, -1), t: 15.0, size: 32 }, { html: 'Humano', p: V(.9, 7.4, -1), t: 15.2, size: 32 }, { html: 'Antepasado común<span class="s">hace ~7 millones de años</span>', p: V(2.6, 2.2, -1), t: 17.4, size: 32 },
        { html: '<s>Nietos</s>', screen: [700, 980 - 120], t: 20.2, size: 40 }, { html: '<span style="color:#14a39a">Primos ✓</span>', screen: [1220, 860], t: 21.6, size: 44 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 12.0) / 1.6, 0, 1)); return [V(lerp(-.5, 0, k), lerp(2.2, 3.6, k), lerp(10.5, 13.5, k)), V(lerp(0, 0, k), lerp(1.0, 3.4, k), 0), 38]; },
      update(t) { const out = sstep(11.9, 12.8, t); march.forEach((h, i) => { const k = popS(4.1 + i * .9, t) * (1 - out); h.visible = k > .001; h.scale.setScalar(Math.max(.001, k)); h.userData.pose(i / 4, t * 5); h.position.x = -5 + i * 2.5 + (t - 4) * .25; });
        const kx = popS(10.6, t) * (1 - out); bigX.visible = kx > .001; bigX.scale.setScalar(Math.max(.001, kx));
        const gr = sstep(12.2, 15.0, t); segs.forEach((s, i) => { const k = clamp(gr * segs.length - i * .6, 0, 1); s.visible = k > 0; s.geometry.setDrawRange(0, Math.floor(k * s.geometry.index.count / 3) * 3); }); leaves.forEach((l, i) => pop(l, 14.6 + i * .15, t)); pop(nodeDot, 17.2, t); nodeDot.scale.multiplyScalar(1 + .15 * Math.sin(t * 4)); } });
  }

  // ---------- 3 · variation in a class → selection ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 2.0, .6, '#9fe6dc');
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), M('#e3f1ee', { roughness: .9 })); floor.rotation.x = -Math.PI / 2; g.add(floor);
    const hairs = ['#2b1d14', '#6b3e1f', '#c98b3a', '#e8c26a', '#1a1a1a', '#8a4b2a'], skins = ['#f1c9a5', '#d9a47a', '#a8754f', '#7a4e33'], shirts = ['#118ab2', '#ef476f', '#06d6a0', '#ffd166', '#8e7dff', '#ff9f1c'];
    const kids = []; for (let i = 0; i < 12; i++) { const h = humanoid({ col: skins[i % 4], shirt: shirts[i % 6], hair: hairs[(i * 5) % 6], h: .8 + rnd() * .45, headS: .9 + rnd() * .25 }); h.position.set(-5.5 + (i % 6) * 2.2, 0, Math.floor(i / 6) * -2.2); g.add(h); kids.push(h); }
    // generations of beetles: green trait spreads
    const gens = new THREE.Group(); gens.position.set(0, 0, 0); g.add(gens); const rows = [[2, 8], [4, 8], [7, 8]]; const beetles = [];
    rows.forEach(([gr, n], r) => { for (let i = 0; i < n; i++) { const b = new THREE.Group(); const sh = new THREE.Mesh(new THREE.SphereGeometry(.42, 20, 14), M(i < gr ? '#2ec27e' : '#b07a4a', { roughness: .3, metalness: .2 })); sh.scale.set(1, .55, 1.3); b.add(sh); const hd = new THREE.Mesh(new THREE.SphereGeometry(.18, 14, 10), M('#2a2a2a')); hd.position.set(0, 0, .55); b.add(hd); b.position.set(-4.2 + i * 1.2, .3, -r * 1.8 + 1.6); b.rotation.y = rnd() * .6; b.userData.r = r; gens.add(b); beetles.push(b); } });
    scenes.push({ group: g, step: ['VARIACIÓN', 'Nadie es idéntico'], bg: () => LAB(),
      labels: [{ html: 'Generación 1', p: V(-6.4, .3, 1.6), t: 10.0, size: 30 }, { html: 'Generación 2', p: V(-6.4, .3, -.2), t: 11.8, size: 30 }, { html: 'Generación 3', p: V(-6.4, .3, -2.0), t: 14.3, size: 30 }, { html: 'Selección natural<span class="s">Darwin y Wallace</span>', screen: [960, 230], t: 16.6, size: 48 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 9.2) / 1.4, 0, 1)); return [V(0, lerp(3.4, 7.5, k), lerp(11, 7.5, k)), V(0, lerp(1.1, 0, k), lerp(-1, -.4, k)), 40]; },
      update(t) { const out = sstep(9.0, 9.6, t); kids.forEach((h, i) => { const k = popS(2.3 + i * .12, t) * (1 - out); h.visible = k > .001; h.scale.setScalar(Math.max(.001, k)); h.rotation.y = Math.sin(t * .8 + i) * .3; });
        beetles.forEach((b, i) => { const t0 = [9.9, 11.8, 14.3][b.userData.r] + (i % 8) * .06; pop(b, t0, t); b.position.x += Math.sin(t * 2 + i) * .002; }); } });
  }

  // ---------- 4 · peppered moths ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 1.8, .6, '#ffd9b0');
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), M('#9cbf8a', { roughness: .95 })); ground.rotation.x = -Math.PI / 2; g.add(ground);
    const barkM = M('#e9e4da', { roughness: .9 }); const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 12, 32), barkM); trunk.position.set(0, 6, 0); g.add(trunk);
    const fac = new THREE.Group(); { const fm = M('#8a6a5a', { roughness: .8 }); const b = rbox(6, 3, 3, .1, fm); b.position.y = 1.5; fac.add(b); [-1.8, 0, 1.8].forEach(x => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 5, 16), fm); c.position.set(x, 4.5, 0); fac.add(c); }); } fac.position.set(9, 0, -12); g.add(fac);
    const smk = [-1.8, 0, 1.8].map(x => { const s = smoke(14, '#3a3a40', 6, .6, .6); s.position.set(9 + x, 7.2, -12); g.add(s); return s; });
    const moths = []; for (let i = 0; i < 16; i++) { const m = new THREE.Group(); const dark = i % 4 === 0; const wm = M(dark ? '#2a2826' : '#ece6d6', { roughness: .8, side: THREE.DoubleSide }); [-1, 1].forEach(s => { const w = new THREE.Mesh(new THREE.CircleGeometry(.3, 24), wm); w.scale.set(1, .62, 1); w.position.set(s * .26, .05, 0); w.rotation.z = s * -.35; m.add(w); const w2 = new THREE.Mesh(new THREE.CircleGeometry(.2, 20), wm); w2.position.set(s * .18, -.18, 0); m.add(w2); }); const a = (i / 16) * Math.PI * 1.1 - .55 + (rnd() - .5) * .2; const y = 2 + rnd() * 7; m.position.set(Math.sin(a) * 1.42, y, Math.cos(a) * 1.42); m.lookAt(Math.sin(a) * 5, y, Math.cos(a) * 5); m.userData = { dark, eaten: 6.8 + rnd() * 3.2, wm }; g.add(m); moths.push(m); }
    const bird = new THREE.Group(); { const bm = M('#3a4a5a', { roughness: .6 }); const b = new THREE.Mesh(new THREE.SphereGeometry(.4, 16, 12), bm); b.scale.set(1.6, .8, .8); bird.add(b); [-1, 1].forEach(s => { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .5), M('#3a4a5a', { side: THREE.DoubleSide })); w.position.z = s * .5; w.rotation.x = Math.PI / 2; w.userData.s = s; bird.add(w); }); } g.add(bird);
    const bar = new THREE.Group(); const bl = new THREE.Mesh(new THREE.BoxGeometry(1, .5, .2), MB('#ece6d6')); bl.geometry.translate(.5, 0, 0); const bd = new THREE.Mesh(new THREE.BoxGeometry(1, .5, .2), MB('#2a2826')); bd.geometry.translate(-.5, 0, 0); bar.add(bl, bd); bar.position.set(0, 0, 0);
    scenes.push({ group: g, step: ['EN VIVO', 'Inglaterra, siglo XIX'], bg: (t) => `linear-gradient(180deg, ${t > 5 ? '#8f8a86' : '#bfe0f0'} 0%, #e6efe9 100%)`,
      labels: [{ html: 'Claras: a la vista', p: V(-3.5, 5.5, 1), t: 7.2, t1: 11.7, size: 32 }, { html: 'Oscuras: escondidas', p: V(3.6, 4.0, 1), t: 10.1, t1: 11.7, size: 32 }, { html: 'Casi todas oscuras', screen: [960, 230], t: 12.9, size: 46 }],
      cam: (t, u) => [V(lerp(-2.5, 2.5, u), 5.2, lerp(10.5, 8.5, u)), V(0, 5.4, 0), 40],
      update(t) { const soot = sstep(4.5, 7.0, t); barkM.color.set('#e9e4da').lerp(new THREE.Color('#2f2c29'), soot); smk.forEach(s => s.userData.set(t, sstep(2.6, 4.0, t), .25));
        const conv = sstep(11.8, 13.6, t); moths.forEach((m, i) => { const eaten = !m.userData.dark && t > m.userData.eaten; m.visible = !eaten || conv > .5; if (conv > .5) m.userData.wm.color.set('#2a2826');  });
        const ph = (t - 6.6) / 3.6; bird.visible = ph > 0 && ph < 1; const a = ph * Math.PI * 1.2 - .6; bird.position.set(Math.sin(a) * 3.2, 4 + Math.sin(ph * 12) * 1.5 + ph * 3, Math.cos(a) * 3.2); bird.rotation.y = a + Math.PI / 2; bird.children.forEach(w => { if (w.userData.s) w.rotation.x = Math.PI / 2 + Math.sin(t * 18) * .6 * w.userData.s; }); } });
  }

  // ---------- 5 · back to hospital: one survivor divides ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 1.8, .8, '#9fe6dc');
    const dish = new THREE.Group(); const base = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 5.4, .3, 80), M('#ffffff', { transparent: true, opacity: .35, roughness: .05 })); dish.add(base); const agar = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, .2, 80), M('#f3e7b8', { roughness: .6 })); agar.position.y = .05; dish.add(agar); const rim = new THREE.Mesh(new THREE.TorusGeometry(5.4, .08, 8, 120), M('#ffffff', { transparent: true, opacity: .6 })); rim.rotation.x = Math.PI / 2; rim.position.y = .2; dish.add(rim); g.add(dish);
    const pop0 = []; for (let i = 0; i < 40; i++) { const b = bacterium(i === 7 ? GOLD : TEAL, .7); const r = Math.sqrt(rnd()) * 4.2, a = rnd() * 6.28; b.position.set(Math.cos(a) * r, .45, Math.sin(a) * r); b.rotation.set(-Math.PI / 2, 0, rnd() * 6.28); b.userData.surv = i === 7; g.add(b); pop0.push(b); }
    const hero = pop0[7]; const shield = new THREE.Mesh(new THREE.SphereGeometry(.85, 24, 16), MB(GOLD, { transparent: true, opacity: .25, depthWrite: false })); g.add(shield);
    const drop = new THREE.Mesh(new THREE.SphereGeometry(.4, 20, 14), M('#8e7dff', { transparent: true, opacity: .85, roughness: .1 })); g.add(drop); const wave = new THREE.Mesh(new THREE.RingGeometry(.1, .5, 64), MB('#8e7dff', { transparent: true, opacity: .5, side: THREE.DoubleSide })); wave.rotation.x = -Math.PI / 2; wave.position.y = .4; g.add(wave);
    const N = 128, kids = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.18, .45, 6, 12), M(GOLD, { roughness: .3, emissive: GOLD, emissiveIntensity: .15 }), N); g.add(kids); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    const kp = Array.from({ length: N }, (_, i) => { const a = i * 2.399, r = .55 * Math.sqrt(i); return [Math.cos(a) * Math.min(r, 4.6), Math.sin(a) * Math.min(r, 4.6), rnd() * 6.28]; });
    const bars = new THREE.Group(); bars.position.set(0, 3.2, 0); g.add(bars);
    scenes.push({ group: g, step: ['DE VUELTA AL HOSPITAL', 'Bacterias'], bg: () => LAB('#f4fbf9', '#cfe9e4'),
      labels: [{ html: 'Antibiótico', p: V(0, 3.6, 0), t: 2.1, t1: 5.4, size: 34 }, { html: 'Una pequeña diferencia', p: V(hero.position.x, 1.6, hero.position.z), t: 7.3, t1: 10.7, size: 32 }, { html: 'Cada 20 minutos', screen: [960, 230], t: 10.8, t1: 18.0, size: 44 }, { html: '', screen: [1640, 880], t: 13.6, t1: 18.0, size: 44, cls: 'count' },
        { html: 'Animales: <b>miles de años</b><br><span style="color:#d48a00">Bacterias: <b>semanas</b></span>', screen: [960, 230], t: 18.2, size: 40 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 5.4) / 1.6, 0, 1)) * (1 - easeIO(clamp((t - 10.6) / 1.6, 0, 1))); const hx = hero.position.x, hz = hero.position.z; return [V(lerp(0, hx, k), lerp(9.5, 4.0, k), lerp(6.5, hz + 3.2, k)), V(lerp(0, hx, k), 0, lerp(0, hz, k)), 42]; },
      update(t) { const dk = sstep(2.1, 2.8, t); drop.visible = t > 2.0 && t < 3.0; drop.position.set(0, lerp(4, .5, dk), 0); const wv = sstep(2.8, 4.4, t); wave.visible = wv > 0 && wv < 1; wave.scale.setScalar(.2 + wv * 11); wave.material.opacity = .6 * (1 - wv);
        const grow = t > 10.6; pop0.forEach((b, i) => { b.userData.wig(t + i); const d = Math.hypot(b.position.x, b.position.z); const dead = !b.userData.surv && t > 2.8 + d * .35; b.userData.m.color.set(dead ? '#b8bec2' : (b.userData.surv ? GOLD : TEAL)); b.userData.m.opacity = dead ? .95 - sstep(2.8 + d * .35, 4.5 + d * .35, t) * .9 : .95; b.visible = !(dead && t > 5) && !(grow && b.userData.surv); });
        shield.position.copy(hero.position); shield.visible = t > 5.5 && t < 10.7; shield.scale.setScalar(1 + .08 * Math.sin(t * 5));
        const n = grow ? Math.min(N, Math.floor(Math.pow(2, (t - 10.8) / .75))) : 0; for (let i = 0; i < N; i++) { const [x, z, r] = kp[i]; const on = i < n; q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, r + t * .2)); sc.setScalar(on ? 1 : .0001); m4.compose(V(hero.position.x * (1 - sstep(10.8, 12, t)) + x, .45, hero.position.z * (1 - sstep(10.8, 12, t)) + z), q, sc); kids.setMatrixAt(i, m4); } kids.instanceMatrix.needsUpdate = true;
        const L = this.lbls[3]; const tot = t < 13.6 ? 0 : Math.min(1e6, Math.round(Math.pow(2, (t - 13.6) * 4.8))); L.el.innerHTML = tot >= 1e6 ? 'millones' : tot.toLocaleString('es-CL'); dish.rotation.y = t * .03; } });
  }

  // ---------- 6 · half-finished treatment → superbugs worldwide ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 2.0, .7, '#9fe6dc');
    const blister = new THREE.Group(); const card = rbox(4.2, 2.4, .12, .2, M('#d8dde4', { metalness: .8, roughness: .3 })); blister.add(card); const pills = []; for (let i = 0; i < 10; i++) { const bub = new THREE.Mesh(new THREE.SphereGeometry(.34, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#ffffff', { transparent: true, opacity: .5, roughness: .05 })); bub.rotation.x = Math.PI / 2; const x = -1.6 + (i % 5) * .8, y = i < 5 ? .55 : -.55; bub.position.set(x, y, .06); blister.add(bub); const pl = new THREE.Mesh(new THREE.CapsuleGeometry(.14, .28, 6, 12), M(i < 5 ? '#ffffff' : '#ff8a5c', { roughness: .3 })); pl.position.set(x, y, .2); pl.rotation.z = Math.PI / 2; pl.userData.i = i; blister.add(pl); pills.push(pl); } blister.position.set(-3.2, .6, 0); blister.rotation.set(-.3, .3, 0); g.add(blister);
    const rx = new THREE.Group(); const paper = rbox(1.8, 2.4, .04, .05, M('#ffffff', { roughness: .9 })); rx.add(paper); const rt = textTex(256, 340, (c, W, H) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = INK; c.font = '900 110px Fira Sans'; c.fillText('Rx', 30, 120); c.fillStyle = '#b8c4c8'; for (let i = 0; i < 5; i++) c.fillRect(30, 160 + i * 34, 190 - (i % 2) * 50, 10); }); const rp = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.3), MB('#ffffff', { map: rt })); rp.position.z = .03; rx.add(rp); rx.position.set(0, .6, 0); g.add(rx); const rxX = cross(CORAL, .8); rxX.position.set(0, .6, .3); g.add(rxX);
    const big = bacterium(GOLD, 2.2); big.position.set(3.4, .6, 0); g.add(big);
    const globe = new THREE.Group(); const sph = new THREE.Mesh(new THREE.SphereGeometry(2.6, 48, 32), M('#9fd8e6', { roughness: .6 })); globe.add(sph); const dots = []; for (let i = 0; i < 70; i++) { const u = rnd() * 2 - 1, a = rnd() * 6.28, r = Math.sqrt(1 - u * u); const d = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), MB(CORAL)); d.position.set(r * Math.cos(a) * 2.62, u * 2.62, r * Math.sin(a) * 2.62); d.userData.t = rnd() * 3; globe.add(d); dots.push(d); }
    for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(.85, 16, 12), M('#7cc28a', { roughness: .8 })); const u = rnd() * 1.6 - .8, a = rnd() * 6.28, r = Math.sqrt(1 - u * u); c.scale.setScalar(.75); c.position.set(r * Math.cos(a) * 2.06, u * 2.06, r * Math.sin(a) * 2.06); globe.add(c); } globe.position.set(0, .6, -1); g.add(globe);
    scenes.push({ group: g, step: ['CUIDADO', 'Superbacterias'], bg: () => LAB(),
      labels: [{ html: 'Tratamiento a medias', p: V(-3.2, -1.2, 0), t: .6, t1: 8.0, size: 34 }, { html: 'Sin receta', p: V(0, -1.2, 0), t: 3.2, t1: 8.0, size: 34 }, { html: 'Las más fuertes', p: V(3.4, -1.2, 0), t: 5.2, t1: 8.0, size: 34 }, { html: 'Amenaza para la salud mundial', screen: [960, 230], t: 10.6, size: 44 }],
      cam: (t, u) => [V(lerp(-.6, .6, u), lerp(1.2, 1.6, u), lerp(12, 11, u)), V(0, .6, 0), 38],
      update(t) { const out = sstep(7.8, 8.6, t); pop(blister, .2, t, 1 - out); pills.forEach(p => p.visible = p.userData.i < 5 || t < .2); pop(rx, 3.0, t, 1 - out); pop(rxX, 3.6, t, .8 * (1 - out)); pop(big, 5.0, t, 1 - out); big.userData.wig(t); big.rotation.z = Math.sin(t) * .2;
        const kg = popS(8.2, t); globe.visible = kg > .001; globe.scale.setScalar(Math.max(.001, kg)); globe.rotation.y = t * .25; dots.forEach(d => { d.visible = t > 9.0 + d.userData.t; }); } });
  }

  // ---------- 7 · nobody evolves on purpose ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 1.8, .8, '#9fe6dc'); const cols = [TEAL, '#118ab2', '#8e7dff', GOLD, '#06d6a0', TEAL, GOLD, '#118ab2', '#8e7dff', TEAL];
    const row = cols.map((c, i) => { const b = bacterium(c, .9); b.position.set(-6.3 + i * 1.4, .4 + (i % 2) * .5, 0); b.userData.c = c; g.add(b); return b; });
    const wave = new THREE.Mesh(new THREE.PlaneGeometry(.5, 6), MB('#8e7dff', { transparent: true, opacity: .45, side: THREE.DoubleSide })); wave.position.z = .2; g.add(wave);
    const think = new THREE.Group(); const cl = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), M('#ffffff', { roughness: .5 })); cl.scale.set(1.5, 1, .5); think.add(cl); const x = cross(CORAL, .7); x.position.z = .6; think.add(x); think.position.set(0, 3.2, 0); g.add(think);
    scenes.push({ group: g, step: ['OJO', 'Nadie evoluciona por querer'], bg: () => LAB(),
      labels: [{ html: '¿Decidir? No', p: V(0, 4.8, 0), t: 2.0, t1: 6.6, size: 36 }, { html: 'Sobreviven las que ya eran distintas', screen: [960, 880], t: 7.4, size: 38 }],
      cam: (t, u) => [V(0, lerp(1.6, 1.2, u), lerp(12, 11, u)), V(0, 1.2, 0), 38],
      update(t) { pop(think, 1.8, t, 1 - sstep(6.6, 7.2, t)); const wx = lerp(-8, 8, sstep(5.0, 8.0, t)); wave.position.x = wx; wave.visible = t > 5 && t < 8.1; row.forEach((b, i) => { b.userData.wig(t + i); const hit = wx > b.position.x; const res = b.userData.c === GOLD; b.visible = !(hit && !res && t > 5.2); if (hit && res) b.scale.setScalar(1 + .1 * Math.sin(t * 6)); }); } });
  }

  // ---------- 8 · question ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 2.0, .7, '#9fe6dc');
    const bottle = new THREE.Group(); const bb = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 2.2, 32), M('#ff9f1c', { transparent: true, opacity: .75, roughness: .15 })); bottle.add(bb); const lid = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .5, 32), M('#ffffff', { roughness: .4 })); lid.position.y = 1.35; bottle.add(lid); const lab = new THREE.Mesh(new THREE.CylinderGeometry(.92, .92, 1, 32, 1, true), M('#ffffff', { roughness: .7 })); bottle.add(lab); bottle.position.set(-2, .2, 0); g.add(bottle);
    const q = text3d('?', 2.2, .45, M(TEAL, { metalness: .2, roughness: .3, emissive: TEAL, emissiveIntensity: .2 })); q.position.set(2.0, -.4, 0); g.add(q);
    const bs = []; for (let i = 0; i < 6; i++) { const b = bacterium(GOLD, .6); g.add(b); bs.push(b); }
    scenes.push({ group: g, bg: () => LAB(), cam: (t, u) => [V(lerp(-.5, .5, u), .6, lerp(10.5, 9.5, u)), V(0, .3, 0), 38],
      update(t) { bottle.rotation.y = t * .4; const k = popS(3.5, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t) * .4; bs.forEach((b, i) => { const a = t * .6 + i / 6 * 6.28; b.position.set(-2 + Math.cos(a) * 2.2, .3 + Math.sin(a * 1.3) * 1.2, Math.sin(a) * 1.2); b.rotation.z = a; b.userData.wig(t + i); }); } });
  }

  // ---------- 9 · closing: a book opens and life spills out ----------
  { const g = new THREE.Group(); studio(g, '#ffffff', 2.0, .7, '#9fe6dc');
    const book = new THREE.Group(); const cm = M('#14a39a', { roughness: .5 }); const left = new THREE.Group(), right = new THREE.Group(); const lp = rbox(2.4, .12, 3.2, .05, cm); lp.position.x = -1.2; left.add(lp); const rp = rbox(2.4, .12, 3.2, .05, cm); rp.position.x = 1.2; right.add(rp);
    const pg = M('#fffaf0', { roughness: .9 }); const lpg = rbox(2.2, .2, 3.0, .04, pg); lpg.position.set(-1.1, .14, 0); left.add(lpg); const rpg = rbox(2.2, .2, 3.0, .04, pg); rpg.position.set(1.1, .14, 0); right.add(rpg); book.add(left, right); book.position.set(0, -1.0, 0); g.add(book);
    const fly = []; const fc = [TEAL, GOLD, '#8e7dff', '#06d6a0']; for (let i = 0; i < 18; i++) { const b = bacterium(fc[i % 4], .55); b.userData.o = rnd(); b.userData.a = rnd() * 6.28; g.add(b); fly.push(b); }
    scenes.push({ group: g, bg: () => LAB('#ffffff', '#cfe9e4'), cam: (t, u) => [V(0, lerp(3.2, 2.4, u), lerp(10, 9, u)), V(0, .6, 0), 38],
      update(t) { const o = sstep(.3, 2.0, t); left.rotation.z = lerp(-1.5, 0, o) * -1 * 0 + lerp(1.4, .05, o); right.rotation.z = -lerp(1.4, .05, o); fly.forEach((b, i) => { const a = clamp((t - 1.5 - b.userData.o * 2) / 4, 0, 1); b.visible = a > 0; b.position.set(Math.cos(b.userData.a) * a * 4.5, -1.4 + a * 3.2 + Math.sin(t * 2 + i) * .2, Math.sin(b.userData.a) * a * 2); b.rotation.z = t + i; b.userData.wig(t + i); }); } });
  }

  return {
    theme: 'm2', fonts: ['900 60px "Fira Sans"', '800 40px "Fira Sans"'],
    css: `body.m2{--tfont:'Fira Sans';--chip:${TEAL};--chipt:#fff;--stepbg:${TEAL};--stept:#fff;--tcol:${INK};--bar:${GOLD};--lblbg:rgba(255,255,255,.92);--lblcol:${INK};--accent:${TEAL}}
      body.m2 #titlecard .t{font-weight:900;font-size:108px;color:${INK};text-shadow:0 4px 24px rgba(255,255,255,.8)}
      body.m2 #titlecard .chip{background:${TEAL};color:#fff}
      body.m2 #titlecard .bar{background:linear-gradient(90deg,${TEAL},${GOLD});width:calc(420px * var(--k))}
      body.m2 .lbl.box{background:rgba(255,255,255,.93);color:${INK};border:2px solid ${TEAL};box-shadow:0 6px 24px rgba(20,80,80,.18)}
      body.m2 .lbl.box .s{color:#4a6a70}
      body.m2 .lbl.count{font-weight:900;font-size:64px;background:rgba(255,255,255,.93);color:${INK};border:3px solid ${TEAL};border-radius:18px;padding:10px 30px 14px}
      body.m2 #stept{color:${INK};font-weight:900;text-shadow:0 2px 12px rgba(255,255,255,.9)}
      body.m2 #tagline span{font-weight:900;font-size:66px;color:${INK};text-shadow:0 4px 24px rgba(255,255,255,.9)}`,
    title: { chip: 'BIOLOGÍA', text: 'La evolución está<br>pasando ahora', layout: 'left', hold: 5.4 },
    tagline: 'La evolución está en tu cuerpo,<br>en tu casa y en cada receta médica.', scenes };
}
