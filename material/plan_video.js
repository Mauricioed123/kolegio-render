// Video armado desde plan_<código>.json (sin escribir un scenes_<código>.js).
// video.html usa este archivo cuando existe plan_<código>.json. Cada tramo del plan es una escena de la
// línea de tiempo (tl_<código>.json) y contiene una o varias tomas: foto, clip, mapa, cifra o propio.
// El material preparado está en mat_<código>/material.json (lo escribe lista_previa.py).
import { tomaFoto, tomaClip, tomaMapa, tomaCifra, escenaTomas, cssMaterial, crearOverlays, MOVS } from './material_lib.js';

const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();

export default async function (A) {
  const code = new URLSearchParams(location.search).get('v');
  const plan = await fetch(`plan_${code}.json`).then(r => r.json());
  const mat = await fetch(`mat_${code}/material.json`).then(r => r.ok ? r.json() : { archivos: {} });
  const extra = plan.extra ? await import('./' + plan.extra) : {};
  const acento = plan.acento || '#f39c33';
  const tramos = plan.tramos;
  if (A.tl.scenes.length !== tramos.length) throw new Error(`El plan tiene ${tramos.length} tramos y la línea de tiempo ${A.tl.scenes.length} escenas: deben ser iguales.`);
  const info = arch => { const m = mat.archivos[arch]; if (!m) throw new Error('Falta preparar el archivo ' + arch + ' (correr lista_previa.py ' + code + ')'); return m; };

  const scenes = []; let orden = 1, nmov = 0, ncap = 0; const conFundido = [0];
  for (let i = 0; i < tramos.length; i++) {
    const tr = tramos[i], lista = tr.tomas || [tr];
    let sc;
    if (lista.length === 1 && lista[0].tipo === 'propio') {
      const fn = extra[lista[0].fn]; if (!fn) throw new Error('No existe la escena propia ' + lista[0].fn + ' en ' + plan.extra);
      sc = await fn(A, lista[0], { plan, acento, i });
    } else {
      const hechas = [];
      for (const t of lista) {
        if (!t.mov && (t.tipo === 'foto')) t.mov = MOVS[nmov++ % MOVS.length];
        let h;
        if (t.tipo === 'foto') h = await tomaFoto(A, t, info(t.archivo), orden);
        else if (t.tipo === 'clip') h = await tomaClip(A, t, info(t.archivo), orden);
        else if (t.tipo === 'mapa') h = await tomaMapa(A, t, acento, orden);
        else if (t.tipo === 'cifra') h = await tomaCifra(A, t, acento, orden, t.foto ? info(t.foto) : null);
        else throw new Error('Tipo de toma desconocido: ' + t.tipo + ' (tramo ' + (i + 1) + ')');
        h.tipo = t.tipo; h.desde = t.desde; h.peso = t.peso || 1; h.ver = t.ver; hechas.push(h); orden += 2;
      }
      sc = escenaTomas(A, hechas, { ver: tr.ver });
      // inicio de cada toma: la frase "desde" de la toma (buscada en los subtítulos del tramo) o reparto por pesos
      const s = A.tl.scenes[i], dur = s.t1 - s.t0, subs = A.tl.subs.filter(x => x.p === i);
      const tot = hechas.reduce((a, h) => a + h.peso, 0); let acc = 0;
      const ini = hechas.map((h, k) => { const porPeso = dur * acc / tot; acc += h.peso; if (k === 0) return 0;
        if (h.desde) { const f = norm(h.desde), sb = subs.find(x => norm(x.text).includes(f)); if (sb) return Math.max(.5, sb.s - s.t0 - .15); console.log('frase no encontrada en el tramo', i + 1, h.desde); }
        return porPeso; });
      sc.fijarTiempos(dur, ini);
    }
    if (tr.capitulo) { sc.capitulo = [++ncap, tr.capitulo]; if (i > 0) conFundido.push(i); }
    scenes.push(sc);
  }

  let ov = null;
  return {
    title: { chip: plan.materia || '', text: plan.titulo || '', layout: plan.titulo_estilo || 'left', hold: plan.titulo_segundos || 5.0 },
    tagline: plan.frase_final || '',
    scenes, noCutFade: conFundido,
    css: cssMaterial(acento) + (plan.css || ''),
    bg: () => plan.fondo || '#07090c',
    fonts: ['300px Anton', '800 66px "Fira Sans"'],
    async prepare(t) {
      const i = A.tl.scenes.findIndex(s => t >= s.t0 && t < s.t1); if (i < 0) { ov && ov.ocultar(); return; }
      const sc = scenes[i]; if (sc.cargar) await sc.cargar(t - A.tl.scenes[i].t0);
    },
    frame(t, si, lt) {
      ov = ov || crearOverlays();
      const sc = scenes[si]; let cop = 0;
      // en el primer tramo la tarjeta de capítulo aparece después del título del video
      if (sc.capitulo) cop = ov.capitulo(sc.capitulo[0], sc.capitulo[1], si === 0 ? lt - (plan.titulo_segundos || 5.0) - .6 : lt, plan.capitulo_segundos || 3.2); else ov.capitulo(0, '', -1);
      // la etiqueta de fuente no se muestra durante el título del video ni durante la tarjeta de capítulo
      const enTitulo = si === 0 && lt < (plan.titulo_segundos || 5.0) + .5;
      const [txt, op] = sc.etiquetaEn ? sc.etiquetaEn(lt) : ['', 0];
      ov.fuente(enTitulo ? '' : txt, op * (1 - cop));
    },
  };
}
