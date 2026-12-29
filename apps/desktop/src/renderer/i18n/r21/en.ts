import type { TextosR21 } from './es';

export const r21En: TextosR21 = {
  terminal: {
    lista: {
      nombre: 'Record terminal',
      descripcion:
        'Record what you do in a console on this computer, keep it and share it with an asciinema link.',
    },
    claves: 'record console tutorial demo link share video',
    pestanas: { grabar: 'Record', mias: 'My recordings', reproductor: 'Player', cuenta: 'Account' },
    consola: 'Console',
    titulo: 'Title (optional)',
    tituloEjemplo: 'Install Laravel step by step',
    donde: 'Open in',
    lugares: { inicio: 'My folder', proyecto: 'A project', otra: 'Another folder' },
    elegirCarpeta: 'Choose folder…',
    faltaConsola: 'Choose a console.',
    faltaProyecto: 'Choose a project.',
    faltaCarpeta: 'Choose a folder.',
    faltaNombre: 'Type a name.',
    aviso:
      'Everything shown in the console is recorded, including any keys it prints. It stays on this computer: it is only published if you click “Upload to asciinema”.',
    empezar: 'Open and record',
    abriendo: 'Opening the console…',
    grabandoAyuda:
      'Type your commands. When you click “Stop and save”, or type exit, the recording is saved automatically.',
    detener: 'Stop and save',
    guardando: 'Saving the recording…',
    guardada: 'Recording saved',
    vacia: 'Nothing was saved: the console never showed any text.',
    reintentar: 'Try again',
    otra: 'Record another',
    importar: 'Import .cast',
    abrirCarpeta: 'Open folder',
    sinGrabaciones: 'No recordings yet. The ones you make in “Record” will appear here.',
    origenes: { local: 'This computer', remota: 'Server', importada: 'Imported' },
    exportar: 'Save a copy',
    renombrar: 'Rename',
    borrar: 'Delete',
    borrarTitulo: 'Delete this recording?',
    borrarTexto: (n) =>
      `“${n}” will be deleted from this computer. If you uploaded it to asciinema, it will stay published there.`,
    pegarTexto: (n) =>
      `You are about to paste ${n} lines. Each line break may run a command on this computer.`,
    guardarEnMias: 'Save to My recordings',
    cuentaTexto:
      'You can record and save without an account. Link one if you want to publish links that do not expire and manage them on asciinema.',
    cuentaPasos: [
      'Click “Link with my account”: asciinema opens in your browser.',
      'Sign in with your email; asciinema sends you a link, no password needed.',
      'Come back here: whatever you upload from this computer will be in your account.',
    ],
    cuentaNota:
      'WolfCore Dev cannot see your email or your session: it only keeps this computer’s identifier, encrypted. To unlink it, remove it in your asciinema account settings.',
  },
  voz: {
    lista: {
      nombre: 'Voice recorder',
      descripcion:
        'Record your voice or open an audio file, trim it, remove noise, equalise it and save it. All on this computer.',
    },
    claves:
      'record voice audio microphone equalizer equaliser trim cut noise memo podcast voiceover',
    nombreInicial: 'My recording',
    grabar: 'Record',
    detener: 'Stop',
    pausar: 'Pause',
    seguir: 'Resume',
    abrir: 'Open audio',
    microfono: 'Microphone',
    microfonoSistema: 'System default',
    limpiarAlGrabar: 'Reduce echo and noise while recording',
    nivel: 'Microphone level',
    ayuda: 'Up to 20 minutes. You can also drop an audio file here.',
    grabandoAyuda: 'Speak with the bar in green. If it turns red, move back a little.',
    sinPermiso:
      'The system does not allow using the microphone. Turn it on in the computer’s privacy settings and try again.',
    sinMicrofono: 'No microphone was found. Connect one and try again.',
    falloMicrofono: 'The microphone could not be opened. Check that no other program is using it.',
    falloAudio: 'That file is not an audio file that can be opened.',
    archivoGrande: 'The file is over 200 MB.',
    abriendo: 'Opening the audio…',
    limpiando: 'Removing noise…',
    sinRuido: 'No background noise was found to remove.',
    onda: 'Audio waveform',
    seleccion: 'Selected part',
    elegido: (a, b) => `Selected from ${a} to ${b}`,
    comoElegir: 'Drag over the waveform to select a part.',
    sinSeleccion: 'Select a part of the waveform first.',
    mientrasGraba: 'Stop the recording first.',
    escuchar: 'Listen',
    parar: 'Stop',
    recortar: 'Keep only this',
    quitar: 'Remove this',
    silenciar: 'Mute',
    fundidoEntrada: 'Fade in',
    fundidoSalida: 'Fade out',
    quitarRuido: 'Remove background noise',
    normalizar: 'Adjust volume',
    deshacer: 'Undo',
    rehacer: 'Redo',
    nadaQueDeshacer: 'There are no changes to undo.',
    nadaQueRehacer: 'There are no changes to redo.',
    descartar: 'Discard',
    descartarTitulo: 'Discard this audio?',
    descartarTexto: 'Anything you have not saved will be lost.',
    ecualizador: 'Equaliser',
    ecualizadorAyuda: 'Move it while you listen: what you hear is what gets saved.',
    preajuste: 'Style',
    propio: 'Custom',
    preajustes: {
      natural: 'Natural',
      clara: 'Clear voice',
      podcast: 'Podcast',
      radio: 'Radio',
      calida: 'Warm',
      telefono: 'Telephone',
    },
    bandas: ['Bass', 'Body', 'Mids', 'Presence', 'Brightness', 'Air'],
    cortarGraves: 'Remove thumps and hum',
    nivelar: 'Even voice',
    volumen: 'Volume',
    nombre: 'File name',
    formato: 'Format',
    formatoWav: 'WAV: lossless, good for further editing. Takes about 6 MB per minute.',
    formatoOgg: 'OGG (Opus): about eight times smaller, good for sending by chat.',
    guardar: 'Save…',
    guardado: (ruta) => `Saved to ${ruta}`,
  },
  acciones: {
    pinTitulo: 'Enter your PIN',
    pinTexto: 'Turning on a remote action needs your PIN, here too.',
    pinCampo: 'PIN',
    activar: 'Turn on',
  },
  nube: {
    asistente: {
      nubeComo: 'How to upload',
      nubeDirecta: 'Directly',
      nubeDirectaAyuda:
        'WolfCore Dev uploads each backup to your cloud with your account, nothing else to install.',
      nubeApp: 'With the app',
      nubeAppAyuda:
        'WolfCore Dev puts each backup in the folder the service’s app syncs with the cloud.',
      nubeAppEncontrada: (s: string): string => `${s} app found`,
      nubeAppFalta: (s: string): string =>
        `The ${s} app was not found on this computer. Download it from its official page, sign in and search again, or choose its folder.`,
      nubeAppDescargar: (s: string): string => `Download ${s}`,
      nubeAppBuscar: 'Search again',
      nubeAppElegir: 'Choose its folder…',
      nube: 'Upload to the cloud',
      nubeOpcionAyuda:
        'Google Drive, OneDrive, Dropbox, MEGA, pCloud or Box: straight with your account or through their desktop app.',
      nubeServicio: 'Service',
      nubeCarpeta: 'Folder in the cloud',
      nubePrograma:
        'Uploading straight to the cloud needs rclone, a free open-source program (about 30 MB). It is downloaded from its official page and its fingerprint is checked before use.',
      nubeProgramaAlterado:
        'The rclone program changed since it was downloaded and is not used. Download it again.',
      nubeInstalar: 'Download rclone',
      nubeReinstalar: 'Download again',
      nubeCuentaLista: (s: string): string => `${s} account connected`,
      nubeDesconectar: 'Disconnect',
      nubeCorreo: 'Account email',
      nubeClave: 'Password',
      nubeAyudaClave:
        'It is checked before saving and kept encrypted by the system. A MEGA account with two-step verification cannot be connected this way.',
      nubeAyudaNavegador: (s: string): string =>
        `${s} will open in your browser so you can sign in and grant access. WolfCore Dev never sees your password; the session stays encrypted on this computer.`,
      nubeConectar: (s: string): string => `Connect ${s}`,
      nubeCancelar: 'Cancel',
      nubeEsperando:
        'Finish signing in in the browser; this window continues on its own when you are done.',
      nubeFaltaClave: 'Enter the email and the password.',
      nubeConectada: (s: string): string => `${s} connected.`,
      nubeNota:
        'MediaFire and TeleDrive cannot be used: they have no connection that rclone supports.',
      ningunaDetectada:
        'OneDrive, Google Drive or Dropbox were not found on this computer. Choose “Cloud with your account”, another folder or S3 storage.',
    },
    descripcion:
      'Backups of your projects, WolfCore Dev databases and settings in a synced folder, straight to your cloud (Google Drive, OneDrive, Dropbox, MEGA, pCloud or Box) or in S3-compatible storage. They never include .env, keys or node_modules.',
  },
  portapapeles: {
    lista: {
      nombre: 'Clipboard',
      descripcion:
        'History of what you copy (text and images) to paste it again with a shortcut, on Windows, Linux and macOS.',
    },
    nombre: 'Clipboard',
    cerrar: 'Close',
    contador: (n: number): string => `${n} of 15`,
    inactivo: 'History is off. Turn it on in Tools › Clipboard.',
    vacio: 'Nothing yet. Copy some text or an image and it will show up here.',
    imagen: (a: number, b: number): string => `Image ${a} × ${b}`,
    eliminar: 'Delete',
    arrastrar: 'Drag to change the order (in the small window, also Alt+↑ and Alt+↓)',
    pie: (p: string): string =>
      `Pick with the arrows and Enter: it is copied and you paste it with ${p}.`,
    activar: 'Keep what I copy',
    activarAyuda: (n: number, a: string): string =>
      `Keeps the last ${n} texts and images you copy, in any program. Open it with ${a} and pick one to paste it again.`,
    atajoOcupado: (a: string): string =>
      `Another program already uses ${a}: open the history with the button here.`,
    noPersistente:
      'System encryption is not available: the history is erased when WolfCore Dev closes.',
    privacidad:
      'It is stored encrypted on this computer and never leaves it. What a password manager marks as hidden is never stored.',
    abrirVentana: 'Open the small window',
    copiar: 'Copy',
    copiado: (p: string): string => `Copied. Paste it with ${p}.`,
    vaciar: 'Clear all',
    vaciarTitulo: 'Clear the clipboard history?',
    vaciarTexto:
      'The whole saved history is erased. What is copied right now stays on the clipboard.',
    caracteres: (n: number): string => `${n} characters`,
  },
  certificadosVista: {
    descripcion:
      'The https:// padlock in your projects: what it is, what it is for and where it is trusted.',
    queEsTitulo: 'What is it?',
    queEs:
      'When HTTPS is on, WolfCore Dev creates its own certificate authority on this computer and signs each project’s certificate with it, for example shop.test. The browser only shows the padlock if it trusts that authority.',
    porQueTitulo: 'What is it for?',
    porQue:
      'Without that trust you see “Your connection is not private” and things that require HTTPS stop working: Google sign-in, secure cookies, camera, notifications or test payments.',
    seguroTitulo: 'Is it safe?',
    seguro:
      'Yes. The authority only exists on this computer, its private key never leaves it and it only signs local domains. You can remove it any time in Settings.',
    dondeTitulo: 'Where is it trusted?',
    donde:
      'The system (and with it Chrome and Edge) trusts it when it is created. Firefox, Node.js and Python use their own list: turn them on here only if your projects use them.',
    falta:
      'The padlock does not work yet: the system still has to trust the WolfCore Dev authority. When you turn it on, the system asks you to confirm.',
    activar: 'Turn on certificate',
    listo: 'The authority is created and the system trusts it.',
    revisar: 'Check with the Doctor',
  },
  letsEncrypt: {
    titulo: 'Certificate for your own domain (Let’s Encrypt)',
    descripcion:
      'If you have an internet domain, get a real wildcard certificate *.yourdomain from Let’s Encrypt here, valid in any browser, the manual way (without giving your DNS provider’s keys).',
    queEs:
      'The local authority above is for .test domains on this computer. A real internet domain needs a certificate from a public authority such as Let’s Encrypt.',
    comodinNota:
      'A wildcard *.yourdomain (and yourdomain itself) is requested, so one certificate covers all your subdomains.',
    pruebas: 'Test environment (recommended the first time)',
    pruebasNota:
      'The Let’s Encrypt test environment has no limits, but browsers don’t trust its certificates. Use it to rehearse and turn it off for the real certificate.',
    dominio: 'Your domain',
    pedir: 'Request certificate',
    aceptoTerminos: 'I accept the Let’s Encrypt terms',
    verTerminos: 'Read the terms',
    paso1: 'Step 1: create this record in your domain’s DNS',
    paso1Nota:
      'Open the panel where you manage your domain and create the TXT record below. It may take a few minutes to propagate.',
    nombre: 'Name',
    valor: 'Value',
    paso2: 'Step 2: check and issue',
    paso2Nota:
      'Once the record is created in your DNS, click so Let’s Encrypt checks it and issues the certificate.',
    emitir: 'Check and issue',
    emitido: 'Certificate issued and saved on this computer.',
    guardados: 'Saved certificates',
    sinGuardados: 'No Let’s Encrypt certificates yet.',
    caducado: 'Expired',
    renovarPronto: 'Renew soon',
    vencePronto: (dias: number) => `Expires in ${dias} ${dias === 1 ? 'day' : 'days'} — renew now`,
    borrarConfirma:
      'Delete the saved copy of this certificate? It doesn’t affect your domain or Let’s Encrypt; it only removes the copy on this computer.',
    claveNota: 'The certificate’s private key is stored on this computer and never leaves it.',
    guiaTitulo: 'How it works',
    guia1:
      'You need your own internet domain (for example mydomain.com) and access to the panel where its DNS is managed.',
    guia2:
      'WolfCore Dev asks Let’s Encrypt for the certificate and shows you a TXT record “_acme-challenge” that you create in your DNS; that is how Let’s Encrypt checks the domain is yours.',
    guia3:
      'Once checked, it issues a wildcard certificate *.yourdomain valid in any browser and warns you before it expires so you can renew it.',
    caducaEn: (dias: number) => `Expires in ${dias} ${dias === 1 ? 'day' : 'days'}`,
  },
  doctorAyuda: {
    antivirusAbrir: 'Open exclusions',
    antivirusNota:
      'WolfCore Dev has no antivirus of its own and does not need one: this is about your computer’s (on Windows, Microsoft Defender). Excluding the WolfCore Dev folder makes PHP and databases start faster.',
    antivirusPasos: 'In the window that opens, press “Add an exclusion” › “Folder” and pick:',
    antivirusCarpeta: 'Copy the folder',
    recomprobar: 'Check again',
  },
  reglasEditor: {
    suyas: 'Customised by you',
    titulo: 'File contents',
    ayuda:
      'Write here what the AI should know about this project. When you save you see what changes and a copy of the previous file is kept.',
    ejemplo: 'The file does not exist yet: press “Add project sheet” or write your rules.',
    avisoSuyas:
      'You changed the rules added by WolfCore Dev. Once saved they are yours and WolfCore Dev will no longer update them.',
    ficha: 'Add project sheet',
    descartar: 'Discard changes',
    releer: 'Read again',
  },
  habilidades: {
    pestana: 'Skills',
    intro:
      'Guides the AI follows depending on what you ask, so it answers with a method and does not make things up. Chat uses them.',
    nueva: 'New skill',
    importar: 'Import SKILL.md',
    descubrir: 'Discover on GitHub',
    siempre: 'Always use',
    incluida: 'Included',
    nombre: 'Name',
    cuando: 'When to use it',
    instrucciones: 'Instructions',
    copiar: 'Copy and edit',
    borrarTitulo: 'Delete this skill?',
    importada: 'Review the text before saving: the AI will follow it to the letter.',
    contexto: 'Shared context',
    contextoAyuda:
      'What you always want the AI to know. Chat and Zen-Pas read it. With a cloud model it is sent to that provider: do not write keys.',
    contextoEjemplo: 'I work with Laravel and MySQL. I prefer short answers with examples.',
    guardado: 'Saved.',
    conectar: 'MCP tools',
    conectarAyuda:
      'Connect Claude Code, Codex, Cursor and others to your WolfCore Dev projects and services.',
    conectarBoton: 'View connections',
    editarTitulo: 'Edit skill',
    incluidas: {
      'wc-sin-inventar': { nombre: 'No making things up', descripcion: 'In every answer.' },
      'wc-programar': {
        nombre: 'Programming',
        descripcion: 'Writing or changing code, scripts and web pages.',
      },
      'wc-depurar': {
        nombre: 'Finding errors',
        descripcion: 'Error messages and things that do not work.',
      },
      'wc-sql': { nombre: 'Databases', descripcion: 'SQL queries, tables and data design.' },
      'wc-redactar': {
        nombre: 'Writing and proofreading',
        descripcion: 'Emails, letters, reports and text correction.',
      },
      'wc-explicar': {
        nombre: 'Easy explanations',
        descripcion: 'Understanding a topic from scratch.',
      },
    },
  },
  extensiones: {
    plugins: 'Plugins',
    pluginsAyuda:
      'They bundle skills and hooks in the Claude Code format. You see everything they contain before installing.',
    pluginsVacio: 'No plugins yet.',
    deCarpeta: 'Open folder',
    deGithub: 'From GitHub',
    repoAyuda:
      'A copy is downloaded so you can look at it. Nothing is installed or run until you decide.',
    elegirUno: 'This repository has several plugins. Choose one.',
    verContenido: 'View contents',
    trae: (h: number, g: number): string => `Skills: ${h} · Hooks: ${g}`,
    noSirve: 'Not supported',
    mcp: (x: string): string =>
      `It declares MCP servers (${x}). They are used from Claude Code or another agent, not from here.`,
    instalado: 'Plugin installed.',
    instaladoHooks: 'Plugin installed. Its hooks are waiting for your permission.',
    alterado: 'Files altered: stopped',
    quitarPlugin: 'Remove this plugin?',
    quitarHook: 'Remove this hook?',
    hooks: 'Hooks',
    hooksAyuda:
      'Programs that run on their own at a point in the Chat or Edit with AI. Each one needs your permission and can do anything you can on this computer: approve only what you understand.',
    hooksVacio: 'No hooks yet.',
    encender: 'Allow hooks',
    nuevo: 'Add hook',
    archivo: 'Choose a .js, .php or .py file',
    cambioNota:
      'If the hook changes the file, that change can no longer be undone from Edit with AI.',
    revisar: 'Review and approve',
    retirar: 'Remove permission',
    aprobar: 'Approve',
    aprobarTitulo: 'This is what will run',
    aprobarNota:
      'Read it before approving. If the file changes later, it stops running and you are asked again.',
    ultimaBien: 'Last run finished fine',
    ultimaMal: (s: string): string => `Last run failed: ${s}`,
    cuando: {
      pregunta: 'Before sending a question in the Chat',
      respuesta: 'When a Chat answer finishes',
      cambio: 'When you accept a change from Edit with AI',
    },
    permiso: {
      pendiente: 'No permission',
      aprobado: 'Approved',
      cambio: 'Changed: review it',
      falta: 'Not found',
    },
  },
  revisionArreglo: {
    conIa: 'Fix with AI',
    guia: 'WolfCore Dev fixes what it knows in one click (services, dependencies, database). What is in the code is proposed by the AI: it shows you every change and you decide.',
  },
  pruebasProyecto: {
    que: 'Finds the tests in the project (the files and commands that check your code works) and runs them for you.',
    archivosTxt: (n: number): string => (n === 1 ? '1 test file' : `${n} test files`),
    vacioTitulo: 'This project has no tests yet',
    vacio:
      'A test is a small file that checks that something works. With tests you know at once if a change broke something.',
    faltaComposer: 'The PHP dependencies (Composer) are missing: install them to run the tests.',
    faltaNode: 'The Node dependencies are missing: install them to run the tests.',
    instalar: 'Install dependencies',
    memoria:
      'Your data is safe: the tests use a temporary in-memory database, never the project’s own.',
    bloqueada:
      'They cannot run: they would use the real database and could empty it. Clear the configuration cache (php artisan config:clear) or set another database in phpunit.xml.',
    crear: 'Create a sample test',
    creada: (x: string): string => `Test created: ${x}. You can run it now.`,
    crearIa: 'Create tests with AI',
    encargoCrear:
      'Create automated tests for the most important parts of this project with the tool it already uses. Do not change existing code, use test data and do not touch the real database.',
    fallaron: 'Failed tests',
    corregirIa: 'Fix with AI',
    encargoCorregir:
      'Fix the project so that these tests pass, without deleting or weakening the tests:',
    verMas: (n: number): string => `and ${n} more`,
  },
  buscadorServicios: {
    buscar: 'Search for a service or language',
    nada: (x: string): string => `Nothing matches “${x}”.`,
  },
  gitTarjeta: {
    guardarSubir: 'Save and push',
    guardarSubirAyuda: 'See what changed, save it with a commit and send it to the repository',
    alDia: 'Up to date with the repository',
    comprobado: (x: string): string => `Checked: ${x}`,
    traerAyuda: 'See what arrived in the repository and bring it to this folder',
    unir: {
      abrir: 'Combine both…',
      titulo: 'Combine your changes with the repository',
      mirando: 'Checking whether they can be combined…',
      limpia: (a: number, b: number): string =>
        `They combine on their own: ${a} from here and ${b} from the repository. Nothing is lost from either side.`,
      sinGuardar:
        'You have unsaved changes on this computer. Save them with a commit first, then combine again.',
      choques: (n: number): string =>
        `Both sides changed the same lines in ${n} file(s). Choose which one to keep in each.`,
      todoMio: 'All mine',
      todoSuyo: 'All from the repository',
      mio: 'Mine',
      suyo: 'Repository',
      nota: 'You only decide where they clash: every other change from both sides is kept. If anything fails, everything goes back to how it was.',
      faltan: (n: number): string => `Still to choose: ${n}`,
      boton: 'Combine',
      hecho: 'Changes combined. You can now push them to the repository.',
    },
    ramas: {
      cambiar: 'Switch',
      nueva: 'Create branch',
      ejemplo: 'Name of the new branch, for example payment-fix',
    },
    falsas: {
      boton: 'They are not real keys…',
      titulo: 'Are you sure they are not keys?',
      texto: (r: string): string =>
        `Check these files before going on: ${r}. If any holds a real key, anyone who sees the repository can use it.`,
      si: 'I checked, include',
    },
  },
  desechable: {
    nombre: 'Disposable machine',
    intro:
      'A full Linux inside a window: try an installer, a script or a suspicious file and, when you close it, everything that happened inside is erased.',
    pasos: {
      equipo: {
        titulo: 'Check the computer',
        explicacion:
          'The machine uses the processor’s virtualization and needs at least 6 GB of memory.',
        hecho: 'This computer is ready.',
      },
      programa: {
        titulo: 'Install QEMU',
        explicacion: 'It is the free program that runs the machine. You install it only once.',
        hecho: 'QEMU is installed.',
      },
      imagen: {
        titulo: 'Choose the system',
        explicacion:
          'It is downloaded once from the official site and checked to make sure nobody has altered it.',
      },
      abrir: {
        titulo: 'Open',
        explicacion:
          'Choose whether to see one of your folders inside and whether it will have network access.',
      },
    },
    sinKvm:
      'This system does not offer KVM, Linux’s virtualization. Update the system kernel or turn it on in the BIOS/UEFI and check again.',
    sinPermiso:
      'Your user does not have permission to use virtualization yet. Paste this command into the terminal, sign out and sign back in:',
    sinOrden: 'Install QEMU from your distribution’s software manager and check again.',
    noArm: 'It does not publish an image for this computer’s processor.',
    verificar: 'Checking that the image is the official one…',
    seguir: 'Resume download',
    descargada: 'Downloaded',
    borrar: 'Delete this image? You get the space back and can download it again.',
    vacia: 'Without any of your folders',
    carpetaAyuda:
      'Inside, it appears as a read-only USB drive: a copy without node_modules, vendor or .git, up to 450 MB.',
    redAyuda:
      'With the network on, whatever this computer serves is available inside at http://10.0.2.2.',
    abierta: 'The machine is open in another window. Close it to erase it.',
    mostrar: 'Show the file',
    otros: 'Other virtual machine programs',
    proyecto: 'Open in a disposable machine',
    incorporada: 'Built into PHP',
    memoria: (gb: number): string => `This computer has ${gb} GB of memory and 6 GB are needed.`,
    descargar: (tam: string): string => `Download (${tam})`,
    sistemas: {
      fedora: 'GNOME desktop, with the latest software.',
      ubuntu: 'The best known, in its long-term support version.',
      debian: 'Stable and simple, with the GNOME desktop.',
      arch: 'Console only: for people who already know Linux.',
    },
    utm: {
      titulo: 'Use it with UTM',
      pasos: [
        'Download the image here and click “Show the file”.',
        'In UTM, choose “Create a New Virtual Machine”, “Virtualize” and “Linux”.',
        'Under “Boot ISO Image”, choose the downloaded file, with 4 GB of memory.',
        'So that it saves nothing, open it with “Run without saving changes”.',
      ],
    },
  },
  unix: {
    terminalAbierta:
      'A terminal opened with the command. Type your password there and, when it finishes, press “{boton}”.',
    sinPaquete:
      'This system has no package to install it from here. Download it from its official page:',
    noDisponibles: 'No official version for {sistema}: {nombres}.',
    pgIncluido:
      'It comes with PostgreSQL. If your version does not include it, install a newer one in Services › Versions.',
    hosts: 'Open a terminal, paste this command and press Enter. It will ask for your password.',
    terminalSistema: 'The system default',
    terminalAyuda: 'The one “Terminal” opens in projects, with each project’s PHP and variables.',
    cortafuegos:
      'WolfCore Dev does not change the firewall. If yours blocks the connection, run this command in a terminal: it opens only this port.',
    cli: 'Control WolfCore Dev from the terminal: wolf status, wolf use php@8.4, wolf share, wolf logs. It only works while the app is open.',
    fuenteTerm:
      'Terminals do not change font by themselves. Here you set it in VS Code by changing a single key in its settings. In your terminal, choose it in its preferences.',
    descomprimir:
      'Opens ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 and tar.xz. On Linux, 7z and RAR need “bsdtar”: the package is libarchive-tools on Debian and Ubuntu, bsdtar on Fedora and libarchive on Arch.',
    ruby: 'Ruby is installed in its own folder, without touching the PATH. Gems with native extensions need your system’s build tools.',
    podmanSin:
      'Podman runs containers inside a lightweight virtual machine. This computer does not have one yet, so Podman does not respond.',
    podmanCrear:
      'The official Podman machine image is downloaded (about 1 GB) and created only once.',
    gestor:
      'It is installed with your system’s package manager. You will see the exact command first.',
    hermes:
      'Hermes Agent has no desktop app and its installer is a script without a published checksum: WolfCore Dev does not run it. Follow its official guide.',
    posh: 'Oh My Posh shows a prompt with colors and Git data in Bash and Zsh. WolfCore Dev downloads it with its checksum verified and only writes a marked block in your startup file, with a preview and a backup.',
    poshPerfil: 'Startup file of your shell',
    poshFuente:
      'If you prefer to do it by hand, run this command in a terminal or download a font from nerdfonts.com. Then choose it in your terminal’s preferences.',
    poshLista: 'Nerd Font and Oh My Posh theme for Bash and Zsh.',
  },
  codigos: {
    'desechable.no_cumple':
      'A step is missing before the machine can open. Check again in Tools › Disposable machine.',
    'desechable.ocupada': 'That machine is open or downloading. Close it or wait for it to finish.',
    'desechable.sin_espacio':
      'There is no room for the image: {necesarios} GB are needed and {libres} GB are left.',
    'desechable.carpeta_grande':
      'The folder is larger than {maximo} MB, the most the machine accepts. Choose a smaller one.',
    'desechable.no_abrio': 'The machine could not be opened. {detalle}',
    'extensiones.no_valido':
      'That folder is not a usable plugin: it has no skills, hooks or MCP servers.',
    'extensiones.con_enlaces':
      'The plugin contains a link ({ruta}) that could point outside its folder. It was not opened.',
    'extensiones.muy_grande': 'The plugin is too large (maximum {archivos} files and {megas} MB).',
    'extensiones.sin_confirmar': 'Confirm it before continuing.',
    'extensiones.cambio': 'The contents changed. Review them again before approving.',
    'extensiones.bloqueado': 'The hook “{nombre}” stopped the question. {detalle}',
    'git.unir_fallo': 'Could not combine. The project was left as it was. {detalle}',
    'git.sin_identidad':
      'Say who signs the commits first. Enter your name and email in View repository › Changes.',
    'git.rama_invalida': 'That branch name is not valid: use letters, numbers, hyphens or /.',
    'git.rama_existe': 'There is already a branch with that name.',
    'git.rama_fallo': 'Could not switch branch. {detalle}',
    'pruebas.base_real':
      'The tests would use the real database and could empty it: they were not run.',
    'copias.nube_sin_programa':
      'rclone, the program that uploads to the cloud, is missing. Download it in Backups › Set up › Cloud with your account.',
    'copias.nube_sin_cuenta': 'Connect your cloud account first in Backups › Set up.',
    'copias.nube_sesion':
      'The cloud rejected the session (it expired, access was removed or the password is wrong). Connect the account again.',
    'copias.nube_sin_espacio':
      'Your cloud has no room for the backup. Free up space or keep fewer backups.',
    'copias.nube_red': 'Could not reach the cloud. Check the internet connection and try again.',
    'copias.nube_fallo': 'The cloud replied with an error. Try again in a few minutes.',
    'copias.nube_sin_respuesta':
      'Sign-in was not finished in the browser within 5 minutes. Press Connect again and accept the permission on the page that opens.',
    'ia.bloqueada':
      'The provider blocked the answer with its content filters. Word the request differently or use another model.',
    'escritorio.sin_cliente':
      'There is no Remote Desktop program on this computer. On Linux install FreeRDP or Remmina; on Mac install “Windows App” from the App Store. Then press Connect again.',
    'escritorio.no_abrio':
      'Remote Desktop closed right away: check the user name and password, and that this user may sign in through Remote Desktop.',
    'sftp.nombre_invalido':
      'That name is not valid on the server: do not use slashes or leave it empty.',
    'sftp.cancelado': 'The transfer was canceled.',
    'sftp.no_existe': 'That is no longer on the server: read the folder again.',
    'sftp.sin_permiso':
      'Your user does not have permission for that on the server. Try your home folder or sign in as another user.',
    'sftp.disco_lleno': 'There is no space left on the disk: free some space and try again.',
    'sftp.fallo': 'The server could not complete the operation. Read the folder again and retry.',
    'sftp.solo_archivos':
      'Only single files can be uploaded and downloaded. Compress the folder to transfer all of it.',
    'sftp.ya_existe':
      'There is already something called “{nombre}” on the server: choose another name.',
    'sftp.no_reemplazable':
      '“{nombre}” is a folder on the server and cannot be replaced by a file.',
    'sftp.carpeta_no_vacia': 'The folder is not empty: delete what is inside first.',
    'sftp.no_disponible':
      'This server does not let you see its files over SSH (SFTP is off). The terminal keeps working.',
    'sftp.ocupado': 'A transfer is already in progress: wait for it to finish or cancel it.',
    'proyectos.destino_no_elegido':
      'Clone inside your projects folder or one you pick with “Choose folder”.',
    'copias.nube_cancelada': 'Sign-in was cancelled.',
    'copias.nube_carpeta':
      'The cloud folder name is not valid: use letters, numbers, spaces, dots, hyphens or parentheses.',
    'cast.no_existe': 'That recording is no longer in the folder.',
    'cast.no_guardada':
      'The recording could not be saved. Check the free space and the permissions of the data folder, and click “Try again”.',
    'telegram.cambio_no_guardado':
      'The change could not be saved to disk: everything stays as it was. Check the space and permissions of the data folder, and try again.',
    'telegram.espera_sin_aviso':
      'The 24-hour wait needs someone to warn: link a Telegram or WhatsApp chat first, or use the recovery code or the email code.',
  },
};
