// Prüfwerkzeug: fotografiert jede Station einer Kunden-Website (Kamera fliegt hin) und legt einen Bilderbogen an.
//   node studio/tools/contact.mjs <kunde> [--mobile]
import fs from 'node:fs';
import path from 'node:path';
import { projectDir } from '../departments/lib.mjs';
import { serve } from '../departments/serve.mjs';
import { loadPlaywright, LAUNCH } from '../departments/qa.mjs';

const slug = process.argv[2];
const mobile = process.argv.includes('--mobile');
const dir = projectDir(slug);
const out = path.join(dir, 'screens', 'stations'); fs.mkdirSync(out, { recursive: true });
const chromium = await loadPlaywright();
const { srv, url } = await serve(path.join(dir, 'site'));
const b = await chromium.launch(LAUNCH);
const p = await b.newPage({ viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: mobile });
const errors = [];
p.on('pageerror', (e) => errors.push(e.message));
await p.goto(url, { waitUntil: 'networkidle' });
const idle = () => p.waitForFunction(() => window.__studio && !window.__studio.busy, null, { timeout: 120000 });
await idle();
const ids = await p.evaluate(() => window.__studio.hotspots.map((h) => h.id));
for (const [i, id] of ids.entries()) {
  await p.evaluate((z) => { window.__studio.flyTo(z); window.__studio.setShift(0, 0); }, id);
  await p.waitForTimeout(300); await idle(); await p.waitForTimeout(1800);
  await p.screenshot({ path: path.join(out, `${String(i + 1).padStart(2, '0')}-${id}.png`) });
}
await b.close(); srv.close();
console.log(JSON.stringify({ slug, stations: ids, errors }));
