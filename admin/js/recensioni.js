// Pannello: recensioni della home ("Cosa dicono di noi"): aggiungi, modifica, nascondi, riordina, elimina.
document.addEventListener('DOMContentLoaded', function () {
  if (!Auth.isAuthenticated()) { window.location.href = 'login.html'; return; }

  var list = document.getElementById('reviewsList');
  var form = document.getElementById('reviewForm');
  var statusEl = document.getElementById('reviewsStatus');
  var mobileLogout = document.getElementById('mobileLogout');
  if (mobileLogout) mobileLogout.addEventListener('click', function () { Auth.logout(); });
  var reviews = [];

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
    if (!reviews.length) {
      list.innerHTML = '<li class="photos-empty"><i class="fas fa-star" aria-hidden="true"></i><p>Nessuna recensione: nella home la sezione mostra solo i pulsanti verso Google finche\' non ne aggiungi una.</p></li>';
      return;
    }
    list.innerHTML = reviews.map(function (r, i) {
      return '<li class="review-card' + (r.visible === false ? ' is-hidden' : '') + '" data-id="' + esc(r._id) + '">' +
        '<div class="review-card__head">' +
          '<span class="photo-card__num">' + (i + 1) + '</span>' +
          '<input type="text" class="form-control review-field" data-field="author" maxlength="60" value="' + esc(r.author) + '" aria-label="Nome">' +
          '<select class="form-control review-field" data-field="rating" aria-label="Stelle">' +
            [5, 4, 3, 2, 1].map(function (n) { return '<option value="' + n + '"' + (n === r.rating ? ' selected' : '') + '>' + n + ' stelle</option>'; }).join('') +
          '</select>' +
          '<span class="review-card__src">' + esc(r.source || 'Google') + '</span>' +
        '</div>' +
        '<textarea class="form-control review-field" data-field="text" rows="3" maxlength="700" aria-label="Testo">' + esc(r.text) + '</textarea>' +
        '<div class="photo-card__actions">' +
          '<label class="review-card__vis"><input type="checkbox" class="review-field" data-field="visible"' + (r.visible === false ? '' : ' checked') + '> Si vede nel sito</label>' +
          '<button type="button" class="action-btn review-move" data-dir="-1" ' + (i === 0 ? 'disabled' : '') + ' aria-label="Sposta su"><i class="fas fa-arrow-up" aria-hidden="true"></i></button>' +
          '<button type="button" class="action-btn review-move" data-dir="1" ' + (i === reviews.length - 1 ? 'disabled' : '') + ' aria-label="Sposta giu\'"><i class="fas fa-arrow-down" aria-hidden="true"></i></button>' +
          '<button type="button" class="action-btn delete-btn review-delete" aria-label="Elimina questa recensione"><i class="fas fa-trash" aria-hidden="true"></i></button>' +
        '</div>' +
      '</li>';
    }).join('');
  }

  async function load() {
    try {
      say('Carico le recensioni...');
      reviews = (await api('/api/reviews/all')).data || [];
      render();
      say('');
    } catch (e) { say('Non riesco a caricare le recensioni: ' + e.message, 'error'); }
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var body = {
      author: form.author.value.trim(),
      text: form.text.value.trim(),
      rating: Number(form.rating.value),
      source: form.source.value
    };
    try {
      var saved = await api('/api/reviews', { method: 'POST', body: JSON.stringify(body) });
      reviews.unshift(saved.data);
      render();
      form.reset();
      say('Recensione aggiunta: e\' la prima nella home', 'success');
    } catch (err) { say('Recensione non salvata: ' + err.message, 'error'); }
  });

  // Ogni modifica si salva quando esci dal campo (o togli/metti la spunta)
  list.addEventListener('change', async function (e) {
    var el = e.target;
    if (!el.classList.contains('review-field')) return;
    var card = el.closest('.review-card');
    var field = el.dataset.field;
    var body = {};
    body[field] = field === 'visible' ? el.checked : field === 'rating' ? Number(el.value) : el.value.trim();
    try {
      var saved = await api('/api/reviews/' + card.dataset.id, { method: 'PUT', body: JSON.stringify(body) });
      reviews.forEach(function (r, i) { if (r._id === saved.data._id) reviews[i] = saved.data; });
      card.classList.toggle('is-hidden', saved.data.visible === false);
      say(field === 'visible' ? (saved.data.visible ? 'Ora si vede nel sito' : 'Nascosta: non si vede piu\' nel sito') : 'Modifica salvata', 'success');
    } catch (err) { say('Modifica non salvata: ' + err.message, 'error'); }
  });

  list.addEventListener('click', async function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var id = btn.closest('.review-card').dataset.id;
    var idx = reviews.findIndex(function (r) { return r._id === id; });
    if (idx < 0) return;

    if (btn.classList.contains('review-delete')) {
      if (!confirm('Eliminare questa recensione dal sito? Non si potra\' recuperare (se vuoi solo nasconderla, togli la spunta "Si vede nel sito").')) return;
      try {
        await api('/api/reviews/' + id, { method: 'DELETE' });
        reviews.splice(idx, 1);
        render();
        say('Recensione eliminata', 'success');
      } catch (err) { say('Recensione non eliminata: ' + err.message, 'error'); }
    }

    if (btn.classList.contains('review-move')) {
      var to = idx + Number(btn.dataset.dir);
      if (to < 0 || to >= reviews.length) return;
      reviews.splice(to, 0, reviews.splice(idx, 1)[0]);
      render();
      try {
        reviews = (await api('/api/reviews/order', { method: 'PUT', body: JSON.stringify({ ids: reviews.map(function (r) { return r._id; }) }) })).data;
        render();
        var again = list.querySelector('[data-id="' + id + '"] .review-move[data-dir="' + btn.dataset.dir + '"]');
        if (again && !again.disabled) again.focus();
        say('Ordine salvato', 'success');
      } catch (err) { say('Ordine non salvato: ' + err.message, 'error'); load(); }
    }
  });

  load();
});
