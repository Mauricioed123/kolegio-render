// V01 — "El papel del mar" (Valdivia, 1960). Escenas dibujadas con canvas 2D sobre un plano en three.js.
// Sistema visual propio: papel de mareógrafo, tinta, bandas de mar y una regla del Pacífico.
import * as THREE from 'three';

const PAL = {
  papel: '#efe7d6', papel2: '#e6dcc6', tinta: '#121a22', tinta2: '#3d4650',
  mar: '#0d3350', mar2: '#0a2740', prof: '#07182a', hueso: '#f7f2e6',
  amb: '#d99b3c', rojo: '#bd3d2a', gris: '#98a099', agua: '#1d4f6e'
};

export default async function build(A) {
  const { THREE, scene, V } = A;
  const W = 1920, H = 1080;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { alpha: false });
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
  const plano = new THREE.Mesh(
    new THREE.PlaneGeometry(17.7778, 10),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
  );
  scene.add(plano);

  // ---------- grano de papel (una vez)
  const gp = document.createElement('canvas'); gp.width = gp.height = 256;
  const gg = gp.getContext('2d');
  const img = gg.createImageData(256, 256);
  let s = 12345;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 120 + rnd() * 135;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  gg.putImageData(img, 0, 0);

  // ---------- ayudas
  const BG = (c) => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
  const grano = (a = .05) => { g.globalAlpha = a; g.drawImage(gp, 0, 0, W, H); g.globalAlpha = 1; };
  const T = (txt, x, y, size, color, o = {}) => {
    g.fillStyle = color;
    g.font = `${o.peso || 400} ${size}px ${o.fam || 'Anton'}`;
    g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic';
    g.fillText(txt, x, y);
  };
  const L = (x1, y1, x2, y2, w = 2, color = PAL.tinta, alpha = 1) => {
    g.save(); g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore();
  };
  const MAY = (txt, x, y, size, color, o = {}) => T(txt.toUpperCase(), x, y, size, color, o);
  const chip = (txt, x, y, size, bgc, fgc) => {
    g.fillStyle = bgc; g.font = `700 ${size}px "Fira Sans"`;
    const w = g.measureText(txt).width + size * 1.3, h = size * 1.85;
    g.beginPath(); g.roundRect(x, y - h * .72, w, h, size * .35); g.fill();
    g.fillStyle = fgc; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(txt, x + size * .65, y + size * .08); return w;
  };
  const clipPath = () => { g.beginPath(); g.rect(120, 120, W - 240, H - 300); g.clip(); };
  const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

  // trazo de sismograma deterministico
  const sismo = (n, amp, semilla = 1) => {
    const p = []; let v = 0;
    for (let i = 0; i < n; i++) {
      const r = Math.sin(i * 12.9898 * semilla + semilla) * 43758.5453;
      const ruido = (r - Math.floor(r)) * 2 - 1;
      v = v * .55 + ruido * .45;
      p.push(v * amp);
    }
    return p;
  };
  const trazoOnda = (pts, x0, x1, yc, color, w = 3, frac = 1) => {
    g.save(); g.strokeStyle = color; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath();
    const n = Math.floor(pts.length * frac);
    for (let i = 0; i < n; i++) {
      const x = x0 + (x1 - x0) * i / (pts.length - 1);
      const y = yc + pts[i];
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke(); g.restore();
  };

  // regla del Pacifico: x de 0 a 17000 km
  const reglaX = km => 210 + 1500 * (km / 17000);

  const escenas = [
    // 0 — la linea recta
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      T('MAREA · 22 DE MAYO DE 1960', 120, 150, 30, PAL.tinta2, { fam: '"Fira Sans"', peso: 700 });
      const x0 = 200, x1 = 1720, y = 560;
      L(x0, 380, x0, 760, 2, PAL.tinta, .25);
      L(x0, y, x0 + (x1 - x0) * ease(lt / 2.2), y, 4, PAL.tinta);
      const px = x0 + (x1 - x0) * ease(lt / 2.2);
      g.fillStyle = PAL.rojo; g.beginPath(); g.arc(px, y, 9, 0, 7); g.fill();
      T('el mar, quieto', 1210, 840, 34, PAL.tinta2, { fam: '"Fira Sans"', peso: 600, align: 'right' });
      for (let i = 0; i < 5; i++) L(x0, 380 + i * 95, x1, 380 + i * 95, 2, '#c9c2ac', .9);
    },
    // 1 — la fecha y el corte
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      T('22 · 05 · 1960', 120, 300, 150, PAL.tinta);
      T('tres y once de la tarde', 128, 370, 40, PAL.tinta2, { fam: '"Fira Sans"', peso: 600 });
      const x0 = 200, x1 = 1740, y = 700, qx = 1080;
      const quiebre = lt > 2.1;
      if (!quiebre) {
        L(x0, y, x0 + (x1 - x0) * Math.min(1, lt / 1.6), y, 4, PAL.tinta);
      } else {
        // tramo plano hasta el quiebre, y después el trazo roto, levantado
        L(x0, y, qx - 34, y, 4, PAL.tinta);
        const pts = sismo(90, 62, 3);
        g.save(); g.strokeStyle = PAL.rojo; g.lineWidth = 5; g.lineJoin = 'round';
        g.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const x = qx + 34 + (x1 - qx - 34) * i / (pts.length - 1);
          const rampa = y - 58 * Math.min(1, i / 12);
          i ? g.lineTo(x, rampa + pts[i]) : g.moveTo(x, rampa + pts[i]);
        }
        g.stroke(); g.restore();
        g.fillStyle = PAL.rojo; g.beginPath(); g.arc(qx + 34, y - 6, 11, 0, 7); g.fill();
      }
      MAY('la línea se rompió', qx, y + 120, 30, PAL.tinta2, { align: 'center', fam: '"Fira Sans"', peso: 700 });
    },
    // 2 — Valdivia
    (t, lt, u) => {
      BG(PAL.prof); grano(.04);
      const costa = i => 420 + Math.sin(i * .42) * 34 + i * 5;
      // mar (debajo de la costa)
      g.save(); g.fillStyle = '#0e3a58';
      g.beginPath(); g.moveTo(0, 1080); g.lineTo(0, costa(0));
      for (let i = 0; i <= 40; i++) g.lineTo(i * 48, costa(i));
      g.lineTo(W, 1080); g.closePath(); g.fill(); g.restore();
      // oleaje
      for (let k = 0; k < 5; k++) {
        g.save(); g.strokeStyle = '#2a6a8c'; g.lineWidth = 2; g.globalAlpha = .35;
        g.beginPath();
        for (let x = 0; x <= W; x += 24) g.lineTo(x, 720 + k * 70 + Math.sin(x * .007 + lt * .9 + k) * 9);
        g.stroke(); g.restore();
      }
      // tierra (arriba de la costa)
      g.save(); g.fillStyle = '#0b2a42';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, costa(40));
      for (let i = 40; i >= 0; i--) g.lineTo(i * 48, costa(i));
      g.closePath(); g.fill(); g.restore();
      // línea de costa
      g.save(); g.strokeStyle = PAL.amb; g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, costa(0));
      for (let i = 0; i <= 40; i++) g.lineTo(i * 48, costa(i));
      g.stroke(); g.restore();
      const px = 700, py = costa(14.6);
      g.fillStyle = PAL.rojo; g.beginPath(); g.arc(px, py, 13, 0, 7); g.fill();
      g.save(); g.strokeStyle = PAL.rojo; g.globalAlpha = .45; g.lineWidth = 2.5;
      g.beginPath(); g.arc(px, py, 30 + 9 * Math.sin(lt * 3), 0, 7); g.stroke(); g.restore();
      T('VALDIVIA', px - 8, py - 96, 66, PAL.hueso, { align: 'center' });
      T('39° sur · Chile', px - 8, py - 48, 30, '#f2c46b', { fam: '"Fira Sans"', peso: 700, align: 'center' });
      MAY('el suelo se movió diez minutos', 120, 150, 40, PAL.hueso, { fam: '"Fira Sans"', peso: 700 });
    },
    // 3 — diez minutos
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      T('10', 150, 600, 440, PAL.tinta);
      MAY('MINUTOS', 186, 730, 78, PAL.tinta2, { fam: '"Fira Sans"', peso: 800 });
      // panel del sismograma
      const x0 = 760, x1 = 1780, yc = 520;
      g.save(); g.fillStyle = 'rgba(18,26,34,.05)'; g.fillRect(x0, 330, x1 - x0, 380); g.restore();
      for (let i = 0; i <= 10; i++) {
        const x = x0 + (x1 - x0) * i / 10;
        L(x, 330, x, 710, 1.5, PAL.tinta, i % 5 ? .12 : .26);
      }
      L(x0, yc, x1, yc, 2, PAL.tinta, .4);
      const pts = sismo(300, 120, 7);
      trazoOnda(pts, x0, x1, yc, PAL.rojo, 3.5, Math.min(1, lt / 2.6));
      T('sin pausa para respirar', x0, 290, 36, PAL.tinta2, { fam: '"Fira Sans"', peso: 600 });
      for (let i = 0; i < 10; i++) {
        const on = lt > .2 + i * .25;
        g.fillStyle = on ? PAL.rojo : 'rgba(0,0,0,.12)';
        g.beginPath(); g.roundRect(168 + i * 66, 860, 48, 18, 9); g.fill();
      }
      MAY('cada marca, un minuto', 168, 930, 26, PAL.tinta2, { fam: '"Fira Sans"', peso: 700 });
    },
    // 4 — la calle
    (t, lt, u) => {
      BG(PAL.prof); grano(.04);
      const base = 820, amp = Math.min(1, lt / .8) * 14;
      // cielo con una luna baja, para no dejar el cuadro vacío
      g.save(); g.globalAlpha = .5; g.fillStyle = '#9ec4d6';
      g.beginPath(); g.arc(1540, 250, 42, 0, 7); g.fill(); g.restore();
      for (let i = 0; i < 6; i++) {
        const x = 130 + i * 300, h = 250 + (i % 3) * 70, w = 180 + (i % 2) * 40;
        const dx = Math.sin(lt * 9 + i) * amp, rot = Math.sin(lt * 7 + i) * .02 * Math.min(1, lt);
        g.save(); g.translate(x + dx, base); g.rotate(rot);
        g.fillStyle = '#0b2236'; g.fillRect(-w / 2, -h, w, h);
        // tablas
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2;
        for (let k = 1; k < 9; k++) { g.beginPath(); g.moveTo(-w / 2, -h + k * h / 9); g.lineTo(w / 2, -h + k * h / 9); g.stroke(); }
        // techo a dos aguas
        g.fillStyle = PAL.amb; g.globalAlpha = .9;
        g.beginPath(); g.moveTo(-w / 2 - 18, -h); g.lineTo(0, -h - 70); g.lineTo(w / 2 + 18, -h); g.closePath(); g.fill();
        g.globalAlpha = 1;
        // ventanas
        g.fillStyle = '#123b57';
        g.fillRect(-w / 2 + 26, -h + 60, 46, 54); g.fillRect(w / 2 - 72, -h + 60, 46, 54);
        g.fillStyle = 'rgba(217,155,60,.55)';
        g.fillRect(-w / 2 + 30, -h + 64, 38, 20);
        g.restore();
      }
      // calle
      g.fillStyle = '#081a29'; g.fillRect(0, base, W, H - base);
      L(0, base, W, base, 4, PAL.agua, .8);
      for (let i = 0; i < 5; i++) {
        const x = 240 + i * 350 + Math.sin(lt * 5 + i) * 12, y = base;
        const caido = i === 3;
        const tilt = caido ? 1.42 : (0.16 + 0.1 * Math.sin(lt * 3 + i)) * (i % 2 ? 1 : -1);
        g.save(); g.translate(x, y - (caido ? 6 : 0)); g.rotate(tilt);
        g.fillStyle = PAL.hueso; g.strokeStyle = PAL.hueso; g.lineCap = 'round';
        g.beginPath(); g.arc(0, -98, 13, 0, 7); g.fill();          // cabeza
        g.fillRect(-10, -86, 20, 50);                               // torso
        L(-7, -40, -22, -2, 8, PAL.hueso); L(7, -40, 22, -2, 8, PAL.hueso);   // piernas abiertas
        L(-10, -74, -34, -50, 7, PAL.hueso); L(10, -74, 34, -50, 7, PAL.hueso); // brazos
        g.restore();
      }
      MAY('nadie podía quedarse de pie', 120, 190, 42, PAL.hueso, { fam: '"Fira Sans"', peso: 700 });
    },
    // 5 — el rio
    (t, lt, u) => {
      BG(PAL.prof); grano(.04);
      // pueblo: casas con ventanas encendidas
      for (let i = 0; i < 7; i++) {
        const x = 120 + i * 250, w = 160, h = 210 + (i % 3) * 40;
        g.fillStyle = '#173b52'; g.fillRect(x, 700 - h, w, h + 200);
        g.fillStyle = 'rgba(217,155,60,.78)';
        g.fillRect(x + 24, 700 - h + 40, 34, 34); g.fillRect(x + 92, 700 - h + 40, 34, 34);
        g.fillStyle = 'rgba(217,155,60,.32)';
        g.fillRect(x + 24, 700 - h + 110, 34, 34);
        g.fillStyle = '#0b2236';
        g.beginPath(); g.moveTo(x - 10, 700 - h); g.lineTo(x + w / 2, 700 - h - 52); g.lineTo(x + w + 10, 700 - h); g.closePath(); g.fill();
      }
      const alza = 200 * ease(lt / 2.0);
      g.fillStyle = 'rgba(29,79,110,.88)';
      g.beginPath(); g.moveTo(0, 760 - alza);
      for (let x = 0; x <= W; x += 40) g.lineTo(x, 760 - alza + Math.sin(x * .01 + lt * 2) * 9);
      g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
      g.save(); g.strokeStyle = '#8fc0d6'; g.lineWidth = 5; g.globalAlpha = .85;
      g.beginPath(); g.moveTo(0, 760 - alza);
      for (let x = 0; x <= W; x += 40) g.lineTo(x, 760 - alza + Math.sin(x * .01 + lt * 2) * 9);
      g.stroke(); g.restore();
      MAY('el río se salió de su cauce', 120, 200, 42, PAL.hueso, { fam: '"Fira Sans"', peso: 700 });
    },
    // 6 — los barcos en el pasto
    (t, lt, u) => {
      BG(PAL.papel2); grano(.05);
      // campo seco con pasto ralo
      g.fillStyle = '#cdbf99'; g.fillRect(0, 560, W, 520);
      for (let i = 0; i < 260; i++) {
        const x = (i * 137) % W, y = 590 + ((i * 61) % 440);
        L(x, y, x - 8, y - 26, 2.5, '#a8a87c', .55);
        L(x, y, x + 9, y - 22, 2, '#b6b489', .45);
      }
      L(0, 560, W, 560, 3, PAL.tinta, .35);
      const barco = (x, y, esc, tilt, nombre) => {
        g.save(); g.translate(x, y); g.rotate(tilt); g.scale(esc, esc);
        g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, 18, 210, 22, 0, 0, 7); g.fill();
        // casco
        g.beginPath(); g.moveTo(-210, 0); g.lineTo(210, 0);
        g.quadraticCurveTo(190, 74, 110, 84); g.lineTo(-120, 84); g.quadraticCurveTo(-200, 70, -210, 0);
        g.closePath(); g.fillStyle = '#8c2f22'; g.fill();
        g.strokeStyle = '#5f1e15'; g.lineWidth = 3; g.stroke();
        // línea de flotación y cubierta
        g.fillStyle = '#6d231a'; g.fillRect(-208, 0, 416, 14);
        g.fillStyle = PAL.amb; g.fillRect(-208, 16, 416, 6);
        // superestructura
        g.fillStyle = '#dfe3e0'; g.fillRect(-70, -86, 190, 86);
        g.strokeStyle = PAL.tinta; g.lineWidth = 3; g.strokeRect(-70, -86, 190, 86);
        g.fillStyle = '#123b57';
        for (let i = 0; i < 4; i++) g.fillRect(-52 + i * 44, -70, 26, 22);
        // chimenea
        g.fillStyle = '#4b5860'; g.fillRect(60, -142, 44, 58);
        g.fillStyle = PAL.amb; g.fillRect(60, -142, 44, 12);
        // mástil y obenques
        L(-150, -84, -150, -230, 4, PAL.tinta);
        L(-150, -230, -60, -190, 2, PAL.tinta, .7);
        L(-150, -196, -60, -168, 2, PAL.tinta, .55);
        g.fillStyle = PAL.rojo; g.beginPath(); g.arc(-150, -238, 6, 0, 7); g.fill();
        g.restore();
        if (nombre) { T(nombre, x - 70, y - 300, 28, PAL.tinta2, { fam: '"Fira Sans"', peso: 700, align: 'center' }); }
      };
      barco(520, 720, .95, -.10, 'PUERTO');
      barco(1330, 810, .78, .07, 'VARADO');
      MAY('los barcos quedaron en el pasto', 120, 200, 42, PAL.tinta, { fam: '"Fira Sans"', peso: 700 });
      T('el cauce quedó en seco', 122, 260, 32, PAL.tinta2, { fam: '"Fira Sans"', peso: 600 });
    },
    // 7 — las casas de madera
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      const caida = Math.min(1, Math.max(0, (lt - 1.6) / 1.4));
      const suelo = 800;
      L(120, suelo + 8, 1800, suelo + 8, 4, '#4a5560');
      for (let i = 0; i < 5; i++) {
        const x = 250 + i * 340, w = 230, h = 300;
        const mov = Math.sin(lt * 11 + i * 1.7) * (1 - caida) * 9;
        g.save(); g.translate(x + mov, suelo); g.rotate(caida * (i % 2 ? .09 : -.09));
        g.fillStyle = PAL.papel; g.strokeStyle = PAL.tinta; g.lineWidth = 5;
        g.fillRect(-w / 2, -h, w, h); g.strokeRect(-w / 2, -h, w, h);
        // tablas: dos líneas largas, no rayado
        L(-w / 2, -h + h * .38, w / 2, -h + h * .38, 3, PAL.tinta, .35);
        L(-w / 2, -h + h * .70, w / 2, -h + h * .70, 3, PAL.tinta, .35);
        // puerta y ventana
        g.fillStyle = PAL.tinta; g.fillRect(-30, -70, 60, 70);
        g.strokeRect(-88, -h + 60, 52, 52); L(-88, -h + 86, -36, -h + 86, 2, PAL.tinta, .5);
        // techo
        g.beginPath(); g.moveTo(-w / 2 - 16, -h); g.lineTo(0, -h - 76); g.lineTo(w / 2 + 16, -h); g.closePath(); g.stroke();
        g.restore();
      }
      MAY('se movieron enteras antes de caer', 120, 210, 38, PAL.tinta, { fam: '"Fira Sans"', peso: 700 });
    },
    // 8 — no fue un terremoto
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      T('NO FUE', 150, 470, 190, PAL.tinta);
      T('UN TERREMOTO.', 150, 660, 190, PAL.rojo);
      L(150, 740, 150 + 1200 * ease(lt / .8), 740, 8, PAL.tinta);
    },
    // 9 — treinta y siete
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      T('37', 150, 400, 300, PAL.tinta);
      MAY('SISMOS ENCADENADOS', 160, 480, 40, PAL.tinta2, { fam: '"Fira Sans"', peso: 800 });
      const x0 = 170, x1 = 1750, y = 720;
      L(x0, y, x1, y, 3, PAL.tinta, .3);
      const n = 37;
      for (let i = 0; i < n; i++) {
        const x = x0 + (x1 - x0) * i / (n - 1);
        const on = lt > .3 + i * .07;
        g.fillStyle = on ? PAL.rojo : 'rgba(0,0,0,.18)';
        const h = on ? 26 + (i % 3) * 12 : 8;
        g.fillRect(x - 3, y - h, 6, h * 2);
      }
      T('1.350 km de costa', x0, 830, 34, PAL.tinta2, { fam: '"Fira Sans"', peso: 700 });
      T('de norte a sur', x1, 830, 34, PAL.tinta2, { fam: '"Fira Sans"', peso: 700, align: 'right' });
    },
    // 10 — el suelo abriendo y cerrando
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      const abre = Math.sin(Math.min(1, lt / 3.2) * Math.PI) * 120;
      const y = 620;
      L(170, y - abre, 1750, y - abre, 5, PAL.tinta);
      L(170, y + abre, 1750, y + abre, 5, PAL.tinta);
      g.save(); g.strokeStyle = PAL.rojo; g.lineWidth = 3; g.globalAlpha = .9;
      for (let x = 200; x < 1750; x += 26) {
        L(x, y - abre, x + 12, y + abre, 2, PAL.rojo, .25 + .2 * Math.sin(x * .02 + lt * 3));
      }
      g.restore();
      T('el primero lo abrió', 170, 330, 40, PAL.tinta, { fam: '"Fira Sans"', peso: 700 });
      T('el último lo estaba cerrando', 170, 900, 40, PAL.tinta, { fam: '"Fira Sans"', peso: 700 });
    },
    // 11 — el mar se retira
    (t, lt, u) => {
      BG(PAL.papel2); grano(.05);
      const baja = 260 * ease(lt / 2.4);
      for (let i = 0; i < 7; i++) {
        const y = 300 + i * 62 + baja * (1 - i * .12);
        g.fillStyle = `rgba(29,79,110,${.85 - i * .1})`;
        g.fillRect(0, y, W, 26);
      }
      g.fillStyle = '#c9bb98'; g.fillRect(0, 300 + baja * .7, W, 780);
      g.fillStyle = PAL.papel2; g.fillRect(0, 300 + baja * .7, W, 40);
      MAY('el mar se retiró', 120, 200, 44, PAL.tinta, { fam: '"Fira Sans"', peso: 800 });
    },
    // 12 — caminar sobre el fondo
    (t, lt, u) => {
      BG('#0a2334'); grano(.05);
      g.fillStyle = '#123449'; g.fillRect(0, 640, W, 440);
      for (let i = 0; i < 26; i++) {
        const x = 40 + i * 76, h = 10 + ((i * 37) % 26);
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, 660 + (i % 4) * 30, 34, h, 0, 0, 7); g.fill();
      }
      const px = 300 + 900 * Math.min(1, lt / 4.5);
      g.fillStyle = PAL.hueso;
      g.beginPath(); g.arc(px, 700, 12, 0, 7); g.fill();
      g.fillRect(px - 8, 712, 16, 46);
      g.save(); g.globalAlpha = .35; g.fillStyle = '#000';
      g.beginPath(); g.ellipse(px + 30, 762, 46, 9, 0, 0, 7); g.fill(); g.restore();
      MAY('al fondo del mar, a pie', 120, 200, 40, PAL.hueso, { fam: '"Fira Sans"', peso: 700 });
      MAY('¿qué hay en el suelo?', 120, 900, 34, PAL.amb, { fam: '"Fira Sans"', peso: 700 });
    },
    // 13 — vuelve
    (t, lt, u) => {
      BG('#0a2334'); grano(.05);
      const sube = 900 * ease(lt / .45);
      g.fillStyle = '#1d4f6e'; g.fillRect(0, 900 - sube, W, H);
      g.fillStyle = '#7fb2ca'; g.fillRect(0, 900 - sube, W, 10);
      T('volvió', 120, 520, 130, PAL.hueso);
    },
    // 14 — tres papeles
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      for (let i = 0; i < 3; i++) {
        const y = 280 + i * 220, x0 = 200, x1 = 1720;
        L(x0, y, x1, y, 2, PAL.tinta, .25);
        const pts = sismo(200, 34, 11 + i);
        trazoOnda(pts, x0, x1, y, i === 0 ? PAL.rojo : PAL.mar, 3, Math.min(1, lt / 2));
      }
      MAY('los mareógrafos de medio mundo', 120, 180, 36, PAL.tinta, { fam: '"Fira Sans"', peso: 700 });
    },
    // 15 — los nombres
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      const nom = ['VALDIVIA', 'HILO · HAWÁI', 'JAPÓN'];
      for (let i = 0; i < 3; i++) {
        const y = 280 + i * 220, x0 = 200, x1 = 1720;
        L(x0, y, x1, y, 2, PAL.tinta, .22);
        trazoOnda(sismo(200, 30, 11 + i), x0, x1, y, i === 0 ? PAL.rojo : PAL.mar, 3, 1);
        T(nom[i], x0 + 20, y - 46, 40, PAL.tinta);
      }
    },
    // 16 — el mismo trazo
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      const pts = sismo(120, 30, 11);
      for (let i = 0; i < 3; i++) {
        const y = 280 + i * 240;
        L(200, y, 1720, y, 2, PAL.tinta, .18);
        trazoOnda(pts, 200, 1720, y, 'rgba(18,26,34,.25)', 3, 1);
      }
      const k = Math.min(1, lt / 1.2);
      trazoOnda(pts, 200, 200 + 1520 * k, 280, PAL.rojo, 6, 1);
      trazoOnda(pts, 200, 200 + 1520 * k, 520, PAL.mar, 6, 1);
      trazoOnda(pts, 200, 200 + 1520 * k, 760, PAL.tinta, 6, 1);
      MAY('la misma subida y bajada', 120, 960, 36, PAL.tinta, { fam: '"Fira Sans"', peso: 700 });
    },
    // 17 — la regla del Pacifico
    (t, lt, u) => {
      BG(PAL.prof); grano(.04);
      const y = 640;
      L(190, y, 1750, y, 3, PAL.hueso, .3);
      for (let km = 0; km <= 17000; km += 1000) {
        const x = reglaX(km);
        L(x, y - 12, x, y + 12, 2, PAL.hueso, .35);
        if (km % 5000 === 0) T(String(km / 1000).replace('.', ','), x, y + 56, 26, PAL.amb, { fam: '"Fira Sans"', peso: 700, align: 'center' });
      }
      T('miles de kilómetros', 190, y + 120, 28, PAL.hueso, { fam: '"Fira Sans"', peso: 600 });
      const x0 = reglaX(0), x1 = reglaX(10500);
      const av = Math.min(1, lt / 3.5);
      g.save(); g.strokeStyle = PAL.rojo; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x0, y - 120);
      g.quadraticCurveTo((x0 + x1) / 2, y - 420, x0 + (x1 - x0) * av, y - 120 + (1 - av) * 0);
      g.stroke(); g.restore();
      g.fillStyle = PAL.rojo; g.beginPath(); g.arc(x0, y - 120, 10, 0, 7); g.fill();
      T('VALDIVIA', x0 + 22, y - 150, 30, PAL.hueso);
      T('la ola cruzó el Pacífico', 190, 300, 46, PAL.hueso);
    },
    // 18 — Hilo, 15 horas
    (t, lt, u) => {
      BG(PAL.prof); grano(.04);
      T('15', 140, 520, 380, PAL.amb);
      MAY('HORAS DESPUÉS', 158, 620, 56, PAL.hueso, { fam: '"Fira Sans"', peso: 800 });
      chip('AVISO A TIEMPO', 158, 760, 34, PAL.amb, PAL.prof);
      const x1 = reglaX(10500), y = 640;
      L(190, y, 1750, y, 3, PAL.hueso, .25);
      g.fillStyle = PAL.rojo; g.beginPath(); g.arc(x1, y - 120, 14, 0, 7); g.fill();
      T('HILO', x1 + 26, y - 130, 34, PAL.hueso);
      T('HAWAI', x1 + 26, y - 92, 26, PAL.amb, { fam: '"Fira Sans"', peso: 700 });
    },
    // 19 — 61
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      T('61', 150, 620, 420, PAL.rojo);
      MAY('MUERTOS EN HILO', 170, 720, 58, PAL.tinta, { fam: '"Fira Sans"', peso: 800 });
      T('habian bajado a mirar el mar que se retiraba', 170, 810, 40, PAL.tinta2, { fam: '"Fira Sans"', peso: 600 });
    },
    // 20 — Japon
    (t, lt, u) => {
      BG(PAL.prof); grano(.04);
      const x = reglaX(17000), y = 640;
      L(190, y, 1750, y, 3, PAL.hueso, .25);
      g.fillStyle = PAL.rojo; g.beginPath(); g.arc(x, y - 120, 14, 0, 7); g.fill();
      T('JAPÓN', x - 20, y - 160, 40, PAL.hueso, { align: 'right' });
      for (let i = 0; i < 3; i++) {
        const h = 90 + i * 40, xx = 1150 + i * 140;
        g.save(); g.strokeStyle = PAL.amb; g.lineWidth = 5; g.globalAlpha = .9;
        g.beginPath(); g.moveTo(xx, y); g.bezierCurveTo(xx - 40, y - h * .7, xx + 40, y - h * .9, xx, y - h);
        g.stroke(); g.restore();
      }
      T('olas de seis metros', 1120, y + 80, 34, PAL.amb, { fam: '"Fira Sans"', peso: 700 });
    },
    // 21 — 140 y 17.000
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      T('≈140', 150, 560, 320, PAL.tinta);
      MAY('MUERTOS EN JAPÓN', 170, 650, 52, PAL.tinta, { fam: '"Fira Sans"', peso: 800 });
      L(150, 780, 1600, 780, 4, PAL.tinta);
      T('17.000 km del epicentro', 150, 860, 46, PAL.rojo, { fam: '"Fira Sans"', peso: 700 });
    },
    // 22 — un día viajando
    (t, lt, u) => {
      BG(PAL.prof); grano(.04);
      const y = 700, x0 = reglaX(0), x1 = reglaX(17000);
      const av = Math.min(1, lt / 4);
      g.save(); g.strokeStyle = PAL.amb; g.lineWidth = 5;
      g.beginPath(); g.moveTo(x0, y);
      g.quadraticCurveTo((x0 + x1) / 2, y - 460, x0 + (x1 - x0) * av, y - 130);
      g.stroke(); g.restore();
      g.fillStyle = PAL.rojo; g.beginPath(); g.arc(x0 + (x1 - x0) * av, y - 130 + (1 - av) * 0, 12, 0, 7); g.fill();
      T('un día viajando', 190, 300, 60, PAL.hueso);
      T('del otro lado del mundo', 190, 380, 40, PAL.amb, { fam: '"Fira Sans"', peso: 600 });
    },
    // 23 — dos metros
    (t, lt, u) => {
      BG(PAL.prof); grano(.04);
      const baja = 120 * Math.min(1, lt / 2.2);
      g.fillStyle = '#123449'; g.fillRect(0, 520 + baja, 1100, 560);
      g.fillStyle = '#0b2236'; g.fillRect(1120, 520, 800, 560);
      L(0, 520, 1100, 520 + baja, 4, PAL.hueso, .8);
      L(1120, 520, 1920, 520, 4, PAL.hueso, .5);
      for (let i = 0; i < 5; i++) L(60 + i * 210, 600 + baja, 60 + i * 210, 1000, 2, PAL.hueso, .25);
      g.save(); g.strokeStyle = PAL.amb; g.lineWidth = 4;
      const rx = 980, r0 = 520 + baja;
      g.beginPath(); g.moveTo(rx, r0); g.lineTo(rx, 520); g.stroke();
      g.beginPath(); g.moveTo(rx - 14, 520); g.lineTo(rx + 14, 520); g.stroke();
      g.beginPath(); g.moveTo(rx - 14, r0); g.lineTo(rx + 14, r0); g.stroke(); g.restore();
      T('2 m', rx + 30, (r0 + 520) / 2 + 14, 40, PAL.amb);
      T('la costa bajó y no volvió a subir', 120, 260, 42, PAL.hueso, { fam: '"Fira Sans"', peso: 700 });
    },
    // 24 — calles bajo el agua
    (t, lt, u) => {
      BG('#0a2334'); grano(.05);
      for (let i = 0; i < 4; i++) {
        g.save(); g.strokeStyle = 'rgba(247,242,230,.35)'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(0, 780 + i * 60); g.lineTo(W, 700 + i * 60); g.stroke(); g.restore();
      }
      g.fillStyle = 'rgba(29,79,110,.75)'; g.fillRect(0, 0, W, 760);
      g.save(); g.strokeStyle = '#7fb2ca'; g.lineWidth = 5; g.globalAlpha = .7;
      g.beginPath(); g.moveTo(0, 760);
      for (let x = 0; x <= W; x += 40) g.lineTo(x, 760 + Math.sin(x * .012 + lt * 2.4) * 10);
      g.stroke(); g.restore();
      MAY('hay calles que siguen bajo el agua', 120, 200, 40, PAL.hueso, { fam: '"Fira Sans"', peso: 700 });
    },
    // 25 — mas de mil
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      MAY('MÁS DE', 150, 420, 90, PAL.tinta2, { fam: '"Fira Sans"', peso: 800 });
      T('1.000', 140, 720, 300, PAL.rojo);
      MAY('MUERTOS EN CHILE', 170, 820, 56, PAL.tinta, { fam: '"Fira Sans"', peso: 800 });
    },
    // 26 — 9,5
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      const v = 9.5 * Math.min(1, lt / 1.6);
      T(v.toFixed(1).replace('.', ','), 150, 720, 460, PAL.tinta);
      MAY('MAGNITUD', 170, 820, 54, PAL.rojo, { fam: '"Fira Sans"', peso: 800 });
      for (let i = 0; i <= 10; i++) {
        const x = 170 + i * 150;
        L(x, 900, x, 940, 3, PAL.tinta, .3);
      }
    },
    // 27 — el mayor registrado
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      T('9,5', 150, 560, 300, PAL.tinta);
      L(150, 620, 150 + 900 * ease(lt / 1.2), 620, 10, PAL.rojo);
      MAY('EL MAYOR DEL QUE SE TENGA REGISTRO', 150, 730, 46, PAL.tinta, { fam: '"Fira Sans"', peso: 800 });
    },
    // 28 — la aguja y el borde del papel
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      const y = 560, x0 = 160, x1 = 1500;
      L(x0, y, x1, y, 3, PAL.tinta, .18);
      g.save(); g.strokeStyle = PAL.tinta; g.lineWidth = 2; g.globalAlpha = .18;
      g.beginPath(); g.moveTo(x1, 300); g.lineTo(x1, 820); g.stroke(); g.restore();
      const pts = sismo(200, 55, 21);
      trazoOnda(pts, x0, x1, y, PAL.rojo, 4, Math.min(1, lt / 2.6));
      g.fillStyle = PAL.rojo; g.beginPath(); g.arc(x1, y + pts[199] * .1, 9, 0, 7); g.fill();
      T('1960', 1560, 570, 90, PAL.tinta2);
      MAY('el papel se acababa antes que el sismo', 160, 900, 34, PAL.tinta2, { fam: '"Fira Sans"', peso: 700 });
    },
    // 29 — la aguja temblando en el borde
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      const x1 = 1440, y = 560;
      L(160, 300, x1, 300, 2, PAL.tinta, .2);
      L(160, 820, x1, 820, 2, PAL.tinta, .2);
      g.save(); g.strokeStyle = PAL.rojo; g.lineWidth = 5;
      const j = Math.sin(lt * 40) * 8;
      g.beginPath(); g.moveTo(x1, 300); g.lineTo(x1 + j, 820); g.stroke(); g.restore();
      T('8,5', 1560, 600, 120, PAL.tinta);
      MAY('durante años, esa fue la cifra', 160, 940, 34, PAL.tinta2, { fam: '"Fira Sans"', peso: 700 });
    },
    // 30 — del 8,5 al 9,5
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      g.save(); g.fillStyle = '#faf6ec'; g.beginPath(); g.roundRect(220, 320, 1480, 470, 24); g.fill();
      g.strokeStyle = PAL.tinta; g.lineWidth = 4; g.stroke(); g.restore();
      T('CATÁLOGO', 280, 400, 32, PAL.tinta2, { fam: '"Fira Sans"', peso: 800 });
      T('8,5', 280, 660, 220, PAL.tinta);
      if (lt > 1.6) L(270, 600, 640, 600, 12, PAL.rojo);
      if (lt > 2.2) { T('9,5', 900, 660, 220, PAL.rojo); T('corregido', 920, 720, 30, PAL.tinta2, { fam: '"Fira Sans"', peso: 700 }); }
    },
    // 31 — del ruido
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      T('DEL RUIDO.', 150, 520, 170, PAL.tinta);
      const pts = sismo(300, 200, 33);
      trazoOnda(pts, 150, 1780, 800, PAL.mar, 3, .9);
    },
    // 32 — el planeta vibrando
    (t, lt, u) => {
      BG(PAL.prof); grano(.04);
      const cx = 1180, cy = 560, r = 300;
      g.save(); g.strokeStyle = PAL.hueso; g.lineWidth = 3; g.globalAlpha = .85;
      g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.restore();
      for (let i = 1; i <= 5; i++) {
        const k = i / 5, amp = 26 * Math.sin(lt * 2 + i) * k;
        g.save(); g.strokeStyle = i % 2 ? PAL.amb : '#5d97b5'; g.lineWidth = 2.5; g.globalAlpha = .8;
        g.beginPath(); g.ellipse(cx, cy, r * .96, r * .28 * k, Math.PI / 2, 0, 7); g.stroke(); g.restore();
      }
      T('como un vaso', 150, 420, 74, PAL.hueso);
      T('que queda sonando', 150, 500, 74, PAL.amb);
      MAY('el planeta siguió vibrando', 150, 900, 34, PAL.hueso, { fam: '"Fira Sans"', peso: 700 });
    },
    // 33 — California y Peru
    (t, lt, u) => {
      BG(PAL.prof); grano(.04);
      const est = [[420, 620, 'CALIFORNIA'], [1080, 700, 'PERÚ']];
      est.forEach(([x, y, n], i) => {
        g.fillStyle = PAL.amb; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill();
        T(n, x + 24, y + 8, 30, PAL.hueso, { fam: '"Fira Sans"', peso: 700 });
        const pts = sismo(160, 26, 41 + i);
        trazoOnda(pts, x - 200, x + 520, y + 120, i ? '#5d97b5' : PAL.rojo, 3, Math.min(1, lt / 2));
      });
      MAY('lo registraron a miles de kilómetros', 120, 260, 38, PAL.hueso, { fam: '"Fira Sans"', peso: 700 });
    },
    // 34 — primera vez
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      T('PRIMERA VEZ', 150, 480, 150, PAL.tinta);
      MAY('que se escuchó como suena la Tierra', 150, 600, 54, PAL.rojo, { fam: '"Fira Sans"', peso: 800 });
      const cx = 1560, cy = 760, r = 150;
      g.save(); g.strokeStyle = PAL.tinta; g.lineWidth = 3; g.globalAlpha = .8;
      g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
      g.beginPath(); g.ellipse(cx, cy, r, r * .3, -0.4, 0, 7); g.stroke(); g.restore();
    },
    // 35 — ya no importaba
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      MAY('YA NO IMPORTABA', 150, 480, 90, PAL.tinta2, { fam: '"Fira Sans"', peso: 800 });
      T('EL NÚMERO', 150, 660, 170, PAL.tinta);
    },
    // 36 — el mar hace lo suyo
    (t, lt, u) => {
      BG(PAL.prof); grano(.04);
      const sube = 760 * ease(lt / 3.4);
      MAY('el mar había hecho lo suyo', 150, 300, 52, PAL.hueso, { fam: '"Fira Sans"', peso: 700 });
      g.fillStyle = 'rgba(29,79,110,.95)'; g.fillRect(0, 760 - sube + 60, W, H);
      g.save(); g.strokeStyle = '#7fb2ca'; g.lineWidth = 6; g.globalAlpha = .8;
      g.beginPath(); g.moveTo(0, 820 - sube);
      for (let x = 0; x <= W; x += 30) g.lineTo(x, 820 - sube + Math.sin(x * .01 + lt * 1.8) * 12);
      g.stroke(); g.restore();
    },
    // 37 — cierre
    (t, lt, u) => {
      BG(PAL.papel); grano(.055);
      const x0 = 200, x1 = 1720, y = 500;
      const pts = sismo(200, 10, 5);
      trazoOnda(pts, x0, x1, y, PAL.tinta, 4, Math.min(1, lt / 2));
      g.fillStyle = PAL.rojo; g.beginPath(); g.arc(x1, y + pts[199] * .3, 9, 0, 7); g.fill();
      MAY('EL NÚMERO SE CORRIGIÓ.', 200, 760, 64, PAL.tinta, { fam: '"Fira Sans"', peso: 800 });
      MAY('EL MAR, NO.', 200, 860, 64, PAL.rojo, { fam: '"Fira Sans"', peso: 800 });
    }
  ];

  const dibujar = (si, t, lt, u, dur) => {
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    (escenas[si] || escenas[0])(t, lt, u, dur);
    g.restore();
  };

  const S = A.tl.scenes.map((_, i) => ({
    cam: () => [V(0, 0, 10), V(0, 0, 0), 1]
  }));

  return {
    ortho: true,
    css: '#wm{display:none!important}#brand{display:none!important}#step{display:none!important}#titlecard{display:none!important}#tagline{display:none!important}',
    title: { chip: '', text: '', layout: 'plain', hold: .01 },
    tagline: '',
    scenes: S,
    noCutFade: [0, 8, 26, 28, 31, 35],
    frame(t, si, lt, u, dur) { dibujar(si, t, lt, u, dur); tex.needsUpdate = true; }
  };
}
