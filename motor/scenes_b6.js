// B06 · ¿Por qué dividir por una fracción da un resultado mayor? — flat Swiss-style 2D motion graphics
export default async function (A) {
  const { THREE, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, MB, text3d } = A;
  const K = { red: '#e63946', navy: '#1d3557', yel: '#ffb703', teal: '#2a9d8f', sky: '#8ecae6', cream: '#f4efe4', ink: '#14213d', org: '#f4a261', grey: '#b8b2a6' };
  const BG = `repeating-linear-gradient(0deg, rgba(20,33,61,.05) 0 2px, transparent 2px 60px), repeating-linear-gradient(90deg, rgba(20,33,61,.05) 0 2px, transparent 2px 60px), ${K.cream}`;
  const T = (s, size, col, z = 0) => { const m = text3d(s, size, 0, MB(col)); m.position.z = z; return m; };
  const box = (w, h, col, z = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), MB(col)); m.position.z = z; return m; };
  const disc = (r, col, z = 0, start = 0, len = Math.PI * 2) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64, start, len), MB(col, { side: THREE.DoubleSide })); m.position.z = z; return m; };
  const ring = (r1, r2, col, z = 0) => { const m = new THREE.Mesh(new THREE.RingGeometry(r1, r2, 64), MB(col)); m.position.z = z; return m; };
  function frac(n, d, size, col) { const g = new THREE.Group(); const a = T(String(n), size, col), b = T(String(d), size, col); a.position.y = size * .72; b.position.y = -size * .72; const bar = box(size * .95, size * .14, col); g.add(a, b, bar); return g; }
  function row(items, gap) { const g = new THREE.Group(); let x = 0; const ws = items.map(o => { const bb = new THREE.Box3().setFromObject(o); return bb.max.x - bb.min.x; }); const total = ws.reduce((s, w) => s + w, 0) + gap * (items.length - 1); x = -total / 2; items.forEach((o, i) => { o.position.x = x + ws[i] / 2; x += ws[i] + gap; g.add(o); }); return g; }
  function pizza(r = .9) { const g = new THREE.Group(); const halves = [0, 1].map(i => { const h = new THREE.Group(); const crust = disc(r, '#d9893f', 0, i * Math.PI + Math.PI / 2, Math.PI); const cheese = disc(r * .86, '#ffcf5a', .01, i * Math.PI + Math.PI / 2, Math.PI); h.add(crust, cheese);
      for (let k = 0; k < 3; k++) { const a = i * Math.PI + Math.PI / 2 + (k + .5) / 3 * Math.PI, rr = r * (.35 + (k % 2) * .25); const p = disc(r * .13, K.red, .02); p.position.set(Math.cos(a) * rr, Math.sin(a) * rr, .02); h.add(p); } g.add(h); return h; }); g.userData = { halves }; return g; }
  function glass(w = .55, h = 1.0) { const g = new THREE.Group(); const out = box(w, h, '#c9d6df'); const inn = box(w * .82, h * .9, '#ffffff', .01); inn.position.y = .02; const juice = box(w * .82, h * .9, K.org, .02); juice.position.y = .02; juice.geometry.translate(0, h * .45, 0); juice.position.y = -h * .43; g.add(out, inn, juice); g.userData = { juice }; return g; }
  const strike = (w, col = K.red) => { const m = box(w, .16, col, .05); m.rotation.z = .35; return m; };
  const scenes = []; const CAM = (x = 0, y = 0, z = 1.2) => [V(x, y, 10), V(x, y, 0), z];

  // ---------- 0 · 6 ÷ ½ = ? → 3 ✗ → 12 ----------
  { const g = new THREE.Group(); const six = T('6', 2.2, K.ink), dv = T('÷'.replace('÷', ':'), 2.0, K.red), half = frac(1, 2, 1.1, K.ink), eq = T('=', 2.0, K.ink); const R = row([six, dv, half, eq], .55); R.position.set(-1.6, .4, 0); g.add(R);
    const q = T('?', 2.4, K.teal); q.position.set(3.8, .4, 0); g.add(q); const three = T('3', 2.4, K.grey); three.position.set(3.8, .4, 0); g.add(three); const st = strike(2.4); st.position.set(3.8, .5, .1); g.add(st);
    const twelve = T('12', 2.8, K.red); twelve.position.set(4.3, .4, 0); g.add(twelve); const burst = []; for (let i = 0; i < 10; i++) { const b = box(.12, .55, K.yel, -.1); const a = i / 10 * Math.PI * 2; b.userData.a = a; b.rotation.z = a - Math.PI / 2; g.add(b); burst.push(b); }
    scenes.push({ group: g, hideSubs: false, bg: () => BG, cam: (t, u) => CAM(1.2, .3, lerp(1.08, 1.14, u)),
      update(t) { R.children.forEach((o, i) => { const k = ease((t - .6 - i * .45) / .5); o.visible = k > 0; o.position.y = (1 - k) * 2; o.scale.setScalar(Math.max(.001, k)); });
        const kq = popS(4.1, t); q.visible = t > 4.1 && t < 5.3; q.scale.setScalar(Math.max(.001, kq)); q.rotation.z = Math.sin(t * 6) * .08;
        const k3 = popS(5.35, t); three.visible = t > 5.35 && t < 11.2; three.scale.setScalar(Math.max(.001, k3)); const ks = ease((t - 8.3) / .35); st.visible = ks > 0 && t < 11.2; st.scale.x = Math.max(.001, ks);
        const k12 = popS(11.25, t, .7); twelve.visible = k12 > .001; twelve.scale.setScalar(Math.max(.001, k12)); burst.forEach(b => { const k = ease((t - 11.25) / .6); b.visible = t > 11.25; const r = 2.0 + k * 1.2; b.position.set(4.3 + Math.cos(b.userData.a) * r, .4 + Math.sin(b.userData.a) * r, -.1); b.scale.y = Math.max(.001, 1 - sstep(11.6, 12.2, t) * .9); }); } });
  }

  // ---------- 1 · "dividing always shrinks" ----------
  { const g = new THREE.Group(); const barA = box(8, 1.0, K.navy); barA.geometry.translate(4, 0, 0); barA.position.set(-6, 1.6, 0); g.add(barA); const barB = box(8, 1.0, K.teal); barB.geometry.translate(4, 0, 0); barB.position.set(-6, -1.6, 0); g.add(barB);
    const myth = T('dividir = achicar', .7, K.ink); myth.position.set(0, 3.6, 0); g.add(myth); const st = strike(7.4); st.position.set(0, 3.6, .1); g.add(st);
    const qa = T('8 : 2 = 4', .7, K.navy); qa.position.set(4.8, 1.6, 0); g.add(qa); const qb = T('?', 1.4, K.red); qb.position.set(4.8, -1.6, 0); g.add(qb);
    scenes.push({ group: g, bg: () => BG, labels: [{ html: 'Con números enteros', screen: [520, 600], t: 4.2, t1: 13, size: 34 }, { html: 'Con fracciones', screen: [520, 860], t: 7.2, size: 34 }],
      cam: () => CAM(0, .6, 1.2),
      update(t) { const km = popS(.4, t); myth.scale.setScalar(Math.max(.001, km)); const ks = ease((t - 11.4) / .4); st.visible = ks > 0; st.scale.x = Math.max(.001, ks);
        barA.visible = t > 4.1; barA.scale.x = lerp(1, .5, ease((t - 5.0) / .8)); qa.visible = t > 5.6; qa.scale.setScalar(Math.max(.001, popS(5.6, t)));
        barB.visible = t > 7.1; barB.scale.x = lerp(.5, t > 9 ? 1.3 + .05 * Math.sin(t * 4) : .5, ease((t - 8.4) / 1.0)); qb.visible = t > 9.4; qb.scale.setScalar(Math.max(.001, popS(9.4, t))); qb.position.x = 6.6; } });
  }

  // ---------- 2 · dividing = how many times it fits: 6 ÷ 2 ----------
  { const g = new THREE.Group(); const sq = []; for (let i = 0; i < 6; i++) { const s = box(1.3, 1.3, K.navy); s.position.set(-4.75 + i * 1.9, .2, 0); g.add(s); sq.push(s); }
    const cols = [K.red, K.yel, K.teal]; const br = [0, 1, 2].map(i => { const b = box(3.4, 2.1, cols[i], -.1); b.position.set(-3.8 + i * 3.8, .2, -.1); g.add(b); return b; });
    const eq = row([T('6', 1.1, K.ink), T(':', 1.0, K.red), T('2', 1.1, K.ink), T('=', 1.0, K.ink)], .4); eq.position.set(-1.2, 3.1, 0); g.add(eq); const three = T('3', 1.4, K.red); three.position.set(2.0, 3.1, 0); g.add(three);
    const nums = [0, 1, 2].map(i => { const n = T(String(i + 1), .8, '#ffffff', .1); n.position.set(-3.8 + i * 3.8, -1.7, .1); g.add(n); return n; });
    scenes.push({ group: g, step: ['1', 'Qué es dividir'], bg: () => BG, labels: [{ html: '¿Cuántas veces cabe?', screen: [960, 880], t: 10.4, size: 44 }],
      cam: () => CAM(0, .7, 1.25),
      update(t) { eq.children.forEach((o, i) => { o.scale.setScalar(Math.max(.001, popS(3.1 + i * .3, t))); }); sq.forEach((s, i) => s.scale.setScalar(Math.max(.001, popS(.4 + i * .12, t))));
        br.forEach((b, i) => { const k = ease((t - 6.0 - i * .8) / .4); b.visible = k > 0; b.scale.set(Math.max(.001, k), Math.max(.001, k), 1); });
        nums.forEach((n, i) => { n.visible = t > 6.3 + i * .8; n.scale.setScalar(Math.max(.001, popS(6.3 + i * .8, t))); n.position.y = -1.7; }); const k = popS(9.1, t); three.visible = k > .001; three.scale.setScalar(Math.max(.001, k)); } });
  }

  // ---------- 3 · 6 ÷ ½: six pizzas → twelve halves ----------
  { const g = new THREE.Group(); const eq = row([T('6', 1.0, K.ink), T(':', .9, K.red), frac(1, 2, .5, K.ink), T('=', .9, K.ink)], .35); eq.position.set(-1.0, 3.6, 0); g.add(eq); const ans = T('12', 1.3, K.red); ans.position.set(2.2, 3.6, 0); g.add(ans);
    const pz = []; for (let i = 0; i < 6; i++) { const p = pizza(1.0); p.position.set(-6.25 + i * 2.5, .1, 0); g.add(p); pz.push(p); }
    const cut = pz.map(p => { const l = box(.08, 2.2, K.ink, .05); p.add(l); return l; });
    const counter = T('0', 1.1, K.navy); counter.position.set(0, -2.5, 0); g.add(counter); let lastN = -1; const cnt = [];
    for (let n = 1; n <= 12; n++) { const c = T(String(n), .45, K.navy, .1); cnt.push(c); g.add(c); }
    scenes.push({ group: g, step: ['2', 'Con un medio'], bg: () => BG, labels: [{ html: '¿Cuántas mitades caben en 6?', screen: [960, 300], t: 7.4, t1: 10.2, size: 40 }, { html: '12 mitades', screen: [960, 820], t: 17.2, size: 44 }],
      cam: (t, u) => CAM(0, .8, 1.02),
      update(t) { eq.children.forEach((o, i) => o.scale.setScalar(Math.max(.001, popS(4.0 + i * .35, t)))); pz.forEach((p, i) => { const k = popS(10.4 + i * .18, t); p.visible = k > .001; p.scale.setScalar(Math.max(.001, k)); p.rotation.z = (1 - ease((t - 10.4 - i * .18) / .5)) * 1.2; });
        const sp = ease((t - 12.4) / .8); pz.forEach((p, i) => { p.userData.halves[0].position.x = -sp * .22; p.userData.halves[1].position.x = sp * .22; cut[i].visible = t > 12.2 && t < 12.6; });
        cnt.forEach((c, n) => { const ti = 14.6 + n * .2; const pi = Math.floor(n / 2), hi = n % 2; c.visible = t > ti && t < 17.4; c.position.set(-6.25 + pi * 2.5 + (hi ? .5 : -.5), .1, .3); c.scale.setScalar(Math.max(.001, popS(ti, t)));
          const h = pz[pi].userData.halves[hi]; h.position.y = t > ti && t < ti + .3 ? .12 : 0; });
        const shown = clamp(Math.floor((t - 14.6) / .2) + 1, 0, 12); counter.visible = t > 14.5 && t < 17.4; if (shown !== lastN) { const p = counter.position.clone(); g.remove(counter); counter.geometry.dispose(); const nm = T(String(shown), 1.1, K.navy); counter.geometry = nm.geometry; g.add(counter); counter.position.copy(p); lastN = shown; }
        const ka = popS(17.6, t, .7); ans.visible = ka > .001; ans.scale.setScalar(Math.max(.001, ka)); } });
  }

  // ---------- 4 · the rule: smaller divisor → more pieces fit ----------
  { const g = new THREE.Group(); const L = new THREE.Group(), Rr = new THREE.Group(); L.position.x = -4.4; Rr.position.x = 4.4; g.add(L, Rr);
    const frameL = box(7, 3.4, '#ffffff', -.2); L.add(frameL); const frameR = box(7, 3.4, '#ffffff', -.2); Rr.add(frameR);
    const small = []; for (let i = 0; i < 12; i++) { const b = box(.42, 1.2, i % 2 ? K.teal : K.navy); b.position.set(-2.75 + i * .5, 0, 0); L.add(b); small.push(b); }
    const big = []; for (let i = 0; i < 3; i++) { const b = box(1.9, 1.2, i % 2 ? K.yel : K.red); b.position.set(-2.1 + i * 2.1, 0, 0); Rr.add(b); big.push(b); }
    const upA = new THREE.Group(); { const s = box(.3, 1.6, K.teal); s.position.y = -.2; const h = new THREE.Mesh(new THREE.ConeGeometry(.55, .8, 3), MB(K.teal)); h.position.y = .9; upA.add(s, h); } upA.position.set(0, 2.9, 0); L.add(upA);
    const dnA = new THREE.Group(); { const s = box(.3, 1.6, K.red); s.position.y = .2; const h = new THREE.Mesh(new THREE.ConeGeometry(.55, .8, 3), MB(K.red)); h.rotation.z = Math.PI; h.position.y = -.9; dnA.add(s, h); } dnA.position.set(0, 2.9, 0); Rr.add(dnA);
    const tl = T('Menor que 1', .5, K.navy); tl.position.set(0, -2.4, 0); L.add(tl); const tr = T('Mayor que 1', .5, K.navy); tr.position.set(0, -2.4, 0); Rr.add(tr);
    scenes.push({ group: g, step: ['3', 'La regla'], bg: () => BG, labels: [{ html: 'Caben muchas: el resultado crece', screen: [520, 260], t: 8.6, size: 34 }, { html: 'Caben menos: el resultado se achica', screen: [1400, 260], t: 14.4, size: 34 }],
      cam: () => CAM(0, .2, 1.08),
      update(t) { L.visible = t > 2.4; L.scale.setScalar(Math.max(.001, popS(2.4, t))); small.forEach((b, i) => { b.visible = t > 5.2 + i * .12; b.scale.y = Math.max(.001, ease((t - 5.2 - i * .12) / .25)); });
        upA.visible = t > 8.6; upA.scale.setScalar(Math.max(.001, popS(8.6, t))); Rr.visible = t > 10.2; Rr.scale.setScalar(Math.max(.001, popS(10.2, t))); big.forEach((b, i) => { b.visible = t > 13.3 + i * .25; b.scale.y = Math.max(.001, ease((t - 13.3 - i * .25) / .3)); });
        dnA.visible = t > 14.4; dnA.scale.setScalar(Math.max(.001, popS(14.4, t))); } });
  }

  // ---------- 5 · ÷½ = ×2, ÷⅓ = ×3, flip the fraction ----------
  { const g = new THREE.Group(); const l1 = row([T(':', .9, K.red), frac(1, 2, .55, K.ink), T('=', .9, K.ink), T('x', .9, K.teal), T('2', 1.0, K.ink)], .5); l1.position.set(0, 2.1, 0); g.add(l1);
    const l2 = row([T(':', .9, K.red), frac(1, 3, .55, K.ink), T('=', .9, K.ink), T('x', .9, K.teal), T('3', 1.0, K.ink)], .5); l2.position.set(0, -.3, 0); g.add(l2);
    const flipG = new THREE.Group(); flipG.position.set(-2.4, -2.9, 0); g.add(flipG); const fA = frac(1, 2, .6, K.navy); flipG.add(fA); const fB = { visible: false, rotation: { z: 0 } };
    const arr = new THREE.Group(); { const s = box(1.6, .16, K.ink); const h = new THREE.Mesh(new THREE.ConeGeometry(.3, .5, 3), MB(K.ink)); h.rotation.z = -Math.PI / 2; h.position.x = 1.0; arr.add(s, h); } arr.position.set(0, -2.9, 0); g.add(arr); const res = frac(2, 1, .6, K.red); res.position.set(2.4, -2.9, 0); g.add(res);
    scenes.push({ group: g, step: ['DATO', 'Dar vuelta la fracción'], bg: () => BG, labels: [{ html: 'Es contar cuántas partes caben', screen: [960, 150], t: 16.2, size: 40 }],
      cam: () => CAM(0, -.1, 1.05),
      update(t) { l1.children.forEach((o, i) => o.scale.setScalar(Math.max(.001, popS(2.6 + i * .5, t)))); l2.children.forEach((o, i) => o.scale.setScalar(Math.max(.001, popS(7.2 + i * .45, t))));
        flipG.visible = t > 11.5; const fk = easeIO(clamp((t - 12.6) / 1.2, 0, 1)); const [n1, n2] = [fA.children[0], fA.children[1]]; n1.position.set(Math.sin(fk * Math.PI) * -.9, lerp(.43, -.43, fk), 0); n2.position.set(Math.sin(fk * Math.PI) * .9, lerp(-.43, .43, fk), 0); flipG.scale.setScalar(Math.max(.001, popS(11.5, t)));
        arr.visible = t > 14.0; arr.scale.x = Math.max(.001, ease((t - 14.0) / .5)); res.visible = t > 14.5; res.scale.setScalar(Math.max(.001, popS(14.5, t))); } });
  }

  // ---------- 6 · juice: 3 L ÷ ¼ L = 12 glasses ----------
  { const g = new THREE.Group(); const bottles = []; for (let i = 0; i < 3; i++) { const b = new THREE.Group(); const body = box(.9, 2.0, K.org); const neck = box(.4, .45, K.org); neck.position.y = 1.2; const cap = box(.5, .2, K.navy); cap.position.y = 1.5; const lab = box(.9, .5, '#ffffff', .01); b.add(body, neck, cap, lab); const n = T('1 L', .22, K.ink, .02); b.add(n); b.position.set(-5.6 + i * 1.2, .2, 0); g.add(b); bottles.push(b); }
    const gl = []; for (let i = 0; i < 12; i++) { const c = glass(.6, 1.1); c.position.set(-1.9 + (i % 6) * 1.05, i < 6 ? 1.0 : -.8, 0); g.add(c); gl.push(c); }
    const big = T('12', 1.4, K.red); big.position.set(5.0, .1, 0); g.add(big);
    scenes.push({ group: g, bg: () => BG, labels: [{ html: '3 litros', screen: [430, 760], t: 2.3, size: 36 }, { html: 'vasos de un cuarto de litro', screen: [1000, 840], t: 3.9, size: 36 }],
      cam: () => CAM(0, .2, 1.35),
      update(t) { bottles.forEach((b, i) => b.scale.setScalar(Math.max(.001, popS(2.2 + i * .15, t)))); gl.forEach((c, i) => { c.scale.setScalar(Math.max(.001, popS(3.8 + i * .06, t))); const k = ease((t - 4.6 - i * .22) / .3); c.userData.juice.scale.y = Math.max(.001, k); }); const k = popS(6.5, t); big.visible = k > .001; big.scale.setScalar(Math.max(.001, k)); } });
  }

  // ---------- 7 · question: n ÷ 1 = ? ----------
  { const g = new THREE.Group(); const r = row([T('n', 2.0, K.navy), T(':', 1.8, K.red), T('1', 2.0, K.navy), T('=', 1.8, K.ink), T('?', 2.2, K.teal)], .6); g.add(r);
    scenes.push({ group: g, bg: () => BG, cam: () => CAM(0, -.2, 1.3), update(t) { r.children.forEach((o, i) => o.scale.setScalar(Math.max(.001, popS(2.4 + i * .25, t)))); r.children[4].rotation.z = Math.sin(t * 5) * .1; } });
  }

  // ---------- 8 · closing ----------
  { const g = new THREE.Group(); const sh = [[disc(1.4, K.red), -6, -2.2], [box(2.2, 2.2, K.navy), 6.2, -2.0], [disc(.9, K.yel), 4, -3.2], [box(1.2, 3.4, K.teal), -3.6, -2.6]]; sh.forEach(([m, x, y]) => { m.position.set(x, y, 0); g.add(m); });
    scenes.push({ group: g, bg: () => BG, cam: () => CAM(0, 0, 1), update(t) { sh.forEach(([m], i) => { m.rotation.z = Math.sin(t * .6 + i) * .15; m.scale.setScalar(Math.max(.001, popS(.2 + i * .15, t))); }); } });
  }

  return {
    theme: 'b6', ortho: true, fonts: ['700 60px "TeX Gyre Heros"'],
    css: `body.b6{--tfont:'TeX Gyre Heros';--chip:#e63946;--chipt:#fff;--stepbg:#14213d;--stept:#ffb703;--tcol:#14213d;--bar:#e63946;--lblbg:#14213d;--lblfont:'TeX Gyre Heros';--accent:#ffb703}
      body.b6 #titlecard.tc-plain{top:70px;left:110px;max-width:1500px} body.b6 #titlecard .t{font-weight:700;font-size:60px;text-shadow:none;letter-spacing:-1px;margin-top:14px} body.b6 #titlecard .chip{font-weight:700;border-radius:0;font-size:32px}
      body.b6 #titlecard .bar{display:none} body.b6 #stepn{border-radius:0;font-weight:700} body.b6 #stept{font-weight:700;color:#14213d;text-shadow:none} body.b6 .lbl.box{border-radius:0} body.b6 .lbl.dark{color:#14213d;text-shadow:none}
      body.b6 #tagline{top:300px} body.b6 #tagline span{font-weight:700;color:#14213d;text-shadow:none;font-size:76px;letter-spacing:-2px}`,
    title: { chip: 'MATEMÁTICA', text: '¿Por qué dividir por una fracción<br>da un resultado mayor?', layout: 'plain', hold: 4.6 },
    tagline: 'Entender por qué funciona una regla<br>es la mejor forma de no olvidarla.', scenes };
}
