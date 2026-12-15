// Prüft die Recherche gegen lokale Beispiel-Websites (tools/fixtures).
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { scout } from '../departments/scout.mjs';
import { detectIndustry } from '../departments/ceo.mjs';

// lokaler Testserver: nie über einen Proxy
for (const k of ['NO_PROXY', 'no_proxy']) process.env[k] = [process.env[k], '127.0.0.1', 'localhost'].filter(Boolean).join(',');

// Server in eigenem Prozess (der Download blockiert diesen Prozess)
const srv = spawn(process.execPath, ['-e', "import('./departments/serve.mjs').then(async (m) => { const r = await m.serve(process.argv[1], 0); console.log(r.url); })", path.resolve('tools/fixtures')], { stdio: ['ignore', 'pipe', 'inherit'] });
const url = await new Promise((res) => srv.stdout.once('data', (d) => res(d.toString().trim())));
const exp = { 'restaurant.html': 'restaurant', 'hotel.html': 'hotel', 'gym.html': 'gym' };
let bad = 0;
for (const [f, kit] of Object.entries(exp)) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scout-'));
  const b = await scout({ target: url + f, dir });
  const det = detectIndustry([b.name, b.title, b.description, b.headings.join(' '), b.textSample].join(' ')).kit;
  const res = { name: b.name, phone: b.phone, email: b.email, address: b.address, hours: b.hours.map((h) => `${h.days}=${h.time}[${h.dayIdx}]`), services: b.services.map((s) => `${s.group}/${s.name}=${s.price}`), theme: b.themeColor, kit: det };
  if (det !== kit) bad++;
  console.log(f, JSON.stringify(res, null, 1));
}
srv.kill();
console.log(bad ? `${bad} falsch erkannt` : 'Branchen richtig erkannt');
