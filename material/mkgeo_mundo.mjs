// Genera geo_mundo.json (tierra + todos los países con su nombre) desde world-atlas 50m (datos de Natural Earth, dominio público).
// Uso: node mkgeo_mundo.mjs   (solo una vez; el archivo ya viene generado)
import fs from 'fs';
import * as topo from 'topojson-client';
const w = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const r = a => a.map(p => [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100]);
const polys = g => !g ? [] : (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map(pl => pl.map(r));
const land = topo.feature(w, w.objects.land).features.flatMap(f => polys(f.geometry));
const paises = {};
for (const f of topo.feature(w, w.objects.countries).features) { const n = f.properties.name; if (!n) continue; (paises[n] = paises[n] || []).push(...polys(f.geometry)); }
const borders = topo.mesh(w, w.objects.countries, (a, b) => a !== b);
const fronteras = borders.coordinates.map(r);
fs.writeFileSync('geo_mundo.json', JSON.stringify({ land, paises, fronteras }));
console.log(land.length, Object.keys(paises).length, fronteras.length, fs.statSync('geo_mundo.json').size);
