// Fotograma limpio para la miniatura: sin subtítulo, logo, letreros ni título. Uso: FMT=v node clean_still.mjs <código> <t> [<t> ...]
import pw from 'playwright'; const { chromium } = pw;
const [code, ...ts] = process.argv.slice(2); const VERT = process.env.FMT === 'v';
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: VERT ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 } });
await page.goto(`http://localhost:8780/video.html?v=${code}${VERT ? '&f=v' : ''}${process.env.THUMB ? '&thumb=1' : ''}`);
await page.waitForFunction('window.ready===true', null, { timeout: 180000 });
await page.addStyleTag({ content: '#sub,#wm,#labels,#titlecard,#tagline,#step{visibility:hidden!important}' });
for (const t of ts) { await page.evaluate(t => window.renderAt(+t), t); await page.screenshot({ path: `clean_${code}_${t}.png` }); }
await browser.close();
