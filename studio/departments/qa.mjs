// Abteilung QA: öffnet die Website im echten Browser, macht Screenshots (Desktop + Handy) und sammelt Fehler.
import fs from 'node:fs';
import path from 'node:path';
import { log, writeJSON } from './lib.mjs';
import { serve } from './serve.mjs';

export async function loadPlaywright() {
  try { return (await import('playwright')).chromium; } catch {
    try { const { createRequire } = await import('node:module'); return createRequire(import.meta.url)('playwright').chromium; } catch { return null; }
  }
}
export const LAUNCH = { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };
const waitIdle = (p) => p.waitForFunction(() => window.__studio && !window.__studio.busy, null, { timeout: 120000 });

export async function qa({ dir, site }) {
  const chromium = await loadPlaywright();
  if (!chromium) { log('QA', 'Playwright fehlt – übersprungen. Installieren: cd studio && npm install && npx playwright install chromium'); return null; }
  const shots = path.join(dir, 'screens'); fs.mkdirSync(shots, { recursive: true });
  const { srv, url } = await serve(site);
  const b = await chromium.launch(LAUNCH);
  const report = { errors: [], checks: {} };
  try {
    for (const [name, vp, mob] of [['desktop', { width: 1440, height: 900 }, false], ['mobile', { width: 390, height: 844 }, true]]) {
      const p = await b.newPage({ viewport: vp, isMobile: mob, hasTouch: mob });
      p.on('pageerror', (e) => report.errors.push(`${name}: ${e.message}`));
      p.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) report.errors.push(`${name}: ${m.text()}`); });
      await p.goto(url, { waitUntil: 'networkidle' });
      await waitIdle(p); await p.waitForTimeout(1500);
      await p.screenshot({ path: path.join(shots, `${name}-overview.png`) });
      report.checks[`${name}Overflow`] = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      report.checks[`${name}Hotspots`] = await p.$$eval('.hs.is-on', (e) => e.length);
      await p.evaluate(() => document.querySelector('#chips button').click());
      await p.waitForTimeout(400); await waitIdle(p); await p.waitForTimeout(1500);
      await p.screenshot({ path: path.join(shots, `${name}-zone.png`) });
      report.checks[`${name}Panel`] = await p.$eval('#panel', (e) => e.classList.contains('is-open'));
      await p.evaluate(() => { document.querySelector('#panelClose').click(); document.querySelectorAll('.reveal,.split,.draw,.frame').forEach((e) => e.classList.add('is-in')); });
      await p.waitForTimeout(800);
      await p.evaluate(() => window.scrollTo(0, document.querySelector('#leistungen').offsetTop));
      await p.waitForTimeout(1200);
      await p.screenshot({ path: path.join(shots, `${name}-services.png`) });
      await p.close();
    }
  } finally { await b.close(); srv.close(); }
  report.ok = !report.errors.length && report.checks.desktopOverflow <= 0 && report.checks.mobileOverflow <= 0 && report.checks.desktopPanel;
  writeJSON(path.join(dir, 'qa.json'), report);
  log('QA', report.ok ? `Alles grün. Screenshots in ${path.relative(process.cwd(), shots)}/` : `Probleme gefunden: ${JSON.stringify(report.checks)} ${report.errors.slice(0, 3).join(' | ')}`);
  return report;
}
