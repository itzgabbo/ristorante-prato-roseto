// Prato Roseto - menu su telefono, header, animazioni discrete (GSAP) e orari di oggi.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var t = function (k, f) { return window.PR_I18N ? window.PR_I18N.t(k, f) : f; };

  // ---------- Menu su telefono ----------
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  function setMenu(open) {
    document.body.classList.toggle('nav-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? t('nav.close', 'Chiudi il menu') : t('nav.open', 'Apri il menu'));
    }
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(!document.body.classList.contains('nav-open')); });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('langchange', function () { setMenu(document.body.classList.contains('nav-open')); });
  }

  // ---------- Header: bordo dopo lo scroll, si nasconde scendendo ----------
  var header = document.querySelector('.site-header');
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 8);
      var goingDown = y > lastY && y > 400;
      header.classList.toggle('is-hidden', goingDown && !document.body.classList.contains('nav-open'));
      document.body.classList.toggle('header-hidden', header.classList.contains('is-hidden'));
    }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Evidenzia il giorno di oggi negli orari ----------
  var day = new Date().getDay(); // 0 = domenica
  document.querySelectorAll('.hours li[data-days]').forEach(function (li) {
    if (li.getAttribute('data-days').split(',').map(Number).indexOf(day) !== -1) li.classList.add('is-today');
  });

  // ---------- Barra in basso su telefono: compare dopo la prima schermata ----------
  var bar = document.querySelector('.actionbar');
  var hero = document.querySelector('.hero');
  var booking = document.getElementById('prenota');
  if (bar && hero && 'IntersectionObserver' in window) {
    var heroVisible = true, bookingVisible = false;
    var update = function () { bar.classList.toggle('is-visible', !heroVisible && !bookingVisible); };
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; update(); }, { threshold: 0.15 }).observe(hero);
    if (booking) new IntersectionObserver(function (e) { bookingVisible = e[0].isIntersecting; update(); }, { threshold: 0.2 }).observe(booking);
  }

  // ---------- Carosello foto: frecce, dito, e scorrimento automatico gentile ----------
  document.querySelectorAll('[data-carousel]').forEach(function (box) {
    var track = box.querySelector('.carousel__track');
    var section = box.closest('section') || document;
    var btns = section.querySelectorAll('.carousel__btn[data-dir]');
    var playBtn = section.querySelector('.carousel__play');
    if (!track || !btns.length) return;
    var slides = track.querySelectorAll('.carousel__slide');

    function base() { return slides.length ? slides[0].offsetLeft : 0; }
    function maxLeft() { return track.scrollWidth - track.clientWidth; }
    function nearest(x) {
      var best = 0, b = base();
      slides.forEach(function (sl, i) {
        if (Math.abs(sl.offsetLeft - b - x) < Math.abs(slides[best].offsetLeft - b - x)) best = i;
      });
      return best;
    }
    function update() {
      var max = maxLeft() - 2;
      btns.forEach(function (b) {
        var dir = Number(b.getAttribute('data-dir'));
        b.disabled = dir < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max;
      });
      var cur = nearest(track.scrollLeft);
      slides.forEach(function (sl, i) { sl.classList.toggle('is-current', i === cur); });
    }

    // va alla foto prima/dopo quella visibile per prima (calcolo esatto, niente scorrimenti a meta')
    var target = null;
    // scorrimento morbido calcolato da noi: uguale su tutti i browser, con una curva dolce
    var anim = null;
    function slideTo(left) {
      if (anim) cancelAnimationFrame(anim);
      var from = track.scrollLeft, dist = left - from, t0 = null, DUR = 900;
      if (Math.abs(dist) < 1) return;
      track.style.scrollSnapType = 'none'; // durante il movimento lo "scatto" disturberebbe
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / DUR);
        var e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // easeInOutCubic
        track.scrollLeft = from + dist * e;
        if (p < 1) anim = requestAnimationFrame(step);
        else { anim = null; track.style.scrollSnapType = ''; update(); }
      }
      anim = requestAnimationFrame(step);
    }
    function goTo(index) {
      target = Math.max(0, Math.min(slides.length - 1, index));
      var left = Math.min(maxLeft(), slides[target].offsetLeft - base());
      if (left >= maxLeft()) target = nearest(maxLeft());
      slideTo(left);
    }
    function go(dir) {
      if (!slides.length) return;
      goTo((target !== null ? target : nearest(track.scrollLeft)) + dir);
    }

    // ---- scorrimento automatico: una foto ogni 4 secondi, poi ricomincia dall'inizio ----
    var DELAY = 4000;
    var timer = null;
    // parte sempre da solo (scelta del titolare); si ferma solo col pulsante pausa o quando qualcuno lo usa
    var stoppedByUser = false;
    var focused = false, onScreen = false, touchedAt = 0;
    function canRun() {
      return !stoppedByUser && !focused && onScreen && !document.hidden && Date.now() - touchedAt > 6000;
    }
    function tick() {
      if (!canRun()) return;
      if (track.scrollLeft >= maxLeft() - 2) goTo(0); else go(1);
    }
    function start() { if (!timer) timer = setInterval(tick, DELAY); box.classList.add('is-auto'); }
    function stop() { clearInterval(timer); timer = null; box.classList.remove('is-auto'); }
    function syncPlay() {
      if (!playBtn) return;
      playBtn.setAttribute('aria-pressed', String(stoppedByUser));
      playBtn.setAttribute('aria-label', stoppedByUser ? t('gal.play', 'Fai scorrere le foto da sole') : t('gal.pause', 'Ferma lo scorrimento automatico'));
    }
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        stoppedByUser = !stoppedByUser;
        if (stoppedByUser) stop(); else { start(); tick(); }
        syncPlay();
      });
      document.addEventListener('langchange', syncPlay);
    }
    // si ferma se il mouse e' sopra, se si usa la tastiera, o se qualcuno tocca/scorre col dito
    // si ferma solo se lo si usa con la tastiera (non per un semplice clic o per il mouse sopra)
    box.addEventListener('focusin', function (e) { focused = e.target.matches(':focus-visible'); });
    box.addEventListener('focusout', function () { focused = false; });
    ['pointerdown', 'touchstart'].forEach(function (ev) {
      track.addEventListener(ev, function () {
        touchedAt = Date.now();
        if (anim) { cancelAnimationFrame(anim); anim = null; track.style.scrollSnapType = ''; }
      }, { passive: true });
    });
    // la rotellina conta solo se scorre di lato (scorrere la pagina sopra le foto non le ferma)
    track.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) touchedAt = Date.now();
    }, { passive: true });
    btns.forEach(function (b) {
      b.addEventListener('click', function () { touchedAt = Date.now(); go(Number(b.getAttribute('data-dir'))); });
    });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; }, { threshold: 0.35 }).observe(box);
    } else { onScreen = true; }

    // quando l'utente scorre col dito, si riparte dalla posizione reale
    var settle;
    track.addEventListener('scroll', function () {
      clearTimeout(settle);
      settle = setTimeout(function () { target = null; }, 180);
      window.requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
    syncPlay();
    if (!stoppedByUser) start();
  });

  // ---------- Animazioni (solo se GSAP e' caricato e l'utente non le ha disattivate) ----------
  // Se GSAP non arriva, la pagina resta semplicemente ferma e tutto visibile.
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var ease = 'power3.out';

  // Prima schermata: entra una volta sola al caricamento
  var heroText = document.querySelectorAll('.hero__text > *');
  var sign = document.querySelector('.hero__sign img');
  var tl = gsap.timeline({ defaults: { ease: ease } });
  if (sign) tl.from(sign, { autoAlpha: 0, y: 24, scale: 0.97, duration: 1.1 }, 0);
  if (heroText.length) tl.from(heroText, { autoAlpha: 0, y: 16, duration: 0.8, stagger: 0.09 }, 0.15);

  // Blocchi di testo: salgono leggermente quando arrivano sullo schermo (una volta)
  gsap.set('[data-reveal-up]', { autoAlpha: 0, y: 16 });
  ScrollTrigger.batch('[data-reveal-up]', {
    start: 'top 88%',
    once: true,
    onEnter: show,
    onLeave: show,      // se si salta oltre (link interni), il testo deve comunque comparire
    onEnterBack: show
  });
  function show(els) {
    gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.7, ease: ease, stagger: 0.08, overwrite: true });
  }

  // Foto: si "aprono" dal basso quando arrivano sullo schermo (una volta)
  gsap.utils.toArray('[data-reveal]').forEach(function (el) {
    gsap.fromTo(el,
      { clipPath: 'inset(14% 0% 0% 0%)', autoAlpha: 0.001 },
      { clipPath: 'inset(0% 0% 0% 0%)', autoAlpha: 1, duration: 1.1, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  // Le immagini e i font cambiano le altezze: ricalcola le posizioni quando sono pronti
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  document.addEventListener('langchange', function () { ScrollTrigger.refresh(); });
})();
