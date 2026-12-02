import pw from 'playwright'; const { chromium } = pw;
import { spawn } from 'child_process';
import fs from 'fs';
const [code, mode, ...args] = process.argv.slice(2);
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const VERT = process.env.FMT === 'v'; // formato vertical: FMT=v node cap.mjs ...
const page = await browser.newPage({ viewport: VERT ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 } });
page.on('pageerror', e => { console.log('ERR:', e.message); process.exit(1); });
page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE:', m.text()); });
await page.goto(`http://localhost:8780/video.html?v=${code}${VERT ? '&f=v' : ''}${process.env.LOGO ? '&logo=' + process.env.LOGO : ''}`);
await page.waitForFunction('window.ready===true', null, { timeout: 180000 });
if (mode === 'stills') {
  for (const t of args) { await page.evaluate(t => window.renderAt(+t), t); await page.screenshot({ path: `st_${code}_${t}.jpg`, type: 'jpeg', quality: 88 }); }
} else {
  const FPS = 30, total = await page.evaluate('window.TOTAL'), NF = Math.round(total * FPS), segs = await page.evaluate('window.SEGS');
  const cuts = [...new Set([0, ...segs.map(s => Math.round(s.t0 * FPS)), Math.round(segs[segs.length - 1].t1 * FPS), NF])].sort((a, b) => a - b);
  const i = +args[0], n = +args[1];
  for (let p = i; p < cuts.length - 1; p += n) {
    const F0 = cuts[p], F1 = cuts[p + 1], out = `${code}_p${String(p).padStart(2, '0')}.mp4`, tmp = out.replace('.mp4', '.tmp.mp4');
    if (fs.existsSync(out)) continue;
    const ff = spawn(process.env.FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS), tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = F0; f < F1; f++) { await page.evaluate(t => window.renderAt(t), f / FPS); const buf = await page.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); const c = await new Promise(r => ff.on('close', r)); if (c === 0) fs.renameSync(tmp, out); else console.log('ffmpeg failed', out);
  }
  fs.writeFileSync(`${code}_parts.txt`, cuts.slice(0, -1).map((_, p) => `file '${code}_p${String(p).padStart(2, '0')}.mp4'`).join('\n') + '\n');
}
await browser.close();
