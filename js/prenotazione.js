// Gestione del form di prenotazione
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('prenotazioneForm');
    const formStatus = document.getElementById('formStatus');
    const dataInput = document.getElementById('data');
    const oraSelect = document.getElementById('ora');
    // Testi nella lingua scelta (js/i18n.js); se manca, restano in italiano
    const T = (key, fallback) => (window.PR_I18N ? window.PR_I18N.t(key, fallback) : fallback);
    
    if (!dataInput || !oraSelect) {
        console.error('Elementi del form non trovati');
        return;
    }

    // Funzione per formattare la data come YYYY-MM-DD
    function formattaData(data) {
        const d = new Date(data);
        let month = '' + (d.getMonth() + 1);
        let day = '' + d.getDate();
        const year = d.getFullYear();

        if (month.length < 2) month = '0' + month;
        if (day.length < 2) day = '0' + day;

        return [year, month, day].join('-');
    }
    
    // Imposta la data minima a oggi
    const oggi = new Date();
    const dataMinima = formattaData(oggi);
    dataInput.min = dataMinima;
    dataInput.value = dataMinima;
    
    // Blocca la modifica manuale della data
    dataInput.addEventListener('keydown', function(e) {
        e.preventDefault();
        return false;
    });
    
    // Gestione del cambio data
    dataInput.addEventListener('change', aggiornaOrari);
    
    // Funzione per aggiornare gli orari disponibili
    function aggiornaOrari() {
        console.log('Aggiornamento orari...');
        const dataSelezionata = new Date(dataInput.value);
        const giornoSettimana = dataSelezionata.getDay(); // 0 = Domenica, 1 = Lunedì, ..., 6 = Sabato
        const isOggi = dataSelezionata.toDateString() === new Date().toDateString();
        const isLunedi = giornoSettimana === 1;
        
        // Svuota il menu a tendina
        const oraPrecedente = oraSelect.value;
        oraSelect.innerHTML = '';
        const primaOpzione = document.createElement('option');
        primaOpzione.value = '';
        primaOpzione.textContent = T('js.selectTime', 'Seleziona orario');
        oraSelect.appendChild(primaOpzione);
        
        // Orari di pranzo (12:15 - 14:45 con intervalli di 15 minuti)
        const orariPranzo = [
            '12:15', '12:30', '12:45',
            '13:00', '13:15', '13:30', '13:45',
            '14:00', '14:15', '14:30', '14:45'
        ];
        
        // Orari di cena (19:30 - 21:45 con intervalli di 15 minuti)
        const orariCena = [
            '19:30', '19:45',
            '20:00', '20:15', '20:30', '20:45',
            '21:00', '21:15', '21:30', '21:45'
        ];
        
        // Filtra gli orari in base al giorno e all'orario attuale
        const orariDisponibili = [];
        const oraCorrente = new Date();
        
        // Se è lunedì, mostra solo pranzo
        if (isLunedi) {
            console.log('Lunedì: mostro solo orari di pranzo');
            orariPranzo.forEach(ora => {
                if (isOggi) {
                    const [h, m] = ora.split(':').map(Number);
                    const oraPrenotazione = new Date();
                    oraPrenotazione.setHours(h, m, 0, 0);
                    if (oraPrenotazione > oraCorrente) {
                        orariDisponibili.push(ora);
                    }
                } else {
                    orariDisponibili.push(ora);
                }
            });
        } 
        // Se non è lunedì, mostra sia pranzo che cena
        else {
            // Per oggi, filtra gli orari passati
            if (isOggi) {
                console.log('Oggi, filtriamo gli orari passati...');
                
                // Se siamo prima delle 14:45, mostra gli orari di pranzo rimanenti
                if (oraCorrente.getHours() < 15) {
                    orariPranzo.forEach(ora => {
                        const [h, m] = ora.split(':').map(Number);
                        const oraPrenotazione = new Date();
                        oraPrenotazione.setHours(h, m, 0, 0);
                        if (oraPrenotazione > oraCorrente) {
                            orariDisponibili.push(ora);
                        }
                    });
                }
                
                // Se siamo dopo le 15:00, mostra gli orari di cena
                if (oraCorrente.getHours() >= 15) {
                    orariCena.forEach(ora => {
                        const [h, m] = ora.split(':').map(Number);
                        const oraPrenotazione = new Date();
                        oraPrenotazione.setHours(h, m, 0, 0);
                        if (oraPrenotazione > oraCorrente) {
                            orariDisponibili.push(ora);
                        }
                    });
                }
            } 
            // Per i giorni successivi, mostra sia pranzo che cena
            else {
                orariDisponibili.push(...orariPranzo, ...orariCena);
            }
        }
        
        console.log('Orari disponibili:', orariDisponibili);
        
        // Aggiungi gli orari al menu a tendina
        if (orariDisponibili.length > 0) {
            orariDisponibili.forEach(ora => {
                const option = document.createElement('option');
                option.value = ora;
                option.textContent = ora;
                oraSelect.appendChild(option);
            });
            oraSelect.disabled = false;
            if (orariDisponibili.indexOf(oraPrecedente) !== -1) oraSelect.value = oraPrecedente;
        } else {
            oraSelect.innerHTML = '';
            const nessuno = document.createElement('option');
            nessuno.value = '';
            nessuno.textContent = T('js.noTime', 'Nessun orario disponibile');
            oraSelect.appendChild(nessuno);
            oraSelect.disabled = true;
        }
        
        // Se è lunedì, mostra un messaggio informativo
        if (isLunedi) {
            const infoDiv = document.createElement('div');
            infoDiv.className = 'info-message';
            infoDiv.textContent = T('js.mondayLunch', 'Il lunedì siamo aperti solo a pranzo');
            infoDiv.style.color = '#E1A74A';
            infoDiv.style.marginTop = '10px';
            infoDiv.style.fontStyle = 'italic';
            
            // Rimuovi il messaggio precedente se esiste
            const oldInfo = document.querySelector('.info-message');
            if (oldInfo) oldInfo.remove();
            
            // Aggiungi il nuovo messaggio
            oraSelect.insertAdjacentElement('afterend', infoDiv);
        } else {
            // Rimuovi il messaggio se non è lunedì
            const oldInfo = document.querySelector('.info-message');
            if (oldInfo) oldInfo.remove();
        }
    }
    
    // Inizializza gli orari al caricamento
    aggiornaOrari();
    document.addEventListener('langchange', aggiornaOrari);
    
    // Gestione dell'invio del form
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('Invio del form in corso...');
            
            const submitButton = this.querySelector('button[type="submit"]');
            const originalButtonText = submitButton.innerHTML;
            
            try {
                // Mostra lo stato di caricamento
                submitButton.disabled = true;
                submitButton.textContent = T('js.sending', 'Invio in corso…');
                
                if (formStatus) {
                    formStatus.textContent = T('js.sending', 'Invio in corso…');
                    formStatus.className = 'form-status';
                }
                
                // Raccogli i dati del form
                const formData = new FormData(this);
                
                // Invia i dati a Formspree
                const response = await fetch('https://formspree.io/f/xeorbenv', {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                if (response.ok) {
                    // Mostra il messaggio di successo
                    if (formStatus) {
                        formStatus.textContent = T('js.success', 'La prenotazione è stata inviata. Ti chiamiamo a breve per confermare.');
                        formStatus.className = 'form-status success';
                    } else {
                        alert(T('js.success', 'La prenotazione è stata inviata. Ti chiamiamo a breve per confermare.'));
                    }
                    
                    // Resetta il form
                    this.reset();
                    
                    // Reimposta la data al valore minimo
                    if (dataInput) {
                        dataInput.value = dataInput.min;
                        aggiornaOrari();
                    }
                    
                } else {
                    throw new Error('Errore nell\'invio del form');
                }
                
            } catch (error) {
                console.error('Errore:', error);
                if (formStatus) {
                    formStatus.textContent = T('js.error', 'Qualcosa è andato storto durante l’invio. Riprova più tardi o chiamaci.');
                    formStatus.className = 'form-status error';
                } else {
                    alert(T('js.error', 'Qualcosa è andato storto durante l’invio. Riprova più tardi o chiamaci.'));
                }
            } finally {
                // Ripristina il pulsante di invio
                submitButton.disabled = false;
                submitButton.innerHTML = originalButtonText;
            }
        });
    }
});
