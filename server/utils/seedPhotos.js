// Alla prima accensione con la nuova versione, se nel database non ci sono ancora foto della home,
// ci mette le 12 foto attuali del carosello (dai file in assets/img/foto), in base64.
// Se ci sono gia' foto (anche una sola) non fa niente: da quel momento si gestiscono dal pannello.
const fs = require('fs');
const path = require('path');
const Photo = require('../models/Photo');
const { jpegSize } = require('./imageData');

const PHOTOS = [
  ['sala', 'La sala del ristorante con il camino e i tavoli apparecchiati'],
  ['pizza-acciughe', 'Pizza con alici e pomodorini rossi e gialli appena sfornata'],
  ['brace-agnello', 'Costolette di agnello sulla griglia della brace'],
  ['pizza-giardino', 'Una pizza servita in giardino, la sera, sotto le luci'],
  ['piatti-misti', 'Piatti pronti in tavola: polpo, pesce alla griglia e patate'],
  ['dolce-frutti-bosco', 'Un dolce al cucchiaio con frutti di bosco'],
  ['mezze-maniche', 'Mezze maniche alla carbonara con guanciale croccante'],
  ['carbonara', 'Carbonara con guanciale croccante in un piatto bianco'],
  ['cacio-e-pepe', 'Tonnarelli cacio e pepe in un piatto bianco'],
  ['brace-pollo', 'Pollo alla brace con insalata, davanti al fuoco'],
  ['cacio-e-pepe-sala', 'Un piatto di cacio e pepe servito in sala'],
  ['pizza-pomodorini', 'Pizza con alici e pomodorini']
];

async function seedPhotos() {
  try {
    if (await Photo.countDocuments() > 0) return;
    const dir = path.join(__dirname, '..', '..', 'assets', 'img', 'foto');
    let order = 0;
    for (const [name, alt] of PHOTOS) {
      const file = path.join(dir, `${name}-1200.jpg`);
      if (!fs.existsSync(file)) continue;
      const buf = fs.readFileSync(file);
      const { width, height } = jpegSize(buf);
      await Photo.create({
        imageBase64: 'data:image/jpeg;base64,' + buf.toString('base64'),
        alt, width, height, order: order++
      });
    }
    console.log(`Foto della home caricate nel database: ${order}`);
  } catch (err) {
    console.error('Seed foto della home non riuscito:', err.message);
  }
}

module.exports = seedPhotos;
