// Rendert die Löwen-Kamerafahrt als PNG-Bilder. Beispiel:
//   python3 -m http.server 8767 (im Ordner aslan-v2) und dann
//   node tools/render-lion.js desktop 90 /tmp/lion-desktop            (alle Bilder)
//   node tools/render-lion.js desktop 90 /tmp/lion-test 0,45,89       (nur diese Bilder)
const { chromium } = require('playwright'); const fs = require('fs');
const [mode, nStr, out, only, extra] = process.argv.slice(2);
const N = +nStr, size = mode === 'handy' ? [540, 960] : [1280, 720];
const which = only ? only.split(',').map(Number) : [...Array(N).keys()];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: size[0], height: size[1] } });
  p.on('pageerror', (e) => console.log('Fehler:', e.message));
  await p.goto(`http://127.0.0.1:8767/tools/render-lion.html?w=${size[0]}&h=${size[1]}&mode=${mode}${extra ? '&' + extra : ''}`);
  await p.waitForFunction(() => window.__ready, null, { timeout: 120000 });
  for (const i of which) {
    await p.evaluate((t) => window.setFrame(t), i / (N - 1));
    const data = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
    fs.writeFileSync(`${out}/f${String(i).padStart(3, '0')}.png`, Buffer.from(data.split(',')[1], 'base64'));
  }
  console.log(mode, 'fertig', which.length, 'Bilder');
  await b.close();
})();
