import { r21En } from '../r21/en';
import type { TextosQa022 } from './es';

/** Ronda de QA 0.2.2 (en). Misma forma que `es.ts`. */
export const qa022En: TextosQa022 = {
  soltar: {
    enHerramienta: 'Drop to use it in “{nombre}”',
    noAdmite: '“{nombre}” does not accept dropped files. Use its button to choose the file.',
  },
  vozATexto: {
    cargando: 'Checking the installed program and models…',
    falloEstado: 'Could not check what is installed.',
  },
  listaComas: {
    escaparSinComillas:
      'Only applies when the result has quotes. Choose them in the quotes drop-down.',
  },
  palabrasClave: {
    editorPdf:
      'merge join combine split separate rotate turn sign signature annotate highlight pages',
    conversor: 'convert transform export merge split rotate word excel document spreadsheet',
    captura: 'record recording screen video capture screenshot snip',
    cripto: 'encrypt encode decode digest hash identifier token',
    infoArchivo: 'checksum verify size type properties hash',
    contrasenas: 'generate password passphrase secure strength random',
    miRed: 'network speed devices computers connection router',
    puertos: 'port busy in use process kill close end listening',
    imagenes: 'image photo resize scale compress reduce convert icon favicon vectorize enhance',
    comprimir: 'compress pack reduce optimize shrink attach',
    descomprimir: 'extract unzip unpack decompress open archive',
    vozATexto: 'transcribe transcription dictate audio recording subtitles captions',
    textoAVoz: 'read aloud narrate speak voice over audio',
    imagenATexto: 'recognize text scan extract read photo document',
    buscar: 'search find replace substitute text files',
    diff: 'compare differences changes versions',
    qr: 'code generate link scan mobile phone',
    entorno: 'environment variables path installed versions',
    limpiezaDisco: 'free up space delete temporary junk cache',
    usoDisco: 'space used large folders what takes',
    tiempo: 'date time timestamp convert time zone',
    agenda: 'calendar events reminder appointment meeting tasks',
    terminalRemota: 'server connect remote console',
    compartir: 'share send public link transfer files',
    editor: 'edit open file text code',
    grabadorTerminal: r21En.terminal.claves,
    grabadorVoz: r21En.voz.claves,
  },
  servicios: {
    integrado: 'built into WolfCore Dev',
    nadaEncendido: 'No service or tunnel is running.',
  },
  fortaleza: {
    porQue: 'Why',
    comoMejorar: 'How to improve it',
    tiempo: 'Estimated time to crack it if a database containing it leaks: {tiempo}.',
    menosDeUnSegundo: 'less than a second',
    siglos: 'centuries',
  },
  analizadorUrl: {
    dominioReal: 'Real domain',
    avisoImitacion: 'Careful: the real domain is {dominio}, but it seems to imitate {marca}.',
    motivos: {
      marcaEnSubdominio: 'The brand name comes first, as a subdomain of another domain.',
      cifrasPorLetras: 'It uses digits instead of letters (1 for l, 0 for o…).',
      marcaEnOtroDominio:
        'The domain mixes the brand with other words and is not the official one.',
    },
    avisoTld:
      'The domain ends in .{tld}, an ending often used in deceptive links. Check that it is who it claims to be.',
  },
  descomprimir: {
    archivos: {
      one: '{n} file',
      few: '{n} files',
      many: '{n} files',
      other: '{n} files',
    },
    carpetas: {
      one: '{n} folder',
      few: '{n} folders',
      many: '{n} folders',
      other: '{n} folders',
    },
    resumen: '{archivos} and {carpetas}',
    cancelado: 'Cancelled. What was already extracted stays in {ruta} ({archivos}, {bytes}).',
    listo: 'Extracted to {ruta}: {archivos} ({bytes}).',
  },
  inicio: {
    ningunServicio: 'No service installed · Install one',
  },
  areaJuego: {
    cargarEjemplo: 'Load an example',
    elijaUno: 'Choose one…',
    instaleRuntime: 'Install {lenguaje} in Services › Versions to be able to run.',
  },
  websocket: {
    noConecta:
      'Could not connect. Check the address, the port and that the server is running (code {codigo}).',
    perdida:
      'The connection was lost without a clean close. Check that the server is still running (code {codigo}).',
  },
  cripto: {
    ayudaHash:
      'A hash is a fingerprint of the text: always the same for the same text, and the text cannot be recovered from it. Use it to check that a file or value has not changed.',
    ayudaBcrypt:
      'bcrypt is the hash for storing passwords: it is slow on purpose and different every time. The cost sets how long it takes (10–12 is usual).',
    ayudaCodificar:
      'Base64 and URL encoding change how a text is written; they do not protect it: anyone can undo them.',
    ayudaGenerar: 'Unique identifiers (UUID) for databases and tests, and a quick random password.',
    ayudaJwt:
      'A JWT is a signed pass used by many APIs. Here its content is read; the signature is not checked.',
    masContrasenas: 'Need to measure strength or more options?',
    abrirContrasenas: 'Open Passwords',
  },
  ocr: {
    sinImagen: 'Choose, paste or drop an image first.',
    sinIdiomaElegido: 'Tick at least one language to read.',
    masIdiomas: 'More languages…',
  },
  idioma: {
    parcialDetalle: 'About {porcentaje} translated; anything missing is shown in English.',
  },
  versiones: {
    finProximo: 'Support ends {cuando}',
    noRecomendada:
      'This series stops receiving security patches soon: not recommended for new projects.',
  },
  agentes: {
    detalles: 'Details',
    programa: 'Program',
    configuracion: 'Configuration file',
  },
  diff: {
    marcadorOriginal: 'Paste the original text here…',
    marcadorModificado: 'Paste the modified version here…',
  },
  clienteHttp: {
    escribaUrl: 'Enter a URL to send the request.',
  },
};
