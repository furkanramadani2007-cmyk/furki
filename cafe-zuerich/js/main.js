/* Café Tannegg – Bewegung
   Zwei inszenierte Momente, beide mit dem Scrollen verbunden:
   1. Der Titel fährt buchstabenweise auseinander und gibt den Satz dahinter frei.
   2. Ein Bild wächst aus der Mitte auf Vollbild, drei Sätze blenden nacheinander ein.
   Alles andere bleibt ruhig. Ohne Skripte oder bei reduzierter Bewegung gibt es die statische Seite. */

(function () {
  var root = document.documentElement;

  if (!root.classList.contains('motion')) return;
  if (!window.gsap || !window.ScrollTrigger || !window.Lenis) {
    root.classList.remove('motion'); // Bibliotheken fehlen: statische Seite zeigen
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* Weiches Scrollen, mit ScrollTrigger im Gleichschritt */
  var lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
  gsap.ticker.lagSmoothing(0);

  /* Sprungmarken: mit Lenis scrollen und den Fokus sauber setzen */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      var target = id === '#top' ? document.body : document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      /* Der Abstand zur festen Leiste kommt aus scroll-padding-top im CSS */
      lenis.scrollTo(id === '#top' ? 0 : target, {
        duration: 1.6,
        onComplete: function () {
          if (id !== '#top') target.focus({ preventScroll: true });
        }
      });
      history.replaceState(null, '', id);
    });
  });

  /* Titel in Buchstaben teilen */
  function splitChars(el) {
    var text = el.textContent.trim();
    el.textContent = '';
    return Array.from(text).map(function (c) {
      var s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      el.appendChild(s);
      return s;
    });
  }

  function build() {
    var lines = Array.from(document.querySelectorAll('.title .line'));
    var chars = lines.map(splitChars);

    /* Abstand eines Buchstabens zur Bildmitte, unabhängig von aktuellen Transformationen */
    function spread(index, el) {
      var line = el.parentNode;
      var r = line.getBoundingClientRect();
      var centre = r.left + el.offsetLeft + el.offsetWidth / 2;
      var dx = centre - window.innerWidth / 2;
      var dir = dx < 0 ? -1 : 1;
      return dx * 1.9 + dir * window.innerWidth * 0.55;
    }

    /* 1. Hero */
    var hero = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.hero', start: 'top top', end: '+=170%',
        scrub: 0.6, pin: true, anticipatePin: 1, invalidateOnRefresh: true
      }
    });
    hero
      .to(chars[0].concat(chars[1]), { x: spread, ease: 'power2.in', duration: 0.9 }, 0)
      .to(lines[0], { yPercent: -14, ease: 'power1.in', duration: 0.9 }, 0)
      .to(lines[1], { yPercent: 14, ease: 'power1.in', duration: 0.9 }, 0)
      .to('.hero__meta', { opacity: 0, duration: 0.15 }, 0)
      .to('.hero__lead', { opacity: 1, duration: 0.3 }, 0.82);

    /* 2. Szene */
    var texts = gsap.utils.toArray('.scene__texts p');
    var scene = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.scene', start: 'top top', end: '+=380%',
        scrub: 0.6, pin: true, anticipatePin: 1
      }
    });
    scene
      .fromTo('.scene__frame', { scale: 0.3 }, { scale: 1, ease: 'power2.inOut', duration: 1.3 }, 0)
      .fromTo('.scene__frame img', { scale: 1 }, { scale: 1.14, duration: 4 }, 0);

    var at = 1.15;
    texts.forEach(function (p, i) {
      scene.to(p, { opacity: 1, duration: 0.35 }, at);
      if (i < texts.length - 1) scene.to(p, { opacity: 0, duration: 0.35 }, at + 0.95);
      at += 1.1;
    });
    scene.to({}, { duration: 0.5 }); // kurzes Halten am Ende

    /* Schrift kann nach dem Aufbau noch nachladen: Messwerte neu holen */
    ScrollTrigger.refresh();
  }

  var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([ready, new Promise(function (r) { setTimeout(r, 2500); })]).then(build);

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
