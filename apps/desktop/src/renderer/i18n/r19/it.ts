/** Textos de la ronda de avisos, reloj, chat y GitHub (17 de diciembre). */
import type { TextosR19 } from './es';

export const r19It: TextosR19 = {
  avisos: {
    filtrar: 'Filtra le notifiche',
    todos: 'Tutte',
    error: 'Errori',
    aviso: 'Avvisi',
    info: 'Informazioni',
    sinLeer: 'Non lette',
    nada: 'Nessuna notifica di questo tipo.',
  },
  tonos: {
    elegir: 'Scegli la suoneria',
    fuerte: 'forte',
    probar: 'Prova',
    detener: 'Ferma',
  },
  hora: {
    formato: 'Formato dell’ora',
    formatoAyuda: 'Come si leggono le ore in tutto il programma: 5:00 PM o 17:00.',
    automatico: 'Automatico',
    doce: '12 h',
    veinticuatro: '24 h',
    horas: 'Ore',
    minutos: 'Minuti',
  },
  cercanos: {
    titulo: 'In arrivo',
    ver: 'Vedi nell’Agenda',
    tarde: 'Ricordamelo più tardi',
    hora: 'Nascondi fino all’ora',
    insistir: 'Ricordamelo in anticipo',
    insistirAyuda:
      'Nei due giorni precedenti compare all’apertura del programma e ogni quattro ore, solo di giorno, finché non risponde o arriva l’ora.',
    evento: 'Avvisami di questo evento',
    eventoAyuda: 'Nei due giorni precedenti e, se ha un orario, anche 1 ora e 10 minuti prima.',
  },
  bot: {
    reservado:
      "Questa informazione non è consentita: la tengo riservata per rispettare l'integrità del progetto. Le spiego volentieri come usare qualsiasi parte di WolfCore Dev.",
    esto: 'Ecco cosa ha annotato:',
    nada: 'Per ora non ha annotato nulla.',
    mas: (n: number): string => `e altri ${n}`,
    abrir: 'Apri',
    apagada: 'disattivata',
    yaTieneAntes: "Prima di crearlo ho guardato cosa ha già, e c'è qualcosa di molto simile:",
    yaTiene: "Ce l'ha già",
    deTodosModos: 'Crea comunque',
    yaEnMarcha: 'È già in esecuzione.',
    yaDetenido: 'È già fermo.',
    alModelo: 'Non era questo: invia al modello',
  },
  chat: {
    guardarTodos: (n: number): string => `Salva i ${n} file`,
    guardarTodosAyuda:
      'Scelga una cartella: vengono salvati tutti con il loro nome e nulla viene sostituito.',
    guardados: (n: number): string => `${n} file salvati`,
    guardarRespuesta: 'Salva come…',
    guardado: 'Salvato',
    formatos: {
      docx: 'Documento Word',
      pdf: 'PDF',
      xlsx: 'Excel (le tabelle)',
      html: 'Pagina web (HTML)',
      md: 'Markdown',
    },
  },
  githubFicha: {
    nombre: 'GitHub',
    descripcion:
      'Stelle, problemi segnalati, commenti, modifiche, rami e download dei suoi repository, senza aprire il sito.',
  },
  github: {
    conectar:
      'Colleghi il suo account per vedere come vanno i repository. Sola lettura: nulla viene pubblicato senza la sua conferma.',
    buscar: 'Cerca tra i repository',
    seguir: 'Segui',
    seguirAyuda: "Segua qualsiasi repository: scriva proprietario/nome o incolli l'indirizzo.",
    dejar: 'Smetti di seguire',
    siguiendo: 'Seguito',
    perdido: (repo: string): string =>
      `GitHub non trova più ${repo}: potrebbe essere stato rinominato, reso privato o eliminato.`,
    vacio: 'Non ci sono ancora repository. Pubblichi un progetto da Progetti o ne segua uno.',
    volver: 'Tutti i repository',
    privado: 'Privato',
    publico: 'Pubblico',
    abrir: 'Apri su GitHub',
    consultado: (cuando: string): string => `Consultato: ${cuando}`,
    cifras: {
      estrellas: 'Stelle',
      descargas: 'Download',
      problemas: 'Problemi aperti',
      propuestas: 'Proposte aperte',
      copias: 'Copie (fork)',
      observadores: 'Osservatori',
      visitas: 'Visite (14 giorni)',
    },
    visitantes: (n: number): string => `${n} persone diverse`,
    pestanas: {
      conversaciones: 'Problemi e proposte',
      cambios: 'Modifiche',
      ramas: 'Rami',
      versiones: 'Versioni',
      estrellas: 'Ultime stelle',
    },
    filtro: {
      titulo: 'Cosa mostrare',
      abiertos: 'Aperti',
      cerrados: 'Chiusi',
      todos: 'Tutti',
    },
    tipo: {
      problema: 'Problema',
      propuesta: 'Proposta',
    },
    estado: {
      abierto: 'Aperto',
      cerrado: 'Chiuso',
      fusionado: 'Integrato',
    },
    sinConversaciones: 'Niente qui: nessuno ha segnalato nulla del genere.',
    sinVersiones: 'Questo repository non ha pubblicato versioni.',
    sinEstrellas: 'Nessuno gli ha ancora dato una stella, o GitHub non mostra chi.',
    principal: 'Principale',
    previa: 'Di prova',
    descargas: (n: string): string => `${n} download`,
    comentarios: (n: number): string => `${n} commenti`,
    anteriores: (n: number): string => `Ci sono ${n} commenti precedenti: li veda su GitHub.`,
    sinTexto: 'Senza descrizione.',
    responder: 'La sua risposta',
    publicar: 'Pubblica risposta',
    confirmar: (repo: string, usuario: string): string =>
      `Verrà pubblicata su ${repo} con il suo account (${usuario}) e sarà visibile a chiunque veda il repository.`,
    publicada: 'Risposta pubblicata',
    bloqueada: 'Questa conversazione è chiusa ai commenti.',
    verTodo: 'Vedi stelle, rami e versioni',
    deOtros: "Ciò che altri scrivono su GitHub è mostrato così com'è; nulla si apre da solo.",
    archivos: 'File',
  },
  ia: {
    pensar: 'Rifletti di più',
    pensarSi:
      'Rifletti di più è attivo: il modello ragiona prima di rispondere e impiega più tempo. Faccia clic per risposte dirette.',
    pensarNo:
      'Il modello risponde direttamente (più veloce). Faccia clic perché rifletta di più sulle domande difficili.',
    masModelos: 'Altri modelli',
    claveGratis: 'Usa una chiave gratuita…',
    respaldo: (p: string): string =>
      `Ha risposto il modello di questo computer perché ${p} non ha potuto.`,
    suscripcion: (donde: string): string =>
      `Paga già Claude, ChatGPT o Gemini? Questi abbonamenti si usano con i programmi ufficiali, in ${donde}. La chat e l’assistente usano chiavi API (alcune gratuite) o un modello di questo computer.`,
    supertonic: (i: string): string =>
      `4 voci che parlano ${i}. Meno della metà del peso di Kokoro e più veloce.`,
    geminiGratis:
      'Voci molto naturali e gratuite con una chiave di Google AI Studio, con un limite giornaliero. Nel livello gratuito, Google può usare i testi per migliorare i suoi prodotti.',
    lecturaIntro:
      'Per impostazione predefinita le risposte vengono lette su questo computer. Se preferisce una voce di Google Gemini (gratis con la sua chiave), di OpenAI o di un altro fornitore compatibile, la scelga qui. Il bot di Telegram continua a rispondere con le voci di questo computer.',
    lecturaSinProveedor:
      'Nessun fornitore ha voci. Aggiunga Google Gemini (gratis con una chiave di AI Studio), OpenAI o uno compatibile che offra /audio/speech.',
    lecturaAgregar:
      'Google Gemini ha voci gratuite e OpenAI offre le sue (gpt-4o-mini-tts): in «Aggiungi fornitore» scelga uno dei due.',
  },
  raiz: {
    etiqueta: 'Cartella aperta nel browser',
    misma: 'La cartella del progetto',
    ayuda: 'Viene riconosciuta da sola. La cambi solo se la pagina è vuota o dà 404.',
    subio: (carpeta: string): string =>
      `Ha scelto la cartella pubblica del progetto. Si usa quella del progetto completo: ${carpeta}`,
    bajo: (carpeta: string): string =>
      `Il progetto è dentro la cartella scelta. Si usa: ${carpeta}`,
  },
  permiso: {
    titulo: 'Autorizzazione per i domini',
    dado: 'Windows non lo chiede più',
    falta: 'Windows lo chiede ogni volta',
    dar: 'Non chiedere più',
    quitar: 'Chiedi di nuovo',
    ayuda:
      "Windows chiede l'autorizzazione quando si aggiunge un dominio. La accetti una sola volta e i siti successivi si creano senza finestre. Vale solo per i domini locali, come .test.",
    hecho: 'Fatto: i prossimi siti si creano senza finestre di Windows.',
    retirado: "Windows chiederà di nuovo l'autorizzazione quando si aggiunge un dominio.",
    fallo: "L'autorizzazione non è stata data. Nessun problema: Windows la chiederà quando serve.",
  },
  abre: {
    menu: 'Controlla se si apre',
    titulo: (sitio: string): string => `${sitio} si apre?`,
    codigo: (codigo: number): string => `Il browser mostra l'errore ${codigo}.`,
    causas: {
      carpeta:
        'La cartella scelta non ha una pagina iniziale. Scelga la cartella del progetto o la sua cartella pubblica.',
      sitio_desconocido:
        'Il server web non conosce ancora questo sito. Lo apra con Modifica e salvi per registrarlo di nuovo.',
      host_rechazado:
        'Il progetto non accetta questo dominio. Aggiunga .test agli host consentiti nella configurazione (in Django, ALLOWED_HOSTS in settings.py).',
      proceso:
        'Il server del progetto è spento o si sta ancora avviando. Lo accenda e controlli di nuovo.',
      php: 'PHP non risponde. Lo riavvii in Servizi.',
      dependencias: 'Mancano le dipendenze del progetto. Ripeta la preparazione per installarle.',
      clave_app:
        "Manca la chiave dell'applicazione (APP_KEY). Ripeta la preparazione per generarla.",
      base_apagada:
        "Il database è spento o usa un'altra porta. Lo accenda in Servizi e controlli DB_PORT nel .env.",
      base_falta:
        'Il database del .env non esiste. Ripeta la preparazione: lo crea o ripristina il suo backup.',
      base_clave:
        "Il database rifiuta l'utente o la password. Controlli DB_USERNAME e DB_PASSWORD nel .env.",
      base_tablas:
        'Nel database mancano tabelle. Ripeta la preparazione: crea le tabelle o ripristina il suo backup.',
      base_controlador:
        "A PHP manca l'estensione di questo database. La attivi in Servizi, nelle impostazioni di PHP.",
      compilar: 'Mancano gli stili e gli script compilati. Ripeta la preparazione per compilarli.',
      sin_portada:
        "Il progetto funziona, ma non ha una pagina all'indirizzo principale. Provi un altro suo indirizzo, come /admin o /api.",
      tarda:
        'Il progetto impiega troppo a rispondere. La prima volta può essere normale: attenda un minuto e controlli di nuovo.',
      error_proyecto:
        'Il server funziona, ma il codice del progetto fallisce. Il motivo esatto è nei registri.',
    },
    acciones: {
      editar: 'Modifica il sito',
      preparar: 'Ripeti la preparazione',
      env: 'Apri il .env',
      registros: 'Vedi i registri',
      servicios: 'Vai a Servizi',
    },
  },
  doctor: {
    buscarCausa: 'Trova la causa con Doctor',
  },
  red: {
    sinConexion:
      'Impossibile connettersi al server. Controlli la connessione a Internet e riprovi. Se funziona, attenda un momento: il servizio potrebbe essere fuori uso o bloccato da un antivirus, una VPN o un proxy.',
  },
};
