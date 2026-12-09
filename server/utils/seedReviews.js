// Alla prima accensione, se nel database non ci sono ancora recensioni, mette 8 recensioni vere
// a 5 stelle copiate da Google (dicembre 2026). Poi si gestiscono dal pannello admin > Recensioni.
// Il nome e' accorciato (nome + iniziale del cognome) per discrezione.
const Review = require('../models/Review');

const REVIEWS = [
    ['Giulietta G.', 'Provato ieri per la prima volta, giardino eccezionale immerso nel verde, consiglio la carbonara e la cheesecake, veramente ottime. Ottima anche la carne alla brace che ha preso mio marito'],
    ['Giuseppe L.', 'Ambiente accogliente e classico di antica trattoria, cibo ottimo, presenza di fantastico camino per la brace, personale gentilissimo. Possibilità di mangiare anche nel giardino esterno. Rapporto qualità prezzo ottimo.'],
    ['Davide V.', 'Il ristorante è veramente ottimo il cibo da 5 stelle piatti abbondanti l\'ambiente e il servizio ottimo lo consiglio veramente grazie ancora 💪'],
    ['Fabrizio C.', 'Sono qui per i 50 anni di questo così schietto e meravigliosamente amichevole locale. Che dire...se passate da queste parti fate un salto....non ve ne pentirete!'],
    ['Gabriele R.', 'Una Carbonara che mi ha fatto tornare bambino figlio di camionista in viaggio con papà'],
    ['Ирина С.', 'Excellent service, good variety of food, calm and cosy outside area, good prices. The waitress Liliya is amazing!'],
    ['Andrzej A.', 'Un posto semplicemente meraviglioso!!! Il cibo è ottimo, il servizio è molto cordiale e familiare. Complimenti!!!!'],
    ['Giulia P.', 'luogo molto accogliente e ottimo cibo, anche il personale non è da meno. una delle cose che ho provato più spesso è la pizza, super leggera e gustosa, d’altronde come gli altri piatti provati. ma ancora alcuni da scoprire, non perderò occasione. super consigliato!'],
];

async function seedReviews() {
    try {
        if (await Review.countDocuments() > 0) return;
        await Review.insertMany(REVIEWS.map(([author, text], order) => ({ author, text, rating: 5, source: 'Google', order })));
        console.log(`Recensioni della home caricate nel database: ${REVIEWS.length}`);
    } catch (err) {
        console.error('Seed recensioni non riuscito:', err.message);
    }
}

module.exports = seedReviews;
