import fs from 'fs';
import * as topo from 'topojson-client';
const w = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const land = topo.feature(w, w.objects.land);
const countries = topo.feature(w, w.objects.countries);
const r = a => a.map(p => [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100]);
const polys = g => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map(pl => pl.map(r));
const out = { land: land.features.flatMap(f => polys(f.geometry)), chile: [], sa: [] };
for (const f of countries.features) { if (f.id === '152') out.chile = polys(f.geometry); if (['032','068','604','076'].includes(f.id)) out.sa.push(...polys(f.geometry)); }
fs.writeFileSync('m10_geo.json', JSON.stringify(out));
console.log(out.land.length, out.chile.length, fs.statSync('m10_geo.json').size);
