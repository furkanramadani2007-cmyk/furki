// Selbsttest: baut für jede Branche eine Beispiel-Firma (mit Preisen, Zeiten, Texten) und prüft sie im Browser.
//   node studio/tools/selftest.mjs            alle Branchen
//   node studio/tools/selftest.mjs hotel gym  nur diese
import fs from 'node:fs';
import path from 'node:path';
import { STUDIO, writeJSON } from '../departments/lib.mjs';
import { decide } from '../departments/ceo.mjs';
import { build } from '../departments/coder.mjs';
import { qa } from '../departments/qa.mjs';
import { KITS } from '../engine/kits.js';

const SAMPLE = {
  barbershop: [['Haare', 'Fade Cut', '39'], ['Haare', 'Klassischer Haarschnitt', '35'], ['Bart', 'Bart Konturen', '26'], ['Bart', 'Nassrasur', '23']],
  restaurant: [['Pizza', 'Margherita', 'CHF 18.50'], ['Pasta', 'Spaghetti Carbonara', 'CHF 22'], ['Getränke', 'Espresso', 'CHF 4.20'], ['Getränke', 'Hauswein 1 dl', 'CHF 7']],
  hotel: [['Zimmer', 'Einzelzimmer pro Nacht', 'ab CHF 120'], ['Zimmer', 'Doppelzimmer pro Nacht', 'ab CHF 180'], ['Extras', 'Frühstück', 'CHF 25'], ['Extras', 'Parking', 'CHF 15']],
  gym: [['Abos', 'Monatsabo', 'CHF 79'], ['Abos', 'Jahresabo', 'CHF 690'], ['Kurse', 'Yoga Kurs', 'CHF 25'], ['Training', 'Personal Training', 'CHF 120']],
  retail: [['Sortiment', 'Blumenstrauss klein', 'CHF 29'], ['Sortiment', 'Blumenstrauss gross', 'CHF 59'], ['Service', 'Lieferung', 'CHF 12'], ['Neu', 'Trockenblumen', 'ab CHF 19']],
  office: [['Leistungen', 'Steuererklärung', 'ab CHF 180'], ['Leistungen', 'Buchhaltung pro Monat', 'ab CHF 250'], ['Beratung', 'Erstgespräch', 'gratis']],
};
const kits = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(KITS);
let fail = 0;
for (const kit of kits) {
  const dir = path.join(STUDIO, 'out', `_selftest-${kit}`);
  fs.rmSync(dir, { recursive: true, force: true });
  const brief = {
    source: null, name: `Test ${KITS[kit].label.split(' /')[0]}`, city: 'Wetzikon', lang: 'de', type: kit,
    address: 'Bahnhofstrasse 1, 8620 Wetzikon', phone: '044 000 00 00', email: 'info@example.ch',
    hours: [{ days: 'Montag – Freitag', time: '09:00 – 18:30', dayIdx: [1, 2, 3, 4, 5] }, { days: 'Samstag', time: '09:00 – 16:00', dayIdx: [6] }],
    hoursMachine: { 1: [540, 1110], 2: [540, 1110], 3: [540, 1110], 4: [540, 1110], 5: [540, 1110], 6: [540, 960] },
    services: SAMPLE[kit].map(([group, name, price]) => ({ group, name, price, note: '' })),
    about: ['Seit vielen Jahren sind wir in Wetzikon für unsere Kundschaft da. Persönlich, ehrlich und mit viel Liebe zum Detail – das ist unser Anspruch an jeden Tag.'],
    images: [], colors: [], social: { instagram: 'https://www.instagram.com/example' },
  };
  writeJSON(path.join(dir, 'brief.json'), brief);
  const d = decide({ dir, brief, type: kit });
  const site = build({ dir, decisions: d });
  const r = await qa({ dir, site });
  const ok = r && r.ok && r.checks.mobilePanel && r.checks.desktopHotspots === 6;
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${kit.padEnd(11)} ${JSON.stringify(r?.checks)} ${(r?.errors || []).slice(0, 2).join(' | ')}`);
}
console.log(fail ? `\n${fail} Branche(n) mit Problemen.` : '\nAlle Branchen in Ordnung.');
process.exit(fail ? 1 : 0);
