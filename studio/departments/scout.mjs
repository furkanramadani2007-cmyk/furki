// Abteilung Recherche (Scout): liest eine Website und schreibt brief.json – ohne KI, nur Regeln.
import fs from 'node:fs';
import path from 'node:path';
import { log, fetchText, fetchFile, writeJSON } from './lib.mjs';

const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&rsquo;|&lsquo;/g, "'")
  .replace(/&ndash;|&#8211;/g, '–').replace(/&mdash;|&#8212;/g, '—').replace(/&#8220;|&#8221;|&ldquo;|&rdquo;|&#8222;|&bdquo;/g, '"')
  .replace(/&uuml;/g, 'ü').replace(/&ouml;/g, 'ö').replace(/&auml;/g, 'ä').replace(/&Uuml;/g, 'Ü').replace(/&Ouml;/g, 'Ö').replace(/&Auml;/g, 'Ä').replace(/&szlig;/g, 'ß')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
const meta = (html, re) => { const m = html.match(re); return m ? decode(m[1]).trim() : ''; };

function textLines(html) {
  const body = html.replace(/<(script|style|noscript|svg|template)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h[1-6]|tr|td|th|section|article|span|a|dt|dd|button|label|figcaption)>/gi, '\n');
  return decode(body.replace(/<[^>]+>/g, ' ')).split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter((l) => l && l.length < 400);
}
function headings(html) {
  return [...html.matchAll(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/gi)].map((m) => decode(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()).filter(Boolean);
}
const abs = (u, base) => { try { return new URL(decode(u), base).href; } catch { return null; } };

const DAYS = [['so', 'sonntag', 'sun', 'sunday'], ['mo', 'montag', 'mon', 'monday'], ['di', 'dienstag', 'tue', 'tuesday'], ['mi', 'mittwoch', 'wed', 'wednesday'], ['do', 'donnerstag', 'thu', 'thursday'], ['fr', 'freitag', 'fri', 'friday'], ['sa', 'samstag', 'sat', 'saturday']];
const dayIndex = (w) => { w = w.toLowerCase().replace(/\.$/, ''); return DAYS.findIndex((d) => d.includes(w)); };
const DAY_RE = /\b(mo(?:ntag)?|di(?:enstag)?|mi(?:ttwoch)?|do(?:nnerstag)?|fr(?:eitag)?|sa(?:mstag)?|so(?:nntag)?|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\.?\b/gi;
const TIME_RE = /(\d{1,2})[:.](\d{2})\s*(?:uhr)?\s*[-–—bis]+\s*(\d{1,2})[:.](\d{2})/i;

function parseHours(lines) {
  const out = [], machine = {};
  lines.forEach((l, i) => {
    const days = [...l.matchAll(DAY_RE)].map((m) => dayIndex(m[1])).filter((d) => d >= 0);
    if (!days.length) return;
    let tm = l.match(TIME_RE) || (lines[i + 1] || '').match(TIME_RE);
    const closed = /geschlossen|closed|ruhetag/i.test(l);
    if (!tm && !closed) return;
    let idx = days;
    if (days.length === 2 && /[-–—]|bis/.test(l.split(TIME_RE)[0] || l)) { idx = []; for (let d = days[0]; ; d = (d + 1) % 7) { idx.push(d); if (d === days[1] || idx.length > 7) break; } }
    const label = l.split(/:\s|\s{2,}/)[0].replace(TIME_RE, '').trim() || l;
    const time = closed ? 'Geschlossen' : `${tm[1].padStart(2, '0')}:${tm[2]} – ${tm[3].padStart(2, '0')}:${tm[4]}`;
    if (out.some((o) => o.days === label && o.time === time)) return;
    out.push({ days: label.replace(/:$/, ''), time, dayIdx: idx });
    if (!closed) idx.forEach((d) => { machine[d] = [+tm[1] * 60 + +tm[2], +tm[3] * 60 + +tm[4]]; });
  });
  return { hours: out.slice(0, 8), hoursMachine: machine };
}

const PRICE_ONLY = /^(?:(?:ab|from|von|je|pro)\s*)?(?:(?:chf|fr\.?|€|eur|\$)\s*)?(?:\d{1,4}(?:[.,]\d{1,2}|\.-|,-)?(?:\s*(?:chf|fr\.?|€|eur|\.-|,-))?|gratis|kostenlos|free|inklusive|inkl\.)$/i;
const PRICE_TAIL = /^(.{3,70}?)\s*[.\s·:–—-]*\s*((?:ab\s*)?(?:chf|fr\.?|€|eur|\$)\s*\d{1,4}(?:[.,]\d{1,2})?|\d{1,4}(?:[.,]\d{1,2})?\s*(?:chf|fr\.?|€|eur|\.-|,-))$/i;
function parseServices(lines, heads) {
  const items = []; let group = '';
  const headSet = new Set(heads.map((h) => h.toLowerCase()));
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const next = lines[i + 1] || '';
    if (headSet.has(l.toLowerCase()) && !/\d/.test(l) && l.length < 40 && !PRICE_ONLY.test(next)) { group = l; continue; }
    let m;
    if (!/\d{3,}/.test(l) && l.length > 2 && l.length < 70 && !PRICE_ONLY.test(l) && (m = next.match(PRICE_ONLY)) && !DAY_RE.test(l)) {
      DAY_RE.lastIndex = 0;
      const note = lines[i + 2] && /^\(.*\)$/.test(lines[i + 2]) ? lines[i + 2] : '';
      const nm = /^\(.*\)$/.test(l) && lines[i - 1] && !PRICE_ONLY.test(lines[i - 1]) ? `${lines[i - 1]} ${l}` : l;
      items.push({ group, name: nm, price: next.replace(/\s+/g, ' '), note }); i++; continue;
    }
    DAY_RE.lastIndex = 0;
    if ((m = l.match(PRICE_TAIL)) && !/tel|phone|\+\d/i.test(l)) items.push({ group, name: m[1].trim(), price: m[2].trim(), note: '' });
  }
  const seen = new Set();
  return items.filter((it) => { const k = it.name.toLowerCase(); if (seen.has(k) || /copyright|©|\d{4}\s*•/i.test(it.name)) return false; seen.add(k); return true; }).slice(0, 40);
}

function colorsFrom(css) {
  const cnt = {};
  for (const m of css.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)) {
    let h = m[1].toLowerCase(); if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, s = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1));
    if (s < 0.22 || l < 0.08 || l > 0.92) continue;
    cnt['#' + h] = (cnt['#' + h] || 0) + 1;
  }
  return Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([c]) => c).slice(0, 5);
}

export async function scout({ target, dir, name, type, city }) {
  const brief = { source: target || null, fetchedAt: new Date().toISOString(), name: name || '', type: type || '', city: city || '', lang: 'de', pages: [] };
  const assets = path.join(dir, 'assets');
  if (!target || !/^https?:\/\//.test(target)) {
    log('Scout', `Keine Website – Brief nur aus Angaben (${name || target}).`);
    brief.name ||= target || 'Neue Firma';
    writeJSON(path.join(dir, 'brief.json'), brief);
    return brief;
  }
  log('Scout', `Lese ${target}`);
  let html;
  try { html = fetchText(target); } catch (e) { throw new Error(`Website nicht erreichbar (${target}). In der Cloud: Host freigeben. Lokal: Internet prüfen. ${e.message}`); }
  const pages = [{ url: target, html }];
  const KEY = /(preis|price|tarif|menu|menü|speisekarte|karte|leistung|service|angebot|zimmer|room|über|ueber|about|team|geschichte|story|kontakt|contact|öffnung|hours|kurse|classes|shop|produkte)/i;
  const links = [...html.matchAll(/<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)]
    .map((m) => ({ url: abs(m[1], target), text: decode(m[2].replace(/<[^>]+>/g, ' ')).trim() }))
    .filter((l) => l.url && new URL(l.url).host === new URL(target).host && (KEY.test(l.text) || KEY.test(l.url)) && !/\.(jpg|png|pdf|webp|svg)$/i.test(l.url));
  const uniq = [...new Map(links.map((l) => [l.url.replace(/\/$/, ''), l])).values()].filter((l) => l.url.replace(/\/$/, '') !== target.replace(/\/$/, '')).slice(0, 5);
  for (const l of uniq) { try { pages.push({ url: l.url, html: fetchText(l.url) }); log('Scout', `+ Unterseite ${l.url}`); } catch { /* weiter */ } }

  const all = pages.map((p) => p.html).join('\n');
  brief.pages = pages.map((p) => p.url);
  brief.lang = (html.match(/<html[^>]*lang=["']([a-z]{2})/i) || [])[1] || 'de';
  brief.title = meta(html, /<title>([\s\S]*?)<\/title>/i);
  brief.description = meta(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i) || meta(html, /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)/i);
  // Beschreibung aufräumen: Zeilenumbrüche, doppelte Teile, abgeschnittene Wörter
  {
    const parts = [...new Set(brief.description.split(/\n+|\s{2,}/).map((x) => x.trim()).filter(Boolean))];
    let d = parts.join(' ').replace(/\s+/g, ' ').trim();
    if (d.length > 160 || !/[.!?]$/.test(d)) { const cut = d.slice(0, 160); const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? ')); d = end > 40 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + (d.length > 160 ? ' …' : ''); }
    brief.description = d;
  }
  brief.name ||= meta(html, /<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']*)/i) || brief.title.split(/\s[-|–·]\s/).filter(Boolean).sort((a, b) => a.length - b.length)[0] || brief.title;
  brief.name = brief.name.replace(/^(home|startseite|willkommen)\s*[-|–·]\s*/i, '').trim();
  const lines = pages.flatMap((p) => textLines(p.html));
  const heads = pages.flatMap((p) => headings(p.html));
  brief.headings = [...new Set(heads)].slice(0, 30);
  brief.phone = (all.match(/href=["']tel:([^"']+)/i) || [])[1] || (lines.join(' ').match(/(\+?\d{2,3}[\s/]?\d{2,3}[\s/]?\d{3}[\s/]?\d{2}[\s/]?\d{2})/) || [])[1] || '';
  brief.phone = decode(brief.phone).trim();
  // Schweizer/deutsche Nummern lesbar machen: 0449303230 → 044 930 32 30, +41449303230 → +41 44 930 32 30
  const digits = brief.phone.replace(/[^\d+]/g, '');
  if (/^0\d{9}$/.test(digits)) brief.phone = digits.replace(/^(\d{3})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4');
  else if (/^\+41\d{9}$/.test(digits)) brief.phone = digits.replace(/^\+41(\d{2})(\d{3})(\d{2})(\d{2})$/, '+41 $1 $2 $3 $4');
  brief.email = (all.match(/mailto:([^"'?]+)/i) || [])[1] || (lines.join(' ').match(/[\w.+-]+@[\w-]+\.[\w.]+/) || [])[0] || '';
  const addr = lines.join('\n').match(/([A-ZÄÖÜ][\wäöüÄÖÜß.\- ]{2,40}(?:strasse|straße|str\.|gasse|weg|platz|allee|ring|street|road|avenue)\s*\d+[a-z]?)\s*[,\n]\s*((?:CH-|D-|A-)?\d{4,5})\s+([A-ZÄÖÜ][\wäöüß\- ]{2,30})/);
  if (addr) { brief.address = `${addr[1].trim()}, ${addr[2]} ${addr[3].trim()}`; brief.city ||= addr[3].trim(); }
  Object.assign(brief, parseHours(lines));
  brief.services = parseServices(lines, heads);
  brief.about = [...new Set(lines.filter((l) => l.length > 110 && !/cookie|datenschutz|copyright|javascript/i.test(l)))].slice(0, 6);
  brief.social = {};
  for (const [k, re] of [['instagram', /https?:\/\/(?:www\.)?instagram\.com\/[\w.\-/]+/i], ['tiktok', /https?:\/\/(?:www\.)?tiktok\.com\/@[\w.\-]+/i], ['facebook', /https?:\/\/(?:www\.)?facebook\.com\/[\w.\-/]+/i]]) { const m = all.match(re); if (m) brief.social[k] = m[0]; }
  brief.themeColor = meta(html, /<meta[^>]+name=["']theme-color["'][^>]+content=["']([^"']*)/i);
  let css = all.match(/<style[^>]*>([\s\S]*?)<\/style>/gi)?.join('\n') || '';
  const sheets = [...html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)/gi)].map((m) => abs(m[1], target)).filter(Boolean).slice(0, 3);
  for (const s of sheets) { try { css += fetchText(s, 15); } catch { /* egal */ } }
  // Nur echte Markenfarben: CSS-Variablen wie --primary/--brand/--accent oder theme-color. Theme-Standardfarben werden ignoriert.
  const vars = [...css.matchAll(/--[\w-]*(?:primary|brand|accent|main|theme|corporate)[\w-]*\s*:\s*(#[0-9a-f]{3,6})\b/gi)].map((m) => m[1]).join(' ');
  brief.colors = colorsFrom(`${vars} ${brief.themeColor || ''}`);
  // Schriften der Website: Google-Fonts-Links und die Schrift der Überschriften (h1–h3) im CSS
  {
    const google = [...all.matchAll(/fonts\.googleapis\.com\/css2?\?([^"'>\s]+)/gi)].flatMap((m) => [...m[1].matchAll(/family=([^:&;"]+)/g)].map((f) => decodeURIComponent(f[1].replace(/\+/g, ' '))));
    const first = (v) => ((v.match(/^\s*["']?([^,"';]+)/) || [])[1] || '').trim();
    const heading = first((css.match(/(?:^|[}\s,])h[1-3]\b[^{}]*\{[^}]*?font-family\s*:\s*([^;}]+)/i) || [])[1] || '');
    brief.fonts = { google: [...new Set(google)].slice(0, 6), heading: /^(inherit|sans-serif|serif|system-ui)$/i.test(heading) ? '' : heading };
  }

  // Bilder (grösste zuerst nach Dateiname-Heuristik), Logo
  const imgs = [...new Set([...all.matchAll(/<img[^>]+(?:src|data-src)=["']([^"']+\.(?:jpe?g|png|webp))[^"']*["'][^>]*>/gi)].map((m) => abs(m[1], target)).filter(Boolean))];
  const logo = imgs.find((u) => /logo/i.test(u));
  const photos = imgs.filter((u) => !/logo|icon|favicon|avatar|sprite|placeholder|-\d{2,3}x\d{2,3}\./i.test(u)).slice(0, 8);
  brief.images = []; let n = 0;
  for (const u of photos) { try { const f = fetchFile(u, path.join(assets, `photo${++n}${path.extname(new URL(u).pathname).toLowerCase() || '.jpg'}`)); if (fs.statSync(f).size > 15000) brief.images.push(path.relative(dir, f)); else fs.unlinkSync(f); } catch { /* weiter */ } }
  if (logo) { try { brief.logo = path.relative(dir, fetchFile(logo, path.join(assets, `logo${path.extname(new URL(logo).pathname) || '.png'}`))); } catch { /* egal */ } }
  brief.textSample = lines.join(' ').slice(0, 6000);
  writeJSON(path.join(dir, 'brief.json'), brief);
  log('Scout', `Gefunden: ${brief.services.length} Leistungen/Preise, ${brief.hours.length} Öffnungszeiten-Zeilen, ${brief.images.length} Bilder, Farben ${brief.colors.join(' ') || '–'}`);
  return brief;
}
