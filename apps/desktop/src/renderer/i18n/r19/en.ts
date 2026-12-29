/** Textos de la ronda de avisos, reloj, chat y GitHub (17 de diciembre). */
import type { TextosR19 } from './es';

export const r19En: TextosR19 = {
  avisos: {
    filtrar: 'Filter notifications',
    todos: 'All',
    error: 'Errors',
    aviso: 'Warnings',
    info: 'Information',
    sinLeer: 'Unread',
    nada: 'There are no notifications of this type.',
  },
  tonos: {
    elegir: 'Choose the tone',
    fuerte: 'loud',
    probar: 'Test',
    detener: 'Stop',
  },
  hora: {
    formato: 'Time format',
    formatoAyuda: 'How times read across the program: 5:00 PM or 17:00.',
    automatico: 'Automatic',
    doce: '12 h',
    veinticuatro: '24 h',
    horas: 'Hours',
    minutos: 'Minutes',
  },
  cercanos: {
    titulo: 'Coming up',
    ver: 'View in Agenda',
    tarde: 'Remind me later',
    hora: 'Hide until it’s time',
    insistir: 'Keep reminding me beforehand',
    insistirAyuda:
      'For the two days before, it appears when you open the program and every four hours, daytime only, until you respond or the time comes.',
    evento: 'Remind me about this event',
    eventoAyuda: 'On the two days before and, if it has a time, also 1 hour and 10 minutes before.',
  },
  bot: {
    reservado:
      "That information isn't allowed: I keep it private to respect the integrity of the project. I'll gladly explain how to use any part of WolfCore Dev.",
    esto: 'Here is what you have saved:',
    nada: 'You have nothing saved for now.',
    mas: (n: number): string => `and ${n} more`,
    abrir: 'Open',
    apagada: 'off',
    yaTieneAntes:
      'Before creating it I checked what you already have, and there is something very similar:',
    yaTiene: 'You already have it',
    deTodosModos: 'Create anyway',
    yaEnMarcha: 'It is already running.',
    yaDetenido: 'It is already stopped.',
    alModelo: 'Not what I meant: send it to the model',
  },
  chat: {
    guardarTodos: (n: number): string => `Save all ${n} files`,
    guardarTodosAyuda:
      'Choose a folder: they are all saved with their names and nothing is replaced.',
    guardados: (n: number): string => `${n} files saved`,
    guardarRespuesta: 'Save as…',
    guardado: 'Saved',
    formatos: {
      docx: 'Word document',
      pdf: 'PDF',
      xlsx: 'Excel (the tables)',
      html: 'Web page (HTML)',
      md: 'Markdown',
    },
  },
  githubFicha: {
    nombre: 'GitHub',
    descripcion:
      'Stars, reported issues, comments, changes, branches and downloads of your repositories, without opening the site.',
  },
  github: {
    conectar:
      'Connect your account to see how your repositories are doing. It only reads: nothing is published without your confirmation.',
    buscar: 'Search repositories',
    seguir: 'Follow',
    seguirAyuda:
      'Search any repository: type owner/name, paste its address or a few words, and choose which one to follow.',
    dejar: 'Unfollow',
    siguiendo: 'Following',
    perdido: (repo: string): string =>
      `GitHub can no longer find ${repo}: it may have been renamed, made private or deleted.`,
    vacio: 'There are no repositories yet. Publish a project from Projects or follow one.',
    volver: 'All repositories',
    privado: 'Private',
    publico: 'Public',
    sugerencias: {
      tema: (x: string): string =>
        `"${x}" is a GitHub topic page, not a repository. These are its most popular repositories; pick one to follow:`,
      cuenta: (x: string): string =>
        `"${x}" is a GitHub account, not a repository. These are its repositories:`,
      busqueda: (x: string): string => `"${x}" isn't a repository. These match the search:`,
      noEncontrado: (x: string): string =>
        `GitHub can't find "${x}": it doesn't exist, was renamed, or is private and your account can't see it. Maybe you meant one of these:`,
      invalido: "That isn't a GitHub repository.",
      ninguno: 'No repositories came up.',
      ejemplos:
        'Valid forms: vuejs/pinia · https://github.com/vuejs/pinia · git@github.com:vuejs/pinia.git',
      cerrar: 'Close',
      titulo: 'Not a repository',
    },
    visibilidad: {
      titulo: 'Show',
      todos: 'All',
      publicos: 'Public',
      privados: 'Private',
      seguidos: 'Following',
    },
    abrir: 'Open on GitHub',
    consultado: (cuando: string): string => `Checked: ${cuando}`,
    cifras: {
      estrellas: 'Stars',
      descargas: 'Downloads',
      problemas: 'Open issues',
      propuestas: 'Open pull requests',
      copias: 'Forks',
      observadores: 'Watchers',
      visitas: 'Visits (14 days)',
    },
    visitantes: (n: number): string => (n === 1 ? '1 person' : `${n} different people`),
    cifraAyuda: {
      estrellas: 'See who starred it',
      descargas: 'See the releases and their downloads',
      problemas: 'See the open issues',
      propuestas: 'See the open pull requests',
      copias: 'See the forks on GitHub',
      observadores: 'See who watches it on GitHub',
      visitas: 'See the traffic on GitHub',
    },
    tipoFiltro: {
      titulo: 'Type',
      todos: 'All',
      problemas: 'Issues',
      propuestas: 'Pull requests',
    },
    buscarRepo: 'Search',
    encontrado: {
      titulo: 'Repository found',
      texto: 'This is the repository. Press “Follow” to add it to your list:',
      resultados: 'Results',
    },
    pestanas: {
      conversaciones: 'Issues and pull requests',
      cambios: 'Changes',
      ramas: 'Branches',
      versiones: 'Releases',
      estrellas: 'Latest stars',
    },
    filtro: {
      titulo: 'What to show',
      abiertos: 'Open',
      cerrados: 'Closed',
      todos: 'All',
    },
    tipo: {
      problema: 'Issue',
      propuesta: 'Pull request',
    },
    estado: {
      abierto: 'Open',
      cerrado: 'Closed',
      fusionado: 'Merged',
    },
    sinConversaciones: 'Nothing here: nobody has reported anything like this.',
    sinVersiones: 'This repository has not published any releases.',
    sinEstrellas: 'Nobody has starred it yet, or GitHub does not show who.',
    principal: 'Main',
    previa: 'Pre-release',
    descargas: (n: string): string => (n === '1' ? '1 download' : `${n} downloads`),
    comentarios: (n: number): string => (n === 1 ? '1 comment' : `${n} comments`),
    anteriores: (n: number): string => `There are ${n} earlier comments: see them on GitHub.`,
    sinTexto: 'No description.',
    responder: 'Your reply',
    publicar: 'Post reply',
    confirmar: (repo: string, usuario: string): string =>
      `It will be posted on ${repo} with your account (${usuario}), and anyone who can see the repository will see it.`,
    publicada: 'Reply posted',
    bloqueada: 'This conversation is locked.',
    verTodo: 'See stars, branches and releases',
    deOtros: 'What other people write on GitHub is shown as is; nothing opens by itself.',
    archivos: 'Files',
  },
  ia: {
    pensar: 'Think harder',
    pensarSi:
      'Think harder is on: the model reasons before answering and takes longer. Click for direct answers.',
    pensarNo:
      'The model answers directly (fastest). Click to make it think harder on difficult questions.',
    masModelos: 'More models',
    claveGratis: 'Use a free key…',
    respaldo: (p: string): string => `This computer’s model answered because ${p} could not.`,
    suscripcion: (donde: string): string =>
      `Already paying for Claude, ChatGPT or Gemini? Those subscriptions work with their official programs, in ${donde}. The chat and the assistant use API keys (some are free) or a model on this computer.`,
    supertonic: (i: string): string =>
      `4 voices that speak ${i}. Less than half the size of Kokoro, and faster.`,
    geminiGratis:
      'Very natural voices, free with a Google AI Studio key, with a daily limit. On the free tier, Google may use the texts to improve its products.',
    lecturaIntro:
      "By default, answers are read aloud on this computer. If you prefer a voice from Google Gemini (free with your key), OpenAI or another compatible provider, choose it here. The Telegram bot keeps answering with this computer's voices.",
    lecturaSinProveedor:
      'There is no provider with voices. Add Google Gemini (free with an AI Studio key), OpenAI or a compatible one that offers /audio/speech.',
    lecturaAgregar:
      'Google Gemini has free voices and OpenAI offers its own (gpt-4o-mini-tts): in “Add provider” choose either one.',
  },
  raiz: {
    etiqueta: 'Folder opened in the browser',
    misma: 'The project folder',
    ayuda: 'It is recognized automatically. Change it only if the page is blank or gives a 404.',
    subio: (carpeta: string): string =>
      `You chose the project's public folder. The whole project folder is used: ${carpeta}`,
    bajo: (carpeta: string): string => `The project is inside the chosen folder. Using: ${carpeta}`,
  },
  permiso: {
    titulo: 'Permission for domains',
    dado: 'Windows no longer asks',
    falta: 'Windows asks every time',
    dar: "Don't ask again",
    quitar: 'Ask again',
    ayuda:
      'Windows asks for permission when a domain is added. Accept it once and later sites are created without pop-ups. It only covers local domains such as .test.',
    hecho: 'Done: the next sites are created without Windows pop-ups.',
    retirado: 'Windows will ask for permission again when a domain is added.',
    fallo: "Permission was not given. That's fine: Windows will ask when needed.",
  },
  abre: {
    reparar: 'Repair all',
    repararAyuda:
      'Installs the missing version, turns on what the project needs and starts its processes again.',
    errorComprobar: "Couldn't check the project",
    reparando: 'Repairing…',
    nadaQueReparar: 'There was nothing to repair: the project already has what it needs.',
    informe: {
      titulo: 'Repair report',
      intro: 'This is what “Repair all” found and what it did, step by step.',
      hecho: {
        instalar: (x: string) => `${x} was missing: it was installed.`,
        configuracion: 'The Nginx configuration of your sites was rebuilt.',
        encender: (x: string) => `${x} was off: it was started.`,
        proceso: (x: string) => `${x} was stopped: it was started again.`,
      },
      fallo: {
        instalar: (x: string) => `${x} is missing and could not be installed.`,
        configuracion: 'The Nginx configuration could not be rebuilt.',
        encender: (x: string) => `${x} is off and could not be started.`,
        proceso: (x: string) => `${x} is stopped and could not be started.`,
      },
      abre: (x: string) => `Result: the project now opens at ${x}`,
      noAbre: 'Result: something still keeps it from opening:',
      puertoAjeno:
        'Repair does not close programs outside WolfCore: close it yourself or change the port in Settings.',
      entendido: 'Got it',
      copiar: 'Copy report',
      copiado: 'Report copied',
    },
    hecho: 'This is what was done:',
    pasos: {
      instalar: 'Installed',
      configuracion: 'Configuration regenerated',
      encender: 'Started',
      proceso: 'Started',
    },
    porReparar: {
      instalar: 'Install',
      encender: 'Start',
      iniciar: 'Start',
    },
    faltaVersion: (nombre: string, pide: string): string =>
      `The project needs ${nombre} ${pide}, which is not installed.`,
    faltaPista: 'Press “Repair all”, on the right, to install it.',
    faltaUsa: (nombre: string, pide: string, usa: string): string =>
      `The project needs ${nombre} ${pide}, which is not installed; ${usa} is used meanwhile.`,
    instalar: 'Install',
    instalando: 'Installing…',
    sinVersion: (nombre: string, pide: string): string =>
      `There is no ${nombre} ${pide} version with an official checksum. Pick another one in Services › Versions.`,
    noInstalado: 'Not installed',
    sinProyecto: (dominio: string): string => `There is no project with the domain ${dominio}.`,
    menu: 'Check if it opens',
    titulo: (sitio: string): string => `Does ${sitio} open?`,
    codigo: (codigo: number): string => `The browser shows error ${codigo}.`,
    causas: {
      carpeta:
        'The chosen folder has no home page. Choose the project folder or its public folder.',
      sitio_desconocido:
        'The web server does not know this site yet. Open it with Edit and press Save to register it again.',
      host_rechazado:
        'The project does not accept this domain. Add .test to the allowed hosts in its settings (in Django, ALLOWED_HOSTS in settings.py).',
      proceso: "The project's server is off or still starting. Turn it on and check again.",
      php: 'PHP is not responding. Restart it in Services.',
      dependencias: "The project's dependencies are missing. Run the setup again to install them.",
      clave_app: 'The application key (APP_KEY) is missing. Run the setup again to generate it.',
      base_apagada:
        'The database is off or uses another port. Turn it on in Services and check DB_PORT in the .env.',
      base_falta:
        'The database in the .env does not exist. Run the setup again: it creates it or restores your backup.',
      base_clave:
        'The database rejects the user or password. Check DB_USERNAME and DB_PASSWORD in the .env.',
      base_tablas:
        'The database is missing tables. Run the setup again: it creates the tables or restores your backup.',
      base_controlador:
        'PHP is missing the extension for this database. Turn it on in Services, in the PHP settings.',
      compilar: 'The compiled styles and scripts are missing. Run the setup again to build them.',
      sin_portada:
        'The project works, but has no page at the main address. Try another of its addresses, such as /admin or /api.',
      tarda:
        'The project takes too long to respond. The first time this can be normal: wait a minute and check again.',
      error_proyecto:
        "The server works, but the project's code fails. The exact reason is in the logs.",
    },
    acciones: {
      editar: 'Edit the site',
      preparar: 'Run the setup again',
      env: 'Open the .env',
      registros: 'View logs',
      servicios: 'Go to Services',
    },
  },
  doctor: {
    buscarCausa: 'Find the cause with Doctor',
  },
  red: {
    sinConexion:
      'Could not connect to the server. Check your Internet connection and try again. If your connection is fine, wait a moment: the service may be down, or an antivirus, VPN or proxy may be blocking it.',
  },
  revision: {
    titulo: (dominio: string): string => `Check ${dominio}`,
    menu: 'Check project',
    etiqueta: 'Check',
    sinHacer: 'Not checked yet',
    intro:
      'WolfCore walks through your project like a visitor and tells you what fails and how to fix it. With your permission it fixes known problems. While checking it never submits forms or deletes anything.',
    limite:
      'It does not check payments, calculations or forms: test those yourself before publishing.',
    paginas: 'Pages to check',
    hasta: (n: number): string => `Up to ${n}`,
    externos: 'Also check links to other sites',
    externosAyuda: 'It asks those sites whether the page exists. Needs Internet.',
    capturas: 'Save evidence screenshots',
    capturasAyuda: 'An image of the home page and of pages with problems. Stored on your computer.',
    evidenciaTitulo: 'Evidence',
    borrarCapturas: 'Delete screenshots',
    capturasBorradas: 'Screenshots deleted.',
    sesion: 'Sign in before checking',
    sesionAyuda:
      'A window opens with your project so you can sign in and private pages are checked too. The session is forgotten when it ends.',
    empezar: 'Check now',
    otraVez: 'Check again',
    detener: 'Stop',
    continuar: 'I have signed in, continue',
    ventanaSesion: 'Sign in and close this window to start the check',
    esperandoSesion: 'Sign in in the window that opened. The check starts when you close it.',
    mirando: (ruta: string): string => `Looking at ${ruta}`,
    comprobando: 'Checking links and files…',
    bien: 'All good: I found nothing to fix.',
    nivel: {
      grave: 'To fix',
      aviso: 'Worth a look',
      sugerencia: 'To improve',
    },
    vistas: (n: number): string => `Pages checked: ${n}`,
    ultima: (fecha: string): string => `Last check: ${fecha}`,
    resueltos: (n: number): string => `Fixed since last time: ${n}`,
    pendientes: (n: number): string =>
      `Pages not visited because of the limit: ${n}. Choose more pages to include them.`,
    omitidos: (n: number): string =>
      `Links I did not open because they could delete, send or sign out: ${n}`,
    pidenSesion: (n: number): string =>
      `Pages that ask to sign in: ${n}. Tick “Sign in before checking” to include them.`,
    cancelada: 'Check stopped: this is only part of it.',
    verPaginas: 'See the pages checked',
    mas: (n: number): string => `and ${n} more`,
    copiar: 'Copy the report',
    copiado: 'Report copied',
    abrir: 'Open the page',
    sinProblemas: 'No problems',
    tipo: {
      no_abre: 'The page does not open',
      error_servidor: 'The page fails internally',
      error_visible: 'An error shows on the page',
      archivo_expuesto: 'A private file is visible on the web',
      enlace_roto: 'Link that goes nowhere',
      pagina_vacia: 'The page is blank',
      recurso_falta: 'A file the page needs is missing',
      imagen_rota: 'Image that does not show',
      error_js: 'JavaScript error',
      lenta: 'Takes too long to load',
      movil_desborda: 'Overflows on a phone',
      movil_sin_ajuste: 'Not adapted to phones',
      contenido_mixto: 'Insecure content on a secure page',
      certificado: 'The browser does not trust the padlock',
      externo_roto: 'Link to another site that no longer exists',
      pesada: 'Very heavy files',
      sin_titulo: 'Page without a title',
      imagen_sin_texto: 'Image without a description',
      sin_nombre: 'Field or button without a name',
      sin_idioma: 'Does not say its language',
    },
    ayuda: {
      no_abre:
        'The project did not respond as it should. Check that its services are running in Services, or let Doctor find the cause.',
      error_servidor:
        'The project’s code stopped with an error and visitors cannot see the page. Look at its logs: the first line says what is missing. It is often the database or a value in .env.',
      error_visible:
        'The page opens but shows a code error message. It names the file and line with the problem: fix it there.',
      archivo_expuesto:
        'Anyone opening that address would see internal data, even keys. Make the project serve only its public folder (public in Laravel) and do not publish it until this is fixed.',
      enlace_roto:
        'Whoever clicks it will see “not found”. Fix the address on that page or create the missing one.',
      pagina_vacia:
        'It responded but shows nothing. Usually a JavaScript error or a missing build: run npm run build, or start its development process.',
      recurso_falta:
        'Without it the page may look unstyled or not work. Check the file name; if you use Vite, run npm run build.',
      imagen_rota:
        'Check that the file exists and its name matches, including capitals. In Laravel, if a user uploaded it, run php artisan storage:link.',
      error_js:
        'It is not obvious, but a button, menu or list on the page may not respond. The message says what failed.',
      lenta:
        'It took over 3 seconds even on a second try. Usually a very long list without paging, many database queries or heavy images.',
      movil_desborda:
        'You have to scroll sideways to read it. The detail names the piece: give it a maximum width of 100% or, if it is a table, put it in a scrolling box.',
      movil_sin_ajuste:
        'On a phone it will look tiny. Add inside <head>: <meta name="viewport" content="width=device-width, initial-scale=1">',
      contenido_mixto:
        'The browser may block it. Change http:// to https:// in that address; in Laravel, also check APP_URL.',
      certificado:
        'Opening the project will show “not secure”. Go to HTTPS and install WolfCore’s local certificate.',
      externo_roto:
        'The destination said it does not exist. Update the address or remove the link.',
      pesada:
        'On a slow connection it will take long. If they are images, shrink them or convert them to WebP in Tools › Images.',
      sin_titulo:
        'It is the name shown on the tab and in Google. Put it in <title>, inside <head>.',
      imagen_sin_texto:
        'Blind people and Google cannot tell what it shows. Add alt="what is shown", or alt="" if it is only decoration.',
      sin_nombre:
        'It is unclear what it asks for or does. Give the field a <label>, or aria-label="what it does" if the button only has an icon.',
      sin_idioma:
        'Browsers may offer a wrong translation. State the language at the start: <html lang="en">.',
    },
    reales:
      'This project uses real data. The check only opens pages, but back up the database first in case one changes data when opened.',
    arreglo: {
      encender_base: 'Start the database',
      dependencias: 'Install what is missing',
      clave_app: 'Create the project key',
      base: 'Create the database',
      tablas: 'Create the missing tables',
      compilar: 'Build the styles',
      imagenes: 'Link uploaded images',
    },
    arreglarTodo: (n: number): string => `Fix what is possible (${n})`,
    arreglar: 'Fix',
    confirmar: (nombre: string): string => `Fix ${nombre}?`,
    seHara: 'This is what will be done in your project. Your code is not changed.',
    conCopia: 'A copy of the database is saved first. If the copy fails, nothing is changed.',
    arreglando: 'Fixing… This may take a few minutes.',
    hecho: 'Fix applied. Checking again to confirm it.',
    sinArreglar: 'The fix could not be completed.',
    copiaEn: (ruta: string): string => `Database copy: ${ruta}`,
    preguntarTodo: 'Ask Zen-Pas about everything',
    pregunta: (nombre: string): string =>
      `I checked my project ${nombre} and got this. What should I fix first and how, step by step?`,
    doctorTitulo: 'Projects with something to fix',
    verYArreglar: 'See and fix',
    aplicado: 'Fix applied.',
  },
  temas: {
    propios: 'Your themes',
    crear: 'Create a theme',
    editar: (nombre: string): string => `Edit “${nombre}”`,
    tituloNuevo: 'New theme',
    tituloEditar: 'Edit theme',
    ayuda: 'Change the colours and see the result right away. Nothing is applied until you save.',
    nombre: 'Theme name',
    nombreInicial: 'My theme',
    nombreFalta: 'Enter a name for the theme.',
    partir: 'Start from the colours of',
    fondo: 'Background',
    degradado: 'Gradient background',
    fondo2: 'Second background colour',
    tarjeta: 'Cards and menu',
    acento: 'Main colour',
    texto: 'Text',
    vista: 'This is how it will look',
    modoClaro: 'Light theme',
    modoOscuro: 'Dark theme',
    legible: 'Everything is easy to read with these colours.',
    ajustado: (colores: string): string =>
      `So that everything is easy to read, these are slightly adjusted when shown: ${colores}.`,
    guardar: 'Save and use',
    borrar: 'Delete theme',
    borrarAviso: (nombre: string): string =>
      `Delete “${nombre}”? It cannot be recovered. If you are using it, the WolfCore theme comes back.`,
    lleno: (max: number): string =>
      `You already have ${max} themes of this kind. Delete one to save another.`,
    creado: 'Created by you',
    acentoAqui: 'This theme uses its own main colour: you can change it by editing the theme.',
  },
  avance: {
    corregir: (nombre: string): string =>
      `Fix these problems the review found in the code of “${nombre}”, without changing anything else:`,
    restante: (x: string): string => `About ${x} left`,
    paso: (a: number, b: number): string => `Step ${a} of ${b}`,
    memoria: {
      medir: 'Measuring memory',
      elegir: 'Choosing the programs',
      vaciar: (n: number): string => `Freeing memory from ${n} programs`,
      cache: 'Emptying the cache: accept the Windows prompt',
      comprobar: 'Checking the result',
    },
  },
  revisarFicha: {
    nombre: 'Check project',
    descripcion:
      'Tests your project like a visitor: finds broken pages, errors and security problems, and tells you how to fix them.',
  },
  revisarHerr: {
    elegir: 'Choose the project you want to test.',
    sinProyectos: 'You have no projects yet. Add one and come back to check it.',
    revisar: 'Check',
    irProyectos: 'Go to Projects',
  },
  gitRepo: {
    nota: 'See what changed, save it with a commit and push it from here. Nothing is pushed until you confirm.',
    botonAyuda: 'Changes, commits, branches and activity of this project',
    subir: 'Push',
    subirTitulo: 'Push your commits?',
    subirTexto: (rama: string): string =>
      `The commits on branch “${rama}” will be sent to the remote repository. What is already there is not deleted or replaced.`,
    subido: (n: number, destino: string): string => `Commits pushed to ${destino}: ${n}`,
    alDia: 'Everything was already pushed.',
    traerPrimero:
      "Nothing was pushed: the remote repository has commits you don't have. Pull the changes and push again.",
    sinRemoto: 'This project is not on GitHub yet. Publish it from its card.',
    sinCommits:
      'Nothing was pushed: this project has no commits yet. Make at least one and push again.',
    nadaQueSubir: 'There is nothing new to push.',
    bloqueadoSubir:
      'Nothing was pushed: these files contain keys or private data that would become visible.',
    bloqueadoPreparar: 'Left out for safety: they seem to contain keys or data backups.',
    consejoClaves:
      'Keep keys in the .env file and add it to .gitignore. If a key was ever pushed, change it.',
    incluir: (ruta: string): string => `Include ${ruta} in the commit`,
    ejemplo: 'Write what changed, e.g. Fix the contact form',
    seGuardan: (n: number): string => `Files to be saved: ${n}`,
    marque: 'Tick the files you want to save.',
    firmaTitulo: 'What name signs your changes?',
    firmaTexto:
      'Git asks for a name and email for each commit. They are saved only in this project. If you publish it, anyone who sees the repository can see the email.',
    firmaNombre: 'Name',
    firmaCorreo: 'Email',
    actividad: 'Activity',
    actividadAyuda:
      'What has happened in this project, newest first: commits, pushes, GitHub, errors and checks.',
    filtroTodo: 'All',
    filtroCambios: 'Changes',
    filtroErrores: 'Errors and checks',
    subida: (destino: string): string => `Changes pushed to ${destino}`,
    recibido: (destino: string): string => `Changes received from ${destino}`,
    veces: (n: number): string => `Seen ${n} times`,
    revisionBien: 'Project check: all in order',
    revisionMal: (n: number): string => `Project check: ${n} to fix`,
    sinActividad: 'Nothing to show here yet.',
    copiar: 'Copy report',
    deshacer: 'Undo',
    deshacerArchivo: (r: string): string => `Undo the changes to ${r}`,
    deshacerGrupo: 'Undo all',
    deshacerGrupoAyuda: 'Returns these files to how they were in the last commit',
    deshacerTitulo: 'Undo the changes?',
    deshacerTexto: (n: number, l: string): string =>
      `They go back to how they were in the last commit; any new file is removed. Files: ${n} (${l}). A copy is kept first, which you can get back with "Restore what was undone".`,
    deshecho: (n: number): string => `Changes undone: ${n}`,
    recuperar: (n: number): string => `Restore what was undone (${n})`,
    recuperarAyuda: 'Some undone changes are kept in a copy.',
    recuperado: 'What was undone has been restored.',
  },
  crearImagenesFicha: {
    nombre: 'Create images',
    descripcion:
      'Generate images from a description with AI, or edit one you upload; with Gemini, OpenAI or a local server.',
  },
  editarIaFicha: {
    nombre: 'Edit with AI',
    descripcion:
      'Ask for a change in your project and see it in red and green before you accept it, with the live page beside it.',
  },
  editarIa: {
    proyecto: 'Project',
    quien: 'Who makes the change',
    conModelo: 'AI model',
    conAsistente: 'Subscription',
    elegirAsistente: 'Choose an assistant',
    sinInstalar: 'not installed',
    sinAsistentes:
      'To use your subscription, first install one of these assistants and sign in to it.',
    irAgentes: 'Install assistants',
    notaAsistente:
      'It works on a copy of the project, without .env or keys. Your code goes to your subscription’s provider.',
    vacioTitulo: 'What do you want to change?',
    vacioTexto:
      'Ask in your own words. Nothing is written to the project until you accept it, and you can always undo it.',
    ejemplo1: 'Change the main button’s color and round its corners',
    ejemplo2: 'Add a contact form with name, email and message',
    ejemplo3: 'Find errors in the code and fix them',
    pedir: 'Type the change you want…',
    seguir: 'Ask for another adjustment…',
    archivos: 'Files to focus on (optional)',
    enviar: 'Propose changes',
    detener: 'Stop',
    trabajando: 'Working on your project…',
    fasePensando: 'Thinking…',
    faseEscribiendo: 'Writing the reply…',
    faseEditando: (archivo: string): string => `Editing ${archivo}…`,
    faseRevisando: 'Checking the work…',
    plan: 'Plan',
    sinPropuesta: 'It did not propose any file change.',
    sinPropuestaPista:
      'Very small models sometimes say they changed something without doing it: try a larger one or a subscription assistant.',
    editar: 'Edit',
    editarAyuda: 'Touch up the proposal by hand (a text, an emoji…) before accepting it.',
    guardarEdicion: 'Save changes',
    editado: 'Saved: review it and accept it to write it to the project.',
    descartado: 'Change rejected: the file stays as it was.',
    proponiendo: 'Proposing…',
    faseLeyendo: 'Reading the file…',
    nueva: 'New conversation',
    cambios: 'Changes',
    vista: 'Live view',
    historial: 'History',
    pasos: (n: number): string => `Steps: ${n}`,
    pasoLeer: 'Read',
    pasoBuscar: 'Searched for',
    pasoEditar: 'Proposes changing',
    pasoCrear: 'Proposes creating',
    pasoBorrar: 'Proposes deleting',
    pasoCorregir: 'Fixes its proposal for',
    pasoOmitir: 'Not shared',
    sinCambios:
      'Here you will see each proposed change: red for what goes out, green for what comes in.',
    aMedias: 'It stopped before finishing. You can ask it to continue.',
    nada: 'It could not propose the change. Ask with more detail or choose a more capable model.',
    aceptar: 'Accept',
    rechazar: 'Reject',
    deshacer: 'Undo',
    aceptarTodo: 'Accept all',
    rechazarTodo: 'Reject all',
    deshacerTodo: 'Undo all',
    aceptado: 'Accepted',
    rechazado: 'Rejected',
    nuevo: 'New',
    seBorra: 'Deleted',
    quedan: (n: number): string => `To decide: ${n}`,
    decidido: 'All decided',
    iguales: (n: number): string => `Unchanged lines: ${n}`,
    seQuita: 'Removed',
    sePone: 'Added',
    ajeno:
      'This file changed outside this screen. To avoid overwriting anything, ask for the change again.',
    fallos: (lista: string): string => `Not written because they changed elsewhere: ${lista}`,
    enProyecto: 'It is in your project now',
    historialVacio:
      'Your conversations about this project will stay here, so you can resume them or undo a change another day.',
    resumen: (n: number, a: number, p: number): string =>
      `Files: ${n} · Accepted: ${a} · To decide: ${p}`,
    abrir: 'Open',
    borrar: 'Delete',
    borrarTexto:
      'This conversation is deleted and you can no longer undo its changes from here. Project files are not touched.',
    movil: 'Phone',
    tableta: 'Tablet',
    escritorio: 'Full',
    ancho: 'Page width',
    atras: 'Back',
    recargar: 'Reload',
    navegador: 'Open in browser',
    vistaFallo: 'The page did not open. Check right here what is missing:',
    errores: (n: number): string => `Errors on the page: ${n}`,
    sinErrores: 'No errors on the page',
    corregir: 'Ask to fix it',
    corregirTexto: (url: string): string =>
      `The page ${url} shows these errors. Find the cause and fix it:`,
    sinProyectos: 'You have no projects yet. Add one and come back to edit it with AI.',
    secretos: 'Something that looked like a key was removed from your message before sending it.',
    origen: 'Edit with AI',
  },
  versiones: {
    titulo: 'Versions',
    cambiar: 'Change',
    ocultar: 'Hide',
    verResumen: 'PHP, Python, Node…',
    resumenVacio: 'No version chosen',
    explicacion:
      "Choose each language's version for this project. Applying updates the configuration, restarts its processes and starts what it needs.",
    ninguna: "This project doesn't use languages with versions to choose.",
    automatica: 'Automatic (what the project asks for)',
    elegir: (n: string): string => `${n} version`,
    sinInstaladas: (n: string): string => `No ${n} version is installed`,
    instalarOtra: 'Install another',
    aplicar: 'Apply',
    elijaOtra: 'Pick another version from the list to apply.',
    aplicado: 'Versions changed.',
    fallo: "Couldn't change the version",
    falta: (n: string, v: string): string => `${n} ${v} (not installed)`,
    puertosPhp: 'Internal to PHP (FastCGI), fixed per version',
  },
};
