// Foto salvate nel database come testo base64 ("data:image/jpeg;base64,...").
// Qui: controllo del formato/peso e invio della foto al browser come immagine normale.

const MAX_BYTES = 2.5 * 1024 * 1024; // 2,5 MB di immagine (il pannello le riduce gia' a ~150 KB)
const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

// Controlla una foto in arrivo. Ritorna { ok: true, value } oppure { ok: false, error }.
// value e' la stringa da salvare, oppure null per "togliere la foto".
function checkImage(value) {
  if (value === undefined) return { ok: true, skip: true };          // campo non inviato: non toccare
  if (value === null || value === '') return { ok: true, value: null }; // togli la foto
  if (typeof value !== 'string') return { ok: false, error: 'Formato della foto non valido' };
  const m = DATA_URL.exec(value.trim());
  if (!m) return { ok: false, error: 'La foto deve essere JPEG, PNG o WEBP in base64' };
  const bytes = Math.floor(m[2].length * 3 / 4);
  if (bytes > MAX_BYTES) return { ok: false, error: 'La foto e\' troppo pesante (massimo 2,5 MB)' };
  return { ok: true, value: value.trim() };
}

// Invia al browser la foto salvata, con una cache lunga: l'indirizzo cambia (?v=...) quando la foto cambia.
function sendImage(req, res, dataUrl, version) {
  const m = dataUrl ? DATA_URL.exec(dataUrl) : null;
  if (!m) return res.status(404).json({ success: false, message: 'Foto non trovata' });
  const buf = Buffer.from(m[2], 'base64');
  const etag = '"' + (version || buf.length) + '-' + buf.length + '"';
  if (req.headers['if-none-match'] === etag) return res.status(304).end();
  res.set({
    'Content-Type': m[1],
    'Content-Length': buf.length,
    'Cache-Control': 'public, max-age=31536000, immutable',
    ETag: etag
  });
  return res.end(buf);
}

// Larghezza e altezza di un JPEG (serve per il seed delle foto della home)
function jpegSize(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xFF) { i++; continue; }
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xC0 && marker <= 0xCF && marker !== 0xC4 && marker !== 0xC8 && marker !== 0xCC) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return { width: 0, height: 0 };
}

module.exports = { checkImage, sendImage, jpegSize, MAX_BYTES };
