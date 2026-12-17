// Abteilung Coder: baut die fertige Website aus der Engine + decisions.json. Kein KI-Aufruf nötig.
import fs from 'node:fs';
import path from 'node:path';
import { log, ENGINE, copyDir } from './lib.mjs';

export function build({ dir, decisions }) {
  const site = path.join(dir, 'site');
  fs.rmSync(site, { recursive: true, force: true });
  copyDir(ENGINE, site);
  // Die grossen Figuren-Modelle (engine/models) nur mitnehmen, wenn die Seite sie auch benutzt
  if (decisions.scene?.figures !== 'glb') fs.rmSync(path.join(site, 'models'), { recursive: true, force: true });
  const assets = path.join(dir, 'assets');
  if (fs.existsSync(assets)) copyDir(assets, path.join(site, 'assets'));
  // SEO: Titel, Beschreibung, Vorschau (Open Graph) und strukturierte Daten direkt ins HTML
  const B = decisions.business;
  const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const TYPE = { barbershop: 'BarberShop', restaurant: 'Restaurant', hotel: 'Hotel', gym: 'ExerciseGym', retail: 'Store', office: 'ProfessionalService' }[decisions.kit] || 'LocalBusiness';
  const DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const [street, rest] = (B.address || '').split(/,\s*/);
  const ld = {
    '@context': 'https://schema.org', '@type': TYPE, name: B.name, description: B.tagline || undefined,
    telephone: B.phone || undefined, email: B.email || undefined, url: B.website || undefined,
    image: decisions.gallery?.[0]?.src || undefined, logo: B.logo || undefined,
    address: B.address ? { '@type': 'PostalAddress', streetAddress: street, postalCode: (rest || '').split(' ')[0], addressLocality: (rest || '').split(' ').slice(1).join(' ') || B.city, addressCountry: 'CH' } : undefined,
    openingHoursSpecification: Object.entries(B.hoursMachine || {}).map(([d, [o, c]]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: DAYN[d], opens: hm(o), closes: hm(c) })),
    sameAs: Object.values(B.social || {}),
  };
  const title = `${B.name}${B.city ? ` · ${B.city}` : ''}`;
  const desc = decisions.seo?.description || B.tagline || decisions.statement || '';
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:type" content="website">`,
    decisions.gallery?.[0] ? `<meta property="og:image" content="${esc(decisions.gallery[0].src)}">` : '',
    `<meta name="theme-color" content="${esc(decisions.palette.ink)}">`,
    B.logo ? `<link rel="icon" href="${esc(B.logo)}">` : '',
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n  ');
  const ip = path.join(site, 'index.html');
  let html = fs.readFileSync(ip, 'utf8')
    .replace('<title>Laden …</title>\n  <meta name="description" content="">', head)
    .replace('<html lang="de">', `<html lang="${esc(decisions.lang || 'de')}">`);
  fs.writeFileSync(ip, html);
  fs.writeFileSync(path.join(site, 'config.js'), `// Automatisch erzeugt von der Studio-Engine. Ändern über overrides.json, dann neu bauen.\nwindow.CONFIG = ${JSON.stringify(decisions, null, 2)};\n`);
  log('Coder', `Website gebaut: ${path.relative(process.cwd(), site)}/index.html`);
  return site;
}
