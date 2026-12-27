import type { TextosR27 } from './es';

export const r27De: TextosR27 = {
  solucionar: {
    solucionar: 'Beheben',
    todo: (n: number): string => `Alles beheben (${n})`,
    env: 'Variablen öffnen (.env)',
    encargo: (x: string): string =>
      `Beheben Sie diese Probleme im Code des Projekts ${x}. Ändern Sie nur das Nötige und sagen Sie, was geändert wurde:`,
    encargoRecorrido: (x: string): string =>
      `Der Ablauf „${x}“ schlägt auf der Website fehl. Korrigieren Sie den Projektcode, damit er funktioniert:`,
    queHara:
      'Öffnet „Mit KI bearbeiten“ mit genau diesen Dateien: Sie sehen jede Änderung, bevor sie gespeichert wird.',
    claveLocal:
      'Diese Datei enthält einen Schlüssel und wird daher nicht ins Internet gesendet. Wählen Sie ein Modell auf diesem Computer und drücken Sie Senden.',
    envNota:
      '.env wird zu .gitignore hinzugefügt. Falls .env schon im Repository ist, entfernen Sie es mit „git rm --cached .env“ und ändern Sie die Schlüssel.',
    historial: 'Von hier aus behoben',
    historialNota: 'Prüfen Sie erneut, ob sie nicht mehr auftauchen.',
    verCambios: 'Änderungen ansehen',
    pendiente: (n: number): string => `${n} zu entscheiden`,
    aplicado: 'Angewendet',
    resuelto: 'Geprüft: taucht nicht mehr auf',
    sigue: 'Angewendet, taucht aber noch auf',
    sinCambios: 'Keine Änderungen',
    volver: 'Erneut prüfen',
    vieneDe: (x: string): string => `Wird behoben: ${x}`,
    enCurso: 'In diesem Projekt läuft bereits eine Änderung. Drücken Sie danach Senden.',
  },
  permiso: {
    titulo: 'WolfCore Dev benötigt Ihre Erlaubnis',
    motivos: {
      hosts:
        'Die Domains Ihrer Projekte in die hosts-Datei des Computers schreiben, damit Sie sie über ihren Namen öffnen können.',
      cortafuegos:
        'Firewallregeln ändern, die Verbindungen zu Programmen von WolfCore Dev zuließen.',
      servicio: 'Einen Systemdienst beenden.',
      proceso: 'Einen vom System geschützten Prozess schließen.',
      memoria: 'Den Speicher leeren, den das System in Bereitschaft hält.',
      variables: 'Die Umgebungsvariablen des gesamten Computers ändern.',
      sistema: 'Eine Systemkomponente installieren oder aktivieren.',
      general: 'Eine Systemänderung vornehmen, die Sie gerade angefordert haben.',
    },
    windows:
      'Nach dem Klick auf „Zulassen“ öffnet Windows sein Sicherheitsfenster zur Bestätigung. Dort steht „Windows PowerShell“: Mit diesem Windows-Werkzeug nimmt WolfCore Dev die Änderung vor, ohne eine Konsole zu öffnen. Klicken Sie auf „Ja“.',
    unix: 'Nach dem Klick auf „Zulassen“ öffnet das System ein eigenes Fenster und fragt nach Ihrem Passwort. WolfCore Dev sieht es nie.',
    permitir: 'Zulassen',
  },
  comprobado: { resuelto: 'Geprüft: ist behoben', sigue: 'Geprüft: unverändert' },
  editorIa: {
    ia: 'KI',
    mostrar: 'KI-Bereich einblenden',
    ocultar: 'KI-Bereich ausblenden',
    cambios: 'Änderungen der KI',
    abrir: 'Im Editor öffnen',
    sinGuardar: (x: string): string =>
      `In ${x} gibt es nicht gespeicherte Änderungen. Die KI liest den gespeicherten Stand: Speichern Sie sie, bevor Sie danach fragen.`,
    pista:
      'Die KI sieht die geöffnete Datei. Markieren Sie Zeilen und drücken Sie Strg+L, um nur danach zu fragen.',
  },
  conexion: {
    mejoraClasica:
      'Vergrößert wird mit der klassischen Methode (Lanczos): scharf und auf Ihrem Computer, ohne Details zu erfinden.',
    tipo: 'Womit verbinden Sie sich?',
    ssh: 'Linux oder VPS (SSH)',
    rdp: 'Windows (Desktop)',
    buscar: 'Server suchen…',
    sinResultados: 'Kein Server passt.',
    grupo: 'Gruppe (optional)',
    grupoEjemplo: 'Kunden, Produktion…',
    guardarYRecordar: 'Diesen Server speichern und das Passwort merken (verschlüsselt)',
    pantalla: 'Bildschirm',
    pantallas: {
      completa: 'Vollbild',
      monitores: 'Alle Monitore',
      ventana: (x: string): string => `Fenster mit ${x}`,
    },
    administrar: 'An der Verwaltungssitzung des Servers anmelden',
    rdpAyuda:
      'Die Remotedesktopverbindung Ihres Systems öffnet sich in einem eigenen Fenster, mit gemeinsamer Zwischenablage. Auf dem Server muss Remotedesktop aktiviert sein.',
    abierto: {
      puesta: 'Remotedesktop geöffnet: Die Anmeldung erfolgt mit Ihrem Benutzer und Passwort.',
      sistema:
        'Remotedesktop geöffnet: Windows verwendet das Passwort, das Sie für diesen Server bereits gespeichert hatten. Zum Ändern öffnen Sie die Windows-Anmeldeinformationsverwaltung.',
      pedira: 'Remotedesktop geöffnet: Geben Sie das Passwort in dem erschienenen Fenster ein.',
    },
    faltan: 'Geben Sie Server und Benutzer ein.',
    archivos: {
      motivoSinCarpeta: 'Öffnen Sie zuerst einen Ordner.',
      motivoSinNombre: 'Geben Sie einen Namen ein.',
      motivoSinRuta: 'Geben Sie die Adresse der Freigabe ein.',
      boton: 'Dateien',
      titulo: 'Dateien des Servers',
      carpeta: 'Ordner auf dem Server',
      arriba: 'Übergeordneter Ordner',
      recargar: 'Neu einlesen',
      nueva: 'Neuer Ordner',
      subir: 'Dateien hochladen',
      bajar: 'Herunterladen',
      renombrar: 'Umbenennen',
      nombre: 'Name',
      vacia: 'Dieser Ordner ist leer.',
      leyendo: 'Ordner wird gelesen…',
      recortada: (x: number): string =>
        `Es gibt weitere Dateien: Die ersten ${x} werden angezeigt.`,
      subidos: (x: number): string => `Hochgeladene Dateien: ${x}`,
      existe: (x: string): string => `„${x}“ ist bereits auf dem Server. Ersetzen?`,
      reemplazar: 'Ersetzen',
      omitir: 'Überspringen',
      borrarTitulo: (x: string): string => `„${x}“ vom Server löschen`,
      borrarTexto:
        'Es wird auf dem Server gelöscht und kann nicht rückgängig gemacht werden. Ein Ordner wird nur gelöscht, wenn er leer ist.',
      dosPaneles: {
        paneles: 'Zwei Bereiche',
        esteEquipo: 'Dieser Computer',
        servidor: 'Server',
        alServidor: 'Auf den Server kopieren',
        aqui: 'Hierher kopieren',
        copiados: 'Kopiert',
        elige: 'Wählen Sie Dateien zum Kopieren.',
        unidades: 'Laufwerke',
        aPapelera: 'Wird in den Papierkorb verschoben; von dort wiederherstellbar.',
        recursoRed: 'Netzwerkfreigabe',
        quitar: 'Entfernen',
        conectar: 'Mit Windows verbinden',
        smbPista:
          'Geben Sie die Freigabeadresse ein; das System fragt nach Ihrer Anmeldung. Aktivieren Sie SMB1 nicht.',
      },
    },
  },
  google: {
    agendaVacia: 'Ihr Kalender hat noch keine eigenen Termine zum Senden.',
  },
};
