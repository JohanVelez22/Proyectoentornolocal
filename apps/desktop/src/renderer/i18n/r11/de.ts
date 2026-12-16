import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (de). Misma forma que `es.ts`. */
export const r11De: TextosR11 = {
  pdf: {
    pistaEditar:
      'Doppelklick, Eingabetaste oder ein Klick, wenn es bereits ausgewählt ist, um den Text zu bearbeiten',
    editarTexto: 'Text bearbeiten',
    editarTextoAyuda:
      'Im ausgewählten Text oder in der ausgewählten Notiz schreiben (auch per Doppelklick oder Eingabetaste)',
    cambiadoTitulo: 'Die PDF wurde außerhalb des Editors geändert',
    cambiadoTexto: (nombre: string) =>
      `Ein anderes Programm hat ${nombre} geändert, verschoben oder gelöscht, seit Sie die Datei hier geöffnet haben. Es wurde noch nichts gespeichert: Wenn Sie sie jetzt ersetzen, geht diese Änderung verloren.`,
    cambiadoOpciones:
      'Am sichersten speichern Sie Ihre Arbeit als Kopie. „Neu laden“ übernimmt, was jetzt auf dem Datenträger liegt, und verwirft, was Sie hier bearbeitet haben. „Trotzdem ersetzen“ speichert vorher eine Kopie dessen, was jetzt auf dem Datenträger liegt.',
    cambiadoCopia: 'Als Kopie speichern…',
    cambiadoRecargar: 'Neu laden',
    cambiadoReemplazar: 'Trotzdem ersetzen',
  },
  redes: {
    tipos: { wifi: 'WLAN', ethernet: 'Kabel', otro: 'Anderes Netzwerk' },
    recomendada: 'empfohlen',
    sinSalida: 'kein Internetzugang',
    elegir:
      'Dieser Computer ist mit mehreren Netzwerken verbunden. Wählen Sie das Netzwerk, in dem sich auch das Telefon befindet.',
    consejo:
      'Das Telefon muss im selben WLAN wie dieser Computer sein (nicht über mobile Daten und nicht im Gastnetz). VPN-Adressen werden nicht angeboten: Das Telefon kann sie nicht erreichen.',
  },
  disco: {
    progreso: (hechas: number, total: number) => `${hechas} von ${total} Kategorien geprüft`,
    encontrado: (x: string) => `Bisher gefunden: ${x}`,
    detenerYVer: 'Anhalten und Gefundenes anzeigen',
    incompleto:
      'Unvollständige Suche: Es wird angezeigt, was bisher gefunden wurde. „Weitere Bereinigungsoptionen“ prüft alles.',
  },
  sandbox: {
    intro:
      'Windows Sandbox ist ein Wegwerf-Windows in Ihrem Computer: Probieren Sie ein Installationsprogramm, ein Skript oder eine zweifelhafte Datei aus. Beim Schließen wird alles gelöscht, was darin passiert ist.',
    comprobar: 'Erneut prüfen',
    comprobando: 'Windows Sandbox wird geprüft…',
    estados: {
      disponible: 'Einsatzbereit',
      'no-activada': 'Nicht aktiviert',
      'reinicio-pendiente': 'Neustart erforderlich',
      'virtualizacion-apagada': 'Virtualisierung ausgeschaltet',
      'edicion-home': 'Nicht in Windows Home enthalten',
      'no-windows': 'Nur unter Windows',
    },
    motivos: {
      'no-windows': 'Windows Sandbox gibt es nur unter Windows.',
      'edicion-home':
        'Windows Sandbox ist nur in Windows Pro, Enterprise und Education enthalten. Ihr Computer hat Windows Home, daher kann es hier nicht aktiviert werden.',
      'no-activada':
        'Windows Sandbox ist in Ihrem Windows enthalten, aber das Feature ist nicht aktiviert. Sie können es unter Werkzeuge › Windows Sandbox aktivieren.',
      'reinicio-pendiente':
        'Windows Sandbox ist bereits aktiviert: Der Computer muss neu gestartet werden, damit Sie es verwenden können.',
      'virtualizacion-apagada':
        'Die Prozessorvirtualisierung ist im BIOS/UEFI ausgeschaltet, und Windows Sandbox benötigt sie.',
    },
    irActivar: 'In Werkzeuge aktivieren',
    homeTitulo: 'Windows Home enthält kein Windows Sandbox',
    homeTexto:
      'Microsoft liefert es nur in Windows Pro, Enterprise und Education mit. Unter Home gibt es nichts zu aktivieren: Um es zu nutzen, müssten Sie auf Windows Pro wechseln.',
    verHomeAPro: '„Home zu Pro“ ansehen',
    activarTitulo: 'Windows Sandbox aktivieren',
    activarIntro:
      'Ihr Windows enthält es, aber es ist ausgeschaltet. WolfCore Dev aktiviert es mit DISM, dem offiziellen Windows-Werkzeug: Windows fragt einmal nach der Administratorberechtigung, danach ist ein Neustart nötig.',
    activar: 'Windows Sandbox aktivieren',
    activando: 'Feature wird aktiviert (das kann einige Minuten dauern)…',
    dlgTitulo: 'Windows Sandbox aktivieren?',
    dlgOrden: 'Folgendes wird mit Administratorberechtigung ausgeführt:',
    dlgEfecto:
      'Es wird nur das Feature „Windows-Sandbox“ aktiviert; sonst ändert sich nichts. Zur Nutzung muss der Computer neu gestartet werden, und der Neustart erfolgt nie automatisch.',
    dlgEntiendo: 'Ich verstehe, dass Windows nach der Administratorberechtigung fragt',
    dlgBoton: 'Aktivieren',
    resActivado:
      'Windows Sandbox wurde aktiviert. Starten Sie den Computer neu, um es zu verwenden.',
    resCancelado: 'Die Administratorberechtigung wurde abgebrochen. Es wurde nichts geändert.',
    resTiempo:
      'Die Administratorberechtigung wurde nicht rechtzeitig beantwortet. Es wurde nichts geändert.',
    resFallo:
      'Windows konnte das Feature nicht aktivieren. Die Schritte unten zeigen, was passiert ist.',
    reinicioTitulo: 'Computer neu starten',
    reinicioTexto:
      'Windows schließt die Installation von Windows Sandbox beim Neustart ab. Speichern Sie vorher Ihre Arbeit; kehren Sie danach hierher zurück: Es wird automatisch erkannt.',
    reiniciarAhora: 'Jetzt neu starten',
    masTarde: 'Später',
    recordatorio:
      'Kehren Sie nach dem Neustart zu diesem Werkzeug zurück: Windows Sandbox ist dann bereit.',
    programado: 'Der Computer wird in einer Minute neu gestartet.',
    horaReinicio: 'Zeitpunkt des Neustarts:',
    cancelarReinicio: 'Neustart abbrechen',
    reinicioCancelado: 'Neustart abgebrochen.',
    dlgReinicioTitulo: 'Computer jetzt neu starten?',
    dlgReinicioTexto:
      'Der Computer wird in 60 Sekunden neu gestartet. Speichern Sie Ihre Arbeit; Sie können den Neustart von hier aus abbrechen, bevor es so weit ist.',
    dlgReinicioBoton: 'In 60 s neu starten',
    virtTexto:
      'Aktivieren Sie die Virtualisierung im BIOS/UEFI des Computers (sie heißt meist Intel VT-x, AMD-V oder SVM) und prüfen Sie erneut.',
    usarTitulo: 'Was möchten Sie öffnen?',
    vacio: 'Ein leeres Windows',
    vacioAyuda:
      'Ohne einen Ihrer Ordner: um etwas von Grund auf herunterzuladen und auszuprobieren.',
    conCarpeta: 'Mit einem Ihrer Ordner',
    conCarpetaAyuda: 'Der Ordner ist in der Sandbox sichtbar; standardmäßig schreibgeschützt.',
    elegirCarpeta: 'Ordner auswählen…',
    cambiarCarpeta: 'Ändern…',
    escritura: 'Der Sandbox erlauben, den Ordner zu ändern',
    avisoEscritura:
      'Mit Schreibzugriff kann das, was Sie darin ausführen, Dateien in diesem Ordner auf Ihrem Computer ändern oder löschen. Lassen Sie ihn schreibgeschützt, außer Sie brauchen es.',
    dondeEsta: 'Darin erscheint der Ordner auf dem Desktop als „Carpeta“.',
    abrir: 'Windows Sandbox öffnen',
    faltaCarpeta: 'Wählen Sie zuerst den Ordner aus.',
    confirmarVacio: 'Es wird ein Wegwerf-Windows ohne einen Ihrer Ordner geöffnet.',
    confirmarCarpeta: (carpeta: string) =>
      `Es wird ein Wegwerf-Windows mit dem Ordner „${carpeta}“ schreibgeschützt geöffnet.`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `Es wird ein Wegwerf-Windows mit dem Ordner „${carpeta}“ MIT SCHREIBZUGRIFF geöffnet: Was Sie darin ausführen, kann ihn ändern.`,
  },
  chat: {
    irAlFinal: 'Zum Ende springen',
    irAlFinalNuevos: (n: number) =>
      n === 1 ? 'Zum Ende springen: 1 neue Nachricht' : `Zum Ende springen: ${n} neue Nachrichten`,
  },
};
