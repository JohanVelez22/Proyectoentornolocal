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
    seguirAyuda:
      'Cerca qualsiasi repository: scrivi proprietario/nome, incolla il suo indirizzo o qualche parola e scegli quale seguire.',
    dejar: 'Smetti di seguire',
    siguiendo: 'Seguito',
    perdido: (repo: string): string =>
      `GitHub non trova più ${repo}: potrebbe essere stato rinominato, reso privato o eliminato.`,
    vacio: 'Non ci sono ancora repository. Pubblichi un progetto da Progetti o ne segua uno.',
    volver: 'Tutti i repository',
    privado: 'Privato',
    publico: 'Pubblico',
    sugerencias: {
      tema: (x: string): string =>
        `«${x}» è una pagina di argomenti di GitHub, non un repository. Questi sono i più popolari dell'argomento; scegline uno da seguire:`,
      cuenta: (x: string): string =>
        `«${x}» è un account GitHub, non un repository. Questi sono i suoi repository:`,
      busqueda: (x: string): string =>
        `«${x}» non è un repository. Questi corrispondono alla ricerca:`,
      noEncontrado: (x: string): string =>
        `GitHub non trova «${x}»: non esiste, è stato rinominato oppure è privato e il tuo account non può vederlo. Forse cercavi uno di questi:`,
      invalido: 'Questo non è un repository GitHub.',
      ninguno: 'Non è comparso nessun repository.',
      ejemplos:
        'Forme valide: vuejs/pinia · https://github.com/vuejs/pinia · git@github.com:vuejs/pinia.git',
      cerrar: 'Chiudi',
      titulo: 'Non è un repository',
    },
    visibilidad: {
      titulo: 'Mostra',
      todos: 'Tutti',
      publicos: 'Pubblici',
      privados: 'Privati',
      seguidos: 'Seguiti',
    },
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
    cifraAyuda: {
      estrellas: 'Vedi chi ha messo una stella',
      descargas: 'Vedi le versioni e i loro download',
      problemas: 'Vedi i problemi aperti',
      propuestas: 'Vedi le proposte aperte',
      copias: 'Vedi le copie su GitHub',
      observadores: 'Vedi chi lo osserva su GitHub',
      visitas: 'Vedi il traffico su GitHub',
    },
    tipoFiltro: {
      titulo: 'Tipo',
      todos: 'Tutto',
      problemas: 'Problemi',
      propuestas: 'Proposte',
    },
    buscarRepo: 'Cerca',
    encontrado: {
      titulo: 'Repository trovato',
      texto: 'Ecco il repository. Premi «Segui» per aggiungerlo alla tua lista:',
      resultados: 'Risultati',
    },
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
    reparar: 'Ripara tutto',
    repararAyuda:
      'Installa la versione mancante, accende ciò che serve al progetto e riavvia i suoi processi.',
    errorComprobar: 'Impossibile controllare il progetto',
    reparando: 'Riparazione…',
    nadaQueReparar: 'Non c’era niente da riparare: il progetto ha già ciò che gli serve.',
    informe: {
      titulo: 'Rapporto della riparazione',
      intro: 'Ecco cosa ha trovato «Ripara tutto» e cosa ha fatto, passo dopo passo.',
      hecho: {
        instalar: (x: string) => `Mancava ${x}: è stato installato.`,
        configuracion: 'La configurazione Nginx dei suoi siti è stata rifatta.',
        encender: (x: string) => `${x} era spento: è stato acceso.`,
        proceso: (x: string) => `${x} era fermo: è stato riavviato.`,
      },
      fallo: {
        instalar: (x: string) => `Manca ${x} e non è stato possibile installarlo.`,
        configuracion: 'Non è stato possibile rifare la configurazione Nginx.',
        encender: (x: string) => `${x} è spento e non è stato possibile accenderlo.`,
        proceso: (x: string) => `${x} è fermo e non è stato possibile avviarlo.`,
      },
      abre: (x: string) => `Risultato: il progetto ora si apre su ${x}`,
      noAbre: 'Risultato: qualcosa impedisce ancora di aprirlo:',
      puertoAjeno:
        'La riparazione non chiude programmi esterni a WolfCore: lo chiuda lei o cambi la porta nelle Impostazioni.',
      entendido: 'Capito',
      copiar: 'Copia il rapporto',
      copiado: 'Rapporto copiato',
    },
    hecho: 'Ecco cosa è stato fatto:',
    pasos: {
      instalar: 'Installato',
      configuracion: 'Configurazione rigenerata',
      encender: 'Avviato',
      proceso: 'Avviato',
    },
    porReparar: {
      instalar: 'Installare',
      encender: 'Avviare',
      iniciar: 'Avviare',
    },
    faltaVersion: (nombre: string, pide: string): string =>
      `Il progetto richiede ${nombre} ${pide}, che non è installato.`,
    faltaPista: 'Premi «Ripara tutto», a destra, per installarla.',
    faltaUsa: (nombre: string, pide: string, usa: string): string =>
      `Il progetto richiede ${nombre} ${pide}, che non è installato; nel frattempo si usa ${usa}.`,
    instalar: 'Installa',
    instalando: 'Installazione…',
    sinVersion: (nombre: string, pide: string): string =>
      `Non c’è una versione di ${nombre} ${pide} con checksum ufficiale. Scegline un’altra in Servizi › Versioni.`,
    noInstalado: 'Non installato',
    sinProyecto: (dominio: string): string => `Nessun progetto ha il dominio ${dominio}.`,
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
    menu: 'Controlla progetto',
    etiqueta: 'Controllo',
    sinHacer: 'Non ancora controllato',
    intro:
      'WolfCore percorre il progetto come un visitatore e le dice cosa non va e come risolverlo. Con il suo permesso risolve i problemi noti. Durante il controllo non invia moduli e non cancella nulla.',
    limite: 'Non controlla pagamenti, calcoli o moduli: li provi lei prima di pubblicare.',
    paginas: 'Pagine da controllare',
    hasta: (n: number): string => `Fino a ${n}`,
    externos: 'Controlla anche i link ad altri siti',
    externosAyuda: 'Chiede a quei siti se la pagina esiste. Richiede Internet.',
    capturas: 'Salvare screenshot come prova',
    capturasAyuda:
      'Un’immagine della home e delle pagine con problemi. Salvate sul tuo dispositivo.',
    evidenciaTitulo: 'Prova',
    borrarCapturas: 'Elimina screenshot',
    capturasBorradas: 'Screenshot eliminati.',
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
  avance: {
    corregir: (nombre: string): string =>
      `Corregga nel codice di «${nombre}» questi problemi trovati dalla revisione, senza cambiare altro:`,
    restante: (x: string): string => `Mancano circa ${x}`,
    paso: (a: number, b: number): string => `Passaggio ${a} di ${b}`,
    memoria: {
      medir: 'Misurazione della memoria',
      elegir: 'Scelta dei programmi',
      vaciar: (n: number): string => `Liberazione della memoria di ${n} programmi`,
      cache: 'Svuotamento della cache: accetti la richiesta di Windows',
      comprobar: 'Verifica del risultato',
    },
  },
  revisarFicha: {
    nombre: 'Controlla progetto',
    descripcion:
      'Prova il progetto come un visitatore: trova pagine rotte, errori e problemi di sicurezza e spiega come risolverli.',
  },
  revisarHerr: {
    elegir: 'Scelga il progetto da provare.',
    sinProyectos: 'Non ha ancora progetti. Ne aggiunga uno e torni per controllarlo.',
    revisar: 'Controlla',
    irProyectos: 'Vai ai progetti',
  },
  gitRepo: {
    nota: 'Veda che cosa è cambiato, lo salvi con un commit e lo invii da qui. Nulla viene inviato senza la sua conferma.',
    botonAyuda: 'Modifiche, commit, branch e attività di questo progetto',
    subir: 'Invia',
    subirTitulo: 'Inviare i suoi commit?',
    subirTexto: (rama: string): string =>
      `I commit del branch «${rama}» verranno inviati al repository remoto. Ciò che è già lì non viene eliminato né sostituito.`,
    subido: (n: number, destino: string): string => `Commit inviati a ${destino}: ${n}`,
    alDia: 'Era già tutto inviato.',
    traerPrimero:
      'Non è stato inviato nulla: nel repository remoto ci sono commit che lei non ha. Recuperi le modifiche e invii di nuovo.',
    sinRemoto: 'Questo progetto non è ancora su GitHub. Lo pubblichi dalla sua scheda.',
    sinCommits:
      'Non è stato inviato nulla: questo progetto non ha ancora alcun commit. Creane almeno uno e riprova.',
    nadaQueSubir: 'Non c’è nulla di nuovo da caricare.',
    bloqueadoSubir:
      'Non è stato inviato nulla: questi file contengono chiavi o dati privati che diventerebbero visibili.',
    bloqueadoPreparar: 'Esclusi per sicurezza: sembrano contenere chiavi o copie di dati.',
    consejoClaves:
      'Tenga le chiavi nel file .env e lo aggiunga a .gitignore. Se una chiave è già stata inviata, la cambi.',
    incluir: (ruta: string): string => `Includi ${ruta} nel commit`,
    ejemplo: 'Scriva che cosa è cambiato, es.: Correggere il modulo di contatto',
    seGuardan: (n: number): string => `File da salvare: ${n}`,
    marque: 'Selezioni i file da salvare.',
    firmaTitulo: 'Con quale nome firma le modifiche?',
    firmaTexto:
      "Git chiede un nome e un'e-mail per ogni commit. Vengono salvati solo in questo progetto. Se lo pubblica, chi vede il repository potrà vedere l'e-mail.",
    firmaNombre: 'Nome',
    firmaCorreo: 'E-mail',
    actividad: 'Attività',
    actividadAyuda:
      'Che cosa è successo in questo progetto, dal più recente: commit, invii, GitHub, errori e controlli.',
    filtroTodo: 'Tutto',
    filtroCambios: 'Modifiche',
    filtroErrores: 'Errori e controlli',
    subida: (destino: string): string => `Modifiche inviate a ${destino}`,
    recibido: (destino: string): string => `Modifiche ricevute da ${destino}`,
    veces: (n: number): string => `Visto ${n} volte`,
    revisionBien: 'Controllo del progetto: tutto in ordine',
    revisionMal: (n: number): string => `Controllo del progetto: ${n} da sistemare`,
    sinActividad: 'Ancora niente da mostrare qui.',
    copiar: 'Copia rapporto',
    deshacer: 'Annulla',
    deshacerArchivo: (r: string): string => `Annulla le modifiche di ${r}`,
    deshacerGrupo: 'Annulla tutto',
    deshacerGrupoAyuda: 'Riporta questi file a com’erano nell’ultimo commit',
    deshacerTitulo: 'Annullare le modifiche?',
    deshacerTexto: (n: number, l: string): string =>
      `Tornano com’erano nell’ultimo commit; un file nuovo viene rimosso. File: ${n} (${l}). Prima viene salvata una copia, recuperabile con «Recupera l’annullato».`,
    deshecho: (n: number): string => `Modifiche annullate: ${n}`,
    recuperar: (n: number): string => `Recupera l’annullato (${n})`,
    recuperarAyuda: 'Ci sono modifiche annullate salvate in una copia.',
    recuperado: 'L’annullato è stato recuperato.',
  },
  crearImagenesFicha: {
    nombre: 'Creare immagini',
    descripcion:
      "Genera immagini con l'IA da una descrizione, o modifica una che carichi; con Gemini, OpenAI o un server locale.",
  },
  editarIaFicha: {
    nombre: 'Modifica con l’IA',
    descripcion:
      'Chieda una modifica al progetto e la veda in rosso e verde prima di accettarla, con la pagina dal vivo accanto.',
  },
  editarIa: {
    proyecto: 'Progetto',
    quien: 'Chi fa la modifica',
    conModelo: 'Modello di IA',
    conAsistente: 'Abbonamento',
    elegirAsistente: 'Scelga un assistente',
    sinInstalar: 'non installato',
    sinAsistentes: 'Per usare l’abbonamento, installi prima uno di questi assistenti e acceda.',
    irAgentes: 'Installa assistenti',
    notaAsistente:
      'Lavora su una copia del progetto, senza .env né chiavi. Il codice va al fornitore dell’abbonamento.',
    vacioTitulo: 'Che cosa vuole cambiare?',
    vacioTexto:
      'Lo chieda con parole sue. Nulla viene scritto nel progetto finché non accetta, e può sempre annullare.',
    ejemplo1: 'Cambi il colore del pulsante principale e arrotondi gli angoli',
    ejemplo2: 'Aggiunga un modulo di contatto con nome, e-mail e messaggio',
    ejemplo3: 'Cerchi gli errori nel codice e li corregga',
    pedir: 'Scriva la modifica che vuole…',
    seguir: 'Chieda un altro ritocco…',
    archivos: 'File su cui concentrarsi (facoltativo)',
    enviar: 'Proponi modifiche',
    detener: 'Ferma',
    trabajando: 'Al lavoro sul progetto…',
    fasePensando: 'Sta pensando…',
    faseEscribiendo: 'Sta scrivendo la risposta…',
    faseEditando: (archivo: string): string => `Modifica di ${archivo}…`,
    faseRevisando: 'Controllo del lavoro…',
    plan: 'Piano',
    sinPropuesta: 'Non ha proposto nessuna modifica ai file.',
    sinPropuestaPista:
      'I modelli molto piccoli a volte dicono di aver cambiato qualcosa senza farlo: prova con uno più grande o con un assistente in abbonamento.',
    editar: 'Modifica',
    editarAyuda: 'Ritocca a mano la proposta (un testo, un’emoji…) prima di accettarla.',
    guardarEdicion: 'Salva modifiche',
    editado: 'Salvato: controllalo e accettalo per scriverlo nel progetto.',
    descartado: 'Modifica rifiutata: il file resta com’era.',
    proponiendo: 'Sta proponendo…',
    faseLeyendo: 'Lettura del file…',
    nueva: 'Nuova conversazione',
    cambios: 'Modifiche',
    vista: 'Dal vivo',
    historial: 'Cronologia',
    pasos: (n: number): string => `Passaggi: ${n}`,
    pasoLeer: 'Ha letto',
    pasoBuscar: 'Ha cercato',
    pasoEditar: 'Propone di modificare',
    pasoCrear: 'Propone di creare',
    pasoBorrar: 'Propone di eliminare',
    pasoCorregir: 'Corregge la proposta per',
    pasoOmitir: 'Non condiviso',
    sinCambios:
      'Qui vedrà ogni modifica proposta: in rosso ciò che si toglie, in verde ciò che si aggiunge.',
    aMedias: 'Si è fermato prima di finire. Può chiedergli di continuare.',
    nada: 'Non è riuscito a proporre la modifica. La chieda con più dettagli o scelga un modello più capace.',
    aceptar: 'Accetta',
    rechazar: 'Rifiuta',
    deshacer: 'Annulla',
    aceptarTodo: 'Accetta tutto',
    rechazarTodo: 'Rifiuta tutto',
    deshacerTodo: 'Annulla tutto',
    aceptado: 'Accettato',
    rechazado: 'Rifiutato',
    nuevo: 'Nuovo',
    seBorra: 'Si elimina',
    quedan: (n: number): string => `Da decidere: ${n}`,
    decidido: 'Tutto deciso',
    iguales: (n: number): string => `Righe invariate: ${n}`,
    seQuita: 'Si toglie',
    sePone: 'Si aggiunge',
    ajeno:
      'Questo file è cambiato altrove. Per non sovrascrivere nulla, chieda di nuovo la modifica.',
    fallos: (lista: string): string => `Non scritti perché cambiati altrove: ${lista}`,
    enProyecto: 'È già nel progetto',
    historialVacio:
      'Qui resteranno le conversazioni su questo progetto, per riprenderle o annullare una modifica un altro giorno.',
    resumen: (n: number, a: number, p: number): string =>
      `File: ${n} · Accettati: ${a} · Da decidere: ${p}`,
    abrir: 'Apri',
    borrar: 'Elimina',
    borrarTexto:
      'Questa conversazione viene eliminata e non potrà più annullarne le modifiche da qui. I file del progetto non si toccano.',
    movil: 'Telefono',
    tableta: 'Tablet',
    escritorio: 'Intero',
    ancho: 'Larghezza della pagina',
    atras: 'Indietro',
    recargar: 'Ricarica',
    navegador: 'Apri nel browser',
    vistaFallo: 'La pagina non si è aperta. Verifichi qui cosa manca:',
    errores: (n: number): string => `Errori nella pagina: ${n}`,
    sinErrores: 'Nessun errore nella pagina',
    corregir: 'Chiedi di correggere',
    corregirTexto: (url: string): string =>
      `La pagina ${url} mostra questi errori. Trovi la causa e la corregga:`,
    sinProyectos: 'Non ha ancora progetti. Ne aggiunga uno e torni per modificarlo con l’IA.',
    secretos: 'Qualcosa che sembrava una chiave è stato tolto dal messaggio prima dell’invio.',
    origen: 'Modifica con l’IA',
  },
  versiones: {
    titulo: 'Versioni',
    cambiar: 'Cambia',
    ocultar: 'Nascondi',
    verResumen: 'PHP, Python, Node…',
    resumenVacio: 'Nessuna versione scelta',
    explicacion:
      'Scegli la versione di ogni linguaggio per questo progetto. Applicando si aggiorna la configurazione, si riavviano i suoi processi e si avvia ciò che serve.',
    ninguna: 'Questo progetto non usa linguaggi con versioni da scegliere.',
    automatica: 'Automatica (quella richiesta dal progetto)',
    elegir: (n: string): string => `Versione di ${n}`,
    sinInstaladas: (n: string): string => `Nessuna versione di ${n} installata`,
    instalarOtra: "Installane un'altra",
    aplicar: 'Applica',
    elijaOtra: 'Scegli un’altra versione dall’elenco per applicare.',
    aplicado: 'Versioni cambiate.',
    fallo: 'Impossibile cambiare la versione',
    falta: (n: string, v: string): string => `${n} ${v} (non installato)`,
    puertosPhp: 'Interne a PHP (FastCGI), fisse per versione',
  },
};
