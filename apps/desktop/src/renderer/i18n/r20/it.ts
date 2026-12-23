import type { TextosR20 } from './es';

export const r20It: TextosR20 = {
  pin: {
    recTitulo: 'Codice di recupero',
    recTexto:
      'Lo conservi fuori da questo computer: su carta o nel gestore di password. Si mostra una sola volta e serve a creare un nuovo PIN se dimentica quello attuale.',
    recGuardado: "L'ho salvato",
    recHay: 'Ha un codice di recupero salvato.',
    recFalta: 'Non ha ancora un codice di recupero.',
    recCrear: 'Crea un nuovo codice',
    recCrearTexto: 'Il codice precedente non varrà più. Scriva il PIN attuale.',
    olvidoAyuda:
      'Si reimposta solo su questo computer e con una prova che è lei. Le sue chat saranno avvisate.',
    como: 'Come dimostrare che è lei',
    porCodigo: 'Codice di recupero',
    porCorreo: 'Codice via e-mail',
    porEspera: 'Attendere 24 ore',
    esperaTexto:
      "Se non ha né il codice né l'e-mail, chieda un'attesa di 24 ore. Le sue chat vengono avvisate e possono annullarla con /cancelar_espera, nel caso l'abbia chiesta un'altra persona. Alla fine potrà creare un nuovo PIN; le azioni remote resteranno spente.",
    esperaPedir: "Inizia l'attesa",
    esperaCancelar: "Annulla l'attesa",
    esperaHasta: 'Potrà creare un nuovo PIN dal {fecha}.',
    esperaLista: "L'attesa è finita: ora può creare un nuovo PIN.",
    correoPin: "Scriva il PIN attuale per collegare l'e-mail.",
    correoCuales:
      "Il codice può arrivare a qualsiasi indirizzo, anche Outlook o Hotmail. Per inviarlo va bene Gmail con una password per le app; Microsoft non permette più l'invio con password da Outlook o Hotmail.",
    quitarCorreoTexto:
      'Se dimentica il PIN, potrà reimpostarlo solo con il codice di recupero o attendendo 24 ore.',
    sinProveedorGuia:
      'Per inviarti il codice, l’app ha bisogno di un account che invii email. Il modo più semplice è il tuo Gmail: si configura in un minuto. Il codice può arrivare a qualsiasi indirizzo, anche Outlook o Hotmail.',
    configurarGmail: 'Configura con Gmail',
  },
  gmail: {
    titulo: 'Come inviare con il tuo Gmail',
    paso1: 'Attiva la verifica in due passaggi del tuo account Google, se non l’hai già fatto.',
    paso2:
      'Crea una password per le app (16 lettere). Non è la password del tuo account e puoi eliminarla quando vuoi.',
    paso3:
      'Scrivi qui sotto il tuo indirizzo Gmail come utente e incolla quella password per le app. Il mittente si compila da solo.',
    boton: 'Crea password per le app',
  },
  comandos: {
    proyectos: 'I suoi progetti e se sono accesi',
    cancelar_espera: "Ferma un'attesa di 24 ore per reimpostare il PIN",
    git: 'Ramo, modifiche senza commit e ultimi commit',
    captura: 'Una foto dello schermo di questo computer',
    tunel: 'Aprire o chiudere il link pubblico di un progetto',
    compartidas: 'Questi comandi, i permessi e il PIN valgono anche per WhatsApp.',
  },
  wa: {
    resumen:
      'Riceva avvisi e parli con il suo computer da WhatsApp. Ci sono due vie: WAHA, che si collega con un codice QR, e quella ufficiale di Meta.',
    titulo: 'Conversare su WhatsApp',
    texto:
      'Chieda le stesse cose di Telegram: stato dei servizi, progetti, schermate, link pubblici, modifiche di Git e domande a Zen-Pas, anche con note vocali. Usa lo stesso PIN e gli stessi permessi.',
    permisos: 'Permessi e PIN',
    via: 'Come collegarsi',
    viaWaha: 'Codice QR (WAHA)',
    viaMeta: 'Ufficiale di Meta',
    wahaTexto:
      'Gratis e senza account Meta. WAHA, open source, funziona in un contenitore Docker o Podman di questo computer e si collega come WhatsApp Web.',
    wahaRiesgo:
      "WAHA non è un canale ufficiale di Meta: WhatsApp potrebbe sospendere il numero. Con le protezioni dell'app il rischio è basso: risponde solo al tuo numero, non scrive mai per prima né ad altre persone, non invia messaggi di massa e risponde a ritmo umano (segna come letto, mostra «sta scrivendo…» e distanzia le risposte). La scelta più prudente è collegare un secondo numero.",
    metaTexto:
      "Non mette a rischio il suo numero. Servono i passi 1 e 2 dell'assistente degli avvisi, più sotto, e l'App Secret. Meta permette di rispondere solo entro 24 ore dal suo ultimo messaggio.",
    telefono: 'Il suo numero WhatsApp',
    telefonoAyuda:
      "Con il prefisso del paese (per esempio, 57 300 123 4567). L'app risponde solo a questo numero.",
    motor: 'Contenitore con',
    tunel: 'Link pubblico con',
    encender: 'Accendi',
    apagar: 'Spegni',
    encenderTitulo: 'Accendere la conversazione su WhatsApp?',
    encenderBaja:
      'WAHA verrà scaricato (circa {mb} MB, solo la prima volta) e avviato su questo computer.',
    encenderWaha: 'WAHA verrà avviato su questo computer.',
    encenderMeta: 'Si aprirà un link pubblico che accetta solo messaggi firmati da Meta.',
    fases: {
      apagado: 'Spenta',
      descargando: 'Scaricamento di WAHA…',
      arrancando: 'Avvio…',
      qr: 'In attesa che scansioni il codice',
      telefono: 'Confermi il collegamento sul telefono',
      conectado: 'Collegata',
      tunel: 'Apertura del link…',
      registrando: "Invio dell'indirizzo a Meta…",
      error: 'Impossibile collegarsi',
    },
    qrTexto:
      'Sul telefono apra WhatsApp › Dispositivi collegati › Collega un dispositivo e scansioni questo codice. Cambia ogni pochi secondi.',
    qrAlt: 'Codice QR per collegare WhatsApp',
    otroQr: 'Genera un altro codice',
    vinculadoOtro: 'Collegato: +{numero}. Gli scriva /ayuda dal suo WhatsApp.',
    vinculadoPropio: 'È collegato il suo stesso numero: scriva /ayuda nella chat con sé stesso.',
    listoMeta: 'Scriva /ayuda al numero del suo account Meta.',
    secreto: 'App Secret di Meta',
    secretoAyuda:
      'Nella sua app Meta: Impostazioni › Di base › App Secret (chiave segreta). Serve a verificare che ogni messaggio arrivi da Meta. Si salva cifrato.',
    secretoHay: 'App Secret salvato.',
    webhookTexto:
      'Solo la prima volta: in Meta apra WhatsApp › Configurazione, incolli questi due dati, prema «Verifica e salva» e attivi il campo «messages».',
    url: 'URL di callback',
    verificacion: 'Token di verifica',
    webhookBien: 'Meta sta già consegnando i messaggi.',
    avisos: "Inviare anche gli avvisi dell'app a questa chat",
    desvincular: 'Scollega',
    desvincularTitulo: 'Scollegare WhatsApp?',
    desvincularTexto:
      'La sessione si chiude e quanto salvato di questa conversazione si elimina da questo computer.',
  },
  salir: {
    detalle: "Se li lascia accesi, i suoi progetti continuano a funzionare con l'app chiusa.",
  },
  aislado: {
    titulo: 'Ambiente isolato',
    texto:
      "Apre una console in un contenitore usa e getta: vede la cartella del progetto in sola lettura, non ha connessione e si elimina all'uscita. Incolli questo comando nel terminale.",
    nota: 'Isola meno di una macchina virtuale, perché condivide il nucleo del sistema. Per i programmi di cui non si fida, usi Strumenti › Macchine virtuali.',
    requiere: 'Richiede Docker o Podman.',
  },
  codigos: {
    'telegram.prueba_requerida':
      "Per creare un nuovo PIN serve il codice di recupero, il codice dell'e-mail o la fine dell'attesa di 24 ore.",
    'telegram.recuperacion_incorrecta':
      'Il codice di recupero non è corretto. Controlli ogni lettera e ogni numero.',
    'whatsapp.waha_fallo':
      'WAHA non ha risposto o non si è potuto collegare. Controlli che Docker o Podman sia in funzione e prema «Accendi».',
    'whatsapp.waha_puerto':
      "Non c'è una porta libera per WAHA. Chiuda qualche programma e riprovi.",
    'whatsapp.secreto_invalido':
      "L'App Secret non è valido: sono 32 caratteri, con numeri e lettere dalla a alla f.",
    'whatsapp.webhook_rechazado':
      "Meta non ha accettato l'indirizzo. Controlli l'App Secret e i permessi del token e accenda di nuovo.",
  },
};
