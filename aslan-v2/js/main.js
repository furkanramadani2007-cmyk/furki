/* Aslan Barbershop v2 – Designkonzept
   Bewegung: GSAP + ScrollTrigger + Lenis. Ohne Skripte oder bei "reduzierte Bewegung"
   bleibt eine vollständige, ruhige Seite. Zeit-Logik und Terminwunsch laufen immer. */

(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  var motion = root.classList.contains('motion');
  var hasLibs = !!(window.gsap && window.ScrollTrigger && window.Lenis);
  if (motion && !hasLibs) { root.classList.remove('motion'); motion = false; }
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ============================================================
     Öffnungszeiten (echt, barbershop-aslan.ch, Stand 16.12.2026)
     Mo bis Fr 10:00 bis 19:00, Sa 09:00 bis 16:00, So geschlossen
     ============================================================ */
  var HOURS = { 0: null, 1: [10, 19], 2: [10, 19], 3: [10, 19], 4: [10, 19], 5: [10, 19], 6: [9, 16] };
  var DAY = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  var MONTH = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  var WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  var SLOT = 30; /* Minuten, Annahme für das Konzept */

  var fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short'
  });
  function zurichNow() {
    var o = {};
    fmt.formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    return { y: +o.year, mo: +o.month, d: +o.day, wd: WD[o.weekday], mins: parseInt(o.hour, 10) * 60 + parseInt(o.minute, 10) };
  }
  function hm(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }

  function statusText(now) {
    var t = HOURS[now.wd];
    if (t && now.mins >= t[0] * 60 && now.mins < t[1] * 60) return { open: true, text: 'Jetzt geöffnet – bis ' + hm(t[1] * 60) };
    for (var i = 0; i < 8; i++) {
      var wd = (now.wd + i) % 7, h = HOURS[wd];
      if (!h) continue;
      if (i === 0 && now.mins >= h[0] * 60) continue;
      return { open: false, text: 'Geschlossen, öffnet ' + (i === 0 ? 'heute' : i === 1 ? 'morgen' : DAY[wd]) + ' um ' + hm(h[0] * 60) + ' Uhr' };
    }
    return { open: false, text: 'Geschlossen' };
  }
  function updateStatus() {
    var now = zurichNow(), s = statusText(now);
    $$('[data-status]').forEach(function (el) { el.textContent = s.text; el.setAttribute('data-open', s.open ? 'true' : 'false'); });
    $$('#zeiten [data-day]').forEach(function (row) {
      var today = +row.getAttribute('data-day') === now.wd;
      row.classList.toggle('is-today', today);
      if (today) row.setAttribute('aria-current', 'date'); else row.removeAttribute('aria-current');
    });
  }
  updateStatus();
  setInterval(updateStatus, 30000);

  /* ============================================================
     Terminwunsch: Leistung → Tag → Uhrzeit (bucht nichts, sendet nichts)
     ============================================================ */
  (function booking() {
    var form = $('#wunsch'); if (!form) return;
    var steps = $$('.step', form), nav = $$('.steps-nav li');
    var optL = $('#opt-leistung'), optT = $('#opt-tag'), optZ = $('#opt-zeit'), hint = $('#hint-zeit');
    var result = $('#ergebnis'), wishEl = $('#wunsch-text'), back = $('#zurueck');
    var sel = {}, current = 1;
    result.setAttribute('aria-live', 'polite');

    function opt(name, value, main, small, disabled) {
      var l = document.createElement('label'); l.className = 'opt';
      l.innerHTML = '<input type="radio" name="' + name + '" value="' + value + '"' + (disabled ? ' disabled' : '') + '>' +
        '<span class="opt__in"><span>' + main + '</span>' + (small ? '<small>' + small + '</small>' : '') + '</span>';
      return l;
    }

    /* Leistungen aus der Preisliste lesen, damit nichts doppelt gepflegt wird */
    $$('#preisliste li').forEach(function (t, i) {
      var l = opt('leistung', i, t.dataset.name, t.dataset.price);
      var inp = l.querySelector('input'); inp.dataset.name = t.dataset.name; inp.dataset.price = t.dataset.price;
      optL.appendChild(l);
    });

    function buildDays() {
      var now = zurichNow(); optT.innerHTML = '';
      for (var i = 0; i < 7; i++) {
        var dt = new Date(Date.UTC(now.y, now.mo - 1, now.d + i, 12));
        var wd = dt.getUTCDay(), h = HOURS[wd], date = dt.getUTCDate() + '. ' + MONTH[dt.getUTCMonth()];
        var lateToday = i === 0 && h && now.mins >= (h[1] * 60 - SLOT);
        var small = !h ? 'geschlossen' : lateToday ? 'heute vorbei' : (i === 0 ? 'heute, ' : i === 1 ? 'morgen, ' : '') + date;
        var l = opt('tag', i, DAY[wd], small, !h || lateToday);
        var inp = l.querySelector('input'); inp.dataset.label = DAY[wd] + ', ' + date; inp.dataset.wd = wd; inp.dataset.offset = i;
        optT.appendChild(l);
      }
    }
    function buildSlots() {
      var now = zurichNow(); optZ.innerHTML = '';
      var h = HOURS[+sel.day.wd], off = +sel.day.offset, n = 0;
      for (var m = h[0] * 60; m <= h[1] * 60 - SLOT; m += SLOT) {
        if (off === 0 && m <= now.mins) continue;
        optZ.appendChild(opt('zeit', m, hm(m), '', false)); n++;
      }
      hint.textContent = n ? 'Im Takt von ' + SLOT + ' Minuten, nach den Öffnungszeiten.' : 'Heute ist keine Zeit mehr frei. Bitte einen anderen Tag wählen.';
    }

    function show(n) {
      var from = steps[current - 1], to = steps[n - 1];
      steps.forEach(function (s, i) { s.disabled = i + 1 > Math.max(n, 1) && s !== result; });
      nav.forEach(function (li, i) { li.classList.toggle('is-on', i + 1 === Math.min(n, 3)); li.classList.toggle('is-done', i + 1 < n); });
      back.hidden = n === 1;
      var swap = function () { from.classList.remove('is-active'); if (to === result) to.hidden = false; to.classList.add('is-active'); };
      if (motion && from !== to) {
        var dir = n > current ? 1 : -1;
        gsap.to(from, { opacity: 0, x: -24 * dir, duration: 0.22, ease: 'power2.in', onComplete: function () {
          swap(); gsap.fromTo(to, { opacity: 0, x: 24 * dir }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform,opacity' });
        } });
      } else swap();
      current = n;
      var focusEl = to.querySelector('input:not([disabled]), a'); if (focusEl && n > 1) setTimeout(function () { focusEl.focus({ preventScroll: true }); }, motion ? 300 : 0);
    }

    form.addEventListener('change', function (e) {
      var t = e.target; if (t.type !== 'radio') return;
      if (t.name === 'leistung') { sel = { service: { name: t.dataset.name, price: t.dataset.price } }; buildDays(); show(2); }
      else if (t.name === 'tag') { sel.day = { label: t.dataset.label, wd: t.dataset.wd, offset: t.dataset.offset }; buildSlots(); show(3); }
      else if (t.name === 'zeit') {
        sel.time = +t.value; wishEl.textContent = '';
        [sel.service.name + ', ' + sel.service.price, sel.day.label + ', ' + hm(sel.time) + ' Uhr'].forEach(function (s) {
          var sp = document.createElement('span'); sp.textContent = s; wishEl.appendChild(sp);
        });
        show(4);
      }
    });
    back.addEventListener('click', function () { if (current > 1) show(current - 1); });
  })();

  /* Ladeanzeige: Schriften, Seite und 3D-Szene */
  (function loader() {
    var pctEl = $('.loader__pct'), logo = $('.loader__logo');
    var done = 0, total = 3, shown = 0;
    function tick() { done++; }
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(tick);
    if (document.readyState === 'complete') tick(); else window.addEventListener('load', tick);
    window.addEventListener('scenes-ready', tick, { once: true });
    var start = Date.now();
    (function step() {
      if (!root.classList.contains('is-loading')) { window.dispatchEvent(new Event('page-ready')); return; }
      var target = Math.min(100, (done / total) * 100);
      shown += (target - shown) * 0.12;
      pctEl.textContent = Math.round(shown);
      logo.style.setProperty('--p', shown.toFixed(1));
      logo.style.setProperty('--f', clamp((shown - 62) / 30, 0, 1).toFixed(2));
      var minTime = motion ? 1400 : 0;
      if ((done >= total && shown > 98.5 && Date.now() - start > minTime) || Date.now() - start > 3200) {
        root.classList.remove('is-loading'); window.dispatchEvent(new Event('page-ready')); return;
      }
      requestAnimationFrame(step);
    })();
  })();


  /* Lightbox für die Fade-Galerie (Tippen oder Klick) */
  (function lightbox() {
    var box = document.createElement('div'); box.className = 'lb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Grossansicht');
    box.innerHTML = '<img alt=""><button class="lb__x" type="button" aria-label="Schliessen">×</button>';
    document.body.appendChild(box);
    var img = box.querySelector('img');
    function close() { box.classList.remove('is-open'); }
    box.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    $$('.nk').forEach(function (b) {
      b.addEventListener('click', function () { var i = b.querySelector('img'); img.src = i.currentSrc || i.src; img.alt = i.alt; box.classList.add('is-open'); box.querySelector('.lb__x').focus(); });
    });
  })();

  /* Hero-Film: nur abspielen, wenn Bewegung erlaubt und sichtbar */
  var heroVid = $('.film__video');
  if (heroVid) {
    if (!motion) { heroVid.pause(); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) heroVid.play().catch(function () {}); else heroVid.pause(); }); }, { threshold: 0.15 }).observe(heroVid);
    } else heroVid.play().catch(function () {});
  }
  var storyVid = $('.story__video');
  if (storyVid && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en, o) { if (en[0].isIntersecting) { storyVid.preload = 'auto'; storyVid.load(); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe($('.nacken'));
  }
  if (storyVid && !motion) storyVid.setAttribute('controls', '');


  /* Preisliste: beim Berühren erscheint das passende Werkzeug */
  (function priceTools() {
    var rows = $$('#preisliste li'), tl = $$('.nummer__obj .tl');
    function pick(li) {
      var name = li.getAttribute('data-tool');
      tl.forEach(function (t) { t.classList.toggle('is-on', t.getAttribute('data-tool') === name); });
      rows.forEach(function (r) { r.classList.toggle('is-active', r === li); });
    }
    rows.forEach(function (li) {
      ['pointerenter', 'focusin', 'click'].forEach(function (ev) { li.addEventListener(ev, function () { pick(li); }); });
    });
    if (rows[0]) pick(rows[0]);
  })();


  /* Löwe: vorgerenderte Kamerafahrt (Bildfolge), vom Scrollen gesteuert */
  (function lionSeq() {
    var canvas = $('.lion__canvas'); if (!canvas) return;
    var ctx = canvas.getContext('2d'), mobile = window.innerWidth < 700, N = mobile ? 60 : 90;
    var dir = 'media/loewe/' + (mobile ? 'handy' : 'desktop') + '/';
    var imgs = new Array(N), cur = -1, shown = 0, nextLoad = 1, ready = false, sx = 0, px = 0;
    function fit() { var r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d); cur = -1;
      if (dc) { dc.width = canvas.width; dc.height = canvas.height; } }
    function draw(i) {
      var im = imgs[i]; if (!im || !im.complete || !im.naturalWidth) return false;
      var cw = canvas.width, ch = canvas.height, k = Math.max(cw / im.naturalWidth, ch / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cw, ch); ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h); return true;
    }
    /* Staub: feine Körner im Lichtkegel, langsam schwebend (nur im Browser, nicht im Render) */
    var dc = $('.lion__dust'), dx = dc && dc.getContext('2d'), grains = [], NG = mobile ? 26 : 56, tPrev = 0;
    for (var g = 0; g < NG; g++) grains.push({ x: Math.random(), y: Math.random(), r: 0.5 + Math.random() * 1.1, vx: (Math.random() - 0.5) * 0.006, vy: -0.004 - Math.random() * 0.008, ph: Math.random() * 6.28, sp: 0.2 + Math.random() * 0.4 });
    function dust(now, p) {
      if (!dc || !motion) return;
      var w = dc.width, h = dc.height, dt = Math.min(0.05, (now - tPrev) / 1000 || 0.016), th = 0.38 * (1 - p); tPrev = now;
      dx.clearRect(0, 0, w, h);
      for (var k = 0; k < grains.length; k++) {
        var q = grains[k]; q.x += (q.vx + Math.sin(now / 4000 * q.sp + q.ph) * 0.003) * dt * 1; q.y += q.vy * dt;
        if (q.y < -0.02) { q.y = 1.02; q.x = Math.random(); } if (q.x < -0.02) q.x = 1.02; if (q.x > 1.02) q.x = -0.02;
        var rx = q.x - 0.5, ry = q.y * h / w, phi = Math.atan2(rx, Math.max(ry, 0.001));
        var wgt = Math.exp(-Math.pow((phi - th) / 0.22, 2)) * (0.35 + 0.65 * Math.min(1, q.y * 1.4)) * Math.min(1, q.y * 6);
        var a = 0.95 * wgt * (0.6 + 0.4 * Math.sin(now / 1800 * q.sp + q.ph)); if (a < 0.02) continue;
        dx.fillStyle = 'rgba(255,214,160,' + a.toFixed(3) + ')'; dx.beginPath(); dx.arc(q.x * w, q.y * h, q.r * 1.25 * (window.devicePixelRatio || 1), 0, 6.283); dx.fill();
      }
    }
    /* Glanzstreifen: einmal goldener Schimmer über die Mähne, wenn die Fahrt am Ende ist */
    var tmp = document.createElement('canvas'), tx = tmp.getContext('2d'), sheen = { run: false, done: false, t0: 0, dirty: false, tm: null };
    function paintSheen(im, u) {
      var cw = canvas.width, ch = canvas.height; if (tmp.width !== cw || tmp.height !== ch) { tmp.width = cw; tmp.height = ch; }
      var k = Math.max(cw / im.naturalWidth, ch / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
      tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, cw, ch); tx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
      tx.globalCompositeOperation = 'multiply'; tx.fillStyle = 'rgb(255,196,96)'; tx.fillRect(0, 0, cw, ch);
      tx.globalCompositeOperation = 'lighter'; tx.drawImage(tmp, 0, 0);
      var e = u * u * (3 - 2 * u), bx = cw * (0.32 + 0.4 * e), bw = cw * 0.07, gr = tx.createLinearGradient(bx - bw, -bw * 0.5, bx + bw, bw * 0.5);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      tx.globalCompositeOperation = 'destination-in'; tx.fillStyle = gr; tx.fillRect(0, 0, cw, ch);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(Math.PI * u); ctx.drawImage(tmp, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    function sheenStart() {
      sheen.run = true; sheen.t0 = performance.now() + 500; sheen.done = true;
      sheen.tm = setTimeout(function () { var a = $('.lion__aslan'); if (a) a.classList.add('is-on'); }, 2900);
    }
    function sheenReset() { sheen.run = false; sheen.done = false; clearTimeout(sheen.tm); var a = $('.lion__aslan'); if (a) a.classList.remove('is-on'); }
    function load(i, cb) { var im = new Image(); im.decoding = 'async'; im.onload = cb || null; im.onerror = cb || null; im.src = dir + 'f' + String(i).padStart(3, '0') + '.webp'; imgs[i] = im; }
    function more() { var n = 0; while (n < 6 && nextLoad < N) { load(nextLoad++, function () { more(); }); n++; if (n >= 2) break; } }
    function frame() {
      var p = motion ? ((window.__lion && window.__lion.p) || 0) : 1;
      shown += (p * (N - 1) - shown) * 0.2; if (Math.abs(p * (N - 1) - shown) < 0.02) shown = p * (N - 1);
      var i = Math.round(shown); while (i > 0 && !(imgs[i] && imgs[i].complete && imgs[i].naturalWidth)) i--;
      var now = performance.now(), u = sheen.run ? (now - sheen.t0) / 1900 : -1;
      if (motion && p >= 0.985 && !sheen.done && imgs[N - 1] && imgs[N - 1].complete) sheenStart();
      if (motion && p < 0.8 && sheen.done) sheenReset();
      if (sheen.run && u >= 1) { sheen.run = false; sheen.dirty = true; }
      if (i !== cur || (sheen.run && u >= 0) || sheen.dirty) {
        if (draw(i)) { cur = i; sheen.dirty = false; if (sheen.run && u >= 0 && imgs[i].naturalWidth) paintSheen(imgs[i], u); }
      }
      dust(now, p);
      sx += (px - sx) * 0.06; canvas.parentNode.style.setProperty('--sx', sx.toFixed(3));
      requestAnimationFrame(frame);
    }
    fit(); window.addEventListener('resize', fit);
    window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') px = (e.clientX / window.innerWidth - 0.5) * 2; }, { passive: true });
    window.addEventListener('deviceorientation', function (e) { if (e.gamma != null) px = clamp(e.gamma / 30, -1, 1); }, { passive: true });
    load(0, function () {
      draw(0); cur = 0; canvas.classList.add('is-in'); ready = true;
      if (!motion) { load(N - 1, function () { shown = N - 1; }); }
      more(); window.dispatchEvent(new Event('scenes-ready'));
    });
    setTimeout(function () { if (!ready) window.dispatchEvent(new Event('scenes-ready')); }, 2500);
    requestAnimationFrame(frame);
  })();


  /* Google-Karte erst nach dem Tippen laden (Datenschutz) */
  (function map() {
    var b = $('#karteLaden'), box = $('#karte'); if (!b || !box) return;
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.title = 'Karte: Freiestrasse 12, 8610 Uster'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      f.src = 'https://www.google.com/maps?q=Freiestrasse+12,+8610+Uster&hl=de&z=16&output=embed';
      box.innerHTML = ''; box.appendChild(f); box.classList.add('is-loaded');
    });
  })();

  /* Kopfleiste bekommt Glas, sobald der Löwe vorbei ist */
  var kopf = $('#kopf');
  function headState() { kopf.classList.toggle('is-solid', window.scrollY > window.innerHeight * 1.2); }
  headState(); window.addEventListener('scroll', headState, { passive: true });

  if (!motion) return;

  /* ============================================================
     Ab hier Bewegung
     ============================================================ */
  gsap.registerPlugin(ScrollTrigger);
  var lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
  gsap.ticker.lagSmoothing(0);

  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); if (id.length < 2) return;
      var t = $(id); if (!t) return; e.preventDefault();
      lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.6, onComplete: function () { t.focus && t.focus({ preventScroll: true }); } });
    });
  });

  /* 1 + 2. Der Löwe: Licht schwenkt, Kamera fährt vorbei, ASLAN füllt sich mit Gold */
  window.__lion = { p: 0 };
  gsap.timeline({
    scrollTrigger: { trigger: '.lion', start: 'top top', end: '+=200%', pin: '.lion__stage', scrub: 0.7, anticipatePin: 1,
      onUpdate: function (self) { window.__lion.p = self.progress; } }
  })
    .fromTo('.lion__beam', { rotation: -22 }, { rotation: 0, ease: 'none', duration: 1 }, 0)
    .to('.lion__text', { opacity: 0, y: 40, ease: 'none', duration: 0.35 }, 0)
    .to(['.lion__note', '.lion__mean'], { opacity: 0, duration: 0.2 }, 0)

  /* Einstieg nach dem Laden */
  window.addEventListener('page-ready', function () {
    gsap.from('.lion__beam', { opacity: 0, duration: 1.6, ease: 'power2.out' });
        gsap.from('.film__title', { yPercent: 18, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.1 });
    gsap.from(['.film__logo', '.film__line', '.film__sub', '.status--hero', '.film__actions'], { opacity: 0, y: 16, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.5 });
  }, { once: true });

  /* Hero: langsame Kamerafahrt, beim Scrollen weiter hinein */
  gsap.to('.film__media', { scale: 1.22, ease: 'none', scrollTrigger: { trigger: '.film', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.film__text', { yPercent: -12, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.film', start: '40% top', end: 'bottom top', scrub: true } });

  /* 3. Galerie: Karten steigen nacheinander auf */
  gsap.from('.nacken .big > *', { yPercent: 50, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.nacken', start: 'top 70%' } });
  ScrollTrigger.batch('.nacken__grid li', { start: 'top 90%', onEnter: function (b) { gsap.from(b, { y: 60, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.1 }); } });

  /* 7. Preise: Zeilen gleiten ein */
  gsap.from('.nummer .big > *', { yPercent: 50, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.nummer', start: 'top 70%' } });
  gsap.from('#preisliste li', { x: -40, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07, scrollTrigger: { trigger: '#preisliste', start: 'top 80%' } });

  /* 4. Story: Reel läuft mit dem Scrollen, Worte leuchten auf */
  var words = $$('.sw'), bar = $('.story__bar i'), last = -1, vTarget = 0, vNow = 0, vReady = false;
  if (storyVid) {
    storyVid.addEventListener('loadedmetadata', function () { vReady = true; });
    if (storyVid.readyState >= 1) vReady = true;
    gsap.ticker.add(function () {
      if (!vReady || !storyVid.duration) return;
      vNow += (vTarget - vNow) * 0.2;
      var t = vNow * (storyVid.duration - 0.08);
      if (Math.abs(storyVid.currentTime - t) > 0.03) { try { storyVid.currentTime = t; } catch (e) {} }
    });
  }
  ScrollTrigger.create({
    trigger: '.story', start: 'top top', end: '+=300%', pin: '.story__stage', scrub: true,
    onUpdate: function (self) {
      var p = self.progress, idx = Math.min(3, Math.floor(p * 4));
      vTarget = p;
      gsap.set(bar, { scaleX: p });
      if (idx !== last) {
        last = idx;
        words.forEach(function (w, i) { w.classList.toggle('is-on', i === idx); w.classList.toggle('is-past', i < idx); });
      }
    }
  });

  /* 5. Lounge und Werkzeug: Bilder gleiten mit verschiedener Geschwindigkeit */
  $$('[data-speed]').forEach(function (el) {
    var sp = parseFloat(el.getAttribute('data-speed')) || 0.1;
    gsap.fromTo(el, { y: function () { return sp * 320; } }, { y: function () { return -sp * 320; }, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });

  /* 6. Termin: Glas-Karte schwebt herein */
  gsap.fromTo('.book__bg', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.book', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.glass', { y: 90, opacity: 0, scale: 0.96, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.book', start: 'top 70%' } });

  $$('.h2').forEach(function (h) { gsap.from(h, { yPercent: 30, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } }); });

  /* 7. Magnetische Buttons und kippende Glas-Karte (nur mit Maus) */
  if (finePointer) {
    $$('[data-magnet]').forEach(function (el) {
      var xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' }), yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.3); yTo((e.clientY - r.top - r.height / 2) * 0.4); });
      el.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
    });
    var card = $('[data-tilt-card]');
    var rx = gsap.quickTo(card, 'rotationX', { duration: 0.8, ease: 'power3.out' }), ry = gsap.quickTo(card, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    gsap.set(card, { transformPerspective: 1200 });
    $('.book').addEventListener('pointermove', function (e) { rx(((e.clientY / window.innerHeight) - 0.5) * -6); ry(((e.clientX / window.innerWidth) - 0.5) * 8); });
    $('.book').addEventListener('pointerleave', function () { rx(0); ry(0); });
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
