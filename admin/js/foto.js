// Pannello: foto dei caroselli del sito (home, pizzeria, eventi): carica, descrivi, riordina, elimina.
// Le foto vanno nel database in base64. La scheda scelta resta nell'indirizzo (#pizzeria, #eventi).
document.addEventListener('DOMContentLoaded', function () {
  if (!Auth.isAuthenticated()) { window.location.href = 'login.html'; return; }

  var grid = document.getElementById('photosGrid');
  var input = document.getElementById('photoInput');
  var statusEl = document.getElementById('photosStatus');
  var mobileLogout = document.getElementById('mobileLogout');
  if (mobileLogout) mobileLogout.addEventListener('click', function () { Auth.logout(); });
  var photos = [];
  var SECTIONS = {
    home: { where: 'Sono le foto che scorrono nella home, nella sezione "Dalla cucina e dalla sala". Le foto in posizione 7 e 8 compaiono anche, grandi, accanto al testo di "Chi siamo" (se hai meno di 8 foto, si usano la 1 e la 2): le riconosci dalla scritta "Anche in alto".', link: '../index.html#foto', empty: 'la sezione delle foto non compare nella home' },
    pizzeria: { where: 'Sono le foto che scorrono nella pagina "Pizzeria a Formello": metti qui le foto delle pizze. Le foto in posizione 7 e 8 compaiono anche, grandi, accanto al testo in alto (se hai meno di 8 foto, si usano la 1 e la 2): le riconosci dalla scritta "Anche in alto".', link: '../pizzeria-formello.html', empty: 'nella pagina Pizzeria si vedono le foto di esempio' },
    eventi: { where: 'Sono le foto che scorrono nella pagina "Feste ed eventi a Formello": metti qui le foto di feste, sale e tavolate. Le foto in posizione 7 e 8 compaiono anche, grandi, accanto al testo in alto (se hai meno di 8 foto, si usano la 1 e la 2): le riconosci dalla scritta "Anche in alto".', link: '../feste-eventi-formello.html', empty: 'nella pagina Eventi si vedono le foto di esempio' }
  };
  var section = SECTIONS[location.hash.slice(1)] ? location.hash.slice(1) : 'home';
  var tabs = document.querySelectorAll('.photo-tab');
  var whereEl = document.getElementById('photosWhere');
  var viewSite = document.getElementById('viewSite');
  function showSection() {
    tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.section === section)); });
    if (whereEl) whereEl.textContent = SECTIONS[section].where;
    if (viewSite) viewSite.href = SECTIONS[section].link;
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      if (t.dataset.section === section) return;
      section = t.dataset.section;
      history.replaceState(null, '', '#' + section);
      photos = [];
      grid.innerHTML = '';
      showSection();
      load();
    });
  });
  showSection();

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function say(msg, kind) {
    statusEl.textContent = msg || '';
    statusEl.className = 'photos-status' + (kind ? ' is-' + kind : '');
  }
  async function api(url, options) {
    options = options || {};
    var headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
    var token = localStorage.getItem('adminToken');
    if (token) headers.Authorization = 'Bearer ' + token;
    var res = await fetch(url, Object.assign({}, options, { headers: headers }));
    var data = {};
    try { data = await res.json(); } catch (e) { /* risposta vuota */ }
    if (res.status === 401) { Auth.logout(); throw new Error('Sessione scaduta: accedi di nuovo'); }
    if (!res.ok || data.success === false) throw new Error(data.message || data.error || ('Errore ' + res.status));
    return data;
  }

  function render() {
    if (!photos.length) {
      grid.innerHTML = '<li class="photos-empty"><i class="fas fa-images" aria-hidden="true"></i><p>Nessuna foto: ' + SECTIONS[section].empty + ' finche\' non ne aggiungi almeno una.</p></li>';
      return;
    }
    // stesse regole del sito: le foto fisse accanto al testo sono la 7 e la 8, o la 1 e la 2 se sono meno di 8
    var feat = photos.length >= 8 ? [6, 7] : [0, 1];
    grid.innerHTML = photos.map(function (p, i) {
      return '<li class="photo-card" data-id="' + esc(p._id) + '">' +
        '<div class="photo-card__img"><img src="' + esc(p.imageUrl) + '" alt="" loading="lazy"><span class="photo-card__num">' + (i + 1) + '</span>' +
          (feat.indexOf(i) !== -1 ? '<span class="photo-card__feat"><i class="fas fa-star" aria-hidden="true"></i> Anche in alto</span>' : '') + '</div>' +
        '<label class="photo-card__label">Descrizione <small>(non si vede nel sito)</small>' +
          '<input type="text" class="form-control photo-alt" maxlength="200" value="' + esc(p.alt) + '" placeholder="Es. Pizza margherita appena sfornata">' +
        '</label>' +
        '<div class="photo-card__actions">' +
          '<label class="photo-pos">Posizione <select class="photo-pos__select" aria-label="Posizione nel carosello">' +
            photos.map(function (_, n) { return '<option value="' + n + '"' + (n === i ? ' selected' : '') + '>' + (n + 1) + '</option>'; }).join('') +
          '</select></label>' +
          '<button type="button" class="action-btn photo-move" data-dir="-1" ' + (i === 0 ? 'disabled' : '') + ' aria-label="Sposta prima"><i class="fas fa-arrow-left" aria-hidden="true"></i></button>' +
          '<button type="button" class="action-btn photo-move" data-dir="1" ' + (i === photos.length - 1 ? 'disabled' : '') + ' aria-label="Sposta dopo"><i class="fas fa-arrow-right" aria-hidden="true"></i></button>' +
          '<button type="button" class="action-btn delete-btn photo-delete" aria-label="Elimina questa foto"><i class="fas fa-trash" aria-hidden="true"></i></button>' +
        '</div>' +
      '</li>';
    }).join('');
  }

  async function load() {
    try {
      say('Carico le foto...');
      var data = await api('/api/photos?section=' + section);
      photos = data.data || [];
      render();
      say('');
    } catch (e) { say('Non riesco a caricare le foto: ' + e.message, 'error'); }
  }

  // Caricamento di una o piu' foto
  input.addEventListener('change', async function () {
    var files = Array.prototype.slice.call(input.files || []);
    input.value = '';
    if (!files.length) return;
    var done = 0, failed = 0, reasons = [];
    // dall'ultima alla prima: ogni foto nuova va in cima, cosi' alla fine restano nell'ordine scelto
    for (var i = files.length - 1; i >= 0; i--) {
      say('Preparo e salvo la foto ' + (files.length - i) + ' di ' + files.length + '...');
      try {
        var r = await PRImage.resize(files[i], { max: 1600, quality: 0.82 });
        var alt = files[i].name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/^(img|image|dsc|pxl|photo|foto)\s*\d*/i, '').trim();
        var saved = await api('/api/photos', { method: 'POST', body: JSON.stringify({ imageBase64: r.dataUrl, width: r.width, height: r.height, alt: alt, section: section }) });
        if (saved.data.section === section) { photos.unshift(saved.data); render(); }
        done++;
      } catch (e) {
        failed++; console.error(e);
        reasons.push(files[i].name + ': ' + (/heic|heif/i.test(files[i].type + files[i].name)
          ? 'formato HEIC dell\'iPhone, questo browser non lo legge (prova dal telefono o salvala come JPG)'
          : e.message));
      }
    }
    if (failed) {
      say((done ? done + (done === 1 ? ' foto aggiunta, ' : ' foto aggiunte, ') : '') + failed + ' non riuscite. ' + reasons.join(' · '), 'error');
    } else {
      say(done + (done === 1 ? ' foto aggiunta' : ' foto aggiunte') + ': la trovi per prima qui sotto e nel carosello del sito. Ricordati di scrivere una breve descrizione.', 'success');
    }
  });

  // Descrizione: si salva quando esci dal campo
  grid.addEventListener('change', async function (e) {
    if (!e.target.classList.contains('photo-alt')) return;
    var card = e.target.closest('.photo-card');
    try {
      var saved = await api('/api/photos/' + card.dataset.id, { method: 'PUT', body: JSON.stringify({ alt: e.target.value }) });
      photos.forEach(function (p, i) { if (p._id === saved.data._id) photos[i] = saved.data; });
      say('Descrizione salvata', 'success');
    } catch (err) { say('Descrizione non salvata: ' + err.message, 'error'); }
  });

  // Salva il nuovo ordine e rimette il fuoco sulla foto spostata
  async function saveOrder(id, focusSel) {
    render();
    try {
      var saved = await api('/api/photos/order', { method: 'PUT', body: JSON.stringify({ ids: photos.map(function (p) { return p._id; }), section: section }) });
      photos = saved.data;
      render();
      var again = grid.querySelector('[data-id="' + id + '"] ' + focusSel);
      if (again && !again.disabled) again.focus();
      say('Ordine salvato: nel sito le foto scorrono in questo ordine', 'success');
    } catch (err) { say('Ordine non salvato: ' + err.message, 'error'); load(); }
  }

  // Posizione scelta dal menu a tendina
  grid.addEventListener('change', function (e) {
    if (!e.target.classList.contains('photo-pos__select')) return;
    var id = e.target.closest('.photo-card').dataset.id;
    var idx = photos.findIndex(function (p) { return p._id === id; });
    var to = Number(e.target.value);
    if (idx < 0 || to === idx) return;
    photos.splice(to, 0, photos.splice(idx, 1)[0]);
    saveOrder(id, '.photo-pos__select');
  });

  grid.addEventListener('click', async function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var card = btn.closest('.photo-card');
    var id = card && card.dataset.id;
    var idx = photos.findIndex(function (p) { return p._id === id; });
    if (idx < 0) return;

    if (btn.classList.contains('photo-delete')) {
      if (!confirm('Eliminare questa foto dal sito? Non si potra\' recuperare.')) return;
      try {
        await api('/api/photos/' + id, { method: 'DELETE' });
        photos.splice(idx, 1);
        render();
        say('Foto eliminata', 'success');
      } catch (err) { say('Foto non eliminata: ' + err.message, 'error'); }
    }

    if (btn.classList.contains('photo-move')) {
      var to = idx + Number(btn.dataset.dir);
      if (to < 0 || to >= photos.length) return;
      photos.splice(to, 0, photos.splice(idx, 1)[0]);
      saveOrder(id, '.photo-move[data-dir="' + btn.dataset.dir + '"]');
    }
  });

  load();
});
