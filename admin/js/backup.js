// Pulsante "Copia di sicurezza": scarica sul computer un file .json con menu, categorie,
// divisori, foto della home (in base64), tavoli e ordini. Utenti e password non sono inclusi.
// Conviene scaricarne una ogni tanto e tenerla in una cartella (o su una chiavetta).
document.addEventListener('DOMContentLoaded', function () {
  var btn = document.getElementById('backupBtn');
  if (!btn) return;
  var label = btn.querySelector('span');
  var original = label.textContent;

  btn.addEventListener('click', async function () {
    btn.disabled = true;
    label.textContent = 'Preparo la copia...';
    try {
      var token = localStorage.getItem('adminToken');
      var res = await fetch('/api/backup/download', { headers: token ? { Authorization: 'Bearer ' + token } : {} });
      if (res.status === 401) { Auth.logout(); return; }
      if (!res.ok) throw new Error('Errore ' + res.status);
      var blob = await res.blob();
      var name = 'prato-roseto-copia-' + new Date().toISOString().slice(0, 10) + '.json';
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      label.textContent = 'Copia scaricata';
    } catch (e) {
      console.error(e);
      label.textContent = 'Copia non riuscita, riprova';
    } finally {
      btn.disabled = false;
      setTimeout(function () { label.textContent = original; }, 4000);
    }
  });
});
