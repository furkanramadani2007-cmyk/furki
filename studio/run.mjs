#!/usr/bin/env node
// Studio-Engine – das "Büro". Ein Befehl, alle Abteilungen nacheinander:
//   Scout (Recherche) → CEO (Entscheidungen) → Design → Coder (Website) → QA (Test) → Marketing (Video, E-Mail, Post)
//
//   node studio/run.mjs new https://firma.ch            ganze Pipeline für eine Website
//   node studio/run.mjs new "Hotel Sonne" --type hotel --city Luzern   ohne Website
//   node studio/run.mjs build <kunde>                   nach Änderungen in overrides.json neu bauen + testen
//   node studio/run.mjs video <kunde>                   nur Demo-Video neu aufnehmen
//   node studio/run.mjs reel <kunde>                    Reel/Short 9:16 mit Einblendungen (Instagram, TikTok, YouTube)
//   node studio/run.mjs serve <kunde>                   Website lokal anschauen
//   node studio/run.mjs list                            alle Kunden
// Optionen: --type barbershop|restaurant|hotel|gym|retail|office  --city <Ort>  --name <Firmenname>  --no-video  --no-qa  --reel  --demo-url <link>
import fs from 'node:fs';
import path from 'node:path';
import { log, slugify, projectDir, readJSON, STUDIO } from './departments/lib.mjs';
import { scout } from './departments/scout.mjs';
import { decide } from './departments/ceo.mjs';
import { analyseLook } from './departments/look.mjs';
import { build } from './departments/coder.mjs';
import { qa } from './departments/qa.mjs';
import { demoVideo, reel, writeCopy, writeReport } from './departments/marketing.mjs';
import { serve } from './departments/serve.mjs';

const argv = process.argv.slice(2);
const cmd = argv[0];
const VALUED = /^--(type|city|name|demo-url|port)$/;
const pos = argv.filter((a, i) => i > 0 && !a.startsWith('--') && !VALUED.test(argv[i - 1] || ''));
const opt = (k) => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : undefined; };
const flag = (k) => argv.includes(`--${k}`);

async function pipeline(dir, brief, { video = true, test = true } = {}) {
  await analyseLook({ dir, brief, force: flag('relook') });   // Look aus Logo/Fotos (wird zwischengespeichert: look.json)
  const decisions = decide({ dir, brief, type: opt('type') });
  const site = build({ dir, decisions });
  const qaReport = test ? await qa({ dir, site }) : null;
  const vid = video ? await demoVideo({ dir, site }) : null;
  if (video && flag('reel')) await reel({ dir, site });
  writeCopy({ dir, decisions, demoUrl: opt('demo-url') });
  writeReport({ dir, decisions, brief, qaReport, video: vid });
  log('CEO', `Fertig. Bericht: ${path.relative(process.cwd(), path.join(dir, 'REPORT.md'))}`);
}

async function main() {
  if (cmd === 'new') {
    const target = pos[0];
    if (!target) throw new Error('Bitte Website oder Firmennamen angeben: node studio/run.mjs new https://firma.ch');
    const slug = slugify(opt('name') || target);
    const dir = projectDir(slug);
    fs.mkdirSync(dir, { recursive: true });
    log('CEO', `Neuer Auftrag: ${target} → studio/out/${slug}/`);
    const brief = await scout({ target, dir, name: opt('name'), type: opt('type'), city: opt('city') });
    await pipeline(dir, brief, { video: !flag('no-video'), test: !flag('no-qa') });
  } else if (cmd === 'build' || cmd === 'video') {
    const dir = projectDir(pos[0] || '');
    const brief = readJSON(path.join(dir, 'brief.json'));
    if (!brief) throw new Error(`Kein Kunde "${pos[0]}". Siehe: node studio/run.mjs list`);
    if (cmd === 'build') await pipeline(dir, brief, { video: flag('video'), test: !flag('no-qa') });
    else { const decisions = readJSON(path.join(dir, 'decisions.json')); await demoVideo({ dir, site: path.join(dir, 'site') }); writeCopy({ dir, decisions, demoUrl: opt('demo-url') }); }
  } else if (cmd === 'reel') {
    const dir = projectDir(pos[0] || '');
    if (!fs.existsSync(path.join(dir, 'site'))) throw new Error(`Keine Website für "${pos[0]}". Zuerst: node studio/run.mjs build ${pos[0] || '<kunde>'}`);
    await reel({ dir, site: path.join(dir, 'site') });
  } else if (cmd === 'serve') {
    const site = path.join(projectDir(pos[0] || ''), 'site');
    if (!fs.existsSync(site)) throw new Error(`Keine Website für "${pos[0]}".`);
    const { url } = await serve(site, Number(opt('port') || 5173));
    log('Studio', `Website läuft: ${url}  (Strg+C zum Beenden)`);
  } else if (cmd === 'list') {
    const out = path.join(STUDIO, 'out');
    for (const d of (fs.existsSync(out) ? fs.readdirSync(out) : []).filter((x) => !x.startsWith('_'))) {
      const dec = readJSON(path.join(out, d, 'decisions.json'), {});
      console.log(`${d.padEnd(32)} ${dec.kit || '-'}  ${dec.business?.name || ''}`);
    }
  } else {
    console.log(fs.readFileSync(new URL(import.meta.url)).toString().split('\n').slice(1, 12).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  }
}
main().catch((e) => { console.error(`\x1b[31m✗ ${e.message}\x1b[0m`); process.exit(1); });
