import { startScene } from './scene.js';
import { icon, mountIcons } from './icons.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---------- Inhalte der Bereiche im 3D-Shop ----------
const ZONES = {
  schnitt: { n: '01', title: 'Haarschnitt', img: 'assets/shop5.jpg', tab: 'schnitt',
    text: 'Fade mit Null-Verlauf, klassisch oder mit der Schere. Genug Barber im Team – du kommst einfach rein und bist bald dran.',
    list: [['clipper', 'Fade Cut', '39'], ['scissors', 'Klassischer Haarschnitt', '35'], ['comb', 'Scherenschnitt', '37'], ['comb', 'Langhaarschnitt', '45'], ['kid', 'Kinderhaarschnitt', '28']] },
  bart: { n: '02', title: 'Bart & Rasur', img: 'assets/shop6.jpg', tab: 'schnitt',
    text: 'Scharfes Messer, saubere Konturen. Die traditionelle Gesichtsrasur ist hier noch echte Handarbeit.',
    list: [['razor', 'Traditionelle Gesichtsrasur', '23'], ['beard', 'Bart kürzen, formen & Konturen', '26'], ['clipper', 'Bart stutzen', '18'], ['dye', 'Bart färben', '20'], ['brow', 'Augenbrauen (Faden)', '15']] },
  waschen: { n: '03', title: 'Waschen & Farbe', img: 'assets/shop4.jpg', tab: 'schnitt',
    text: 'Kopfwäsche im Liegen, Farbe für Haar und Bart und Heisswachs für die Details.',
    list: [['wash', 'Haarwäsche', '5'], ['dye', 'Haare färben', '30'], ['dye', 'Bart färben', '20'], ['wax', 'Heisswachs', 'ab 5']] },
  lounge: { n: '04', title: 'Lounge', img: 'assets/shop1.jpg', tab: 'lounge',
    text: 'Chesterfield, gelbe Kissen, Kaffee und Wasser aufs Haus. Hier wartet man gern.',
    list: [['coffee', 'Kaffee & Wasser', 'gratis'], ['walk', 'Kein Termin nötig', 'Walk-In']] },
  billard: { n: '05', title: 'Billard', img: 'assets/shop2.jpg', tab: 'lounge',
    text: 'Bis du dran bist, spielst du eine Runde. Der Queue liegt bereit.',
    list: [['cue', 'Billard beim Warten', 'gratis'], ['coffee', 'Kaffee dazu', 'gratis']] },
  empfang: { n: '06', title: 'Empfang', img: 'assets/shop7.jpg', tab: 'empfang',
    text: 'Bahnhofstrasse 250 in Wetzikon. Reinkommen, kurz Hallo sagen, Platz nehmen.',
    list: [['clock', 'Montag – Freitag', '09–19'], ['clock', 'Samstag', '08:30–18'], ['phone', '044 930 32 30', ''], ['spark', 'Fade + Bart für Stammkunden', '60']] },
};
const ORDER = Object.keys(ZONES);

mountIcons();

// ---------- Text in Wörter zerlegen (für die Masken-Animation) ----------
function splitWords(el) {
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((ch) => {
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
  };
  walk(el);
}
$$('.split').forEach(splitWords);

// Statement: Wörter leuchten beim Scrollen nacheinander auf
const statement = $('#statement');
const GOLD = new Set(['Kein', 'Termin,', 'Kaffee,', 'Billard', 'Sahin']);
statement.innerHTML = statement.textContent.trim().split(/\s+/).map((w) => `<span class="w${GOLD.has(w) ? ' is-gold' : ''}">${w}</span>`).join(' ');
const stWords = $$('.w', statement);

// ---------- Einblenden ----------
$$('.menu__col, .card').forEach((el) => el.classList.add('draw'));
$$('.menu li').forEach((li, i) => li.style.setProperty('--d', `${(i % 6) * 0.08}s`));
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -12% 0px' });
$$('.reveal, .split, .draw, .frame').forEach((el) => io.observe(el));
$$('.menu__col').forEach((el, i) => el.style.setProperty('--d', `${i * 0.12}s`));

// ---------- Loader ----------
const loader = $('#loader'), bar = $('#loaderBar');
document.body.classList.add('is-loading');
bar.style.width = '35%';
let loaded = false;
function finishLoading() {
  if (loaded) return;
  loaded = true;
  bar.style.width = '100%';
  setTimeout(() => {
    loader.classList.add('is-done');
    document.body.classList.remove('is-loading');
    $('#hero-title').classList.add('is-in');
  }, 350);
}
setTimeout(finishLoading, 6000);

// ---------- 3D-Shop ----------
const hero = $('.hero'), stage = $('#stage'), panel = $('#panel');
let api = null, current = null, hotspotsOn = false;

async function boot() {
  try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]); } catch { /* Schriften optional */ }
  bar.style.width = '70%';
  try {
    api = startScene({ canvas: $('#scene'), stage, reducedMotion, onReady: finishLoading });
  } catch (err) {
    console.warn('3D-Szene nicht verfügbar, zeige Foto stattdessen.', err);
    api = null;
  }
  if (!api) { stage.classList.add('no-webgl'); finishLoading(); return; }
  window.__hb = api;
  buildHotspots();
  setTimeout(() => { hotspotsOn = true; }, reducedMotion ? 0 : 2900);
}
boot();

const hsEls = {};
function buildHotspots() {
  const layer = $('#hotspots');
  api.hotspots.forEach((h) => {
    const b = document.createElement('button');
    b.className = 'hs';
    b.textContent = h.n;
    b.setAttribute('aria-label', `${h.n} ${ZONES[h.id].title} ansehen`);
    b.addEventListener('click', () => openZone(h.id));
    layer.append(b);
    hsEls[h.id] = b;
  });
  api.onFrame = () => {
    api.hotspots.forEach((h) => {
      const p = api.project(h.at());
      const el = hsEls[h.id];
      el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
      el.classList.toggle('is-on', hotspotsOn && !p.behind);
      el.classList.toggle('is-dim', !!current && current !== h.id);
      el.classList.toggle('is-active', current === h.id);
      el.classList.toggle('is-hidden', current === h.id);
    });
  };
}

// Chips (Liste der Bereiche)
const chips = $('#chips');
ORDER.forEach((id) => {
  const z = ZONES[id];
  const li = document.createElement('li');
  li.innerHTML = `<button><span class="num">${z.n}</span>${z.title}${icon('arrow')}</button>`;
  li.querySelector('button').addEventListener('click', () => openZone(id));
  chips.append(li);
});

// Tabs mit gleitender Markierung
const tabs = $('#tabs'), ink = $('.tabs__ink', tabs);
function setTab(view) {
  $$('button', tabs).forEach((b) => {
    const on = b.dataset.view === view;
    b.setAttribute('aria-selected', on);
    if (on) { ink.style.width = `${b.offsetWidth}px`; ink.style.transform = `translateX(${b.offsetLeft}px)`; }
  });
}
$$('button', tabs).forEach((b) => b.addEventListener('click', () => (b.dataset.view === 'overview' ? closeZone() : openZone(b.dataset.view))));
requestAnimationFrame(() => setTab('overview'));
window.addEventListener('resize', () => setTab(current ? ZONES[current].tab : 'overview'));

// Panel mit "Rundum-Blick"
const pImg = $('#panelImg'), pView = $('#panelView');
let pan = { x: 0, min: 0, target: 0, drag: false, lastX: 0, auto: true };
function fillPanel(id) {
  const z = ZONES[id];
  $('#panelNum').textContent = z.n;
  $('#panelTitle').textContent = z.title;
  $('#panelText').textContent = z.text;
  $('#panelList').innerHTML = z.list.map(([ic, label, price], i) =>
    `<li class="reveal-line" style="--d:${0.15 + i * 0.06}s">${icon(ic)}<span>${label}</span><b>${price}</b></li>`).join('');
  ['#panelTitle', '#panelText'].forEach((s, i) => { const el = $(s); el.classList.add('reveal-line'); el.style.setProperty('--d', `${0.05 + i * 0.05}s`); });
  pImg.alt = z.title;
  pImg.onload = () => {
    const w = pImg.getBoundingClientRect().width;
    pan.min = Math.min(0, pView.clientWidth - w);
    pan.x = pan.target = pan.min * 0.5;
    pan.auto = true;
  };
  pImg.src = z.img;
}
function openZone(id) {
  if (!api) return;
  const already = !!current;
  current = id;
  hero.classList.add('is-zoomed');
  setTab(ZONES[id].tab);
  api.flyTo(id);
  api.setShift(desktop() ? 0.17 : 0, desktop() ? 0 : 0.26);
  panel.classList.remove('is-open');
  setTimeout(() => {
    fillPanel(id);
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
  }, already ? 450 : 900);
}
function closeZone() {
  current = null;
  panel.classList.remove('is-open');
  panel.setAttribute('aria-hidden', 'true');
  hero.classList.remove('is-zoomed');
  setTab('overview');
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
    const f = pan.min ? pan.x / pan.min : 0;
    const deg = Math.round(20 + f * 140);
    dialDeg.textContent = `${deg}°`;
    const a = (deg / 180) * Math.PI;
    const x = 20 + 17 * Math.sin(a), y = 20 - 17 * Math.cos(a);
    dialArc.setAttribute('d', `M20 3A17 17 0 ${deg > 180 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  requestAnimationFrame(panLoop);
})(0);

// ---------- Offen / Geschlossen (Zeitzone Zürich) ----------
const HOURS = { 1: [540, 1140], 2: [540, 1140], 3: [540, 1140], 4: [540, 1140], 5: [540, 1140], 6: [510, 1080] };
const DAY = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
function zurichNow() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zurich', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map((p) => [p.type, p.value]));
  return { day: DAY[parts.weekday], min: Number(parts.hour) * 60 + Number(parts.minute) };
}
function nextOpening(day, min) {
  for (let i = 0; i < 8; i++) {
    const d = (day + i) % 7, h = HOURS[d];
    if (h && (i > 0 || min < h[0])) return `${i === 0 ? 'heute' : i === 1 ? 'morgen' : ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d]} ${fmt(h[0])}`;
  }
  return '';
}
function updateStatus() {
  const el = $('#status'), text = $('.status__text', el);
  try {
    const { day, min } = zurichNow(), h = HOURS[day];
    $$('#hours tr').forEach((tr) => tr.classList.toggle('is-today', Number(tr.dataset.day) === day));
    if (h && min >= h[0] && min < h[1]) { el.dataset.state = 'open'; text.textContent = `Jetzt geöffnet · bis ${fmt(h[1])}`; }
    else { el.dataset.state = 'closed'; text.textContent = `Geschlossen · öffnet ${nextOpening(day, min)}`; }
  } catch {
    el.dataset.state = 'unknown';
    text.textContent = 'Mo–Fr 09–19 · Sa 08:30–18';
  }
}
updateStatus();
setInterval(updateStatus, 60_000);

// ---------- Scroll-Effekte ----------
const barEl = $('#bar'), track = $('#track'), hs = $('.hscroll'), steps = $$('#steps li'), stepsEl = $('#steps'), yearEl = $('#storyYear');
let lastY = window.scrollY, ticking = false, shownYear = '2019';
const desktop = () => window.innerWidth > 860;
function onScroll() {
  const y = window.scrollY, vh = window.innerHeight;
  barEl.classList.toggle('is-solid', y > 40);
  barEl.classList.toggle('is-hidden', y > vh && y > lastY + 2 && !current);
  if (y < lastY - 2) barEl.classList.remove('is-hidden');
  lastY = y;

  // Statement: Wörter aufleuchten lassen
  const r = statement.getBoundingClientRect();
  const prog = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
  const lit = Math.round(prog * stWords.length);
  stWords.forEach((w, i) => w.classList.toggle('is-lit', reducedMotion || i < lit));

  // Horizontale Galerie
  if (desktop()) {
    const hr = hs.getBoundingClientRect();
    const total = hs.offsetHeight - vh;
    const p = Math.min(1, Math.max(0, -hr.top / total));
    const maxX = track.scrollWidth - window.innerWidth;
    track.style.transform = `translate3d(${(-p * maxX).toFixed(1)}px,0,0)`;
    $$('.frame', track).forEach((f) => {
      const fr = f.getBoundingClientRect();
      const c = (fr.left + fr.width / 2) / window.innerWidth - 0.5;
      f.style.setProperty('--px', `${(-8 - c * 10).toFixed(2)}%`);
      if (fr.left < window.innerWidth * 0.92) f.classList.add('is-in');
    });
  }

  // Geschichte: aktiver Schritt, Jahreszahl, Fortschrittslinie
  let active = steps[0];
  steps.forEach((s) => { if (s.getBoundingClientRect().top < vh * 0.55) active = s; });
  steps.forEach((s) => s.classList.toggle('is-active', s === active));
  const sr = stepsEl.getBoundingClientRect();
  stepsEl.style.setProperty('--prog', `${Math.min(100, Math.max(0, ((vh * 0.55 - sr.top) / sr.height) * 100)).toFixed(1)}%`);
  if (active.dataset.year !== shownYear) {
    shownYear = active.dataset.year;
    yearEl.classList.add('is-swap');
    setTimeout(() => { yearEl.textContent = shownYear; yearEl.classList.remove('is-swap'); }, reducedMotion ? 0 : 250);
  }
  ticking = false;
}
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
window.addEventListener('resize', onScroll);
onScroll();
