// Studio-Engine: baut die ganze Seite aus window.CONFIG (config.js) und startet den 3D-Laden.
import { startScene } from './scene.js';
import { figures } from './chars.js';
import { icon, mountIcons } from './icons.js';

const CFG = window.CONFIG;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const get = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), CFG);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- Design-Tokens ----------
const root = document.documentElement.style;
Object.entries(CFG.palette).forEach(([k, v]) => root.setProperty(`--${k}`, v));
root.setProperty('--serif', CFG.fonts.display);
root.setProperty('--sans', CFG.fonts.body);
if (CFG.fonts.googleHref) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = CFG.fonts.googleHref; document.head.append(l); }
document.documentElement.lang = CFG.lang || 'de';
document.title = `${CFG.business.name} · ${CFG.business.tagline || CFG.business.city || ''}`;
$('meta[name="description"]').content = CFG.seo?.description || CFG.business.tagline || '';

// ---------- Inhalte einsetzen ----------
$$('[data-bind]').forEach((el) => { const v = get(el.dataset.bind); if (v) el.textContent = v; });
$$('[data-if]').forEach((el) => { const v = get(el.dataset.if); if (!v || (Array.isArray(v) && !v.length)) el.hidden = true; });
if (CFG.business.logo) { const l = $('#logo'); l.src = CFG.business.logo; l.hidden = false; }
$('#hero-title').innerHTML = `${esc(CFG.hero.title)}<br><em>${esc(CFG.hero.titleEm || '')}</em>`;
const route = CFG.business.mapsUrl || (CFG.business.address ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(CFG.business.name + ' ' + CFG.business.address)}` : '#besuch');
$('#ctaTop').href = route;
$('#scene').setAttribute('aria-label', CFG.scene.description || `3D-Ansicht von ${CFG.business.name}`);

// Laufband
const words = CFG.marquee?.length ? CFG.marquee : CFG.zones.map((z) => z.title);
const icons = CFG.zones.map((z) => z.icon);
const run = words.map((w, i) => `<span>${esc(w)}</span><i data-icon="${icons[i % icons.length]}"></i>`).join('');
$('#marquee').innerHTML = run + run;

// Statement
const statement = $('#statement');
if (CFG.statement) {
  const gold = new Set((CFG.statementGold || []).map((w) => w.toLowerCase()));
  statement.innerHTML = CFG.statement.split(/\s+/).map((w) => `<span class="w${gold.has(w.toLowerCase().replace(/[.,!?]/g, '')) ? ' is-gold' : ''}">${esc(w)}</span>`).join(' ');
}
const stWords = $$('.w', statement);

// Angebot
$('#menu').innerHTML = (CFG.services || []).map((g) => `
  <article class="menu__col reveal">
    <h3><i data-icon="${g.icon || 'spark'}"></i>${esc(g.group)}</h3>
    <ul>${g.items.map((it) => `<li><i data-icon="${it.icon || g.icon || 'spark'}"></i><span>${esc(it.name)}${it.note ? `<small>${esc(it.note)}</small>` : ''}</span>${it.price ? `<b>${esc(it.price)}</b>` : ''}</li>`).join('')}</ul>
  </article>`).join('');
if (CFG.currencyNote) $('.section__lead').textContent = CFG.currencyNote;

// Galerie
$('#track').innerHTML = (CFG.gallery || []).map((g, i) => `<figure class="frame"><div class="frame__img"><img src="${esc(g.src)}" alt="${esc(g.alt || '')}" loading="lazy"></div><figcaption><span class="num">${String(i + 1).padStart(2, '0')}</span>${esc(g.caption || '')}</figcaption></figure>`).join('');

// Über uns
$('#aboutText').innerHTML = (CFG.about?.paragraphs || []).map((p) => `<p class="reveal">${esc(p)}</p>`).join('');

// Kontakt
const B = CFG.business;
$('#address').innerHTML = [B.name, ...(B.address || '').split(/,\s*/)].filter(Boolean).map(esc).join('<br>');
$('#actions').innerHTML = [
  `<a class="pill pill--gold" href="${esc(route)}" target="_blank" rel="noopener"><i data-icon="pin"></i>${CFG.lang === 'en' ? 'Get directions' : 'Route planen'}</a>`,
  B.phone ? `<a class="pill" href="tel:${esc(B.phone.replace(/[^+\d]/g, ''))}"><i data-icon="phone"></i>${esc(B.phone)}</a>` : '',
  B.email ? `<a class="pill" href="mailto:${esc(B.email)}"><i data-icon="arrow"></i>${esc(B.email)}</a>` : '',
].join('');
const soc = B.social || {};
$('#social').innerHTML = [soc.instagram && `<a href="${esc(soc.instagram)}" target="_blank" rel="noopener"><i data-icon="insta"></i>Instagram</a>`, soc.tiktok && `<a href="${esc(soc.tiktok)}" target="_blank" rel="noopener"><i data-icon="tiktok"></i>TikTok</a>`, soc.facebook && `<a href="${esc(soc.facebook)}" target="_blank" rel="noopener"><i data-icon="arrow"></i>Facebook</a>`].filter(Boolean).join('');
$('#hours tbody').innerHTML = (B.hours || []).map((h) => `<tr data-days="${esc((h.dayIdx || []).join(','))}"><th scope="row">${esc(h.days)}</th><td>${esc(h.time)}</td></tr>`).join('');

// ---------- Sprache der Bedienung (de/en) ----------
const L = CFG.lang === 'en'
  ? { skip: 'Skip to content', services: 'Offer', gallery: 'Gallery', about: 'About', contact: 'Contact', route: 'Directions', pick: 'Choose an area', areas: 'Areas', drag: 'Drag to look around', close: 'Close', prev: 'Previous area', next: 'Next area', insights: 'Inside', address: 'Address', hours: 'Opening hours', view: 'view', overview: 'Overview', open: 'Open now · until', closed: 'Closed · opens', today: 'today', tomorrow: 'tomorrow', days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] }
  : { skip: 'Zum Inhalt springen', services: 'Angebot', gallery: 'Galerie', about: 'Über uns', contact: 'Kontakt', route: 'Route', pick: 'Bereich wählen', areas: 'Bereiche', drag: 'Ziehen zum Umschauen', close: 'Schliessen', prev: 'Vorheriger Bereich', next: 'Nächster Bereich', insights: 'Einblicke', address: 'Adresse', hours: 'Öffnungszeiten', view: 'ansehen', overview: 'Überblick', open: 'Jetzt geöffnet · bis', closed: 'Geschlossen · öffnet', today: 'heute', tomorrow: 'morgen', days: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'] };
const setLastText = (el, txt) => { if (!el) return; const n = [...el.childNodes].reverse().find((c) => c.nodeType === 3 && c.textContent.trim()); if (n) n.textContent = txt; else el.append(txt); };
$('.skip').textContent = L.skip;
const navT = { '#leistungen': L.services, '#galerie': L.gallery, '#about': L.about, '#besuch': L.contact };
$$('.bar__nav a').forEach((a) => { a.textContent = navT[a.getAttribute('href')] || a.textContent; });
$('#ctaTop span').textContent = L.route;
$('#tabs').setAttribute('aria-label', L.pick); $('#chips').setAttribute('aria-label', L.areas);
$('.panel__drag').textContent = L.drag; $('#panelClose').setAttribute('aria-label', L.close);
$('#panelPrev').setAttribute('aria-label', L.prev); $('#panelNext').setAttribute('aria-label', L.next);
setLastText($('#leistungen .kicker'), L.services); setLastText($('#galerie .kicker'), L.insights);
setLastText($('#about .kicker'), L.about); setLastText($('#besuch .kicker'), L.contact);
const cards = $$('#besuch .card h3'); setLastText(cards[0], L.address); setLastText(cards[1], L.hours);
document.documentElement.style.setProperty('--today', `" · ${L.today}"`);

mountIcons();

// ---------- Text-Animationen ----------
function splitWords(el) {
  let i = 0;
  const walk = (node) => [...node.childNodes].forEach((ch) => {
    if (ch.nodeType === 3) {
      const frag = document.createDocumentFragment();
      ch.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(' '); return; }
        const wm = document.createElement('span'); wm.className = 'wm';
        const wi = document.createElement('span'); wi.className = 'wi'; wi.style.setProperty('--i', i++);
        wi.textContent = part; wm.append(wi); frag.append(wm);
      });
      ch.replaceWith(frag);
    } else if (ch.nodeType === 1 && ch.tagName !== 'BR') walk(ch);
  });
  walk(el);
}
$$('.split').forEach(splitWords);
$$('.menu__col, .card').forEach((el) => el.classList.add('draw'));
$$('.menu li').forEach((li, i) => li.style.setProperty('--d', `${(i % 6) * 0.08}s`));
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
$$('.reveal, .split, .draw, .frame').forEach((el) => io.observe(el));

// ---------- Loader ----------
const loader = $('#loader'), bar = $('#loaderBar');
document.body.classList.add('is-loading'); bar.style.width = '35%';
let loaded = false;
function finishLoading() {
  if (loaded) return; loaded = true; bar.style.width = '100%';
  setTimeout(() => { loader.classList.add('is-done'); document.body.classList.remove('is-loading'); $('#hero-title').classList.add('is-in'); }, 350);
}
setTimeout(finishLoading, 6000);

// ---------- 3D-Laden, Hotspots, Panel ----------
const ZONES = Object.fromEntries(CFG.zones.map((z) => [z.id, z]));
const ORDER = CFG.zones.map((z) => z.id);
const hero = $('.hero'), stage = $('#stage'), panel = $('#panel');
let api = null, current = null, hotspotsOn = false;
const desktop = () => window.innerWidth > 860;

async function boot() {
  try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]); } catch { /* optional */ }
  bar.style.width = '70%';
  // Realistische Figuren (optional): scene.figures = "glb" in overrides.json; fehlen die Modelle, bleiben es die gezeichneten Figuren
  if (CFG.scene?.figures === 'glb') {
    try {
      const { loadFigureModels, makeGlbPerson } = await import('./glbfig.js');
      if (await loadFigureModels(CFG.scene.models || [])) figures.factory = makeGlbPerson;
    } catch (err) { console.warn('Realistische Figuren nicht verfügbar', err); }
  }
  try { api = startScene({ canvas: $('#scene'), stage, reducedMotion, onReady: finishLoading, config: CFG }); }
  catch (err) { console.warn('3D nicht verfügbar', err); api = null; }
  if (!api) { stage.classList.add('no-webgl'); finishLoading(); return; }
  window.__studio = api;
  const layer = $('#hotspots'), els = {};
  api.hotspots.forEach((h) => {
    const b = document.createElement('button');
    b.className = 'hs'; b.textContent = h.n;
    b.setAttribute('aria-label', `${h.n} ${ZONES[h.id]?.title || ''} ${L.view}`);
    b.addEventListener('click', () => openZone(h.id));
    layer.append(b); els[h.id] = b;
  });
  api.onFrame = () => api.hotspots.forEach((h) => {
    const p = api.project(h.at()), el = els[h.id];
    el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
    el.classList.toggle('is-on', hotspotsOn && !p.behind);
    el.classList.toggle('is-dim', !!current && current !== h.id);
    el.classList.toggle('is-hidden', current === h.id);
  });
  setTimeout(() => { hotspotsOn = true; }, reducedMotion ? 0 : 2900);
}
boot();

const chips = $('#chips');
CFG.zones.forEach((z, i) => {
  const li = document.createElement('li');
  li.innerHTML = `<button><span class="num">${String(i + 1).padStart(2, '0')}</span>${esc(z.title)}${icon('arrow')}</button>`;
  li.querySelector('button').addEventListener('click', () => openZone(z.id));
  chips.append(li);
});
const tabs = $('#tabs'), ink = $('.tabs__ink', tabs);
[['overview', L.overview], ...CFG.zones.filter((z, i) => [0, 3, 5].includes(i)).map((z) => [z.id, z.title])].forEach(([id, label]) => {
  const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.dataset.view = id; b.textContent = label;
  b.addEventListener('click', () => (id === 'overview' ? closeZone() : openZone(id)));
  tabs.append(b);
});
function setTab(view) {
  $$('button', tabs).forEach((b) => {
    const on = b.dataset.view === view; b.setAttribute('aria-selected', on);
    if (on) { ink.style.width = `${b.offsetWidth}px`; ink.style.transform = `translateX(${b.offsetLeft}px)`; }
  });
}
requestAnimationFrame(() => setTab('overview'));
window.addEventListener('resize', () => setTab(current && $$('button', tabs).some((b) => b.dataset.view === current) ? current : 'overview'));

const pImg = $('#panelImg'), pView = $('#panelView'), pFb = $('#panelFallback');
const pan = { x: 0, min: 0, target: 0, drag: false, lastX: 0, auto: true };
function fillPanel(id) {
  const z = ZONES[id], i = ORDER.indexOf(id);
  $('#panelNum').textContent = String(i + 1).padStart(2, '0');
  $('#panelTitle').textContent = z.title;
  $('#panelText').textContent = z.text || '';
  $('#panelList').innerHTML = (z.list || []).map(([ic, label, price], k) => `<li class="reveal-line" style="--d:${0.15 + k * 0.06}s">${icon(ic || z.icon)}<span>${esc(label)}</span><b>${esc(price || '')}</b></li>`).join('');
  pView.classList.toggle('no-photo', !z.img);
  if (z.img) {
    pImg.hidden = false; pFb.hidden = true; pImg.alt = z.title;
    pImg.onload = () => { const w = pImg.getBoundingClientRect().width; pan.min = Math.min(0, pView.clientWidth - w); pan.x = pan.target = pan.min * 0.5; pan.auto = true; };
    pImg.src = z.img;
  } else { pImg.hidden = true; pFb.hidden = false; pFb.innerHTML = icon(z.icon); pan.min = 0; }
}
function openZone(id) {
  if (!api || !ZONES[id]) return;
  const already = !!current; current = id;
  hero.classList.add('is-zoomed'); setTab(id);
  api.flyTo(id); api.setShift(desktop() ? 0.17 : 0, desktop() ? 0 : 0.26);
  panel.classList.remove('is-open');
  setTimeout(() => { fillPanel(id); panel.classList.add('is-open'); panel.setAttribute('aria-hidden', 'false'); }, already ? 450 : 900);
}
function closeZone() {
  current = null; panel.classList.remove('is-open'); panel.setAttribute('aria-hidden', 'true');
  hero.classList.remove('is-zoomed'); setTab('overview');
  if (api) { api.flyTo('overview'); api.setShift(0, 0); }
}
$('#panelClose').addEventListener('click', closeZone);
$('#panelNext').addEventListener('click', () => openZone(ORDER[(ORDER.indexOf(current) + 1) % ORDER.length]));
$('#panelPrev').addEventListener('click', () => openZone(ORDER[(ORDER.indexOf(current) - 1 + ORDER.length) % ORDER.length]));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && current) closeZone(); });
pView.addEventListener('pointerdown', (e) => { pan.drag = true; pan.auto = false; pan.lastX = e.clientX; pView.setPointerCapture(e.pointerId); });
pView.addEventListener('pointermove', (e) => { if (!pan.drag) return; pan.target = Math.max(pan.min, Math.min(0, pan.target + (e.clientX - pan.lastX))); pan.lastX = e.clientX; });
pView.addEventListener('pointerup', () => { pan.drag = false; });
const dialArc = $('#dialArc'), dialDeg = $('#dialDeg');
(function panLoop(t) {
  if (panel.classList.contains('is-open')) {
    if (pan.auto && !reducedMotion) pan.target = pan.min * (0.5 + 0.5 * Math.sin(t / 3200));
    pan.x += (pan.target - pan.x) * 0.08;
    pImg.style.setProperty('--pan', `${pan.x.toFixed(1)}px`);
    const deg = Math.round(20 + (pan.min ? pan.x / pan.min : 0.5) * 140);
    dialDeg.textContent = `${deg}°`;
    const a = (deg / 180) * Math.PI;
    dialArc.setAttribute('d', `M20 3A17 17 0 0 1 ${(20 + 17 * Math.sin(a)).toFixed(2)} ${(20 - 17 * Math.cos(a)).toFixed(2)}`);
  }
  requestAnimationFrame(panLoop);
})(0);

// ---------- Offen / Geschlossen ----------
const HM = B.hoursMachine;   // { "1": [540, 1140], ... } Minuten ab Mitternacht, 0 = Sonntag
if (HM && Object.keys(HM).length) {
  const el = $('#status'), text = $('.status__text', el); el.hidden = false;
  const DAY = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const update = () => {
    try {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: B.timezone || 'Europe/Zurich', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
      const day = DAY[p.weekday], min = +p.hour * 60 + +p.minute, h = HM[day];
      $$('#hours tr').forEach((tr) => tr.classList.toggle('is-today', tr.dataset.days.split(',').includes(String(day))));
      if (h && min >= h[0] && min < h[1]) { el.dataset.state = 'open'; text.textContent = `${L.open} ${fmt(h[1])}`; return; }
      for (let i = 0; i < 8; i++) { const d = (day + i) % 7, o = HM[d]; if (o && (i > 0 || min < o[0])) { el.dataset.state = 'closed'; text.textContent = `${L.closed} ${i === 0 ? L.today : i === 1 ? L.tomorrow : L.days[d]} ${fmt(o[0])}`; return; } }
    } catch { el.hidden = true; }
  };
  update(); setInterval(update, 60_000);
}

// ---------- Scroll ----------
const barEl = $('#bar'), track = $('#track'), hs = $('.hscroll');
let lastY = window.scrollY, ticking = false;
function onScroll() {
  const y = window.scrollY, vh = window.innerHeight;
  barEl.classList.toggle('is-solid', y > 40);
  barEl.classList.toggle('is-hidden', y > vh && y > lastY + 2 && !current);
  if (y < lastY - 2) barEl.classList.remove('is-hidden');
  lastY = y;
  if (stWords.length) {
    const r = statement.getBoundingClientRect();
    const lit = Math.round(Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35))) * stWords.length);
    stWords.forEach((w, i) => w.classList.toggle('is-lit', reducedMotion || i < lit));
  }
  if (desktop() && !hs.hidden && track.children.length) {
    const hr = hs.getBoundingClientRect(), total = hs.offsetHeight - vh;
    const p = Math.min(1, Math.max(0, -hr.top / total));
    track.style.transform = `translate3d(${(-p * Math.max(0, track.scrollWidth - window.innerWidth)).toFixed(1)}px,0,0)`;
    $$('.frame', track).forEach((f) => { const fr = f.getBoundingClientRect(); f.style.setProperty('--px', `${(-8 - ((fr.left + fr.width / 2) / window.innerWidth - 0.5) * 10).toFixed(2)}%`); if (fr.left < window.innerWidth * 0.92) f.classList.add('is-in'); });
  }
  ticking = false;
}
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
window.addEventListener('resize', onScroll);
onScroll();

// ---------- Reel-Modus (?reel): automatischer Rundflug mit grossen Einblendungen, für Shorts/Reels ----------
if (new URLSearchParams(location.search).has('reel')) {
  document.body.classList.add('reel');
  const cap = document.createElement('div'); cap.className = 'reelcap'; document.body.append(cap);
  const show = (kicker, title, sub) => {
    cap.classList.remove('is-in');
    setTimeout(() => {
      cap.innerHTML = `${kicker ? `<p class="reelcap__k">${esc(kicker)}</p>` : ''}<p class="reelcap__t">${esc(title)}</p>${sub ? `<p class="reelcap__s">${esc(sub)}</p>` : ''}`;
      cap.classList.add('is-in');
    }, 250);
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ready = () => new Promise((r) => { const k = () => (api && !api.busy ? r() : setTimeout(k, 100)); k(); });
  (async () => {
    await ready(); await wait(600);
    show(B.city, B.name, CFG.hero.titleEm || CFG.hero.title);
    await wait(3200);
    const picks = CFG.zones.filter((z) => z.list?.length).slice(0, 4);
    for (const z of (picks.length ? picks : CFG.zones.slice(0, 4))) {
      api.flyTo(z.id); api.setShift(0, -0.12);
      const top = (z.list || [])[0];
      show(String(ORDER.indexOf(z.id) + 1).padStart(2, '0'), z.title, top ? `${top[1]}${top[2] ? ' · ' + top[2] : ''}` : z.text);
      await wait(400); await ready(); await wait(2600);
    }
    api.flyTo('overview'); api.setShift(0, 0);
    show('', B.name, [B.address, B.phone].filter(Boolean).join(' · ') || B.city);
    await wait(400); await ready(); await wait(3200);
    window.__reelDone = true;
  })();
}
