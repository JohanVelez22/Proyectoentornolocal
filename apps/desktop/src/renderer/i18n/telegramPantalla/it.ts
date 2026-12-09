import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en it. Misma forma que `es.ts`. */
export const telegramPantallaIt: TextosTelegramPantalla = {
  descripcion:
    'Il suo bot di Telegram: connessione, conversazione, modello che risponde, eventi, comandi permessi e PIN di sicurezza.',
  etiquetaPestanas: 'Sezioni di Telegram',
  pestanas: {
    conexion: 'Connessione',
    conversacion: 'Conversazione',
    modelo: 'Modello',
    eventos: 'Eventi',
    comandos: 'Comandi e permessi',
    seguridad: 'Sicurezza (PIN)',
  },
  tarjetaAjustes: {
    texto:
      'Telegram ha una schermata propria: connessione, conversazione, modello che risponde ed eventi.',
    abrir: 'Apri Telegram',
  },
  modelo: {
    titulo: 'Modello che risponde',
    ayuda:
      'Il testo libero della chat riceve risposta da Zen-Pas con il modello scelto qui: uno di questo computer o qualsiasi provider configurato in IA.',
    responde: 'Risponde: {modelo}',
    sinModelo:
      "Al momento non c'è nessun modello disponibile: il bot avviserà nella chat che non può rispondere.",
    nube: 'I messaggi della chat di Telegram verranno inviati a {proveedor}.',
    nubeAyuda:
      'Il bot la avviserà nella chat la prima volta e attenderà il suo «Sì». La protezione dei segreti resta attiva: un messaggio con chiavi non viene inviato.',
    ultima: 'Ultima risposta: {modelo}, {segundos} s.',
    lentaTitulo: 'Il modello locale è lento a rispondere',
    lenta:
      "L'ultima risposta ha richiesto {segundos} s. Provi un modello locale più leggero o uno nel cloud (in tal caso il testo della chat lascerà il suo computer).",
    irIa: 'Vedi i modelli in IA',
    escribiendo: 'Mentre il modello elabora, la chat mostra «sta scrivendo…».',
  },
  conversacion: {
    titulo: 'Conversazione',
    ayuda:
      'Ciò che la chat collegata ha ricevuto e inviato, senza token né chiavi. Salvato solo su questo computer.',
    verComoChat: 'Mostra come chat',
    mensajeRecibido: 'Messaggio ricevuto alle {hora}',
    mensajeEnviado: 'Messaggio inviato alle {hora}',
    sistema: 'Sistema',
  },
  eventos: {
    titulo: 'Eventi',
    ayuda:
      'Ogni messaggio, comando e risposta del bot, con id, chat, risultato e durata. Non include mai il token né le chiavi.',
    tope: 'Vengono conservati gli ultimi {n} eventi.',
    vacio: 'Non ci sono ancora eventi.',
    columnas: {
      id: 'Id',
      hora: 'Ora',
      chat: 'Chat',
      usuario: 'Utente',
      tipo: 'Tipo',
      resumen: 'Riepilogo',
      resultado: 'Risultato',
      duracion: 'Durata',
    },
    tipos: {
      mensaje: 'Messaggio',
      comando: 'Comando',
      respuesta: 'Risposta',
      pin: 'PIN',
      seguridad: 'Sicurezza',
    },
    resultados: {
      ok: 'Riuscito',
      error: 'Errore',
      ignorado: 'Ignorato',
      limitado: 'Limite',
      pendiente: 'In corso',
    },
    pin: {
      correcto: 'PIN corretto',
      incorrecto: 'PIN errato',
    },
    exportar: 'Esporta CSV',
    exportado: 'CSV salvato.',
    verEnRegistros: 'Vedi in Registri',
    borrar: 'Elimina eventi',
    borrarTitulo: 'Eliminare gli eventi di Telegram?',
    borrarTexto: "Elimina l'elenco degli eventi di questo computer. Non cambia nulla in Telegram.",
    errorExportar: 'Impossibile esportare il CSV',
  },
  conexionPin: {
    texto:
      'Le azioni dalla chat (accendere, spegnere, riavviare o fermare) sono disattivate in partenza e chiedono sempre un PIN creato qui, nell’app.',
    comandos: 'Comandi e permessi',
    seguridad: 'Sicurezza (PIN)',
  },
  indicador: {
    bloqueado: 'Telegram: azioni remote bloccate',
    notificacionTitulo: 'Azioni remote di Telegram bloccate',
    notificacion:
      'Ci sono stati 5 PIN errati. Le azioni dalla chat restano bloccate fino alle {hora}. Anche Telegram è stato avvisato.',
  },
  comandos: {
    titulo: 'Comandi e permessi',
    ayuda:
      'Il bot accetta solo questo elenco chiuso di comandi. Non esegue mai comandi liberi: al testo libero risponde Zen-Pas, che non può cambiare nulla.',
    consultasTitulo: 'Consultazioni (senza PIN)',
    accionesTitulo: 'Azioni (chiedono il PIN)',
    accionesAyuda:
      'Cambiano qualcosa su questo computer. Sono disattivate in partenza: attivi solo quelle che le servono. Ognuna chiede il suo PIN e accetta solo servizi o processi esistenti.',
    sinPin: 'Per attivare le azioni, crei prima un PIN.',
    irSeguridad: 'Vai a Sicurezza (PIN)',
    limite:
      'Al massimo {n} azioni al minuto. Ogni comando e il risultato del PIN restano in Eventi.',
    errorGuardar: 'Impossibile salvare i permessi',
    consultas: {
      estado: 'Stato dei servizi',
      servicios: 'Servizi e processi con il loro id',
      disco: 'Spazio libero su disco',
      eventos: 'Ultimi eventi del bot',
      ayuda: 'Elenco dei comandi',
      recuperar_pin: 'Invia un codice alla sua e-mail di recupero (mai alla chat)',
    },
    acciones: {
      encender: 'Accendere un servizio',
      apagar: 'Spegnere un servizio',
      reiniciar: 'Riavviare un servizio',
      detener_proceso: 'Fermare un processo di progetto',
    },
  },
  seguridad: {
    pinTitulo: 'PIN delle azioni remote',
    pinAyuda:
      'Le azioni da Telegram chiedono questo PIN. Si crea e si cambia solo qui, mai dalla chat. Si salva solo un’impronta cifrata (scrypt): nessuno può leggerlo.',
    sinPin: 'Non c’è ancora un PIN: le azioni remote non si possono usare.',
    conPin: 'PIN creato. Le restano {n} tentativi prima del blocco.',
    pinNuevo: 'Nuovo PIN',
    pinRepetir: 'Ripeta il PIN',
    pinActual: 'PIN attuale',
    pinFormato: 'Da 6 a 12 cifre.',
    pinCorto: 'Si consigliano 8 cifre o più: un PIN corto è più facile da indovinare.',
    noCoinciden: 'I PIN non coincidono.',
    crear: 'Crea PIN',
    cambiar: 'Cambia PIN',
    quitar: 'Rimuovi PIN',
    quitarTitulo: 'Rimuovere il PIN?',
    quitarTexto: 'Le azioni remote verranno disattivate. Scriva il PIN attuale per confermare.',
    creado: 'PIN creato.',
    cambiado: 'PIN cambiato.',
    quitado: 'PIN rimosso. Le azioni remote sono state disattivate.',
    error: 'Impossibile completare l’azione con il PIN',
    bloqueoTitulo: 'Azioni remote bloccate',
    bloqueo:
      'Ci sono stati 5 PIN errati. Le azioni dalla chat restano bloccate fino alle {hora}. Il prossimo blocco durerà di più.',
    comoFunciona:
      'Dopo 5 PIN errati le azioni si bloccano per {minutos} min (e il doppio ogni volta). Il messaggio con il PIN viene cancellato dalla chat appena arriva.',
    olvidoTitulo: 'Ha dimenticato il PIN?',
    olvidoAyuda: 'Si può reimpostare solo qui, su questo computer. Telegram verrà avvisato.',
    olvidoConCorreo: 'Verrà inviato un codice a {correo}. Lo scriva qui insieme al nuovo PIN.',
    olvidoSinCorreo:
      'Non c’è un’e-mail di recupero: confermando, il nuovo PIN sostituisce il precedente.',
    enviarCodigo: 'Invia codice',
    codigo: 'Codice dell’e-mail',
    restablecer: 'Reimposta PIN',
    restablecerTitulo: 'Reimpostare il PIN?',
    restablecerTexto:
      'Il PIN precedente non varrà più, il blocco verrà tolto e Telegram verrà avvisato.',
    restablecido: 'PIN reimpostato.',
    codigoEnviado: 'Codice inviato. Controlli la sua e-mail: vale 10 minuti.',
    correoTitulo: 'E-mail di recupero (facoltativa)',
    correoAyuda:
      'Se dimentica il PIN, qui arriva il codice per reimpostarlo. Si invia con un provider SMTP di Posta, su una connessione cifrata (TLS); la sua password resta cifrata su questo computer.',
    correoVinculado: 'Collegata: {correo} (con {proveedor}).',
    sinProveedores: 'Configuri prima un provider e-mail con la password in Posta.',
    irCorreo: 'Apri Posta',
    direccion: 'Indirizzo e-mail',
    proveedor: 'Provider SMTP',
    enviarVerificacion: 'Invia codice di verifica',
    verificar: 'Verifica',
    vincularTitulo: 'Inviare un codice a {correo}?',
    vincularTexto: 'Verrà inviata una vera e-mail con {proveedor}. Al massimo 3 codici all’ora.',
    vinculado: 'E-mail di recupero collegata.',
    cambiarCorreo: 'Cambia e-mail',
    quitarCorreo: 'Rimuovi e-mail',
    quitarCorreoTitulo: 'Rimuovere l’e-mail di recupero?',
    quitarCorreoTexto: 'Se dimentica il PIN, potrà reimpostarlo qui senza codice.',
    restantes: 'Può chiedere ancora {n} codici in quest’ora.',
    autorizarAyuda:
      'Per cambiare o rimuovere l’e-mail, scriva il PIN attuale o il codice che verrà inviato a {correo}.',
    enviarCodigoActual: 'Invia un codice alla mia e-mail attuale',
    codigoActual: 'Codice dell’e-mail attuale',
    cancelar: 'Annulla',
  },
  q9: {
    pasos: {
      titulo: 'Configurazione iniziale',
      hecho: 'Fatto',
      pendiente: 'In attesa',
      token: 'Incolla il token del bot',
      tokenSiguiente: 'Chiedilo a @BotFather con /newbot e incollalo qui sotto.',
      encender: 'Accendi il bot',
      encenderSiguiente: 'Attiva «{interruptor}» e attendi che lo stato indichi «{conectado}».',
      start: 'Invia /start a {bot}',
      startSiguiente: 'Apri la chat del bot su Telegram e invia /start.',
      confirmar: 'Conferma la chat nell’app',
      confirmarSiguiente: 'Fai clic su «{aprobar}» nella richiesta che compare qui sotto.',
      listo: 'Tutto pronto: il bot risponde solo alla tua chat.',
      abrirTelegram: 'Apri in Telegram',
      copiarStart: 'Copia /start',
      copiado: '/start copiato',
      suBot: 'il tuo bot',
    },
    ignorado: 'È arrivato un messaggio di {usuario} che non è /start: invia /start.',
    webhook: {
      titulo: 'Questo bot ha un webhook attivo',
      texto:
        'Telegram consegna i messaggi di questo bot a un altro indirizzo, quindi WolfCore Dev non può leggerli. Se il bot serve solo a WolfCore Dev, rimuovi il webhook.',
      quitar: 'Rimuovi webhook',
      confirmarTitulo: 'Rimuovere il webhook?',
      confirmarTexto:
        'Il programma o servizio che usava quel webhook smetterà di ricevere i messaggi di questo bot. I messaggi in attesa non vengono cancellati.',
      quitado: 'Webhook rimosso: il bot torna ad ascoltare.',
    },
    comprobarToken: 'Verifica token',
    enviarPrueba: 'Invia messaggio di prova',
    pruebaEnviada: 'Messaggio di prova inviato alla tua chat.',
    pruebaSinChat: 'Collega una chat per inviare un messaggio di prova.',
    nube: {
      ayuda:
        'Per sicurezza, il permesso di inviare i messaggi della chat al cloud si dà solo qui, mai da Telegram. La protezione dei segreti resta attiva.',
      permitir: 'Consenti invio',
      retirar: 'Revoca permesso',
      confirmarTitulo: 'Inviare i messaggi della chat a {proveedor}?',
      confirmarTexto:
        'Ciò che scrivi o detti su Telegram uscirà dal computer verso quel fornitore. Puoi revocare il permesso quando vuoi.',
      pendiente: 'Finché non lo consenti, il bot risponde in chat che si accetta nell’app.',
    },
    voz: {
      titulo: 'Rispondi con la voce',
      ayuda:
        'Oltre al testo, il bot può inviare la risposta come messaggio vocale, creato su questo computer con la voce naturale scelta in IA › Voce.',
      modos: {
        nunca: 'Mai',
        voz: 'Quando gli parlano con un audio',
        siempre: 'Sempre',
      },
      usa: 'Voce: {voz}',
      sinNeuronal:
        'La voce di lettura scelta in IA › Voce non è una voce naturale: il bot risponde solo con testo.',
      irVoz: 'Scegli la voce in IA › Voce',
    },
    chat: {
      hoy: 'Oggi',
      ayer: 'Ieri',
      entregado: 'Consegnato',
      notaVoz: 'Messaggio vocale',
      transcripcion: 'Trascrizione',
      sinAudio: 'L’audio non viene salvato: solo la trascrizione.',
      respuestaVoz: 'Risposta vocale',
      avatar: 'Zen-Pas',
    },
    eventos: {
      copiarId: 'Copia id',
      idCopiado: 'Id copiato',
    },
  },
};
