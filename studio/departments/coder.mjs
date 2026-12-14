// Abteilung Coder: baut die fertige Website aus der Engine + decisions.json. Kein KI-Aufruf nötig.
import fs from 'node:fs';
import path from 'node:path';
import { log, ENGINE, copyDir } from './lib.mjs';

export function build({ dir, decisions }) {
  const site = path.join(dir, 'site');
  fs.rmSync(site, { recursive: true, force: true });
  copyDir(ENGINE, site);
  const assets = path.join(dir, 'assets');
  if (fs.existsSync(assets)) copyDir(assets, path.join(site, 'assets'));
  fs.writeFileSync(path.join(site, 'config.js'), `// Automatisch erzeugt von der Studio-Engine. Ändern über overrides.json, dann neu bauen.\nwindow.CONFIG = ${JSON.stringify(decisions, null, 2)};\n`);
  log('Coder', `Website gebaut: ${path.relative(process.cwd(), site)}/index.html`);
  return site;
}
