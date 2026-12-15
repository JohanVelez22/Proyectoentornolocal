import type { TextosP6 } from './es';

/** „Lokale KI einrichten“, P6 (de). Gleiche Form wie `es.ts`. */
export const p6De: TextosP6 = {
  titulo: 'Lokale KI einrichten',
  intro:
    'Zen-Pas und der Chat können von Ihrem Computer aus antworten, ohne etwas ins Internet zu senden. Diese Anleitung installiert Ollama, lädt die Modelle herunter, die zu Ihrem Computer passen, und macht sie einsatzbereit. Es wird nichts heruntergeladen, bis Sie es anfordern.',
  abrir: 'Lokale KI einrichten',
  abrirDetalle:
    'Eine Anleitung in sechs Schritten: Ollama installieren, passende Modelle für Ihren Computer wählen und testen.',
  ahoraNo: 'Jetzt nicht',
  ahoraNoDetalle:
    'Sie können jederzeit unter KI › Lokale Modelle zu dieser Anleitung zurückkehren.',
  terminar: 'Fertigstellen',
  cargando: 'Ihr Computer wird gelesen…',
  errorLeer: 'Ihr Computer konnte nicht gelesen werden. Klicken Sie auf „Erneut prüfen“.',
  completo:
    'Die lokale KI ist bereit. Zen-Pas und der Chat können jetzt antworten, ohne Ihren Computer zu verlassen.',
  instalar: {
    titulo: 'Ollama installieren',
    explicacion:
      'Ollama ist das kostenlose Programm, das die Modelle auf Ihrem Computer ausführt. Es wird im Ordner von WolfCore Dev gespeichert und ändert sonst nichts.',
    hecho: (version: string) => `Ollama ${version} installiert`,
    hechoSinVersion: 'Ollama installiert',
    hechoExterno: 'Es wird das Ollama verwendet, das bereits auf Ihrem Computer vorhanden ist',
    accion: 'Ollama installieren',
    huella: (version: string) =>
      `Ollama ${version} wird von der offiziellen Seite heruntergeladen und seine SHA-256-Prüfsumme wird vor der Verwendung geprüft.`,
    sinHuella:
      'Derzeit gibt es keine Ollama-Version mit veröffentlichter SHA-256-Prüfsumme, daher wird sie nicht über diese Anleitung installiert. Sie können das unter Dienste prüfen.',
    irServicios: 'Dienste öffnen',
    fallo:
      'Ollama konnte nicht installiert werden. Prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.',
  },
  iniciar: {
    titulo: 'Ollama starten',
    explicacion:
      'Ollama muss laufen, um Modelle herunterzuladen und zu verwenden. Es lauscht nur auf diesem Computer (127.0.0.1).',
    hecho: 'Ollama läuft',
    hechoExterno: 'Ihr Ollama läuft bereits',
    accion: 'Ollama starten',
    fallo:
      'Ollama ist nicht gestartet. Öffnen Sie Dienste, um zu sehen, was passiert ist, und versuchen Sie es erneut.',
  },
  elegir: {
    titulo: 'Modelle auswählen',
    explicacion:
      'Je nach Arbeitsspeicher Ihres Computers wird eine Stufe empfohlen. Sie können die Stufe wechseln oder abwählen, was Sie nicht möchten.',
    hecho: (n: number, tam: string) =>
      n === 1 ? `1 Modell zum Herunterladen · ${tam}` : `${n} Modelle zum Herunterladen · ${tam}`,
    hechoNada: 'Die Modelle sind bereits heruntergeladen',
    niveles: {
      ligero: {
        nombre: 'Leicht',
        porQue: 'Für Computer mit 8 GB RAM: schnelle Antworten auf einfache Fragen.',
      },
      equilibrado: {
        nombre: 'Ausgewogen',
        porQue:
          'Für 16 GB RAM oder eine Grafikkarte mit 8 GB: gutes Verhältnis von Qualität und Geschwindigkeit.',
      },
      potente: {
        nombre: 'Leistungsstark',
        porQue:
          'Für 32 GB RAM oder eine Grafikkarte mit 16 GB: die besten Antworten, dafür mehr Speicherplatz.',
      },
    },
    nivelesGrupo: 'Stufe',
    ocupa: (tam: string) => `Belegt ${tam}.`,
    yaTodo: 'Sie haben es bereits heruntergeladen.',
    recomendado: 'Empfohlen',
    noCabe: (ram: number, vram: number, tiene: string) =>
      `Benötigt ${ram} GB RAM oder eine Grafikkarte mit ${vram} GB; Ihr Computer hat ${tiene}.`,
    noCabeSinTarjeta: (ram: number, tiene: string) =>
      `Benötigt ${ram} GB RAM; Ihr Computer hat ${tiene}.`,
    ramDe: (ram: string) => `${ram} RAM`,
    ramYTarjeta: (ram: string, vram: string) => `${ram} RAM und eine Grafikkarte mit ${vram}`,
    memoriaDesconocida: 'einen Arbeitsspeicher, der nicht gelesen werden konnte',
    motivo: {
      vram: (nivel: string, vram: string) =>
        `Die Stufe ${nivel} wird empfohlen, weil Ihre Grafikkarte ${vram} Speicher hat.`,
      ram: (nivel: string, ram: string) =>
        `Die Stufe ${nivel} wird empfohlen, weil Ihr Computer ${ram} RAM hat.`,
      insuficiente:
        'Ihr Computer hat nicht genug Arbeitsspeicher, damit ein lokales Modell gut antwortet: Es werden mindestens 8 GB RAM benötigt.',
      desconocido:
        'Der Arbeitsspeicher Ihres Computers konnte nicht gelesen werden, daher wird keine Stufe empfohlen. Sie können die Modelle von Hand auswählen.',
    },
    nube: 'Sie können Zen-Pas und den Chat mit einem Cloud-Anbieter verwenden: Sie brauchen nur einen Schlüssel.',
    irNube: 'KI › Cloud öffnen',
    modelos: 'Modelle dieser Stufe',
    usos: { chat: 'Unterhalten', codigo: 'Programmieren', incrustaciones: 'In Dokumenten suchen' },
    idiomas: { multilingue: 'Mehrere Sprachen', ingles: 'Am besten auf Englisch' },
    alternativa: 'Andere Option',
    yaDescargado: 'Bereits heruntergeladen',
    noCabeModelo: (ram: number) => `Verlangt ${ram} GB RAM: Es wird langsam sein oder nicht laden`,
    descarga: (tam: string, necesario: string) =>
      `Download: ${tam}. Erforderlicher freier Speicherplatz: ${necesario}.`,
    libre: (libre: string) => `Frei auf dem Laufwerk der Modelle: ${libre}.`,
    libreDesconocido:
      'Der freie Speicherplatz auf dem Laufwerk der Modelle konnte nicht gelesen werden.',
    sinDisco:
      'Es ist nicht genug Platz vorhanden. Wählen Sie ein Modell ab oder geben Sie Speicherplatz frei.',
    sinChat: 'Wählen Sie mindestens ein Modell zum Unterhalten aus.',
    sinNivel: 'Wählen Sie zuerst eine Stufe.',
    confirmar: 'Diese Auswahl verwenden',
    cambiar: 'Auswahl ändern',
    aMano: 'Modelle von Hand auswählen',
    externo:
      'Das antwortende Ollama ist nicht das von WolfCore Dev, und seine Modelle werden von jenem Programm verwaltet. Um von hier aus herunterzuladen, installieren und starten Sie das Ollama von WolfCore Dev unter Dienste.',
  },
  descargar: {
    titulo: 'Modelle herunterladen',
    explicacion:
      'Sie werden nacheinander aus der offiziellen Ollama-Bibliothek heruntergeladen. Sie können die Anwendung währenddessen weiter verwenden.',
    hecho: (n: number) => (n === 1 ? '1 Modell bereit' : `${n} Modelle bereit`),
    accion: (tam: string) => `${tam} herunterladen`,
    continuar: 'Download fortsetzen',
    cancelar: 'Download abbrechen',
    estados: {
      cola: 'In der Warteschlange',
      descargando: 'Wird heruntergeladen',
      listo: 'Heruntergeladen',
      cancelado: 'Abgebrochen',
      error: 'Konnte nicht heruntergeladen werden',
    },
    avance: (hecho: string, total: string) => `${hecho} von ${total}`,
    progresoDe: (modelo: string) => `Download von ${modelo}`,
    fallo:
      'Ein Download wurde nicht abgeschlossen. Bereits Heruntergeladenes bleibt erhalten: Versuchen Sie es erneut, um dort fortzufahren.',
  },
  asignar: {
    titulo: 'Modelle zuweisen',
    explicacion:
      'Wählen Sie, welches Modell jeder Teil der Anwendung verwendet. Sie können es später in der jeweiligen Modellauswahl ändern.',
    zenpas: 'Zen-Pas (der Assistent)',
    chat: 'Chat',
    incrustaciones: 'Suche in Dokumenten',
    ninguno: 'Keines',
    notaIncrustaciones:
      'Es bleibt für die Suche in Ihren Dokumenten ausgewählt; zum Unterhalten ist es nicht geeignet.',
    accion: 'Diese Modelle verwenden',
    sinModelo: 'Wählen Sie ein Modell für Zen-Pas und eines für den Chat.',
    hecho: (zenpas: string, chat: string) => `Zen-Pas: ${zenpas} · Chat: ${chat}`,
  },
  probar: {
    titulo: 'Testen',
    explicacion:
      'Eine kurze Frage, um zu prüfen, ob das Modell auf Ihrem Computer antwortet. Beim ersten Mal dauert es länger, weil das Modell in den Speicher geladen wird.',
    pregunta: 'Antworten Sie in einem einzigen Satz: Was ist ein Webserver?',
    laPregunta: 'Frage',
    accion: 'Test durchführen',
    repetir: 'Test wiederholen',
    pensando: 'Das Modell antwortet…',
    respuesta: 'Antwort',
    hecho: (modelo: string, segundos: string) => `${modelo} hat in ${segundos} s geantwortet`,
    fallo:
      'Das Modell hat nicht geantwortet. Prüfen Sie, ob Ollama noch läuft, und versuchen Sie es erneut.',
  },
  auto: {
    opcion: 'Lokale KI einrichten',
    detalle: (modelo: string, tam: string) =>
      `Zum Abschluss wird Ollama installiert und ${modelo} heruntergeladen (${tam}). Zen-Pas und der Chat antworten dann von Ihrem Computer aus, ohne etwas ins Internet zu senden.`,
    detalleYa: (modelo: string) =>
      `Sie haben ${modelo} bereits: Zum Abschluss wird es Zen-Pas und dem Chat zugewiesen, ohne etwas herunterzuladen.`,
    cambiar:
      'Sie können die Option jetzt abwählen oder das Modell später unter KI › Lokale Modelle ändern.',
    titulo: 'Lokale KI',
    fases: {
      instalar: 'Ollama wird installiert…',
      iniciar: 'Ollama wird gestartet…',
      descargar: 'Das Modell wird heruntergeladen…',
      asignar: 'Das Modell wird zugewiesen…',
    },
    lista: (modelo: string) =>
      `Die lokale KI ist bereit: Zen-Pas und der Chat verwenden ${modelo}.`,
    cancelar: 'Abbrechen',
    cancelada:
      'Die Einrichtung der lokalen KI wurde abgebrochen. Bereits Heruntergeladenes bleibt erhalten.',
    reintentar: 'Erneut versuchen',
    despues: 'Sie können das auch später unter KI › Lokale Modelle erledigen.',
    sigue:
      'Sie können dieses Fenster schließen: Die Einrichtung läuft weiter, und der Fortschritt ist unter KI › Lokale Modelle zu sehen.',
  },
};
