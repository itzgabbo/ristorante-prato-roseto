// Foto dei caroselli (home, pizzeria, eventi): elenco pubblico, immagine, e gestione dal pannello admin.
// ?section=home|pizzeria|eventi sceglie il carosello (senza = home).
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Photo = require('../models/Photo');
const { checkImage, sendImage } = require('../utils/imageData');

function publicPhoto(p) {
    const o = p.toObject ? p.toObject() : p;
    const v = o.updatedAt ? new Date(o.updatedAt).getTime() : 1;
    return {
        _id: o._id,
        alt: o.alt || '',
        width: o.width || 0,
        height: o.height || 0,
        order: o.order || 0,
        section: o.section || 'home',
        imageUrl: `/api/photos/${o._id}/image?v=${v}`,
        // per la cassa / altri programmi: ?includeImages=true aggiunge il base64
        ...(o.imageBase64 ? { imageBase64: o.imageBase64 } : {})
    };
}

const SECTIONS = ['home', 'pizzeria', 'eventi'];
function sectionOf(v) { return SECTIONS.includes(v) ? v : 'home'; }
// le foto vecchie, salvate prima delle sezioni, non hanno il campo: sono della home
function sectionFilter(v) {
    const s = sectionOf(v);
    return s === 'home' ? { $or: [{ section: 'home' }, { section: { $exists: false } }, { section: null }] } : { section: s };
}

function cleanNumber(v) {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 && n < 20000 ? Math.round(n) : 0;
}

// @route   GET /api/photos          (pubblico) elenco delle foto in ordine
router.get('/', async (req, res) => {
    try {
        let q = Photo.find(sectionFilter(req.query.section)).sort({ order: 1, createdAt: 1 });
        if (req.query.includeImages === 'true') q = q.select('+imageBase64');
        const photos = await q;
        res.set('Cache-Control', 'no-cache');
        res.json({ success: true, count: photos.length, data: photos.map(publicPhoto) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Errore nel recupero delle foto' });
    }
});

// @route   GET /api/photos/:id/image (pubblico) la foto vera
router.get('/:id/image', async (req, res) => {
    try {
        const p = await Photo.findById(req.params.id).select('+imageBase64 updatedAt');
        if (!p) return res.status(404).json({ success: false, message: 'Foto non trovata' });
        return sendImage(req, res, p.imageBase64, p.updatedAt && p.updatedAt.getTime());
    } catch (err) {
        res.status(404).json({ success: false, message: 'Foto non trovata' });
    }
});

// @route   POST /api/photos          (admin) aggiunge una foto in cima (cosi' si vede subito nel carosello)
router.post('/', protect, authorize('admin'), async (req, res) => {
    try {
        const img = checkImage(req.body.imageBase64);
        if (!img.ok || !img.value) {
            return res.status(400).json({ success: false, message: img.error || 'Manca la foto' });
        }
        const section = sectionOf(req.body.section);
        const first = await Photo.findOne(sectionFilter(section)).sort({ order: 1 }).select('order');
        const photo = await Photo.create({
            section,
            imageBase64: img.value,
            alt: typeof req.body.alt === 'string' ? req.body.alt : '',
            width: cleanNumber(req.body.width),
            height: cleanNumber(req.body.height),
            order: first ? (first.order || 0) - 1 : 0
        });
        res.status(201).json({ success: true, data: publicPhoto(photo) });
    } catch (err) {
        console.error(err);
        if (err.name === 'ValidationError') {
            return res.status(400).json({ success: false, message: Object.values(err.errors).map(e => e.message).join(', ') });
        }
        res.status(500).json({ success: false, message: 'Errore nel salvataggio della foto' });
    }
});

// @route   PUT /api/photos/order     (admin) nuovo ordine: { ids: [id1, id2, ...] }
router.put('/order', protect, authorize('admin'), async (req, res) => {
    try {
        const ids = Array.isArray(req.body.ids) ? req.body.ids.filter(id => typeof id === 'string') : [];
        await Promise.all(ids.map((id, i) => Photo.updateOne({ _id: id }, { $set: { order: i } })));
        const photos = await Photo.find(sectionFilter(req.body.section)).sort({ order: 1, createdAt: 1 });
        res.json({ success: true, data: photos.map(publicPhoto) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Errore nel cambio di ordine' });
    }
});

// @route   PUT /api/photos/:id       (admin) cambia la descrizione
router.put('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const set = { updatedAt: new Date() };
        if (typeof req.body.alt === 'string') set.alt = req.body.alt;
        const photo = await Photo.findByIdAndUpdate(req.params.id, { $set: set }, { new: true, runValidators: true });
        if (!photo) return res.status(404).json({ success: false, message: 'Foto non trovata' });
        res.json({ success: true, data: publicPhoto(photo) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Errore nel salvataggio' });
    }
});

// @route   DELETE /api/photos/:id    (admin) elimina la foto
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const photo = await Photo.findByIdAndDelete(req.params.id);
        if (!photo) return res.status(404).json({ success: false, message: 'Foto non trovata' });
        res.json({ success: true, data: {} });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Errore nell\'eliminazione della foto' });
    }
});

module.exports = router;
