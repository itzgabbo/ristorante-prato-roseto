// Avviso di chiusura per le feste: una locandina che si apre appena si apre il sito.
// Si vede una volta per visita e sparisce da sola il giorno della riapertura.
// Le stesse date sono in server/seo.js (CHIUSURA): se cambiano, vanno cambiate in tutti e due.
(function () {
  var RIAPERTURA = Date.parse('2027-01-07T00:00:00+01:00');
  var CHIAVE = 'pr-avviso-feste-2026';
  var TESTI = {
    it: {
      titolo: 'Buone feste',
      chiusi: 'Siamo chiusi per ferie',
      date: 'dal 24 dicembre al 6 gennaio compresi',
      riapre: 'Riapriamo giovedì 7 gennaio.',
      firma: 'Lo staff di Prato Roseto',
      ok: 'Vai al sito', chiudi: 'Chiudi'
    },
    en: {
      titolo: 'Happy holidays',
      chiusi: 'We are closed for the holidays',
      date: 'from 24 December to 6 January included',
      riapre: 'We reopen on Thursday 7 January.',
      firma: 'The Prato Roseto team',
      ok: 'Go to the site', chiudi: 'Close'
    },
    fr: {
      titolo: 'Bonnes fêtes',
      chiusi: 'Nous sommes fermés pour les fêtes',
      date: 'du 24 décembre au 6 janvier inclus',
      riapre: 'Nous rouvrons le jeudi 7 janvier.',
      firma: 'L’équipe de Prato Roseto',
      ok: 'Aller au site', chiudi: 'Fermer'
    }
  };

  if (Date.now() >= RIAPERTURA) return;
  try { if (sessionStorage.getItem(CHIAVE)) return; } catch (e) {}

  // Ramo di abete con bacche dorate, disegnato una volta e specchiato dall'altra parte
  function ramo() {
    var aghi = '';
    for (var i = 0; i < 15; i++) {
      var x = 6 + i * 9, y = 14 + Math.sin(i / 14 * Math.PI) * 12, l = 19 - i * 0.7;
      aghi += '<path d="M' + x + ' ' + y.toFixed(1) + 'l' + (l * 0.75).toFixed(1) + ' ' + (-l * 0.62).toFixed(1) +
        'M' + x + ' ' + y.toFixed(1) + 'l' + (l * 0.7).toFixed(1) + ' ' + (l * 0.78).toFixed(1) + '"/>';
    }
    return '<g fill="none" stroke="#8FB0A6" stroke-width="2.4" stroke-linecap="round"><path d="M2 14Q70 38 142 14"/>' + aghi + '</g>' +
      '<g fill="#D9A441"><circle cx="22" cy="27" r="5"/><circle cx="33" cy="33" r="4"/><circle cx="82" cy="37" r="4.5"/></g>';
  }

  function apri() {
    if (!window.HTMLDialogElement) return;
    var d = document.createElement('dialog');
    d.className = 'avviso';
    d.setAttribute('aria-labelledby', 'avviso-titolo');
    d.setAttribute('aria-describedby', 'avviso-testo');
    d.innerHTML =
      '<div class="avviso__foglio">' +
        '<button type="button" class="avviso__x" data-chiudi><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<svg class="avviso__rami" viewBox="0 0 300 52" aria-hidden="true"><g transform="translate(150 0)">' + ramo() + '</g><g transform="translate(150 0) scale(-1 1)">' + ramo() + '</g><circle cx="150" cy="17" r="7" fill="#D9A441"/></svg>' +
        '<img class="avviso__logo" src="assets/img/prato-roseto-insegna-640.webp" alt="Ristorante Prato Roseto" width="640" height="853">' +
        '<h2 id="avviso-titolo" data-a="titolo"></h2>' +
        '<div id="avviso-testo"><p class="avviso__chiusi" data-a="chiusi"></p><p class="avviso__date" data-a="date"></p><p data-a="riapre"></p></div>' +
        '<p class="avviso__firma" data-a="firma"></p>' +
        '<button type="button" class="btn btn--primary" data-chiudi data-a="ok" autofocus></button>' +
      '</div>';

    function scrivi() {
      var t = TESTI[(window.PR_I18N && window.PR_I18N.lang) || 'it'] || TESTI.it;
      d.querySelectorAll('[data-a]').forEach(function (el) { el.textContent = t[el.getAttribute('data-a')]; });
      d.querySelector('.avviso__x').setAttribute('aria-label', t.chiudi);
    }
    scrivi();
    document.addEventListener('langchange', scrivi);
    // si chiude con i pulsanti, con Esc o toccando fuori dalla locandina
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-chiudi]')) d.close(); });
    d.addEventListener('close', function () {
      document.documentElement.classList.remove('avviso-aperto');
      try { sessionStorage.setItem(CHIAVE, '1'); } catch (e) {}
      d.remove();
    });
    document.body.appendChild(d);
    document.documentElement.classList.add('avviso-aperto');
    d.showModal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apri); else apri();
})();
