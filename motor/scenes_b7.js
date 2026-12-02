// B07 · El animal más resistente del mundo — "toon space-moss" style: cel shading with ink outlines, moss greens + deep space violet
import common, { toonKit, fontFace } from './m_common.js';
export default async function (A) {
  const { THREE, scene, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, M, MB, rbox, text3d, sprite } = A;
  const { GT, pop, textTex, cross, check, smoke } = common(A); const { T, outline } = toonKit(A);
  const MOSS = '#6cc46a', SPACE = '#1b1440', CREAM = '#f4cdb4', INK = '#1d1530', YEL = '#ffd84a';
  const SKY = () => 'radial-gradient(ellipse at 50% 30%, #3a2a7a 0%, #1b1440 55%, #0a0720 100%)';
  const GREEN = () => 'radial-gradient(ellipse at 50% 30%, #f6ffe8 0%, #cfeec0 60%, #9fd88c 100%)';
  const lights = (g, amb = .6) => { g.add(new THREE.AmbientLight('#ffffff', amb)); const k = new THREE.DirectionalLight('#ffffff', 1.4); k.position.set(-4, 8, 6); g.add(k); };
  const scenes = [];
  function tardigrade(s = 1, col = CREAM) { const g = new THREE.Group(); const m = T(col); const body = new THREE.Group(); g.add(body); const segs = [];
    for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.SphereGeometry(.55 * s, 24, 18), m); sp.scale.set(1, .9, .95); sp.position.x = (i - 1.5) * .55 * s; body.add(sp); segs.push(sp); }
    const head = new THREE.Mesh(new THREE.SphereGeometry(.45 * s, 24, 18), m); head.position.set(1.15 * s, .05 * s, 0); body.add(head); const snout = new THREE.Mesh(new THREE.CylinderGeometry(.12 * s, .16 * s, .2 * s, 16), m); snout.rotation.z = Math.PI / 2; snout.position.set(1.55 * s, .02 * s, 0); body.add(snout);
    [-1, 1].forEach(k => { const w = new THREE.Mesh(new THREE.SphereGeometry(.13 * s, 14, 10), MB('#ffffff')); w.position.set(1.36 * s, .22 * s, k * .24 * s); w.userData.noOutline = true; body.add(w); const e = new THREE.Mesh(new THREE.SphereGeometry(.075 * s, 12, 10), MB(INK)); e.position.set(1.46 * s, .23 * s, k * .26 * s); e.userData.noOutline = true; body.add(e); }); const cheek = MB('#ff9aa8'); [-1, 1].forEach(k => { const ch = new THREE.Mesh(new THREE.SphereGeometry(.06 * s, 10, 8), cheek); ch.position.set(1.42 * s, -.05 * s, k * .33 * s); ch.userData.noOutline = true; body.add(ch); });
    const legs = []; for (let i = 0; i < 4; i++) [-1, 1].forEach(k => { const lg = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(.13 * s, .16 * s, .45 * s, 12), m); c.position.y = -.2 * s; lg.add(c); for (let j = 0; j < 3; j++) { const cl = new THREE.Mesh(new THREE.ConeGeometry(.03 * s, .14 * s, 6), T(INK)); cl.position.set((j - 1) * .07 * s, -.47 * s, .05 * s); cl.rotation.x = .6; cl.userData.noOutline = true; lg.add(cl); } lg.position.set((i - 1.5) * .55 * s, -.38 * s, k * .42 * s); lg.userData = { i, k }; body.add(lg); legs.push(lg); });
    outline(body, .05 * s);
    g.userData = { m, body, legs, segs, walk(t, sp = 1) { legs.forEach(l => { l.rotation.z = Math.sin(t * 5 * sp + l.userData.i * 1.3 + (l.userData.k > 0 ? Math.PI : 0)) * .35; }); body.position.y = Math.abs(Math.sin(t * 5 * sp)) * .04 * s; body.rotation.z = Math.sin(t * 2.5) * .03; },
      tun(k) { legs.forEach(l => l.scale.setScalar(Math.max(.001, 1 - k))); body.scale.set(1 - .35 * k, 1 - .25 * k, 1 - .2 * k); m.color.set(col).lerp(new THREE.Color('#9a7a5a'), k * .8); } };
    return g; }
  function moss(n = 60, w = 6, d = 3, col = MOSS) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const tuft = new THREE.Mesh(new THREE.ConeGeometry(.12 + rnd() * .1, .5 + rnd() * .5, 6), T(i % 3 ? col : '#4fa04f')); tuft.position.set((rnd() - .5) * w, .2, (rnd() - .5) * d); tuft.rotation.set((rnd() - .5) * .5, 0, (rnd() - .5) * .5); g.add(tuft); } const bed = new THREE.Mesh(new THREE.CylinderGeometry(w * .55, w * .6, .3, 32), T('#5a8a3a')); bed.scale.z = d / w; g.add(bed); return g; }
  function label3(txt, c = INK) { return textTex(512, 128, (x, W, H) => { x.fillStyle = c; x.font = '700 80px Fredoka'; x.textAlign = 'center'; x.fillText(txt, W / 2, 92); }); }

  // ---------- 0 · 2007: rocket, orbit, exposed to space ----------
  { const g = new THREE.Group(); lights(g, .5); const stars = []; for (let i = 0; i < 140; i++) { const s = sprite(GT, '#ffffff', .08 + rnd() * .1, .8); s.position.set((rnd() - .5) * 60, rnd() * 40 - 4, -20 - rnd() * 10); g.add(s); stars.push(s); }
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.4, .5, 32), T('#7a7f99')); pad.position.y = -.25; g.add(outline(pad, .05));
    const rocket = new THREE.Group(); const rb = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 4, 24), T('#f2f2f8')); rb.position.y = 2; rocket.add(rb); const nose = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.3, 24), T('#ff5a5f')); nose.position.y = 4.65; rocket.add(nose); for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(.1, 1, .8), T('#ff5a5f')); const a = i * 2.094; f.position.set(Math.cos(a) * .6, .5, Math.sin(a) * .6); f.rotation.y = -a; rocket.add(f); } const win = new THREE.Mesh(new THREE.CircleGeometry(.22, 20), T('#7fd0ff')); win.position.set(0, 3, .61); rocket.add(win); outline(rocket, .05); g.add(rocket);
    const flame = sprite(GT, '#ffb02a', 2.2, 0); g.add(flame); const sm = smoke(30, '#d8d8e8', 3, 3, .8); g.add(sm);
    const etex = textTex(1024, 512, (c, W, H) => { c.fillStyle = '#3a7bd5'; c.fillRect(0, 0, W, H); c.fillStyle = '#6cc46a'; for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(rnd() * W, 80 + rnd() * (H - 160), 30 + rnd() * 90, 20 + rnd() * 50, rnd() * 3, 0, 6.28); c.fill(); } c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 18; i++) { c.beginPath(); c.ellipse(rnd() * W, rnd() * H, 40 + rnd() * 60, 8 + rnd() * 10, 0, 0, 6.28); c.fill(); } }); const earth = new THREE.Mesh(new THREE.SphereGeometry(14, 64, 48), T('#ffffff', { map: etex })); earth.position.set(0, -16, -6); g.add(earth);
    const cap = new THREE.Group(); const cb = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 24), T('#c8ccd8')); cap.add(cb); [-1, 1].forEach(k => { const p = rbox(1.6, .05, .8, .02, T('#2a4a9a')); p.position.x = k * 1.9; cap.add(p); }); const lid = new THREE.Group(); const lm = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .08, 24), T('#8a8fa8')); lm.position.x = .55; lid.add(lm); lid.position.set(-.55, .98, 0); cap.add(lid); outline(cap, .04); const tray = []; for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), T('#9a7a5a')); d.position.set(-.3 + (i % 3) * .3, .95, -.3 + Math.floor(i / 3) * .3); d.userData.noOutline = true; cap.add(d); tray.push(d); } g.add(cap);
    const salt = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), T('#ffffff', { transparent: true, opacity: .85 })); g.add(outline(salt, .05)); const tiny = tardigrade(.12); g.add(tiny);
    scenes.push({ group: g, bg: (t) => t < 5.6 ? 'linear-gradient(180deg, #7fb8ff 0%, #d8ecff 100%)' : SKY(),
      labels: [{ html: 'Septiembre de 2007', screen: [1580, 240], t: .4, t1: 5.4, size: 40 }, { html: 'Más pequeños que un grano de sal', p: V(0, -1.6, 0), t: 9.4, t1: 11.8, size: 34 }, { html: 'Sin traje', p: V(-3, 1.2, 0), t: 16.2, size: 34 }, { html: 'Sin aire', p: V(0, 2.4, 0), t: 16.9, size: 34 }, { html: 'Sin protección', p: V(3, 1.2, 0), t: 17.7, size: 34 }],
      cam: (t, u) => { if (t < 5.6) { const k = sstep(1.8, 5.6, t); return [V(4, 3 + k * 8, 14), V(0, 2.5 + k * 9, 0), 45]; } if (t < 11.9) return [V(0, .4, 6), V(0, 0, 0), 40]; return [V(lerp(2, -1, sstep(12, 19, t)), 2.6, lerp(6.5, 5.2, sstep(12, 19, t))), V(0, .6, 0), 40]; },
      update(t) { const fly = sstep(1.8, 5.6, t); rocket.visible = pad.visible = t < 5.6; rocket.position.y = fly * fly * 14; flame.position.set(0, rocket.position.y - .4, 0); flame.material.opacity = t > 1.6 && t < 5.6 ? .9 : 0; sm.userData.set(t, t > 1.6 && t < 5.6 ? 1 : 0, .5);
        stars.forEach(s => s.visible = t > 5.6); earth.visible = t > 5.6; earth.rotation.y = t * .02; const inset = t > 9.2 && t < 11.9; cap.visible = t > 5.6 && !inset; salt.visible = tiny.visible = inset; salt.position.set(-.9, 0, 0); salt.rotation.set(.3, t * .3, .2); tiny.position.set(1.4, -.1, .5); tiny.userData.walk(t);
        cap.position.set(0, 0, 0); cap.rotation.y = t * .15; lid.rotation.z = sstep(13.2, 14.6, t) * 2.0; } });
  }

  // ---------- 1 · back to Earth: a drop of water, they wake up, babies ----------
  { const g = new THREE.Group(); lights(g, .7); const table = rbox(10, .3, 6, .1, T('#e8eef6')); table.position.y = -.15; g.add(table);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, .25, 48, 1, true), T('#dff6ff', { transparent: true, opacity: .5, side: THREE.DoubleSide })); dish.position.y = .12; g.add(dish); const dbase = new THREE.Mesh(new THREE.CircleGeometry(2.6, 48), T('#cfe8f5')); dbase.rotation.x = -Math.PI / 2; dbase.position.y = .02; g.add(dbase);
    const td = tardigrade(.7); td.position.set(0, .55, 0); g.add(td); const drop = new THREE.Mesh(new THREE.SphereGeometry(.4, 24, 18), T('#7fd0ff', { transparent: true, opacity: .8 })); drop.scale.y = 1.3; g.add(drop); const pud = new THREE.Mesh(new THREE.CircleGeometry(1.4, 40), T('#9fe0ff', { transparent: true, opacity: .55 })); pud.rotation.x = -Math.PI / 2; pud.position.y = .04; g.add(pud);
    const babies = [0, 1, 2].map(i => { const b = tardigrade(.25); b.position.set(-1.4 + i * 1.1, .2, 1.4); g.add(b); return b; });
    const chute = new THREE.Group(); const can = new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), T('#ff8a5c', { side: THREE.DoubleSide })); can.position.y = 2.2; chute.add(can); const pod = new THREE.Mesh(new THREE.SphereGeometry(.5, 20, 16), T('#c8ccd8')); chute.add(pod); outline(chute, .04); g.add(chute);
    scenes.push({ group: g, bg: (t) => t < 2.3 ? 'linear-gradient(180deg, #7fb8ff 0%, #d8ecff 100%)' : GREEN(),
      labels: [{ html: '10 días después', screen: [1580, 240], t: .2, t1: 2.3, size: 40 }, { html: 'Una gota de agua', p: V(0, 2.8, 0), t: 2.6, t1: 5.0, size: 34 }, { html: '¡Tuvieron crías!', p: V(0, 2.4, 1.4), t: 7.9, size: 38 }],
      cam: (t, u) => t < 2.3 ? [V(0, 2, 9), V(0, 2, 0), 40] : [V(lerp(-1, 1, u), 3.2, lerp(6.5, 5.8, u)), V(0, .5, 0), 40],
      update(t) { chute.visible = t < 2.3; chute.position.set(0, lerp(4, 0, t / 2.3), 0); chute.rotation.z = Math.sin(t * 2) * .1; [td, dish, dbase, table].forEach(o => o.visible = t >= 2.3);
        const dk = sstep(2.6, 3.6, t); drop.visible = t > 2.5 && t < 3.7; drop.position.set(0, lerp(4, .6, dk), 0); pud.visible = t > 3.6; pud.scale.setScalar(sstep(3.6, 4.4, t) + .001);
        const wake = sstep(4.0, 5.6, t); td.userData.tun(1 - wake); if (wake > .9) td.userData.walk(t, .7); td.rotation.y = Math.sin(t * .5) * .4; babies.forEach((b, i) => { pop(b, 7.8 + i * .2, t); b.userData.walk(t + i, 1.2); }); } });
  }

  // ---------- 2 · tardigrades, "water bears", maybe in your patio moss ----------
  { const g = new THREE.Group(); lights(g); const ms = moss(120, 9, 4); ms.position.y = -.6; g.add(ms); const td = tardigrade(1); td.position.set(0, .7, 0); g.add(td);
    const pot = new THREE.Group(); const pb = new THREE.Mesh(new THREE.CylinderGeometry(1.1, .8, 1.2, 24), T('#c86a3a')); pot.add(pb); const mm = moss(30, 1.9, 1.9); mm.position.y = .6; mm.scale.setScalar(.9); pot.add(mm); outline(pot, .04); pot.position.set(3.6, .2, 1); g.add(pot);
    scenes.push({ group: g, bg: GREEN,
      labels: [{ html: 'Tardígrado', screen: [960, 220], t: 2.6, t1: 4.4, size: 52, cls: 'big' }, { html: '"Oso de agua"', screen: [960, 220], t: 4.5, t1: 6.3, size: 50, cls: 'big' }, { html: '¿En tu patio?', p: V(3.6, 1.9, 1), t: 6.4, size: 34 }],
      cam: (t, u) => [V(lerp(-1.5, 1.5, u), 2.0, lerp(7, 6.2, u)), V(.4, .6, 0), 40],
      update(t) { td.userData.walk(t); td.position.x = -1 + t * .12; pop(pot, 6.2, t); } });
  }

  // ---------- 3 · anatomy and habitats ----------
  { const g = new THREE.Group(); lights(g); const td = tardigrade(1.5); td.position.set(-1.2, .4, 0); g.add(td);
    const hab = new THREE.Group(); hab.position.set(0, 0, 0); g.add(hab); const items = [];
    const mk = (x, build) => { const o = new THREE.Group(); build(o); outline(o, .03); o.position.set(x, -1.4, 1.5); hab.add(o); items.push(o); return o; };
    mk(-4.5, o => { const m = moss(20, 1.4, 1.4); m.scale.setScalar(.8); o.add(m); }); mk(-1.5, o => { for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(.3 + rnd() * .2, 7), T('#c8d84a', { side: THREE.DoubleSide })); l.position.set((rnd() - .5) * 1.2, .2 + rnd() * .6, 0); o.add(l); } });
    mk(1.5, o => { const p = new THREE.Mesh(new THREE.CircleGeometry(.8, 32), T('#7fc8ff')); p.rotation.x = -Math.PI / 2; p.position.y = .02; o.add(p); }); mk(4.5, o => { const w = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 1), T('#2a6bd8', { transparent: true, opacity: .7 })); w.position.y = .6; o.add(w); const sb = new THREE.Mesh(new THREE.BoxGeometry(1.6, .2, 1), T('#e8d8a8')); sb.position.y = .1; o.add(sb); });
    scenes.push({ group: g, bg: GREEN,
      labels: [{ html: 'Cuerpo gordito', p: V(-1.2, 2.2, 0), t: 1.8, t1: 7.4, size: 32 }, { html: '8 patas con garras', p: V(-1.2, -1.4, 1), t: 3.3, t1: 7.4, size: 32 }, { html: 'Musgo', p: V(-4.5, -2.3, 1.5), t: 9.7, size: 28 }, { html: 'Líquenes', p: V(-1.5, -2.3, 1.5), t: 10.2, size: 28 }, { html: 'Charcos', p: V(1.5, -2.3, 1.5), t: 10.8, size: 28 }, { html: 'Fondo del mar', p: V(4.5, -2.3, 1.5), t: 11.4, size: 28 }],
      cam: (t, u) => { const k = easeIO(clamp((t - 7.4) / 1.4, 0, 1)); return [V(lerp(-1.2, 0, k), lerp(1.4, 1.0, k), lerp(6, 10, k)), V(lerp(-1.2, 0, k), lerp(.4, -.4, k), 0), 40]; },
      update(t) { td.userData.walk(t, .6); td.rotation.y = lerp(.4, 0, sstep(7, 8, t)); td.position.y = lerp(.4, 1.2, sstep(7.4, 8.8, t)); items.forEach((o, i) => pop(o, 9.6 + i * .55, t)); } });
  }

  // ---------- 4 · superpower: drying into a tun, waiting years, waking up ----------
  { const g = new THREE.Group(); lights(g); const ms = moss(110, 9, 4); ms.position.y = -.6; g.add(ms); const tufts = ms.children.filter(c => c.geometry.type === 'ConeGeometry'); const td = tardigrade(1.1); td.position.set(0, .75, 0); g.add(td);
    const meter = new THREE.Group(); const back = rbox(.5, 2.4, .2, .1, T('#ffffff')); back.position.y = 1.2; meter.add(back); const fill = new THREE.Mesh(new THREE.BoxGeometry(.32, 1, .24), MB(MOSS)); fill.geometry.translate(0, .5, 0); fill.position.y = .1; meter.add(fill); meter.position.set(3.4, .2, 0); g.add(meter);
    const cal = new THREE.Group(); const cp = rbox(1.6, 1.8, .15, .08, T('#ffffff')); cal.add(cp); const ct = document.createElement('canvas'); ct.width = 256; ct.height = 256; const ctt = new THREE.CanvasTexture(ct); const cface = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), MB('#ffffff', { map: ctt })); cface.position.z = .2; cal.add(cface); cal.position.set(-3.4, 1.4, 0); g.add(cal);
    const drop = new THREE.Mesh(new THREE.SphereGeometry(.3, 20, 14), T('#7fd0ff', { transparent: true, opacity: .85 })); drop.scale.y = 1.3; g.add(drop);
    scenes.push({ group: g, bg: (t) => t > 4 && t < 15.6 ? 'radial-gradient(ellipse at 50% 30%, #fff6e0 0%, #e8d6a8 70%, #c8a870 100%)' : GREEN(), step: ['SUPERPODER', 'Cuando todo se seca'],
      labels: [{ html: 'Una bolita seca', p: V(0, 2.2, 0), t: 6.8, t1: 10.0, size: 34 }, { html: 'Casi sin energía', p: V(3.4, 3.0, 0), t: 10.2, t1: 15.0, size: 30 }, { html: '¡Se despierta!', p: V(0, 2.4, 0), t: 15.4, size: 38 }],
      cam: (t, u) => [V(lerp(-.8, .8, u), 2.2, lerp(8, 7.2, u)), V(0, .7, 0), 40],
      update(t) { const dry = sstep(1.5, 5.0, t) * (1 - sstep(15.2, 16.4, t)); tufts.forEach((c, i) => { c.material.color.set(i % 3 ? MOSS : '#4fa04f').lerp(new THREE.Color('#a8885a'), dry); c.scale.y = 1 - dry * .4; }); const tn = sstep(4.1, 7.6, t) * (1 - sstep(15.6, 17.0, t)); td.userData.tun(tn); if (tn < .2) td.userData.walk(t); td.rotation.y = tn * 1.2;
        pop(meter, 10.0, t); fill.scale.y = Math.max(.001, lerp(2.2, .25, sstep(10.2, 11.4, t))); pop(cal, 12.4, t, 1 - sstep(15, 15.4, t)); const yr = 2007 + Math.floor(sstep(12.6, 15, t) * 8); const c = ct.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#ff5a5f'; c.fillRect(0, 0, 256, 60); c.fillStyle = INK; c.font = '700 92px Fredoka'; c.textAlign = 'center'; c.fillText(String(yr), 128, 180); ctt.needsUpdate = true;
        drop.visible = t > 14.6 && t < 15.6; drop.position.set(0, lerp(4, 1, sstep(14.6, 15.5, t)), 0); } });
  }

  // ---------- 5 · extremes: cold, heat, radiation ----------
  { const g = new THREE.Group(); lights(g); const td = tardigrade(.9); td.userData.tun(1); td.position.set(0, .6, 0); g.add(td);
    const ice = new THREE.Group(); for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.OctahedronGeometry(.5 + rnd() * .4), T('#cfeeff', { transparent: true, opacity: .85 })); c.position.set((rnd() - .5) * 2, rnd() * 1.4, (rnd() - .5) * 1); ice.add(c); } outline(ice, .03); ice.position.set(-4, .2, 0); g.add(ice);
    const pot = new THREE.Group(); const pb = new THREE.Mesh(new THREE.CylinderGeometry(1, .9, 1.2, 24), T('#8a8fa8')); pot.add(pb); const bub = smoke(14, '#ffffff', 2, 1.2, .8); bub.position.y = .7; pot.add(bub); const fire = sprite(GT, '#ff7a2a', 2.2, .8); fire.position.y = -.8; pot.add(fire); outline(pb, .04); pot.position.set(4, .6, 0); g.add(pot);
    const rad = new THREE.Group(); const rc = new THREE.Mesh(new THREE.CircleGeometry(.3, 24), T(INK)); rad.add(rc); for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.RingGeometry(.4, 1.1, 24, 1, i * 2.094 - .52, 1.05), T(INK, { side: THREE.DoubleSide })); rad.add(s); } const rb = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40), T(YEL)); rb.position.z = -.02; rad.add(rb); rad.position.set(0, 3.2, -1); g.add(rad);
    scenes.push({ group: g, bg: GREEN, step: ['RESISTE', 'Cosas increíbles'],
      labels: [{ html: 'Frío extremo', p: V(-4, -1.0, 0), t: 2.5, size: 32 }, { html: 'Calor', p: V(4, -1.0, 0), t: 4.9, size: 32 }, { html: 'Radiación', p: V(0, 4.8, -1), t: 7.7, size: 32 }],
      cam: (t, u) => [V(lerp(-.6, .6, u), 2.4, lerp(11, 10, u)), V(0, 1.2, 0), 40],
      update(t) { pop(ice, 2.3, t); pop(pot, 4.7, t); bub.userData.set(t, 1, .8); pop(rad, 7.5, t); rad.rotation.z = t * .5; td.rotation.y = t * .4; td.position.y = .6 + Math.sin(t * 2) * .05; } });
  }

  // ---------- 6 · the twist: older than dinosaurs; why scientists care ----------
  { const g = new THREE.Group(); lights(g); const line = rbox(12, .2, .2, .08, T('#ffffff')); line.position.set(0, -1.2, 0); g.add(outline(line, .03)); const tdOld = tardigrade(.5); tdOld.position.set(-4.6, -.4, 0); g.add(tdOld);
    const dino = new THREE.Group(); { const dm = T('#8acb5a'); const b = new THREE.Mesh(new THREE.SphereGeometry(.9, 20, 16), dm); b.scale.set(1.5, .9, .8); dino.add(b); const neck = new THREE.Mesh(new THREE.CylinderGeometry(.25, .35, 1.8, 12), dm); neck.position.set(1.3, .9, 0); neck.rotation.z = -.7; dino.add(neck); const hd = new THREE.Mesh(new THREE.SphereGeometry(.35, 16, 12), dm); hd.position.set(1.9, 1.6, 0); dino.add(hd); const tail = new THREE.Mesh(new THREE.ConeGeometry(.35, 2.2, 12), dm); tail.position.set(-1.9, .1, 0); tail.rotation.z = 1.9; dino.add(tail); [-.6, .6].forEach(x => [-.35, .35].forEach(z => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.18, .2, .9, 10), dm); l.position.set(x, -.7, z); dino.add(l); })); } outline(dino, .04); dino.position.set(2.6, .1, 0); dino.scale.setScalar(.8); g.add(dino);
    const scope = new THREE.Group(); { const sm = T('#e8eef6'); const base = rbox(1.6, .2, 1.2, .06, sm); scope.add(base); const arm = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, 2, 12), sm); arm.position.set(-.4, 1.0, 0); arm.rotation.z = .3; scope.add(arm); const tube = new THREE.Mesh(new THREE.CylinderGeometry(.2, .26, 1.4, 16), T('#3a4a7a')); tube.position.set(0, 1.6, 0); tube.rotation.z = -.4; scope.add(tube); } outline(scope, .03); scope.position.set(-2.4, -.9, 1.5); g.add(scope);
    const vial = new THREE.Group(); const vb = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .9, 16), T('#bfe9ff', { transparent: true, opacity: .7 })); vial.add(vb); const vc = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .2, 16), T('#ff5a5f')); vc.position.y = .55; vial.add(vc); outline(vial, .03); vial.position.set(1.0, -.6, 1.5); g.add(vial);
    const helmet = new THREE.Group(); const hm = new THREE.Mesh(new THREE.SphereGeometry(.7, 24, 18), T('#ffffff')); helmet.add(hm); const visor = new THREE.Mesh(new THREE.SphereGeometry(.55, 24, 18, 0, Math.PI, 0, Math.PI * .6), T('#ffb02a')); visor.position.z = .2; visor.rotation.x = -.3; helmet.add(visor); outline(helmet, .03); helmet.position.set(3.4, -.4, 1.5); g.add(helmet);
    scenes.push({ group: g, bg: GREEN, step: ['EL GIRO', 'No son nuevos'],
      labels: [{ html: 'Cientos de millones de años', p: V(-2, -2.2, 0), t: 3.6, t1: 10.8, size: 32 }, { html: 'Dinosaurios: mucho después', p: V(2.6, 2.6, 0), t: 6.4, t1: 10.8, size: 30 }, { html: 'Medicinas sin refrigerador', p: V(1.0, .4, 1.5), t: 18.0, size: 28 }, { html: 'Astronautas', p: V(3.4, .8, 1.5), t: 20.1, size: 28 }],
      cam: (t, u) => [V(lerp(-.6, .6, u), 1.6, lerp(12, 11, u)), V(0, .2, 0), 40],
      update(t) { const out = sstep(10.9, 11.4, t); pop(line, 3.4, t, 1 - out); pop(tdOld, 3.8, t, 1 - out); tdOld.userData.walk(t); pop(dino, 6.2, t, .8 * (1 - out)); pop(scope, 11.2, t); pop(vial, 17.8, t); pop(helmet, 19.9, t); helmet.rotation.y = Math.sin(t) * .3; vial.rotation.y = t; } });
  }

  // ---------- 7 · find them at home: moss, water, magnifier ----------
  { const g = new THREE.Group(); lights(g); const jar = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2, 32, 1, true), T('#dff6ff', { transparent: true, opacity: .35, side: THREE.DoubleSide })); jar.position.set(-2, .6, 0); g.add(jar); const mm = moss(26, 2, 2); mm.position.set(-2, -.2, 0); mm.scale.setScalar(.85); g.add(mm);
    const mag = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, .12, 12, 48), T('#2a2a3a')); mag.add(ring); const lens = new THREE.Mesh(new THREE.CircleGeometry(1.15, 48), MB('#eaffea', { transparent: true, opacity: .9 })); mag.add(lens); const hdl = rbox(.3, 1.6, .2, .1, T('#c86a3a')); hdl.position.set(.9, -1.5, 0); hdl.rotation.z = .6; mag.add(hdl); mag.position.set(1.8, .8, 1); g.add(mag); const td = tardigrade(.35); td.position.set(1.8, .7, 1.2); g.add(td);
    scenes.push({ group: g, bg: GREEN, step: ['Y LO MEJOR', 'Búscalos en casa'],
      cam: (t, u) => [V(lerp(-.4, .4, u), 1.4, lerp(7.5, 7, u)), V(0, .5, 0), 40],
      update(t) { pop(mag, 3.2, t); td.visible = t > 3.8; td.userData.walk(t); td.position.x = 1.6 + Math.sin(t * .6) * .3; } });
  }

  // ---------- 8 · question ----------
  { const g = new THREE.Group(); lights(g); const ms = moss(100, 9, 4); ms.position.y = -.8; g.add(ms); const q = text3d('?', 2.0, .4, T(YEL)); q.position.set(-.6, .8, 0); g.add(outline(q, .05)); const hidden = [0, 1, 2].map(i => { const t = tardigrade(.25); t.position.set(-3 + i * 3, -.2, 1.2); g.add(t); return t; });
    scenes.push({ group: g, bg: GREEN, cam: (t, u) => [V(lerp(-.5, .5, u), 1.6, lerp(8, 7.4, u)), V(0, .3, 0), 40],
      update(t) { const k = popS(1.5, t); q.visible = k > .001; q.scale.setScalar(Math.max(.001, k)); q.rotation.y = Math.sin(t) * .4; hidden.forEach((h, i) => { pop(h, 4.5 + i * .3, t); h.userData.walk(t + i); }); } });
  }

  // ---------- 9 · closing ----------
  { const g = new THREE.Group(); lights(g); const leaf = new THREE.Mesh(new THREE.CircleGeometry(3.5, 40), T('#6cc46a', { side: THREE.DoubleSide })); leaf.scale.set(1.6, .7, 1); leaf.rotation.x = -Math.PI / 2; g.add(outline(leaf, .05)); const td = tardigrade(.4); td.position.set(-1, .3, 0); g.add(td);
    scenes.push({ group: g, bg: GREEN, cam: (t, u) => [V(0, lerp(4.5, 3.6, u), lerp(7, 6, u)), V(0, 1.4, -.5), 40],
      update(t, u) { td.userData.walk(t); td.position.x = lerp(-2, 1.5, u); } });
  }

  return {
    theme: 'b7', fonts: ['700 60px "Fredoka"', '600 40px "Fredoka"'],
    css: `${fontFace('Fredoka', 'fredoka/files/fredoka-latin-700-normal.woff2', 700)}${fontFace('Fredoka', 'fredoka/files/fredoka-latin-600-normal.woff2', 600)}
      body.b7{--tfont:'Fredoka';--chip:${MOSS};--chipt:${INK};--stepbg:${YEL};--stept:${INK};--tcol:${INK};--bar:${MOSS};--lblbg:#ffffff;--accent:${MOSS}}
      body.b7 #titlecard .t{font-family:Fredoka;font-weight:700;font-size:112px;color:#fff;-webkit-text-stroke:6px ${INK};paint-order:stroke fill;text-shadow:6px 8px 0 ${INK}}
      body.b7 #titlecard .chip{background:${MOSS};color:${INK};border:3px solid ${INK};font-family:Fredoka}
      body.b7 #titlecard .bar{background:${YEL};height:12px;border:3px solid ${INK};width:calc(380px * var(--k))}
      body.b7 .lbl.box{font-family:Fredoka;font-weight:600;background:#fff;color:${INK};border:4px solid ${INK};border-radius:20px;box-shadow:5px 6px 0 ${INK}}
      body.b7 .lbl.big{font-family:Fredoka;font-weight:700;background:${YEL};color:${INK};border:5px solid ${INK};border-radius:24px;box-shadow:6px 8px 0 ${INK};padding:8px 34px 12px}
      body.b7 #stepn{font-family:Fredoka;border:3px solid ${INK}} body.b7 #stept{font-family:Fredoka;font-weight:700;color:${INK};text-shadow:0 2px 0 #fff}
      body.b7 #subs span{font-family:Fredoka;font-weight:600}
      body.b7 #tagline span{font-family:Fredoka;font-weight:700;font-size:72px;color:#fff;-webkit-text-stroke:5px ${INK};paint-order:stroke fill;text-shadow:5px 6px 0 ${INK}}`,
    title: { chip: 'CIENCIAS NATURALES', text: 'El animal más<br>resistente del mundo', layout: 'left', hold: 5.4 },
    tagline: 'A veces, los más fuertes<br>son los que casi no se ven.', scenes };
}
