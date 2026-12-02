// P08 · Puntaje ponderado y cómo postular — "glossy board game" style: plastic toy pieces with clearcoat, game-board paths and doors, Bungee + Archivo type
import common, { fontFace, loadFonts } from './m_common.js';
export default async function (A) {
  await loadFonts([['Bungee','bungee/files/bungee-latin-400-normal.woff2',400],['Archivo','archivo/files/archivo-latin-800-normal.woff2',800],['Archivo','archivo/files/archivo-latin-700-normal.woff2',700]]);
  const { THREE, V, lerp, sstep, clamp, easeIO, popS, rnd, M, MB, text3d, sprite, envTex } = A;
  const { GT, pop, textTex, check, cross } = common(A);
  const RED = '#ff4d4d', BLUE = '#2f6bff', YEL = '#ffc928', GRN = '#22c36b', PURP = '#8a4dff', ORG = '#ff8a1f', TEAL = '#14b8c8', INK = '#1b1f3a', BOARD = '#fff4dc';
  const BG = () => 'radial-gradient(ellipse at 50% 35%, #fff7e6 0%, #ffe3b8 60%, #f6c98a 100%)';
  const P = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .28, clearcoat: 1, clearcoatRoughness: .15, envMap: envTex, envMapIntensity: .6, ...o });
  const lights = g => { g.add(new THREE.HemisphereLight('#ffffff', '#e8c8a0', 1.1)); const k = new THREE.DirectionalLight('#fff6e8', 1.8); k.position.set(-6, 11, 7); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); const c = k.shadow.camera; c.left = -14; c.right = 14; c.top = 14; c.bottom = -14; c.far = 60; k.shadow.radius = 4; k.shadow.bias = -.0006; g.add(k); };
  const table = (g, c = '#f2d6a8') => { const t = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ color: c, roughness: .8 })); t.rotation.x = -Math.PI / 2; t.receiveShadow = true; g.add(t); const b = new THREE.Mesh(new THREE.BoxGeometry(18, .3, 11), P(BOARD)); b.position.y = .15; b.receiveShadow = true; g.add(b); return b; };
  const sh = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
  function token(c, s = 1) { const g = new THREE.Group(); const base = new THREE.Mesh(new THREE.CylinderGeometry(.3, .36, .14, 24), P(c)); base.position.y = .07; const neck = new THREE.Mesh(new THREE.CylinderGeometry(.12, .24, .5, 20), P(c)); neck.position.y = .38; const head = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 14), P(c)); head.position.y = .75; g.add(base, neck, head); g.scale.setScalar(s); return sh(g); }
  function door(c, label) { const g = new THREE.Group(); const fr = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.3, .3), P('#ffffff')); fr.position.y = 1.15; g.add(fr); const piv = new THREE.Group(); piv.position.set(-.6, 0, .17); g.add(piv); const lf = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.0, .1), P(c)); lf.position.set(.6, 1.05, 0); piv.add(lf); const kn = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), P(YEL)); kn.position.set(1.05, 1.0, .08); piv.add(kn); const light = sprite(GT, '#fff3b0', 2.6, 0); light.position.set(0, 1.1, .1); g.add(light); if (label) { const t = textTex(256, 96, (x, W, H) => { x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 20); x.fill(); x.fillStyle = INK; x.font = '400 54px "Bungee"'; x.textAlign = 'center'; x.fillText(label, W / 2, 70); }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .38), MB('#ffffff', { map: t, transparent: true })); pl.position.set(0, 2.55, .2); g.add(pl); } g.userData = { piv, light }; g.userData.open = k => { piv.rotation.y = -k * 1.4; light.material.opacity = k * .8; }; return sh(g); }
  function block(c, w = 1.2, h = 1.2) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w, 2, 2, 2), P(c)); m.position.y = h / 2; return sh(m); }
  const face = (c, draw, s = 1.0) => { const t = textTex(256, 256, draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), MB('#ffffff', { map: t, transparent: true })); return m; };
  const card = (w, h, pw = 1024, ph = 512) => { const tx = textTex(pw, ph, () => {}); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), MB('#ffffff', { map: tx, transparent: true })); m.userData.cv = tx.image; m.userData.tx = tx; return m; };
  const draw = (m, fn) => { const x = m.userData.cv.getContext('2d'); x.clearRect(0, 0, m.userData.cv.width, m.userData.cv.height); fn(x, m.userData.cv.width, m.userData.cv.height); m.userData.tx.needsUpdate = true; };
  const BF = s => `400 ${s}px "Bungee"`, AF = (w, s) => `${w} ${s}px "Archivo"`;
  const panel = (x, W, H, c = '#ffffff') => { x.fillStyle = c; x.beginPath(); x.roundRect(8, 8, W - 16, H - 16, 34); x.fill(); x.strokeStyle = INK; x.lineWidth = 8; x.stroke(); };
  const FACT = [['NEM', BLUE, 'notas'], ['RANKING', PURP, 'tu colegio'], ['LECTORA', ORG, 'PAES'], ['MATEMÁTICA', GRN, 'PAES']];
  const scenes = [];

  // ---------- 0 · January 2026: 231,000+ people may apply — which programmes, in what order ----------
  { const g = new THREE.Group(); lights(g); table(g); const tiles = []; for (let i = 0; i < 16; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(.9, .12, .9), P([RED, BLUE, YEL, GRN][i % 4])); const a = i / 15; t.position.set(-7 + a * 11, .36, 3.5 - Math.sin(a * Math.PI) * 4.5); g.add(sh(t)); tiles.push(t); }
    const doors = [[RED, 'U1'], [BLUE, 'U2'], [GRN, 'U3'], [PURP, 'U4']].map(([c, l], i) => { const d = door(c, l); d.position.set(4.6 + (i % 2) * 2.0, .3, -3.6 + Math.floor(i / 2) * 2.4 - (i % 2) * .4); d.rotation.y = -.5; g.add(d); return d; });
    const crowd = new THREE.InstancedMesh(new THREE.CylinderGeometry(.08, .12, .3, 10), P('#ffffff'), 400); const dm = new THREE.Object3D(); const cols = [RED, BLUE, YEL, GRN, PURP, ORG, TEAL]; for (let i = 0; i < 400; i++) { const a = i * 2.399, r = Math.sqrt(i) * .17; dm.position.set(-6.6 + Math.cos(a) * r, .45, 3.0 + Math.sin(a) * r * .6); dm.updateMatrix(); crowd.setMatrixAt(i, dm.matrix); crowd.setColorAt(i, new THREE.Color(cols[i % 7])); } crowd.castShadow = true; g.add(crowd);
    const order = [1, 2, 3].map(n => { const c = card(.9, 1.2, 256, 340); draw(c, (x, W, H) => { panel(x, W, H, ['#ffe08a', '#bfe0ff', '#c8f5d8'][n - 1]); x.fillStyle = INK; x.font = BF(170); x.textAlign = 'center'; x.fillText(String(n), W / 2, 230); }); c.position.set(-.6 + n * 1.1, 2.8, .6); g.add(c); return c; });
    scenes.push({ group: g, bg: BG, labels: [{ html: 'Enero de 2026', screen: [1440, 230], t: .6, t1: 2.4, size: 44, cls: 'big' }, { html: 'Más de 231.000 habilitados', screen: [1440, 230], t: 2.5, t1: 8.3, size: 40, cls: 'big' }, { html: '¿Qué carreras?', p: V(5.6, 3.6, -2.4), t: 11.2, size: 32 }, { html: '¿En qué orden?', p: V(1.6, 3.8, .6), t: 12.6, size: 32 }],
      cam: (t, u) => [V(lerp(-4, 2, u), lerp(9, 8, u), lerp(12, 11, u)), V(-.4, .6, 0), 40],
      update(t) { tiles.forEach((tl, i) => pop(tl, .2 + i * .05, t)); doors.forEach((d, i) => pop(d, 11.2 + i * .15, t)); const k = sstep(2.5, 6.0, t); for (let i = 0; i < 400; i++) { const a = i * 2.399, r = Math.sqrt(i) * .17; dm.position.set(-6.6 + Math.cos(a) * r, i / 400 < k ? .45 : -5, 3.0 + Math.sin(a) * r * .6); dm.updateMatrix(); crowd.setMatrixAt(i, dm.matrix); } crowd.instanceMatrix.needsUpdate = true; order.forEach((c, i) => pop(c, 12.6 + i * .2, t)); } });
  }

  // ---------- 1 · how is it decided who gets in? ----------
  { const g = new THREE.Group(); lights(g); table(g); const d = door(BLUE, '?'); d.position.set(0, .3, 0); g.add(d); const tk = token(RED, 1.4); tk.position.set(-2, .3, 1.4); g.add(tk); const q = text3d('?', 1.2, .3, P(YEL)); q.position.set(2.2, 2.4, .4); g.add(q);
    scenes.push({ group: g, bg: BG, cam: (t, u) => [V(lerp(-1, 1, u), 3.2, 8), V(0, 1.4, 0), 40], update(t) { const k = popS(.2, t); q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t * 2) * .4; tk.position.y = .3 + Math.abs(Math.sin(t * 4)) * .12; } });
  }

  // ---------- 2 · factors: NEM, Ranking, PAES scores — all on a 100–1000 scale ----------
  { const g = new THREE.Group(); lights(g); table(g); const blocks = FACT.map(([n, c, s], i) => { const gg = new THREE.Group(); const b = block(c, 1.6, 1.6); gg.add(b); const f = face(c, (x, W, H) => { x.fillStyle = '#ffffff'; x.font = BF(n.length > 7 ? 36 : 54); x.textAlign = 'center'; x.fillText(n, W / 2, 140); x.font = AF(700, 30); x.fillText(s, W / 2, 190); }, 1.5); f.position.set(0, .8, .81); gg.add(f); gg.position.set(-4.5 + i * 3, .3, 0); g.add(gg); return gg; });
    const ruler = card(10, 1.4, 1600, 220); ruler.position.set(0, 3.6, 0); g.add(ruler); draw(ruler, (x, W, H) => { panel(x, W, H); x.fillStyle = INK; x.font = BF(54); x.textAlign = 'left'; x.fillText('100', 40, 140); x.textAlign = 'right'; x.fillText('1000', W - 40, 140); const gr = x.createLinearGradient(220, 0, W - 260, 0); gr.addColorStop(0, '#ffd0a0'); gr.addColorStop(1, '#22c36b'); x.fillStyle = gr; x.beginPath(); x.roundRect(220, 90, W - 480, 50, 25); x.fill(); });
    scenes.push({ group: g, bg: BG, labels: [{ html: 'Un solo puntaje no basta', screen: [960, 230], t: .2, t1: 2.4, size: 40, cls: 'big' }, { html: 'Misma escala: 100 a 1000', screen: [960, 230], t: 17.3, size: 40, cls: 'big' }],
      cam: (t, u) => [V(lerp(-1, 1, u), 4.6, lerp(10, 9.4, u)), V(0, 1.6, 0), 42],
      update(t) { blocks.forEach((b, i) => { pop(b, [4.6, 8.7, 12.8, 14.4][i], t); b.rotation.y = Math.sin(t * .8 + i) * .12; }); ruler.visible = t > 17.0; ruler.scale.x = Math.max(.01, sstep(17.0, 17.8, t)); } });
  }

  // ---------- 3 · weights: 10 % NEM, 20 % Ranking, 30 % Lectora, 40 % Matemática → weighted score ----------
  { const g = new THREE.Group(); lights(g); table(g); const W8 = [.1, .2, .3, .4]; const segs = []; let a0 = Math.PI / 2; W8.forEach((w, i) => { const a = w * Math.PI * 2; const m = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, .5, 48, 1, false, a0, a), P(FACT[i][1])); m.position.set(-3.6, .55, 0); m.userData.mid = a0 + a / 2; g.add(sh(m)); segs.push(m); a0 += a; });
    const sc = card(6.4, 4.6, 1100, 790); sc.position.set(3.2, 2.6, 0); g.add(sc); const ex = [700, 750, 650, 800];
    scenes.push({ group: g, bg: BG, labels: [{ html: 'Ponderación', screen: [960, 230], t: 3.1, t1: 5.3, size: 46, cls: 'big' }, ...['10 %', '20 %', '30 %', '40 %'].map((s, i) => ({ html: `${FACT[i][0]} ${s}`, p: () => V(-3.6 + Math.sin(segs[i].userData.mid) * 2.9, 1.3, Math.cos(segs[i].userData.mid) * 2.9), t: [6.1, 8.7, 9.9, 10.9][i], size: 26 })), { html: 'Tu puntaje ponderado', screen: [960, 230], t: 16.6, size: 42, cls: 'big' }],
      cam: (t, u) => [V(lerp(-1, 0, u), 6.4, lerp(10, 9.6, u)), V(-.2, 1.2, 0), 42],
      update(t) { segs.forEach((s, i) => { const k = sstep([6.1, 8.7, 9.9, 10.9][i], [6.1, 8.7, 9.9, 10.9][i] + .5, t); s.visible = k > 0; s.scale.set(1, Math.max(.01, k), 1); const lift = t > 12.7 && Math.floor((t - 12.7) / .8) === i ? .4 : 0; s.position.y = .55 + lift; });
        sc.visible = t > 12.5; if (sc.visible) draw(sc, (x, W, H) => { panel(x, W, H); x.fillStyle = INK; x.font = BF(46); x.textAlign = 'left'; x.fillText('EJEMPLO', 50, 90); let sum = 0; FACT.forEach(([n, c], i) => { const on = t > 12.7 + i * .8; if (!on) return; const v = ex[i] * W8[i]; sum += v; x.fillStyle = c; x.beginPath(); x.roundRect(50, 130 + i * 110, 30, 70, 8); x.fill(); x.fillStyle = INK; x.font = AF(800, 46); x.fillText(`${n}  ${ex[i]} × ${Math.round(W8[i] * 100)} %`, 100, 182 + i * 110); x.textAlign = 'right'; x.fillText('= ' + v.toFixed(0), W - 50, 182 + i * 110); x.textAlign = 'left'; }); if (t > 16.4) { x.fillStyle = YEL; x.beginPath(); x.roundRect(40, 590, W - 80, 150, 28); x.fill(); x.fillStyle = INK; x.font = BF(70); x.textAlign = 'center'; x.fillText('PONDERADO ' + sum.toFixed(0), W / 2, 690); } }); } });
  }

  // ---------- 4 · same scores, different programmes — strong in Math? go where Math weighs more ----------
  { const g = new THREE.Group(); lights(g); table(g); const mk = (ws, x0, lbl, tot) => { const gg = new THREE.Group(); let h0 = 0; ws.forEach((w, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(1.4, w * 6, 1.4), P(FACT[i][1])); b.position.y = h0 + w * 3 + .3; h0 += w * 6; gg.add(sh(b)); }); const c = card(2.8, 1.3, 520, 240); draw(c, (x, W, H) => { panel(x, W, H, '#ffffff'); x.fillStyle = INK; x.font = BF(44); x.textAlign = 'center'; x.fillText(lbl, W / 2, 80); x.font = BF(84); x.fillStyle = '#e04a4a'; x.fillText(String(tot), W / 2, 190); }); c.position.set(0, 7.2, 0); gg.add(c); gg.position.x = x0; g.add(gg); return gg; };
    const A1 = mk([.1, .2, .3, .4], -2.6, 'CARRERA A', 735), B1 = mk([.1, .2, .4, .3], 2.6, 'CARRERA B', 720);
    scenes.push({ group: g, bg: BG, labels: [{ html: 'Mismos puntajes', screen: [960, 230], t: .2, t1: 4.5, size: 40 }, { html: 'Donde Matemática pesa más', screen: [960, 230], t: 6.2, size: 40, cls: 'big' }],
      cam: (t, u) => [V(0, 5.0, lerp(13, 12.4, u)), V(0, 3.6, 0), 42], update(t) { pop(A1, .3, t); pop(B1, .7, t); A1.position.y = t > 6.2 ? Math.abs(Math.sin(t * 4)) * .15 : 0; } });
  }

  // ---------- 5 · up to 20 programmes in strict order; you are placed in the highest one you reach ----------
  { const g = new THREE.Group(); lights(g); table(g); const slots = []; for (let i = 0; i < 20; i++) { const c = card(2.4, .5, 600, 120); draw(c, (x, W, H) => { x.fillStyle = i < 3 ? ['#ffe08a', '#bfe0ff', '#c8f5d8'][i] : '#ffffff'; x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 20); x.fill(); x.strokeStyle = INK; x.lineWidth = 5; x.stroke(); x.fillStyle = INK; x.font = BF(56); x.textAlign = 'left'; x.fillText(String(i + 1), 24, 86); x.font = AF(700, 44); x.fillText('Carrera ' + String.fromCharCode(65 + i), 130, 82); }); c.position.set(-3.4 + Math.floor(i / 10) * 2.8, 5.6 - (i % 10) * .56, 0); g.add(c); slots.push(c); }
    const tk = token(RED, 1.0); g.add(tk); const ck = check('#22c36b', .45), xx = cross('#ff4d4d', .35); g.add(ck, xx);
    scenes.push({ group: g, bg: BG, labels: [{ html: 'Hasta 20 carreras', screen: [1440, 230], t: 2.0, t1: 5.4, size: 40, cls: 'big' }, { html: 'En estricto orden', screen: [1440, 330], t: 3.9, t1: 5.4, size: 36 }, { html: 'La más alta en la que alcanzas cupo', screen: [1530, 230], t: 5.6, size: 30, cls: 'big' }],
      cam: (t, u) => [V(lerp(-1, 0, u), 3.6, lerp(10, 9.6, u)), V(-.6, 3.0, 0), 42],
      update(t) { slots.forEach((c, i) => pop(c, 2.0 + i * .08, t, 1)); const step = clamp(Math.floor((t - 6.0) / 1.0), 0, 2); const sl = slots[step]; tk.visible = t > 5.8; tk.position.set(sl.position.x - 1.55, sl.position.y - .3, .3); xx.visible = t > 6.6 && step >= 1; xx.position.set(slots[0].position.x + 1.5, slots[0].position.y, .4); ck.visible = t > 8.0; ck.position.set(slots[2].position.x + 2.4, slots[2].position.y, .4); } });
  }

  // ---------- 6 · twist: a hard first choice costs you nothing; the mistake is ordering out of fear ----------
  { const g = new THREE.Group(); lights(g); table(g); const d1 = door(RED, '1'), d2 = door(BLUE, '2'), d3 = door(GRN, '3'); [d1, d2, d3].forEach((d, i) => { d.position.set(-3.6 + i * 3.6, .3, -1); g.add(d); }); const tk = token(YEL, 1.3); g.add(tk); const xx = cross('#ff4d4d', .5); g.add(xx);
    const lst = card(4.0, 3.2, 700, 560); lst.position.set(3.4, 2.6, 2.0); lst.rotation.y = -.4; g.add(lst);
    scenes.push({ group: g, bg: BG, step: ['EL GIRO', 'Ordenar por lo que quieres'], labels: [{ html: 'No pierdes oportunidades', screen: [960, 230], t: 1.2, t1: 5.0, size: 40, cls: 'big' }, { html: 'El error: ordenar por miedo', screen: [960, 230], t: 10.6, size: 40, cls: 'big' }],
      cam: (t, u) => [V(lerp(-1, 1, u), 4.2, lerp(11, 10.4, u)), V(0, 1.4, 0), 42],
      update(t) { const p = t < 5.2 ? 0 : t < 7.1 ? 1 : 2; const tx = [-3.6, 0, 3.6][Math.min(p, 1)]; tk.position.set(lerp(tk.position.x, tx, .15), .3, 1.0); d1.userData.open(0); xx.visible = t > 5.2 && t < 10.4; xx.position.set(-3.6, 1.6, -.6); d2.userData.open(sstep(7.1, 8.0, t) * (t < 10.4 ? 1 : 0)); lst.visible = t > 10.6; if (lst.visible) draw(lst, (x, W, H) => { panel(x, W, H); x.fillStyle = INK; x.font = BF(44); x.textAlign = 'left'; x.fillText('POR MIEDO', 40, 80); ['3 · la segura', '1 · la que quiero', '2 · la otra'].forEach((s, i) => { x.font = AF(800, 48); x.fillText(s, 50, 170 + i * 90); }); if (t > 13.8) { x.strokeStyle = '#ff4d4d'; x.lineWidth = 14; x.beginPath(); x.moveTo(40, 120); x.lineTo(W - 40, 430); x.moveTo(W - 40, 120); x.lineTo(40, 430); x.stroke(); } }); } });
  }

  // ---------- 7 · before applying: cut-off scores, minimum requirements, safe options, official DEMRE info ----------
  { const g = new THREE.Group(); lights(g); table(g); const cl = card(9, 5.2, 1400, 810); cl.position.set(0, 3.0, -1); g.add(cl); const items = [['Puntajes de corte de años anteriores', 1.3], ['Requisitos mínimos de cada carrera', 3.8], ['Opciones con buenas posibilidades', 5.8], ['Información oficial del DEMRE', 9.0]];
    scenes.push({ group: g, bg: BG, labels: [{ html: 'Las reglas pueden cambiar', screen: [960, 905 - 70], t: 11.7, size: 34 }],
      cam: (t, u) => [V(0, 3.4, lerp(10, 9.4, u)), V(0, 3.0, -1), 42],
      update(t) { draw(cl, (x, W, H) => { panel(x, W, H); x.fillStyle = INK; x.font = BF(60); x.textAlign = 'left'; x.fillText('ANTES DE POSTULAR', 60, 110); items.forEach(([s, t0], i) => { const on = t > t0; x.fillStyle = on ? '#22c36b' : '#e8dcc4'; x.beginPath(); x.roundRect(60, 180 + i * 145, 90, 90, 18); x.fill(); if (on) { x.strokeStyle = '#fff'; x.lineWidth = 14; x.beginPath(); x.moveTo(80, 225 + i * 145); x.lineTo(100, 250 + i * 145); x.lineTo(132, 200 + i * 145); x.stroke(); } x.fillStyle = on ? INK : '#b8a888'; x.font = AF(800, 54); x.fillText(s, 180, 245 + i * 145); }); }); } });
  }

  // ---------- 8 · question: order by what you want, or by what you think you can reach? ----------
  { const g = new THREE.Group(); lights(g); table(g); const cs = [1, 2, 3].map(n => { const c = card(1.2, 1.6, 256, 340); draw(c, (x, W, H) => { panel(x, W, H, ['#ffe08a', '#bfe0ff', '#c8f5d8'][n - 1]); x.fillStyle = INK; x.font = BF(170); x.textAlign = 'center'; x.fillText(String(n), W / 2, 230); }); c.position.set(-1.6 + (n - 1) * 1.6, 2.4, 0); g.add(c); return c; }); const sA = card(3.6, 1.0, 700, 190), sB = card(3.6, 1.0, 700, 190); draw(sA, (x, W, H) => { panel(x, W, H, '#22c36b'); x.fillStyle = '#fff'; x.font = BF(52); x.textAlign = 'center'; x.fillText('LO QUE QUIERES', W / 2, 120); }); draw(sB, (x, W, H) => { panel(x, W, H, '#ff8a1f'); x.fillStyle = '#fff'; x.font = BF(44); x.textAlign = 'center'; x.fillText('LO QUE CREES QUE ALCANZAS', W / 2, 118); }); sA.position.set(-2.6, .9, 1); sB.position.set(2.6, .9, 1); g.add(sA, sB); const q = text3d('?', 1.0, .25, P(RED)); q.position.set(0, 4.0, 0); g.add(q);
    scenes.push({ group: g, bg: BG, cam: (t, u) => [V(0, 3.0, lerp(8.4, 8.0, u)), V(0, 2.2, 0), 42], update(t) { cs.forEach((c, i) => pop(c, 1.8 + i * .2, t, 1)); pop(sA, 5.2, t, 1); pop(sB, 7.5, t, 1); const k = popS(1.6, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t * 2) * .4; } });
  }

  // ---------- 9 · closing: doors open ----------
  { const g = new THREE.Group(); lights(g); table(g); const ds = [RED, BLUE, GRN, PURP, ORG].map((c, i) => { const d = door(c); d.position.set(-5 + i * 2.5, .3, -1); g.add(d); return d; }); const tk = token(YEL, 1.3); tk.position.set(0, .3, 2); g.add(tk);
    scenes.push({ group: g, bg: BG, cam: (t, u) => [V(lerp(-1, 1, u), 3.6, 10), V(0, 1.4, 0), 42], update(t) { ds.forEach((d, i) => d.userData.open(sstep(.4 + i * .3, 1.4 + i * .3, t))); tk.position.y = .3 + Math.abs(Math.sin(t * 3)) * .15; } });
  }

  return {
    theme: 'p8', fonts: ['400 60px "Bungee"', '800 60px "Archivo"', '700 60px "Archivo"'],
    css: `${fontFace('Bungee', 'bungee/files/bungee-latin-400-normal.woff2', 400)}${fontFace('Archivo', 'archivo/files/archivo-latin-800-normal.woff2', 800)}${fontFace('Archivo', 'archivo/files/archivo-latin-700-normal.woff2', 700)}
      body.p8{--tfont:'Bungee';--chip:${RED};--chipt:#fff;--stepbg:${BLUE};--stept:${INK};--tcol:${INK};--bar:${YEL};--lblbg:#fff;--accent:${RED}}
      body.p8 #titlecard .t{font-family:'Bungee';font-weight:400;font-size:84px;line-height:1.1;color:#ffffff;text-shadow:5px 5px 0 ${INK}}
      body.p8 #titlecard .chip{background:${YEL};color:${INK};font-family:'Bungee';border-radius:10px;border:3px solid ${INK}}
      body.p8 #titlecard .bar{background:${RED};height:12px;border-radius:6px;width:calc(380px * var(--k))}
      body.p8 .lbl.box{font-family:'Archivo';font-weight:800;font-size:1.1em;background:#fff;color:${INK};border:4px solid ${INK};border-radius:16px;box-shadow:0 6px 0 ${INK}}
      body.p8 .lbl.big{font-family:'Bungee';font-weight:400;font-size:1.05em;background:${YEL};color:${INK};border:4px solid ${INK};border-radius:16px;padding:6px 28px 6px;box-shadow:0 7px 0 ${INK}}
      body.p8 #stept{font-family:'Archivo';font-weight:800} body.p8 #stepn{font-family:'Bungee';border-radius:10px}
      body.p8 #tagline span{font-family:'Bungee';font-weight:400;font-size:66px;line-height:1.2;color:#fff;text-shadow:5px 5px 0 ${INK}}`,
    title: { chip: 'PAES · POSTULACIÓN', text: 'Puntaje ponderado<br>y cómo postular', layout: 'left', hold: 5.4 },
    tagline: 'Tu puntaje abre puertas.<br>Tu postulación decide cuál cruzas.', scenes };
}
