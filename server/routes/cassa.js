// Dati per il gestionale di cassa PosRevol (programma desktop in Visual FoxPro).
// Ogni 30 secondi la cassa scarica da qui categorie e piatti e aggiorna i suoi archivi.
//
//   GET /api/cassa/categorie  -> { categorie: [{ codice, nome, nome_cassa, ordine }] }
//   GET /api/cassa/prodotti   -> { prodotti:  [{ codice, nome, nome_cassa, descrizione_cassa,
//                                               prezzo, categoria_codice, disponibile }] }
//
// "codice" e' un numero fisso (codiceCassa nel database): viene assegnato la prima volta che la
// cassa legge una categoria o un piatto e poi non cambia piu', anche se cambi nome o prezzo.
// Le categorie partono da 10 e i piatti da 1001, cosi' non si confondono con i codici vecchi.
// "nome_cassa" e' il nome gia' pronto per la cassa: maiuscolo, senza accenti, max 40 caratteri.
const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const MenuItem = require('../models/MenuItem');

const PRIMO_CODICE_CATEGORIA = 10;
const PRIMO_CODICE_PIATTO = 1001;

// Testo per la cassa: senza accenti (la cassa usa la codifica Windows), maiuscolo, lunghezza massima
function testoCassa(v, max) {
    return String(v || '')
        .normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/[’‘`]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/€/g, 'EUR')
        .replace(/[^\x20-\x7e]/g, '')
        .replace(/\s+/g, ' ').trim()
        .toUpperCase()
        .slice(0, max);
}

// Esclude la finta categoria "Tutti" usata solo nel sito
const categoriaVera = (c) => !/tutti|^all$/i.test(c.name || '') && !/tutti/i.test(c.displayName || '');

// Dà un codice fisso a chi non ce l'ha ancora (in ordine, partendo dal codice piu' alto gia' usato)
async function assegnaCodici(Model, docs, primo) {
    const senza = docs.filter((d) => typeof d.codiceCassa !== 'number');
    if (!senza.length) return docs;
    const top = await Model.findOne({ codiceCassa: { $type: 'number' } }).sort({ codiceCassa: -1 }).select('codiceCassa').lean();
    let next = Math.max(primo, top ? top.codiceCassa + 1 : primo);
    for (const d of senza) {
        // solo se nel frattempo nessuno l'ha gia' assegnato
        const r = await Model.updateOne({ _id: d._id, codiceCassa: { $exists: false } }, { $set: { codiceCassa: next } });
        if (r.modifiedCount) { d.codiceCassa = next; next++; }
        else {
            const fresh = await Model.findById(d._id).select('codiceCassa').lean();
            d.codiceCassa = fresh && fresh.codiceCassa;
        }
    }
    return docs;
}

async function leggiCategorie() {
    const cats = (await Category.find().sort({ order: 1, name: 1 }).lean()).filter(categoriaVera);
    return assegnaCodici(Category, cats, PRIMO_CODICE_CATEGORIA);
}

function nessunaCache(res) {
    res.set('Cache-Control', 'no-store');
}

router.get('/categorie', async (req, res) => {
    try {
        const cats = await leggiCategorie();
        nessunaCache(res);
        res.json({
            success: true,
            aggiornato: new Date().toISOString(),
            categorie: cats.map((c) => ({
                codice: c.codiceCassa,
                nome: c.displayName || c.name,
                nome_cassa: testoCassa(c.displayName || c.name, 40),
                ordine: c.order || 0,
            })),
        });
    } catch (err) {
        console.error('Cassa: categorie', err);
        res.status(500).json({ success: false, message: 'Errore nel leggere le categorie' });
    }
});

router.get('/prodotti', async (req, res) => {
    try {
        const cats = await leggiCategorie();
        const codCat = new Map(cats.map((c) => [c.name, c.codiceCassa]));
        // tutti i piatti, anche quelli non disponibili: la cassa li nasconde invece di cancellarli
        const items = (await MenuItem.find().sort({ order: 1, name: 1 }).lean()).filter((i) => codCat.has(i.category));
        await assegnaCodici(MenuItem, items, PRIMO_CODICE_PIATTO);
        nessunaCache(res);
        res.json({
            success: true,
            aggiornato: new Date().toISOString(),
            prodotti: items.map((i) => ({
                codice: i.codiceCassa,
                nome: i.name,
                nome_cassa: testoCassa(i.name, 40),
                descrizione_cassa: testoCassa(i.description, 80),
                prezzo: typeof i.price === 'number' ? Math.round(i.price * 100) / 100 : 0,
                categoria_codice: codCat.get(i.category),
                disponibile: i.isAvailable === false ? 'N' : 'S',
            })),
        });
    } catch (err) {
        console.error('Cassa: prodotti', err);
        res.status(500).json({ success: false, message: 'Errore nel leggere i prodotti' });
    }
});

module.exports = router;
