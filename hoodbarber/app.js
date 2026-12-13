import { startScene } from './scene.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- 3D-Hero ----------
const stage = document.getElementById('stage');
try {
  const result = startScene({ canvas: document.getElementById('scene'), stage, reducedMotion });
  if (!result) stage.classList.add('no-webgl');
} catch (err) {
  console.warn('3D-Szene nicht verfügbar, zeige Foto stattdessen.', err);
  stage.classList.add('no-webgl');
}

// ---------- Offen / Geschlossen (Zeitzone Zürich) ----------
const HOURS = { 1: [540, 1140], 2: [540, 1140], 3: [540, 1140], 4: [540, 1140], 5: [540, 1140], 6: [510, 1080] };
const DAY = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

function zurichNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zurich', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).map((p) => [p.type, p.value])
  );
  return { day: DAY[parts.weekday], min: Number(parts.hour) * 60 + Number(parts.minute) };
}

function nextOpening(day, min) {
  for (let i = 0; i < 8; i++) {
    const d = (day + i) % 7, h = HOURS[d];
    if (h && (i > 0 || min < h[0])) {
      const label = i === 0 ? 'heute' : i === 1 ? 'morgen' : ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d];
      return `${label} ${fmt(h[0])}`;
    }
  }
  return '';
}

function updateStatus() {
  const el = document.getElementById('status');
  const text = el.querySelector('.status__text');
  try {
    const { day, min } = zurichNow();
    const h = HOURS[day];
    document.querySelectorAll('#hours tr').forEach((tr) => tr.classList.toggle('is-today', Number(tr.dataset.day) === day));
    if (h && min >= h[0] && min < h[1]) {
      el.dataset.state = 'open';
      text.textContent = `Jetzt geöffnet · bis ${fmt(h[1])}`;
    } else {
      el.dataset.state = 'closed';
      text.textContent = `Geschlossen · öffnet ${nextOpening(day, min)}`;
    }
  } catch {
    el.dataset.state = 'unknown';
    text.textContent = 'Mo–Fr 09–19 · Sa 08:30–18';
  }
}
updateStatus();
setInterval(updateStatus, 60_000);

// ---------- Navigation ----------
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('is-solid', window.scrollY > 40);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// ---------- Einblenden beim Scrollen ----------
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  });
}, { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 80}ms`;
  io.observe(el);
});

// ---------- Galerie: 3D-Neigung + Lightbox ----------
const box = document.getElementById('lightbox');
const boxImg = box.querySelector('img');
document.querySelectorAll('.tile').forEach((tile) => {
  if (!reducedMotion && window.matchMedia('(hover: hover)').matches) {
    tile.addEventListener('pointermove', (e) => {
      const r = tile.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      tile.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(10px)`;
    });
    tile.addEventListener('pointerleave', () => { tile.style.transform = ''; });
  }
  tile.addEventListener('click', () => {
    const img = tile.querySelector('img');
    boxImg.src = tile.dataset.full;
    boxImg.alt = img.alt;
    box.showModal();
  });
});
box.querySelector('.lightbox__close').addEventListener('click', () => box.close());
box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
