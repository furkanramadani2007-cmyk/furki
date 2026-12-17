// Art Director: liest den Look einer Firma aus ihren echten Fotos und dem Logo (Farben, hell/dunkel, warm/kühl)
// und schreibt ihn nach out/<kunde>/look.json. Der CEO (ceo.mjs) benutzt das beim Entscheiden.
// Läuft im Browser (Canvas), darum braucht es keine zusätzlichen Pakete – nur das vorhandene Playwright.
import fs from 'node:fs';
import path from 'node:path';
import { log, readJSON, writeJSON } from './lib.mjs';
import { loadPlaywright } from './qa.mjs';

// Läuft im Browser: pro Bild Helligkeit, Wärme und die zwei stärksten Farbtöne.
async function inBrowser(imgs) {
  const out = [];
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d', { willReadFrequently: true });
  for (const im of imgs) {
    const bmp = await createImageBitmap(await (await fetch(`data:${im.mime};base64,${im.b64}`)).blob());
    const k = 96 / Math.max(bmp.width, bmp.height);
    c.width = Math.max(8, Math.round(bmp.width * k)); c.height = Math.max(8, Math.round(bmp.height * k));
    ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(bmp, 0, 0, c.width, c.height);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let n = 0, luma = 0, warm = 0, colorful = 0;
    const bins = Array.from({ length: 36 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue;                                   // transparent (Logo): ignorieren
      const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dl = mx - mn;
      n++; luma += 0.2126 * r + 0.7152 * g + 0.0722 * b; warm += r - b;
      const s = dl === 0 ? 0 : dl / (1 - Math.abs(2 * l - 1));
      if (s < 0.28 || l < 0.14 || l > 0.88) continue;                 // Grau, fast Schwarz/Weiss zählt nicht als Markenfarbe
      let h = dl === 0 ? 0 : mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4;
      h = ((h * 60) + 360) % 360;
      const w = s * (1 - Math.abs(2 * l - 1)) + 0.05, bin = bins[Math.floor(h / 10) % 36];
      bin.w += w; bin.r += r * w; bin.g += g * w; bin.b += b * w; colorful++;
    }
    // Nachbarbins zusammenfassen (±10°) und die zwei stärksten, mindestens 50° auseinander
    const sm = bins.map((_, i) => { const a = [bins[(i + 35) % 36], bins[i], bins[(i + 1) % 36]]; return { i, w: a.reduce((x, y) => x + y.w, 0), r: a.reduce((x, y) => x + y.r, 0), g: a.reduce((x, y) => x + y.g, 0), b: a.reduce((x, y) => x + y.b, 0) }; }).sort((a, b) => b.w - a.w);
    const pick = [];
    for (const s of sm) {
      if (!s.w) break;
      if (pick.every((p) => { const dd = Math.abs(p.i - s.i); return Math.min(dd, 36 - dd) * 10 >= 50; })) pick.push(s);
      if (pick.length === 2) break;
    }
    const hex = (s) => '#' + [s.r, s.g, s.b].map((v) => Math.round(v / s.w * 255).toString(16).padStart(2, '0')).join('');
    out.push({ name: im.name, luma: n ? luma / n : 0, warm: n ? warm / n : 0, colorful: n ? colorful / n : 0, accents: pick.map((s) => ({ hex: hex(s), w: s.w })) });
  }
  return out;
}

const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

export async function analyseLook({ dir, brief, force = false }) {
  const cache = path.join(dir, 'look.json');
  if (!force && fs.existsSync(cache)) return readJSON(cache);
  const files = [...(brief.logo ? [brief.logo] : []), ...(brief.images || [])].map((f) => path.join(dir, f)).filter((f) => fs.existsSync(f) && MIME[path.extname(f).toLowerCase()]);
  if (!files.length) { log('Design', 'Keine Fotos/Logo vorhanden – Look kommt aus den Branchen-Vorgaben.'); return null; }
  const chromium = await loadPlaywright();
  if (!chromium) { log('Design', 'Playwright fehlt – Bildanalyse übersprungen.'); return null; }
  const b = await chromium.launch();
  let res;
  try {
    const p = await b.newPage();
    await p.goto('about:blank');
    const imgs = files.map((f) => ({ name: path.basename(f), mime: MIME[path.extname(f).toLowerCase()], b64: fs.readFileSync(f).toString('base64') }));
    res = await p.evaluate(inBrowser, imgs);
  } finally { await b.close(); }

  const logo = res.find((r) => /^logo\./i.test(r.name));
  const photos = res.filter((r) => r !== logo);
  const avg = (k) => (photos.length ? photos.reduce((s, r) => s + r[k], 0) / photos.length : 0);
  // Gewichtete Farbstimmen: Logo zählt dreifach (das ist die echte Markenfarbe), Fotos nach Anteil bunter Pixel
  const hue = (hex) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); const mx = Math.max(...v), mn = Math.min(...v), d = mx - mn; if (!d) return 0; const h = mx === v[0] ? ((v[1] - v[2]) / d) % 6 : mx === v[1] ? (v[2] - v[0]) / d + 2 : (v[0] - v[1]) / d + 4; return (h * 60 + 360) % 360; };
  const votes = [];
  if (logo) logo.accents.forEach((a, i) => votes.push({ hex: a.hex, w: (i ? 1.2 : 3) * Math.max(0.2, logo.colorful), src: 'logo' }));
  // Haut, Holz und Leder (Orange-Braun, 10–45°) sind auf Fotos fast immer da, aber selten die Markenfarbe → schwächer zählen
  photos.forEach((r) => r.accents.forEach((a, i) => { const h = hue(a.hex); votes.push({ hex: a.hex, w: (i ? 0.4 : 1) * r.colorful * (h >= 10 && h <= 45 ? 0.35 : 1), src: 'fotos' }); }));
  const groups = [];
  votes.forEach((v) => { const h = hue(v.hex); const g = groups.find((x) => { const dd = Math.abs(x.h - h); return Math.min(dd, 360 - dd) < 25; }); if (g) { g.w += v.w; g.items.push(v); } else groups.push({ h, w: v.w, items: [v] }); });
  groups.sort((a, b) => b.w - a.w);
  const best = (g) => g.items.sort((a, b) => b.w - a.w)[0];
  const look = {
    luma: +avg('luma').toFixed(3),                       // 0 dunkel … 1 hell
    warm: +avg('warm').toFixed(3),                       // >0 warm (rötlich), <0 kühl (bläulich)
    brand: groups[0] ? best(groups[0]).hex : null,
    brandSource: groups[0] ? best(groups[0]).src : null,
    accent2: groups[1] && groups[1].w >= groups[0].w * 0.35 ? best(groups[1]).hex : null,
    analysed: res.map((r) => r.name),
  };
  writeJSON(cache, look);
  log('Design', `Look aus ${res.length} Bild(ern): ${look.luma > 0.55 ? 'hell' : look.luma < 0.35 ? 'dunkel' : 'mittel'}, ${look.warm > 0.04 ? 'warm' : look.warm < -0.04 ? 'kühl' : 'neutral'}, Markenfarbe ${look.brand || '–'} (${look.brandSource || 'keine'})${look.accent2 ? `, zweite Farbe ${look.accent2}` : ''}`);
  return look;
}
