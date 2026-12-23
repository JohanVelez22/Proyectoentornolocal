import type { TextosPiezasTerminal } from './es';

export const piezasTerminalIt: TextosPiezasTerminal = {
  lista: {
    nombre: 'Utilità del terminale',
    descripcion:
      'fzf, zoxide, bat, ripgrep, eza, delta e altro, con la loro integrazione nella shell, più alcuni effetti divertenti da provare.',
  },
  codigos: {
    'herramientas.pieza_no_disponible':
      'Questo elemento non è disponibile su questo sistema o con questo gestore.',
    'herramientas.pieza_gestor_ausente':
      '{gestor} non è stato trovato su questo computer: lo installi o scelga un altro gestore.',
    'herramientas.pieza_requiere_terminal':
      'Richiede permessi (sudo): lo apra in un terminale con il comando e lo esegua Lei stesso.',
    'herramientas.pieza_instalacion_fallo':
      'L’installazione non è terminata correttamente (codice {codigo}).',
    'herramientas.pieza_no_instalada': 'Lo installi prima per poterlo provare.',
    'herramientas.pieza_ocupado': 'È già in corso un’installazione: attenda che finisca.',
  },
  ui: {
    introPersonalizar:
      'Completamento automatico, icone negli elenchi e cronologia per PowerShell, Zsh e Bash. Ogni elemento si installa con un gestore ufficiale e si attiva con un blocco marcato nel relativo file di configurazione, con anteprima e copia di sicurezza.',
    introUtilidades:
      'Strumenti da riga di comando molto utili e alcuni effetti divertenti. Si installano con gestori ufficiali che ne verificano l’integrità; ciò che richiede permessi lo esegue Lei in un terminale.',
    titulo: 'Completamento automatico, icone e cronologia',
    destino: 'Dove',
    esteEquipo: 'Questo computer',
    wslDe: (distro: string) => `WSL: ${distro}`,
    sinWsl:
      'Su Windows, Zsh, Bash e gli effetti funzionano all’interno di WSL. Installi una distribuzione con lo strumento WSL per usarli qui.',
    usuarioWsl: (usuario: string) => `Utente della distribuzione: ${usuario}`,
    cargando: 'Verifica di ciò che è installato…',
    seccionInstalar: 'Installa',
    seccionConfigurar: 'Attiva nella shell',
    seccionUtilidades: 'Utilità',
    seccionIntegracion: 'Integrazione nella shell (facoltativa)',
    seccionEfectos: 'Effetti divertenti',
    funcionaEn: 'Funziona su:',
    soloWslChip: 'Windows (solo WSL)',
    avisoSoloWsl:
      'Su Windows funziona solo all’interno di WSL: scelga una distribuzione in «Dove» per installarlo.',
    noDisponible: 'Non disponibile su questo sistema.',
    instalado: (version: string) => `Installato (versione ${version})`,
    instaladoSinVersion: 'Installato',
    noInstalado: 'Non installato',
    instalarCon: (gestor: string) => `Installa con ${gestor}`,
    sinGestor:
      'Non esiste un gestore ufficiale per installarlo qui: consulti la pagina del progetto.',
    paginaOficial: 'Pagina ufficiale',
    asiSeVe: 'Anteprima',
    probar: 'Prova',
    probarAyuda: 'Si apre in un terminale separato. Per uscire, prema q o Ctrl+C.',
    probando: 'È stato aperto un terminale con l’effetto.',
    comandoApp: 'Verrà eseguito esattamente questo comando, senza permessi di amministratore:',
    comandoTerminal:
      'Richiede permessi (sudo): si aprirà un terminale con questo comando e Lei lo eseguirà lì.',
    comandoCopiar: 'Lo copi e lo esegua Lei nel Suo terminale (l’applicazione non lo esegue).',
    acuerdosWinget: (nombre: string, id: string) =>
      `Verranno accettati i contratti di licenza di ${nombre} (${id}) e dell’origine winget.`,
    comandoExacto: 'Comando esatto che verrà eseguito:',
    instalarAhora: 'Installa',
    instalando: 'Installazione in corso…',
    abrirTerminal: 'Apri terminale con il comando',
    terminalAbierta:
      'È stato aperto un terminale con il comando. Verifichi di nuovo quando ha finito.',
    instaladoOk: 'Installazione completata. Apra un nuovo terminale per usarlo.',
    comprobar: 'Verifica di nuovo',
    archivo: 'File',
    activo: 'Attivato',
    vistaPrevia: 'Anteprima',
    quitar: 'Rimuovi',
    aplicarPoner: 'Attiva',
    aplicarQuitar: 'Rimuovi il blocco',
    sinCambios: 'Nessuna modifica: il file è già così.',
    aplicado: 'File aggiornato. Apra un nuovo terminale per vederlo.',
    copia: (ruta: string) => `Copia del file precedente: ${ruta}`,
    modoNoRestaurado:
      'Non è stato possibile ripristinare i permessi del file all’interno di WSL: li controlli con ls -l.',
    usa: (nombres: string) => `Richiede: ${nombres}`,
    nota: 'WolfCore Dev scrive solo un blocco tra i marcatori «# >>> WolfCore Dev» e il resto resta invariato. Rimuoverlo riporta il file com’era.',
    esteEquipoWindows: 'Windows (questo computer)',
    destinoAyuda:
      "Scelga dove installarlo: in questo Windows o all'interno di una distribuzione Linux di WSL.",
    instalarEnWsl: (distro: string) => `Installa in WSL (${distro})`,
    instalarWslPrimero: 'Installa prima WSL',
    scriptOficial: 'Script ufficiale',
  },
  piezas: {
    psreadline: 'Previsioni dalla cronologia durante la digitazione, menu con Tab e ricerca.',
    terminalIcons: 'Icone e colori per tipo di file quando si elencano le cartelle in PowerShell.',
    psfzf: 'Collega fzf a PowerShell: Ctrl+R per la cronologia e Ctrl+T per i file.',
    poshGit: 'Stato di Git nel prompt e completamento con Tab dei comandi git.',
    completionPredictor:
      'Previsioni dal completamento di PowerShell stesso, nell’elenco di PSReadLine (PowerShell 7.2 o successivo).',
    zsh: 'Shell moderna con completamento avanzato; la base di Oh My Zsh.',
    ohmyzsh: 'Framework di configurazione per Zsh con temi e plugin.',
    zshAutosuggestions:
      'Suggerisce in grigio il comando in base alla cronologia; lo accetti con la freccia →.',
    zshSyntaxHighlighting: 'Colora i comandi durante la digitazione e segnala gli errori.',
    bashCompletion: 'Completamento con Tab per centinaia di programmi in Bash.',
    lsd: 'ls con icone e colori (alternativa a eza).',
    fzf: 'Ricerca fuzzy per file, cronologia e qualsiasi elenco.',
    zoxide: 'cd intelligente: z progetto salta alla cartella che usa di più.',
    bat: 'cat con evidenziazione della sintassi e numeri di riga.',
    ripgrep: 'Ricerca di testo nelle cartelle, molto veloce (rg).',
    fd: 'Cerca file per nome, più semplice e veloce di find.',
    eza: 'ls moderno con icone, colori e stato di Git.',
    delta: 'Differenze di Git leggibili, con colori ed evidenziazione.',
    lazygit: 'Interfaccia di Git nel terminale, da tastiera.',
    tealdeer: 'tldr: esempi pratici e brevi per ogni comando.',
    fastfetch: 'Riepilogo del sistema con il logo del sistema operativo.',
    btop: 'Monitor di CPU, memoria, disco, rete e processi (btop4win su Windows).',
    atuin: 'Cronologia con ricerca completa in SQLite; qui solo locale, senza sincronizzazione.',
    pipes: 'Tubi colorati che crescono sullo schermo.',
    cbonsai: 'Un bonsai che cresce nel terminale.',
    asciiquarium: 'Un acquario animato in ASCII.',
    ttyClock: 'Grande orologio digitale nel terminale.',
    cmatrix: 'La pioggia verde di Matrix.',
    lavat: 'Lampada di lava animata.',
  },
  integraciones: {
    'ps-autocompletado':
      'Previsioni in elenco durante la digitazione e menu con Tab (PSReadLine 2.2 o successivo).',
    'ps-historial':
      'Cronologia senza duplicati, salvata subito; le frecce cercano in base a ciò che è già stato digitato.',
    'ps-iconos': 'Carica Terminal-Icons all’apertura di PowerShell.',
    'ps-git': 'Carica posh-git all’apertura di PowerShell (con Oh My Posh comanda il suo prompt).',
    'ps-predictor':
      'Carica CompletionPredictor e attiva le previsioni dei plugin (solo PowerShell 7).',
    autocompletado:
      'Zsh: menu di completamento e zsh-autosuggestions. Bash: bash-completion e Tab senza distinzione tra maiuscole e minuscole.',
    resaltado: 'Carica zsh-syntax-highlighting (va alla fine del file).',
    historial:
      'Cronologia ampia, condivisa tra terminali e senza duplicati; le frecce cercano in base a ciò che è già stato digitato.',
    'iconos-ls': 'ls, ll e lt con icone tramite eza (o lsd se eza non c’è).',
    fzf: 'Ctrl+R cerca nella cronologia e Ctrl+T nei file.',
    zoxide: 'Attiva il comando z per spostarsi tra le cartelle.',
    bat: 'cat passa a usare bat (su Debian e Ubuntu si chiama batcat).',
    delta: 'Git usa delta per mostrare le differenze (in .gitconfig).',
    atuin:
      'Ctrl+R con atuin, solo locale: non sincronizza nulla a meno che Lei non crei un account.',
  },
};
