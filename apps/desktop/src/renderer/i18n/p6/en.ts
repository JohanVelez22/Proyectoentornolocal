import type { TextosP6 } from './es';

/** «Set up local AI», P6 (en). Same shape as `es.ts`. */
export const p6En: TextosP6 = {
  titulo: 'Set up local AI',
  intro:
    'Zen-Pas and the Chat can answer from your computer, without sending anything to the internet. This guide installs Ollama, downloads the models that suit your computer and leaves them ready. Nothing is downloaded until you ask for it.',
  abrir: 'Set up local AI',
  abrirDetalle: 'A six-step guide: install Ollama, choose models for your computer and test them.',
  ahoraNo: 'Not now',
  ahoraNoDetalle: 'You can come back to this guide at any time in AI › Local models.',
  terminar: 'Finish',
  cargando: 'Reading your computer…',
  errorLeer: 'Your computer could not be read. Press “Check again”.',
  completo: 'Local AI is ready. Zen-Pas and the Chat can now answer without leaving your computer.',
  instalar: {
    titulo: 'Install Ollama',
    explicacion:
      'Ollama is the free program that runs the models on your computer. It is stored in the WolfCore Dev folder and changes nothing else.',
    hecho: (version: string) => `Ollama ${version} installed`,
    hechoSinVersion: 'Ollama installed',
    hechoExterno: 'Using the Ollama you already have on your computer',
    accion: 'Install Ollama',
    huella: (version: string) =>
      `Ollama ${version} is downloaded from its official page and its SHA-256 checksum is verified before it is used.`,
    sinHuella:
      'There is currently no Ollama version with a published SHA-256 checksum, so it is not installed from this guide. You can review it in Services.',
    irServicios: 'Open Services',
    fallo: 'Ollama could not be installed. Check your internet connection and try again.',
  },
  iniciar: {
    titulo: 'Start Ollama',
    explicacion:
      'Ollama has to be running to download and use models. It only listens on this computer (127.0.0.1).',
    hecho: 'Ollama is running',
    hechoExterno: 'Your Ollama is already running',
    accion: 'Start Ollama',
    fallo: 'Ollama did not start. Open Services to see what happened and try again.',
  },
  elegir: {
    titulo: 'Choose the models',
    explicacion:
      'A level is recommended based on your computer’s memory. You can change the level or untick anything you do not want.',
    hecho: (n: number, tam: string) =>
      n === 1 ? `1 model to download · ${tam}` : `${n} models to download · ${tam}`,
    hechoNada: 'The models are already downloaded',
    niveles: {
      ligero: {
        nombre: 'Light',
        porQue: 'For computers with 8 GB of RAM: quick answers to simple questions.',
      },
      equilibrado: {
        nombre: 'Balanced',
        porQue: 'For 16 GB of RAM or an 8 GB graphics card: a good balance of quality and speed.',
      },
      potente: {
        nombre: 'Powerful',
        porQue:
          'For 32 GB of RAM or a 16 GB graphics card: the best answers, at the cost of more space.',
      },
    },
    nivelesGrupo: 'Level',
    ocupa: (tam: string) => `Takes up ${tam}.`,
    yaTodo: 'You already have it downloaded.',
    recomendado: 'Recommended',
    noCabe: (ram: number, vram: number, tiene: string) =>
      `Needs ${ram} GB of RAM or a ${vram} GB graphics card; your computer has ${tiene}.`,
    noCabeSinTarjeta: (ram: number, tiene: string) =>
      `Needs ${ram} GB of RAM; your computer has ${tiene}.`,
    ramDe: (ram: string) => `${ram} of RAM`,
    ramYTarjeta: (ram: string, vram: string) => `${ram} of RAM and a ${vram} graphics card`,
    memoriaDesconocida: 'memory that could not be read',
    motivo: {
      vram: (nivel: string, vram: string) =>
        `The ${nivel} level is recommended because your graphics card has ${vram} of memory.`,
      ram: (nivel: string, ram: string) =>
        `The ${nivel} level is recommended because your computer has ${ram} of RAM.`,
      insuficiente:
        'Your computer does not have enough memory for a local model to answer well: at least 8 GB of RAM is needed.',
      desconocido:
        'Your computer’s memory could not be read, so no level is recommended. You can choose the models by hand.',
    },
    nube: 'You can use Zen-Pas and the Chat with a cloud provider: all you need is a key.',
    irNube: 'Open AI › Cloud',
    modelos: 'Models in this level',
    usos: { chat: 'Chat', codigo: 'Coding', incrustaciones: 'Search in documents' },
    idiomas: { multilingue: 'Several languages', ingles: 'Best in English' },
    alternativa: 'Another option',
    yaDescargado: 'Already downloaded',
    noCabeModelo: (ram: number) => `Asks for ${ram} GB of RAM: it will be slow or will not load`,
    descarga: (tam: string, necesario: string) =>
      `Download: ${tam}. Free space required: ${necesario}.`,
    libre: (libre: string) => `Free on the models disk: ${libre}.`,
    libreDesconocido: 'The free space on the models disk could not be read.',
    sinDisco: 'There is not enough space. Untick a model or free up disk space.',
    sinChat: 'Tick at least one model for chatting.',
    sinNivel: 'Choose a level first.',
    confirmar: 'Use this selection',
    cambiar: 'Change the selection',
    aMano: 'Choose models by hand',
    externo:
      'The Ollama that is answering is not the one from WolfCore Dev, and its models are managed by that program. To download from here, install and start the WolfCore Dev Ollama in Services.',
  },
  descargar: {
    titulo: 'Download the models',
    explicacion:
      'They are downloaded one by one from the official Ollama library. You can keep using the application in the meantime.',
    hecho: (n: number) => (n === 1 ? '1 model ready' : `${n} models ready`),
    accion: (tam: string) => `Download ${tam}`,
    continuar: 'Continue the download',
    cancelar: 'Cancel the download',
    estados: {
      cola: 'Queued',
      descargando: 'Downloading',
      listo: 'Downloaded',
      cancelado: 'Cancelled',
      error: 'Could not be downloaded',
    },
    avance: (hecho: string, total: string) => `${hecho} of ${total}`,
    progresoDe: (modelo: string) => `Download of ${modelo}`,
    fallo:
      'A download did not finish. What was already downloaded is kept: try again to continue where it stopped.',
  },
  asignar: {
    titulo: 'Assign the models',
    explicacion:
      'Choose which model each part of the application uses. You can change it later in each one’s model selector.',
    zenpas: 'Zen-Pas (the assistant)',
    chat: 'Chat',
    incrustaciones: 'Search in documents',
    ninguno: 'None',
    notaIncrustaciones:
      'It stays chosen for searching your documents; it cannot be used for chatting.',
    accion: 'Use these models',
    sinModelo: 'Choose a model for Zen-Pas and another for the Chat.',
    hecho: (zenpas: string, chat: string) => `Zen-Pas: ${zenpas} · Chat: ${chat}`,
  },
  probar: {
    titulo: 'Test',
    explicacion:
      'A short question to check that the model answers on your computer. The first time takes longer because the model is loaded into memory.',
    pregunta: 'Answer in a single sentence: what is a web server?',
    laPregunta: 'Question',
    accion: 'Run the test',
    repetir: 'Repeat the test',
    pensando: 'The model is answering…',
    respuesta: 'Answer',
    hecho: (modelo: string, segundos: string) => `${modelo} answered in ${segundos} s`,
    fallo: 'The model did not answer. Check that Ollama is still running and try again.',
  },
  auto: {
    opcion: 'Set up local AI',
    detalle: (modelo: string, tam: string) =>
      `When you finish, Ollama is installed and ${modelo} is downloaded (${tam}). Zen-Pas and Chat will answer from your computer, without sending anything to the internet.`,
    detalleYa: (modelo: string) =>
      `You already have ${modelo}: when you finish it is assigned to Zen-Pas and Chat, with nothing to download.`,
    cambiar: 'You can untick it now, or change the model later in AI › Local models.',
    titulo: 'Local AI',
    fases: {
      instalar: 'Installing Ollama…',
      iniciar: 'Starting Ollama…',
      descargar: 'Downloading the model…',
      asignar: 'Assigning the model…',
    },
    lista: (modelo: string) => `Local AI is ready: Zen-Pas and Chat use ${modelo}.`,
    cancelar: 'Cancel',
    cancelada: 'Local AI setup was cancelled. What was already downloaded is kept.',
    reintentar: 'Try again',
    despues: 'You can also do it later in AI › Local models.',
    sigue:
      'You can close this window: setup continues and its progress is shown in AI › Local models.',
  },
};
