// Control de calidad visual ANTES del render (paso fijo del flujo).
// Uso: node qc.mjs <código>      (servidor local en 8780 levantado)
// Por cada escena: prueba de parpadeo en 10 momentos (sin capturas) y 3 fotos (25 %, 50 %, 75 %).
// Parpadeo (z-fighting): se dibuja el mismo cuadro dos veces con el orden de los objetos opacos
// invertido. Si dos superficies quedan a la misma profundidad, el ganador depende del orden y los
// píxeles cambian; si no, las dos imágenes son idénticas. Detecta el error en cualquier tema.
// Guarda las imágenes en qc_<código>/ y los datos en qc_<código>/qc.json; luego correr
// python3 qc.py <código> para los avisos y las hojas de contactos.
import pw from 'playwright'; const { chromium } = pw;
import fs from 'fs';
const code = process.argv[2]; const OUT = `qc_${code}`; fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const VERT = process.env.FMT === 'v'; // formato vertical: FMT=v node cap.mjs ...
const page = await browser.newPage({ viewport: VERT ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 } });
page.on('pageerror', e => { console.log('ERR:', e.message); process.exit(1); });
// registrar el texto que se dibuja en cada canvas (carteles hechos como textura)
await page.addInitScript(() => {
  const P = CanvasRenderingContext2D.prototype, ft = P.fillText, cr = P.clearRect;
  P.fillText = function (s, ...a) { const c = this.canvas; (c.__txt = c.__txt || []).push(String(s)); return ft.call(this, s, ...a); };
  P.clearRect = function (x, y, w, h) { const c = this.canvas; if (w * h >= c.width * c.height * .9) c.__txt = []; return cr.call(this, x, y, w, h); };
});
await page.goto(`http://localhost:8780/video.html?v=${code}${VERT ? '&f=v' : ''}${process.env.LOGO ? '&logo=' + process.env.LOGO : ''}`);
await page.waitForFunction('window.ready===true', null, { timeout: 180000 });
const segs = await page.evaluate('window.SEGS');
const ver = await page.evaluate('window.QC ? window.QC.ver : []');
const info = { code, W: VERT ? 1080 : 1920, H: VERT ? 1920 : 1080, scenes: [] };
for (let i = 0; i < segs.length; i++) {
  const { t0, t1 } = segs[i]; const sc = { i, t0, t1, ver: ver[i] || '', samples: [], zfight: [] };
  for (let k = 0; k < 10; k++) {
    const t = +(t0 + .15 + (t1 - t0 - .3) * k / 9).toFixed(3);
    const z = await page.evaluate(async t => { await window.renderAt(t); const { THREE, scene, cam, renderer } = window.QC;
      const rt = window.__qcRT || (window.__qcRT = new THREE.WebGLRenderTarget(960, 540, { samples: 0 })); const px = [new Uint8Array(960 * 540 * 4), new Uint8Array(960 * 540 * 4)];
      const saved = new Map(); scene.traverse(o => { if (o.isMesh) saved.set(o, o.renderOrder); });
      [1, -1].forEach((sg, j) => { let n = 0; scene.traverse(o => { if (o.isMesh && ![].concat(o.material).some(m => m.transparent)) o.renderOrder = sg * (++n); });
        renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, 960, 540, px[j]); renderer.setRenderTarget(null); });
      saved.forEach((v, o) => o.renderOrder = v);
      const W = 960, H = 540, D = new Uint8Array(W * H); for (let q = 0; q < W * H; q++) { const o = q * 4; D[q] = Math.abs(px[0][o] - px[1][o]) + Math.abs(px[0][o + 1] - px[1][o + 1]) + Math.abs(px[0][o + 2] - px[1][o + 2]) > 40 ? 1 : 0; }
      // contar solo zonas (píxel cambiado con 3 o más vecinos cambiados); las líneas donde dos objetos se cruzan no cuentan
      let d = 0; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const q = y * W + x; if (!D[q]) continue; const n = D[q - W - 1] + D[q - W] + D[q - W + 1] + D[q - 1] + D[q + 1] + D[q + W - 1] + D[q + W] + D[q + W + 1]; if (n >= 3) d++; }
      return d; }, t);
    if (z >= 20) sc.zfight.push([t, z]);
  }
  for (const f of [.25, .5, .75]) {
    const t = +(t0 + (t1 - t0) * f).toFixed(3); const smp = { t, frames: [] };
    for (let k = 0; k < 1; k++) {
      const tt = t; await page.evaluate(async x => { window.__qcT = x; await window.renderAt(x); }, tt);
      const fn = `${OUT}/s${String(i).padStart(2, '0')}_${t.toFixed(2)}_${k}.jpg`; await page.screenshot({ path: fn, type: 'jpeg', quality: 85 }); smp.frames.push(fn);
      if (k === 0) Object.assign(smp, await page.evaluate(() => {
        const R = el => { const r = el.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
        const vis = el => el && el.offsetParent !== null && getComputedStyle(el).display !== 'none' && +getComputedStyle(el).opacity > .5;
        const boxes = [];
        document.querySelectorAll('#labels .lbl').forEach(el => { if (vis(el)) boxes.push({ kind: 'letrero', text: el.innerText.trim(), r: R(el) }); });
        const sub = document.querySelector('#sub span'); if (sub && sub.style.display !== 'none' && sub.textContent) boxes.push({ kind: 'subtítulo', text: sub.textContent, r: R(sub) });
        const st = document.getElementById('step'); if (vis(st)) boxes.push({ kind: 'título de paso', text: st.innerText.replace(/\s+/g, ' '), r: R(st) });
        const wm = document.getElementById('wm'); if (vis(wm)) boxes.push({ kind: 'logo', text: 'logo', r: R(wm) });
        // textos de carteles 3D visibles en cámara
        const tex = []; const Q = window.QC;
        if (Q) { const { scene, cam } = Q; const v = new Q.THREE.Vector3();
          scene.traverseVisible(o => { const m = o.material, img = m && m.map && m.map.image; if (!img || !img.__txt || !img.__txt.length) return;
            if (m.opacity !== undefined && m.transparent && m.opacity < .5) return;
            o.getWorldPosition(v); v.project(cam); if (Math.abs(v.x) <= 1.05 && Math.abs(v.y) <= 1.05 && v.z < 1) tex.push(...img.__txt); }); }
        // carteles 3D con texto: su rectángulo en pantalla, para ver si chocan con letreros o subtítulos
        if (Q) { const { THREE, scene, cam } = Q; const bb = new THREE.Box3(), v = new THREE.Vector3();
          scene.traverseVisible(o => { const m = o.material, img = m && m.map && m.map.image; if (!img || !img.__txt || !img.__txt.length || (m.transparent && m.opacity < .5)) return;
            bb.setFromObject(o); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, front = false;
            for (let c = 0; c < 8; c++) { v.set(c & 1 ? bb.max.x : bb.min.x, c & 2 ? bb.max.y : bb.min.y, c & 4 ? bb.max.z : bb.min.z).project(cam); if (v.z < 1) front = true; const X = (v.x + 1) / 2 * innerWidth, Y = (1 - v.y) / 2 * innerHeight; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
            if (front && x1 > 0 && x0 < innerWidth && y1 > 0 && y0 < innerHeight && (x1 - x0) * (y1 - y0) < innerWidth * innerHeight * .5) boxes.push({ kind: 'cartel 3D', text: img.__txt.join(' '), r: [x0, y0, x1, y1] }); }); }
        // protagonista declarado (ver: { txt, obj }): cuánto del cuadro ocupa y cuánto destaca de lo que tiene detrás
        let prot = null; const si = window.SEGS.findIndex(s => window.__qcT >= s.t0 && window.__qcT < s.t1); const of = Q && Q.verObj[si];
        let objs = []; try { objs = of ? [].concat(of()).filter(Boolean) : []; } catch (e) { prot = { error: String(e.message) }; }
        if (objs.length) { const { THREE, scene, cam, renderer } = Q;
          const rt = window.__qcRT2 || (window.__qcRT2 = new THREE.WebGLRenderTarget(480, 270)); const px = [new Uint8Array(480 * 270 * 4), new Uint8Array(480 * 270 * 4)];
          [true, false].forEach((on, j) => { const was = objs.map(o => o.visible); if (!on) objs.forEach(o => o.visible = false); renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, 480, 270, px[j]); renderer.setRenderTarget(null); objs.forEach((o, k) => o.visible = was[k]); });
          let n = 0, sum = 0; for (let q = 0; q < px[0].length; q += 4) { const d = Math.abs(px[0][q] - px[1][q]) + Math.abs(px[0][q + 1] - px[1][q + 1]) + Math.abs(px[0][q + 2] - px[1][q + 2]); if (d > 30) { n++; sum += d; } }
          prot = { area: n / (480 * 270) * 100, contrast: n ? sum / n / 3 : 0 }; }
        return { boxes, tex, subtitle: sub ? sub.textContent : '', prot };
      }));
    }
    sc.samples.push(smp);
  }
  info.scenes.push(sc); process.stdout.write(`escena ${i} lista\n`);
}
fs.writeFileSync(`${OUT}/qc.json`, JSON.stringify(info, null, 1));
await browser.close();
