const mongoose = require('mongoose');

// Recensioni mostrate in home ("Cosa dicono di noi"). Sono recensioni vere copiate da Google
// (o da TripAdvisor) e scelte dal pannello admin > Recensioni.
const reviewSchema = new mongoose.Schema({
    author: {
        type: String,
        required: [true, 'Scrivi il nome di chi ha lasciato la recensione'],
        trim: true,
        maxlength: [60, 'Il nome non puo\' superare i 60 caratteri']
    },
    text: {
        type: String,
        required: [true, 'Scrivi il testo della recensione'],
        trim: true,
        maxlength: [700, 'Il testo non puo\' superare i 700 caratteri']
    },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    source: { type: String, enum: ['Google', 'TripAdvisor'], default: 'Google' },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

reviewSchema.index({ order: 1, createdAt: -1 });

module.exports = mongoose.model('Review', reviewSchema);
