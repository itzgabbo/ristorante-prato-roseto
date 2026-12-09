// Recensioni della home: elenco pubblico e gestione dal pannello admin > Recensioni.
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Review = require('../models/Review');

const pick = (b) => {
    const o = {};
    if (typeof b.author === 'string') o.author = b.author;
    if (typeof b.text === 'string') o.text = b.text;
    if (b.rating !== undefined) o.rating = Math.min(5, Math.max(1, Math.round(Number(b.rating) || 5)));
    if (b.source === 'Google' || b.source === 'TripAdvisor') o.source = b.source;
    if (typeof b.visible === 'boolean') o.visible = b.visible;
    return o;
};
const publicReview = (r) => ({ _id: r._id, author: r.author, text: r.text, rating: r.rating, source: r.source });
const list = (all) => Review.find(all ? {} : { visible: true }).sort({ order: 1, createdAt: -1 }).lean();
const fail = (res, err, msg) => {
    console.error(err);
    if (err.name === 'ValidationError') {
        return res.status(400).json({ success: false, message: Object.values(err.errors).map((e) => e.message).join(', ') });
    }
    res.status(500).json({ success: false, message: msg });
};

// @route GET /api/reviews        (pubblico) solo quelle visibili, in ordine
router.get('/', async (req, res) => {
    try {
        res.set('Cache-Control', 'no-cache');
        res.json({ success: true, data: (await list(false)).map(publicReview) });
    } catch (err) { fail(res, err, 'Errore nel recupero delle recensioni'); }
});

// @route GET /api/reviews/all    (admin) tutte, anche quelle nascoste
router.get('/all', protect, authorize('admin'), async (req, res) => {
    try { res.json({ success: true, data: await list(true) }); } catch (err) { fail(res, err, 'Errore nel recupero delle recensioni'); }
});

// @route POST /api/reviews       (admin) nuova recensione: va per prima
router.post('/', protect, authorize('admin'), async (req, res) => {
    try {
        const first = await Review.findOne().sort({ order: 1 }).select('order');
        const r = await Review.create({ ...pick(req.body), order: first ? (first.order || 0) - 1 : 0 });
        res.status(201).json({ success: true, data: r });
    } catch (err) { fail(res, err, 'Errore nel salvataggio della recensione'); }
});

// @route PUT /api/reviews/order  (admin) nuovo ordine: { ids: [...] }
router.put('/order', protect, authorize('admin'), async (req, res) => {
    try {
        const ids = Array.isArray(req.body.ids) ? req.body.ids.filter((id) => typeof id === 'string') : [];
        await Promise.all(ids.map((id, i) => Review.updateOne({ _id: id }, { $set: { order: i } })));
        res.json({ success: true, data: await list(true) });
    } catch (err) { fail(res, err, 'Errore nel cambio di ordine'); }
});

// @route PUT /api/reviews/:id    (admin) modifica (testo, nome, stelle, visibile)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const r = await Review.findByIdAndUpdate(req.params.id, { $set: pick(req.body) }, { new: true, runValidators: true });
        if (!r) return res.status(404).json({ success: false, message: 'Recensione non trovata' });
        res.json({ success: true, data: r });
    } catch (err) { fail(res, err, 'Errore nel salvataggio della recensione'); }
});

// @route DELETE /api/reviews/:id (admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const r = await Review.findByIdAndDelete(req.params.id);
        if (!r) return res.status(404).json({ success: false, message: 'Recensione non trovata' });
        res.json({ success: true, data: {} });
    } catch (err) { fail(res, err, 'Errore nell\'eliminazione della recensione'); }
});

module.exports = router;
