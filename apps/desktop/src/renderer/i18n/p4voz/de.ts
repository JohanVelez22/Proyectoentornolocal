import type { TextosP4Voz } from './es';

/** P4a (de). Misma forma que `es.ts`. */
export const p4vozDe: TextosP4Voz = {
  lista: {
    titulo: 'Alle Stimmen',
    intro:
      'Eine einzige Liste mit den Stimmen dieses Computers und, wenn Sie einen Anbieter einrichten, denen aus der Cloud. Filtern Sie nach Anbieter, Sprache oder Ort der Audioerzeugung.',
    filtroProveedor: 'Anbieter',
    filtroIdioma: 'Sprache',
    filtroOrigen: 'Ort der Erzeugung',
    todosProveedores: 'Alle Anbieter',
    todosIdiomas: 'Alle Sprachen',
    origenTodos: 'Dieser Computer und die Cloud',
    origenLocal: 'Nur auf diesem Computer',
    origenNube: 'Nur in der Cloud',
    proveedores: {
      local: 'Natürliche Stimmen (Kokoro und Piper)',
      windows: 'Windows-Stimmen',
      azure: 'Azure AI Speech',
      elevenlabs: 'ElevenLabs',
    },
    recomendada: 'Empfohlen',
    recomendadaAyuda: 'Die natürlichste Stimme, die es für diese Sprache gibt.',
    variosIdiomas: 'Mehrere Sprachen',
    generos: { f: 'Weiblich', m: 'Männlich' },
    enEquipo: 'Auf diesem Computer',
    enNube: 'Cloud',
    enNubeAyuda: 'Der vorgelesene Text verlässt diesen Computer und geht an den Anbieter.',
    escuchar: 'Anhören',
    detener: 'Stoppen',
    usar: 'Verwenden',
    enUso: 'In Verwendung',
    falta: {
      programa: 'Das Sprachprogramm fehlt',
      descarga: 'Noch nicht heruntergeladen',
      configurar: '{proveedor} ist nicht eingerichtet',
    },
    descargar: 'Herunterladen',
    instalarPrograma: 'Programm installieren',
    configurar: 'Einrichten',
    vacia: 'Keine Stimme passt zu diesen Filtern.',
    mostrarMas: '{n} weitere anzeigen',
    actualizar: 'Aktualisieren',
    errorNube: 'Die Stimmen von {proveedor} konnten nicht abgerufen werden: {motivo}',
    noSuena: 'Das Audio konnte nicht abgespielt werden.',
    sinVozLocal: {
      licencia:
        'Es gibt keine lokale Stimme für {idioma}: Die vorhandenen haben keine Lizenz, die eine kommerzielle Nutzung erlaubt. Verwenden Sie eine Windows-Stimme oder einen Stimmenanbieter.',
      motor:
        'Es gibt keine lokale Stimme für {idioma}: Das Sprachprogramm spricht die Sprache noch nicht gut aus. Verwenden Sie eine Windows-Stimme oder einen Stimmenanbieter.',
      ninguna:
        'Es gibt noch keine lokale Stimme für {idioma}, die angeboten werden kann. Verwenden Sie eine Windows-Stimme oder einen Stimmenanbieter.',
    },
    windowsNota:
      'Windows-Stimmen sind bereits auf dem Computer: Es wird nichts heruntergeladen und nichts verlässt ihn. Die natürlichen Stimmen der Sprachausgabe erscheinen nicht, weil Windows sie anderen Apps nicht anbietet.',
  },
  proveedores: {
    titulo: 'Stimmenanbieter',
    intro:
      'Sie sind optional. Ohne eingerichteten Anbieter wird alles mit Stimmen dieses Computers vorgelesen.',
    azureAyuda:
      'Verwenden Sie die Region und einen Schlüssel Ihrer Azure-AI-Speech-Ressource (zum Beispiel die Region eastus).',
    elevenAyuda: 'Verwenden Sie einen API-Schlüssel Ihres ElevenLabs-Kontos.',
    region: 'Region',
    clave: 'Schlüssel',
    claveNueva: 'Schlüssel hier einfügen',
    claveGuardada: 'Gespeichert und verschlüsselt. Geben Sie einen anderen ein, um ihn zu ändern.',
    aviso:
      'Mit einer Stimme von {proveedor} wird der vorgelesene Text an {destino} gesendet. Pfade und alles, was wie ein Schlüssel aussieht, werden nicht gesendet. Es können Kosten in Ihrem Konto entstehen.',
    acepto: 'Ich verstehe, dass der Text diesen Computer verlässt',
    guardar: 'Speichern',
    quitar: 'Entfernen',
    confirmarQuitar: '{proveedor} entfernen und den Schlüssel von diesem Computer löschen?',
    guardado: '{proveedor} wurde gespeichert.',
    quitado: '{proveedor} wurde samt Schlüssel entfernt.',
    estado: {
      listo: 'Einsatzbereit',
      sinRegion: 'Die Region fehlt',
      sinClave: 'Der Schlüssel fehlt',
      sinAceptar: 'Der Hinweis wurde nicht akzeptiert',
      sinConfigurar: 'Nicht eingerichtet',
    },
    motivo: {
      region: 'Geben Sie die Region Ihrer Ressource ein.',
      regionForma: 'Die Region wird kleingeschrieben und ohne Leerzeichen angegeben, etwa eastus.',
      clave: 'Fügen Sie den Schlüssel ein.',
      aviso: 'Aktivieren Sie das Kästchen des Hinweises.',
    },
  },
  grupos: { windows: 'Windows-Stimmen', azure: 'Azure AI Speech', elevenlabs: 'ElevenLabs' },
};
