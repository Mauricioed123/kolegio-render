// M08 · La paradoja del cumpleaños — "pop infographic" style: flat bold colours, near-isometric tele camera, chunky tokens, live counters, Space Grotesk type
import common, { fontFace } from './m_common.js';
export default async function (A) {
  const { THREE, V, lerp, sstep, clamp, easeIO, popS, rnd, M, MB, text3d, sprite } = A;
  const { GT, pop, textTex, check } = common(A);
  const BLUE = '#2b59ff', PINK = '#ff4f8b', YEL = '#ffd23f', MINT = '#2ee6a6', INK = '#141414', PAPER = '#f5f3ee', GREEN = '#2fbf5f', ORANGE = '#ff8a2b', PURPLE = '#8b5cff';
  const BG = (c = PAPER) => `radial-gradient(circle at 50% 40%, #ffffff 0%, ${c} 60%, #e6e2d8 100%)`;
  const F = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const lights = g => { g.add(new THREE.HemisphereLight('#ffffff', '#e8e2d6', 2.0)); const k = new THREE.DirectionalLight('#ffffff', 1.1); k.position.set(-6, 12, 8); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); const c = k.shadow.camera; c.left = -14; c.right = 14; c.top = 14; c.bottom = -14; c.far = 60; k.shadow.bias = -.0006; g.add(k); };
  const floor = (g, c = '#fbf8f2') => { const f = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), F(c)); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; g.add(f); return f; };
  const iso = (dist, target, ang = .78) => [V(target.x + dist * Math.sin(ang) * .82, target.y + dist * .62, target.z + dist * Math.cos(ang) * .82), target, 18];
  const COLS = [BLUE, PINK, YEL, MINT, ORANGE, PURPLE, GREEN, '#ff5a5a'];
  function pawn(c, s = 1) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, .55, 20), F(c)); b.position.y = .28; const h = new THREE.Mesh(new THREE.SphereGeometry(.2, 18, 12), F(c)); h.position.y = .72; [b, h].forEach(m => { m.castShadow = true; g.add(m); }); g.scale.setScalar(s); g.userData.mats = [b.material, h.material]; return g; }
  function shield(c) { const sh = new THREE.Shape(); sh.moveTo(-.4, .45); sh.lineTo(.4, .45); sh.lineTo(.4, -.05); sh.quadraticCurveTo(.35, -.4, 0, -.55); sh.quadraticCurveTo(-.35, -.4, -.4, -.05); sh.lineTo(-.4, .45); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: false }), F(c)); m.castShadow = true; return m; }
  const cake = (s = 1) => { const g = new THREE.Group(); const c1 = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .22, 20), F(PINK)); const c2 = new THREE.Mesh(new THREE.CylinderGeometry(.31, .31, .06, 20), F('#ffffff')); c2.position.y = .13; const cd = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .2, 8), F(YEL)); cd.position.y = .26; const fl = sprite(GT, '#ffb347', .3, .9); fl.position.y = .4; g.add(c1, c2, cd, fl); g.scale.setScalar(s); return g; };
  const lineMesh = (a, b, c = INK, r = .02) => { const d = b.clone().sub(a); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6), MB(c)); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); m.scale.y = d.length(); return m; };
  const card = (w, h, pw = 1024, ph = 512) => { const tx = textTex(pw, ph, () => {}); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), MB('#ffffff', { map: tx, transparent: true })); m.userData.cv = tx.image; m.userData.tx = tx; return m; };
  const face = (m, a) => m.lookAt(m.position.clone().add(V(Math.sin(a) * .82, .62, Math.cos(a) * .82)));
  const draw = (m, fn) => { const x = m.userData.cv.getContext('2d'); x.clearRect(0, 0, m.userData.cv.width, m.userData.cv.height); fn(x, m.userData.cv.width, m.userData.cv.height); m.userData.tx.needsUpdate = true; };
  const FONT = (w, s) => `${w} ${s}px "Space Grotesk"`;
  const pNo = n => { let p = 1; for (let i = 0; i < n; i++) p *= (365 - i) / 365; return p; };
  const scenes = [];

  // ---------- 0 · World Cup 2014: 32 teams × 23 players; a reporter checks birthdays ----------
  { const g = new THREE.Group(); lights(g); floor(g); const pitch = new THREE.Mesh(new THREE.BoxGeometry(10, .12, 6.4), F(GREEN)); pitch.position.y = .06; pitch.receiveShadow = true; g.add(pitch); const lines = []; const L = (a, b) => { const m = lineMesh(a, b, '#ffffff', .03); g.add(m); lines.push(m); }; const y = .13; L(V(-4.8, y, -3), V(4.8, y, -3)); L(V(-4.8, y, 3), V(4.8, y, 3)); L(V(-4.8, y, -3), V(-4.8, y, 3)); L(V(4.8, y, -3), V(4.8, y, 3)); L(V(0, y, -3), V(0, y, 3)); const cc = new THREE.Mesh(new THREE.TorusGeometry(.9, .03, 6, 40), MB('#ffffff')); cc.rotation.x = Math.PI / 2; cc.position.y = y; g.add(cc);
    const shields = []; for (let i = 0; i < 32; i++) { const s = shield(COLS[i % 8]); const a = i / 32 * Math.PI * 2; s.position.set(Math.cos(a) * 7.4, .6, Math.sin(a) * 5.2); s.lookAt(0, .6, 0); g.add(s); shields.push(s); }
    const team = []; for (let i = 0; i < 23; i++) { const p = pawn(i < 11 ? BLUE : '#8aa4ff', .9); const col = i % 6, row = Math.floor(i / 6); p.position.set(-3.4 + col * 1.35 + (row % 2) * .4, .12, -2 + row * 1.25); g.add(p); team.push(p); }
    const clip = card(3.2, 4.0, 512, 640); clip.position.set(5.6, 2.6, 2.6); face(clip, .9); g.add(clip);
    scenes.push({ group: g, bg: () => BG(), labels: [{ html: 'Mundial de Brasil · 2014', screen: [1440, 230], t: 2.5, t1: 7.6, size: 40, cls: 'big' }, { html: '32 selecciones', screen: [1440, 230], t: 5.4, t1: 7.8, size: 38 }, { html: '23 jugadores cada una', screen: [1440, 230], t: 7.9, t1: 10.2, size: 38 }, { html: 'Fechas de nacimiento', p: V(5.6, 5.4, 2.2), t: 16.2, size: 32 }],
      cam: (t, u) => { const k = easeIO(sstep(9.6, 11.6, t)); return iso(lerp(40, 30, k), V(lerp(0, 1.4, k), .6, lerp(0, .6, k)), lerp(.7, .95, u)); },
      update(t) { shields.forEach((s, i) => pop(s, 5.4 + i * .04, t)); team.forEach((p, i) => pop(p, 7.9 + i * .05, t)); pop(clip, 10.4, t, 1); draw(clip, (x, W, H) => { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(8, 8, W - 16, H - 16, 24); x.fill(); x.strokeStyle = INK; x.lineWidth = 8; x.stroke(); x.fillStyle = INK; x.font = FONT(700, 44); x.fillText('Jugador · cumpleaños', 34, 74); const n = Math.floor(sstep(16.2, 19.8, t) * 11); for (let i = 0; i < n; i++) { x.fillStyle = COLS[i % 8]; x.fillRect(34, 110 + i * 46, 26, 26); x.fillStyle = INK; x.font = FONT(500, 32); x.fillText(`#${i + 1}  ·  ${((i * 37) % 28) + 1}/${((i * 5) % 12) + 1}`, 76, 134 + i * 46); } }); } });
  }

  // ---------- 1 · 16 of 32 squads (exactly half) had two teammates with the same birthday ----------
  { const g = new THREE.Group(); lights(g); floor(g); const sh = []; for (let i = 0; i < 32; i++) { const s = shield('#c8c2b6'); s.rotation.x = -Math.PI / 2; s.position.set(-5.6 + (i % 8) * 1.6, .12, -2.4 + Math.floor(i / 8) * 1.6); g.add(s); sh.push(s); } const hits = [0, 3, 5, 6, 9, 10, 12, 15, 17, 18, 20, 23, 25, 27, 28, 30];
    const pair = new THREE.Group(); const pa = pawn(BLUE, 1.6), pb = pawn(PINK, 1.6); pa.position.x = -1.1; pb.position.x = 1.1; const ck = cake(1.4); ck.position.set(0, 1.6, 0); pair.add(pa, pb, ck); pair.position.set(0, .1, 4.6); g.add(pair);
    scenes.push({ group: g, bg: () => BG(), labels: [{ html: '16 de 32', screen: [960, 220], t: 2.7, t1: 6.3, size: 64, cls: 'big' }, { html: 'Justo la mitad', screen: [960, 220], t: 5.4, t1: 6.3, size: 40 }, { html: 'Mismo cumpleaños', p: V(0, 3.6, 4.6), t: 6.5, size: 36 }],
      cam: (t, u) => iso(lerp(32, 29, u), V(0, .4, 1.2), .7),
      update(t) { sh.forEach((s, i) => { const on = hits.indexOf(i); s.material.color.set(on >= 0 && t > 2.7 + on * .12 ? PINK : '#c8c2b6'); s.position.y = .12 + (on >= 0 && t > 2.7 + on * .12 ? .15 : 0); }); pop(pair, 6.5, t, 1); ck.rotation.y = t; } });
  }

  // ---------- 2 · 365 days vs 23 people — seems unlikely… or not? ----------
  { const g = new THREE.Group(); lights(g); floor(g); const N = 365, cols = 25; const days = new THREE.InstancedMesh(new THREE.BoxGeometry(.32, .08, .32), F('#ffffff'), N); const dm = new THREE.Object3D(); for (let i = 0; i < N; i++) { dm.position.set(-4 + (i % cols) * .36, .04, -2.9 + Math.floor(i / cols) * .36); dm.updateMatrix(); days.setMatrixAt(i, dm.matrix); days.setColorAt(i, new THREE.Color(Math.floor(i / 30.4) % 2 ? '#e8e4da' : '#ffffff')); } days.receiveShadow = true; g.add(days);
    const people = []; for (let i = 0; i < 23; i++) { const p = pawn(COLS[i % 8], .7); p.userData.d = Math.floor(rnd() * 365); g.add(p); people.push(p); }
    const q = text3d('?', 1.4, .3, F(PINK)); q.position.set(6.4, 1.2, 0); g.add(q);
    scenes.push({ group: g, bg: () => BG(), labels: [{ html: '365 días', p: V(0, .3, -3.4), t: 1.5, size: 36 }, { html: '23 personas', p: V(7, 1.2, 2.6), t: 4.3, t1: 10.8, size: 36 }, { html: 'Parece muy difícil', screen: [960, 220], t: 7.2, t1: 10.8, size: 40 }, { html: '¿O no?', screen: [960, 220], t: 11.0, size: 52, cls: 'big' }],
      cam: (t, u) => iso(lerp(30, 27, u), V(1.6, .2, 0), lerp(.55, .75, u)),
      update(t) { people.forEach((p, i) => { const k = sstep(4.3 + i * .08, 5.2 + i * .08, t); const d = p.userData.d; const tx = -4 + (d % cols) * .36, tz = -2.9 + Math.floor(d / cols) * .36; p.position.set(lerp(7.4 + (i % 5) * .5, tx, sstep(7.6, 9.6, t)), lerp(.1, .08, k), lerp(1.4 + Math.floor(i / 5) * .6, tz, sstep(7.6, 9.6, t))); p.scale.setScalar(.7 * k); p.visible = k > 0; }); const k = popS(11.0, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t * 2) * .4; } });
  }

  // ---------- 3 · the wrong question vs the real question ----------
  { const g = new THREE.Group(); lights(g); floor(g); const ring = (cx, hl) => { const ps = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const p = pawn(i === 0 && hl ? PINK : '#9aa4c0', .7); p.position.set(cx + Math.cos(a) * 2.0, .02, Math.sin(a) * 2.0); g.add(p); ps.push(p); } return ps; }; const A1 = ring(-4.2, true), B1 = ring(4.2, false);
    const linesA = A1.slice(1).map(p => { const m = lineMesh(A1[0].position.clone().setY(.5), p.position.clone().setY(.5), PINK, .025); g.add(m); return m; }); const linesB = []; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) { const m = lineMesh(B1[i].position.clone().setY(.5), B1[j].position.clone().setY(.5), BLUE, .015); g.add(m); linesB.push(m); }
    scenes.push({ group: g, bg: () => BG(), labels: [{ html: '¿Alguien igual que yo?', p: V(-4.2, 2.4, -2.4), t: .2, size: 34 }, { html: '¿Alguna pareja, cualquiera?', p: V(4.2, 2.4, -2.4), t: 5.4, size: 34, cls: 'big' }],
      cam: (t, u) => iso(32, V(0, .3, 0), .7),
      update(t) { linesA.forEach((m, i) => m.visible = t > .6 + i * .08); linesB.forEach((m, i) => m.visible = t > 5.6 + i * .025); B1.forEach(p => p.userData.mats.forEach(mm => mm.color.set(t > 5.4 ? BLUE : '#9aa4c0'))); } });
  }

  // ---------- 4 · count the pairs: 23 × 22 ÷ 2 = 253 chances ----------
  { const g = new THREE.Group(); lights(g); floor(g); const ps = []; for (let i = 0; i < 23; i++) { const a = i / 23 * Math.PI * 2; const p = pawn(COLS[i % 8], .7); p.position.set(Math.cos(a) * 3.6, .02, Math.sin(a) * 3.6); g.add(p); ps.push(p); } const ls = []; for (let i = 0; i < 23; i++) for (let j = i + 1; j < 23; j++) { const m = lineMesh(ps[i].position.clone().setY(.45), ps[j].position.clone().setY(.45), INK, .008); m.material.transparent = true; m.material.opacity = .45; g.add(m); ls.push(m); } const order = ls.map((_, i) => i).sort((a, b) => ((a * 97) % 253) - ((b * 97) % 253));
    const cnt = card(4.2, 1.6, 1024, 380); cnt.position.set(5.6, 2.0, 1.2); face(cnt, .7); g.add(cnt);
    scenes.push({ group: g, bg: () => BG(), labels: [{ html: 'Cada uno con los otros 22', screen: [960, 220], t: 3.6, t1: 6.5, size: 38 }, { html: '253 oportunidades de coincidir', screen: [960, 220], t: 11.2, size: 42, cls: 'big' }],
      cam: (t, u) => iso(lerp(32, 30, u), V(1.4, .5, 0), .7),
      update(t) { const n = Math.round(sstep(3.6, 10.6, t) * 253); order.forEach((idx, k) => ls[idx].visible = k < n); ps.forEach((p, i) => p.position.y = .02 + (i === Math.floor(t * 4) % 23 && t < 6.5 && t > 3.6 ? .2 : 0)); draw(cnt, (x, W, H) => { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(8, 8, W - 16, H - 16, 30); x.fill(); x.strokeStyle = INK; x.lineWidth = 8; x.stroke(); x.fillStyle = INK; x.textAlign = 'center'; x.font = FONT(700, 64); x.fillText(t > 6.7 ? '23 × 22 ÷ 2' : 'parejas', W / 2, 110); x.fillStyle = PINK; x.font = FONT(700, 150); x.fillText(String(n), W / 2, 290); }); } });
  }

  // ---------- 5 · the opposite: nobody matches — multiply 365/365 × 364/365 × … → below one half ----------
  { const g = new THREE.Group(); lights(g); floor(g); const row = []; for (let i = 0; i < 23; i++) { const p = pawn(COLS[i % 8], .6); p.position.set(-6.6 + i * .6, .02, 2.2); g.add(p); row.push(p); }
    const barBg = new THREE.Mesh(new THREE.BoxGeometry(10, .5, .8), F('#e2ddd2')); barBg.position.set(0, .25, -1.2); g.add(barBg); const barF = new THREE.Mesh(new THREE.BoxGeometry(10, .55, .82), F(MINT)); barF.geometry.translate(5, 0, 0); barF.position.set(-5, .28, -1.2); barF.castShadow = true; g.add(barF); const half = lineMesh(V(0, 0, -1.8), V(0, 1.4, -1.8), INK, .03); g.add(half);
    const eq = card(10, 2.2, 1400, 300); eq.position.set(0, 3.0, -1.6); face(eq, .62); g.add(eq);
    scenes.push({ group: g, bg: () => BG(), labels: [{ html: '¿Que nadie coincida?', screen: [960, 220], t: 4.8, t1: 7.7, size: 40, cls: 'big' }, { html: 'Menos de la mitad', screen: [960, 220], t: 24.0, size: 44, cls: 'big' }, { html: '50 %', p: V(0, 1.7, -1.8), t: 19.7, size: 28 }],
      cam: (t, u) => iso(lerp(30, 28, u), V(0, 1.0, 0), .62),
      update(t) { const n = t < 7.9 ? 0 : t < 10.6 ? 1 : t < 14.8 ? 2 : t < 18.5 ? 3 : Math.min(23, 3 + Math.floor((t - 18.5) * 4.2)); row.forEach((p, i) => { p.visible = i < Math.max(n, t > 7.9 ? 1 : 0); p.position.y = .02 + (i === n - 1 ? .25 : 0); }); const pr = pNo(Math.max(n, 1)); barF.scale.x = Math.max(.01, n ? pr : 1); barF.material.color.set(pr < .5 ? PINK : MINT); half.visible = t > 19.7;
        draw(eq, (x, W, H) => { x.textAlign = 'center'; x.fillStyle = INK; x.font = FONT(700, 72); const parts = ['365/365', '× 364/365', '× 363/365', '× …']; let s = ''; for (let i = 0; i < Math.min(n, 4); i++) s += (i ? ' ' : '') + parts[i]; if (n >= 4) s = '365/365 × 364/365 × 363/365 × … (' + n + ')'; x.font = FONT(700, n >= 4 ? 58 : 76); x.fillText(s, W / 2, 110); x.font = FONT(700, 96); x.fillStyle = pr < .5 ? PINK : '#1a8a5a'; if (n) x.fillText((pr * 100).toFixed(1).replace('.', ',') + ' %', W / 2, 240); }); } });
  }

  // ---------- 6 · 23 → 50.7 %, 30 → 70 %, 70 → 99.9 % ----------
  { const g = new THREE.Group(); lights(g); floor(g); const ch = card(11, 6.2, 1400, 800); ch.position.set(0, 3.2, 0); g.add(ch);
    scenes.push({ group: g, bg: () => BG(), labels: [], cam: (t, u) => [V(0, 3.2, lerp(22, 21, u)), V(0, 3.2, 0), 18],
      update(t) { draw(ch, (x, W, H) => { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(6, 6, W - 12, H - 12, 36); x.fill(); x.strokeStyle = INK; x.lineWidth = 8; x.stroke(); const X0 = 140, X1 = 1320, Y0 = 690, Y1 = 90; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.moveTo(X0, Y1); x.lineTo(X0, Y0); x.lineTo(X1, Y0); x.stroke(); x.fillStyle = INK; x.font = FONT(700, 34); x.textAlign = 'center'; for (let n = 0; n <= 70; n += 10) x.fillText(String(n), X0 + n / 70 * (X1 - X0), Y0 + 44); x.textAlign = 'right'; [0, 50, 100].forEach(v => x.fillText(v + '%', X0 - 14, Y0 - v / 100 * (Y0 - Y1) + 12)); x.textAlign = 'left'; x.fillText('personas →', X1 - 200, Y0 - 16);
          x.setLineDash([12, 10]); x.strokeStyle = '#bbb'; x.lineWidth = 3; x.beginPath(); x.moveTo(X0, Y0 - .5 * (Y0 - Y1)); x.lineTo(X1, Y0 - .5 * (Y0 - Y1)); x.stroke(); x.setLineDash([]);
          const kmax = sstep(.2, 13.5, t) * 70; x.strokeStyle = BLUE; x.lineWidth = 10; x.beginPath(); for (let n = 1; n <= kmax; n += .5) { const p = 1 - pNo(Math.floor(n)); const px = X0 + n / 70 * (X1 - X0), py = Y0 - p * (Y0 - Y1); n === 1 ? x.moveTo(px, py) : x.lineTo(px, py); } x.stroke();
          [[23, .2, '50,7 %'], [30, 8.1, '70,6 %'], [70, 14.0, '99,9 %']].forEach(([n, t0, s]) => { if (t < t0) return; const p = 1 - pNo(n); const px = X0 + n / 70 * (X1 - X0), py = Y0 - p * (Y0 - Y1); x.fillStyle = PINK; x.beginPath(); x.arc(px, py, 16, 0, 7); x.fill(); x.fillStyle = INK; x.font = FONT(700, 46); x.textAlign = n === 70 ? 'right' : 'left'; x.fillText(`${n} → ${s}`, px + (n === 70 ? -24 : 24), py + (n === 70 ? 60 : 50)); x.textAlign = 'left'; }); }); } });
  }

  // ---------- 7 · twist: someone with YOUR birthday needs ~253 people — the same number as the pairs ----------
  { const g = new THREE.Group(); lights(g); floor(g); const me = pawn(PINK, 1.6); me.position.set(0, .02, 0); g.add(me); const crowd = new THREE.InstancedMesh(new THREE.CylinderGeometry(.16, .2, .5, 10), F('#9aa4c0'), 253); const dm = new THREE.Object3D(); const pos = []; for (let i = 0; i < 253; i++) { const a = i * 2.399, r = 1.6 + Math.sqrt(i) * .42; pos.push([Math.cos(a) * r, Math.sin(a) * r]); } g.add(crowd); const big = card(5, 2.4, 1024, 480); big.position.set(5.4, 2.8, 1.6); face(big, .75); g.add(big); const ck = cake(1.6); ck.position.set(0, 2.2, 0); g.add(ck);
    scenes.push({ group: g, bg: () => BG(), step: ['EL GIRO', 'El mismo día que TÚ'], labels: [{ html: 'El mismo número de antes', screen: [960, 220], t: 12.4, t1: 14.4, size: 40 }, { html: 'Se cuentan las oportunidades', screen: [960, 220], t: 14.6, size: 42, cls: 'big' }],
      cam: (t, u) => iso(lerp(34, 40, u), V(1.6, .8, 0), .75),
      update(t) { const n = Math.round(sstep(6.9, 11.8, t) * 253); for (let i = 0; i < 253; i++) { dm.position.set(pos[i][0], i < n ? .25 : -5, pos[i][1]); dm.updateMatrix(); crowd.setMatrixAt(i, dm.matrix); } crowd.instanceMatrix.needsUpdate = true; ck.rotation.y = t; pop(ck, 1.0, t, 1.6);
        draw(big, (x, W, H) => { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(8, 8, W - 16, H - 16, 30); x.fill(); x.strokeStyle = INK; x.lineWidth = 8; x.stroke(); x.fillStyle = INK; x.textAlign = 'center'; x.font = FONT(700, 54); x.fillText('personas necesarias', W / 2, 100); x.fillStyle = PINK; x.font = FONT(700, 220); x.fillText(String(n), W / 2, 360); }); } });
  }

  // ---------- 8 · digital fingerprints: short ones collide easily — the "birthday attack" ----------
  { const g = new THREE.Group(); lights(g); floor(g); const files = []; for (let i = 0; i < 6; i++) { const f = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.3, .12), F('#ffffff')); b.position.y = .7; b.castShadow = true; f.add(b); const fold = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, .13), F('#d8d2c6')); fold.position.set(.35, 1.2, 0); f.add(fold); for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.6, .05, .13), F(COLS[(i + k) % 8])); l.position.set(-.05, .95 - k * .2, 0); f.add(l); } f.position.set(-6 + i * 1.6, 0, -1); g.add(f); files.push(f); }
    const tags = files.map((f, i) => { const c = card(1.5, .6, 360, 140); c.position.set(f.position.x, 1.9, -1); face(c, .6); g.add(c); return c; }); const shortCodes = ['A7', 'K2', 'A7', 'Q9', 'M4', 'Z1'], longCodes = ['9f2c…e81a', '3b7d…40c2', 'c1e9…77f0', '5a0b…d3e4', 'e84f…19bb', '07cd…a6f2'];
    const lock = new THREE.Group(); const lb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, .5), F(YEL)); lb.position.y = .5; lock.add(lb); const sh = new THREE.Mesh(new THREE.TorusGeometry(.38, .1, 10, 20, Math.PI), F('#9aa4c0')); sh.position.y = 1.0; lock.add(sh); lock.position.set(5.8, 0, 1.8); g.add(lock);
    scenes.push({ group: g, bg: () => BG(), labels: [{ html: 'Huellas digitales', screen: [1440, 230], t: 2.9, t1: 8.1, size: 38 }, { html: '¡Misma huella!', p: V(-5.2, 2.8, -1), t: 9.9, t1: 14.7, size: 34, cls: 'big' }, { html: 'Huellas larguísimas', screen: [1440, 230], t: 14.9, t1: 18.2, size: 38 }, { html: 'El ataque del cumpleaños', screen: [960, 220], t: 18.4, size: 44, cls: 'big' }],
      cam: (t, u) => iso(lerp(26, 24, u), V(0, 1.0, 0), .6),
      update(t) { files.forEach((f, i) => pop(f, 2.9 + i * .15, t)); const longT = t > 14.9; tags.forEach((c, i) => { c.visible = t > 5.6 + i * .15; const coll = !longT && t > 9.9 && (i === 0 || i === 2); draw(c, (x, W, H) => { x.fillStyle = coll ? PINK : INK; x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 26); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = FONT(700, longT ? 46 : 80); x.fillText(longT ? longCodes[i] : shortCodes[i], W / 2, longT ? 86 : 100); }); c.scale.x = longT ? 1.0 : .6; }); pop(lock, 14.9, t); lock.rotation.y = Math.sin(t) * .4; } });
  }

  // ---------- 9 · question: how many for 100 % certainty? ----------
  { const g = new THREE.Group(); lights(g); floor(g); const N = 366, cols = 26; const days = new THREE.InstancedMesh(new THREE.BoxGeometry(.3, .08, .3), F('#ffffff'), N); const dm = new THREE.Object3D(); for (let i = 0; i < N; i++) { dm.position.set(-3.9 + (i % cols) * .32, .04, -2.3 + Math.floor(i / cols) * .32); dm.updateMatrix(); days.setMatrixAt(i, dm.matrix); days.setColorAt(i, new THREE.Color('#ffffff')); } g.add(days); const q = text3d('?', 1.8, .35, F(PINK)); q.position.set(0, 2.2, 0); g.add(q);
    scenes.push({ group: g, bg: () => BG(), labels: [{ html: '100 % seguro', screen: [960, 220], t: 5.7, size: 42, cls: 'big' }], cam: (t, u) => iso(lerp(28, 26, u), V(0, .5, 0), .7),
      update(t) { const n = Math.floor(sstep(.5, 8, t) * N); for (let i = 0; i < N; i++) days.setColorAt(i, new THREE.Color(i < n ? COLS[i % 8] : '#ffffff')); days.instanceColor.needsUpdate = true; const k = popS(1.5, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t * 1.4) * .4; } });
  }

  // ---------- 10 · closing: tokens and cakes ----------
  { const g = new THREE.Group(); lights(g); floor(g); const ps = []; for (let i = 0; i < 30; i++) { const p = i % 5 === 0 ? cake(1.1) : pawn(COLS[i % 8], .8); p.position.set((rnd() - .5) * 14, 0, (rnd() - .5) * 8); g.add(p); ps.push(p); }
    scenes.push({ group: g, bg: () => BG(), cam: (t, u) => iso(lerp(30, 27, u), V(0, .5, 0), lerp(.5, .9, u)), update(t) { ps.forEach((p, i) => p.position.y = Math.abs(Math.sin(t * 3 + i)) * .3); } });
  }

  return {
    theme: 'm8', fonts: ['700 60px "Space Grotesk"', '500 60px "Space Grotesk"'],
    css: `${fontFace('Space Grotesk', 'space-grotesk/files/space-grotesk-latin-700-normal.woff2', 700)}${fontFace('Space Grotesk', 'space-grotesk/files/space-grotesk-latin-500-normal.woff2', 500)}
      body.m8{--tfont:'Space Grotesk';--chip:${INK};--chipt:${YEL};--stepbg:${PINK};--stept:${INK};--tcol:${INK};--bar:${BLUE};--lblbg:#fff;--accent:${PINK}}
      body.m8 #titlecard .t{font-family:'Space Grotesk';font-weight:700;font-size:118px;line-height:1.0;letter-spacing:-3px;color:${INK};text-shadow:6px 6px 0 ${YEL}}
      body.m8 #titlecard .chip{background:${BLUE};color:#fff;font-family:'Space Grotesk';font-weight:700;border-radius:0;letter-spacing:1px}
      body.m8 #titlecard .bar{background:${PINK};height:14px;width:calc(380px * var(--k))}
      body.m8 .lbl.box{font-family:'Space Grotesk';font-weight:700;font-size:1.05em;background:#fff;color:${INK};border:4px solid ${INK};border-radius:0;box-shadow:6px 6px 0 ${INK}}
      body.m8 .lbl.big{font-family:'Space Grotesk';font-weight:700;font-size:1.2em;background:${YEL};color:${INK};border:4px solid ${INK};border-radius:0;padding:4px 28px 8px;box-shadow:7px 7px 0 ${INK}}
      body.m8 #stept{font-family:'Space Grotesk';font-weight:700} body.m8 #stepn{font-family:'Space Grotesk';font-weight:700;border-radius:0}
      body.m8 #tagline span{font-family:'Space Grotesk';font-weight:700;font-size:82px;letter-spacing:-2px;color:${INK};text-shadow:5px 5px 0 ${YEL}}`,
    title: { chip: 'MATEMÁTICA', text: 'La paradoja<br>del cumpleaños', layout: 'left', hold: 5.4 },
    tagline: 'La intuición es rápida.<br>Las matemáticas cuentan todo.', scenes };
}
