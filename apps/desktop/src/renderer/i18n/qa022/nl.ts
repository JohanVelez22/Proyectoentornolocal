import { r21Nl } from '../r21/nl';
import type { TextosQa022 } from './es';

/** Ronda de QA 0.2.2 (nl). Misma forma que `es.ts`. */
export const qa022Nl: TextosQa022 = {
  soltar: {
    enHerramienta: 'Loslaten om het in ‘{nombre}’ te gebruiken',
    noAdmite:
      '‘{nombre}’ accepteert geen neergezette bestanden. Kies het bestand met de knop van het hulpmiddel.',
  },
  vozATexto: {
    cargando: 'Geïnstalleerd programma en modellen controleren…',
    falloEstado: 'Kon niet controleren wat er geïnstalleerd is.',
  },
  listaComas: {
    escaparSinComillas:
      'Geldt alleen als het resultaat aanhalingstekens heeft. Kies ze in de lijst met aanhalingstekens.',
  },
  palabrasClave: {
    editorPdf:
      'samenvoegen combineren splitsen scheiden draaien roteren ondertekenen handtekening annoteren markeren paginas',
    conversor:
      'converteren omzetten exporteren samenvoegen splitsen draaien word excel document spreadsheet',
    captura: 'opnemen opname scherm video vastleggen schermafbeelding knippen',
    cripto: 'versleutelen coderen decoderen samenvatting hash identificatie token',
    infoArchivo: 'controlesom controleren grootte type eigenschappen hash',
    contrasenas: 'genereren wachtwoord veilig sterkte willekeurig',
    miRed: 'netwerk snelheid apparaten computers verbinding router',
    puertos: 'poort bezet proces beeindigen sluiten afsluiten luistert',
    imagenes:
      'afbeelding foto formaat schalen comprimeren verkleinen converteren pictogram favicon vectoriseren verbeteren',
    comprimir: 'comprimeren inpakken verkleinen optimaliseren',
    descomprimir: 'uitpakken uitpakken extraheren openen archief',
    vozATexto: 'transcriberen transcriptie dicteren audio opname ondertitels',
    textoAVoz: 'voorlezen vertellen spreken voice-over audio',
    imagenATexto: 'herkennen tekst scannen extraheren lezen foto document',
    buscar: 'zoeken vinden vervangen tekst bestanden',
    diff: 'vergelijken verschillen wijzigingen versies',
    qr: 'code genereren link scannen telefoon',
    entorno: 'omgevingsvariabelen pad geinstalleerde versies',
    limpiezaDisco: 'ruimte vrijmaken verwijderen tijdelijke rommel cache',
    usoDisco: 'ruimte gebruikt grote mappen',
    tiempo: 'datum tijd tijdstempel omrekenen tijdzone',
    agenda: 'agenda kalender afspraken herinnering vergadering taken',
    terminalRemota: 'server verbinden extern console',
    compartir: 'delen versturen openbare link overzetten bestanden',
    editor: 'bewerken openen bestand tekst code',
    grabadorTerminal: r21Nl.terminal.claves,
    grabadorVoz: r21Nl.voz.claves,
  },
  servicios: {
    integrado: 'ingebouwd in WolfCore Dev',
    nadaEncendido: 'Er draait geen dienst of tunnel.',
  },
  fortaleza: {
    porQue: 'Waarom',
    comoMejorar: 'Zo maakt u het sterker',
    tiempo: 'Geschatte tijd om het te kraken als een database ermee uitlekt: {tiempo}.',
    menosDeUnSegundo: 'minder dan een seconde',
    siglos: 'eeuwen',
  },
  analizadorUrl: {
    dominioReal: 'Echt domein',
    avisoImitacion: 'Let op: het echte domein is {dominio}, maar het lijkt {marca} na te bootsen.',
    motivos: {
      marcaEnSubdominio: 'De merknaam staat vooraan, als subdomein van een ander domein.',
      cifrasPorLetras: 'Het gebruikt cijfers in plaats van letters (1 voor l, 0 voor o…).',
      marcaEnOtroDominio:
        'Het domein combineert het merk met andere woorden en is niet het officiële.',
    },
    avisoTld:
      'Het domein eindigt op .{tld}, een extensie die vaak in misleidende links wordt gebruikt. Controleer of het echt is wie het zegt te zijn.',
  },
  descomprimir: {
    archivos: {
      one: '{n} bestand',
      few: '{n} bestanden',
      many: '{n} bestanden',
      other: '{n} bestanden',
    },
    carpetas: {
      one: '{n} map',
      few: '{n} mappen',
      many: '{n} mappen',
      other: '{n} mappen',
    },
    resumen: '{archivos} en {carpetas}',
    cancelado: 'Geannuleerd. Wat al was uitgepakt staat in {ruta} ({archivos}, {bytes}).',
    listo: 'Uitgepakt naar {ruta}: {archivos} ({bytes}).',
  },
  inicio: {
    ningunServicio: 'Geen dienst geïnstalleerd · Installeer er een',
  },
  areaJuego: {
    cargarEjemplo: 'Voorbeeld laden',
    elijaUno: 'Kies er een…',
    instaleRuntime: 'Installeer {lenguaje} via Diensten › Versies om te kunnen uitvoeren.',
  },
  websocket: {
    noConecta:
      'Kan geen verbinding maken. Controleer het adres, de poort en of de server draait (code {codigo}).',
    perdida:
      'De verbinding is verbroken zonder nette afsluiting. Controleer of de server nog draait (code {codigo}).',
  },
  cripto: {
    ayudaHash:
      'Een hash is een vingerafdruk van de tekst: altijd gelijk voor dezelfde tekst, en de tekst is er niet uit terug te halen. Hiermee controleert u of een bestand of waarde niet is gewijzigd.',
    ayudaBcrypt:
      'bcrypt is de hash om wachtwoorden op te slaan: bewust traag en elke keer anders. De kosten bepalen hoe lang het duurt (10–12 is gebruikelijk).',
    ayudaCodificar:
      'Base64 en URL-codering veranderen hoe een tekst wordt geschreven, ze beschermen hem niet: iedereen kan ze terugdraaien.',
    ayudaGenerar: 'Unieke id’s (UUID) voor databases en tests, en een snel willekeurig wachtwoord.',
    ayudaJwt:
      'Een JWT is een ondertekende pas die veel API’s gebruiken. Hier wordt de inhoud gelezen; de handtekening wordt niet gecontroleerd.',
    masContrasenas: 'Sterkte meten of meer opties nodig?',
    abrirContrasenas: 'Wachtwoorden openen',
  },
  ocr: {
    sinImagen: 'Kies, plak of sleep eerst een afbeelding.',
    sinIdiomaElegido: 'Vink ten minste één taal aan om te lezen.',
    masIdiomas: 'Meer talen…',
  },
  idioma: {
    parcialDetalle: 'Ongeveer {porcentaje} vertaald; wat ontbreekt wordt in het Engels getoond.',
  },
  versiones: {
    finProximo: 'Einde ondersteuning {cuando}',
    noRecomendada:
      'Deze reeks krijgt binnenkort geen beveiligingspatches meer: niet aanbevolen voor nieuwe projecten.',
  },
  agentes: {
    detalles: 'Details',
    programa: 'Programma',
    configuracion: 'Configuratiebestand',
  },
  diff: {
    marcadorOriginal: 'Plak hier de oorspronkelijke tekst…',
    marcadorModificado: 'Plak hier de gewijzigde versie…',
  },
  clienteHttp: {
    escribaUrl: 'Voer een URL in om het verzoek te versturen.',
  },
};
