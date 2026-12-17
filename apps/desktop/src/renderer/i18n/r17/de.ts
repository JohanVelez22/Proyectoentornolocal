import type { TextosR17 } from './es';

export const r17De: TextosR17 = {
  zenpas: {
    ayuda:
      'Ich bin Zen-Pas, der Assistent von WolfCore Dev. Sie können mit mir über alles sprechen und mich um etwas bitten: „Erinnere mich morgen um 17 Uhr, Ana anzurufen“, „Stell einen Timer auf 10 Minuten“, „Notiere Kaffee kaufen“. Ich bereite es vor und Sie bestätigen es mit einer Schaltfläche.',
    nota: 'Bereitet Erinnerungen, Wecker, Notizen und Dienste vor; ohne Ihre Bestätigung geschieht nichts.',
    listo: 'Es ist vorbereitet. Bitte prüfen und bestätigen:',
    grupo: 'Von Zen-Pas vorgeschlagene Aktion',
    tipos: {
      recordatorio: 'Erinnerung',
      evento: 'Kalendertermin',
      alarma: 'Wecker',
      temporizador: 'Timer',
      nota: 'Notiz',
      herramienta: 'Werkzeug öffnen',
      servicio: 'Dienst',
    },
    hacer: {
      recordatorio: 'Erinnerung erstellen',
      evento: 'Termin erstellen',
      alarma: 'Wecker erstellen',
      temporizador: 'Timer starten',
      nota: 'Notiz speichern',
      herramienta: 'Öffnen',
    },
    operaciones: {
      iniciar: 'Starten',
      detener: 'Stoppen',
      reiniciar: 'Neu starten',
    },
    repite: {
      diaria: 'Jeden Tag',
      semanal: 'Jede Woche',
      mensual: 'Jeden Monat',
    },
    proximaVez: 'Klingelt einmal, sobald es das nächste Mal so spät ist',
    duracion: (minutos: number) => `${minutos} Min.`,
    haciendo: 'Einen Moment…',
    hecho: 'Erledigt',
    estaEn: 'Zu finden unter',
    ver: 'Ansehen',
    descartar: 'Verwerfen',
    descartada: 'Verworfen: Es wurde nichts getan.',
    paso: 'Diese Uhrzeit ist schon vorbei. Fragen Sie mich noch einmal mit einer späteren Zeit.',
    servicioAusente: 'Dieser Dienst ist nicht installiert.',
    instalar: 'Ansehen, was noch fehlt',
  },
  sandbox: {
    windowsTexto:
      'Wenn Sie es lieber selbst aktivieren, öffnen Sie das Fenster „Windows-Features“ und setzen Sie dieses Häkchen:',
    guiaTitulo: 'Was anzukreuzen ist, Schritt für Schritt',
    guiaMarque: 'Suchen Sie „Windows-Sandbox“ und setzen Sie das Häkchen. Mehr ist nicht nötig.',
    guiaSiGris:
      'Ist das Kästchen grau, muss zuerst die Virtualisierung im BIOS oder UEFI des Computers aktiviert werden.',
  },
  ia: {
    configurarPasos: 'Schritt für Schritt einrichten',
    ocultarPasos: 'Schritte ausblenden',
    pasosOmni: 'OmniRoute einrichten, Schritt für Schritt',
    segunLmStudio: 'Laut LM Studio.',
    estimadoNombre: 'Anhand des Modellnamens geschätzt.',
  },
  motores: {
    titulo: 'Container-Engines',
    descripcion: {
      docker: 'Am weitesten verbreitet und am besten dokumentiert. Docker Desktop enthält Compose.',
      podman: 'Frei und schlank. Braucht weder ein Konto noch einen ständig laufenden Dienst.',
    },
    enUso: 'Diese verwenden Sie gerade',
    usar: (motor: string) => `${motor} verwenden`,
    instalar: (motor: string) => `${motor} Schritt für Schritt installieren`,
    ponerEnMarcha: 'In Betrieb nehmen',
  },
  inicio: {
    pasos: {
      servidor: 'Das Programm, das Ihre Seiten auf diesem Computer anzeigt.',
      stack: 'Die Sprache und die Datenbank Ihrer Projekte.',
      https: 'Das Schloss im Browser, auch lokal.',
      sitio: 'Eine eigene Seite, um zu prüfen, ob alles funktioniert.',
    },
    siguiente: 'Nächster Schritt',
    pendiente: 'Offen',
  },
  edicion: {
    titulo: 'Von Windows Home zu Windows Pro',
    actual: 'Ihre aktuelle Edition',
    paraCasa: 'Für zu Hause',
    paraTrabajar: 'Zum Arbeiten und Programmieren',
    queGana: 'Was Windows Pro hinzufügt',
    yaTiene: 'Was Sie mit Windows Pro schon nutzen können',
    ventajas: {
      bitlocker: 'Verschlüsselt das Laufwerk: Bei Diebstahl sind Ihre Dateien nicht lesbar.',
      hyperv: 'Virtuelle Maschinen, in Windows enthalten.',
      sandbox: 'Ein Wegwerf-Windows, um Programme gefahrlos zu testen.',
      remoto: 'Von einem anderen Computer auf diesen zugreifen.',
    },
    pasoCambiar: 'Edition wechseln',
    pasoActivar: 'Windows Pro aktivieren',
  },
  telegramAgenda: 'Erinnerungen, Notizen und Wecker: anlegen, ändern und löschen',
};
