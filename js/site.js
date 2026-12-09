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

  // ---------- Carosello foto: scorre da solo in modo continuo, come un nastro ----------
  // Le foto sono duplicate in coda: quando il primo giro finisce si riparte senza salti.
  // Si ferma se qualcuno lo usa (dito, frecce, tastiera) e riparte da solo dopo qualche secondo;
  // il pulsante pausa lo ferma del tutto.
  // Le foto arrivano dal database (pannello admin > Foto della home). Se il server non risponde,
  // restano quelle scritte nella pagina. Se nel pannello non c'e' nessuna foto, la sezione sparisce.
  document.querySelectorAll('[data-carousel]').forEach(function (box) {
    var src = box.getAttribute('data-src');
    if (!src || !window.fetch) { setupCarousel(box); return; }
    fetch(src, { headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        var list = (data && data.data) || [];
        var section = box.closest('section');
        // nessuna foto nel pannello: con data-fallback restano quelle scritte nella pagina, altrimenti la sezione sparisce
        if (!list.length) { if (section && !box.hasAttribute('data-fallback')) section.hidden = true; return; }
        var track = box.querySelector('.carousel__track');
        track.innerHTML = list.map(function (p) {
          var wide = p.width && p.height && p.width > p.height * 1.2;
          var alt = String(p.alt || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
          return '<li class="carousel__slide' + (wide ? ' carousel__slide--wide' : '') + '"><img src="' + p.imageUrl + '"' +
            (p.width ? ' width="' + p.width + '" height="' + p.height + '"' : '') + ' alt="' + alt + '" loading="lazy" decoding="async"></li>';
        }).join('');
        // le 2 foto fisse accanto al testo (home, pizzeria, eventi) sono le foto in posizione 7 e 8
        // del carosello; se nel pannello ci sono meno di 8 foto, si usano la 1 e la 2
        var featIdx = list.length >= 8 ? [6, 7] : [0, 1];
        document.querySelectorAll('img[data-feature]').forEach(function (img) {
          var p = list[featIdx[Number(img.getAttribute('data-feature')) - 1]];
          if (!p) return; // con una sola foto nel pannello, la seconda resta quella scritta nella pagina
          img.removeAttribute('srcset');
          img.removeAttribute('sizes');
          img.removeAttribute('data-i18n-alt');
          img.src = p.imageUrl;
          img.alt = p.alt || '';
          if (p.width && p.height) { img.width = p.width; img.height = p.height; }
        });
      })
      .catch(function () { /* restano le foto scritte nella pagina */ })
      .then(function () { if (!box.closest('section[hidden]')) setupCarousel(box); });
  });

  function setupCarousel(box) {
    var track = box.querySelector('.carousel__track');
    var section = box.closest('section') || document;
    var btns = section.querySelectorAll('.carousel__btn[data-dir]');
    var playBtn = section.querySelector('.carousel__play');
    if (!track) return;
    var originals = Array.prototype.slice.call(track.querySelectorAll('.carousel__slide'));
    if (!originals.length) return;

    // copie per il giro continuo (nascoste ai lettori di schermo)
    originals.forEach(function (sl) {
      var c = sl.cloneNode(true);
      c.classList.add('is-clone');
      c.setAttribute('aria-hidden', 'true');
      c.querySelectorAll('img').forEach(function (img) { img.alt = ''; img.removeAttribute('data-i18n-alt'); });
      track.appendChild(c);
    });
    var firstClone = track.querySelector('.is-clone');
    function loopWidth() { return firstClone.offsetLeft - originals[0].offsetLeft; }
    function stepWidth() {
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return originals[originals.length > 1 ? 1 : 0].getBoundingClientRect().width + gap;
    }
    function wrap(x) { var L = loopWidth(); return L > 0 ? ((x % L) + L) % L : x; }

    var SPEED = window.matchMedia('(max-width: 719px)').matches ? 110 : 160; // pixel al secondo (circa una foto ogni 2-3 secondi)
    var pos = 0;              // posizione "vera" (con i decimali, per un movimento fluido)
    var stoppedByUser = false, focused = false, onScreen = false, touchedAt = 0;
    var anim = null;          // movimento delle frecce in corso
    track.style.scrollSnapType = 'none';

    function canRun() {
      return !stoppedByUser && !focused && onScreen && !document.hidden && !anim && Date.now() - touchedAt > 4000;
    }

    // nastro continuo
    var last = null;
    function frame(ts) {
      if (last !== null && canRun()) {
        var dt = Math.min(0.05, (ts - last) / 1000);
        pos = wrap(pos + SPEED * dt);
        track.scrollLeft = pos;
      } else if (!anim) {
        pos = track.scrollLeft; // l'utente puo' aver scorso col dito: si riparte da li'
      }
      last = ts;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    // frecce: una foto avanti o indietro, con una curva morbida
    function slideBy(dir) {
      touchedAt = Date.now();
      if (anim) cancelAnimationFrame(anim);
      var from = track.scrollLeft;
      var step = stepWidth();
      var to = Math.round(from / step + dir) * step;
      if (to < 0) { from += loopWidth(); to += loopWidth(); track.scrollLeft = from; }
      var dist = to - from, t0 = null, DUR = 650;
      function stepFn(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / DUR);
        var e = 1 - Math.pow(1 - p, 3); // easeOutCubic
        track.scrollLeft = from + dist * e;
        if (p < 1) anim = requestAnimationFrame(stepFn);
        else { anim = null; pos = wrap(track.scrollLeft); track.scrollLeft = pos; }
      }
      anim = requestAnimationFrame(stepFn);
    }
    btns.forEach(function (b) {
      b.disabled = false;
      b.addEventListener('click', function () { slideBy(Number(b.getAttribute('data-dir'))); });
    });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); slideBy(e.key === 'ArrowRight' ? 1 : -1); }
    });

    // pausa / play
    function syncPlay() {
      if (!playBtn) return;
      playBtn.setAttribute('aria-pressed', String(stoppedByUser));
      playBtn.setAttribute('aria-label', stoppedByUser ? t('gal.play', 'Fai scorrere le foto da sole') : t('gal.pause', 'Ferma lo scorrimento automatico'));
    }
    if (playBtn) {
      playBtn.addEventListener('click', function () { stoppedByUser = !stoppedByUser; syncPlay(); });
      document.addEventListener('langchange', syncPlay);
    }

    // quando qualcuno lo usa, si ferma per qualche secondo
    ['pointerdown', 'touchstart'].forEach(function (ev) {
      track.addEventListener(ev, function () {
        touchedAt = Date.now();
        if (anim) { cancelAnimationFrame(anim); anim = null; }
      }, { passive: true });
    });
    track.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) touchedAt = Date.now();
    }, { passive: true });
    // se col dito si arriva in fondo alle copie, si torna al primo giro senza che si veda
    track.addEventListener('scroll', function () {
      if (anim) return;
      var L = loopWidth();
      if (L > 0 && track.scrollLeft >= L + 2) { track.scrollLeft -= L; pos = track.scrollLeft; }
    }, { passive: true });
    box.addEventListener('focusin', function (e) { focused = e.target.matches(':focus-visible'); });
    box.addEventListener('focusout', function () { focused = false; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; }, { threshold: 0.2 }).observe(box);
    } else { onScreen = true; }

    syncPlay();
  }

  // ---------- Recensioni: schede che scorrono con le frecce ----------
  // Di solito le scrive gia' il server; se la lista arriva vuota le carica da /api/reviews.
  var revTrack = document.getElementById('rev-track');
  if (revTrack) {
    var revSection = revTrack.closest('section');
    var revBtns = revSection.querySelectorAll('.carousel__btn[data-dir]');
    var escR = function (s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var syncRev = function () {
      var max = revTrack.scrollWidth - revTrack.clientWidth - 2;
      var hide = max <= 0;
      revBtns.forEach(function (b) {
        b.hidden = hide;
        b.disabled = Number(b.getAttribute('data-dir')) < 0 ? revTrack.scrollLeft <= 2 : revTrack.scrollLeft >= max;
      });
    };
    revBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var card = revTrack.querySelector('.review');
        var step = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(revTrack).columnGap || 0) : revTrack.clientWidth;
        revTrack.scrollBy({ left: Number(b.getAttribute('data-dir')) * step, behavior: 'smooth' });
      });
    });
    revTrack.addEventListener('scroll', syncRev, { passive: true });
    window.addEventListener('resize', syncRev);
    if (!revTrack.querySelector('.review')) {
      fetch('/api/reviews')
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (data) {
          revTrack.innerHTML = (data.data || []).map(function (r) {
            var n = Math.min(5, Math.max(1, r.rating || 5));
            return '<li class="review"><p class="review__stars" role="img" aria-label="' + n + ' ' + t('rev.stars', 'stelle su 5') + '">' +
              new Array(n + 1).join('★') + '</p><blockquote class="review__text"><p>' + escR(r.text) + '</p></blockquote>' +
              '<p class="review__by">' + escR(r.author) + ' <span>· ' + escR(r.source || 'Google') + '</span></p></li>';
          }).join('');
        })
        .catch(function () {})
        .then(syncRev);
    } else { syncRev(); }
  }

  // ---------- Animazioni (solo se GSAP e' caricato e l'utente non le ha disattivate) ----------
  // Se GSAP non arriva, la pagina resta semplicemente ferma e tutto visibile.
  // Su smartphone niente animazioni dei testi: devono comparire subito, anche con la rete lenta.
  var isPhone = window.matchMedia('(max-width: 768px)').matches;

  // Su smartphone: i testi e le foto sono SEMPRE visibili (niente dissolvenza, niente attesa).
  // Quando arrivano sullo schermo salgono solo di poco, morbidi, mentre scorri.
  if (isPhone && !reduce && 'IntersectionObserver' in window) {
    var rise = Array.prototype.filter.call(document.querySelectorAll('[data-reveal-up],[data-reveal]'), function (el) {
      return el.getBoundingClientRect().top > window.innerHeight;
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    });
    rise.forEach(function (el) { el.classList.add('rise'); io.observe(el); });
  }

  if (reduce || isPhone || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var ease = 'power3.out';

  // La prima schermata entra con un'animazione CSS che parte subito (vedi site.css: hero-in).
  // Qui solo le parti piu' in basso: compaiono rapide quando ci arrivi. Quello che e' gia'
  // sullo schermo all'apertura non viene nascosto, cosi' niente "ritardo" su telefono.
  var below = function (el) { return el.getBoundingClientRect().top > window.innerHeight; };
  var ups = gsap.utils.toArray('[data-reveal-up]').filter(below);
  if (ups.length) {
    gsap.set(ups, { autoAlpha: 0, y: 10 });
    ScrollTrigger.batch(ups, {
      start: 'top 96%',
      once: true,
      onEnter: show,
      onLeave: show,      // se si salta oltre (link interni), il testo deve comunque comparire
      onEnterBack: show
    });
  }
  function show(els) {
    gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.45, ease: ease, stagger: 0.05, overwrite: true });
  }

  // Foto: si "aprono" dal basso quando arrivano sullo schermo (una volta, rapide)
  gsap.utils.toArray('[data-reveal]').filter(below).forEach(function (el) {
    gsap.fromTo(el,
      { clipPath: 'inset(10% 0% 0% 0%)', autoAlpha: 0.001 },
      { clipPath: 'inset(0% 0% 0% 0%)', autoAlpha: 1, duration: 0.7, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 96%', once: true } });
  });

  // Le immagini e i font cambiano le altezze: ricalcola le posizioni quando sono pronti
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  document.addEventListener('langchange', function () { ScrollTrigger.refresh(); });
})();
