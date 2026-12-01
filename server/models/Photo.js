const mongoose = require('mongoose');

// Foto del carosello in home ("Dalla cucina e dalla sala").
// Come per i piatti, l'immagine e' salvata nel database in base64 ("data:image/jpeg;base64,...").
const photoSchema = new mongoose.Schema({
    imageBase64: {
        type: String,
        required: [true, 'Manca la foto'],
        select: false
    },
    alt: {
        type: String,
        trim: true,
        maxlength: [200, 'La descrizione non puo\' superare i 200 caratteri'],
        default: ''
    },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    order: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

photoSchema.index({ order: 1 });

module.exports = mongoose.model('Photo', photoSchema);
