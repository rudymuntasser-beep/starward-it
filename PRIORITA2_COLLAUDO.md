# STARWARD V11 — PRIORITÀ 2
14 dicembre 2026. Candidato isolato, non pubblicato.

- Homepage V11 preservata; accesso /app.html, privacy, termini e contatti invariati.
- Accorgimenti per schermi da 320px, accessibilità tastiera, movimento ridotto.
- Benvenuto dinamico nell'accesso, non basato su localStorage o parametri URL.
- Nome in memoria volatile e inserito con textContent; verifica firma Ed25519, origine, finestra, nonce, pagina, destinatario, scadenza, autenticazione e autorizzazione.
- Compatibilità del percorso originale: se la chiave pubblica manca, l'accesso originale resta disponibile e il saluto personale non viene mostrato.
- Mancanza bloccante: produttore dell'attestazione autenticata e chiave pubblica verificata del servizio non disponibili a LEO. Configurazione volutamente null.
- Non dichiarare PASS end-to-end prima della prova con due account distinti, account non autorizzato, cambio account, logout, dispositivo nuovo, navigazione mobile/desktop e regressione installazione.
- Nessun intervento su candidature, ENTERPRISE, DNS o branch main. Nessun costo aggiuntivo.

## Pubblicazione reversibile
Conservare il ramo main originale, verificare diff e collaudo con autenticazione reale prima di promuovere il ramo candidato. Non pubblicare un saluto statico o simulato. Il ripristino consiste nel revert del commit di promozione. Nessun cambio del dominio o delle credenziali.
