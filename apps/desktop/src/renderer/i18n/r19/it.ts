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
    visitantes: (n: number): string => (n === 1 ? '1 persona' : `${n} persone diverse`),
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
    comentarios: (n: number): string => (n === 1 ? '1 commento' : `${n} commenti`),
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
  revision: {
    titulo: (dominio: string): string => `Controlla ${dominio}`,
    menu: 'Controlla il mio progetto',
    etiqueta: 'Controllo',
    sinHacer: 'Non ancora controllato',
    intro:
      'WolfCore percorre il progetto come un visitatore e le dice cosa non va e come risolverlo. Con il suo permesso risolve i problemi noti. Durante il controllo non invia moduli e non cancella nulla.',
    limite: 'Non controlla pagamenti, calcoli o moduli: li provi lei prima di pubblicare.',
    paginas: 'Pagine da controllare',
    hasta: (n: number): string => `Fino a ${n}`,
    externos: 'Controlla anche i link ad altri siti',
    externosAyuda: 'Chiede a quei siti se la pagina esiste. Richiede Internet.',
    sesion: 'Accedi prima del controllo',
    sesionAyuda:
      'Si apre una finestra con il progetto per accedere e controllare anche le pagine private. La sessione viene dimenticata alla fine.',
    empezar: 'Controlla ora',
    otraVez: 'Controlla di nuovo',
    detener: 'Ferma',
    continuar: 'Ho effettuato l’accesso, continua',
    ventanaSesion: 'Acceda e chiuda questa finestra per avviare il controllo',
    esperandoSesion: 'Acceda nella finestra aperta. Il controllo parte quando la chiude.',
    mirando: (ruta: string): string => `Sto guardando ${ruta}`,
    comprobando: 'Controllo di link e file…',
    bien: 'Tutto a posto: non ho trovato nulla da sistemare.',
    nivel: {
      grave: 'Da sistemare',
      aviso: 'Da guardare',
      sugerencia: 'Da migliorare',
    },
    vistas: (n: number): string => `Pagine controllate: ${n}`,
    ultima: (fecha: string): string => `Ultimo controllo: ${fecha}`,
    resueltos: (n: number): string => `Risolti dall’ultima volta: ${n}`,
    pendientes: (n: number): string =>
      `Pagine non visitate per il limite: ${n}. Scelga più pagine per includerle.`,
    omitidos: (n: number): string =>
      `Link non aperti perché potrebbero cancellare, inviare o chiudere la sessione: ${n}`,
    pidenSesion: (n: number): string =>
      `Pagine che chiedono l’accesso: ${n}. Spunti «Accedi prima del controllo» per includerle.`,
    cancelada: 'Controllo interrotto: questa è solo una parte.',
    verPaginas: 'Vedi le pagine controllate',
    mas: (n: number): string => `e altri ${n}`,
    copiar: 'Copia il rapporto',
    copiado: 'Rapporto copiato',
    abrir: 'Apri la pagina',
    sinProblemas: 'Nessun problema',
    tipo: {
      no_abre: 'La pagina non si apre',
      error_servidor: 'La pagina ha un errore interno',
      error_visible: 'Nella pagina si vede un errore',
      archivo_expuesto: 'Un file privato è visibile dal web',
      enlace_roto: 'Link che non porta da nessuna parte',
      pagina_vacia: 'La pagina è vuota',
      recurso_falta: 'Manca un file necessario alla pagina',
      imagen_rota: 'Immagine che non si vede',
      error_js: 'Errore JavaScript',
      lenta: 'Ci mette troppo a caricarsi',
      movil_desborda: 'Esce dallo schermo sul telefono',
      movil_sin_ajuste: 'Non si adatta al telefono',
      contenido_mixto: 'Contenuto non sicuro in una pagina sicura',
      certificado: 'Il browser non si fida del lucchetto',
      externo_roto: 'Link a un altro sito che non esiste più',
      pesada: 'File molto pesanti',
      sin_titulo: 'Pagina senza titolo',
      imagen_sin_texto: 'Immagine senza descrizione',
      sin_nombre: 'Campo o pulsante senza nome',
      sin_idioma: 'Non indica la lingua',
    },
    ayuda: {
      no_abre:
        'Il progetto non ha risposto come doveva. Controlli che i servizi siano accesi in Servizi o lasci che Doctor cerchi la causa.',
      error_servidor:
        'Il codice del progetto si è fermato con un errore e il visitatore non vede la pagina. Guardi i registri: la prima riga dice cosa manca, spesso il database o un valore del .env.',
      error_visible:
        'La pagina si apre ma mostra un errore del codice. Indica il file e la riga del problema: lo corregga lì.',
      archivo_expuesto:
        'Chiunque apra quell’indirizzo vedrebbe dati interni, anche chiavi. Faccia servire solo la cartella pubblica (in Laravel, public) e non pubblichi finché non è corretto.',
      enlace_roto:
        'Chi lo preme vedrà «non trovato». Corregga l’indirizzo in quella pagina o crei quella mancante.',
      pagina_vacia:
        'Ha risposto ma non mostra nulla. Di solito è un errore JavaScript o manca la compilazione: esegua npm run build o avvii il processo di sviluppo.',
      recurso_falta:
        'Senza, la pagina può apparire senza stili o non funzionare. Controlli il nome del file; se usa Vite, esegua npm run build.',
      imagen_rota:
        'Controlli che il file esista e che il nome coincida, anche nelle maiuscole. In Laravel, se l’ha caricata un utente, esegua php artisan storage:link.',
      error_js:
        'Non si nota subito, ma un pulsante, un menu o un elenco potrebbe non rispondere. Il messaggio dice cosa è fallito.',
      lenta:
        'Oltre 3 secondi anche al secondo tentativo. Di solito un elenco molto lungo senza pagine, molte query o immagini pesanti.',
      movil_desborda:
        'Bisogna scorrere di lato per leggere. Il dettaglio indica l’elemento: gli dia una larghezza massima del 100% o, se è una tabella, la metta in un riquadro scorrevole.',
      movil_sin_ajuste:
        'Sul telefono apparirà minuscola. Aggiunga dentro <head>: <meta name="viewport" content="width=device-width, initial-scale=1">',
      contenido_mixto:
        'Il browser può bloccarlo. Cambi http:// in https:// in quell’indirizzo; in Laravel controlli anche APP_URL.',
      certificado:
        'Aprendo il progetto apparirà «non sicuro». Vada in HTTPS e installi il certificato locale di WolfCore.',
      externo_roto: 'La pagina di destinazione non esiste. Aggiorni l’indirizzo o tolga il link.',
      pesada:
        'Con una connessione lenta ci vorrà molto. Se sono immagini, le riduca o le converta in WebP in Strumenti › Immagini.',
      sin_titulo:
        'È il nome che appare nella scheda e su Google. Lo metta in <title>, dentro <head>.',
      imagen_sin_texto:
        'Le persone cieche e Google non sanno cosa mostra. Aggiunga alt="ciò che si vede", o alt="" se è solo decorativa.',
      sin_nombre:
        'Non si capisce cosa chiede o fa. Dia un <label> al campo, o aria-label="cosa fa" se il pulsante ha solo un’icona.',
      sin_idioma:
        'I browser possono proporre una traduzione sbagliata. Scriva la lingua all’inizio: <html lang="it">.',
    },
    reales:
      'Questo progetto usa dati reali. Il controllo apre solo le pagine, ma faccia prima una copia del database, nel caso una modifichi i dati all’apertura.',
    arreglo: {
      encender_base: 'Avvia il database',
      dependencias: 'Installa ciò che manca',
      clave_app: 'Crea la chiave del progetto',
      base: 'Crea il database',
      tablas: 'Crea le tabelle mancanti',
      compilar: 'Compila gli stili',
      imagenes: 'Collega le immagini caricate',
    },
    arreglarTodo: (n: number): string => `Sistema il possibile (${n})`,
    arreglar: 'Sistema',
    confirmar: (nombre: string): string => `Sistemare ${nombre}?`,
    seHara: 'Ecco cosa verrà fatto nel progetto. Il suo codice non viene modificato.',
    conCopia: 'Prima si salva una copia del database. Se fallisce, non si cambia nulla.',
    arreglando: 'Sistemazione in corso… Può richiedere alcuni minuti.',
    hecho: 'Correzione applicata. Si ricontrolla per confermare.',
    sinArreglar: 'Non è stato possibile completare la correzione.',
    copiaEn: (ruta: string): string => `Copia del database: ${ruta}`,
    preguntarTodo: 'Chiedi tutto a Zen-Pas',
    pregunta: (nombre: string): string =>
      `Ho controllato il mio progetto ${nombre} e ho ottenuto questo. Cosa sistemo prima e come, passo dopo passo?`,
    doctorTitulo: 'Progetti da sistemare',
    verYArreglar: 'Vedi e sistema',
    aplicado: 'Correzione applicata.',
  },
  temas: {
    propios: 'I suoi temi',
    crear: 'Crea un tema',
    editar: (nombre: string): string => `Modifica «${nombre}»`,
    tituloNuevo: 'Nuovo tema',
    tituloEditar: 'Modifica tema',
    ayuda: 'Cambi i colori e veda subito il risultato. Nulla viene applicato finché non salva.',
    nombre: 'Nome del tema',
    nombreInicial: 'Il mio tema',
    nombreFalta: 'Scriva un nome per il tema.',
    partir: 'Parti dai colori di',
    fondo: 'Sfondo',
    degradado: 'Sfondo sfumato',
    fondo2: 'Secondo colore dello sfondo',
    tarjeta: 'Schede e menu',
    acento: 'Colore principale',
    texto: 'Testo',
    vista: 'Ecco come apparirà',
    modoClaro: 'Tema chiaro',
    modoOscuro: 'Tema scuro',
    legible: 'Con questi colori si legge tutto bene.',
    ajustado: (colores: string): string =>
      `Perché si legga tutto bene, alla visualizzazione viene regolato leggermente: ${colores}.`,
    guardar: 'Salva e usa',
    borrar: 'Elimina tema',
    borrarAviso: (nombre: string): string =>
      `Eliminare «${nombre}»? Non si può recuperare. Se lo sta usando, torna il tema di WolfCore.`,
    lleno: (max: number): string =>
      `Ha già ${max} temi di questo tipo. Ne elimini uno per salvarne un altro.`,
    creado: 'Creato da lei',
    acentoAqui: 'Questo tema usa il proprio colore principale: può cambiarlo modificandolo.',
  },
};
