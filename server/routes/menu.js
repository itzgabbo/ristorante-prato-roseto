const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const MenuItem = require('../models/MenuItem');
const { checkImage, sendImage } = require('../utils/imageData');

// Indirizzo pubblico della foto del piatto (cambia quando la foto cambia, cosi' la cache si aggiorna)
function withImageUrl(item) {
    const o = item.toObject ? item.toObject() : item;
    if (o.hasImage) {
        const v = o.imageUpdatedAt ? new Date(o.imageUpdatedAt).getTime() : 1;
        o.imageUrl = `/api/menu/${o._id}/image?v=${v}`;
    } else {
        o.imageUrl = '';
    }
    return o;
}

// Prepara i campi della foto da salvare. Ritorna un errore (stringa) se la foto non va bene.
function applyImage(body) {
    const res = checkImage(body.imageBase64);
    if (!res.ok) return res.error;
    if (res.skip) { delete body.imageBase64; return null; }
    if (res.value) {
        body.imageBase64 = res.value;
        body.hasImage = true;
    } else {
        body.imageBase64 = null;
        body.hasImage = false;
    }
    body.imageUpdatedAt = new Date();
    body.image = ''; // le vecchie foto su file non esistono piu'
    return null;
}

// @desc    Ottieni tutti i piatti del menu
// @route   GET /api/menu
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { category, search, available, includeImages } = req.query;
        
        // Filtri di base
        const query = {};
        
        // Filtro per categoria
        if (category) {
            query.category = category;
        }
        
        // Filtro per disponibilità
        if (available === 'true') {
            query.isAvailable = true;
        }
        
        // Esegui la query
        // ?includeImages=true: aggiunge la foto in base64 (per la cassa); di base non c'e', per non appesantire il sito
        let q = MenuItem.find(query).sort({ order: 1, name: 1 });
        if (includeImages === 'true') q = q.select('+imageBase64');
        let menuItems = await q;
        
        // Filtra per ricerca in memoria (per evitare problemi con l'indice $text)
        if (search) {
            const searchLower = search.toLowerCase();
            menuItems = menuItems.filter(item => 
                item.name.toLowerCase().includes(searchLower) || 
                (item.description && item.description.toLowerCase().includes(searchLower))
            );
        }
            
        res.status(200).json({
            success: true,
            count: menuItems.length,
            data: menuItems.map(withImageUrl)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Errore del server durante il recupero del menu',
            error: err.message
        });
    }
});

// @desc    Foto del piatto (immagine vera, letta dal base64 nel database)
// @route   GET /api/menu/:id/image
// @access  Public
router.get('/:id/image', async (req, res) => {
    try {
        const item = await MenuItem.findById(req.params.id).select('+imageBase64 imageUpdatedAt');
        if (!item) return res.status(404).json({ success: false, message: 'Piatto non trovato' });
        return sendImage(req, res, item.imageBase64, item.imageUpdatedAt && item.imageUpdatedAt.getTime());
    } catch (err) {
        res.status(404).json({ success: false, message: 'Foto non trovata' });
    }
});

// @desc    Ottieni un singolo piatto
// @route   GET /api/menu/:id
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        let q = MenuItem.findById(req.params.id);
        if (req.query.includeImages === 'true') q = q.select('+imageBase64');
        const menuItem = await q;
        
        if (!menuItem) {
            return res.status(404).json({
                success: false,
                message: 'Piatto non trovato'
            });
        }
        
        res.status(200).json({
            success: true,
            data: withImageUrl(menuItem)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Errore del server durante il recupero del piatto'
        });
    }
});

// @desc    Crea un nuovo piatto
// @route   POST /api/menu
// @access  Private/Admin
router.post('/', protect, authorize('admin'), async (req, res) => {
    try {
        const imageError = applyImage(req.body);
        if (imageError) return res.status(400).json({ success: false, message: imageError, errors: [imageError] });
        if (!req.body.imageBase64) delete req.body.imageBase64;
        const menuItem = await MenuItem.create(req.body);
        
        res.status(201).json({
            success: true,
            data: withImageUrl(menuItem)
        });
    } catch (err) {
        console.error(err);
        
        // Gestisci errori di validazione
        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map(val => val.message);
            return res.status(400).json({
                success: false,
                message: 'Errore di validazione',
                errors: messages
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Errore del server durante la creazione del piatto'
        });
    }
});

// @desc    Aggiorna un piatto esistente
// @route   PUT /api/menu/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const imageError = applyImage(req.body);
        if (imageError) return res.status(400).json({ success: false, message: imageError, errors: [imageError] });
        const update = { ...req.body };
        // togliere la foto = cancellare il campo nel database
        if ('imageBase64' in update && !update.imageBase64) {
            delete update.imageBase64;
            update.$unset = { imageBase64: 1 };
        }
        const menuItem = await MenuItem.findByIdAndUpdate(
            req.params.id, 
            update, 
            {
                new: true,
                runValidators: true
            }
        );
        
        if (!menuItem) {
            return res.status(404).json({
                success: false,
                message: 'Piatto non trovato'
            });
        }
        
        res.status(200).json({
            success: true,
            data: withImageUrl(menuItem)
        });
    } catch (err) {
        console.error(err);
        
        // Gestisci errori di validazione
        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map(val => val.message);
            return res.status(400).json({
                success: false,
                message: 'Errore di validazione',
                errors: messages
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Errore del server durante l\'aggiornamento del piatto'
        });
    }
});

// @desc    Elimina un piatto
// @route   DELETE /api/menu/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const menuItem = await MenuItem.findByIdAndDelete(req.params.id);
        
        if (!menuItem) {
            return res.status(404).json({
                success: false,
                message: 'Piatto non trovato'
            });
        }
        
        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Errore del server durante l\'eliminazione del piatto'
        });
    }
});

module.exports = router;
