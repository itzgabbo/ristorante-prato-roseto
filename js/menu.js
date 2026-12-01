// Prato Roseto - pagina del menu.
// I piatti arrivano dal pannello admin (API), le traduzioni da data/menu-i18n.json.
// Come nel sito vecchio: tocchi una categoria e vedi solo quella; la barra c'e' sopra e sotto.
(function () {
  var listEl = document.getElementById('menu-sections');
  var barEl = document.getElementById('cat-bar');
  var barBottomEl = document.getElementById('cat-bar-bottom');
  var current = null; // categoria mostrata
  var statusEl = document.getElementById('menu-status');
  if (!listEl || !barEl) return;

  var I = window.PR_I18N;
  var t = function (k, f) { return I ? I.t(k, f) : f; };
  var lang = function () { return I ? I.lang : 'it'; };

  var FALLBACK_CATEGORIES = [
    { name: 'antipasti', displayName: 'Antipasti', order: 1 }, { name: 'primi', displayName: 'Primi Piatti', order: 2 },
    { name: 'secondi', displayName: 'Secondi', order: 3 }, { name: 'contorni', displayName: 'Contorni', order: 4 },
    { name: 'pizze', displayName: 'Pizze', order: 5 }, { name: 'dessert', displayName: 'Dessert', order: 6 },
    { name: 'bevande', displayName: 'Bevande', order: 7 }, { name: 'vini', displayName: 'Vini', order: 8 },
    { name: 'birre', displayName: 'Birre', order: 9 }
  ];

  var data = { categories: [], items: [], subheadings: [], tr: {} };

  function getJSON(url) {
    return fetch(url, { headers: { Accept: 'application/json' } }).then(function (r) {
      if (!r.ok) throw new Error(url + ' ' + r.status);
      return r.json();
    });
  }

  // Traduce un testo italiano usando il dizionario; se manca, resta in italiano
  function tr(group, text) {
    var l = lang();
    if (l === 'it' || !text) return text;
    var g = data.tr[group] || {};
    return (g[text] && g[text][l]) || (g[text.trim()] && g[text.trim()][l]) || text;
  }

  // Testo di un piatto: prima la traduzione salvata nel pannello admin, poi il dizionario, poi l'italiano
  function dishText(item, field, group) {
    var l = lang();
    if (l === 'it') return item[field];
    var saved = item.translations && item.translations[l] && item.translations[l][field];
    if (saved && String(saved).trim()) return saved;
    return tr(group, item[field]);
  }

  function price(n) {
    var locale = { it: 'it-IT', en: 'en-GB', fr: 'fr-FR' }[lang()] || 'it-IT';
    return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 }).format(n);
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }

  function catLabel(cat) {
    var l = lang();
    var tt = data.tr.categories && data.tr.categories[cat.name];
    return (l !== 'it' && tt && tt[l]) || cat.displayName || cat.name;
  }

  function render() {
    listEl.innerHTML = '';
    barEl.innerHTML = '';
    if (barBottomEl) barBottomEl.innerHTML = '';
    var shown = [];

    var byCat = {};
    data.items.forEach(function (it) {
      if (it.isAvailable === false) return;
      (byCat[it.category] = byCat[it.category] || []).push({ type: 'item', d: it, order: it.order || 0 });
    });
    data.subheadings.forEach(function (s) {
      (byCat[s.category] = byCat[s.category] || []).push({ type: 'sub', d: s, order: s.order || 0 });
    });

    data.categories.forEach(function (cat) {
      var rows = (byCat[cat.name] || []).sort(function (a, b) { return a.order - b.order; });
      if (!rows.some(function (r) { return r.type === 'item'; })) return; // categoria vuota: non la mostriamo

      // pulsante nelle due barre (sopra e sotto)
      [barEl, barBottomEl].forEach(function (bar) {
        if (!bar) return;
        var li = el('li');
        var b = el('button', 'cat-bar__link', catLabel(cat));
        b.type = 'button';
        b.setAttribute('data-cat', cat.name);
        b.setAttribute('aria-controls', cat.name);
        li.appendChild(b);
        bar.appendChild(li);
      });
      shown.push(cat.name);

      // sezione
      var sec = el('section', 'menu-cat');
      sec.id = cat.name;
      sec.hidden = true;
      sec.setAttribute('aria-labelledby', 'h-' + cat.name);
      var h = el('h2', 'menu-cat__title', catLabel(cat));
      h.id = 'h-' + cat.name;
      sec.appendChild(h);

      var group = null;
      function newGroup(label) {
        var wrap = el('div', 'menu-group');
        if (label) wrap.appendChild(el('h3', 'menu-group__label', label));
        var ul = el('ul', 'menu-rows');
        wrap.appendChild(ul);
        sec.appendChild(wrap);
        return ul;
      }

      rows.forEach(function (r) {
        if (r.type === 'sub') { group = newGroup(tr('subheadings', r.d.name)); return; }
        if (!group) group = newGroup(null);
        var it = r.d;
        var row = el('li', 'menu-row');
        // foto del piatto (dal database), solo se c'e' e se nel pannello e' spuntato "Mostra foto"
        if (it.imageUrl && it.showImage !== false) {
          row.classList.add('has-img');
          var img = el('img', 'menu-row__img');
          img.src = it.imageUrl;
          img.alt = '';
          img.loading = 'lazy';
          img.decoding = 'async';
          img.width = 160; img.height = 160;
          row.appendChild(img);
        }
        var body = el('div', 'menu-row__body');
        row.appendChild(body);
        var top = el('div', 'menu-row__top');
        top.appendChild(el('span', 'menu-row__name', dishText(it, 'name', 'names')));
        top.appendChild(el('span', 'menu-row__price', typeof it.price === 'number' ? price(it.price) : ''));
        body.appendChild(top);
        if (it.description) body.appendChild(el('p', 'menu-row__desc', dishText(it, 'description', 'descriptions')));
        group.appendChild(row);
      });

      listEl.appendChild(sec);
    });

    if (statusEl) statusEl.hidden = true;
    if (shown.indexOf(current) === -1) current = shown[0];
    show(current, false);
  }

  // ---------- Mostra una sola categoria ----------
  function show(name, scroll) {
    if (!name) return;
    current = name;
    Array.prototype.forEach.call(listEl.children, function (sec) { sec.hidden = sec.id !== name; });
    [barEl, barBottomEl].forEach(function (bar) {
      if (!bar) return;
      bar.querySelectorAll('.cat-bar__link').forEach(function (b) {
        var on = b.getAttribute('data-cat') === name;
        b.setAttribute('aria-pressed', String(on));
        if (on) {
          // tiene visibile il pulsante scelto nella barra su telefono
          var left = b.parentNode.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2;
          bar.scrollTo({ left: Math.max(0, left) });
        }
      });
    });
    if (history.replaceState) history.replaceState(null, '', '#' + name);
    if (scroll) goToCategory(name);
  }

  // Porta la vista all'inizio dei piatti della categoria (subito sotto header e barra).
  // Su telefono sempre; su computer solo se la categoria e' gia' scrollata fuori vista.
  var isPhone = window.matchMedia('(max-width: 719px)');
  function goToCategory(name) {
    var sec = document.getElementById(name);
    if (!sec) return;
    var bar = document.querySelector('.cat-bar');
    var header = document.querySelector('.site-header');
    var barH = bar ? bar.getBoundingClientRect().height : 0;
    var headerH = header ? header.offsetHeight : 0;
    var secTop = sec.getBoundingClientRect().top + window.scrollY;
    // scendendo l'header si nasconde (resta solo la barra), salendo ricompare
    var goingDown = secTop - barH - headerH > window.scrollY && secTop > 400;
    var top = secTop - barH - (goingDown ? 0 : headerH);
    if (!isPhone.matches && window.scrollY <= top) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
  }

  function onBarClick(e) {
    var b = e.target.closest('.cat-bar__link');
    if (!b) return;
    show(b.getAttribute('data-cat'), true);
  }
  barEl.addEventListener('click', onBarClick);
  if (barBottomEl) barBottomEl.addEventListener('click', onBarClick);

  // ---------- Caricamento ----------
  Promise.all([
    getJSON('/api/categories').then(function (r) { return r.data || []; }).catch(function () { return []; }),
    getJSON('/api/menu?available=true').then(function (r) { return r.data || []; }),
    getJSON('/api/subheadings').then(function (r) { return r.data || []; }).catch(function () { return []; }),
    getJSON('data/menu-i18n.json').catch(function () { return {}; })
  ]).then(function (res) {
    var cats = res[0].filter(function (c) { return !/tutti|^all$/i.test(c.name || '') && !/tutti/i.test(c.displayName || ''); });
    data.categories = (cats.length ? cats : FALLBACK_CATEGORIES).slice().sort(function (a, b) {
      return (a.order || 0) - (b.order || 0) || String(a.name).localeCompare(b.name);
    });
    data.items = res[1];
    data.subheadings = res[2];
    data.tr = res[3] || {};
    if (location.hash) current = decodeURIComponent(location.hash.slice(1));
    render();
  }).catch(function (err) {
    console.error('Menu non caricato:', err);
    if (statusEl) {
      statusEl.hidden = false;
      statusEl.classList.add('is-error');
      statusEl.textContent = t('menu.error', 'Non riusciamo a caricare il menu in questo momento. Riprova tra poco o chiamaci.');
    }
  });

  document.addEventListener('langchange', function () { if (data.items.length) render(); });
})();
