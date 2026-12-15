// Abteilung Marketing: Demo-Video, E-Mail-Entwurf, Social-Post und Bericht. Verschickt nichts.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { log, which } from './lib.mjs';
import { serve } from './serve.mjs';
import { loadPlaywright, LAUNCH } from './qa.mjs';

export async function demoVideo({ dir, site, zones = 3 }) {
  const chromium = await loadPlaywright();
  if (!chromium) { log('Marketing', 'Playwright fehlt – kein Video.'); return null; }
  const vdir = path.join(dir, 'video-tmp'); fs.rmSync(vdir, { recursive: true, force: true });
  const { srv, url } = await serve(site);
  const b = await chromium.launch(LAUNCH);
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, recordVideo: { dir: vdir, size: { width: 390, height: 844 } } });
  const p = await ctx.newPage();
  const idle = () => p.waitForFunction(() => window.__studio && !window.__studio.busy, null, { timeout: 120000 });
  try {
    await p.goto(url, { waitUntil: 'networkidle' }); await idle(); await p.waitForTimeout(3000);
    for (let i = 0; i < zones; i++) {
      await p.evaluate((k) => (k === 0 ? document.querySelector('#chips button') : document.querySelector('#panelNext')).click(), i);
      await p.waitForTimeout(400); await idle(); await p.waitForTimeout(3500);
    }
    await p.evaluate(() => document.querySelector('#panelClose').click()); await p.waitForTimeout(400); await idle();
    const H = await p.evaluate(() => document.body.scrollHeight - innerHeight);
    for (let y = 0; y <= H; y += 22) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(16); }
    await p.waitForTimeout(1200);
  } finally { await ctx.close(); await b.close(); srv.close(); }
  const webm = fs.readdirSync(vdir).find((f) => f.endsWith('.webm'));
  const out = path.join(dir, 'demo.mp4');
  if (webm && which('ffmpeg')) {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(vdir, webm), '-vf', 'scale=780:1688:flags=lanczos,setpts=PTS/1.4', '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-movflags', '+faststart', '-an', out]);
    fs.rmSync(vdir, { recursive: true, force: true });
    log('Marketing', `Demo-Video: ${path.relative(process.cwd(), out)}`);
    return out;
  }
  const keep = path.join(dir, 'demo.webm'); if (webm) fs.renameSync(path.join(vdir, webm), keep);
  log('Marketing', `Demo-Video als WebM (ffmpeg fehlt): ${path.relative(process.cwd(), keep)}`);
  return keep;
}

// Reel/Short im Hochformat 1080×1920: automatischer Rundflug mit grossen Einblendungen
export async function reel({ dir, site }) {
  const chromium = await loadPlaywright();
  if (!chromium) { log('Marketing', 'Playwright fehlt – kein Reel.'); return null; }
  const vdir = path.join(dir, 'video-tmp'); fs.rmSync(vdir, { recursive: true, force: true });
  const { srv, url } = await serve(site);
  const b = await chromium.launch(LAUNCH);
  const size = { width: 432, height: 768 };
  const ctx = await b.newContext({ viewport: size, isMobile: true, hasTouch: true, recordVideo: { dir: vdir, size } });
  const p = await ctx.newPage();
  try {
    await p.goto(url + '?reel', { waitUntil: 'networkidle' });
    await p.waitForFunction(() => window.__reelDone === true, null, { timeout: 300000, polling: 500 });
  } finally { await ctx.close(); await b.close(); srv.close(); }
  const webm = fs.readdirSync(vdir).find((f) => f.endsWith('.webm'));
  const out = path.join(dir, 'reel.mp4');
  if (webm && which('ffmpeg')) {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '1.0', '-i', path.join(vdir, webm), '-vf', 'scale=1080:1920:flags=lanczos', '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '21', '-movflags', '+faststart', '-an', out]);
    fs.rmSync(vdir, { recursive: true, force: true });
    log('Marketing', `Reel (9:16): ${path.relative(process.cwd(), out)}`);
    return out;
  }
  log('Marketing', 'ffmpeg fehlt – Reel bleibt als WebM im Ordner video-tmp.');
  return null;
}

export function writeCopy({ dir, decisions, demoUrl }) {
  const B = decisions.business;
  const zones = decisions.zones.map((z) => z.title);
  const nServices = decisions.services.reduce((n, g) => n + g.items.filter((i) => i.price).length, 0);
  const place = { hotel: ['Ihr Hotel', 'Haus'], restaurant: ['Ihr Restaurant', 'Lokal'], gym: ['Ihr Studio', 'Studio'], retail: ['Ihr Laden', 'Geschäft'], barbershop: ['Ihr Barbershop', 'Shop'], office: ['Ihr Büro', 'Büro'] }[decisions.kit] || ['Ihr Geschäft', 'Geschäft'];
  const link = demoUrl || '[Link zur Demo einfügen]';
  const email = `# E-Mail-Entwurf an ${B.name}

**An:** ${B.email || '[E-Mail-Adresse von der Website/Impressum]'}
**Betreff:** ${place[0]} in 3D – eine Idee für ${B.name}

Guten Tag${B.name ? ` liebes Team von ${B.name}` : ''}

ich habe mir Ihre Website angeschaut und daraus eine kleine Demo gebaut: Ihr ${place[1]} als begehbares 3D-Modell, in dem man sich per Klick umschaut – ${zones.slice(0, 3).join(', ')} und mehr. Ihre ${nServices ? `${nServices} Angebote mit Preisen` : 'Angebote'}${B.hours?.length ? ', die Öffnungszeiten' : ''} und Ihre Kontaktdaten sind schon eingebaut.

Hier können Sie sich die Demo ansehen: ${link}

Warum das für Sie interessant sein kann:
- Besucher verstehen in Sekunden, was es bei Ihnen gibt – auch auf dem Handy.
- Die Seite fällt auf und wird gerne geteilt (Instagram, WhatsApp).
- Alles bleibt pflegeleicht: Preise und Zeiten lassen sich jederzeit anpassen.

Wenn es Ihnen gefällt, zeige ich Ihnen gerne in 15 Minuten, wie es live aussehen würde. Passt Ihnen ein kurzer Anruf diese oder nächste Woche?

Freundliche Grüsse
[Dein Name]
[Telefon] · [Website]

---
*Hinweis: Die Demo ist ein unverbindlicher Entwurf und nicht öffentlich. Inhalte und Bilder stammen von Ihrer Website.*
`;
  const social = `# Social-Post (Instagram/TikTok) – Entwurf

${B.name} – mal anders 👀
Wir haben ${B.city ? `einen Laden in ${B.city}` : 'einen Laden'} in 3D nachgebaut: ${zones.slice(0, 4).join(' · ')}.
Tippen, reinzoomen, umschauen.

#webdesign #3d #${(B.city || 'schweiz').toLowerCase().replace(/\s+/g, '')} #${decisions.kit} #smallbusiness

(Nur posten, wenn ${B.name} zugestimmt hat.)
`;
  const placeEn = { hotel: 'hotel', restaurant: 'restaurant', gym: 'studio', retail: 'shop', barbershop: 'barbershop', office: 'office' }[decisions.kit] || 'business';
  const emailEn = `# Email draft to ${B.name}

**To:** ${B.email || '[email address from the website/imprint]'}
**Subject:** Your ${placeEn} in 3D – an idea for ${B.name}

Hello ${B.name} team,

I had a look at your website and built a small demo from it: your ${placeEn} as a walkable 3D model where visitors look around with a tap – ${zones.slice(0, 3).join(', ')} and more. Your ${nServices ? `${nServices} offers with prices` : 'offers'}${B.hours?.length ? ', opening hours' : ''} and contact details are already included.

You can see the demo here: ${demoUrl || '[insert demo link]'}

Why this could be interesting for you:
- Visitors understand in seconds what you offer – on their phone too.
- The page stands out and gets shared (Instagram, WhatsApp).
- Easy to maintain: prices and hours can be changed at any time.

If you like it, I'd be happy to show you in 15 minutes how it would look live. Would a short call this week or next suit you?

Kind regards
[Your name]
[Phone] · [Website]

---
*Note: the demo is a non-binding draft and not public. Content and images are taken from your website.*
`;
  fs.writeFileSync(path.join(dir, 'email.md'), decisions.lang === 'en' ? emailEn : email);
  fs.writeFileSync(path.join(dir, 'social.md'), social);
  log('Marketing', 'E-Mail-Entwurf und Social-Post geschrieben (nichts verschickt).');
}

export function writeReport({ dir, decisions, brief, qaReport, video }) {
  const r = `# Bericht: ${decisions.business.name}

| Abteilung | Ergebnis |
|---|---|
| Scout | ${brief.source ? `${brief.pages?.length || 1} Seiten gelesen` : 'ohne Website'} · ${brief.services?.length || 0} Leistungen · ${brief.hours?.length || 0} Zeiten-Zeilen · ${brief.images?.length || 0} Bilder |
| CEO | Branche **${decisions.kit}** · Zonen: ${decisions.zones.map((z) => z.title).join(', ')} |
| Design | Farben ${decisions.palette.royal} / ${decisions.palette.gold} · Schrift ${decisions.fonts.display.split(',')[0]} |
| Coder | \`site/index.html\` |
| QA | ${qaReport ? (qaReport.ok ? 'OK' : 'Probleme: siehe qa.json') : 'übersprungen'} |
| Marketing | ${video ? path.basename(video) : 'kein Video'}${fs.existsSync(path.join(dir, 'reel.mp4')) ? ' · reel.mp4' : ''} · email.md · social.md |

**Anschauen:** \`node studio/run.mjs serve ${path.basename(dir)}\` und den angezeigten Link öffnen.
**Ändern:** Werte in \`overrides.json\` eintragen (z. B. Branche, Texte, Farben), dann \`node studio/run.mjs build ${path.basename(dir)}\`.
`;
  fs.writeFileSync(path.join(dir, 'REPORT.md'), r);
}
