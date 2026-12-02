// Costa detallada (Natural Earth 10m) solo para los mapas de cerca de L05 (Los Ángeles, California, sur de México).
import fs from 'fs';
import * as topo from 'topojson-client';
const w = JSON.parse(fs.readFileSync('node_modules/world-atlas/land-10m.json'));
const r = a => a.map(p => [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000]);
const caja = [-130, 5, -80, 46];
const dentro = ring => ring.some(([x, y]) => x > caja[0] && x < caja[2] && y > caja[1] && y < caja[3]);
const land = topo.feature(w, w.objects.land).features.flatMap(f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)).filter(pl => dentro(pl[0])).map(pl => pl.map(r));
fs.writeFileSync('mat_l05/geo10.json', JSON.stringify({ land }));
console.log(land.length, fs.statSync('mat_l05/geo10.json').size);
