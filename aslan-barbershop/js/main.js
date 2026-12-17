/* Aslan Barbershop – Designkonzept
   Bewegung: GSAP + ScrollTrigger + Lenis. Ohne Skripte oder bei "reduzierte Bewegung" bleibt die Seite
   eine vollständige, ruhige Seite. Die Zeit-Logik (geöffnet/geschlossen, Terminwunsch) läuft immer. */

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

  var barH = function () { return $('.top').offsetHeight; };

  /* ============================================================
     Öffnungszeiten (echte Zeiten von barbershop-aslan.ch)
     Mo bis Fr 10:00 bis 19:00, Sa 09:00 bis 16:00, So geschlossen
     ============================================================ */
  var HOURS = { 0: null, 1: [10, 19], 2: [10, 19], 3: [10, 19], 4: [10, 19], 5: [10, 19], 6: [9, 16] };
  var DAY = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  var MONTH = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  var WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  var SLOT = 30; /* Minuten, Annahme für das Konzept */

  /* Zeit immer in Zürcher Zeit, egal wo der Besucher sitzt */
  var fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short'
  });
  function zurichNow() {
    var o = {};
    fmt.formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    var h = parseInt(o.hour, 10), m = parseInt(o.minute, 10);
    return { y: +o.year, mo: +o.month, d: +o.day, wd: WD[o.weekday], mins: h * 60 + m };
  }
  function hm(mins) { return pad(Math.floor(mins / 60)) + ':' + pad(mins % 60); }

  function statusText(now) {
    var today = HOURS[now.wd];
    if (today && now.mins >= today[0] * 60 && now.mins < today[1] * 60) {
      return { open: true, text: 'Jetzt geöffnet, bis ' + hm(today[1] * 60) + ' Uhr' };
    }
    for (var i = 0; i < 8; i++) {
      var wd = (now.wd + i) % 7, h = HOURS[wd];
      if (!h) continue;
      if (i === 0 && now.mins >= h[0] * 60) continue;
      var when = i === 0 ? 'heute' : i === 1 ? 'morgen' : DAY[wd];
      return { open: false, text: 'Geschlossen, öffnet ' + when + ' um ' + hm(h[0] * 60) + ' Uhr' };
    }
    return { open: false, text: 'Geschlossen' };
  }

  function updateStatus() {
    var now = zurichNow(), s = statusText(now);
    $$('[data-status]').forEach(function (el) {
      el.textContent = s.text;
      el.setAttribute('data-open', s.open ? 'true' : 'false');
    });
    $$('#zeiten [data-day]').forEach(function (row) {
      var today = +row.getAttribute('data-day') === now.wd;
      row.classList.toggle('is-today', today);
      if (today) row.setAttribute('aria-current', 'date'); else row.removeAttribute('aria-current');
    });
  }
  updateStatus();
  setInterval(updateStatus, 30000);

  /* ============================================================
     Terminwunsch in drei Schritten (bucht nichts, sendet nichts)
     ============================================================ */
  var scrollToEl = function (el) {
    var y = el.getBoundingClientRect().top + window.scrollY - barH() - 16;
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: motion ? 'smooth' : 'auto' });
  };

  (function booking() {
    var form = $('#wunsch'); if (!form) return;
    var steps = $$('.step', form);
    var prog = $$('.progress li');
    var result = $('#ergebnis'), wishEl = $('#wunsch-text');
    var optL = $('#opt-leistung'), optT = $('#opt-tag'), optZ = $('#opt-zeit'), hint = $('#hint-zeit');
    var sel = { service: null, day: null, time: null };

    result.setAttribute('aria-live', 'polite');

    function opt(name, value, main, small, disabled, extraClass) {
      var l = document.createElement('label');
      l.className = 'opt' + (extraClass ? ' ' + extraClass : '');
      l.innerHTML = '<input type="radio" name="' + name + '" value="' + value + '"' + (disabled ? ' disabled' : '') + '>' +
        '<span class="opt__in"><span>' + main + '</span>' + (small ? '<small>' + small + '</small>' : '') + '</span>';
      return l;
    }

    /* Schritt 1: Leistungen direkt aus der Preisliste lesen, damit nichts doppelt gepflegt wird */
    $$('.menu .row').forEach(function (row, i) {
      var nameEl = $('.row__name', row), hintEl = $('.row__hint', row);
      var name = nameEl.childNodes[0].textContent.trim() + (hintEl ? ' ' + hintEl.textContent.trim() : '');
      var price = $('.row__price', row).textContent.replace(/\s+/g, ' ').trim();
      var l = opt('leistung', i, name, price);
      l.querySelector('input').dataset.name = name;
      l.querySelector('input').dataset.price = price;
      optL.appendChild(l);
    });

    /* Schritt 2: die nächsten sieben Tage */
    function buildDays() {
      var now = zurichNow(); optT.innerHTML = '';
      for (var i = 0; i < 7; i++) {
        var dt = new Date(Date.UTC(now.y, now.mo - 1, now.d + i, 12));
        var wd = dt.getUTCDay(), h = HOURS[wd];
        var date = dt.getUTCDate() + '. ' + MONTH[dt.getUTCMonth()];
        var closedToday = i === 0 && h && now.mins >= (h[1] * 60 - SLOT);
        var closed = !h || closedToday;
        var prefix = i === 0 ? 'heute, ' : i === 1 ? 'morgen, ' : '';
        var small = !h ? 'geschlossen' : closedToday ? 'heute geschlossen' : prefix + date;
        var l = opt('tag', i, DAY[wd], small, closed);
        var input = l.querySelector('input');
        input.dataset.label = DAY[wd] + ', ' + date; input.dataset.wd = wd; input.dataset.offset = i;
        optT.appendChild(l);
      }
    }

    /* Schritt 3: Uhrzeiten nach den echten Öffnungszeiten */
    function buildSlots() {
      var now = zurichNow(); optZ.innerHTML = '';
      var wd = +sel.day.wd, off = +sel.day.offset, h = HOURS[wd], n = 0;
      for (var m = h[0] * 60; m <= h[1] * 60 - SLOT; m += SLOT) {
        if (off === 0 && m <= now.mins) continue;
        var l = opt('zeit', m, hm(m), '', false);
        optZ.appendChild(l); n++;
      }
      hint.textContent = n ? 'Zeiten nach den Öffnungszeiten, im Takt von ' + SLOT + ' Minuten.' : 'Für diesen Tag sind keine Zeiten mehr frei. Bitte einen anderen Tag wählen.';
    }

    function setStep(n) { /* n = höchster freigeschalteter Schritt */
      steps.forEach(function (s, i) { s.disabled = i + 1 > n; });
      prog.forEach(function (p, i) { p.classList.toggle('is-done', i + 1 < n || (i + 1 === n && false)); });
    }
    function setProgress(done) { prog.forEach(function (p, i) { p.classList.toggle('is-done', i < done); }); }

    function showResult() {
      var s = sel;
      wishEl.textContent = '';
      [s.service.name + ', ' + s.service.price, s.day.label + ', ' + hm(s.time) + ' Uhr'].forEach(function (t) {
        var line = document.createElement('span'); line.textContent = t; wishEl.appendChild(line); wishEl.appendChild(document.createTextNode(' '));
      });
      result.hidden = false;
    }

    form.addEventListener('change', function (e) {
      var t = e.target; if (t.type !== 'radio') return;
      var byPointer = e.detail !== 0 && window.__lastClick === t;
      if (t.name === 'leistung') {
        sel.service = { name: t.dataset.name, price: t.dataset.price }; sel.day = sel.time = null;
        optZ.innerHTML = ''; result.hidden = true;
        buildDays(); setStep(2); setProgress(1);
        if (byPointer) scrollToEl(steps[1]);
      } else if (t.name === 'tag') {
        sel.day = { label: t.dataset.label, wd: t.dataset.wd, offset: t.dataset.offset }; sel.time = null; result.hidden = true;
        buildSlots(); setStep(3); setProgress(2);
        if (byPointer) scrollToEl(steps[2]);
      } else if (t.name === 'zeit') {
        sel.time = +t.value; setProgress(3); showResult();
        if (byPointer) scrollToEl(result);
      }
    });
    form.addEventListener('click', function (e) { window.__lastClick = e.target.closest('input') || e.target; if (e.target.closest('label')) window.__lastClick = e.target.closest('label').querySelector('input'); });

    $('#neu').addEventListener('click', function () {
      form.reset(); sel = { service: null, day: null, time: null };
      optT.innerHTML = ''; optZ.innerHTML = ''; result.hidden = true; setStep(1); setProgress(0);
      scrollToEl(steps[0]);
    });
  })();

  /* ============================================================
     Alles ab hier ist Bewegung (Lenis, GSAP, ScrollTrigger)
     ============================================================ */

  /* Titel: Schrift auf Breite einpassen (auch ohne Bewegung) */
  var title = $('.title');
  function fitTitle() {
    var w = title.clientWidth; if (!w) return;
    $$('.fit', title).forEach(function (el) {
      el.style.fontSize = '100px';
      var cw = el.getBoundingClientRect().width;
      if (cw) el.style.fontSize = (100 * w / cw).toFixed(2) + 'px';
    });
  }

  /* Kopfleiste folgt dem Abschnitt darunter */
  var kopf = $('#kopf');
  var themeIO;
  function watchThemes() {
    if (themeIO) themeIO.disconnect();
    var b = barH();
    themeIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) kopf.setAttribute('data-theme', en.target.getAttribute('data-theme')); });
    }, { rootMargin: '-' + (b + 1) + 'px 0px -' + Math.max(0, window.innerHeight - b - 2) + 'px 0px' });
    $$('[data-theme]').forEach(function (el) { if (el !== kopf) themeIO.observe(el); });
  }
  watchThemes();

  var poleIn = $('.pole__in');
  var setPole = function () { poleIn.style.transform = 'translate3d(0,' + (-((window.scrollY * 0.22) % 16)).toFixed(2) + 'px,0)'; };
  setPole();

  var ready = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  var withFonts = Promise.race([ready, new Promise(function (r) { setTimeout(r, 2500); })]);

  if (!motion) {
    withFonts.then(fitTitle);
    window.addEventListener('resize', function () { fitTitle(); watchThemes(); });
    window.addEventListener('scroll', setPole, { passive: true });
    return;
  }

  /* ---------- Bewegung ---------- */
  gsap.registerPlugin(ScrollTrigger);

  var lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', function () { ScrollTrigger.update(); setPole(); });
  gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
  gsap.ticker.lagSmoothing(0);

  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      var target = id === '#top' ? null : $(id);
      if (id !== '#top' && !target) return;
      e.preventDefault();
      lenis.scrollTo(target || 0, { duration: 1.5, onComplete: function () { if (target) target.focus({ preventScroll: true }); } });
      history.replaceState(null, '', id);
    });
  });

  /* 1. Hero: ASLAN erscheint Buchstabe für Buchstabe und bleibt stehen */
  function splitLetters(el) {
    var text = el.textContent; el.textContent = '';
    return Array.from(text).map(function (c) {
      var o = document.createElement('span'); o.className = 'l';
      var i = document.createElement('span'); i.className = 'l__i'; i.textContent = c;
      o.appendChild(i); el.appendChild(o); return i;
    });
  }
  var bigL = splitLetters($('.title__line--big .fit'));
  var smallL = splitLetters($('.title__line--small .fit'));
  gsap.set(bigL.concat(smallL), { yPercent: 115 });

  withFonts.then(function () {
    fitTitle();
    title.classList.add('is-ready');
    var tl = gsap.timeline({ delay: 0.2 });
    tl.to(bigL, { yPercent: 0, duration: 1.0, ease: 'expo.out', stagger: 0.11 })
      .to(smallL, { yPercent: 0, duration: 0.8, ease: 'expo.out', stagger: 0.045 }, '-=0.55');
    ScrollTrigger.refresh();
  });
  var ro = new ResizeObserver(fitTitle); ro.observe(title);

  /* 3. Preise: Zeilen gleiten beim Scrollen herein */
  $$('.row').forEach(function (row) {
    var name = $('.row__name', row), price = $('.row__price', row);
    gsap.set([name, price], { opacity: 0 });
    ScrollTrigger.create({
      trigger: row, start: 'top 90%', once: true,
      onEnter: function () {
        gsap.fromTo(name, { x: -48, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, ease: 'expo.out' });
        gsap.fromTo(price, { x: 48, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, ease: 'expo.out', delay: 0.08 });
        gsap.delayedCall(0.55, function () { row.classList.add('is-in'); });
      }
    });
  });

  /* 2. Haarschnitt-Sequenz: Canvas-Player mit Schnittkante */
  var seq = (function () {
    var section = $('.seq'), canvas = $('.seq__canvas'), frame = $('.seq__frame'), cut = $('.seq__cut');
    var barFill = $('.seq__bar i'), words = $$('.seq__words .w'), index = $$('.seq__index li');
    var ctx = canvas.getContext('2d', { alpha: false });
    var W = 1, H = 1, dpr = 1, dirty = true;
    var mode = 'stills', before, after, frames = [], count = 0, loaded = 0;
    var target = 0, p = 0, lastIdx = -1;

    function load(src) {
      return new Promise(function (res) { var im = new Image(); im.decoding = 'async'; im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; });
    }
    function name(pattern, i) { return pattern.replace(/%0(\d)d/, function (m, n) { var s = String(i); while (s.length < +n) s = '0' + s; return s; }); }

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = frame.getBoundingClientRect();
      var w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      W = w; H = h; dirty = true;
    }

    function cover(im, scale, fy) {
      var s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * scale;
      var dw = im.naturalWidth * s, dh = im.naturalHeight * s;
      ctx.drawImage(im, (W - dw) / 2, (H - dh) * (fy == null ? 0.5 : fy), dw, dh);
    }

    function nearest(i) {
      for (var k = i; k >= 0; k--) if (frames[k]) return frames[k];
      for (k = i; k < count; k++) if (frames[k]) return frames[k];
      return null;
    }

    function render() {
      if (mode === 'frames') {
        var idx = Math.round(p * (count - 1)), im = nearest(idx);
        if (!im) return;
        cover(im, 1, 0.5);
      } else {
        if (!before || !after) return;
        var t = clamp((p - 0.22) / 0.66, 0, 1);       /* Schnitt läuft von 22 % bis 88 % */
        var zoom = 1 + 0.06 * p, y = t * H;
        cover(before, zoom, 0.5);
        if (y > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, y); ctx.clip(); cover(after, zoom, 0.5); ctx.restore(); }
        var ch = frame.clientHeight;
        cut.style.transform = 'translate3d(0,' + (t * ch - 5).toFixed(1) + 'px,0)';
        cut.style.opacity = (t > 0 && t < 1) ? 1 : 0;
      }
      /* Wörter und Fortschritt */
      var w = p < 0.22 ? 0 : p < 0.55 ? 1 : p < 0.88 ? 2 : 3;
      if (w !== lastIdx) {
        words.forEach(function (el, i) { el.classList.toggle('is-on', i === w); el.classList.toggle('is-past', i < w); });
        index.forEach(function (el, i) { el.classList.toggle('is-on', i === w); el.classList.toggle('is-past', i < w); });
        lastIdx = w;
      }
      barFill.style.clipPath = 'inset(0 ' + ((1 - p) * 100).toFixed(2) + '% 0 0)';
    }

    gsap.ticker.add(function () {
      var d = target - p;
      if (Math.abs(d) > 0.0004) { p += d * 0.2; dirty = true; } else if (p !== target) { p = target; dirty = true; }
      if (dirty) { dirty = false; render(); }
    });

    new ResizeObserver(size).observe(frame);
    size();

    /* Quelle wählen: echte Frames, wenn frames/manifest.json existiert, sonst Platzhalterfotos */
    fetch('frames/manifest.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
      .then(function (m) {
        if (m && m.count > 1 && m.pattern) {
          mode = 'frames'; count = m.count; frames = new Array(count);
          var next = 0, active = 0, MAX = 6;
          (function pump() {
            while (active < MAX && next < count) {
              (function (i) {
                active++;
                load(name(m.pattern, i + (m.start == null ? 1 : m.start))).then(function (im) { frames[i] = im; loaded++; active--; dirty = true; pump(); });
              })(next++);
            }
          })();
        } else {
          return Promise.all([load($('.seq__still--vorher').getAttribute('src')), load($('.seq__still--nachher').getAttribute('src'))])
            .then(function (a) { before = a[0]; after = a[1]; dirty = true; });
        }
      });

    ScrollTrigger.create({
      trigger: section, start: 'top top', pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      end: function () { return '+=' + (window.innerWidth < 900 ? 320 : 400) + '%'; },
      onUpdate: function (self) { target = self.progress; }
    });
    return { mode: function () { return mode; } };
  })();

  /* Effekte nach Eingabegerät */
  var mm = gsap.matchMedia();

  mm.add('(hover: hover) and (pointer: fine)', function () {
    /* Bilder neigen sich leicht zur Maus */
    var tilts = $$('.hero__photo, .seq__frame').map(function (el) {
      gsap.set(el, { transformPerspective: 1000 });
      return { el: el, rx: gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3' }), ry: gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3' }) };
    });
    var onMove = function (e) {
      tilts.forEach(function (t) {
        var r = t.el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        var nx = clamp((e.clientX - (r.left + r.width / 2)) / (innerWidth / 2), -1, 1);
        var ny = clamp((e.clientY - (r.top + r.height / 2)) / (innerHeight / 2), -1, 1);
        t.ry(nx * 4); t.rx(-ny * 3);
      });
    };
    window.addEventListener('pointermove', onMove);

    /* Magnetische Buttons */
    var cleanups = [];
    $$('[data-magnet]').forEach(function (b) {
      var qx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), qy = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      var move = function (e) {
        var r = b.getBoundingClientRect(), pad2 = 70;
        var inside = e.clientX > r.left - pad2 && e.clientX < r.right + pad2 && e.clientY > r.top - pad2 && e.clientY < r.bottom + pad2;
        if (!inside) { qx(0); qy(0); return; }
        qx((e.clientX - (r.left + r.width / 2)) * 0.28); qy((e.clientY - (r.top + r.height / 2)) * 0.28);
      };
      window.addEventListener('pointermove', move); cleanups.push(function () { window.removeEventListener('pointermove', move); });
    });
    return function () {
      window.removeEventListener('pointermove', onMove);
      cleanups.forEach(function (c) { c(); });
      tilts.forEach(function (t) { gsap.set(t.el, { rotationX: 0, rotationY: 0 }); });
    };
  });

  mm.add('(hover: none), (pointer: coarse)', function () {
    /* Handy: sanftes Parallax beim Scrollen statt Gyroskop */
    $$('[data-parallax]').forEach(function (fig) {
      var img = $('img', fig);
      gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.fromTo('.title', { yPercent: 0 }, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  });

  window.addEventListener('resize', watchThemes);
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
