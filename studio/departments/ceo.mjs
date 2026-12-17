// CEO + Design: trifft alle Entscheidungen nach Regeln und schreibt decisions.json.
// Wer etwas anders will (du oder Claude), schreibt nur overrides.json – das gewinnt immer.
import path from 'node:path';
import fs from 'node:fs';
import { log, readJSON, writeJSON, deepMerge } from './lib.mjs';
import { KITS } from '../engine/kits.js';
import { COPY_EN, STATIONS_EN, MISC_EN } from './i18n.mjs';

// ---------- Branche erkennen ----------
const SIGNALS = {
  barbershop: /barber|barbier|coiffeur|friseur|frisör|haarschnitt|fade|bart(pflege|schnitt)?|rasur|hair ?salon|beauty|kosmetik|nail/gi,
  restaurant: /restaurant|caf[eé]|bistro|bar\b|pizz|speisekarte|men[uü]|küche|kitchen|essen|brunch|bäckerei|bakery|kaffee|coffee|take.?away|lieferservice|gastro/gi,
  hotel: /hotel|zimmer|übernacht|check.?in|suite|pension|b&b|bed and breakfast|gästehaus|herberge|hostel|rezeption|apartment|ferienwohnung/gi,
  gym: /fitness|gym\b|training|trainer|krafttraining|kurse|yoga|pilates|crossfit|boxen|kampfsport|studio\b|abo|mitgliedschaft/gi,
  retail: /shop\b|laden|boutique|sortiment|kollektion|warenkorb|geschenk|mode|kleidung|schmuck|blumen|buchhandlung|produkte|onlineshop/gi,
  office: /agentur|beratung|kanzlei|treuhand|versicherung|immobilien|praxis|arzt|zahnarzt|therapie|software|it-?service|marketing|architekt|ingenieur|dienstleistung/gi,
};
export function detectIndustry(text) {
  const score = Object.fromEntries(Object.entries(SIGNALS).map(([k, re]) => [k, (text.match(re) || []).length]));
  score.office *= 0.8;
  const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
  return { kit: best[1] > 0 ? best[0] : 'office', score };
}

// ---------- Design-Vorgaben pro Branche ----------
const PRESETS = {
  barbershop: { ink: '#040817', navy: '#070d24', 'navy-2': '#0c1638', royal: '#1d3a9e', gold: '#e2c275', 'gold-2': '#c9a24a', 'gold-hi': '#f6e3a8', sun: '#f2c11a', wall: '#1d3a9e', wallStyle: 'curtain', floor: '#a07454', floorType: 'wood', furniture: '#17181d', accent2: '#f2c11a', display: '"Cormorant Garamond", Georgia, serif', fontsHref: 'Cormorant+Garamond:ital,wght@0,500;0,600;1,500', neon: '#7aa0ff' },
  restaurant: { ink: '#140b07', navy: '#1e110b', 'navy-2': '#2a1810', royal: '#7a2e1d', gold: '#e8b56a', 'gold-2': '#c98d3f', 'gold-hi': '#f7deb0', sun: '#f2a51a', wall: '#7a2e1d', wallStyle: 'panel', floor: '#8c5a35', floorType: 'wood', furniture: '#2b1a12', accent2: '#e8b56a', display: '"Playfair Display", Georgia, serif', fontsHref: 'Playfair+Display:ital,wght@0,500;0,600;1,500', neon: '#ffb36b' },
  hotel: { ink: '#06110f', navy: '#0b1c19', 'navy-2': '#122a25', royal: '#1f5a4e', gold: '#d9bf8c', 'gold-2': '#b89a5e', 'gold-hi': '#f2e4c4', sun: '#e9c46a', wall: '#1f5a4e', wallStyle: 'panel', floor: '#6b5b4b', floorType: 'carpet', furniture: '#2b2622', accent2: '#d9bf8c', display: '"Cormorant Garamond", Georgia, serif', fontsHref: 'Cormorant+Garamond:ital,wght@0,500;0,600;1,500', neon: '#9fe3d2' },
  gym: { ink: '#07080a', navy: '#0e1014', 'navy-2': '#16191f', royal: '#c2361f', gold: '#ff6a3d', 'gold-2': '#e04a1f', 'gold-hi': '#ffb199', sun: '#ffd23f', wall: '#2a2e36', wallStyle: 'panel', floor: '#2b2d31', floorType: 'rubber', furniture: '#121317', accent2: '#ffd23f', display: '"Bebas Neue", Impact, sans-serif', fontsHref: 'Bebas+Neue', neon: '#ff6a3d' },
  retail: { ink: '#0d0b10', navy: '#16131b', 'navy-2': '#211c29', royal: '#5b3f8c', gold: '#f0b8c8', 'gold-2': '#d98aa3', 'gold-hi': '#fbe0e8', sun: '#ffd166', wall: '#5b3f8c', wallStyle: 'panel', floor: '#d9cbb8', floorType: 'tile', furniture: '#2a2333', accent2: '#ffd166', display: '"DM Serif Display", Georgia, serif', fontsHref: 'DM+Serif+Display:ital@0;1', neon: '#f0b8c8' },
  office: { ink: '#060a12', navy: '#0b1220', 'navy-2': '#121c30', royal: '#2453c7', gold: '#7fd1c7', 'gold-2': '#4fb3a7', 'gold-hi': '#c8f0ea', sun: '#ffd166', wall: '#24345a', wallStyle: 'panel', floor: '#8a6a4a', floorType: 'wood', furniture: '#1b2233', accent2: '#ffd166', display: '"Fraunces", Georgia, serif', fontsHref: 'Fraunces:ital,wght@0,500;0,600;1,500', neon: '#7fd1c7' },
};
const COPY = {
  barbershop: { title: 'Dein Schnitt.', em: 'Dein Stil.', walkin: ['Komm rein.', 'Ohne Termin.'], servicesTitle: 'Die Karte.', galleryTitle: 'Mehr Lounge als Laden.', visitTitle: 'Einfach vorbeikommen.' },
  restaurant: { title: 'Hunger?', em: 'Tisch ist frei.', servicesTitle: 'Die Karte.', galleryTitle: 'Schau rein.', visitTitle: 'Wir freuen uns auf dich.' },
  hotel: { title: 'Willkommen.', em: 'Schlaf gut.', servicesTitle: 'Zimmer & Preise.', galleryTitle: 'Ein Blick ins Haus.', visitTitle: 'So findest du uns.' },
  gym: { title: 'Stärker werden.', em: 'Jeden Tag.', servicesTitle: 'Abos & Kurse.', galleryTitle: 'Das Studio.', visitTitle: 'Komm zum Probetraining.' },
  retail: { title: 'Schau rein.', em: 'Find dein Ding.', servicesTitle: 'Unser Sortiment.', galleryTitle: 'Im Laden.', visitTitle: 'Besuch uns.' },
  office: { title: 'Wir sind für dich da.', em: 'Persönlich.', servicesTitle: 'Unsere Leistungen.', galleryTitle: 'Einblicke.', visitTitle: 'Kontakt aufnehmen.' },
};
const ICON_RULES = [[/\bfade\b|maschine|clipper|stutz/i, 'clipper'], [/rasur|messer|shave/i, 'razor'], [/bart|beard/i, 'beard'], [/schere|schnitt|haar|cut/i, 'scissors'], [/wasch|wäsche/i, 'wash'], [/färb|farb|color/i, 'dye'], [/braue|brow/i, 'brow'], [/kind|kid/i, 'kid'], [/wachs|wax/i, 'wax'], [/kaffee|coffee|espresso|tee|drink|bier|wein/i, 'coffee'], [/zimmer|room|suite|nacht|bett/i, 'bed'], [/essen|menü|menu|pizza|pasta|salat|burger|frühstück/i, 'plate'], [/abo|monat|jahr|mitglied/i, 'clock'], [/training|kraft|personal/i, 'dumbbell'], [/kurs|yoga|pilates/i, 'spark']];
const iconFor = (s, fb = 'spark') => (ICON_RULES.find(([re]) => re.test(s)) || [0, fb])[1];

function hexMix(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}
// ---------- Look pro Kunde (aus look.json, siehe look.mjs) ----------
const lum = (hex) => { const c = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
// Fotos sind durch Licht und Kamera blass: Sättigung anheben (HSL), damit die Farbe wieder so leuchtet wie im echten Laden
function boostSat(hex, k) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return hex;
  const s = Math.min(1, (d / (1 - Math.abs(2 * l - 1))) * k);
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [R, G, B] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return '#' + [R + m, G + m, B + m].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
}
// Mischt die Farbe Schritt für Schritt mit `towards`, bis sie die Helligkeits-Grenze einhält (Text muss lesbar bleiben)
function clampLum(hex, towards, { max = 1, min = 0 }) {
  let c = hex;
  for (let i = 0; i < 12 && (lum(c) > max || lum(c) < min); i++) c = hexMix(c, towards, 0.15);
  return c;
}
// Schriften, die die Engine sicher laden kann (Google Fonts); Wert = Teil der URL mit Schnitten
const FONTS = {
  'Playfair Display': 'Playfair+Display:ital,wght@0,500;0,600;1,500', 'Cormorant Garamond': 'Cormorant+Garamond:ital,wght@0,500;0,600;1,500',
  'DM Serif Display': 'DM+Serif+Display:ital@0;1', 'Fraunces': 'Fraunces:ital,wght@0,500;0,600;1,500', 'Lora': 'Lora:ital,wght@0,500;0,600;1,500',
  'Libre Baskerville': 'Libre+Baskerville:ital,wght@0,400;0,700;1,400', 'Merriweather': 'Merriweather:ital,wght@0,400;0,700;1,400', 'Cinzel': 'Cinzel:wght@500;600',
  'Abril Fatface': 'Abril+Fatface', 'Bebas Neue': 'Bebas+Neue', 'Anton': 'Anton', 'Oswald': 'Oswald:wght@500;600',
  'Montserrat': 'Montserrat:ital,wght@0,500;0,600;1,500', 'Poppins': 'Poppins:ital,wght@0,500;0,600;1,500', 'Raleway': 'Raleway:ital,wght@0,500;0,600;1,500',
  'Josefin Sans': 'Josefin+Sans:ital,wght@0,500;0,600;1,500', 'Syne': 'Syne:wght@500;600', 'Space Grotesk': 'Space+Grotesk:wght@500;600',
};
const SERIFISH = /garamond|baskerville|bodoni|didot|playfair|times|georgia|cormorant|caslon|lora|merriweather|fraunces|gloock|prata|cardo|serif/i;
function pickFont(brief, pre) {
  const cands = [brief.fonts?.heading, ...(brief.fonts?.google || [])].filter(Boolean);
  for (const c of cands) { const k = Object.keys(FONTS).find((n) => n.toLowerCase() === c.toLowerCase()); if (k) return { display: `"${k}", ${SERIFISH.test(k) ? 'Georgia, serif' : 'system-ui, sans-serif'}`, href: FONTS[k], note: `Schrift der Website: ${k}` }; }
  const h = cands[0];
  if (h) {   // Schrift nicht in der Liste: wenigstens die Art übernehmen (mit Serifen oder ohne)
    const serif = SERIFISH.test(h) && !/sans/i.test(h), presetSerif = /serif/i.test(pre.display) && !/sans-serif/i.test(pre.display);
    if (serif !== presetSerif) { const k = serif ? 'Playfair Display' : 'Montserrat'; return { display: `"${k}", ${serif ? 'Georgia, serif' : 'system-ui, sans-serif'}`, href: FONTS[k], note: `Schrift der Website (${h}) ist ${serif ? 'eine Serifenschrift' : 'serifenlos'} → ${k}` }; }
  }
  return { display: pre.display, href: pre.fontsHref, note: `Branchen-Schrift (${pre.display.split(',')[0].replace(/"/g, '')})` };
}
const fmtPrice = (p, cur) => (/^\s*(ab\s*)?\d/.test(p) && !/chf|€|eur|fr/i.test(p) ? p : p.replace(/\s+/g, ' '));

export function decide({ dir, brief, type }) {
  const text = [brief.name, brief.title, brief.description, (brief.headings || []).join(' '), brief.textSample || ''].join(' ');
  const det = detectIndustry(text);
  const kit = type && KITS[type] ? type : (brief.type && KITS[brief.type] ? brief.type : det.kit);
  log('CEO', `Branche: ${KITS[kit].label}${type ? ' (vorgegeben)' : ` (Signale: ${Object.entries(det.score).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(', ') || 'keine'})`}`);
  const pre = PRESETS[kit];
  // Nur eine ausdrücklich gesetzte Markenfarbe (theme-color) wird automatisch übernommen; CSS-Funde stehen in brief.colors zur Auswahl.
  // Danach der Look aus Logo und Fotos (look.json, von look.mjs); ohne Bilder bleiben die Branchen-Farben.
  const look = readJSON(path.join(dir, 'look.json'), null);
  const themeOK = /^#[0-9a-f]{6}$/i.test(brief.themeColor || '');
  const brand = themeOK ? brief.themeColor : (look?.brand || null);
  log('Design', brand ? `Markenfarbe: ${brand} (${themeOK ? 'theme-color der Website' : `aus ${look.brandSource === 'logo' ? 'dem Logo' : 'den Fotos'}`})` : `Branchen-Farben (gefundene Website-Farben zur Auswahl: ${(brief.colors || []).join(' ') || '–'})`);
  // Wand-Farbe muss dunkel genug für weissen Text bleiben; Hintergründe nehmen einen Hauch der Markenfarbe an (helle Fotos → etwas mehr)
  const fromImages = !themeOK && !!look?.brand;
  const royal = brand ? clampLum(hexMix(fromImages ? boostSat(brand, 1.4) : brand, pre.ink, fromImages ? 0.1 : 0.35), pre.ink, { max: 0.2 }) : pre.royal;
  const tint = (c, k) => (brand ? hexMix(c, brand, k * (look && look.luma > 0.55 ? 1.5 : 1)) : c);
  const gold = look?.accent2 ? clampLum(boostSat(look.accent2, 1.3), '#ffffff', { min: 0.5 }) : pre.gold;
  const palette = {
    ink: tint(pre.ink, 0.1), navy: tint(pre.navy, 0.1), 'navy-2': tint(pre['navy-2'], 0.12), royal, gold, 'gold-2': look?.accent2 ? hexMix(gold, pre.ink, 0.25) : pre['gold-2'], 'gold-hi': look?.accent2 ? hexMix(gold, '#ffffff', 0.45) : pre['gold-hi'], sun: pre.sun,
    ivory: '#f4efe4', mute: '#a3acc6', line: `${gold}33`, glass: `${tint(pre.navy, 0.1)}9e`,
  };
  const font = pickFont(brief, pre);
  log('Design', font.note);
  const EN = brief.lang === 'en';
  const C = EN ? COPY_EN[kit] : COPY[kit];
  const walkin = /ohne termin|walk.?in|first come/i.test(text) && C.walkin;
  const city = brief.city || '';

  // Leistungen gruppieren
  const groups = [];
  (brief.services || []).forEach((s) => {
    const gname = s.group || 'Angebot';
    let g = groups.find((x) => x.group === gname);
    if (!g) { g = { group: gname, icon: iconFor(gname + ' ' + s.name), items: [] }; groups.push(g); }
    g.items.push({ icon: iconFor(s.name, g.icon), name: s.name.replace(/\s*\(.*?\)\s*/g, ' ').trim(), note: (s.name.match(/\((.*?)\)/) || [])[1] || s.note || '', price: fmtPrice(s.price) });
  });
  const services = groups.length ? groups.slice(0, 4).map((g) => ({ ...g, items: g.items.slice(0, 8) })) : KITS[kit].stations.slice(0, 3).map((st) => ({ group: st.title, icon: st.icon, items: [{ icon: st.icon, name: st.text, price: '' }] }));

  // Bereiche im 3D-Laden = Stationen der Branche, mit echten Leistungen gefüllt
  const imgs = brief.images || [];
  const zones = KITS[kit].stations.map((st, i) => {
    const matched = (brief.services || []).filter((s) => st.keys.test(s.name) || st.keys.test(s.group || '')).slice(0, 5);
    return {
      id: st.id, title: EN ? STATIONS_EN[`${kit}:${st.id}`][0] : st.title, icon: st.icon, text: EN ? STATIONS_EN[`${kit}:${st.id}`][1] : st.text,
      img: imgs.length ? `assets/${path.basename(imgs[i % imgs.length])}` : '',
      list: matched.map((s) => [iconFor(s.name, st.icon), s.name.replace(/\s*\(.*?\)\s*/g, ' ').trim(), fmtPrice(s.price)]),
    };
  });
  // Leere Bereiche auffüllen: zuerst mit Angeboten, die noch nirgends stehen, dann mit Zeiten/Kontakt
  const used = new Set(zones.flatMap((z) => z.list.map((l) => l[1])));
  const rest = (brief.services || []).map((s) => [iconFor(s.name), s.name.replace(/\s*\(.*?\)\s*/g, ' ').trim(), fmtPrice(s.price)]).filter((l) => !used.has(l[1]));
  const contact = [...(brief.hours || []).slice(0, 2).map((h) => ['clock', h.days, h.time]), ...(brief.phone ? [['phone', brief.phone, '']] : []), ...(brief.address ? [['pin', brief.address, '']] : [])];
  zones.forEach((z) => {
    if (z.list.length) return;
    if (/empfang|rezeption|kasse/.test(z.id) && contact.length) { z.list = contact.slice(0, 4); return; }
    if (/lounge|billard|lobby|bar|ruhe|service|empfang|rezeption|kasse/.test(z.id)) return;   // Aufenthaltsbereiche: der Text reicht
    z.list = rest.splice(0, 3);
  });

  const aboutPars = (brief.about || []).slice(0, 4);
  const statement = aboutPars[0] ? aboutPars[0].split(/(?<=[.!?])\s/).slice(0, 2).join(' ').slice(0, 260) : (brief.description || '');
  const decisions = {
    lang: brief.lang || 'de',
    kit,
    business: {
      name: brief.name, tagline: brief.description?.slice(0, 120) || `${EN ? STATIONS_EN[`${kit}:${KITS[kit].stations[0].id}`][0] : KITS[kit].label.split(' /')[0]}${city ? ` in ${city}` : ''}`, city,
      address: brief.address || '', phone: brief.phone || '', email: brief.email || '', website: brief.source || '',
      social: brief.social || {}, hours: brief.hours || [], hoursMachine: brief.hoursMachine || {}, timezone: 'Europe/Zurich',
      logo: brief.logo ? `assets/${path.basename(brief.logo)}` : '',
    },
    palette,
    fonts: { display: font.display, body: '"Manrope", system-ui, sans-serif', display3d: font.display, googleHref: `https://fonts.googleapis.com/css2?family=${font.href}&family=Manrope:wght@400;500;600;700&display=swap` },
    scene: { wall: royal, wallStyle: pre.wallStyle, floor: pre.floor, floorType: pre.floorType, metal: gold, furniture: pre.furniture, accent: royal, accent2: pre.accent2, uniform: '#14151a', neon: pre.neon, figures: 'cartoon', models: ['models/michelle.glb', 'models/xbot.glb'], description: EN ? MISC_EN.description(brief.name, zones.length) : `3D-Ansicht von ${brief.name}: animierte Figuren an ${zones.length} Stationen.` },
    hero: { kicker: [brief.name, city].filter(Boolean).join(' · '), title: walkin ? walkin[0] : C.title, titleEm: walkin ? walkin[1] : C.em, hint: EN ? MISC_EN.hint : 'Tippe auf eine Nummer und schau dich um.' },
    sections: { servicesTitle: C.servicesTitle, servicesLead: services.some((g) => g.items.some((i) => i.price)) ? (EN ? MISC_EN.servicesLead : 'Preise laut Website. Änderungen vorbehalten.') : '', galleryTitle: C.galleryTitle, visitTitle: C.visitTitle },
    statement, statementGold: [],
    about: aboutPars.length ? { title: EN ? MISC_EN.aboutTitle : 'Unsere Geschichte.', paragraphs: aboutPars.slice(0, 3), quote: '' } : null,
    services, zones,
    gallery: imgs.slice(0, 7).map((p, i) => ({ src: `assets/${path.basename(p)}`, alt: `${brief.name} – ${EN ? 'Image' : 'Bild'} ${i + 1}`, caption: zones[i % zones.length].title })),
    marquee: [...new Set([...zones.map((z) => z.title), ...(walkin ? [EN ? MISC_EN.noTerm : 'Ohne Termin'] : [])])],
    disclaimer: EN ? MISC_EN.disclaimer(brief.name, brief.source) : `Designkonzept – kein offizieller Auftritt von ${brief.name}. Inhalte und Bilder von ${brief.source || 'Angaben des Kunden'}.`,
  };
  const overrides = readJSON(path.join(dir, 'overrides.json'), {});
  const final = deepMerge(decisions, overrides);
  writeJSON(path.join(dir, 'decisions.auto.json'), decisions);
  writeJSON(path.join(dir, 'decisions.json'), final);
  if (!fs.existsSync(path.join(dir, 'overrides.json'))) writeJSON(path.join(dir, 'overrides.json'), {});
  log('CEO', `Entscheidungen gespeichert (${Object.keys(overrides).length ? 'mit deinen Overrides' : 'automatisch'}). Zonen: ${zones.map((z) => z.title).join(', ')}`);
  return final;
}
