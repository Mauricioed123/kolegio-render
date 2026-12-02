// Escenas propias del video L07 "¿Se puede predecir un terremoto?".
// Gráfico protagonista: la traza del sismógrafo. Aparece en la apertura, en la pregunta, en la
// explicación de las ondas, en la carrera contra la luz y en el cierre; siempre crece.
// Reglas de composición: nada de texto bajo 34 px; el tercio inferior queda libre para los subtítulos.
import * as THREE from 'three';
import { vista, camFija } from './material_lib.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

let W = 1920, H = 1080, ACC = '#ff6b2c';
const FONDO = '#080d17', CREMA = '#f5efe2', GRIS = '#93a5bd', AZUL = '#5cc8ff', ROJO = '#ff5f63', VERDE = '#7fe3a4';
const ZONA = 900; // debajo de esta línea van los subtítulos: no dibujar nada importante
let CV = null, LISTO = null;

function prep(A) {
  if (!LISTO) {
    W = A.W; H = A.H;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    CV = { c, g, tex, mat: new THREE.MeshBasicMaterial({ map: tex, depthTest: false, depthWrite: false, toneMapped: false }) };
    LISTO = Promise.all(['400 250px Anton', '100px Anton', '400 38px "Fira Sans"', '600 38px "Fira Sans"', '800 38px "Fira Sans"', '400 26px "Fira Sans"'].map(f => document.fonts.load(f))).catch(() => { });
  }
  return LISTO;
}

function escena(A, o) {
  const { Vw, Vh } = vista(A);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(Vw, Vh), CV.mat);
  const grp = new THREE.Group(); grp.add(m);
  return {
    group: grp, cam: camFija(A), ver: { txt: o.ver || '', obj: () => [m] },
    update(lt, u, dur) {
      const g = CV.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none';
      g.clearRect(0, 0, W, H); o.dibujar(g, lt, dur); g.restore(); CV.tex.needsUpdate = true;
    },
    etiquetaEn() { return ['', 0]; },
  };
}

// ---------------------------------------------------------------- dibujo
function fondo(g, col = FONDO) { g.fillStyle = col; g.fillRect(0, 0, W, H); }
function rejilla(g, a = .05, paso = 64) {
  g.save(); g.strokeStyle = `rgba(150,180,220,${a})`; g.lineWidth = 1;
  for (let x = (W / 2) % paso; x < W; x += paso) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y < H; y += paso) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.restore();
}
function vineta(g, a = .5) { const gr = g.createRadialGradient(W / 2, H / 2, H * .32, W / 2, H / 2, H * 1.02); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function txt(g, s, x, y, o = {}) {
  g.save(); g.font = o.font || '600 38px "Fira Sans"'; g.fillStyle = o.col || CREMA;
  g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic';
  g.globalAlpha *= (o.alpha ?? 1); if (o.sombra) { g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 16; }
  g.fillText(s, x, y); g.restore();
}
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function trazo(g, pts, k, o = {}) {
  if (k <= 0 || pts.length < 2) return;
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const lim = L[L.length - 1] * clamp(k, 0, 1);
  g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = o.col || ACC; g.lineWidth = o.w || 6; g.globalAlpha *= (o.a ?? 1);
  if (o.dash) g.setLineDash(o.dash);
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    if (L[i] <= lim) g.lineTo(pts[i][0], pts[i][1]);
    else { const q = (lim - L[i - 1]) / (L[i] - L[i - 1] || 1); g.lineTo(lerp(pts[i - 1][0], pts[i][0], q), lerp(pts[i - 1][1], pts[i][1], q)); break; }
  }
  g.stroke(); g.restore();
}
function flecha(g, x0, y0, x1, y1, k, o = {}) {
  const col = o.col || ACC, w = o.w || 6;
  trazo(g, [[x0, y0], [x1, y1]], k, { col, w });
  if (k > .92) {
    const an = Math.atan2(y1 - y0, x1 - x0), L = o.punta || 24;
    g.save(); g.fillStyle = col; g.beginPath();
    g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(an - .4) * L, y1 - Math.sin(an - .4) * L);
    g.lineTo(x1 - Math.cos(an + .4) * L, y1 - Math.sin(an + .4) * L); g.closePath(); g.fill(); g.restore();
  }
}
let lt0 = 0;
function sismo(g, o) {
  const { x0, x1, y, n = 420, amp, k, col = ACC, w = 5, frec = .7, sem = 7, a = 1 } = o;
  if (k <= 0) return;
  let v = sem * 9301 + 49297;
  const rnd = () => { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; };
  const pts = [], A = amp ?? 60;
  for (let i = 0; i <= n; i++) {
    const q = i / n, env = Math.sin(clamp(q, 0, 1) * Math.PI * .92) ** .65;
    pts.push([lerp(x0, x1, q), y + (Math.sin(q * 40 * frec + lt0 * 2.2) * A * .55 + Math.sin(q * 113 * frec - lt0 * 3.1) * A * .3 + (rnd() - .5) * A * .4) * env]);
  }
  trazo(g, pts, k, { col, w, a });
}

// figura de palitos
function figura(g, x, y, s, pose, col = CREMA, a = 1) {
  g.save(); g.strokeStyle = col; g.lineWidth = 8 * s; g.lineCap = 'round'; g.globalAlpha = a;
  g.beginPath(); g.arc(x, y - 56 * s, 15 * s, 0, 7); g.stroke();
  if (pose === 'agachado') {
    g.beginPath(); g.moveTo(x, y - 40 * s); g.lineTo(x - 8 * s, y - 6 * s); g.stroke();
    g.beginPath(); g.moveTo(x - 8 * s, y - 6 * s); g.lineTo(x - 30 * s, y - 4 * s); g.stroke();
    g.beginPath(); g.moveTo(x - 30 * s, y - 4 * s); g.lineTo(x - 40 * s, y - 26 * s); g.stroke();
    g.beginPath(); g.moveTo(x, y - 34 * s); g.lineTo(x + 20 * s, y - 10 * s); g.stroke();
  } else if (pose === 'cubierto') {
    g.beginPath(); g.moveTo(x, y - 40 * s); g.lineTo(x, y + 4 * s); g.stroke();
    g.beginPath(); g.moveTo(x, y - 24 * s); g.lineTo(x - 24 * s, y - 54 * s); g.stroke();
    g.beginPath(); g.moveTo(x, y - 24 * s); g.lineTo(x + 24 * s, y - 54 * s); g.stroke();
    g.beginPath(); g.moveTo(x, y + 4 * s); g.lineTo(x - 18 * s, y + 36 * s); g.stroke();
    g.beginPath(); g.moveTo(x, y + 4 * s); g.lineTo(x + 18 * s, y + 36 * s); g.stroke();
  } else {
    g.beginPath(); g.moveTo(x, y - 40 * s); g.lineTo(x, y + 4 * s); g.stroke();
    g.beginPath(); g.moveTo(x, y - 24 * s); g.lineTo(x + 30 * s, y - 14 * s); g.stroke();
    g.beginPath(); g.moveTo(x, y + 4 * s); g.lineTo(x - 16 * s, y + 36 * s); g.stroke();
    g.beginPath(); g.moveTo(x, y + 4 * s); g.lineTo(x + 16 * s, y + 36 * s); g.stroke();
  }
  g.restore();
}

// ---------------------------------------------------------------- escenas
export async function t00(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'el reloj marca las 03:34 del 27 de febrero de 2010 y la traza empieza a temblar',
    dibujar(g, lt, dur) {
      lt0 = lt; fondo(g); rejilla(g, .035);
      txt(g, '27 · 02 · 2010', W / 2, 360, { font: '600 44px "Fira Sans"', col: GRIS, align: 'center', alpha: ss(.1, .7, lt) });
      txt(g, '03:34', W / 2, 620, { font: '400 260px Anton', col: CREMA, align: 'center', alpha: ss(2.3, 2.9, lt), sombra: 1 });
      txt(g, 'MADRUGADA', W / 2, 700, { font: '600 30px "Fira Sans"', col: ACC, align: 'center', alpha: ss(2.5, 3.1, lt) });
      sismo(g, { x0: 300, x1: 1620, y: 800, amp: 56, k: ss(3, dur, lt), col: ACC, w: 5, frec: .9 });
      vineta(g, .45);
    }
  });
}

export async function t01(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'la placa de Nazca se hunde bajo la placa sudamericana frente a Cobquecura',
    dibujar(g, lt, dur) {
      lt0 = lt; fondo(g); rejilla(g, .03);
      g.save();
      g.fillStyle = '#1d2842'; g.beginPath();
      g.moveTo(0, 260); g.lineTo(W, 260); g.lineTo(W, 600); g.lineTo(300, 820); g.lineTo(0, 820); g.closePath(); g.fill();
      g.fillStyle = '#152139'; g.beginPath();
      g.moveTo(0, 820); g.lineTo(300, 820); g.lineTo(W, 600); g.lineTo(W, 1000); g.lineTo(0, 1000); g.closePath(); g.fill();
      g.restore();
      const k = ss(.2, 1.3, lt);
      trazo(g, [[0, 600], [400, 700], [900, 665], [1400, 630], [W, 615]], k, { col: 'rgba(255,190,120,.8)', w: 5, dash: [16, 12] });
      txt(g, 'Placa Sudamericana', 140, 400, { font: '600 38px "Fira Sans"', col: CREMA, alpha: ss(.7, 1.5, lt) });
      txt(g, 'Placa de Nazca', 200, 900, { font: '600 38px "Fira Sans"', col: CREMA, alpha: ss(1, 1.8, lt) });
      flecha(g, 1060, 380, 1250, 600, ss(1.2, 2.1, lt), { col: ACC, w: 8 });
      const pulso = .5 + .5 * Math.sin(lt * 7);
      g.save(); g.fillStyle = ACC; g.globalAlpha = .55 + .45 * pulso;
      g.beginPath(); g.arc(700, 700, 20 + 12 * pulso, 0, 7); g.fill(); g.restore();
      txt(g, 'Cobquecura', 730, 640, { font: '600 38px "Fira Sans"', col: ACC, alpha: ss(1.6, 2.4, lt) });
      txt(g, 'aquí se rompe', 730, 690, { font: '400 30px "Fira Sans"', col: GRIS, alpha: ss(1.9, 2.7, lt) });
      vineta(g, .45);
    }
  });
}

export async function t02(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'un pueblo a oscuras: las ventanas se apagan una por una',
    dibujar(g, lt, dur) {
      lt0 = lt; fondo(g, '#05080f');
      const base = ZONA;
      let v = 331; const rnd = () => { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; };
      for (let i = 0; i < 22; i++) {
        const w = 70 + rnd() * 90, h = 160 + rnd() * 330, x = i * (W / 22) + 12, y = base - h;
        g.fillStyle = '#0c1526'; g.fillRect(x, y, w, h);
        for (let j = 0; j < 6; j++) for (let c = 0; c < 3; c++) {
          const wx = x + 14 + c * (w - 28) / 3, wy = y + 20 + j * 40;
          const apagada = lt > (.15 + rnd() * 1.1);
          g.fillStyle = apagada ? 'rgba(52,70,100,.22)' : 'rgba(255,208,130,.9)';
          g.fillRect(wx, wy, (w - 28) / 3 - 10, 20);
        }
      }
      g.fillStyle = '#040710'; g.fillRect(0, base, W, H - base);
      txt(g, 'dos minutos después', 100, 150, { font: '600 36px "Fira Sans"', col: GRIS, alpha: ss(.2, .9, lt) });
      txt(g, 'medio Chile, en la calle', 100, 214, { font: '800 52px "Fira Sans"', col: CREMA, alpha: ss(.6, 1.4, lt) });
      vineta(g, .6);
    }
  });
}

export async function t03(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'la pregunta principal del video en pantalla',
    dibujar(g, lt) {
      lt0 = lt; fondo(g); rejilla(g, .03);
      txt(g, 'HOY LA PREGUNTA ES OTRA', W / 2, 330, { font: '600 38px "Fira Sans"', col: ACC, align: 'center', alpha: ss(.1, .7, lt) });
      txt(g, '¿Se puede predecir', W / 2, 500, { font: '400 150px Anton', col: CREMA, align: 'center', alpha: ss(.3, 1, lt) });
      txt(g, 'un terremoto?', W / 2, 640, { font: '400 150px Anton', col: CREMA, align: 'center', alpha: ss(.6, 1.3, lt) });
      trazo(g, [[W / 2 - 380, 730], [W / 2 + 380, 730]], ss(1.1, 1.8, lt), { col: ACC, w: 7 });
      vineta(g, .35);
    }
  });
}

export async function t04(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'hora, lugar y magnitud: lo que habría que saber días antes',
    dibujar(g, lt) {
      lt0 = lt; fondo(g); rejilla(g, .03);
      const items = [['HORA', '03:34'], ['LUGAR', '36,2° S'], ['MAGNITUD', '8,8']];
      items.forEach((it, i) => {
        const a = ss(.15 + i * .35, .9 + i * .35, lt);
        const x = 180 + i * 530, y = 330;
        g.save(); g.globalAlpha = a; g.strokeStyle = 'rgba(150,180,220,.4)'; g.lineWidth = 2;
        rrect(g, x, y, 460, 260, 8); g.stroke(); g.restore();
        txt(g, it[0], x + 38, y + 66, { font: '600 30px "Fira Sans"', col: ACC, alpha: a });
        txt(g, it[1], x + 38, y + 196, { font: '400 96px Anton', col: CREMA, alpha: a });
      });
      txt(g, 'días antes de que la tierra se mueva', W / 2, 760, { font: '600 42px "Fira Sans"', col: GRIS, align: 'center', alpha: ss(1.5, 2.4, lt) });
      vineta(g, .4);
    }
  });
}

export async function t05(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'un corte de la tierra hasta veinte kilómetros: la grieta está fuera de alcance',
    dibujar(g, lt, dur) {
      lt0 = lt; fondo(g);
      const top = 220, bot = ZONA - 20;
      g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(0, top, W, bot - top);
      g.strokeStyle = 'rgba(190,215,245,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, top); g.lineTo(W, top); g.stroke();
      for (let d = 0; d <= 20; d += 5) {
        const y = top + (bot - top) * d / 20;
        g.strokeStyle = 'rgba(150,180,220,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
        txt(g, d === 0 ? 'superficie' : d + ' km', 40, y - 10, { font: '600 26px "Fira Sans"', col: GRIS });
      }
      trazo(g, [[840, top], [852, top + 170], [824, top + 290], [862, top + 420], [840, top + 540], [866, top + 650]], ss(.3, 1.6, lt), { col: ROJO, w: 8 });
      g.save(); g.strokeStyle = 'rgba(255,95,99,.6)'; g.setLineDash([12, 14]); g.lineWidth = 3;
      rrect(g, 660, top + 430, 480, 220, 12); g.stroke(); g.restore();
      txt(g, 'aquí no hay sensores', 700, top + 520, { font: '600 40px "Fira Sans"', col: ROJO, alpha: ss(1.2, 2, lt) });
      txt(g, 'a 20 km de profundidad', 700, top + 578, { font: '400 34px "Fira Sans"', col: GRIS, alpha: ss(1.5, 2.3, lt) });
      vineta(g, .45);
    }
  });
}

export async function t06(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'una agenda con los días en blanco: la Tierra no avisa con una agenda',
    dibujar(g, lt, dur) {
      lt0 = lt; fondo(g, '#0b1018');
      const x = 520, y = 210, w = 880, h = 620;
      g.save(); g.fillStyle = 'rgba(245,239,226,.05)'; g.strokeStyle = 'rgba(190,215,245,.45)'; g.lineWidth = 3; rrect(g, x, y, w, h, 10); g.fill(); g.stroke(); g.restore();
      txt(g, 'la agenda de la Tierra', x + 44, y + 74, { font: '600 36px "Fira Sans"', col: GRIS });
      for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
        const cx = x + 40 + c * 116, cy = y + 130 + r * 92;
        g.save(); g.strokeStyle = 'rgba(150,180,220,.55)'; g.lineWidth = 2; g.strokeRect(cx, cy, 100, 74); g.restore();
        if (lt > .3 + (r * 7 + c) * .04) txt(g, '?', cx + 50, cy + 56, { font: '400 46px Anton', col: 'rgba(255,255,255,.55)', align: 'center' });
      }
      trazo(g, [[x + 80, y + 430], [x + w - 80, y + 190]], ss(2, 3.2, lt), { col: ROJO, w: 10 });
      txt(g, 'no hay fecha', x + w / 2, y + h + 96, { font: '800 52px "Fira Sans"', col: ROJO, align: 'center', alpha: ss(2.4, 3.4, lt) });
      vineta(g, .45);
    }
  });
}

export async function t07(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'un teléfono con alerta sísmica y la pregunta de por qué avisa antes',
    dibujar(g, lt, dur) {
      lt0 = lt; fondo(g); rejilla(g, .03);
      const cx = W / 2, cy = 520, w = 430, h = 760;
      g.save(); g.fillStyle = '#0e1522'; g.strokeStyle = 'rgba(190,215,245,.55)'; g.lineWidth = 5; rrect(g, cx - w / 2, cy - h / 2, w, h, 48); g.fill(); g.stroke(); g.restore();
      const a = ss(.3, 1, lt);
      g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(255,107,44,.18)'; g.strokeStyle = ACC; g.lineWidth = 4;
      rrect(g, cx - w / 2 + 30, cy - 190, w - 60, 210, 20); g.fill(); g.stroke(); g.restore();
      txt(g, 'ALERTA SÍSMICA', cx, cy - 120, { font: '800 38px "Fira Sans"', col: ACC, align: 'center', alpha: a });
      txt(g, 'fuerte movimiento', cx, cy - 62, { font: '400 32px "Fira Sans"', col: CREMA, align: 'center', alpha: a });
      for (let i = 0; i < 3; i++) {
        const q = ((lt * .5 + i / 3) % 1);
        g.save(); g.strokeStyle = `rgba(255,107,44,${.32 * (1 - q)})`; g.lineWidth = 4;
        g.beginPath(); g.arc(cx, cy + 140, 110 + q * 340, 0, 7); g.stroke(); g.restore();
      }
      txt(g, '¿por qué avisa antes?', W / 2, 830, { font: '600 44px "Fira Sans"', col: GRIS, align: 'center', alpha: ss(1.2, 2, lt) });
      vineta(g, .4);
    }
  });
}

export async function t08(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'no es magia, es física',
    dibujar(g, lt) {
      lt0 = lt; fondo(g);
      txt(g, 'No es magia.', W / 2, 470, { font: '400 170px Anton', col: CREMA, align: 'center', alpha: ss(.05, .6, lt) });
      txt(g, 'Es física.', W / 2, 650, { font: '400 170px Anton', col: ACC, align: 'center', alpha: ss(.6, 1.3, lt) });
      vineta(g, .4);
    }
  });
}

export async function t09(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'la falla se rompe y sale la onda P, rápida y pequeña',
    dibujar(g, lt, dur) {
      lt0 = lt; fondo(g); rejilla(g, .035);
      const y = 760;
      trazo(g, [[0, y], [700, y + 26], [1400, y - 10], [W, y + 18]], 1, { col: 'rgba(255,255,255,.28)', w: 3 });
      g.save(); g.fillStyle = ACC; g.beginPath(); g.arc(700, y + 26, 14, 0, 7); g.fill(); g.restore();
      txt(g, 'la falla se rompe', 560, 860, { font: '600 32px "Fira Sans"', col: GRIS, alpha: ss(.2, .9, lt) });
      const k = ss(.4, dur, lt);
      for (let i = 0; i < 3; i++) {
        const q = clamp(k * 1.3 - i * .15, 0, 1);
        if (q <= 0) continue;
        g.save(); g.strokeStyle = `rgba(92,200,255,${.7 - i * .18})`; g.lineWidth = 6;
        g.beginPath(); g.arc(700, y + 26, 70 + q * 1200, 0, 7); g.stroke(); g.restore();
      }
      sismo(g, { x0: 160, x1: 1760, y: 400, amp: 52, k, col: AZUL, w: 5, frec: .5 });
      txt(g, 'onda P', 1230, 300, { font: '400 110px Anton', col: AZUL, alpha: ss(1, 1.8, lt) });
      txt(g, 'rápida y casi imperceptible', 1230, 356, { font: '400 34px "Fira Sans"', col: GRIS, alpha: ss(1.4, 2.2, lt) });
      vineta(g, .4);
    }
  });
}

export async function t10(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'la onda S llega después, es la que sacude y derriba',
    dibujar(g, lt, dur) {
      lt0 = lt; fondo(g); rejilla(g, .035);
      const y = 770;
      trazo(g, [[0, y], [700, y + 26], [1400, y - 10], [W, y + 18]], 1, { col: 'rgba(255,255,255,.28)', w: 3 });
      const k = ss(.15, dur, lt);
      const pts = [];
      for (let i = 0; i <= 400; i++) {
        const q = i / 400, x = lerp(160, 1760, q);
        const env = Math.sin(clamp(q, 0, 1) * Math.PI * .85) ** .6;
        pts.push([x, 470 + Math.sin(q * 34 - lt * 6) * 120 * env * (.25 + .75 * k)]);
      }
      trazo(g, pts, k, { col: ROJO, w: 7 });
      // edificio que se sacude, al costado derecho
      const ex = 1560, ey = 740, bal = Math.sin(lt * 10) * 18 * k;
      g.save(); g.translate(bal, 0); g.strokeStyle = 'rgba(245,239,226,.9)'; g.lineWidth = 5;
      g.strokeRect(ex - 90, ey - 330, 180, 330);
      for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(ex - 90, ey - 330 + i * 82); g.lineTo(ex + 90, ey - 330 + i * 82); g.stroke(); }
      g.beginPath(); g.moveTo(ex - 90, ey - 330); g.lineTo(ex, ey - 380); g.lineTo(ex + 90, ey - 330); g.stroke();
      g.restore();
      txt(g, 'onda S', 200, 330, { font: '400 110px Anton', col: ROJO, alpha: ss(.7, 1.5, lt) });
      txt(g, 'la bola de demolición', 200, 386, { font: '400 34px "Fira Sans"', col: GRIS, alpha: ss(1.1, 1.9, lt) });
      vineta(g, .4);
    }
  });
}

export async function t11(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'la inteligencia artificial filtra el ruido del camión y deja pasar el sismo',
    dibujar(g, lt, dur) {
      lt0 = lt; fondo(g); rejilla(g, .03);
      const k1 = ss(.15, 1.5, lt), k2 = ss(1.6, 3.2, lt);
      const cam = [], sis = [];
      for (let i = 0; i <= 300; i++) {
        const q = i / 300;
        cam.push([lerp(100, 700, q), 300 + Math.sin(q * 64) * 16]);
        sis.push([lerp(100, 700, q), 540 + (q > .58 ? Math.sin(q * 50) * 62 * ss(.58, .88, q) : 0)]);
      }
      trazo(g, cam, k1, { col: 'rgba(147,165,189,.8)', w: 5 });
      trazo(g, sis, k2, { col: AZUL, w: 5 });
      txt(g, 'camión', 100, 250, { font: '600 34px "Fira Sans"', col: GRIS, alpha: k1 });
      txt(g, 'sismo', 100, 490, { font: '600 34px "Fira Sans"', col: AZUL, alpha: k2 });
      const a = ss(1.1, 1.9, lt);
      g.save(); g.globalAlpha = a; g.strokeStyle = ACC; g.lineWidth = 4; g.fillStyle = 'rgba(255,107,44,.14)';
      rrect(g, 790, 250, 340, 380, 14); g.fill(); g.stroke(); g.restore();
      txt(g, 'IA', 960, 440, { font: '400 130px Anton', col: ACC, align: 'center', alpha: a });
      txt(g, 'milisegundos', 960, 500, { font: '400 28px "Fira Sans"', col: GRIS, align: 'center', alpha: ss(1.8, 2.6, lt) });
      const k3 = ss(2.4, 3.6, lt);
      trazo(g, [[1160, 440], [1560, 440]], k3, { col: VERDE, w: 6 });
      txt(g, 'alerta', 1600, 452, { font: '600 36px "Fira Sans"', col: VERDE, alpha: k3 });
      vineta(g, .4);
    }
  });
}

export async function t12(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'la alerta viaja a la velocidad de la luz y la onda sísmica avanza a cuatro kilómetros por segundo',
    dibujar(g, lt, dur) {
      lt0 = lt; fondo(g); rejilla(g, .03);
      const y0 = 420, y1 = 700, x0 = 200, x1 = 1720;
      g.save(); g.fillStyle = ACC; g.beginPath(); g.arc(x0, y0, 16, 0, 7); g.fill(); g.restore();
      txt(g, 'epicentro', x0 - 10, y0 - 44, { font: '600 32px "Fira Sans"', col: GRIS });
      g.save(); g.strokeStyle = 'rgba(245,239,226,.85)'; g.lineWidth = 5; g.strokeRect(x1 - 80, y1 - 110, 160, 110); g.restore();
      txt(g, 'tu ciudad', x1 - 130, y1 - 140, { font: '600 32px "Fira Sans"', col: GRIS });
      trazo(g, [[x0, y0], [x1, y0]], ss(.1, .6, lt), { col: AZUL, w: 7, dash: [18, 14] });
      txt(g, 'la alerta: 300.000 km/s', 620, y0 - 36, { font: '600 38px "Fira Sans"', col: AZUL, alpha: ss(.4, 1.1, lt) });
      const kW = ss(.6, dur, lt);
      trazo(g, [[x0, y1], [x1, y1]], kW, { col: ROJO, w: 8 });
      if (kW > 0) { g.save(); g.fillStyle = ROJO; g.beginPath(); g.arc(lerp(x0, x1, kW), y1, 14, 0, 7); g.fill(); g.restore(); }
      txt(g, 'la onda destructiva: 4 km/s', 620, y1 + 64, { font: '600 38px "Fira Sans"', col: ROJO, alpha: ss(.9, 1.7, lt) });
      const seg = Math.min(30, Math.floor(ss(1, dur, lt) * 30));
      txt(g, String(seg).padStart(2, '0'), 1500, 300, { font: '400 150px Anton', col: CREMA, align: 'center' });
      txt(g, 'segundos de ventaja', 1500, 340, { font: '400 26px "Fira Sans"', col: GRIS, align: 'center' });
      vineta(g, .45);
    }
  });
}

export async function t13(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'una bola de cristal con un signo de interrogación: no sirve para el próximo mes',
    dibujar(g, lt) {
      lt0 = lt; fondo(g, '#070b14');
      const cx = W / 2, cy = 490, r = 240;
      const gr = g.createRadialGradient(cx - 70, cy - 80, 20, cx, cy, r);
      gr.addColorStop(0, 'rgba(120,180,255,.3)'); gr.addColorStop(1, 'rgba(30,50,90,.2)');
      g.save(); g.fillStyle = gr; g.strokeStyle = 'rgba(190,215,245,.5)'; g.lineWidth = 4;
      g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke(); g.restore();
      txt(g, '?', cx, cy + 76, { font: '400 260px Anton', col: 'rgba(245,239,226,.75)', align: 'center', alpha: ss(.2, 1, lt) });
      trazo(g, [[cx - r - 40, cy + r - 6], [cx + r + 40, cy + r - 6]], 1, { col: 'rgba(190,215,245,.4)', w: 5 });
      txt(g, 'el próximo mes', cx, cy + r + 96, { font: '600 44px "Fira Sans"', col: GRIS, align: 'center', alpha: ss(.9, 1.7, lt) });
      const k = ss(1.4, 2.4, lt);
      trazo(g, [[cx - 200, cy - 170], [cx + 200, cy + 170]], k, { col: ROJO, w: 12 });
      trazo(g, [[cx + 200, cy - 170], [cx - 200, cy + 170]], k, { col: ROJO, w: 12 });
      vineta(g, .5);
    }
  });
}

export async function t14(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'la traza invisible se convierte en un contador de diez segundos',
    dibujar(g, lt, dur) {
      lt0 = lt; fondo(g); rejilla(g, .03);
      sismo(g, { x0: 240, x1: 1680, y: 740, amp: 48, k: ss(.15, 1.3, lt), col: ACC, w: 5 });
      const a = ss(1.2, 2.2, lt);
      txt(g, '00:10', W / 2, 430, { font: '400 250px Anton', col: CREMA, align: 'center', alpha: a, sombra: 1 });
      txt(g, 'vibraciones invisibles  →  segundos de vida', W / 2, 860, { font: '600 38px "Fira Sans"', col: GRIS, align: 'center', alpha: ss(1.8, 2.6, lt) });
      vineta(g, .4);
    }
  });
}

export async function t15(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'la escena inicial vuelve: el reloj de las 03:34 y la traza que ya conocíamos',
    dibujar(g, lt, dur) {
      lt0 = lt; fondo(g); rejilla(g, .035);
      txt(g, '27 · 02 · 2010', W / 2, 320, { font: '600 42px "Fira Sans"', col: GRIS, align: 'center' });
      txt(g, '03:34', W / 2, 560, { font: '400 220px Anton', col: CREMA, align: 'center' });
      sismo(g, { x0: 300, x1: 1620, y: 780, amp: 60, k: ss(.3, 2, lt), col: ACC, w: 5, frec: .85 });
      txt(g, 'la tecnología corrió más rápido', W / 2, 880, { font: '600 40px "Fira Sans"', col: ACC, align: 'center', alpha: ss(2, 3, lt) });
      vineta(g, .45);
    }
  });
}

export async function t16(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'las tres acciones: agacharse, cubrirse y agarrarse',
    dibujar(g, lt) {
      lt0 = lt; fondo(g); rejilla(g, .03);
      // mesa a la izquierda, con la persona debajo
      g.save(); g.strokeStyle = 'rgba(245,239,226,.85)'; g.lineWidth = 8;
      g.beginPath(); g.moveTo(280, 560); g.lineTo(680, 560); g.stroke();
      g.beginPath(); g.moveTo(310, 560); g.lineTo(310, 760); g.stroke();
      g.beginPath(); g.moveTo(650, 560); g.lineTo(650, 760); g.stroke();
      g.restore();
      const a0 = ss(.1, .8, lt);
      g.save(); g.globalAlpha = a0; g.strokeStyle = CREMA; g.lineWidth = 8; g.lineCap = 'round';
      // persona agachada bajo la mesa
      g.beginPath(); g.arc(470, 640, 15, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(470, 656); g.lineTo(452, 700); g.stroke();
      g.beginPath(); g.moveTo(470, 656); g.lineTo(492, 692); g.stroke();
      g.beginPath(); g.moveTo(452, 700); g.lineTo(430, 706); g.stroke();
      g.restore();
      txt(g, 'AGÁCHATE', 480, 830, { font: '600 40px "Fira Sans"', col: ACC, align: 'center', alpha: a0 });

      // cubrirse
      const a1 = ss(.7, 1.4, lt);
      figura(g, 1000, 700, 1.5, 'cubierto', CREMA, a1);
      txt(g, 'CÚBRETE', 1000, 830, { font: '600 40px "Fira Sans"', col: ACC, align: 'center', alpha: a1 });

      // agarrarse al pilar
      const a2 = ss(1.3, 2, lt);
      g.save(); g.globalAlpha = a2; g.strokeStyle = 'rgba(245,239,226,.85)'; g.lineWidth = 8;
      g.beginPath(); g.moveTo(1560, 420); g.lineTo(1560, 760); g.stroke(); g.restore();
      figura(g, 1490, 700, 1.5, 'agarrado', CREMA, a2);
      g.save(); g.globalAlpha = a2; g.strokeStyle = CREMA; g.lineWidth = 8;
      g.beginPath(); g.moveTo(1528, 680); g.lineTo(1560, 668); g.stroke(); g.restore();
      txt(g, 'AGÁRRATE', 1520, 830, { font: '600 40px "Fira Sans"', col: ACC, align: 'center', alpha: a2 });
      vineta(g, .4);
    }
  });
}

export async function t17(A, toma, ctx) {
  await prep(A); ACC = ctx.acento || ACC;
  return escena(A, {
    ver: 'el cierre: revisar las alertas, el punto de encuentro y el contador de diez segundos',
    dibujar(g, lt, dur) {
      lt0 = lt; fondo(g); rejilla(g, .03);
      const items = ['alertas del teléfono activadas', 'punto de encuentro con tu familia'];
      items.forEach((s, i) => {
        const a = ss(.15 + i * .5, .9 + i * .5, lt);
        txt(g, '✓', 240, 340 + i * 96, { font: '800 44px "Fira Sans"', col: VERDE, alpha: a });
        txt(g, s, 310, 340 + i * 96, { font: '600 44px "Fira Sans"', col: CREMA, alpha: a });
      });
      const a2 = ss(1.3, 2.2, lt);
      txt(g, '10', 1420, 520, { font: '400 260px Anton', col: ACC, align: 'center', alpha: a2, sombra: 1 });
      txt(g, 'segundos', 1420, 566, { font: '600 32px "Fira Sans"', col: GRIS, align: 'center', alpha: a2 });
      txt(g, 'Úsalos bien.', W / 2, 850, { font: '400 120px Anton', col: CREMA, align: 'center', alpha: ss(2, 2.9, lt) });
      vineta(g, .45);
    }
  });
}
