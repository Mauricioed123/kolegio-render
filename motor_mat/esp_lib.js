// Copia del motor del kit v5 con un cambio: renderAt es asíncrono y llama a video.prepare(t) (para clips de video).
// Flexible engine for the Kolegio special videos (1920x1080 horizontal, or 1080x1920 vertical with ?f=v). Each video sets its own world, lights, palette and type.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeIO = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const popS = (t0, t, d = .55) => { const u = clamp((t - t0) / d, 0, 1); if (u <= 0) return 0; return 1 + Math.pow(2, -10 * u) * Math.sin((u * 10 - .75) * 2.1) * -1; };
let seed = 7; export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const C = { b: '#4d64f0', r: '#ee3a3a', l: '#45b4ee', y: '#f9d64a', g: '#22b45a', o: '#f39c33', p: '#8e6be8', ink: '#1d2433' };
export const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .55, metalness: 0 }, o));
export const MB = (color, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color, toneMapped: false }, o));
export function shadows(g, cast = true, recv = true) { g.traverse(o => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = recv; } }); return g; }
export function rbox(w, h, d, r, mat) {
  const s = new THREE.Shape(); const x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: Math.min(.04, d / 4), bevelSize: Math.min(.04, r / 2), bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -d / 2); return new THREE.Mesh(g, mat);
}
export function glowTex(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(.35, inner.replace(/[\d.]+\)$/, '.45)')); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function sprite(tex, color, size, opacity = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.scale.setScalar(size); return s; }

export async function run(build) {
  const Q_ = new URLSearchParams(location.search), VERT = Q_.get('f') === 'v';
  const W = VERT ? 1080 : 1920, H = VERT ? 1920 : 1080, $ = id => document.getElementById(id);
  const code = Q_.get('v');
  if (VERT) { document.body.classList.add('vert'); $('c').width = W; $('c').height = H; }
  const logoSrc = Q_.get('logo'); if (logoSrc) document.querySelectorAll('#wm img, #brand img').forEach(i => i.src = logoSrc);
  const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false); renderer.setPixelRatio(1); renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer); const envTex = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  const persp = new THREE.PerspectiveCamera(38, W / H, .05, 4000);
  const ortho = new THREE.OrthographicCamera(-W / H * 5, W / H * 5, 5, -5, -100, 100);
  const tl = await fetch(`tl_${code}.json`).then(r => r.json());
  const font = await new Promise(r => new FontLoader().load('node_modules/three/examples/fonts/helvetiker_bold.typeface.json', r));
  const text3d = (str, size, depth, mat, o = {}) => { const g = new TextGeometry(str, Object.assign({ font, size, depth, curveSegments: 8, bevelEnabled: depth > 0, bevelThickness: depth * .15, bevelSize: size * .02, bevelSegments: 3 }, o)); g.center(); return shadows(new THREE.Mesh(g, mat)); };
  const A = { THREE, scene, renderer, envTex, persp, ortho, V, lerp, sstep, clamp, ease, easeIO, popS, rnd, C, M, MB, rbox, shadows, text3d, glowTex, sprite, tl, W, H, VERT };
  const video = await build(A);
  document.body.className = (video.theme || '') + (VERT ? ' vert' : '');
  if (video.logo) document.querySelectorAll('#wm img, #brand img').forEach(i => i.src = video.logo);
  if (video.wmLogo) { $('wm').querySelector('img').src = video.wmLogo; $('wm').classList.add('nuevo'); }
  if (video.css) { const st = document.createElement('style'); st.textContent = video.css; document.head.appendChild(st); }
  const S = video.scenes; S.forEach(s => { if (s.group) { scene.add(s.group); s.group.visible = false; } });
  const cam = video.ortho ? ortho : persp;
  // overlays
  const labelsEl = $('labels');
  S.forEach(s => { s.lbls = (s.labels || []).map(l => { const d = document.createElement('div'); d.className = 'lbl' + (l.box === false ? '' : ' box') + (l.cls ? ' ' + l.cls : ''); d.style.fontSize = (l.size || 40) + 'px'; d.innerHTML = l.html; d.style.display = 'none'; labelsEl.appendChild(d); return Object.assign({ el: d }, l); }); });
  const place = (el, l, op, lt) => { let x, y; if (l.screen) { [x, y] = typeof l.screen === 'function' ? l.screen(lt) : l.screen; el.style.display = op > .01 ? 'block' : 'none'; }
    else { const p = (typeof l.p === 'function' ? l.p(lt) : l.p).clone().project(cam); el.style.display = op > .01 && p.z < 1 ? 'block' : 'none'; x = (p.x + 1) / 2 * W; y = (1 - p.y) / 2 * H; }
    const hw = el.offsetWidth / 2 + 20; el.style.left = clamp(x, hw, W - hw - (VERT ? 70 : 0)) + 'px'; el.style.top = (VERT ? clamp(y, 330, 1240) : clamp(y, 150, 905)) + 'px'; el.style.opacity = op; };
  const T = video.title; $('tchip').textContent = T.chip; $('ttitle').innerHTML = T.text; $('titlecard').className = 'tc-' + (T.layout || 'left');
  if (T.size) $('ttitle').style.fontSize = T.size + 'px';
  $('tagline_s').innerHTML = video.tagline || '';
  const stepEl = $('step'), stepN = $('stepn'), stepT = $('stept'), subSpan = $('sub').querySelector('span'), fadeEl = $('fade'), brand = $('brand'), titleCard = $('titlecard'), tagEl = $('tagline'), bg = $('bg');
  const brandImg = brand.querySelector('img'), brandU = brand.querySelector('.u'), brandM = brand.querySelector('.m');
  const dots = []; for (let i = 0; i < 14; i++) { const d = document.createElement('div'); d.className = 'dot'; const s = 24 + rnd() * 40; d.style.width = d.style.height = s + 'px'; d.style.background = [C.b, C.r, C.l, C.y][i % 4]; brand.appendChild(d); d.userData = { a: i / 14 * Math.PI * 2 + rnd() * .3, r: 380 + rnd() * 240, s }; dots.push(d); }
  function brandAt(t, t0, outro) { brand.style.display = 'flex'; const u = t - t0; const s = popS(t0 + .05, t); brandImg.style.transform = `scale(${.4 + .6 * s})`; brandImg.style.opacity = Math.min(1, u * 4);
    dots.forEach(d => { const k = sstep(t0 + .15, t0 + .9, t); const r = d.userData.r * k; d.style.left = (W / 2 + Math.cos(d.userData.a) * r * (VERT ? .7 : 1.4) - d.userData.s / 2) + 'px'; d.style.top = (outro ? H / 2 - 110 : H / 2) + Math.sin(d.userData.a) * r * (VERT ? 1.2 : .8) - d.userData.s / 2 + 'px'; d.style.opacity = (1 - sstep(t0 + .9, t0 + 1.6, t)) * k; });
    brandU.style.display = brandM.style.display = outro ? 'block' : 'none'; if (outro) { brandU.style.opacity = sstep(t0 + .6, t0 + 1, t); brandM.style.opacity = sstep(t0 + 1, t0 + 1.4, t); } }
  const hold = T.hold || 5.4;
  function render(t) {
    for (const el of labelsEl.children) el.style.display = 'none';
    brand.style.display = 'none'; S.forEach(s => s.group && (s.group.visible = false));
    const si = S.findIndex((s, i) => t >= tl.scenes[i].t0 && t < tl.scenes[i].t1); const inVideo = si >= 0;
    bg.style.display = $('c').style.display = $('wm').style.display = inVideo ? 'block' : 'none';
    if (t < tl.scenes[0].t0) brandAt(t, 0, false);
    else if (!inVideo) brandAt(t, tl.outro, true);
    else {
      const sc = S[si], ts = tl.scenes[si], lt = t - ts.t0, dur = ts.t1 - ts.t0, u = clamp(lt / dur, 0, 1);
      sc.group && (sc.group.visible = true);
      video.frame && video.frame(t, si, lt, u, dur);
      sc.update && sc.update(lt, u, dur);
      const css = (sc.bg && sc.bg(lt, u)) || (video.bg && video.bg(t, si, lt)) || ''; if (bg.dataset.css !== css) { bg.style.background = css; bg.dataset.css = css; }
      const [p, tg, f] = sc.cam(lt, u, dur);
      if (video.ortho) { cam.position.copy(p); cam.zoom = f || 1; cam.updateProjectionMatrix(); cam.lookAt(tg); }
      else { cam.position.copy(p); cam.fov = f || 38; cam.updateProjectionMatrix(); cam.lookAt(tg); }
      cam.updateMatrixWorld();
      for (const l of sc.lbls) { const op = sstep(l.t, l.t + .35, lt) * (l.t1 ? 1 - sstep(l.t1, l.t1 + .3, lt) : 1); if (op > 0) place(l.el, l, op, lt); }
      if (sc.step) { stepEl.style.display = 'flex'; stepN.textContent = sc.step[0]; stepT.textContent = sc.step[1]; const k = sstep(.15, .6, lt); stepEl.style.opacity = k; stepEl.style.transform = `translateX(${lerp(-30, 0, k)}px)`; } else stepEl.style.display = 'none';
      renderer.render(scene, cam);
    }
    const t0 = tl.scenes[0].t0; const tc = inVideo && si === 0 ? sstep(t0 + .1, t0 + .7, t) * (1 - sstep(t0 + hold, t0 + hold + .5, t)) : 0;
    titleCard.style.display = tc > 0 ? 'block' : 'none'; titleCard.style.opacity = tc; titleCard.style.setProperty('--k', sstep(t0 + .1, t0 + .8, t));
    const last = S.length - 1, tgv = inVideo && si === last ? sstep(tl.scenes[last].t0 + .5, tl.scenes[last].t0 + 1.2, t) : 0;
    tagEl.style.display = tgv > 0 ? 'block' : 'none'; tagEl.style.opacity = tgv;
    const sb = inVideo && !(si === last && video.tagline) && !(S[si] && S[si].hideSubs) ? tl.subs.find(s => t >= s.s && t <= s.e + .2) : null; subSpan.textContent = sb ? sb.text : ''; subSpan.style.display = sb ? 'inline-block' : 'none';
    let f = 0; for (const s of tl.scenes) f = Math.max(f, 1 - clamp(Math.abs(t - s.t0) / .22, 0, 1)); f = Math.max(f, 1 - clamp(Math.abs(t - tl.outro) / .22, 0, 1), sstep(tl.total - .6, tl.total, t));
    if (video.noCutFade) f = Math.max(1 - clamp(Math.abs(t - tl.scenes[0].t0) / .22, 0, 1), 1 - clamp(Math.abs(t - tl.outro) / .22, 0, 1), sstep(tl.total - .6, tl.total, t), ...video.noCutFade.map(i => 1 - clamp(Math.abs(t - tl.scenes[i].t0) / .22, 0, 1)));
    fadeEl.style.opacity = f;
  }
  // material real: video.prepare(t) carga antes del cuadro lo que haga falta (cuadros de clips); renderAt espera a que termine
  window.renderAt = async t => { if (video.prepare) await video.prepare(t); render(t); return true; }; window.QC = { THREE, scene, cam, renderer, ver: S.map(s => typeof s.ver === 'string' ? s.ver : (s.ver && s.ver.txt) || ''), verObj: S.map(s => s.ver && s.ver.obj) }; window.TOTAL = tl.total; window.VW = W; window.VH = H; window.SEGS = tl.scenes;
  const fonts = ['80px Anton', '800 60px "Fira Sans"', '600 40px "Fira Sans"'].concat(video.fonts || []);
  for (const f of fonts) await document.fonts.load(f);
  await window.renderAt(0); window.ready = true;
}
