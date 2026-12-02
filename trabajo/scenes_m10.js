// M10 · La ola que cruzó el Pacífico — "woodblock night" style: faceted indigo sea, paper-and-ink real maps,
// amber lanterns and sirens, hinoki tubs; Shippori Mincho titles + Zen Kaku Gothic labels; taiko-like music
import common, { fontFace, loadFonts } from './m_common.js';
export default async function (A) {
  const { THREE, V, lerp, sstep, clamp, easeIO, popS, rnd, MB, text3d, sprite } = A;
  const { GT, pop, textTex } = common(A);
  await loadFonts([['Shippori Mincho', 'shippori-mincho/files/shippori-mincho-latin-800-normal.woff2', 800], ['Zen Kaku Gothic New', 'zen-kaku-gothic-new/files/zen-kaku-gothic-new-latin-700-normal.woff2', 700]]);
  const geo = await fetch('m10_geo.json').then(r => r.json());

  // ---------- palette ----------
  const NIGHT = '#0a1730', INDIGO = '#17325e', SEA = '#1f4f80', TEAL = '#2fb3a5', FOAM = '#eaf3ee', PAPER = '#efe3c8', AMBER = '#ffb340',
    RED = '#d9483b', WOOD = '#8a5a36', DWOOD = '#4e3220', INK = '#121a2b', SAND = '#c9b48a', ROOF = '#2a3346', GREEN = '#3f9a5b', HINOKI = '#d9b27c';
  const BG_NIGHT = () => 'radial-gradient(ellipse at 50% 20%, #23406e 0%, #0d1d3a 55%, #050b18 100%)';
  const BG_PAPER = () => 'radial-gradient(ellipse at 50% 40%, #f6ecd6 0%, #dcc9a3 100%)';
  const BG_WARM = () => 'radial-gradient(ellipse at 50% 30%, #4a3424 0%, #24170f 70%, #120b07 100%)';
  const BG_DUSK = () => 'linear-gradient(180deg, #2b2a5e 0%, #7d4a7a 45%, #f0905a 80%, #f7c27a 100%)';
  const BG_DAY = () => 'linear-gradient(180deg, #7fb4dc 0%, #bcd9ea 60%, #efe6cf 100%)';
  const BG_DAWN = () => 'linear-gradient(180deg, #1b2c5a 0%, #4a4f8a 35%, #e88a6a 75%, #ffd08a 100%)';
  const BG_SPACE = () => 'radial-gradient(ellipse at 50% 50%, #1a2d55 0%, #070e1f 70%, #02050c 100%)';
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, metalness: 0, flatShading: true, ...o });
  const glow = (c, s, o = .6) => sprite(GT, c, s, o);
  const FT = (w, s) => `${w} ${s}px "Zen Kaku Gothic New"`, FM = s => `800 ${s}px "Shippori Mincho"`;

  // ---------- light rigs ----------
  const nightLights = (g, moon = .9) => { g.add(new THREE.HemisphereLight('#5b7cc0', '#0a0f1c', .75)); const d = new THREE.DirectionalLight('#cfe0ff', moon); d.position.set(-6, 10, -8); g.add(d); const f = new THREE.DirectionalLight('#9fb8e8', .35); f.position.set(5, 4, 10); g.add(f); };
  const warmLights = g => { g.add(new THREE.HemisphereLight('#ffe8c8', '#3a2414', .9)); const d = new THREE.DirectionalLight('#fff0d8', 1.6); d.position.set(-5, 9, 7); g.add(d); const r = new THREE.DirectionalLight('#ffb070', .5); r.position.set(6, 3, -4); g.add(r); };
  const dayLights = (g, sun = '#fff4e0', i = 1.8) => { g.add(new THREE.HemisphereLight('#cfe6ff', '#8a7a5a', 1.0)); const d = new THREE.DirectionalLight(sun, i); d.position.set(-6, 10, 6); g.add(d); };
  const paperLights = g => { g.add(new THREE.HemisphereLight('#fff6e6', '#b8a07a', 1.3)); const d = new THREE.DirectionalLight('#fff', 1.1); d.position.set(-3, 10, 6); g.add(d); };

  // ---------- canvas cards ----------
  const card = (w, h, pw = 1024, ph = 512) => { const tx = textTex(pw, ph, () => {}); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), MB('#ffffff', { map: tx, transparent: true, depthWrite: false })); m.userData.cv = tx.image; m.userData.tx = tx; m.userData.last = null; return m; };
  const draw = (m, key, fn) => { if (m.userData.last === key) return; m.userData.last = key; const x = m.userData.cv.getContext('2d'); x.clearRect(0, 0, m.userData.cv.width, m.userData.cv.height); fn(x, m.userData.cv.width, m.userData.cv.height); m.userData.tx.needsUpdate = true; };
  const paperBox = (x, W, H, r = 36) => { x.fillStyle = 'rgba(239,227,200,.96)'; x.beginPath(); x.roundRect(8, 8, W - 16, H - 16, r); x.fill(); x.strokeStyle = INK; x.lineWidth = 6; x.stroke(); x.strokeStyle = 'rgba(18,26,43,.35)'; x.lineWidth = 2; x.beginPath(); x.roundRect(22, 22, W - 44, H - 44, r - 10); x.stroke(); };

  // ---------- faceted water surface ----------
  function water(w, d, sx, sz, col = SEA, o = {}) { const g = new THREE.PlaneGeometry(w, d, sx, sz); g.rotateX(-Math.PI / 2); const { foam, ...mo } = o; const m = new THREE.Mesh(g, std(col, { roughness: .35, metalness: .1, ...mo })); const p = g.attributes.position; const base = Float32Array.from(p.array);
    if (o.foam) { m.material.vertexColors = true; g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(p.count * 3).fill(1), 3)); m.material.color.set('#ffffff'); }
    const c0 = new THREE.Color(col), c1 = new THREE.Color(FOAM), cc = new THREE.Color();
    m.userData.set = fn => { const ca = g.attributes.color; for (let i = 0; i < p.count; i++) { const y = fn(base[i * 3], base[i * 3 + 2]); p.setY(i, y); if (o.foam) { cc.copy(c0).lerp(c1, clamp((y - o.foam[0]) / o.foam[1], 0, 1)); ca.setXYZ(i, cc.r, cc.g, cc.b); } } p.needsUpdate = true; if (o.foam) ca.needsUpdate = true; g.computeVertexNormals(); }; return m; }
  const gradFront = (geo, NX, top, bot) => { const n = geo.attributes.position.count, c = new Float32Array(n * 3), ct = new THREE.Color(top), cb = new THREE.Color(bot); for (let i = 0; i < n; i++) { const k = i <= NX ? ct : cb; c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; } geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); };
  const chop = (x, z, t, a = .06) => a * (Math.sin(x * 1.3 + t * 1.7) + Math.sin(z * 1.7 - t * 1.3 + x * .4) * .8 + Math.sin((x + z) * 2.3 + t * 2.1) * .4);
  const stars = (n = 400, r = 60) => { const pos = []; for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, e = .05 + rnd() * 1.2; pos.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r * .6 + 4, Math.sin(a) * Math.cos(e) * r - 10); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return new THREE.Points(g, new THREE.PointsMaterial({ color: '#dfe8ff', size: .14, transparent: true, opacity: .8, map: GT, depthWrite: false })); };
  const moon = (p, s = 2) => { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.CircleGeometry(s * .35, 40), MB('#fff4d8')); g.add(d); g.add(glow('#ffe9b8', s * 2.6, .45)); g.position.copy(p); return g; };

  // ---------- props ----------
  function lantern(c = AMBER, s = 1) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.16 * s, .16 * s, .34 * s, 12), MB(c)); g.add(b); [-1, 1].forEach(k => { const r = new THREE.Mesh(new THREE.CylinderGeometry(.12 * s, .12 * s, .05 * s, 12), std(INK)); r.position.y = k * .19 * s; g.add(r); }); const gl = glow(c, 1.6 * s, .55); g.add(gl); g.userData.gl = gl; return g; }
  function boat(col = WOOD, s = 1) { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(-1.1, .35); sh.lineTo(1.25, .45); sh.quadraticCurveTo(.9, -.05, .55, -.18); sh.lineTo(-.8, -.18); sh.quadraticCurveTo(-1.05, -.05, -1.1, .35);
    const h = new THREE.ExtrudeGeometry(sh, { depth: .7, bevelEnabled: false }); h.translate(0, 0, -.35); const hull = new THREE.Mesh(h, std(col)); g.add(hull); const rim = new THREE.Mesh(new THREE.BoxGeometry(2.2, .06, .74), std(DWOOD)); rim.position.y = .4; g.add(rim);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.5, 6), std(DWOOD)); mast.position.set(.1, 1.1, 0); g.add(mast); g.scale.setScalar(s); return g; }
  function ship(s = 1) { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(-2.4, .6); sh.lineTo(2.8, .7); sh.lineTo(2.2, -.4); sh.lineTo(-2.2, -.4); sh.lineTo(-2.4, .6); const h = new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: false }); h.translate(0, 0, -.55);
    g.add(new THREE.Mesh(h, std('#2a2f3a'))); const stripe = new THREE.Mesh(new THREE.BoxGeometry(5.1, .1, 1.12), std(RED)); stripe.position.set(.2, -.15, 0); g.add(stripe); const cab = new THREE.Mesh(new THREE.BoxGeometry(1.4, .8, .9), std('#e8e2d2')); cab.position.set(-1.2, 1.05, 0); g.add(cab);
    const fun = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, .7, 10), std(RED)); fun.position.set(-1.4, 1.75, 0); g.add(fun); for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(.22, .18), MB(AMBER)); w.position.set(-1.6 + i * .4, 1.12, .46); g.add(w); } g.scale.setScalar(s); return g; }
  function house(w = 1, h = .8, d = .9, wall = '#d8c8a8', roof = ROOF, lit = true) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(wall)); b.position.y = h / 2; g.add(b);
    const rs = new THREE.Shape(); rs.moveTo(-d / 2 - .1, 0); rs.lineTo(d / 2 + .1, 0); rs.lineTo(0, d * .42); rs.lineTo(-d / 2 - .1, 0); const rg = new THREE.ExtrudeGeometry(rs, { depth: w + .16, bevelEnabled: false }); rg.translate(0, 0, -(w + .16) / 2); rg.rotateY(Math.PI / 2); const r = new THREE.Mesh(rg, std(roof)); r.position.y = h; g.add(r);
    if (lit) { const win = new THREE.Mesh(new THREE.PlaneGeometry(w * .3, h * .3), MB(AMBER)); win.position.set(0, h * .5, d / 2 + .01); g.add(win); } return g; }
  function palm(h = 2.4) { const g = new THREE.Group(); const cu = new THREE.CatmullRomCurve3([V(0, 0, 0), V(.15, h * .5, 0), V(.45, h, 0)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(cu, 10, .07, 6), std('#6a4a30')));
    for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(.12, 1.2, 4), std('#2f6a4a')); l.scale.z = .3; const a = i / 7 * Math.PI * 2; l.position.set(.45 + Math.cos(a) * .45, h - .05, Math.sin(a) * .45); l.rotation.set(Math.sin(a) * 1.6, 0, -Math.cos(a) * 1.6); g.add(l); } return g; }
  function peg(col, s = 1) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.14 * s, .18 * s, .5 * s, 14), std(col, { flatShading: false, roughness: .5 })); b.position.y = .25 * s; g.add(b); const hd = new THREE.Mesh(new THREE.SphereGeometry(.15 * s, 16, 12), std('#f2dcc0', { flatShading: false, roughness: .5 })); hd.position.y = .62 * s; g.add(hd); const hair = new THREE.Mesh(new THREE.SphereGeometry(.155 * s, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.2), std(INK, { flatShading: false })); hair.position.y = .64 * s; g.add(hair); return g; }
  function plane3d(s = 1, col = '#f4efe2') { const g = new THREE.Group(); const f = new THREE.Mesh(new THREE.CapsuleGeometry(.12, 1.0, 4, 10), std(col, { flatShading: false })); f.rotation.z = Math.PI / 2; g.add(f); const w = new THREE.Mesh(new THREE.BoxGeometry(.35, .03, 1.3), std(col)); g.add(w); const t = new THREE.Mesh(new THREE.BoxGeometry(.2, .03, .5), std(col)); t.position.x = -.55; g.add(t); const fin = new THREE.Mesh(new THREE.BoxGeometry(.22, .3, .03), std(RED)); fin.position.set(-.58, .15, 0); g.add(fin); g.scale.setScalar(s); return g; }
  function bigQ(size = 2.4, col = AMBER) { const q = text3d('?', size, size * .2, std(col, { emissive: col, emissiveIntensity: .45, flatShading: false, roughness: .4 })); return q; }

  // ---------- real maps (paper + ink) ----------
  const EPI = [-38.24, -73.05], HILO = [19.72, -155.08], JAPAN = [39.0, 141.9], CHILOE = [-42.6, -73.9], RAPA = [-27.11, -109.35], CALDERA = [-27.07, -70.83], VALDIVIA = [-39.81, -73.24];
  const R = Math.PI / 180;
  const gcDist = (a, b) => { const [p1, l1] = [a[0] * R, a[1] * R], [p2, l2] = [b[0] * R, b[1] * R]; return 6371 * 2 * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2)); };
  const dest = (a, brg, dkm) => { const d = dkm / 6371, p1 = a[0] * R, l1 = a[1] * R, th = brg * R; const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(th)); const l2 = l1 + Math.atan2(Math.sin(th) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2)); return [p2 / R, ((l2 / R + 540) % 360) - 180]; };
  // projection description: lon range [L0,L1] (east-positive, may exceed 180), lat [B0,B1], kx = horizontal stretch (cos of mid-lat for local maps)
  function mapProj(L0, L1, B0, B1, S, kx = 1) { const W = (L1 - L0) * S * kx, H = (B1 - B0) * S; const un = lon => { let l = lon; while (l < L0) l += 360; while (l > L0 + 360) l -= 360; return l; };
    return { L0, L1, B0, B1, S, kx, W, H, un, p3: (lat, lon, y = .02) => V((un(lon) - (L0 + L1) / 2) * S * kx, y, -(lat - (B0 + B1) / 2) * S), inside: (lat, lon) => { const l = un(lon); return l >= L0 && l <= L1 && lat >= B0 && lat <= B1; } }; }
  function mapCanvas(P, pw, opt = {}) { const ph = Math.round(pw * P.H / P.W); const c = document.createElement('canvas'); c.width = pw; c.height = ph; const x = c.getContext('2d'); const sx = pw / (P.L1 - P.L0), sy = ph / (P.B1 - P.B0);
    const X = lon => (lon - P.L0) * sx, Y = lat => (P.B1 - lat) * sy;
    const sea = x.createLinearGradient(0, 0, 0, ph); sea.addColorStop(0, opt.sea0 || '#1d3c6a'); sea.addColorStop(1, opt.sea1 || '#132a4e'); x.fillStyle = sea; x.fillRect(0, 0, pw, ph);
    // seigaiha pattern (woodblock waves)
    x.strokeStyle = opt.waveCol || 'rgba(160,200,240,.10)'; x.lineWidth = Math.max(2, pw / 800); const r = pw / (opt.waves || 70);
    for (let j = 0; j * r * .5 < ph + r; j++) for (let i = -1; i * r < pw + r; i++) { const cx = i * r + (j % 2) * r / 2, cy = j * r * .5; for (let k = 1; k <= 3; k++) { x.beginPath(); x.arc(cx, cy, r * .5 * k / 3, Math.PI, 0); x.stroke(); } }
    x.strokeStyle = 'rgba(200,220,255,.12)'; x.lineWidth = 1; for (let lo = Math.ceil(P.L0 / 15) * 15; lo <= P.L1; lo += 15) { x.beginPath(); x.moveTo(X(lo), 0); x.lineTo(X(lo), ph); x.stroke(); } for (let la = Math.ceil(P.B0 / 15) * 15; la <= P.B1; la += 15) { x.beginPath(); x.moveTo(0, Y(la)); x.lineTo(pw, Y(la)); x.stroke(); }
    const path = (polys, off) => { x.beginPath(); for (const pl of polys) for (const ring of pl) { ring.forEach(([lo, la], i) => { const px = X(lo + off), py = Y(la); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); } };
    const offs = [-360, 0, 360, 720];
    for (const off of offs) { path(geo.land, off); x.fillStyle = opt.land || PAPER; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = pw / 300; x.fill('evenodd'); x.shadowBlur = 0; x.strokeStyle = opt.ink || INK; x.lineWidth = Math.max(1.5, pw / 900); x.stroke(); }
    if (opt.chile) for (const off of offs) { path(geo.chile, off); x.fillStyle = opt.chile; x.fill('evenodd'); x.strokeStyle = INK; x.lineWidth = Math.max(2, pw / 700); x.stroke(); }
    if (opt.sa) for (const off of offs) { path(geo.sa, off); x.fillStyle = opt.sa; x.fill('evenodd'); x.strokeStyle = 'rgba(18,26,43,.5)'; x.lineWidth = Math.max(1, pw / 1200); x.stroke(); }
    return c; }
  function landMask(P) { const c = mapCanvas(P, 900, { sea0: '#000', sea1: '#000', waveCol: 'rgba(0,0,0,0)', land: '#fff', ink: '#fff' }); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const sx = c.width / (P.L1 - P.L0), sy = c.height / (P.B1 - P.B0);
    return (lat, lon) => { const px = Math.floor((P.un(lon) - P.L0) * sx), py = Math.floor((P.B1 - lat) * sy); if (px < 0 || py < 0 || px >= c.width || py >= c.height) return true; return d[(py * c.width + px) * 4] > 128; }; }
  const mapMesh = (P, cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(P.W, P.H), new THREE.MeshStandardMaterial({ map: t, roughness: .95 })); m.rotation.x = -Math.PI / 2; return m; };
  // tsunami fronts as glowing dotted rings on a map (hidden over land)
  function fronts(P, mask, n = 3, col = '#8ffff0', size = .3) { const N = 540, g = new THREE.Group(); const rings = []; for (let k = 0; k < n; k++) { const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(N * 4), 4));
      const pts = new THREE.Points(bg, new THREE.PointsMaterial({ size: size * (1 - k * .18), map: GT, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); g.add(pts); rings.push(pts); }
    const cc = new THREE.Color(col);
    g.userData.set = (dkm, vis = 1) => rings.forEach((pts, k) => { const d = dkm - k * 260; const pa = pts.geometry.attributes.position, ca = pts.geometry.attributes.color; let prev = null;
      for (let i = 0; i < N; i++) { const [la, lo] = dest(EPI, i / N * 360, Math.max(1, d)); const p = P.p3(la, lo, .06); let a = d > 20 && P.inside(la, lo) && !mask(la, lo) ? vis * (1 - k * .3) : 0; pa.setXYZ(i, p.x, p.y, p.z); ca.setXYZW(i, cc.r, cc.g, cc.b, a); }
      pa.needsUpdate = ca.needsUpdate = true; }); return g; }
  const pinM = (col = RED, s = 1) => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(.12 * s, .5 * s, 12), std(col, { flatShading: false })); c.rotation.x = Math.PI; c.position.y = .25 * s; g.add(c); const b = new THREE.Mesh(new THREE.SphereGeometry(.16 * s, 16, 12), std(col, { flatShading: false, emissive: col, emissiveIntensity: .3 })); b.position.y = .55 * s; g.add(b); return g; };
  const pulse = (col = RED) => { const m = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 48), MB(col, { transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; };

  // Pacific map shared by several scenes
  const PAC = mapProj(105, 300, -62, 62, .1);
  const pacCv = mapCanvas(PAC, 4096, { chile: '#f6d9a0' });
  const pacMask = landMask(PAC);
  const hiloKm = gcDist(EPI, HILO), japanKm = gcDist(EPI, JAPAN);
  const scenes = [];

  // ===== 0 · Japan, dawn of 24 May 1960: calm harbour, no quake — the sea pulls back, then returns higher =====
  { const g = new THREE.Group(); nightLights(g); g.add(stars()); g.add(moon(V(-14, 10, -34), 3));
    const sw = water(46, 34, 92, 68, '#2a5f96', { foam: [.3, 1.2] }); sw.position.z = -6; g.add(sw);
    const bedY = (x, z) => -.35 - Math.max(0, 6 - z) * .16 + Math.sin(x * .7) * .08 + Math.cos(z * .9 + x * .3) * .06;
    const bed = new THREE.PlaneGeometry(46, 34, 60, 44); bed.rotateX(-Math.PI / 2); { const p = bed.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, bedY(p.getX(i), p.getZ(i) - 6)); bed.computeVertexNormals(); }
    const bedM = new THREE.Mesh(bed, std('#5d5a4c')); bedM.position.z = -6; g.add(bedM);
    for (let i = 0; i < 40; i++) { const r = new THREE.Mesh(new THREE.IcosahedronGeometry(.12 + rnd() * .25, 0), std('#3d3c34')); const x = (rnd() - .5) * 20, z = -rnd() * 14 + 5; r.position.set(x, bedY(x, z) + .05, z); g.add(r); }
    const shore = new THREE.Mesh(new THREE.BoxGeometry(46, 1.2, 10), std('#4a4536')); shore.position.set(0, -.1, 11); g.add(shore);
    const road = new THREE.Mesh(new THREE.BoxGeometry(46, .05, 1.4), std('#2e2b24')); road.position.set(0, .52, 7.6); g.add(road);
    for (let i = 0; i < 9; i++) { const hs = house(1.3 + rnd() * .5, .9 + rnd() * .4, 1.1, ['#cdbb98', '#bfae8c', '#d6c6a4'][i % 3], ROOF, rnd() > .3); hs.position.set(-11 + i * 2.6 + rnd() * .5, .5, 9.6 + rnd() * .6); g.add(hs); }
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.4, .14, 9), std(WOOD)); pier.position.set(2.5, .65, 2.2); g.add(pier);
    for (let i = 0; i < 6; i++) [-1, 1].forEach(k => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 3, 6), std(DWOOD)); p.position.set(2.5 + k * .6, -.8, -2 + i * 1.6); g.add(p); });
    const lans = []; for (let i = 0; i < 4; i++) { const l = lantern(); l.position.set(3.25, 1.3, -1.6 + i * 2.2); const post = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .7, 6), std(DWOOD)); post.position.set(3.25, .95, -1.6 + i * 2.2); g.add(l, post); lans.push(l); }
    const pl = new THREE.PointLight(AMBER, 14, 14, 1.8); pl.position.set(3, 2, 1); g.add(pl);
    const boats = [[-2.5, -1.5, .3], [0, -4, -.2], [6, -2.5, .5], [-6, -5, 1.0]].map(([x, z, r]) => { const b = boat(); b.position.set(x, 0, z); b.rotation.y = r; g.add(b); return b; });
    let lvl = 0;
    scenes.push({ group: g, ver: { txt: 'el mar que se recoge y vuelve', obj: () => sw }, bg: BG_NIGHT, labels: [{ html: 'Madrugada · 24 de mayo de 1960', screen: [1440, 200], t: .6, t1: 7.6, size: 38 }, { html: 'Costa noreste de Japón', screen: [1440, 280], t: 4.1, t1: 8.3, size: 34 }, { html: 'No hubo temblor', screen: [960, 200], t: 8.5, t1: 13.5, size: 46, cls: 'big' },
        { html: 'El mar se retira', screen: [960, 200], t: 13.8, t1: 17.0, size: 44, cls: 'big' }, { html: 'Vuelve… y más alto', screen: [960, 200], t: 17.2, t1: 19.6, size: 44, cls: 'big' }, { html: 'Olas de 3 a 6 metros', screen: [960, 200], t: 19.8, size: 48, cls: 'red' }],
      cam: (t, u) => { const k = easeIO(sstep(13.0, 16.0, t)), r = easeIO(sstep(17.0, 20.0, t)); return [V(lerp(11, 8, u), lerp(lerp(4.6, 6.0, k), 3.6, r), lerp(18, 13, u)), V(lerp(0, 0, u), lerp(lerp(.3, -.6, k), .6, r), lerp(-1, -2, k)), 42]; },
      update(t) { const rec = easeIO(sstep(13.8, 16.6, t)), ret = sstep(17.0, 21.0, t); lvl = -1.5 * rec * (1 - ret) + 1.0 * easeIO(ret);
        const zf = lerp(-24, 8, ret), A = .9 * sstep(17.0, 18.0, t);
        sw.userData.set((x, z) => lvl + chop(x, z, t, .05) + (ret > 0 && ret < 1 ? A * Math.exp(-((z - zf) ** 2) / 6) : 0));
        boats.forEach((b, i) => { const bx = b.position.x, bz = b.position.z; const wy = lvl + chop(bx, bz + 6, t, .05) + (ret > 0 && ret < 1 ? A * Math.exp(-((bz + 6 - zf) ** 2) / 6) : 0); const by = bedY(bx, bz + 6) + .2; const ground = wy < by;
          b.position.y = Math.max(wy, by); b.rotation.z = ground ? .25 * (i % 2 ? 1 : -1) * sstep(0, .5, by - wy) : Math.sin(t * 1.3 + i) * .05; b.rotation.x = ground ? .12 : Math.sin(t + i) * .04; });
        lans.forEach((l, i) => l.userData.gl.material.opacity = .45 + .1 * Math.sin(t * 5 + i * 2)); } });
  }

  // ===== 1 · Where did that wave come from? =====
  { const g = new THREE.Group(); nightLights(g, .6); g.add(stars()); g.add(moon(V(8, 9, -30), 3)); const sw = water(40, 30, 70, 50, '#2a5a90', { foam: [.1, .2] }); g.add(sw);
    const q = bigQ(2.6); q.position.set(0, 2.4, 0); g.add(q); const h = glow(AMBER, 7, .3); h.position.set(0, 2.4, -.6); g.add(h); const refl = glow(AMBER, 5, .18); refl.position.set(0, .05, 1.5); refl.scale.set(3, .6, 1); g.add(refl);
    scenes.push({ group: g, ver: { txt: 'el signo de pregunta', obj: () => q }, bg: BG_NIGHT, cam: (t, u) => [V(lerp(-.6, .6, u), 2.5, lerp(9.5, 8.6, u)), V(0, 2.2, 0), 42], update(t) { sw.userData.set((x, z) => chop(x, z, t, .06)); const k = popS(.15, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t * 1.6) * .35; h.material.opacity = .25 + .08 * Math.sin(t * 4); } });
  }

  // ===== 2 · One day earlier: Sunday 22 May, 15:00 — Valdivia, magnitude 9.5 =====
  { const g = new THREE.Group(); paperLights(g); const CP = mapProj(-86, -60, -57, -16, .26, Math.cos(36 * R)); const cv = mapCanvas(CP, 2048, { chile: '#f2c97a', sa: '#e6dcc4', land: '#ddd2b8', waves: 34 }); const mp = mapMesh(CP, cv); g.add(mp);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(CP.W + .3, .2, CP.H + .3), std(DWOOD)); frame.position.y = -.11; g.add(frame);
    const pin = pinM(RED, 1.1); pin.position.copy(CP.p3(...VALDIVIA, .02)); g.add(pin); const pu = [0, 1, 2].map(() => { const p = pulse(RED); p.position.copy(CP.p3(...EPI, .05)); g.add(p); return p; });
    const clock = new THREE.Group(); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.2, .12, 12, 48), std(WOOD, { flatShading: false })); clock.add(rim); const face = card(2.3, 2.3, 512, 512); face.position.z = .01; clock.add(face);
    draw(face, 'f', (x, W, H) => { x.fillStyle = PAPER; x.beginPath(); x.arc(W / 2, H / 2, W / 2 - 4, 0, 7); x.fill(); x.fillStyle = INK; x.font = FM(54); x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; x.fillText(String(i), W / 2 + Math.sin(a) * 196, H / 2 - Math.cos(a) * 196); } });
    const hh = new THREE.Mesh(new THREE.BoxGeometry(.09, .62, .03), std(INK)); hh.geometry.translate(0, .28, 0); hh.position.z = .05; const mh = new THREE.Mesh(new THREE.BoxGeometry(.06, .9, .03), std(RED)); mh.geometry.translate(0, .42, 0); mh.position.z = .07; clock.add(hh, mh);
    clock.position.set(-4.2, 2.4, -2.2); clock.rotation.x = -.3; clock.rotation.y = .25; g.add(clock);
    scenes.push({ group: g, ver: { txt: 'el mapa de Chile y el reloj', obj: () => [mp, face] }, bg: BG_PAPER, labels: [{ html: 'Casi un día antes', screen: [1440, 220], t: 2.9, t1: 5.5, size: 38 }, { html: 'Domingo 22 de mayo de 1960 · 15:00', screen: [1340, 220], t: 5.6, t1: 10.8, size: 38 },
        { html: 'El terremoto más fuerte jamás registrado', screen: [1300, 310], t: 7.2, t1: 10.9, size: 40, cls: 'big' }, { html: 'Valdivia', p: () => pin.position.clone().add(V(0, .9, 0)), t: 11.0, size: 36 }, { html: 'Magnitud 9,5', screen: [1340, 260], t: 11.0, size: 56, cls: 'red' }],
      cam: (t, u) => { const k = easeIO(sstep(9.5, 12.5, t)), vp = CP.p3(...VALDIVIA); return [V(lerp(-1.2, vp.x + .4, k), lerp(13.5, 4.6, k), lerp(7.0, vp.z + 3.6, k)), V(lerp(-1.4, vp.x - .2, k), 0, lerp(-.6, vp.z - .2, k)), 40]; },
      update(t) { pop(clock, 2.7, t); const k = easeIO(sstep(3.0, 5.8, t)); mh.rotation.z = -k * Math.PI * 2 * 3; hh.rotation.z = -k * Math.PI / 2; pop(pin, 10.8, t, 1); pu.forEach((p, i) => { const a = ((t - 7.2) * .7 + i / 3) % 1; p.visible = t > 7.2; p.scale.setScalar(.2 + a * 2.4); p.material.opacity = (1 - a) * .8; }); } });
  }

  // ===== 3 · Under the sea the plate edge snaps along ~1000 km; seafloor jumps, the whole water column moves =====
  { const g = new THREE.Group(); warmLights(g); const DZ = 5;
    const ext = (sh, col, op = {}) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: DZ, bevelEnabled: false }), std(col, op)); m.position.z = -DZ / 2; return m; };
    const shN = new THREE.Shape(); shN.moveTo(-9, -1.6); shN.lineTo(.4, -1.6); shN.quadraticCurveTo(2.6, -1.9, 7, -5.4); shN.lineTo(7, -6.4); shN.quadraticCurveTo(2.4, -2.8, .3, -2.5); shN.lineTo(-9, -2.5); const nazca = ext(shN, '#3d6a7a'); g.add(nazca);
    const mantle = new THREE.Mesh(new THREE.BoxGeometry(18, 4.2, DZ - .4), std('#7a3a24', { emissive: '#3a1006', emissiveIntensity: .5 })); mantle.position.set(0, -4.6, 0); g.add(mantle);
    const shS = new THREE.Shape(); shS.moveTo(.2, -1.6); shS.lineTo(2.6, -.8); shS.lineTo(3.6, .2); shS.lineTo(4.6, .5); shS.lineTo(5.3, 1.6); shS.lineTo(5.8, 1.1); shS.lineTo(6.4, 2.0); shS.lineTo(7.0, 1.2); shS.lineTo(9, .9); shS.lineTo(9, -3.4); shS.lineTo(5.5, -3.6); shS.quadraticCurveTo(2.4, -2.4, .2, -1.6);
    const sam = new THREE.Mesh(new THREE.ExtrudeGeometry(shS, { depth: DZ + .1, bevelEnabled: false }), std('#b88a5a', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); sam.position.z = -DZ / 2 - .05; g.add(sam); const tip = new THREE.Group(); g.add(tip);
    const W0 = -9, W1 = 3.6, NX = 120; const front = new THREE.PlaneGeometry(W1 - W0, 1, NX, 1); const fp = front.attributes.position; gradFront(front, NX, '#5fbfe8', '#1a4f86'); const fwater = new THREE.Mesh(front, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, transparent: true, opacity: .9, side: THREE.DoubleSide })); fwater.position.set((W0 + W1) / 2, 0, DZ / 2 + .02); g.add(fwater);
    const top = new THREE.PlaneGeometry(W1 - W0, DZ, NX, 6); top.rotateX(-Math.PI / 2); const tp = top.attributes.position; const twater = new THREE.Mesh(top, std('#4fb0e0', { transparent: true, opacity: .7, roughness: .3 })); twater.position.x = (W0 + W1) / 2; g.add(twater);
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1, DZ * .96), MB('#ffe08a', { transparent: true, opacity: 0, depthWrite: false })); g.add(col);
    const arrows = []; for (let i = 0; i < 4; i++) { const a = new THREE.Mesh(new THREE.ConeGeometry(.16, .4, 10), MB('#ffcf5a')); a.position.set(-.6 + (i % 2) * 1.2, -.9, DZ / 2 + .2); g.add(a); arrows.push(a); }
    const pushA = []; for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(new THREE.ConeGeometry(.18, .5, 10), MB('#ffffff')); a.rotation.z = -Math.PI / 2; a.position.set(-6 + i * 2, -2.05, DZ / 2 + .15); g.add(a); pushA.push(a); }
    let sx = 0;
    scenes.push({ group: g, ver: { txt: 'las placas y el agua encima', obj: () => [nazca, sam, fwater] }, bg: BG_WARM, labels: [{ html: 'Placa de Nazca', p: V(-5.5, -2.9, DZ / 2), t: .4, t1: 8.0, size: 32 }, { html: 'Placa Sudamericana', p: V(6.5, -1.6, DZ / 2), t: .9, t1: 8.0, size: 32 }, { html: 'Se suelta de golpe', screen: [960, 210], t: 3.2, t1: 6.3, size: 46, cls: 'big' },
        { html: '≈ 1.000 km de largo', screen: [960, 210], t: 6.4, t1: 8.2, size: 42 }, { html: 'Una parte sube, otra baja', screen: [960, 210], t: 8.3, t1: 13.7, size: 42 }, { html: 'Se mueve toda el agua', screen: [960, 210], t: 13.9, size: 46, cls: 'big' }, { html: 'Kilómetros de agua', p: V(0, -.6, DZ / 2), t: 13.9, size: 30 }],
      cam: (t, u) => { const sh = t > 3.2 && t < 4.8 ? (1 - sstep(3.2, 4.8, t)) * .18 : 0; sx = sh * Math.sin(t * 60); return [V(lerp(-1.5, .5, u) + sx, lerp(1.6, .8, u), lerp(14.5, 12.5, u)), V(lerp(-.6, .2, u), -1.4 + sx * .5, 0), 40]; },
      update(t) { const snap = sstep(3.2, 3.7, t), lift = easeIO(sstep(8.3, 11.5, t)) + .35 * snap;
        sam.position.y = -.12 * (1 - snap) + .14 * snap; sam.position.x = -.06 * (1 - snap); pushA.forEach((a, i) => { a.position.x = -6 + i * 2 + ((t * 1.2) % 2); a.visible = t < 3.4; });
        const surf = x => .2 * lift * Math.exp(-((x - .3) ** 2) / 3.2) * 2.2 - .12 * lift * Math.exp(-((x - 2.6) ** 2) / 1.2) + Math.sin(x * 2 + t * 2) * .02;
        for (let i = 0; i < fp.count; i++) { const lx = fp.getX(i) + (W0 + W1) / 2; if (i <= NX) fp.setY(i, surf(lx)); else fp.setY(i, lx < .3 ? -1.62 : Math.min(surf(lx), -1.62 + (lx - .3) * .62)); } fp.needsUpdate = true;
        for (let i = 0; i < tp.count; i++) tp.setY(i, surf(tp.getX(i) + (W0 + W1) / 2)); tp.needsUpdate = true; top.computeVertexNormals();
        const ck = sstep(13.9, 14.6, t); col.material.opacity = ck * .28; col.scale.y = 1.75 + lift * .4; col.position.set(.3, -1.6 + col.scale.y / 2, 0);
        arrows.forEach((a, i) => { const ph = ((t * .8 + i * .5) % 1); a.visible = ck > .05; a.position.y = lerp(-1.4, .2 + lift * .3, ph); a.material.opacity = 1; }); } });
  }

  // ===== 4 · Two hinoki tubs: a fingertip makes a small ripple; a whole hand pushing the bottom moves all the water =====
  { const g = new THREE.Group(); warmLights(g); const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), std('#3a2a1c')); floor.rotation.x = -Math.PI / 2; g.add(floor);
    const mkTub = x0 => { const t = new THREE.Group(); const w = 3.2, d = 2.2, h = 1.2, th = .14; const m = std(HINOKI, { flatShading: false, roughness: .6 });
      [[0, h / 2, d / 2, w + th * 2, h, th], [0, h / 2, -d / 2, w + th * 2, h, th], [w / 2, h / 2, 0, th, h, d], [-w / 2, h / 2, 0, th, h, d], [0, .05, 0, w, .1, d]].forEach(([x, y, z, a, b, c]) => { const bx = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); bx.position.set(x, y, z); t.add(bx); });
      const bm = std('#6a6a70', { metalness: .6, roughness: .4 }); [.25, .95].forEach(y => { [[0, d / 2 + th / 2 + .02, w + th * 2 + .06, .03], [0, -d / 2 - th / 2 - .02, w + th * 2 + .06, .03]].forEach(([x, z, a, c]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(a, .09, c), bm); b.position.set(x, y, z); t.add(b); }); [w / 2 + th / 2 + .02, -w / 2 - th / 2 - .02].forEach(x => { const b = new THREE.Mesh(new THREE.BoxGeometry(.03, .09, d + th * 2 + .06), bm); b.position.set(x, y, 0); t.add(b); }); });
      const wt = water(w - .02, d - .02, 60, 40, '#56c3e6', { emissive: '#1a6a8a', emissiveIntensity: .45, roughness: .2 }); wt.position.y = .8; t.add(wt); t.position.x = x0; g.add(t); t.userData.w = wt; return t; };
    const L = mkTub(-2.4), Rt = mkTub(2.4);
    const finger = new THREE.Group(); const fg = new THREE.Mesh(new THREE.CapsuleGeometry(.13, 1.4, 6, 12), std('#e3b892', { flatShading: false })); fg.position.y = .8; finger.add(fg); finger.position.set(-2.4, 3, 0); g.add(finger);
    const board = new THREE.Mesh(new THREE.BoxGeometry(2.8, .12, 1.8), std('#7a4a2a')); board.position.set(2.4, .16, 0); g.add(board); const upA = []; for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(new THREE.ConeGeometry(.14, .35, 10), MB('#ffcf5a')); a.position.set(1.6 + i * .8, .4, 1.3); g.add(a); upA.push(a); }
    scenes.push({ group: g, ver: { txt: 'el agua de las dos tinas', obj: () => [L, Rt] }, bg: BG_WARM, labels: [{ html: 'Un dedo en la superficie', p: V(-2.4, 2.1, 0), t: 2.5, t1: 9.8, size: 30 }, { html: 'Onda pequeña', p: V(-2.4, -.25, 1.4), t: 4.0, t1: 9.8, size: 28 }, { html: 'Empujar el fondo', p: V(2.4, 2.1, 0), t: 6.2, t1: 9.8, size: 30 }, { html: 'Se mueve toda el agua', p: V(2.4, -.25, 1.4), t: 8.6, t1: 9.8, size: 28 }, { html: 'Eso es un tsunami', screen: [960, 220], t: 10.4, size: 52, cls: 'big' }],
      cam: (t, u) => [V(lerp(-.8, .8, u), lerp(4.8, 4.2, u), lerp(8.6, 8.0, u)), V(0, .7, 0), 42],
      update(t) { const fy = lerp(3.0, 1.75, easeIO(sstep(2.4, 3.3, t))) + .8 * sstep(4.2, 5.0, t); finger.position.y = fy; finger.visible = t > 2.2;
        const tr = t - 3.3; L.userData.w.userData.set((x, z) => { const r = Math.hypot(x, z); return tr > 0 ? .05 * Math.sin(r * 9 - tr * 7) * Math.exp(-r * .8) * Math.exp(-Math.max(0, tr - 4) * .4) * sstep(0, .2, tr - r * .15) : chop(x, z, t, .004); });
        const bk = easeIO(sstep(6.2, 8.4, t)); board.position.y = .16 + bk * .42; upA.forEach((a, i) => { a.visible = t > 6.2 && t < 9; a.position.y = .3 + ((t * 1.2 + i * .33) % 1) * .6; });
        Rt.userData.w.userData.set((x, z) => bk * .38 * Math.cos(x * .9) * Math.cos(z * .7) + bk * .06 * Math.sin(x * 2 - t * 3) + chop(x, z, t, .004)); } });
  }

  // ===== 5 · Chiloé: the sea drew back 10–15 min later, then the wave set off across the Pacific in every direction =====
  { const g = new THREE.Group(); paperLights(g); const mp = mapMesh(PAC, pacCv); g.add(mp); const fr = fronts(PAC, pacMask); g.add(fr);
    const pc = pinM(RED, .55); pc.position.copy(PAC.p3(...CHILOE)); g.add(pc); const pe = pulse(RED); pe.position.copy(PAC.p3(...EPI, .05)); g.add(pe);
    const tm = card(1.9, .8, 640, 270); g.add(tm); const cp = PAC.p3(...CHILOE); tm.position.set(cp.x - 1.6, .9, cp.z + .4); tm.rotation.x = -.6;
    const e = PAC.p3(...EPI);
    scenes.push({ group: g, ver: { txt: 'la ola saliendo de Chile en el mapa', obj: () => mp }, bg: BG_SPACE, labels: [{ html: 'Chiloé', p: () => PAC.p3(...CHILOE, .8), t: .3, t1: 6.5, size: 30 }, { html: 'Todo el océano Pacífico', screen: [960, 210], t: 8.9, t1: 11.1, size: 40 }, { html: 'En todas direcciones', screen: [960, 210], t: 11.2, size: 42, cls: 'big' }],
      cam: (t, u) => { const k = easeIO(sstep(6.3, 10.5, t)); return [V(lerp(e.x - 1.2, e.x - 5.5, k), lerp(3.0, 15.5, k), lerp(e.z + 4.0, e.z + 7.5, k)), V(lerp(e.x - .6, e.x - 6.5, k), 0, lerp(e.z + .3, e.z - 3.5, k)), 40]; },
      update(t) { pop(pc, .2, t, 1); pe.visible = t < 7; const a = (t * .8) % 1; pe.scale.setScalar(.1 + a * .7); pe.material.opacity = 1 - a;
        draw(tm, Math.floor(t * 4), (x, W, H) => { if (t < 2.4) return; paperBox(x, W, H); x.fillStyle = INK; x.font = FT(700, 48); x.textAlign = 'center'; x.fillText('El mar se recoge', W / 2, 105); x.font = FM(86); x.fillStyle = RED; x.fillText('10 – 15 min', W / 2, 205); }); tm.visible = t > 2.4 && t < 7.2;
        fr.userData.set(t < 6.6 ? 0 : lerp(80, 1500, easeIO(sstep(6.6, 12.8, t)))); } });
  }

  // ===== 6 · 15 hours later it reached Hilo, 10,000 km away: 10,000 ÷ 15 > 650 km/h — the speed of an airliner =====
  { const g = new THREE.Group(); paperLights(g); const mp = mapMesh(PAC, pacCv); g.add(mp); const fr = fronts(PAC, pacMask); g.add(fr);
    const ph = pinM(RED, .6); ph.position.copy(PAC.p3(...HILO)); g.add(ph); const cnt = card(4.4, 2.08, 900, 425); const eq = card(5.6, 1.9, 1100, 375); g.add(cnt, eq);
    const ce = PAC.p3(-10, -125); cnt.position.set(ce.x + 3.2, 2.2, ce.z - 1.0); eq.position.set(ce.x - 2.0, 2.2, ce.z + 2.4); const camP6 = (() => { const c = PAC.p3(-8, -118); return V(c.x, 13.5, c.z + 9.5); })(); cnt.lookAt(camP6); eq.lookAt(camP6);
    const jet = plane3d(.75); g.add(jet); const route = new THREE.CatmullRomCurve3([PAC.p3(...EPI, .9), PAC.p3(-5, -118, 1.4), PAC.p3(...HILO, .9)]);
    scenes.push({ group: g, ver: { txt: 'el Pacífico y la cuenta', obj: () => [mp, eq] }, bg: BG_SPACE, labels: [{ html: 'Hilo, Hawái', p: () => PAC.p3(HILO[0] + 2, HILO[1], .9), t: 3.6, size: 32 }, { html: 'Como un avión de pasajeros', screen: [960, 210], t: 12.5, size: 42, cls: 'big' }],
      cam: (t, u) => { const c = PAC.p3(-8, -118); return [V(c.x + lerp(-1, 1, u), 13.5, c.z + 9.5), V(c.x, 0, c.z - .5), 42]; },
      update(t) { const k = easeIO(sstep(0, 3.7, t)); fr.userData.set(lerp(1500, hiloKm, k) + Math.max(0, t - 3.7) * 120); pop(ph, 3.6, t, 1);
        const hrs = Math.round(lerp(2, 15, k)), km = Math.round(lerp(1500, 10000, k) / 100) * 100;
        draw(cnt, hrs + '|' + km, (x, W, H) => { paperBox(x, W, H); x.fillStyle = INK; x.textAlign = 'left'; x.font = FT(700, 50); x.fillText('Tiempo', 60, 130); x.fillText('Distancia', 60, 290); x.textAlign = 'right'; x.font = FM(96); x.fillStyle = RED; x.fillText(hrs + ' h', W - 60, 140); x.fillText(km.toLocaleString('es-CL') + ' km', W - 60, 300); });
        const st = t < 5.7 ? 0 : t < 9.7 ? 1 : 2; draw(eq, st, (x, W, H) => { if (!st) return; paperBox(x, W, H); x.textAlign = 'center'; x.fillStyle = INK; x.font = FM(92); x.fillText('10.000 km ÷ 15 h', W / 2, st === 1 ? 225 : 160); if (st === 2) { x.fillStyle = RED; x.font = FM(84); x.fillText('≈ 667 km/h', W / 2, 290); } }); eq.visible = st > 0;
        const jk = sstep(12.3, 14.5, t); jet.visible = t > 12.3; const p = route.getPoint(jk), p2 = route.getPoint(Math.min(1, jk + .01)); jet.position.copy(p); jet.lookAt(p2); jet.rotateY(-Math.PI / 2); } });
  }

  // ===== 7 · Hilo at night: sirens hours before; eight waves; the first was not the biggest; >10 m over the waterfront =====
  { const g = new THREE.Group(); nightLights(g, .7); g.add(stars(300)); g.add(moon(V(12, 11, -34), 2.6)); const sw = water(44, 34, 90, 70, '#3a74ad', { foam: [.35, 1.6] }); sw.position.z = -8; g.add(sw);
    const land = new THREE.Mesh(new THREE.BoxGeometry(44, 1.4, 10), std('#3b4a34')); land.position.set(0, -.1, 10); g.add(land); const wall = new THREE.Mesh(new THREE.BoxGeometry(44, 1.2, .5), std('#8a8676')); wall.position.set(0, .3, 5.1); g.add(wall);
    for (let i = 0; i < 10; i++) { const hs = house(1.2, .8 + rnd() * .5, 1.0, ['#e0d6c0', '#c8d6d0', '#e6cfa8'][i % 3], '#5a3a2a'); hs.position.set(-12 + i * 2.6, .6, 8 + rnd()); g.add(hs); }
    for (let i = 0; i < 8; i++) { const p = palm(2.2 + rnd()); p.position.set(-13 + i * 3.6 + rnd(), .6, 6.2 + rnd() * .5); g.add(p); }
    const sirens = []; [-6, 1, 8].forEach(x => { const s = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 3, 6), std('#555')); pole.position.y = 1.5; s.add(pole); const head = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 10), MB(AMBER)); head.position.y = 3.1; s.add(head);
      const beam = new THREE.Mesh(new THREE.ConeGeometry(.55, 3.2, 20, 1, true), MB(AMBER, { transparent: true, opacity: .12, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); beam.geometry.translate(0, -1.6, 0); beam.rotation.z = Math.PI / 2; const piv = new THREE.Group(); piv.position.y = 3.1; piv.add(beam); s.add(piv); { const gg = glow(AMBER, 2, .7); gg.position.set(0, 3.1, 0); s.add(gg); }
      s.position.set(x, .6, 6.8); g.add(s); s.userData.piv = piv; sirens.push(s); });
    const AMP = [.22, .5, 1.25, 1.0, .7, .5, .35, .25], T0 = 3.6, DT = .5, spray = [];
    for (let i = 0; i < 60; i++) { const s = glow(FOAM, .5 + rnd() * .5, .0); s.userData = { x: (rnd() - .5) * 26, v: 2 + rnd() * 3, o: rnd() * .6 }; g.add(s); spray.push(s); }
    const ruler = new THREE.Group(); const rb = new THREE.Mesh(new THREE.BoxGeometry(.12, 3.0, .12), MB(RED)); rb.position.y = 1.5; ruler.add(rb); [0, 3.0].forEach(y => { const tk = new THREE.Mesh(new THREE.BoxGeometry(.6, .1, .1), MB(RED)); tk.position.y = y; ruler.add(tk); }); ruler.position.set(-9, .9, 4.2); g.add(ruler);
    const zOf = (i, t) => lerp(-30, 4.6, clamp((t - (T0 + i * DT)) / 3.4, 0, 1)), big = t => sstep(11.0, 12.6, t);
    scenes.push({ group: g, ver: { txt: 'las olas llegando a Hilo', obj: () => sw }, bg: BG_NIGHT, labels: [{ html: 'Hilo, Hawái', screen: [1440, 185], t: .2, t1: 7.4, size: 36 }, { html: 'Las sirenas sonaron horas antes', screen: [1300, 280], t: .5, t1: 3.5, size: 32 }, { html: '8 olas', screen: [960, 200], t: 3.7, t1: 9.2, size: 46, cls: 'big' }, { html: 'Altura de cada ola', screen: [1480, 262], t: 3.7, t1: 11.3, size: 30 },
        ...[.22, .5, 1.25, 1.0, .7, .5, .35, .25].map((a, i) => ({ html: `<div style="width:54px;height:${Math.round(a * 190)}px;margin:0 auto;background:${i === 2 ? RED : i === 0 ? AMBER : PAPER};border:3px solid ${INK};border-radius:4px 4px 0 0;box-shadow:4px 4px 0 rgba(0,0,0,.35)"></div><div style="font-family:'Shippori Mincho';font-weight:800;font-size:30px;color:#fff;text-shadow:0 2px 6px #000">${i + 1}</div>`, box: false, cls: 'bar', screen: [1200 + i * 80, 560 - Math.round(a * 95)], t: 3.8 + i * .55, t1: 11.3, size: 30 })),
        { html: '1ª: la más pequeña', screen: [1290, 640], t: 9.4, t1: 11.3, size: 28, cls: 'red' },
        { html: 'La primera no fue la más grande', screen: [960, 200], t: 9.4, t1: 11.4, size: 44, cls: 'big' }, { html: 'Más de 10 m', p: V(-9, 4.4, 4.2), t: 11.6, size: 40, cls: 'red' }, { html: 'Arrasaron la costanera', screen: [960, 200], t: 14.1, size: 44, cls: 'big' }],
      cam: (t, u) => { const k = easeIO(sstep(10.6, 12.6, t)); return [V(lerp(-3, -21, k), lerp(7.5, 4.0, k), lerp(19, 9, k)), V(lerp(0, -4, k), lerp(-.2, 1.2, k), lerp(-6, 0, k)), 42]; },
      update(t) { sirens.forEach((s, i) => s.userData.piv.rotation.y = t * 2.4 + i * 2);
        sw.userData.set((x, z) => { const zz = z - 8; let h = chop(x, zz, t, .05); for (let i = 0; i < 8; i++) if (t > T0 + i * DT) { const zc = zOf(i, t); h += AMP[i] * .6 * Math.exp(-((zz - zc) ** 2) / 3) * (zc < 4.5 ? 1 : 0); }
          h += 3.0 * big(t) * Math.exp(-((zz - lerp(-14, 5, sstep(11.0, 14.4, t))) ** 2) / 5) * (1 - sstep(14.4, 15.4, t)); return h; });
        ruler.visible = t > 11.5; ruler.scale.y = Math.max(.01, sstep(11.5, 12.6, t));
        spray.forEach(s => { const a = clamp((t - 14.0 - s.userData.o) / 1.6, 0, 1); s.material.opacity = a > 0 && a < 1 ? .8 * (1 - a) : 0; s.position.set(s.userData.x, 1 + s.userData.v * a - 4 * a * a, 5.2 + a * 2.2); }); } });
  }

  // ===== 8 · How did it cross so fast? Why did no ship see it pass? =====
  { const g = new THREE.Group(); nightLights(g, .6); g.add(stars(500)); g.add(moon(V(-10, 8, -30), 2.4)); const sw = water(60, 40, 90, 60, '#2a5a90', { foam: [.12, .25] }); g.add(sw); const sh = ship(.6); sh.position.set(2, 0, -4); sh.rotation.y = .5; g.add(sh); const lt = glow(AMBER, 1.2, .8); g.add(lt);
    scenes.push({ group: g, ver: { txt: 'el mar abierto y el barco', obj: () => [sw, sh] }, bg: BG_NIGHT, labels: [{ html: '¿Cómo cruzó tan rápido?', screen: [960, 260], t: 1.4, size: 46, cls: 'big' }, { html: '¿Por qué ningún barco la vio pasar?', screen: [960, 370], t: 4.4, size: 42 }],
      cam: (t, u) => [V(lerp(-6, -3, u), 2.6, lerp(10, 8, u)), V(1, .8, -4), 40], update(t) { sw.userData.set((x, z) => chop(x, z, t, .07)); sh.position.y = chop(2, -4, t, .07) + .05; sh.rotation.z = Math.sin(t * 1.2) * .04; lt.position.set(1.2, 1.4 + sh.position.y, -3.6); } });
  }

  // ===== 9 · Open ocean: under 1 m tall but hundreds of km long; the ship barely rises; deep ocean, almost no brake =====
  { const g = new THREE.Group(); dayLights(g, '#ffe0c0', 1.3); const sw = water(80, 30, 160, 40, '#3a7cb8'); g.add(sw); const sh = ship(.5); sh.rotation.y = Math.PI / 2 * .15; g.add(sh);
    const cutG = new THREE.PlaneGeometry(80, 6.8, 160, 1); gradFront(cutG, 160, '#3f8fd0', '#0b2a52'); const cutP = cutG.attributes.position; const cut = new THREE.Mesh(cutG, new THREE.MeshBasicMaterial({ vertexColors: true })); cut.position.set(0, -3.4, 15.01); g.add(cut); const rockB = new THREE.Mesh(new THREE.PlaneGeometry(80, 10), MB('#4a3b2c')); rockB.position.set(0, -11.8, 15.0); g.add(rockB); const bedL = new THREE.Mesh(new THREE.BoxGeometry(80, .4, .2), std('#5a4a3a')); bedL.position.set(0, -6.9, 15.05); g.add(bedL);
    const dimL = new THREE.Mesh(new THREE.BoxGeometry(1, .06, .06), MB(RED)); g.add(dimL); const dimH = new THREE.Mesh(new THREE.BoxGeometry(.06, 1, .06), MB(AMBER)); g.add(dimH); const depthR = new THREE.Mesh(new THREE.BoxGeometry(.1, 6.8, .1), MB(AMBER)); depthR.position.set(-6, -3.45, 15.1); g.add(depthR);
    const swell = (x, t) => .5 * Math.exp(-(((x - lerp(-30, 30, t / 18.6)) / 9) ** 2));
    scenes.push({ group: g, ver: { txt: 'la ola larga bajo el barco', obj: () => [sw, cut] }, bg: BG_DAWN, labels: [{ html: 'Menos de 1 metro de alto', screen: [960, 210], t: 1.6, t1: 4.7, size: 42, cls: 'big' }, { html: 'Cientos de kilómetros de largo', screen: [960, 210], t: 4.8, t1: 10.2, size: 42, cls: 'big' }, { html: 'El barco ni lo nota', screen: [960, 210], t: 10.3, t1: 14.0, size: 42 },
        { html: 'Océano profundo · ≈ 4.000 m', p: V(-6, -2.0, 15.1), t: 14.1, size: 32 }, { html: 'Viaja casi sin freno', screen: [960, 210], t: 16.3, size: 44, cls: 'big' }],
      cam: (t, u) => { const k = easeIO(sstep(4.4, 7.4, t)), d = easeIO(sstep(13.6, 15.6, t)); return [V(lerp(lerp(4, 0, k), 0, d), lerp(lerp(2.0, 9, k), 1.0, d), lerp(lerp(9, 30, k), 34, d)), V(lerp(lerp(1, 0, k), 0, d), lerp(.4, -2.6, d), lerp(0, 4, d)), lerp(40, 42, k)]; },
      update(t) { for (let i = 0; i <= 160; i++) cutP.setY(i, 3.4 + swell(cutP.getX(i), t)); cutP.needsUpdate = true; sw.userData.set((x, z) => swell(x, t) + chop(x, z, t, .035)); const sy = swell(0, t); sh.position.y = sy + chop(0, 0, t, .035); sh.rotation.z = (swell(.5, t) - swell(-.5, t)) * .6;
        const xc = lerp(-30, 30, t / 18.6); dimL.visible = t > 4.8 && t < 10.2; dimL.scale.x = 24 * sstep(4.8, 6.4, t); dimL.position.set(xc, 1.2, 14.9); dimH.visible = t > 1.6 && t < 10.2; dimH.scale.y = .5; dimH.position.set(xc, .25, 14.9); depthR.visible = t > 14.0; depthR.scale.y = Math.max(.01, sstep(14.0, 15.2, t)); depthR.position.y = -3.45 * depthR.scale.y; } });
  }

  // ===== 10 · TWIST: a tsunami is not a giant wave crossing the sea — it grows only near shore; it slows 800 → 40 km/h =====
  { const g = new THREE.Group(); paperLights(g); const X0 = -15, X1 = 12, NX = 300, XM = (X0 + X1) / 2;
    const by = x => x < -3 ? -4 : x < 8 ? lerp(-4, -.15, (x + 3) / 11) : -.15 + (x - 8) * .32;
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 12), new THREE.MeshBasicMaterial({ color: '#f3e7cf' })); sky.position.set(0, 3, -1.7); g.add(sky);
    const bedS = new THREE.Shape(); bedS.moveTo(X0 - 2, -7); for (let i = 0; i <= 160; i++) { const x = lerp(X0 - 2, X1 + 3, i / 160); bedS.lineTo(x, by(x)); } bedS.lineTo(X1 + 3, -7);
    const bed = new THREE.Mesh(new THREE.ExtrudeGeometry(bedS, { depth: 3.2, bevelEnabled: false }), std('#c8a874')); bed.position.z = -1.6; g.add(bed);
    for (let k = 1; k <= 3; k++) { const pts = []; for (let i = 0; i <= 80; i++) { const x = lerp(X0 - 2, X1 + 3, i / 80); pts.push(V(x, by(x) - k * .7, 1.62)); } g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#9a7a4a' }))); }
    const wf = new THREE.PlaneGeometry(X1 - X0, 1, NX, 1); gradFront(wf, NX, '#62c0ee', '#123f73'); const wp = wf.attributes.position; const wm = new THREE.Mesh(wf, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); wm.position.set(XM, 0, 1.64); g.add(wm);
    const lineG = new THREE.BufferGeometry(); lineG.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((NX + 1) * 3), 3)); const surfL = new THREE.Line(lineG, new THREE.LineBasicMaterial({ color: '#ffffff' })); g.add(surfL);
    const foamT = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, .1, NX, 1), MB('#ffffff')); const ftp = foamT.geometry.attributes.position; foamT.position.set(XM, 0, 1.66); g.add(foamT);
    for (let i = 0; i < 6; i++) { const hs = house(.8, .6, .7, '#e6d8b8', ROOF, false); const x = 9.6 + (i % 3) * 1.0; hs.position.set(x, by(x) + .02, -.6 + Math.floor(i / 3) * .9); g.add(hs); }
    const sp = card(2.6, 1.08, 600, 250); g.add(sp); const arrow = new THREE.Mesh(new THREE.ConeGeometry(.16, .42, 12), MB(RED)); arrow.rotation.z = -Math.PI / 2; g.add(arrow);
    const deepL = card(5.0, 1.18, 700, 165); draw(deepL, 'd', (x, W, H) => { x.fillStyle = 'rgba(255,255,255,.9)'; x.font = FT(700, 64); x.textAlign = 'center'; x.fillText('Mar profundo', W / 2, 110); }); deepL.position.set(-6.0, -2.6, 1.7); g.add(deepL);
    const shallowL = card(3.6, 1.05, 520, 150); draw(shallowL, 's', (x, W, H) => { x.fillStyle = '#123f73'; x.font = FT(700, 60); x.textAlign = 'center'; x.fillText('Poco fondo', W / 2, 100); }); shallowL.position.set(4.6, -1.9, 1.7); g.add(shallowL);
    let xc = -9.5;
    const hAt = x => Math.max(.18, -by(x));
    const prof = (x, t) => { const h = hAt(xc); const A = .22 * Math.pow(4 / h, .85); const base = 2.6 * Math.sqrt(h / 4) + .45; const sB = base, sF = base * lerp(1, .42, sstep(14.6, 18, t)); const dx = x - xc; return A * Math.exp(-(dx * dx) / (2 * (dx < 0 ? sB : sF) ** 2)); };
    const surf = (x, t) => prof(x, t) + Math.sin(x * 2.2 + t * 2) * .02;
    scenes.push({ group: g, ver: { txt: 'la ola que crece en la costa', obj: () => wm }, bg: BG_PAPER, step: ['EL GIRO', 'Se vuelve gigante en la costa'], labels: [{ html: 'En alta mar: casi no se ve', p: () => V(xc, -.9, 1.7), t: 1.6, t1: 7.3, size: 30 }, { html: 'Gigante al llegar a la costa', screen: [960, 230], t: 4.5, t1: 7.4, size: 42, cls: 'big' },
        { html: 'El fondo sube: la ola frena', screen: [960, 815], t: 7.5, t1: 14.6, size: 40 }, { html: 'El agua de atrás se le sube encima', screen: [960, 815], t: 14.8, size: 40, cls: 'big' }],
      cam: (t, u) => [V(lerp(-1.5, 2.2, u), lerp(.9, .6, u), 16.5), V(lerp(-1.5, 2.2, u), -1.3, 0), 42],
      update(t) { xc = t < 7.5 ? lerp(-9.5, -4, t / 7.5) : lerp(-4, 7.3, 1 - Math.pow(1 - sstep(7.5, 18, t), 1.7));
        const lp = lineG.attributes.position;
        for (let i = 0; i <= NX; i++) { const x = wp.getX(i) + XM; const b = by(x); let y = surf(x, t); if (b > y - .02) y = b; wp.setY(i, y); wp.setY(i + NX + 1, Math.min(b, y)); lp.setXYZ(i, x, y + .01, 1.68); ftp.setY(i, y + .05); ftp.setY(i + NX + 1, y - .03); }
        wp.needsUpdate = lp.needsUpdate = ftp.needsUpdate = true;
        const v = t < 8.0 ? 800 : Math.round(lerp(800, 40, easeIO(sstep(8.0, 13.6, t))) / 10) * 10; const A = prof(xc, t);
        draw(sp, v, (x, W, H) => { paperBox(x, W, H, 30); x.fillStyle = v > 400 ? INK : RED; x.font = FM(112); x.textAlign = 'center'; x.fillText(v + ' km/h', W / 2, 168); }); sp.position.set(xc, A + 1.25, 1.7); sp.visible = t > 1.0; arrow.position.set(xc + 1.6, A + 1.25, 1.7); arrow.visible = sp.visible; } });
  }

  // ===== 11 · Like runners entering sand: the front slows, the back piles up — a wall of water =====
  { const g = new THREE.Group(); dayLights(g, '#fff0dc', 1.6); const track = new THREE.Mesh(new THREE.BoxGeometry(14, .1, 2.4), std('#3d8fae')); track.position.set(-4, -.05, 0); g.add(track); const sand = new THREE.Mesh(new THREE.BoxGeometry(10, .12, 2.4), std('#e2c98e')); sand.position.set(8, -.04, 0); g.add(sand);
    for (let i = 0; i < 9; i++) { const ln = new THREE.Mesh(new THREE.BoxGeometry(.05, .02, 2.4), MB('#e8f2f6')); ln.position.set(-10 + i * 1.5, .01, 0); g.add(ln); }
    const cols = ['#d9483b', '#2f6db3', '#e8a33a', '#3f9a5b', '#8a5aa8', '#d9483b', '#2f6db3', '#e8a33a', '#3f9a5b', '#8a5aa8', '#d9483b', '#2f6db3'], pegs = cols.map((c, i) => { const p = peg(c, 1.1); g.add(p); return p; });
    const wallG = new THREE.Group(); const ws = new THREE.Shape(); ws.moveTo(-3, 0); ws.lineTo(1.2, 0); ws.quadraticCurveTo(1.6, 2.4, .6, 3.2); ws.quadraticCurveTo(.2, 3.6, -.3, 3.0); ws.quadraticCurveTo(-1.2, 1.4, -3, .8); ws.lineTo(-3, 0); const wallM = new THREE.Mesh(new THREE.ExtrudeGeometry(ws, { depth: 2.4, bevelEnabled: false }), std('#2c8fc6', { transparent: true, opacity: .9 })); wallM.position.z = -1.2; wallG.add(wallM);
    const foam = new THREE.Mesh(new THREE.TorusGeometry(.5, .16, 8, 20, Math.PI), std(FOAM)); foam.position.set(.1, 3.1, 0); foam.rotation.y = Math.PI / 2; foam.scale.set(1, 1, 2.4);  wallG.position.set(4.2, 0, 0); g.add(wallG);
    const SX = 2.6; // sand starts at x=3
    const posAt = t => { const xs = []; const vfree = 2.6, vsand = .35; for (let i = 0; i < pegs.length; i++) { const start = -2.2 - i * .9 - 6; let x = start + vfree * t; if (x > SX) { const tin = (SX - start) / vfree; x = SX + vsand * (t - tin); } xs.push(x); }
      const out = []; for (let i = 0; i < xs.length; i++) { let x = xs[i], y = 0; if (i > 0) { const lim = out[i - 1].x - .42; if (x > lim) { y = Math.min(2.6, (x - lim) * .55 + (out[i - 1].y > 0 ? out[i - 1].y * .6 : 0)); x = lim + Math.min(.38, (x - lim) * .2); } } out.push({ x, y }); } return out; };
    scenes.push({ group: g, ver: { txt: 'los corredores y la pared de agua', obj: () => [track, wallM] }, bg: BG_DAY, labels: [{ html: 'Una fila de corredores', screen: [960, 220], t: .4, t1: 3.3, size: 40 }, { html: 'Arena', p: V(8, .4, 1.4), t: 1.0, t1: 8.6, size: 30 }, { html: 'Los de adelante frenan', screen: [960, 220], t: 3.4, t1: 6.6, size: 40, cls: 'big' }, { html: 'La fila se amontona hacia arriba', screen: [960, 220], t: 6.7, t1: 8.8, size: 40, cls: 'big' }, { html: 'Un muro de agua', screen: [960, 220], t: 11.6, size: 50, cls: 'big' }],
      cam: (t, u) => { const k = easeIO(sstep(8.6, 10.6, t)); return [V(lerp(-1, 2.4, u), lerp(3.2, 2.6, k), lerp(9.5, 10.5, k)), V(lerp(0, 3.4, u), lerp(.6, 1.4, k), 0), 42]; },
      update(t) { const ps = posAt(Math.min(t, 8.6) + 1.2); const sink = sstep(8.9, 10.2, t); pegs.forEach((p, i) => { p.position.set(ps[i].x, ps[i].y - sink * 1.2, (i % 2 ? .35 : -.35)); p.visible = sink < .98; p.rotation.y = -Math.PI / 2; p.rotation.z = ps[i].y > 0 ? -.2 : Math.sin(t * 12 + i) * .06; });
        const wk = easeIO(sstep(8.9, 11.4, t)); wallG.visible = wk > .01; wallG.scale.set(1, Math.max(.01, wk), 1); } });
  }

  // ===== 12 · Why the sea sometimes recedes first: the trough arrives before the crest — the last warning =====
  { const g = new THREE.Group(); dayLights(g, '#ffd2a0', 1.4); const beachY = (x, z) => (z - 2) * .22 + Math.sin(x * .6) * .05; const bg_ = new THREE.PlaneGeometry(40, 30, 50, 40); bg_.rotateX(-Math.PI / 2); { const p = bg_.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, beachY(p.getX(i), p.getZ(i))); bg_.computeVertexNormals(); }
    const beach = new THREE.Mesh(bg_, std('#d6b884')); g.add(beach); const sw = water(40, 24, 80, 48, '#2a6fa8', { transparent: true, opacity: .9 }); sw.position.z = -6; g.add(sw);
    const fish = []; for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.12, .5, 6), std('#c8d0d8', { metalness: .4 })); f.rotation.z = Math.PI / 2; f.rotation.y = rnd() * 3; const x = (rnd() - .5) * 12, z = -3 - rnd() * 4; f.position.set(x, beachY(x, z) + .08, z); g.add(f); fish.push(f); }
    for (let i = 0; i < 18; i++) { const r = new THREE.Mesh(new THREE.IcosahedronGeometry(.15 + rnd() * .3, 0), std('#6a5a48')); const x = (rnd() - .5) * 16, z = -2 - rnd() * 7; r.position.set(x, beachY(x, z), z); g.add(r); }
    const b2 = boat('#6a8aa8', .8); b2.position.set(-3, 0, -5); g.add(b2);
    const dg = card(5.0, 1.78, 1240, 440); dg.position.set(-2.6, 2.3, -1.5); dg.lookAt(V(4, 3.9, 8.5)); g.add(dg);
    let lv = 0;
    scenes.push({ group: g, ver: { txt: 'la playa que se vacía', obj: () => [sw, beach] }, bg: BG_DUSK, labels: [{ html: 'El mar se recoge primero', screen: [1260, 230], t: .3, t1: 2.7, size: 42, cls: 'big' }, { html: 'Llega antes el valle, no la cresta', screen: [1260, 230], t: 2.8, t1: 6.1, size: 40 }, { html: 'Ver el fondo del mar…', screen: [1260, 230], t: 6.2, t1: 9.7, size: 42 }, { html: 'es la última advertencia', screen: [1260, 230], t: 9.8, size: 50, cls: 'red' }],
      cam: (t, u) => [V(lerp(5, 3, u), lerp(4.2, 3.6, u), lerp(9, 8, u)), V(lerp(0, -1, u), .4, -3), 42],
      update(t) { lv = -1.7 * easeIO(sstep(.3, 5.5, t)) + .2; sw.userData.set((x, z) => lv + chop(x, z, t, .04)); b2.position.y = Math.max(lv, beachY(-3, -5) + .15); b2.rotation.z = lv < beachY(-3, -5) ? .3 : 0;
        draw(dg, t < 2.8 ? 0 : t < 6.2 ? 1 : 2, (x, W, H) => { paperBox(x, W, H); const y0 = H * .55; x.strokeStyle = 'rgba(18,26,43,.3)'; x.lineWidth = 3; x.setLineDash([12, 10]); x.beginPath(); x.moveTo(60, y0); x.lineTo(W - 60, y0); x.stroke(); x.setLineDash([]);
          x.strokeStyle = '#2c7fc0'; x.lineWidth = 10; x.beginPath(); for (let i = 0; i <= 200; i++) { const X = lerp(60, W - 60, i / 200), s = (i / 200 - .5) * 6; x.lineTo(X, y0 - (Math.exp(-((s + .9) ** 2) * 1.4) - Math.exp(-((s - .9) ** 2) * 1.4)) * 120); } x.stroke();
          x.font = FT(700, 42); x.textAlign = 'center'; x.fillStyle = INK; x.fillText('cresta', W * .35, y0 - 150); x.fillStyle = RED; x.fillText('valle', W * .65, y0 + 170); x.fillStyle = INK; x.font = FT(700, 36); x.fillText('playa →', W - 140, 70);
          if (t >= 2.8) { x.strokeStyle = RED; x.lineWidth = 6; x.beginPath(); x.ellipse(W * .65, y0 + 75, 120, 70, 0, 0, 7); x.stroke(); } }); } });
  }

  // ===== 13 · 1965: the Pacific countries build a shared warning system that measures the sea; Chile is part of it =====
  { const g = new THREE.Group(); g.add(new THREE.HemisphereLight('#cfe0ff', '#203050', .9)); const dl = new THREE.DirectionalLight('#fff', 1.6); dl.position.set(-6, 5, 8); g.add(dl); g.add(stars(500, 50));
    const WP = mapProj(-180, 180, -90, 90, .1); const wcv = mapCanvas(WP, 4096, { chile: '#ffcf6a', waves: 120 }); const wt = new THREE.CanvasTexture(wcv); wt.colorSpace = THREE.SRGBColorSpace; const globe = new THREE.Group(); const R0 = 3.2; globe.add(new THREE.Mesh(new THREE.SphereGeometry(R0, 96, 64), new THREE.MeshStandardMaterial({ map: wt, roughness: .9 }))); const halo = glow('#7fb8ff', 10, .25); g.add(halo); g.add(globe);
    const s3 = (lat, lon, r = R0) => { const ph = (lon + 180) * R, th = (90 - lat) * R; return V(-Math.cos(ph) * Math.sin(th) * r, Math.cos(th) * r, Math.sin(ph) * Math.sin(th) * r); };
    const BU = [[50, -170], [52, 165], [40, 150], [30, 140], [20, 160], [5, 165], [-15, 180], [-30, -175], [0, -135], [-10, -110], [10, -95], [-20, -80], [-35, -78], [-45, -80], [45, -130], [30, -125], [55, -150]], HUB = [21.3, -158.0];
    const buoys = BU.map(p => { const m = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10), MB(AMBER)); m.add(b); m.add(glow(AMBER, .5, .8)); m.position.copy(s3(...p, R0 + .03)); globe.add(m); return m; });
    const hub = new THREE.Group(); hub.add(new THREE.Mesh(new THREE.SphereGeometry(.11, 14, 12), MB(RED))); hub.add(glow(RED, .9, .8)); hub.position.copy(s3(...HUB, R0 + .03)); globe.add(hub);
    const arcs = BU.map(p => { const a = s3(...p), b = s3(...HUB); const mid = a.clone().add(b).multiplyScalar(.5); const len = a.distanceTo(b); mid.setLength(R0 + .25 + len * .18); const cu = new THREE.QuadraticBezierCurve3(a.clone().setLength(R0 + .03), mid, b.clone().setLength(R0 + .03)); const tg = new THREE.TubeGeometry(cu, 40, .014, 6); const m = new THREE.Mesh(tg, MB('#ffe0a0', { transparent: true, opacity: .85 })); globe.add(m); m.userData.n = tg.index.count; return m; });
    const chG = glow('#ffcf6a', 1.6, 0); chG.position.copy(s3(-35, -71, R0 + .1)); globe.add(chG);
    const face = (lat, lon) => { const v = s3(lat, lon); return Math.atan2(-v.x, v.z); };
    scenes.push({ group: g, ver: { txt: 'el globo con la red de alerta', obj: () => globe }, bg: BG_SPACE, labels: [{ html: 'Una ola puede llegar a todos', screen: [960, 200], t: 3.9, t1: 7.3, size: 40 }, { html: '1965', screen: [960, 200], t: 7.5, t1: 10.3, size: 64, cls: 'red' }, { html: 'Sistema de alerta del Pacífico', screen: [960, 290], t: 7.9, t1: 13.6, size: 38, cls: 'big' }, { html: 'Mide el mar y avisa de costa a costa', screen: [960, 200], t: 10.5, t1: 13.6, size: 38 }, { html: 'Chile es parte', screen: [960, 200], t: 13.8, size: 46, cls: 'big' }],
      cam: (t, u) => [V(0, lerp(1.2, .6, u), lerp(11.5, 10.2, u)), V(0, 0, 0), 42],
      update(t) { const a0 = face(0, -160), a1 = face(-15, -105); globe.rotation.y = lerp(a0 - .5, a0, easeIO(sstep(0, 6, t))) * (1 - sstep(12.8, 14.6, t)) + a1 * sstep(12.8, 14.6, t); globe.rotation.x = .12;
        buoys.forEach((b, i) => pop(b, 7.6 + i * .16, t, 1)); pop(hub, 7.5, t, 1); arcs.forEach((m, i) => { const k = sstep(10.4 + i * .1, 11.6 + i * .1, t); m.geometry.setDrawRange(0, Math.floor(k * m.userData.n / 3) * 3); m.visible = k > 0; });
        chG.material.opacity = sstep(13.8, 14.4, t) * (.6 + .3 * Math.sin(t * 5)); } });
  }

  // ===== 14 · In Chile: if a quake is so strong you can't stand, don't wait for any warning — go up high =====
  { const g = new THREE.Group(); dayLights(g, '#fff4e0', 1.9); const sw = water(30, 30, 50, 50, '#3a86b8'); sw.position.set(-10, 0, 0); g.add(sw);
    const hillY = x => x < -2 ? -.2 : x < 9 ? (x + 2) * .42 : 4.6; const hs = new THREE.Shape(); hs.moveTo(-4, -2); for (let i = 0; i <= 60; i++) { const x = lerp(-4, 14, i / 60); hs.lineTo(x, hillY(x)); } hs.lineTo(14, -2); const hill = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 16, bevelEnabled: false }), std('#7a9a58')); hill.position.z = -8; g.add(hill);
    const beach = new THREE.Mesh(new THREE.BoxGeometry(3, .3, 16), std(SAND)); beach.position.set(-3.2, -.1, 0); g.add(beach);
    const homes = []; const HC = ['#e5574a', '#f2c14e', '#4aa3d8', '#7cc46a', '#e88ab0', '#f29a4a']; for (let i = 0; i < 16; i++) { const x = -.5 + (i % 6) * 1.5 + rnd() * .3, z = -5 + Math.floor(i / 6) * 3.4 + rnd(); const h = house(1, .8, .9, HC[i % 6], '#8a3a2a', false); h.position.set(x, hillY(x), z); g.add(h); homes.push(h); }
    const route = new THREE.CatmullRomCurve3([V(-2.4, .1, 3.2), V(1, hillY(1) + .08, 3.4), V(4, hillY(4) + .08, 3.2), V(7, hillY(7) + .08, 3.0), V(10, 4.68, 2.6)]); const rt = new THREE.TubeGeometry(route, 120, .09, 6); const rm = new THREE.Mesh(rt, MB(AMBER)); g.add(rm);
    const chev = []; for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.16, .34, 8), MB('#ffffff')); g.add(c); chev.push(c); }
    const sign = (w, h, drawFn) => { const grp = new THREE.Group(); const c = card(w, h, Math.round(w * 200), Math.round(h * 200)); draw(c, 's', drawFn); c.material.depthWrite = true; c.material.transparent = false; c.position.y = 1.4; grp.add(c); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1.4, 6), std('#888')); pole.position.y = .7; grp.add(pole); return grp; };
    const evac = sign(1.8, 1.1, (x, W, H) => { x.fillStyle = '#1f5fbf'; x.fillRect(0, 0, W, H); x.strokeStyle = '#fff'; x.lineWidth = 10; x.strokeRect(10, 10, W - 20, H - 20); x.fillStyle = '#fff'; x.font = FT(700, 30); x.textAlign = 'center'; x.fillText('VÍA DE EVACUACIÓN', W / 2, 52); x.fillText('TSUNAMI', W / 2, 88);
      x.beginPath(); x.moveTo(30, H - 40); for (let i = 0; i <= 40; i++) x.lineTo(30 + i * 3, H - 40 - Math.sin(i / 40 * Math.PI) * 50 * (i < 30 ? 1 : .6)); x.lineWidth = 12; x.stroke(); x.beginPath(); x.moveTo(190, H - 60); x.lineTo(W - 60, H - 60); x.lineTo(W - 90, H - 90); x.moveTo(W - 60, H - 60); x.lineTo(W - 90, H - 30); x.stroke(); });
    evac.position.set(-2.3, .1, 2.6); evac.rotation.y = .5; g.add(evac);
    const safe = sign(1.9, 1.0, (x, W, H) => { x.fillStyle = '#2c8a4a'; x.fillRect(0, 0, W, H); x.strokeStyle = '#fff'; x.lineWidth = 10; x.strokeRect(10, 10, W - 20, H - 20); x.fillStyle = '#fff'; x.font = FT(700, 44); x.textAlign = 'center'; x.fillText('ZONA DE', W / 2, 85); x.fillText('SEGURIDAD', W / 2, 140); });
    safe.position.set(10.4, 4.6, 2.2); safe.rotation.y = -.3; g.add(safe);
    let shx = 0;
    scenes.push({ group: g, ver: { txt: 'la vía de evacuación hacia lo alto', obj: () => [hill, rm] }, bg: BG_DAY, labels: [{ html: 'Una regla simple', screen: [960, 210], t: .3, t1: 2.5, size: 40 }, { html: 'Si no puedes mantenerte en pie…', screen: [960, 210], t: 2.6, t1: 6.3, size: 42, cls: 'big' }, { html: 'no esperes ningún aviso', screen: [960, 210], t: 6.4, t1: 8.1, size: 42, cls: 'red' }, { html: 'Sube a un lugar alto', screen: [960, 210], t: 8.2, size: 50, cls: 'big' }],
      cam: (t, u) => { const s = t > 2.6 && t < 6.6 ? .14 * (1 - sstep(5.6, 6.6, t)) : 0; shx = s * Math.sin(t * 47); return [V(lerp(-6, -4.5, u) + shx, lerp(5, 6.4, u), lerp(13, 12, u)), V(lerp(2, 4.5, u) + shx * .4, lerp(1.4, 2.6, u), 0), 42]; },
      update(t) { sw.userData.set((x, z) => chop(x, z, t, .05)); const sh = t > 2.6 && t < 6.6 ? (1 - sstep(5.6, 6.6, t)) : 0; homes.forEach((h, i) => { h.rotation.z = sh * .06 * Math.sin(t * 40 + i); });
        const rk = sstep(7.8, 9.4, t); rt.setDrawRange(0, Math.floor(rk * rt.index.count / 3) * 3); rm.visible = rk > 0; chev.forEach((c, i) => { const k = ((t * .25 + i / 8) % 1); const p = route.getPoint(k), p2 = route.getPoint(Math.min(1, k + .01)); c.position.copy(p).add(V(0, .18, 0)); c.lookAt(p2.add(V(0, .18, 0))); c.rotateX(Math.PI / 2); c.visible = t > 9.0 && k < rk; }); pop(safe, 8.4, t, 1); } });
  }

  // ===== 15 · Question: Easter Island is ~3,700 km from Chile's coast; at airliner speed, how long would they have? =====
  { const g = new THREE.Group(); paperLights(g); const mp = mapMesh(PAC, pacCv); g.add(mp); const isl = new THREE.Mesh(new THREE.ConeGeometry(.14, .16, 3), std('#7a9a58', { flatShading: true })); isl.position.copy(PAC.p3(...RAPA, .08)); g.add(isl);
    const a = PAC.p3(...CALDERA, .06), b = PAC.p3(...RAPA, .06); const arc = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, .5).add(V(0, 1.1, 0)), b); const dots = []; for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), MB(RED)); d.position.copy(arc.getPoint(i / 39)); g.add(d); dots.push(d); }
    const jet = plane3d(.5); g.add(jet); const qc = card(1.9, .8, 650, 275); { const m = a.clone().lerp(b, .5); qc.position.set(m.x + .2, 1.2, m.z - 1.1); qc.lookAt(V(m.x, 3.5, m.z + 4.3)); } g.add(qc); const ring = pulse(AMBER); ring.position.copy(b); g.add(ring);
    scenes.push({ group: g, ver: { txt: 'la distancia a Isla de Pascua', obj: () => [mp, isl] }, bg: BG_SPACE, labels: [{ html: 'Isla de Pascua', p: () => b.clone().add(V(0, .6, 0)), t: 1.6, size: 32 }, { html: '≈ 3.700 km', p: () => arc.getPoint(.5).add(V(0, .5, 0)), t: 3.7, size: 34, cls: 'red' }, { html: 'Si viaja como un avión…', screen: [960, 210], t: 6.3, t1: 8.2, size: 40 }],
      cam: (t, u) => { const m = a.clone().lerp(b, .5); return [V(m.x + lerp(-.5, .5, u), lerp(3.8, 3.2, u), m.z + lerp(4.6, 4.0, u)), V(m.x, 0, m.z - .3), 42]; },
      update(t) { const dk = sstep(2.0, 4.0, t); dots.forEach((d, i) => d.visible = i / 39 <= dk); const jk = sstep(6.3, 8.6, t); jet.visible = t > 6.3; const p = arc.getPoint(jk), p2 = arc.getPoint(Math.min(1, jk + .01)); jet.position.copy(p).add(V(0, .12, 0)); jet.lookAt(p2.add(V(0, .12, 0))); jet.rotateY(-Math.PI / 2);
        const ra = (t * .6) % 1; ring.visible = t > 1.4; ring.scale.setScalar(.1 + ra * .5); ring.material.opacity = 1 - ra;
        draw(qc, t > 8.6 ? 1 : 0, (x, W, H) => { if (t <= 8.6) return; paperBox(x, W, H); x.fillStyle = RED; x.font = FM(120); x.textAlign = 'center'; x.fillText('¿ ? horas', W / 2, 180); }); pop(qc, 8.6, t, 1); } });
  }

  // ===== 16 · Closing: dawn over a calm sea, a lighthouse sweeping — we can get there before the wave =====
  { const g = new THREE.Group(); dayLights(g, '#ffc890', 1.2); const sw = water(70, 40, 100, 60, '#2a5a8a'); g.add(sw); const sun = new THREE.Group(); sun.add(new THREE.Mesh(new THREE.CircleGeometry(2.2, 48), MB('#ffd890'))); sun.add(glow('#ffb870', 14, .5)); sun.position.set(6, 3.2, -40); g.add(sun);
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2, 0), std('#4a4038')); rock.scale.set(1.4, .6, 1.1); rock.position.set(-5, .1, -6); g.add(rock); const tower = new THREE.Mesh(new THREE.CylinderGeometry(.45, .65, 4, 16), std('#f2ece0', { flatShading: false })); tower.position.set(-5, 2.8, -6); g.add(tower);
    [1.6, 3.0].forEach(y => { const bnd = new THREE.Mesh(new THREE.CylinderGeometry(.62 - y * .04, .64 - y * .04, .4, 16), std(RED, { flatShading: false })); bnd.position.set(-5, y + .8, -6); g.add(bnd); }); const lamp = glow('#fff2c0', 2.6, .9); lamp.position.set(-5, 5.1, -6); g.add(lamp);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.6, 14, 24, 1, true), MB('#fff2c0', { transparent: true, opacity: .14, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); beam.geometry.translate(0, -7, 0); beam.rotation.z = Math.PI / 2; const piv = new THREE.Group(); piv.position.set(-5, 5.1, -6); piv.add(beam); g.add(piv);
    scenes.push({ group: g, ver: { txt: 'el faro', obj: () => tower }, bg: BG_DAWN, hideSubs: true, cam: (t, u) => [V(lerp(2, 0, u), lerp(2.2, 2.8, u), lerp(10, 12, u)), V(-1, 2, -10), 42], update(t) { sw.userData.set((x, z) => chop(x, z, t, .05)); piv.rotation.y = t * .9; sun.position.y = 3.2 + t * .08; } });
  }

  return {
    theme: 'm10', fonts: ['800 60px "Shippori Mincho"', '700 60px "Zen Kaku Gothic New"'],
    css: `${fontFace('Shippori Mincho', 'shippori-mincho/files/shippori-mincho-latin-800-normal.woff2', 800)}${fontFace('Zen Kaku Gothic New', 'zen-kaku-gothic-new/files/zen-kaku-gothic-new-latin-700-normal.woff2', 700)}
      ${fontFace('Anton', 'anton/files/anton-latin-400-normal.woff2', 400)}${fontFace('Fira Sans', 'fira-sans/files/fira-sans-latin-800-normal.woff2', 800)}${fontFace('Fira Sans', 'fira-sans/files/fira-sans-latin-600-normal.woff2', 600)}${fontFace('Fira Sans', 'fira-sans/files/fira-sans-latin-700-normal.woff2', 700)}
      body.m10{--tfont:'Shippori Mincho';--chip:${RED};--chipt:#fff;--stepbg:${RED};--stept:#fff;--tcol:${PAPER};--bar:${AMBER};--lblbg:rgba(239,227,200,.95);--accent:${RED}}
      body.m10 #titlecard .t{font-family:'Shippori Mincho';font-weight:800;font-size:104px;line-height:1.05;color:${PAPER};text-shadow:0 4px 0 ${INK},0 8px 30px rgba(0,0,0,.6)}
      body.m10 #titlecard .chip{font-family:'Zen Kaku Gothic New';font-weight:700;background:${RED};color:#fff;border-radius:6px;letter-spacing:6px;box-shadow:4px 4px 0 ${INK}}
      body.m10 #titlecard .bar{background:${AMBER};height:8px;width:calc(380px * var(--k));border-radius:2px}
      body.m10 .tc-left{background:linear-gradient(90deg,rgba(10,23,48,.82) 0%,rgba(10,23,48,.6) 70%,rgba(10,23,48,0) 100%)}
      body.m10 .lbl{font-family:'Zen Kaku Gothic New';font-weight:700} body.m10 .lbl.bar{line-height:1.2}
      body.m10 .lbl.box{background:rgba(239,227,200,.95);color:${INK};border:3px solid ${INK};border-radius:8px;box-shadow:5px 5px 0 rgba(18,26,43,.55);padding:6px 22px 10px}
      body.m10 .lbl.big{font-family:'Shippori Mincho';font-weight:800;background:${INK};color:${PAPER};border:3px solid ${AMBER};box-shadow:5px 5px 0 rgba(0,0,0,.4);padding:4px 30px 10px}
      body.m10 .lbl.red{font-family:'Shippori Mincho';font-weight:800;background:${RED};color:#fff;border:3px solid ${INK};box-shadow:5px 5px 0 ${INK};padding:4px 30px 10px}
      body.m10 #stept{font-family:'Shippori Mincho';font-weight:800;color:${INK};text-shadow:none;background:rgba(239,227,200,.92);padding:2px 18px 8px;border-radius:6px} body.m10 #stepn{font-family:'Zen Kaku Gothic New';font-weight:700;border-radius:6px;letter-spacing:4px;box-shadow:4px 4px 0 ${INK}}
      body.m10 #tagline span{font-family:'Shippori Mincho';font-weight:800;font-size:72px;color:#fff;text-shadow:0 4px 0 ${INK},0 8px 30px rgba(0,0,0,.5)}`,
    title: { chip: 'FÍSICA', text: 'La ola que cruzó<br>el Pacífico', layout: 'left', hold: 5.4 },
    tagline: 'El mar no olvida un terremoto.<br>Pero podemos llegar antes que la ola.', scenes };
}
