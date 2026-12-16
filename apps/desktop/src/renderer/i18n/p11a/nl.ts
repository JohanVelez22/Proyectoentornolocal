import type { TextosP11a } from './es';

/** P11a (nl). Misma forma que `es.ts`. */
export const p11aNl: TextosP11a = {
  buscar: {
    abrirUbicacion: 'Locatie openen',
    mas: 'Meer acties',
    copiarRuta: 'Pad kopiëren',
    rutaCopiada: 'Pad gekopieerd',
    abrirTerminal: 'Terminal hier openen',
    comprimir: 'Comprimeren…',
    descomprimir: 'Uitpakken…',
    atajos:
      '↑ ↓ om te bewegen; Enter opent het bestand in de editor of toont de map in de verkenner; Esc annuleert of keert terug naar de tekst.',
    filtrosActivos:
      'Er zijn filters actief (alleen bestanden of ook overslaan): mogelijk sluiten ze uit wat u zoekt.',
    buscarSinFiltros: 'Zoeken zonder filters',
  },
  comprimir: {
    titulo: 'Bestanden en mappen comprimeren',
    ayuda:
      'Het archief is altijd een nieuw bestand: een bestaand bestand wordt nooit overschreven en koppelingen worden niet gevolgd.',
    pasos: {
      origen: 'Wat comprimeren',
      opciones: 'Opties',
      crear: 'Maken',
    },
    zona: 'Zet hier bestanden of mappen neer',
    faltaOrigen: 'Voeg minstens één bestand of map toe.',
    formato: 'Indeling',
    noDisponible: 'niet beschikbaar op deze computer',
    nivel: 'Compressieniveau',
    niveles: {
      sin: 'Geen compressie (alleen inpakken)',
      rapido: 'Snel',
      normal: 'Normaal',
      maximo: 'Maximaal (trager)',
    },
    contrasena: 'Wachtwoord (optioneel)',
    repetir: 'Herhaal het wachtwoord',
    noCoinciden: 'De wachtwoorden komen niet overeen.',
    contrasenaAyuda:
      'AES-256-versleuteling. Het wachtwoord wordt nergens opgeslagen: als u het vergeet, is de inhoud niet te herstellen. De bestandsnamen blijven zichtbaar.',
    contrasenaSoloZip: 'Een wachtwoord is alleen beschikbaar voor ZIP.',
    partes: 'In delen splitsen',
    sinDividir: 'Niet splitsen',
    personalizado: 'Andere grootte…',
    tamParte: 'Grootte van elk deel (MB)',
    partesAyuda:
      'Er worden bestanden .001, .002… gemaakt. Kies er één in Uitpakken om ze te openen: ze worden automatisch samengevoegd.',
    excluir: 'Uitsluiten (optioneel)',
    excluirAyuda: 'Namen of patronen gescheiden door komma’s. Voorbeeld: node_modules, *.log',
    atras: 'Terug',
    siguiente: 'Volgende',
    crear: 'Comprimeren…',
    comprimiendo: 'Bezig met comprimeren…',
    cancelar: 'Annuleren',
    resumenElementos: 'Items',
    resumenContrasena: 'Wachtwoord',
    si: 'Ja (AES-256)',
    no: 'Nee',
    progreso: '{hechos} van {total} bestanden · {bytes} van {totalBytes}',
    dividiendo: 'Bezig met splitsen…',
    listo: 'Archief gemaakt: {archivo}',
    listoPartes: 'Gemaakt in {n} delen. Het eerste is {archivo}',
    excluidos: 'Uitgesloten door uw patronen: {n}.',
    cancelado: 'Geannuleerd. Er is geen bestand gemaakt.',
    abrirCarpeta: 'Map openen',
    otro: 'Iets anders comprimeren',
  },
  ayuda: {
    errorTitulo: 'Kan niet worden voltooid',
    pedir: 'Zen-Pas om hulp vragen',
    pregunta:
      'Bij het gebruik van “{herramienta}” in WolfCore Dev kreeg ik deze fout: “{error}”. Wat betekent dit en hoe los ik het op?',
  },
  descomprimir: {
    ayuda:
      'Kies een archief of zet het hier neer. Vóór het uitpakken kunt u de inhoud bekijken, aanvinken wat u wilt uitpakken en testen of het niet beschadigd is. Er wordt niets buiten de doelmap geschreven.',
    formatos:
      'Opent ZIP (ook met wachtwoord), 7z, RAR, tar, tar.gz, tar.bz2, tar.xz en tar.zst, en gesplitste archieven (.001, .002…). Met een wachtwoord beveiligde 7z- en RAR-archieven kunnen hier niet worden geopend.',
    pasos: {
      archivo: 'Archief',
      contenido: 'Inhoud en opties',
      extraer: 'Uitpakken',
    },
    cifradas:
      'Sommige items zijn met een wachtwoord beveiligd: voer het in om uit te pakken of te testen.',
    contrasena: 'Wachtwoord',
    faltaContrasena: 'Voer het wachtwoord van het archief in.',
    conCandado: 'met wachtwoord',
    soloMarcado: 'Alleen aangevinkte items uitpakken',
    marcados: 'Aangevinkt: {n}',
    marcarTodo: 'Alles aanvinken',
    desmarcarTodo: 'Alles uitvinken',
    faltaSeleccion: 'Vink minstens één item aan.',
    colMarca: 'Uitpakken',
    probar: 'Testen',
    probando: 'Bezig met testen…',
    pruebaOk: 'Geen fouten: {archivos} gecontroleerd ({bytes}).',
    pruebaMal: 'Het archief is beschadigd. Items met fouten: {n}.',
    pruebaCancelada: 'Test geannuleerd.',
    conflictos: 'Als een bestand al bestaat',
    politica: {
      preguntar: 'Vragen vóór overschrijven',
      sobrescribir: 'Overschrijven',
      renombrar: 'Beide behouden (nieuwe hernoemen)',
      omitir: 'Bestaande overslaan',
    },
    renombrados: 'Hernoemd om niets te overschrijven: {n}.',
    saltados: 'Overgeslagen omdat ze al bestonden: {n}.',
    abrirCarpeta: 'Map openen',
    nombresTar:
      'Bij 7z, RAR en tar kunnen letters met accenten in deze lijst verkeerd worden weergegeven; na het uitpakken kloppen de namen.',
  },
  origen: {
    sinMarca:
      'Dit bestand was gemarkeerd als gedownload van internet, maar de doelmap ondersteunt die markering niet (dat gebeurt bij FAT-, exFAT- of netwerkschijven): {n} bestanden hebben de markering niet gekregen en Windows waarschuwt niet bij het openen. Controleer ze voordat u ze opent of uitvoert.',
  },
  errores: {
    'herramientas.descomprimir_contrasena': 'Het wachtwoord is niet juist.',
    'herramientas.descomprimir_falta_contrasena':
      'Het archief is met een wachtwoord beveiligd: voer het in om door te gaan.',
    'herramientas.descomprimir_partes': 'Er ontbreekt een deel van het archief: {nombre}.',
    'herramientas.descomprimir_seleccion': 'Er is niets aangevinkt om uit te pakken.',
    'herramientas.comprimir_formato': 'Deze computer kan geen {formato}-archieven maken.',
    'herramientas.comprimir_sin_confirmar': 'De compressie is niet bevestigd.',
    'herramientas.comprimir_invalido': 'Een compressieoptie is ongeldig.',
    'herramientas.comprimir_contrasena_formato':
      'Een wachtwoord wordt alleen voor ZIP ondersteund.',
    'herramientas.comprimir_partes':
      'Er zouden meer dan {maximo} delen ontstaan: kies een grotere deelgrootte.',
    'herramientas.comprimir_fallo': 'Het archief kon niet worden gemaakt: {detalle}',
    'herramientas.comprimir_ocupado': 'Er is al een compressie bezig.',
  },
};
