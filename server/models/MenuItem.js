const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Inserisci il nome del piatto'],
        trim: true,
        maxlength: [100, 'Il nome non può superare i 100 caratteri']
    },
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'La descrizione non può superare i 500 caratteri']
    },
    price: {
        type: Number,
        required: [true, 'Inserisci il prezzo del piatto'],
        min: [0, 'Il prezzo non può essere negativo']
    },
    category: {
        type: String,
        required: [true, 'Seleziona una categoria per il piatto'],
        trim: true
    },
    image: {
        type: String,
        default: 'piatto.jpg'
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    showImage: {
        type: Boolean,
        default: true
    },
    order: {
        type: Number,
        default: 0
    },
    // Foto del piatto salvata DENTRO il database, come testo base64 con il prefisso
    // "data:image/jpeg;base64,...". Cosi' la cassa la legge insieme al piatto e non si perde
    // ai riavvii del server. Non viene inviata negli elenchi (select: false): il sito la
    // carica a parte da /api/menu/:id/image.
    imageBase64: {
        type: String,
        select: false
    },
    hasImage: {
        type: Boolean,
        default: false
    },
    imageUpdatedAt: {
        type: Date
    },
    // Traduzioni per i turisti. Se un campo e' vuoto, il menu pubblico mostra l'italiano.
    translations: {
        en: {
            name: { type: String, trim: true, maxlength: [100, 'Il nome in inglese non può superare i 100 caratteri'] },
            description: { type: String, trim: true, maxlength: [500, 'La descrizione in inglese non può superare i 500 caratteri'] }
        },
        fr: {
            name: { type: String, trim: true, maxlength: [100, 'Il nome in francese non può superare i 100 caratteri'] },
            description: { type: String, trim: true, maxlength: [500, 'La descrizione in francese non può superare i 500 caratteri'] }
        }
    },
    // Codice numerico fisso per il gestionale di cassa PosRevol (assegnato da /api/cassa, non cambia mai)
    codiceCassa: {
        type: Number,
        index: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Aggiungi indici per migliorare le prestazioni delle query
menuItemSchema.index({ category: 1, isAvailable: 1 });
menuItemSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('MenuItem', menuItemSchema);
