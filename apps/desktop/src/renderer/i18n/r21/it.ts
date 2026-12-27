import type { TextosR21 } from './es';

export const r21It: TextosR21 = {
  terminal: {
    lista: {
      nombre: 'Registra terminale',
      descripcion:
        'Registri ciò che fa in una console di questo computer, lo conservi e lo condivida con un link di asciinema.',
    },
    claves: 'registrare console tutorial dimostrazione link condividere video',
    pestanas: {
      grabar: 'Registra',
      mias: 'Le mie registrazioni',
      reproductor: 'Lettore',
      cuenta: 'Account',
    },
    consola: 'Console',
    titulo: 'Titolo (facoltativo)',
    tituloEjemplo: 'Installare Laravel passo dopo passo',
    donde: 'Apri in',
    lugares: { inicio: 'La mia cartella', proyecto: 'Un progetto', otra: 'Un’altra cartella' },
    elegirCarpeta: 'Scegli cartella…',
    faltaConsola: 'Scelga una console.',
    faltaProyecto: 'Scelga un progetto.',
    faltaCarpeta: 'Scelga una cartella.',
    faltaNombre: 'Scriva un nome.',
    aviso:
      'Viene registrato tutto ciò che compare nella console, comprese le chiavi visualizzate. Resta su questo computer: viene pubblicato solo se preme «Carica su asciinema».',
    empezar: 'Apri e registra',
    abriendo: 'Apertura della console…',
    grabandoAyuda:
      'Scriva i comandi. Premendo «Ferma e salva», o scrivendo exit, la registrazione si salva da sola.',
    detener: 'Ferma e salva',
    guardando: 'Salvataggio della registrazione…',
    guardada: 'Registrazione salvata',
    vacia: 'Non è stato salvato nulla: la console non ha mostrato alcun testo.',
    reintentar: 'Riprova',
    otra: 'Nuova registrazione',
    importar: 'Importa .cast',
    abrirCarpeta: 'Apri cartella',
    sinGrabaciones: 'Ancora nessuna registrazione. Quelle fatte in «Registra» compariranno qui.',
    origenes: { local: 'Questo computer', remota: 'Server', importada: 'Importata' },
    exportar: 'Salva una copia',
    renombrar: 'Rinomina',
    borrar: 'Elimina',
    borrarTitulo: 'Eliminare questa registrazione?',
    borrarTexto: (n) =>
      `«${n}» sarà eliminata da questo computer. Se l’ha caricata su asciinema, lì resterà pubblicata.`,
    pegarTexto: (n) =>
      `Sta per incollare ${n} righe. Ogni interruzione di riga può eseguire un comando su questo computer.`,
    guardarEnMias: 'Salva in Le mie registrazioni',
    cuentaTexto:
      'Può registrare e salvare senza account. Ne colleghi uno se vuole pubblicare link che non scadono e gestirli su asciinema.',
    cuentaPasos: [
      'Prema «Collega al mio account»: asciinema si apre nel browser.',
      'Acceda con la sua e-mail; asciinema le invia un link, senza password.',
      'Torni qui: ciò che caricherà da questo computer sarà nel suo account.',
    ],
    cuentaNota:
      'WolfCore Dev non vede la sua e-mail né la sua sessione: conserva solo, cifrato, l’identificativo di questo computer. Per scollegarlo, lo rimuova nelle impostazioni del suo account asciinema.',
  },
  voz: {
    lista: {
      nombre: 'Registratore vocale',
      descripcion:
        'Registri la sua voce o apra un audio, lo tagli, tolga il rumore, lo equalizzi e lo salvi. Tutto su questo computer.',
    },
    claves: 'registrare voce audio microfono equalizzatore tagliare rumore nota podcast narrazione',
    nombreInicial: 'La mia registrazione',
    grabar: 'Registra',
    detener: 'Ferma',
    pausar: 'Pausa',
    seguir: 'Riprendi',
    abrir: 'Apri audio',
    microfono: 'Microfono',
    microfonoSistema: 'Quello di sistema',
    limpiarAlGrabar: 'Riduci eco e rumore durante la registrazione',
    nivel: 'Livello del microfono',
    ayuda: 'Fino a 20 minuti. Può anche trascinare qui un file audio.',
    grabandoAyuda: 'Parli con la barra verde. Se diventa rossa, si allontani un po’ dal microfono.',
    sinPermiso:
      'Il sistema non consente di usare il microfono. Lo attivi nelle impostazioni di privacy del computer e riprovi.',
    sinMicrofono: 'Nessun microfono trovato. Ne colleghi uno e riprovi.',
    falloMicrofono:
      'Impossibile aprire il microfono. Verifichi che nessun altro programma lo stia usando.',
    falloAudio: 'Questo file non è un audio che si possa aprire.',
    archivoGrande: 'Il file supera i 200 MB.',
    abriendo: 'Apertura dell’audio…',
    limpiando: 'Rimozione del rumore…',
    sinRuido: 'Non è stato trovato alcun rumore di fondo da togliere.',
    onda: 'Forma d’onda dell’audio',
    seleccion: 'Parte selezionata',
    elegido: (a, b) => `Selezionato da ${a} a ${b}`,
    comoElegir: 'Trascini sull’onda per selezionare una parte.',
    sinSeleccion: 'Selezioni prima una parte dell’onda.',
    mientrasGraba: 'Fermi prima la registrazione.',
    escuchar: 'Ascolta',
    parar: 'Ferma',
    recortar: 'Tieni solo questo',
    quitar: 'Togli questo',
    silenciar: 'Silenzia',
    fundidoEntrada: 'Dissolvenza in entrata',
    fundidoSalida: 'Dissolvenza in uscita',
    quitarRuido: 'Togli rumore di fondo',
    normalizar: 'Regola volume',
    deshacer: 'Annulla',
    rehacer: 'Ripeti',
    nadaQueDeshacer: 'Nessuna modifica da annullare.',
    nadaQueRehacer: 'Nessuna modifica da ripetere.',
    descartar: 'Scarta',
    descartarTitulo: 'Scartare questo audio?',
    descartarTexto: 'Ciò che non ha salvato andrà perso.',
    ecualizador: 'Equalizzatore',
    ecualizadorAyuda: 'Lo regoli mentre ascolta: ciò che sente è ciò che si salva.',
    preajuste: 'Stile',
    propio: 'Personalizzato',
    preajustes: {
      natural: 'Naturale',
      clara: 'Voce chiara',
      podcast: 'Podcast',
      radio: 'Radio',
      calida: 'Calda',
      telefono: 'Telefono',
    },
    bandas: ['Bassi', 'Corpo', 'Medi', 'Presenza', 'Brillantezza', 'Aria'],
    cortarGraves: 'Togli colpi e ronzii',
    nivelar: 'Voce uniforme',
    volumen: 'Volume',
    nombre: 'Nome del file',
    formato: 'Formato',
    formatoWav: 'WAV: senza perdita, adatto per continuare a modificare. Circa 6 MB al minuto.',
    formatoOgg: 'OGG (Opus): pesa circa otto volte meno, comodo da inviare in chat.',
    guardar: 'Salva…',
    guardado: (ruta) => `Salvato in ${ruta}`,
  },
  acciones: {
    pinTitulo: 'Inserisci il PIN',
    pinTexto: "Per attivare un'azione remota serve il tuo PIN, anche da qui.",
    pinCampo: 'PIN',
    activar: 'Attiva',
  },
  nube: {
    asistente: {
      nubeComo: 'Come caricare',
      nubeDirecta: 'Direttamente',
      nubeDirectaAyuda:
        'WolfCore Dev carica ogni backup nel tuo cloud con il tuo account, senza installare altro.',
      nubeApp: 'Con l’app',
      nubeAppAyuda:
        'WolfCore Dev mette ogni backup nella cartella che l’app del servizio sincronizza con il cloud.',
      nubeAppEncontrada: (s: string): string => `App di ${s} trovata`,
      nubeAppFalta: (s: string): string =>
        `L’app di ${s} non è stata trovata su questo computer. Scaricala dalla pagina ufficiale, accedi e cerca di nuovo, oppure scegli la sua cartella.`,
      nubeAppDescargar: (s: string): string => `Scarica ${s}`,
      nubeAppBuscar: 'Cerca di nuovo',
      nubeAppElegir: 'Scegli la cartella…',
      nube: 'Carica nel cloud',
      nubeOpcionAyuda:
        'Google Drive, OneDrive, Dropbox, MEGA, pCloud o Box: direttamente con il tuo account o con la loro app desktop.',
      nubeServicio: 'Servizio',
      nubeCarpeta: 'Cartella nel cloud',
      nubePrograma:
        'Per caricare direttamente nel cloud serve rclone, un programma libero e gratuito (circa 30 MB). Si scarica dalla pagina ufficiale e la sua impronta viene verificata prima dell’uso.',
      nubeProgramaAlterado:
        'Il programma rclone è cambiato da quando è stato scaricato e non viene usato. Scaricalo di nuovo.',
      nubeInstalar: 'Scarica rclone',
      nubeReinstalar: 'Scarica di nuovo',
      nubeCuentaLista: (s: string): string => `Account ${s} collegato`,
      nubeDesconectar: 'Scollega',
      nubeCorreo: 'E-mail dell’account',
      nubeClave: 'Password',
      nubeAyudaClave:
        'Viene verificata prima di salvarla e resta cifrata dal sistema. Un account MEGA con verifica in due passaggi non si può collegare così.',
      nubeAyudaNavegador: (s: string): string =>
        `${s} si aprirà nel browser per accedere e dare il permesso. WolfCore Dev non vede mai la tua password; la sessione resta cifrata su questo computer.`,
      nubeConectar: (s: string): string => `Collega ${s}`,
      nubeCancelar: 'Annulla',
      nubeEsperando: 'Completa l’accesso nel browser; questa finestra prosegue da sola al termine.',
      nubeFaltaClave: 'Inserisci e-mail e password.',
      nubeConectada: (s: string): string => `${s} collegato.`,
      nubeNota:
        'MediaFire e TeleDrive non si possono usare: non hanno una connessione supportata da rclone.',
      ningunaDetectada:
        'OneDrive, Google Drive o Dropbox non trovati su questo computer. Scegli «Cloud con il tuo account», un’altra cartella o uno spazio S3.',
    },
    descripcion:
      'Backup dei tuoi progetti, dei database di WolfCore Dev e delle impostazioni in una cartella sincronizzata, direttamente nel tuo cloud (Google Drive, OneDrive, Dropbox, MEGA, pCloud o Box) o in uno spazio compatibile S3. Mai .env, chiavi né node_modules.',
  },
  portapapeles: {
    lista: {
      nombre: 'Appunti',
      descripcion:
        'Cronologia di ciò che copi (testo e immagini) per incollarlo di nuovo con una scorciatoia, su Windows, Linux e macOS.',
    },
    nombre: 'Appunti',
    cerrar: 'Chiudi',
    contador: (n: number): string => `${n} di 15`,
    inactivo: 'La cronologia è spenta. Attivala in Strumenti › Appunti.',
    vacio: 'Ancora niente. Copia un testo o un’immagine e apparirà qui.',
    imagen: (a: number, b: number): string => `Immagine ${a} × ${b}`,
    eliminar: 'Elimina',
    arrastrar: "Trascini per cambiare l'ordine (nella finestrella anche Alt+↑ e Alt+↓)",
    pie: (p: string): string =>
      `Scegli con le frecce e Invio: viene copiato e lo incolli con ${p}.`,
    activar: 'Conserva ciò che copio',
    activarAyuda: (n: number, a: string): string =>
      `Conserva gli ultimi ${n} testi e immagini che copi, in qualsiasi programma. Aprila con ${a} e scegline uno da incollare di nuovo.`,
    atajoOcupado: (a: string): string =>
      `Un altro programma usa già ${a}: apri la cronologia con il pulsante qui.`,
    noPersistente:
      'La cifratura di sistema non è disponibile: la cronologia si cancella alla chiusura di WolfCore Dev.',
    privacidad:
      'È salvata cifrata su questo computer e non ne esce mai. Ciò che un gestore di password segna come nascosto non viene mai salvato.',
    abrirVentana: 'Apri la finestrella',
    copiar: 'Copia',
    copiado: (p: string): string => `Copiato. Incollalo con ${p}.`,
    vaciar: 'Svuota tutto',
    vaciarTitulo: 'Svuotare la cronologia?',
    vaciarTexto:
      'Tutta la cronologia salvata viene cancellata. Ciò che è copiato ora resta negli appunti.',
    caracteres: (n: number): string => `${n} caratteri`,
  },
  certificadosVista: {
    descripcion:
      'Il lucchetto https:// dei tuoi progetti: cos’è, a cosa serve e dove è attendibile.',
    queEsTitulo: 'Che cos’è?',
    queEs:
      'Con HTTPS attivo, WolfCore Dev crea su questo computer una propria autorità di certificazione e con essa firma il certificato di ogni progetto, per esempio negozio.test. Il browser mostra il lucchetto solo se si fida di quell’autorità.',
    porQueTitulo: 'A cosa serve?',
    porQue:
      'Senza questa fiducia vedrai «La connessione non è privata» e smette di funzionare ciò che richiede HTTPS: accesso con Google, cookie sicuri, fotocamera, notifiche o pagamenti di prova.',
    seguroTitulo: 'È sicuro?',
    seguro:
      'Sì. L’autorità esiste solo su questo computer, la sua chiave privata non ne esce mai e firma solo domini locali. Puoi rimuoverla quando vuoi in Impostazioni.',
    dondeTitulo: 'Dove è attendibile?',
    donde:
      'Il sistema (e con esso Chrome ed Edge) si fida al momento della creazione. Firefox, Node.js e Python usano un proprio elenco: attivali qui solo se i tuoi progetti li usano.',
    falta:
      'Il lucchetto non funziona ancora: il sistema deve fidarsi dell’autorità di WolfCore Dev. All’attivazione, il sistema chiederà una conferma.',
    activar: 'Attiva certificato',
    listo: 'L’autorità è creata e il sistema si fida di essa.',
    revisar: 'Controlla con il Dottore',
  },
  letsEncrypt: {
    titulo: 'Certificato per un dominio tuo (Let’s Encrypt)',
    descripcion:
      'Se hai un dominio internet, ottieni qui un vero certificato jolly *.tuodominio di Let’s Encrypt, valido in qualsiasi browser, per via manuale (senza fornire le chiavi del tuo provider DNS).',
    queEs:
      'L’autorità locale qui sopra serve per i domini .test su questo computer. Un dominio internet reale richiede un certificato di un’autorità pubblica come Let’s Encrypt.',
    comodinNota:
      'Si richiede un jolly *.tuodominio (e tuodominio stesso), così un unico certificato copre tutti i tuoi sottodomini.',
    pruebas: 'Ambiente di prova (consigliato la prima volta)',
    pruebasNota:
      'L’ambiente di prova di Let’s Encrypt non ha limiti, ma i browser non riconoscono i suoi certificati. Usalo per fare pratica e disattivalo per il certificato definitivo.',
    dominio: 'Il tuo dominio',
    pedir: 'Richiedi certificato',
    aceptoTerminos: 'Accetto i termini di Let’s Encrypt',
    verTerminos: 'Leggi i termini',
    paso1: 'Passo 1: crea questo record nel DNS del tuo dominio',
    paso1Nota:
      'Apri il pannello dove gestisci il tuo dominio e crea il record TXT indicato. La propagazione può richiedere qualche minuto.',
    nombre: 'Nome',
    valor: 'Valore',
    paso2: 'Passo 2: verifica ed emetti',
    paso2Nota:
      'Quando il record è stato creato nel tuo DNS, premi perché Let’s Encrypt lo verifichi ed emetta il certificato.',
    emitir: 'Verifica ed emetti',
    emitido: 'Certificato emesso e salvato su questo computer.',
    guardados: 'Certificati salvati',
    sinGuardados: 'Ancora nessun certificato Let’s Encrypt.',
    caducado: 'Scaduto',
    renovarPronto: 'Da rinnovare presto',
    vencePronto: (dias: number) =>
      `Scade tra ${dias} ${dias === 1 ? 'giorno' : 'giorni'} — rinnova subito`,
    borrarConfirma:
      'Eliminare la copia salvata di questo certificato? Non influisce sul tuo dominio né su Let’s Encrypt; rimuove solo la copia da questo computer.',
    claveNota: 'La chiave privata del certificato resta su questo computer e non esce mai.',
    guiaTitulo: 'Come funziona',
    guia1:
      'Serve un tuo dominio internet (per esempio ildominio.com) e l’accesso al pannello dove si gestisce il suo DNS.',
    guia2:
      'WolfCore Dev chiede il certificato a Let’s Encrypt e ti mostra un record TXT «_acme-challenge» che crei nel tuo DNS; così Let’s Encrypt verifica che il dominio sia tuo.',
    guia3:
      'Dopo la verifica, emette un certificato jolly *.tuodominio valido in qualsiasi browser e ti avvisa prima della scadenza per rinnovarlo.',
    caducaEn: (dias: number) => `Scade tra ${dias} ${dias === 1 ? 'giorno' : 'giorni'}`,
  },
  doctorAyuda: {
    antivirusAbrir: 'Apri le esclusioni',
    antivirusNota:
      'WolfCore Dev non ha un antivirus e non ne ha bisogno: si tratta di quello del tuo computer (su Windows, Microsoft Defender). Escludere la cartella di WolfCore Dev fa avviare più in fretta PHP e i database.',
    antivirusPasos:
      'Nella finestra che si apre, premi «Aggiungi un’esclusione» › «Cartella» e scegli:',
    antivirusCarpeta: 'Copia la cartella',
    recomprobar: 'Controlla di nuovo',
  },
  reglasEditor: {
    suyas: 'Personalizzate da te',
    titulo: 'Contenuto del file',
    ayuda:
      'Scrivi qui ciò che l’IA deve sapere di questo progetto. Al salvataggio vedi cosa cambia e resta una copia del precedente.',
    ejemplo:
      'Il file non esiste ancora: premi «Aggiungi scheda del progetto» o scrivi le tue regole.',
    avisoSuyas:
      'Hai modificato le regole di WolfCore Dev. Salvandole diventano tue e WolfCore Dev non le aggiornerà più.',
    ficha: 'Aggiungi scheda del progetto',
    descartar: 'Annulla modifiche',
    releer: 'Rileggi',
  },
  habilidades: {
    pestana: 'Competenze',
    intro:
      'Guide che l’IA segue in base alla domanda, per rispondere con metodo e senza inventare. Le usa la Chat.',
    nueva: 'Nuova competenza',
    importar: 'Importa SKILL.md',
    descubrir: 'Scopri su GitHub',
    siempre: 'Usa sempre',
    incluida: 'Inclusa',
    nombre: 'Nome',
    cuando: 'Quando usarla',
    instrucciones: 'Istruzioni',
    copiar: 'Copia e modifica',
    borrarTitulo: 'Eliminare questa competenza?',
    importada: 'Rivedi il testo prima di salvare: l’IA lo seguirà alla lettera.',
    contexto: 'Contesto condiviso',
    contextoAyuda:
      'Ciò che l’IA deve sapere sempre. Lo leggono la Chat e Zen-Pas. Con un modello nel cloud viene inviato a quel fornitore: non scrivere chiavi.',
    contextoEjemplo: 'Lavoro con Laravel e MySQL. Preferisco risposte brevi e con esempi.',
    guardado: 'Salvato.',
    conectar: 'Strumenti MCP',
    conectarAyuda:
      'Collega Claude Code, Codex, Cursor e altri ai tuoi progetti e servizi di WolfCore Dev.',
    conectarBoton: 'Vedi connessioni',
    editarTitulo: 'Modifica competenza',
    incluidas: {
      'wc-sin-inventar': { nombre: 'Senza inventare', descripcion: 'In tutte le risposte.' },
      'wc-programar': {
        nombre: 'Programmare',
        descripcion: 'Scrivere o cambiare codice, script e pagine web.',
      },
      'wc-depurar': {
        nombre: 'Trovare errori',
        descripcion: 'Messaggi di errore e cose che non funzionano.',
      },
      'wc-sql': { nombre: 'Database', descripcion: 'Query SQL, tabelle e progettazione dei dati.' },
      'wc-redactar': {
        nombre: 'Scrivere e correggere',
        descripcion: 'E-mail, lettere, relazioni e correzione di testi.',
      },
      'wc-explicar': {
        nombre: 'Spiegare in modo semplice',
        descripcion: 'Capire un argomento da zero.',
      },
    },
  },
  extensiones: {
    plugins: 'Plugin',
    pluginsAyuda:
      'Riuniscono abilità e hook nel formato di Claude Code. Prima di installare vede tutto ciò che contengono.',
    pluginsVacio: 'Ancora nessun plugin.',
    deCarpeta: 'Apri cartella',
    deGithub: 'Da GitHub',
    repoAyuda:
      'Si scarica una copia da consultare. Nulla viene installato o eseguito finché non lo decide lei.',
    elegirUno: 'Questo repository contiene più plugin. Ne scelga uno.',
    verContenido: 'Vedi contenuto',
    trae: (h: number, g: number): string => `Abilità: ${h} · Hook: ${g}`,
    noSirve: 'Non compatibile',
    mcp: (x: string): string =>
      `Dichiara server MCP (${x}). Si usano da Claude Code o da un altro agente, non da qui.`,
    instalado: 'Plugin installato.',
    instaladoHooks: 'Plugin installato. I suoi hook attendono il suo permesso.',
    alterado: 'File alterati: fermo',
    quitarPlugin: 'Rimuovere questo plugin?',
    quitarHook: 'Rimuovere questo hook?',
    hooks: 'Hook',
    hooksAyuda:
      'Programmi che partono da soli in un momento della Chat o di Modifica con IA. Ognuno richiede il suo permesso e può fare su questo computer ciò che può fare lei: approvi solo ciò che capisce.',
    hooksVacio: 'Ancora nessun hook.',
    encender: 'Consenti hook',
    nuevo: 'Aggiungi hook',
    archivo: 'Scelga un file .js, .php o .py',
    cambioNota:
      'Se l’hook modifica il file, quella modifica non si potrà più annullare da Modifica con IA.',
    revisar: 'Rivedi e approva',
    retirar: 'Togli permesso',
    aprobar: 'Approva',
    aprobarTitulo: 'Ecco cosa verrà eseguito',
    aprobarNota:
      'Lo legga prima di approvare. Se poi il file cambia, smette di funzionare e le viene chiesto di nuovo.',
    ultimaBien: 'L’ultima volta è andata bene',
    ultimaMal: (s: string): string => `L’ultima volta è fallito: ${s}`,
    cuando: {
      pregunta: 'Prima di inviare una domanda nella Chat',
      respuesta: 'Alla fine di una risposta della Chat',
      cambio: 'Quando accetta una modifica di Modifica con IA',
    },
    permiso: {
      pendiente: 'Senza permesso',
      aprobado: 'Approvato',
      cambio: 'Cambiato: da rivedere',
      falta: 'Non trovato',
    },
  },
  revisionArreglo: {
    conIa: 'Correggi con l’IA',
    guia: 'WolfCore Dev corregge con un clic ciò che conosce (servizi, dipendenze, database). Ciò che è nel codice lo propone l’IA: mostra ogni modifica e decidi tu.',
  },
  pruebasProyecto: {
    que: 'Trova i test del progetto (i file e i comandi che verificano che il codice funzioni) e li esegue per te.',
    archivosTxt: (n: number): string => `${n} file di test`,
    vacioTitulo: 'Questo progetto non ha ancora test',
    vacio:
      'Un test è un piccolo file che verifica che qualcosa funzioni. Con i test sai subito se una modifica ha rotto qualcosa.',
    faltaComposer: 'Mancano le dipendenze PHP (Composer): installale per eseguire i test.',
    faltaNode: 'Mancano le dipendenze Node: installale per eseguire i test.',
    instalar: 'Installa le dipendenze',
    memoria:
      'I tuoi dati sono al sicuro: i test usano un database temporaneo in memoria, mai quello del progetto.',
    bloqueada:
      'Non si possono eseguire: userebbero il database reale e potrebbero svuotarlo. Svuota la cache di configurazione (php artisan config:clear) o indica un altro database in phpunit.xml.',
    crear: 'Crea un test di esempio',
    creada: (x: string): string => `Test creato: ${x}. Ora puoi eseguirlo.`,
    crearIa: 'Crea test con l’IA',
    encargoCrear:
      'Crea test automatici per le parti più importanti di questo progetto con lo strumento che già usa. Non modificare il codice esistente, usa dati di prova e non toccare il database reale.',
    fallaron: 'Test non riusciti',
    corregirIa: 'Correggi con l’IA',
    encargoCorregir:
      'Correggi il progetto affinché questi test passino, senza eliminare né indebolire i test:',
    verMas: (n: number): string => `e altri ${n}`,
  },
  buscadorServicios: {
    buscar: 'Cerca un servizio o un linguaggio',
    nada: (x: string): string => `Nessun risultato per «${x}».`,
  },
  gitTarjeta: {
    guardarSubir: 'Salva e invia',
    guardarSubirAyuda: 'Guarda cosa è cambiato, salvalo con un commit e invialo al repository',
    alDia: 'Allineato al repository',
    comprobado: (x: string): string => `Controllato: ${x}`,
    traerAyuda: 'Veda cosa è arrivato nel repository e lo porti in questa cartella',
    unir: {
      abrir: 'Unire i due…',
      titulo: 'Unire le sue modifiche con quelle del repository',
      mirando: 'Verifica se si possono unire…',
      limpia: (a: number, b: number): string =>
        `Si uniscono da sole: ${a} da qui e ${b} dal repository. Non si perde nulla da nessuna parte.`,
      sinGuardar:
        'Ci sono modifiche non salvate su questo computer. Le salvi prima con un commit e riprovi.',
      choques: (n: number): string =>
        `Entrambi i lati hanno cambiato le stesse righe in ${n} file. Scelga quale tenere per ciascuno.`,
      todoMio: 'Tutto il mio',
      todoSuyo: 'Tutto dal repository',
      mio: 'Il mio',
      suyo: 'Dal repository',
      nota: 'Si decide solo dove c’è conflitto: le altre modifiche di entrambi restano. Se qualcosa non va, tutto torna com’era.',
      faltan: (n: number): string => `Da scegliere: ${n}`,
      boton: 'Unisci',
      hecho: 'Modifiche unite. Ora può inviarle al repository.',
    },
    ramas: {
      cambiar: 'Cambia',
      nueva: 'Crea ramo',
      ejemplo: 'Nome del nuovo ramo, per esempio correzione-pagamento',
    },
    falsas: {
      boton: 'Non sono chiavi vere…',
      titulo: 'È sicuro che non siano chiavi?',
      texto: (r: string): string =>
        `Controlli questi file prima di continuare: ${r}. Se uno contiene una chiave vera, chiunque veda il repository potrà usarla.`,
      si: 'Controllati, includi',
    },
  },
  desechable: {
    nombre: 'Macchina usa e getta',
    intro:
      'Un Linux completo dentro una finestra: provi un programma di installazione, uno script o un file sospetto e, quando la chiude, tutto ciò che è successo dentro viene cancellato.',
    pasos: {
      equipo: {
        titulo: 'Controllare il computer',
        explicacion:
          'La macchina usa la virtualizzazione del processore e richiede almeno 6 GB di memoria.',
        hecho: 'Questo computer è adatto.',
      },
      programa: {
        titulo: 'Installare QEMU',
        explicacion:
          'È il programma libero che fa funzionare la macchina. Si installa una sola volta.',
        hecho: 'QEMU è installato.',
      },
      imagen: {
        titulo: 'Scegliere il sistema',
        explicacion:
          'Si scarica una volta dal sito ufficiale e si controlla che nessuno l’abbia modificato.',
      },
      abrir: {
        titulo: 'Aprire',
        explicacion: 'Scelga se vedere dentro una sua cartella e se avrà la rete.',
      },
    },
    sinKvm:
      'Questo sistema non offre KVM, la virtualizzazione di Linux. Aggiorni il kernel o la attivi nel BIOS/UEFI e controlli di nuovo.',
    sinPermiso:
      'Il suo utente non ha ancora il permesso di usare la virtualizzazione. Incolli questo comando nel terminale, esca dalla sessione e rientri:',
    sinOrden:
      'Installi QEMU dal gestore di programmi della sua distribuzione e controlli di nuovo.',
    noArm: 'Non pubblica un’immagine per il processore di questo computer.',
    verificar: 'Controllo che l’immagine sia quella ufficiale…',
    seguir: 'Riprendi il download',
    descargada: 'Scaricata',
    borrar: 'Eliminare questa immagine? Recupera lo spazio e potrà scaricarla di nuovo.',
    vacia: 'Senza nessuna sua cartella',
    carpetaAyuda:
      'Dentro appare come una chiavetta USB di sola lettura: una copia senza node_modules, vendor né .git, fino a 450 MB.',
    redAyuda:
      'Con la rete attiva, ciò che serve questo computer si vede dentro su http://10.0.2.2.',
    abierta: 'La macchina è aperta in un’altra finestra. La chiuda per cancellarla.',
    mostrar: 'Mostra il file',
    otros: 'Altri programmi di macchine virtuali',
    proyecto: 'Apri in una macchina usa e getta',
    incorporada: 'Inclusa in PHP',
    memoria: (gb: number): string => `Questo computer ha ${gb} GB di memoria e ne servono 6.`,
    descargar: (tam: string): string => `Scarica (${tam})`,
    sistemas: {
      fedora: 'Desktop GNOME, con il software più recente.',
      ubuntu: 'La più conosciuta, nella versione a supporto esteso.',
      debian: 'Stabile e sobria, con desktop GNOME.',
      arch: 'Solo console: per chi conosce già Linux.',
    },
    utm: {
      titulo: 'Usarla con UTM',
      pasos: [
        'Scarichi qui l’immagine e prema «Mostra il file».',
        'In UTM scelga «Crea una nuova macchina virtuale», «Virtualizza» e «Linux».',
        'In «Immagine ISO di avvio» scelga il file scaricato, con 4 GB di memoria.',
        'Perché non salvi nulla, la apra con «Esegui senza salvare le modifiche».',
      ],
    },
  },
  unix: {
    terminalAbierta:
      'Si è aperto un terminale con il comando. Scriva lì la password e, al termine, prema «{boton}».',
    sinPaquete:
      'Questo sistema non ha un pacchetto per installarlo da qui. Lo scarichi dalla pagina ufficiale:',
    noDisponibles: 'Nessuna versione ufficiale per {sistema}: {nombres}.',
    pgIncluido:
      'È incluso in PostgreSQL. Se la sua versione non lo contiene, ne installi una più recente in Servizi › Versioni.',
    hosts: 'Apra un terminale, incolli questo comando e prema Invio. Le chiederà la password.',
    terminalSistema: 'Quello del sistema',
    terminalAyuda:
      'Quello che «Terminale» apre nei progetti, con il PHP e le variabili di ciascuno.',
    cortafuegos:
      'WolfCore Dev non modifica il firewall. Se il suo blocca la connessione, esegua questo comando in un terminale: apre solo questa porta.',
    cli: 'Gestisca WolfCore Dev dal terminale: wolf status, wolf use php@8.4, wolf share, wolf logs. Funziona solo con l’app aperta.',
    fuenteTerm:
      'I terminali non cambiano carattere da soli. Qui lo si imposta in VS Code cambiando una sola chiave della configurazione. Nel suo terminale, lo scelga nelle preferenze.',
    descomprimir:
      'Apre ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 e tar.xz. Su Linux, per 7z e RAR serve «bsdtar»: è il pacchetto libarchive-tools in Debian e Ubuntu, bsdtar in Fedora e libarchive in Arch.',
    ruby: 'Ruby si installa nella propria cartella, senza toccare il PATH. Le gem con estensioni native richiedono gli strumenti di compilazione del sistema.',
    podmanSin:
      'Podman esegue i container in una macchina virtuale leggera. Questo computer non ne ha ancora una: per questo Podman non risponde.',
    podmanCrear:
      'Si scarica l’immagine ufficiale della macchina di Podman (circa 1 GB) e la si crea una sola volta.',
    gestor: 'Si installa con il gestore di pacchetti del sistema. Prima vedrà il comando esatto.',
    hermes:
      'Hermes Agent non ha un’app desktop e il suo installer è uno script senza impronta pubblicata: WolfCore Dev non lo esegue. Segua la guida ufficiale.',
    posh: 'Oh My Posh mostra un prompt a colori con i dati di Git in Bash e Zsh. WolfCore Dev lo scarica con l’impronta verificata e scrive solo un blocco marcato nel suo file di avvio, con anteprima e copia.',
    poshPerfil: 'File di avvio della sua shell',
    poshFuente:
      'Se preferisce farlo a mano, esegua questo comando in un terminale o scarichi un carattere da nerdfonts.com. Poi lo scelga nelle preferenze del terminale.',
    poshLista: 'Carattere Nerd Font e tema di Oh My Posh per Bash e Zsh.',
  },
  codigos: {
    'desechable.no_cumple':
      'Manca un passaggio prima di aprire la macchina. Controlli di nuovo in Strumenti › Macchina usa e getta.',
    'desechable.ocupada':
      'Quella macchina è aperta o in download. La chiuda o attenda che finisca.',
    'desechable.sin_espacio':
      'Non c’è spazio per l’immagine: servono {necesarios} GB e ne restano {libres}.',
    'desechable.carpeta_grande':
      'La cartella supera {maximo} MB, il massimo accettato dalla macchina. Ne scelga una più piccola.',
    'desechable.no_abrio': 'Impossibile aprire la macchina. {detalle}',
    'extensiones.no_valido':
      'Questa cartella non è un plugin utilizzabile: non contiene abilità, hook o server MCP.',
    'extensiones.con_enlaces':
      'Il plugin contiene un collegamento ({ruta}) che potrebbe puntare fuori dalla cartella. Non è stato aperto.',
    'extensiones.muy_grande': 'Il plugin è troppo grande (massimo {archivos} file e {megas} MB).',
    'extensiones.sin_confirmar': 'Occorre confermare prima di continuare.',
    'extensiones.cambio': 'Il contenuto è cambiato. Lo riveda prima di approvare.',
    'extensiones.bloqueado': 'L’hook «{nombre}» ha fermato la domanda. {detalle}',
    'git.unir_fallo': 'Impossibile unire. Il progetto è rimasto com’era. {detalle}',
    'git.sin_identidad':
      'Indichi prima chi firma i commit: nome ed e-mail in Vedi repository › Modifiche.',
    'git.rama_invalida': 'Questo nome di ramo non è valido: usi lettere, numeri, trattini o /.',
    'git.rama_existe': 'Esiste già un ramo con questo nome.',
    'git.rama_fallo': 'Impossibile cambiare ramo. {detalle}',
    'pruebas.base_real':
      'I test userebbero il database reale e potrebbero svuotarlo: non sono stati eseguiti.',
    'copias.nube_sin_programa':
      'Manca rclone, il programma che carica nel cloud. Scaricalo in Backup › Configura › Cloud con il tuo account.',
    'copias.nube_sin_cuenta': 'Collega prima il tuo account cloud in Backup › Configura.',
    'copias.nube_sesion':
      'Il cloud ha rifiutato la sessione (scaduta, permesso revocato o password errata). Ricollega l’account.',
    'copias.nube_sin_espacio':
      'Il tuo cloud non ha spazio per il backup. Libera spazio o conserva meno backup.',
    'copias.nube_red':
      'Impossibile raggiungere il cloud. Controlla la connessione a Internet e riprova.',
    'copias.nube_fallo': 'Il cloud ha risposto con un errore. Riprova tra qualche minuto.',
    'copias.nube_sin_respuesta':
      'L’accesso nel browser non è stato completato entro 5 minuti. Premi di nuovo Connetti e accetta l’autorizzazione nella pagina che si apre.',
    'ia.bloqueada':
      'Il fornitore ha bloccato la risposta con i suoi filtri sui contenuti. Riformula la richiesta o usa un altro modello.',
    'escritorio.sin_cliente':
      'Su questo computer non c’è nessun programma di Desktop remoto. Su Linux installi FreeRDP o Remmina; su Mac installi «Windows App» dall’App Store. Poi prema di nuovo Connetti.',
    'escritorio.no_abrio':
      'Desktop remoto si è chiuso subito: controlli l’utente e la password, e che quell’utente possa accedere con Desktop remoto.',
    'sftp.nombre_invalido':
      'Quel nome non è valido sul server: non usi barre e non lo lasci vuoto.',
    'sftp.cancelado': 'Il trasferimento è stato annullato.',
    'sftp.no_existe': 'Non è più sul server: rilegga la cartella.',
    'sftp.sin_permiso':
      'Il suo utente non ha il permesso di farlo sul server. Provi nella sua cartella personale o acceda con un altro utente.',
    'sftp.disco_lleno': 'Non c’è più spazio sul disco: liberi spazio e riprovi.',
    'sftp.fallo':
      'Il server non è riuscito a completare l’operazione. Rilegga la cartella e riprovi.',
    'sftp.solo_archivos':
      'Si possono caricare e scaricare solo file singoli. Comprima la cartella per trasferirla intera.',
    'sftp.ya_existe': 'Sul server c’è già qualcosa chiamato «{nombre}»: scelga un altro nome.',
    'sftp.no_reemplazable':
      '«{nombre}» è una cartella sul server e non può essere sostituita da un file.',
    'sftp.carpeta_no_vacia': 'La cartella non è vuota: elimini prima ciò che contiene.',
    'sftp.no_disponible':
      'Questo server non permette di vedere i suoi file via SSH (SFTP disattivato). Il terminale continua a funzionare.',
    'sftp.ocupado': 'C’è già un trasferimento in corso: attenda la fine o lo annulli.',
    'proyectos.destino_no_elegido':
      'Clona nella tua cartella dei progetti o in una scelta con “Scegli cartella”.',
    'copias.nube_cancelada': 'L’accesso è stato annullato.',
    'copias.nube_carpeta':
      'Il nome della cartella cloud non è valido: usa lettere, numeri, spazi, punti, trattini o parentesi.',
    'cast.no_existe': 'Questa registrazione non è più nella cartella.',
    'cast.no_guardada':
      'Impossibile salvare la registrazione. Controlli lo spazio libero e i permessi della cartella dei dati, poi prema «Riprova».',
    'telegram.cambio_no_guardado':
      'Impossibile salvare la modifica sul disco: tutto resta com’era. Controlli lo spazio e i permessi della cartella dei dati, poi riprovi.',
    'telegram.espera_sin_aviso':
      "L'attesa di 24 ore deve poter avvisare qualcuno: collega prima una chat di Telegram o WhatsApp, oppure usa il codice di recupero o quello via e-mail.",
  },
};
