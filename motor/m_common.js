// shared helpers for the M-series special videos
export default function common(A) {
  const { THREE, V, lerp, sstep, clamp, popS, rnd, M, MB, rbox, glowTex, sprite } = A;
  const GT = glowTex();
  const pop = (o, t0, t, s = 1) => { const k = popS(t0, t); o.visible = k > .001; o.scale.setScalar(Math.max(.001, k) * s); return k; };
  const studio = (g, key = '#ffffff', ki = 2.2, amb = .4, rim = '#8ab4ff') => { g.add(new THREE.AmbientLight('#dfe6ff', amb)); const d = new THREE.DirectionalLight(key, ki); d.position.set(-5, 8, 7); g.add(d); const r = new THREE.DirectionalLight(rim, .8); r.position.set(6, 3, -4); g.add(r); return d; };
  function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, g: c.getContext('2d'), t }; }
  function textTex(w, h, draw) { const T = canvasTex(w, h); draw(T.g, w, h); T.t.needsUpdate = true; return T.t; }
  function cross(col = '#ff3b3b', s = 1) { const g = new THREE.Group(); [1, -1].forEach(k => { const b = rbox(1.5 * s, .32 * s, .2 * s, .14 * s, MB(col)); b.rotation.z = k * Math.PI / 4; g.add(b); }); return g; }
  function check(col = '#2ec27e', s = 1) { const g = new THREE.Group(); const a = rbox(.6 * s, .3 * s, .2 * s, .12 * s, MB(col)); a.rotation.z = -.8; a.position.set(-.3 * s, -.1 * s, 0); g.add(a); const b = rbox(1.2 * s, .3 * s, .2 * s, .12 * s, MB(col)); b.rotation.z = .9; b.position.set(.2 * s, .2 * s, 0); g.add(b); return g; }
  function smoke(n, col = '#8a8f99', h = 3, spread = .5, op = .5) { const g = new THREE.Group(); const ps = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GT, color: col, transparent: true, opacity: 0, depthWrite: false })); s.userData = { o: rnd(), x: (rnd() - .5) * spread, z: (rnd() - .5) * spread }; g.add(s); ps.push(s); }
    g.userData.set = (t, I, sp = .35) => ps.forEach((s, i) => { const a = (t * sp + s.userData.o) % 1; s.position.set(s.userData.x + Math.sin(t + i) * .3 * a, a * h, s.userData.z); s.material.opacity = I * Math.sin(Math.PI * a) * op; s.scale.setScalar(.4 + a * 2.2); }); return g; }
  // stylised humanoid: posture 0 = hunched ape, 1 = upright
  function humanoid(o = {}) { const g = new THREE.Group(); const m = M(o.col || '#c9a27e', { roughness: .6 }); const h = o.h || 1;
    const hip = new THREE.Group(); hip.position.y = .95 * h; g.add(hip); const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.24 * h, .55 * h, 6, 14), M(o.shirt || o.col || '#c9a27e', { roughness: .6 })); torso.position.y = .45 * h; hip.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.22 * h * (o.headS || 1), 20, 16), m); head.position.y = 1.0 * h; hip.add(head);
    if (o.hair) { const hr = new THREE.Mesh(new THREE.SphereGeometry(.235 * h * (o.headS || 1), 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(o.hair, { roughness: .8 })); hr.position.y = 1.03 * h; hip.add(hr); }
    const limb = (len, r = .08) => { const p = new THREE.Group(); const c = new THREE.Mesh(new THREE.CapsuleGeometry(r * h, len * h, 4, 10), m); c.position.y = -len * h / 2; p.add(c); return p; };
    const armL = limb(.62), armR = limb(.62); armL.position.set(-.3 * h, .78 * h, 0); armR.position.set(.3 * h, .78 * h, 0); hip.add(armL, armR);
    const legL = limb(.7, .1), legR = limb(.7, .1); legL.position.set(-.13 * h, 0, 0); legR.position.set(.13 * h, 0, 0); g.add(legL, legR); legL.position.y = legR.position.y = .95 * h;
    g.userData.pose = (p, walk = 0) => { hip.rotation.x = lerp(.95, 0, p); armL.rotation.x = lerp(-.6, 0, p) + Math.sin(walk) * .4; armR.rotation.x = lerp(-.6, 0, p) - Math.sin(walk) * .4; legL.rotation.x = -Math.sin(walk) * .4 + lerp(.35, 0, p); legR.rotation.x = Math.sin(walk) * .4 + lerp(.35, 0, p); hip.position.y = .95 * h * lerp(.86, 1, p); armL.scale.y = armR.scale.y = lerp(1.35, 1, p); };
    g.userData.pose(o.pose ?? 1); return g; }
  // rod-shaped bacterium with flagella
  function bacterium(col = '#3cc8b4', s = 1) { const g = new THREE.Group(); const m = M(col, { roughness: .25, metalness: .05, transparent: true, opacity: .95, emissive: col, emissiveIntensity: .15 }); const b = new THREE.Mesh(new THREE.CapsuleGeometry(.28 * s, .7 * s, 8, 18), m); b.rotation.z = Math.PI / 2; g.add(b);
    const fl = []; for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i < 12; i++) pts.push(V(-.6 * s - i * .08 * s, 0, 0)); const geo = new THREE.BufferGeometry().setFromPoints(pts); const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: .7 })); l.userData.k = k; g.add(l); fl.push(l); }
    g.userData = { m, body: b, wig: t => fl.forEach(l => { const a = l.geometry.attributes.position; for (let i = 0; i < 12; i++) a.setXYZ(i, -.6 * s - i * .08 * s, Math.sin(t * 9 + i * .7 + l.userData.k * 2) * .05 * s * i * .4 + (l.userData.k - 1) * .1 * s, Math.cos(t * 7 + i * .6 + l.userData.k) * .04 * s * i * .3); a.needsUpdate = true; }) }; return g; }
  const BG = (a, b, glow = 'rgba(255,255,255,.12)') => `radial-gradient(ellipse at 70% 15%, ${glow} 0%, transparent 55%), radial-gradient(ellipse at 50% 55%, ${a} 0%, ${b} 90%)`;
  return { GT, pop, studio, canvasTex, textTex, cross, check, smoke, humanoid, bacterium, BG };
}

// toon shading + outline helpers, web fonts from node_modules/@fontsource
export function toonKit(A) {
  const { THREE } = A;
  const data = new Uint8Array([90, 170, 255]); const grad = new THREE.DataTexture(data, 3, 1, THREE.RedFormat); grad.needsUpdate = true; grad.minFilter = grad.magFilter = THREE.NearestFilter;
  const T = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
  const outM = new THREE.MeshBasicMaterial({ color: '#1d1530', side: THREE.BackSide });
  const outline = (root, w = .035, col) => { const m = col ? new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide }) : outM; const add = []; root.traverse(o => { if (o.isMesh && !o.userData.noOutline && !o.userData.isOutline) add.push(o); }); add.forEach(o => { const h = new THREE.Mesh(o.geometry, m); h.userData.isOutline = true; o.geometry.computeBoundingSphere(); const r = o.geometry.boundingSphere.radius || 1; h.scale.setScalar(1 + w / r); o.add(h); }); return root; };
  return { T, outline, grad };
}
export const fontFace = (fam, file, w = 400) => `@font-face{font-family:'${fam}';src:url('node_modules/@fontsource/${file}') format('woff2');font-weight:${w};font-display:block}`;
// load @fontsource fonts before drawing canvas textures at build time
export async function loadFonts(list) { await Promise.all(list.map(async ([fam, file, w]) => { try { const f = new FontFace(fam, `url(node_modules/@fontsource/${file})`, { weight: String(w) }); await f.load(); document.fonts.add(f); } catch (e) { console.log('font fail', fam, e); } })); }
