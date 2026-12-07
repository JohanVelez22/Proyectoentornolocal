import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en it. Misma forma que `es.ts`. */
export const telegramPantallaIt: TextosTelegramPantalla = {
  descripcion:
    'Il suo bot di Telegram: connessione, conversazione, modello che risponde ed eventi. Questa parte risponde solo alle domande: non esegue azioni dalla chat.',
  etiquetaPestanas: 'Sezioni di Telegram',
  pestanas: {
    conexion: 'Connessione',
    conversacion: 'Conversazione',
    modelo: 'Modello',
    eventos: 'Eventi',
  },
  proximamente: 'Prossimamente',
  proximos: {
    comandos: 'Comandi e permessi',
    comandosAyuda: 'Scegliere quali comandi accetta il bot e chi può usarli.',
    seguridad: 'Sicurezza (PIN)',
    seguridadAyuda: 'Chiedere un PIN prima di qualsiasi azione dalla chat.',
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
      'Al momento non c\'è nessun modello disponibile: il bot avviserà nella chat che non può rispondere.',
    nube: 'I messaggi della chat di Telegram verranno inviati a {proveedor}.',
    nubeAyuda:
      'Il bot la avviserà nella chat la prima volta e attenderà il suo «Sì». La protezione dei segreti resta attiva: un messaggio con chiavi non viene inviato.',
    ultima: 'Ultima risposta: {modelo}, {segundos} s.',
    lentaTitulo: 'Il modello locale è lento a rispondere',
    lenta:
      'L\'ultima risposta ha richiesto {segundos} s. Provi un modello locale più leggero o uno nel cloud (in tal caso il testo della chat lascerà il suo computer).',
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
    tipos: { mensaje: 'Messaggio', comando: 'Comando', respuesta: 'Risposta' },
    resultados: {
      ok: 'Riuscito',
      error: 'Errore',
      ignorado: 'Ignorato',
      limitado: 'Limite',
      pendiente: 'In corso',
    },
    exportar: 'Esporta CSV',
    exportado: 'CSV salvato.',
    verEnRegistros: 'Vedi in Registri',
    borrar: 'Elimina eventi',
    borrarTitulo: 'Eliminare gli eventi di Telegram?',
    borrarTexto: 'Elimina l\'elenco degli eventi di questo computer. Non cambia nulla in Telegram.',
    errorExportar: 'Impossibile esportare il CSV',
  },
};

