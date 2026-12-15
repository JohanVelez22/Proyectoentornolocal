import type { TextosP11a } from './es';

/** P11a (de). Misma forma que `es.ts`. */
export const p11aDe: TextosP11a = {
  buscar: {
    abrirUbicacion: 'Speicherort öffnen',
    mas: 'Weitere Aktionen',
    copiarRuta: 'Pfad kopieren',
    rutaCopiada: 'Pfad kopiert',
    abrirTerminal: 'Terminal hier öffnen',
    comprimir: 'Komprimieren…',
    descomprimir: 'Entpacken…',
    atajos:
      '↑ ↓ zum Bewegen; Enter öffnet die Datei im Editor oder zeigt den Ordner im Explorer; Esc bricht ab oder kehrt zum Text zurück.',
    filtrosActivos:
      'Es sind Filter aktiv (nur Dateien oder zusätzlich überspringen): Sie schließen möglicherweise das Gesuchte aus.',
    buscarSinFiltros: 'Ohne Filter suchen',
  },
  comprimir: {
    titulo: 'Dateien und Ordner komprimieren',
    ayuda:
      'Das Archiv ist immer eine neue Datei: Ein vorhandenes wird nie überschrieben und Verknüpfungen wird nicht gefolgt.',
    pasos: {
      origen: 'Was komprimieren',
      opciones: 'Optionen',
      crear: 'Erstellen',
    },
    zona: 'Dateien oder Ordner hier ablegen',
    faltaOrigen: 'Fügen Sie mindestens eine Datei oder einen Ordner hinzu.',
    formato: 'Format',
    noDisponible: 'auf diesem Computer nicht verfügbar',
    nivel: 'Komprimierungsstufe',
    niveles: {
      sin: 'Ohne Komprimierung (nur packen)',
      rapido: 'Schnell',
      normal: 'Normal',
      maximo: 'Maximal (langsamer)',
    },
    contrasena: 'Kennwort (optional)',
    repetir: 'Kennwort wiederholen',
    noCoinciden: 'Die Kennwörter stimmen nicht überein.',
    contrasenaAyuda:
      'AES-256-Verschlüsselung. Das Kennwort wird nirgends gespeichert: Wenn Sie es vergessen, ist der Inhalt nicht wiederherstellbar. Die Dateinamen bleiben sichtbar.',
    contrasenaSoloZip: 'Ein Kennwort ist nur für ZIP verfügbar.',
    partes: 'In Teile aufteilen',
    sinDividir: 'Nicht aufteilen',
    personalizado: 'Andere Größe…',
    tamParte: 'Größe jedes Teils (MB)',
    partesAyuda:
      'Es werden Dateien .001, .002… erstellt. Zum Öffnen wählen Sie eine davon unter Entpacken: Sie werden automatisch zusammengefügt.',
    excluir: 'Ausschließen (optional)',
    excluirAyuda: 'Namen oder Muster, durch Kommas getrennt. Beispiel: node_modules, *.log',
    atras: 'Zurück',
    siguiente: 'Weiter',
    crear: 'Komprimieren…',
    comprimiendo: 'Wird komprimiert…',
    cancelar: 'Abbrechen',
    resumenElementos: 'Elemente',
    resumenContrasena: 'Kennwort',
    si: 'Ja (AES-256)',
    no: 'Nein',
    progreso: '{hechos} von {total} Dateien · {bytes} von {totalBytes}',
    dividiendo: 'Wird in Teile aufgeteilt…',
    listo: 'Archiv erstellt: {archivo}',
    listoPartes: 'In {n} Teilen erstellt. Der erste ist {archivo}',
    excluidos: 'Durch Ihre Muster ausgeschlossen: {n}.',
    cancelado: 'Abgebrochen. Es wurde keine Datei erstellt.',
    abrirCarpeta: 'Ordner öffnen',
    otro: 'Etwas anderes komprimieren',
  },
  ayuda: {
    errorTitulo: 'Vorgang fehlgeschlagen',
    pedir: 'Zen-Pas um Hilfe bitten',
    pregunta:
      'Bei „{herramienta}“ in WolfCore Dev trat dieser Fehler auf: „{error}“. Was bedeutet er und wie behebe ich ihn?',
  },
  descomprimir: {
    ayuda:
      'Wählen Sie ein Archiv oder legen Sie es hier ab. Vor dem Entpacken können Sie den Inhalt ansehen, markieren, was entpackt werden soll, und prüfen, ob es unbeschädigt ist. Außerhalb des Zielordners wird nichts geschrieben.',
    formatos:
      'Öffnet ZIP (auch mit Kennwort), 7z, RAR, tar, tar.gz, tar.bz2, tar.xz und tar.zst sowie geteilte Archive (.001, .002…). Kennwortgeschützte 7z- und RAR-Archive können hier nicht geöffnet werden.',
    pasos: {
      archivo: 'Archiv',
      contenido: 'Inhalt und Optionen',
      extraer: 'Entpacken',
    },
    cifradas:
      'Einige Einträge sind kennwortgeschützt: Geben Sie das Kennwort ein, um zu entpacken oder zu testen.',
    contrasena: 'Kennwort',
    faltaContrasena: 'Geben Sie das Kennwort des Archivs ein.',
    conCandado: 'kennwortgeschützt',
    soloMarcado: 'Nur Markiertes entpacken',
    marcados: 'Markiert: {n}',
    marcarTodo: 'Alle markieren',
    desmarcarTodo: 'Markierungen entfernen',
    faltaSeleccion: 'Markieren Sie mindestens ein Element.',
    colMarca: 'Entpacken',
    probar: 'Testen',
    probando: 'Wird getestet…',
    pruebaOk: 'Keine Fehler: {archivos} geprüft ({bytes}).',
    pruebaMal: 'Das Archiv ist beschädigt. Fehlerhafte Einträge: {n}.',
    pruebaCancelada: 'Test abgebrochen.',
    conflictos: 'Wenn eine Datei bereits vorhanden ist',
    politica: {
      preguntar: 'Vor dem Überschreiben fragen',
      sobrescribir: 'Überschreiben',
      renombrar: 'Beide behalten (neue umbenennen)',
      omitir: 'Vorhandene überspringen',
    },
    renombrados: 'Umbenannt, um nichts zu überschreiben: {n}.',
    saltados: 'Übersprungen, da bereits vorhanden: {n}.',
    abrirCarpeta: 'Ordner öffnen',
    nombresTar:
      'Bei 7z, RAR und tar können Buchstaben mit Akzent in dieser Liste falsch aussehen; beim Entpacken stimmen die Namen.',
  },
  origen: {
    sinMarca:
      'Diese Datei war als aus dem Internet heruntergeladen markiert, aber der Zielordner unterstützt diese Markierung nicht (das kommt bei FAT-, exFAT- oder Netzlaufwerken vor): {n} Dateien haben sie nicht erhalten, und Windows warnt beim Öffnen nicht. Prüfen Sie sie, bevor Sie sie öffnen oder ausführen.',
  },
  errores: {
    'herramientas.descomprimir_contrasena': 'Das Kennwort ist nicht korrekt.',
    'herramientas.descomprimir_falta_contrasena':
      'Das Archiv ist kennwortgeschützt: Geben Sie das Kennwort ein, um fortzufahren.',
    'herramientas.descomprimir_partes': 'Ein Teil des Archivs fehlt: {nombre}.',
    'herramientas.descomprimir_seleccion': 'Es ist nichts zum Entpacken markiert.',
    'herramientas.comprimir_formato': 'Dieser Computer kann keine {formato}-Archive erstellen.',
    'herramientas.comprimir_sin_confirmar': 'Die Komprimierung wurde nicht bestätigt.',
    'herramientas.comprimir_invalido': 'Eine Komprimierungsoption ist ungültig.',
    'herramientas.comprimir_contrasena_formato': 'Ein Kennwort wird nur für ZIP unterstützt.',
    'herramientas.comprimir_partes':
      'Es würden mehr als {maximo} Teile entstehen: Wählen Sie eine größere Teilgröße.',
    'herramientas.comprimir_fallo': 'Das Archiv konnte nicht erstellt werden: {detalle}',
    'herramientas.comprimir_ocupado': 'Es läuft bereits eine Komprimierung.',
  },
};
