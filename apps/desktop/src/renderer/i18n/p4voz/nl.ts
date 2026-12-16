import type { TextosP4Voz } from './es';

/** P4a (nl). Misma forma que `es.ts`. */
export const p4vozNl: TextosP4Voz = {
  lista: {
    titulo: 'Alle stemmen',
    intro:
      'Eén lijst met de stemmen op deze computer en, als u een aanbieder instelt, die uit de cloud. Filter op aanbieder, taal of de plek waar de audio wordt gemaakt.',
    filtroProveedor: 'Aanbieder',
    filtroIdioma: 'Taal',
    filtroOrigen: 'Waar het wordt gemaakt',
    todosProveedores: 'Alle aanbieders',
    todosIdiomas: 'Alle talen',
    origenTodos: 'Deze computer en de cloud',
    origenLocal: 'Alleen op deze computer',
    origenNube: 'Alleen in de cloud',
    proveedores: {
      local: 'Natuurlijke stemmen (Kokoro en Piper)',
      windows: 'Windows-stemmen',
      azure: 'Azure AI Speech',
      elevenlabs: 'ElevenLabs',
    },
    recomendada: 'Aanbevolen',
    recomendadaAyuda: 'De natuurlijkste stem die er voor deze taal is.',
    variosIdiomas: 'Meerdere talen',
    generos: { f: 'Vrouwelijk', m: 'Mannelijk' },
    enEquipo: 'Op deze computer',
    enNube: 'Cloud',
    enNubeAyuda: 'De voorgelezen tekst verlaat deze computer en gaat naar de aanbieder.',
    escuchar: 'Beluisteren',
    detener: 'Stoppen',
    usar: 'Gebruiken',
    enUso: 'In gebruik',
    falta: {
      programa: 'Het spraakprogramma ontbreekt',
      descarga: 'Nog niet gedownload',
      configurar: '{proveedor} is niet ingesteld',
    },
    descargar: 'Downloaden',
    instalarPrograma: 'Programma installeren',
    configurar: 'Instellen',
    vacia: 'Geen enkele stem past bij deze filters.',
    mostrarMas: 'Nog {n} tonen',
    actualizar: 'Vernieuwen',
    errorNube: 'De stemmen van {proveedor} konden niet worden opgehaald: {motivo}',
    noSuena: 'De audio kon niet worden afgespeeld.',
    sinVozLocal: {
      licencia:
        'Er is geen lokale stem voor {idioma}: de bestaande hebben geen licentie die commercieel gebruik toestaat. Gebruik een Windows-stem of een stemaanbieder.',
      motor:
        'Er is geen lokale stem voor {idioma}: het spraakprogramma spreekt de taal nog niet goed uit. Gebruik een Windows-stem of een stemaanbieder.',
      ninguna:
        'Er bestaat nog geen lokale stem voor {idioma} die kan worden aangeboden. Gebruik een Windows-stem of een stemaanbieder.',
    },
    windowsNota:
      'Windows-stemmen staan al op de computer: er wordt niets gedownload en er verlaat niets de computer. De natuurlijke stemmen van Verteller staan er niet bij, omdat Windows ze niet aan andere apps aanbiedt.',
  },
  proveedores: {
    titulo: 'Stemaanbieders',
    intro:
      'Ze zijn optioneel. Zonder ingestelde aanbieder wordt alles voorgelezen met stemmen op deze computer.',
    azureAyuda:
      'Gebruik de regio en een sleutel van uw Azure AI Speech-resource (bijvoorbeeld de regio eastus).',
    elevenAyuda: 'Gebruik een API-sleutel van uw ElevenLabs-account.',
    region: 'Regio',
    clave: 'Sleutel',
    claveNueva: 'Plak de sleutel hier',
    claveGuardada: 'Opgeslagen en versleuteld. Typ een andere om hem te wijzigen.',
    aviso:
      'Met een stem van {proveedor} wordt de voorgelezen tekst naar {destino} gestuurd. Paden en alles wat op een sleutel lijkt, worden niet verstuurd. Dit kan kosten op uw account geven.',
    acepto: 'Ik begrijp dat de tekst deze computer verlaat',
    guardar: 'Opslaan',
    quitar: 'Verwijderen',
    confirmarQuitar: '{proveedor} verwijderen en de sleutel van deze computer wissen?',
    guardado: '{proveedor} is opgeslagen.',
    quitado: '{proveedor} is verwijderd, samen met de sleutel.',
    estado: {
      listo: 'Klaar voor gebruik',
      sinRegion: 'De regio ontbreekt',
      sinClave: 'De sleutel ontbreekt',
      sinAceptar: 'De melding is niet geaccepteerd',
      sinConfigurar: 'Niet ingesteld',
    },
    motivo: {
      region: 'Typ de regio van uw resource.',
      regionForma: 'De regio schrijft u in kleine letters en zonder spaties, zoals eastus.',
      clave: 'Plak de sleutel.',
      aviso: 'Vink het vakje van de melding aan.',
    },
  },
  grupos: { windows: 'Windows-stemmen', azure: 'Azure AI Speech', elevenlabs: 'ElevenLabs' },
};
