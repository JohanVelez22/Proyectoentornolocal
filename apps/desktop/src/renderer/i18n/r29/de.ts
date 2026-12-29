/** Textos de «Optimizar Windows» (R29) en alemán. */
import type { TextosR29 } from './es';

export const r29De: TextosR29 = {
  optimizar: {
    irLimpiezaDisco: 'Speicherplatz freigeben',
    titulo: 'Windows optimieren',
    intro:
      'UMKEHRBARE Einstellungen für ein schlankeres und privateres Windows, gedacht für einen Entwicklungsrechner. Bevor etwas angewendet wird, wird der vorherige Zustand gespeichert und Ihnen eine Vorschau angezeigt; „Rückgängig“ stellt ihn wieder her.',
    noWindows: 'Dieses Werkzeug ist nur für Windows.',

    guiaTitulo: 'So funktioniert es und was NICHT angerührt wird',
    guia1:
      'Wählen Sie die gewünschten Einstellungen und klicken Sie auf „Anwenden“: WolfCore Dev speichert zuerst den vorherigen Zustand und bittet Sie um eine Bestätigung, die alles AUFLISTET, was geändert wird.',
    guia2:
      'Die Einstellungen für Datenschutz und Darstellung benötigen keine Administratorrechte. Die für Dienste und Energie schon: Sie werden alle zusammen mit EINER einzigen Administratorabfrage angewendet.',
    guia3:
      '„Rückgängig“ stellt genau den Zustand wieder her, der vor dem letzten Anwenden bestand (ursprünglicher Wert und Typ, oder nicht Vorhandenes wird gelöscht).',
    guia4:
      'Änderungen an Darstellung und Datenschutz werden erst nach einem Neustart des Explorers oder nach dem Abmelden vollständig sichtbar. Die Schaltfläche „Explorer neu starten“ können Sie jederzeit verwenden.',
    guia5:
      'Die Sicherheit wird NIEMALS angerührt: weder Defender noch die Firewall, die Benutzerkontensteuerung (UAC), Windows Update, SmartScreen, die Kernisolierung, BitLocker oder die Datei „hosts“.',

    cargando: 'Aktueller Zustand wird gelesen…',
    catPrivacidad: 'Datenschutz',
    catVisual: 'Visuelle Leistung',
    catServicios: 'Entbehrliche Dienste',
    catEnergia: 'Energie',
    catRendimiento: 'Leistung',
    catComodidad: 'Komfort',

    sinAdmin: 'Ohne Administrator',
    necesitaAdmin: 'Erfordert Administrator',
    yaAplicado: 'Bereits angewendet',
    noDisponible: 'Auf diesem Computer nicht verfügbar',

    seleccionarTodo: 'Alles auswählen',
    seleccionarMinimo: 'Nur das Minimum',
    limpiar: 'Auswahl aufheben',
    aplicar: 'Ausgewählte anwenden',
    deshacer: 'Letzte Änderung rückgängig machen',
    reiniciarExplorador: 'Explorer neu starten',

    reversibleNota:
      'Alles ist umkehrbar: Der vorherige Zustand wird gespeichert und „Rückgängig“ stellt ihn wieder her. Ohne Ihre Bestätigung wird nichts angewendet.',
    reinicioNota:
      'Einige Änderungen an der Darstellung werden erst nach einem Neustart des Explorers oder nach dem Abmelden vollständig sichtbar.',
    nadaSeleccionado: 'Wählen Sie mindestens eine Einstellung.',
    aplicadoOk: 'Einstellungen angewendet.',
    deshechoOk: 'Der vorherige Zustand wurde wiederhergestellt.',
    exploradorOk: 'Explorer neu gestartet.',
    cancelado: 'Abgebrochen; es wurde nichts geändert.',
    denegado: 'Es wurde nicht bestätigt, daher wurde nichts geändert.',
    aislado: 'Blockiert: Dies ist ein Testdatenordner, daher wurde nichts Echtes geändert.',
    error: 'Der Vorgang konnte nicht abgeschlossen werden.',
    ignorados:
      'Einige gespeicherte Einträge waren ungültig und wurden nicht angerührt (außerhalb der Liste wurde nichts geändert).',

    minimoEtiqueta: 'In „Nur das Minimum“ enthalten',
    deshacerTitulo: 'Rückgängig: dies wird wiederhergestellt',
    deshacerNada: 'Noch nichts zum Rückgängigmachen.',
    // Nombre, detalle y riesgo de cada ajuste (por ID).
    ajPublicidadNombre: 'Werbe-ID',
    ajPublicidadDetalle: 'Deaktiviert die Kennung, mit der Apps Werbeanzeigen personalisieren.',
    ajPublicidadRiesgo: 'Kein Risiko; die Werbung wird weniger personalisiert.',
    ajExperienciasNombre: 'Personalisierte Erfahrungen',
    ajExperienciasDetalle:
      'Deaktiviert die Nutzung von Diagnosedaten zur Personalisierung von Tipps und Werbung. Updates sind davon nicht betroffen.',
    ajExperienciasRiesgo: 'Kein Risiko.',
    ajRegistroAppsNombre: 'Erfassung geöffneter Apps',
    ajRegistroAppsDetalle:
      'Erfasst nicht mehr, welche Apps Sie öffnen, um sie im Startmenü vorzuschlagen.',
    ajRegistroAppsRiesgo:
      'Kein Risiko; das Startmenü schlägt keine zuletzt verwendeten Apps mehr vor.',
    ajContenidoNombre: 'Vorgeschlagene Inhalte und Apps',
    ajContenidoDetalle:
      'Entfernt vorgeschlagene Inhalte und beworbene Apps aus dem Startmenü und den Einstellungen.',
    ajContenidoRiesgo: 'Kein Risiko.',
    ajTransparenciaNombre: 'Transparenzeffekte',
    ajTransparenciaDetalle:
      'Entfernt die Transparenzeffekte, um die Darstellung des Desktops zu entlasten.',
    ajTransparenciaRiesgo: 'Nur optisch.',
    ajAnimacionesNombre: 'Animationen',
    ajAnimacionesDetalle:
      'Entfernt die Animationen beim Minimieren/Maximieren von Fenstern und die der Taskleiste.',
    ajAnimacionesRiesgo: 'Nur optisch; die Oberfläche wirkt schneller.',
    ajXboxNombre: 'Xbox-Dienste',
    ajXboxDetalle:
      'Setzt die Xbox-Dienste auf „Manuell“, da eine Entwicklungsumgebung sie nicht im Hintergrund benötigt.',
    ajXboxRiesgo:
      'Kein Risiko: Wenn Sie Xbox oder die Game Bar nutzen, werden sie bei Bedarf gestartet.',
    ajMapasNombre: 'Kartendownload',
    ajMapasDetalle: 'Setzt den Dienst zum Herunterladen von Offlinekarten auf „Manuell“.',
    ajMapasRiesgo: 'Kein Risiko, wenn Sie keine Offlinekarten verwenden.',
    ajTelemetriaNombre: 'Telemetrie (DiagTrack)',
    ajTelemetriaDetalle:
      'Setzt den Windows-Telemetriedienst (Benutzererfahrungen und Telemetrie) auf «Manuell».',
    ajTelemetriaRiesgo:
      'Kein Risiko; die von Windows geforderte Mindesttelemetrie bleibt aktiv, nie ganz aus.',
    ajFaxNombre: 'Faxdienst',
    ajFaxDetalle: 'Setzt den Faxdienst, den eine Entwicklungsumgebung nicht nutzt, auf «Manuell».',
    ajFaxRiesgo: 'Kein Risiko, sofern Sie von diesem PC keine Faxe senden.',
    ajSysmainNombre: 'SysMain (Superfetch)',
    ajSysmainDetalle:
      'Setzt SysMain auf «Manuell». Nur angeboten, wenn die Windows-Festplatte eine SSD ist, wo das Vorladen kaum hilft.',
    ajSysmainRiesgo: 'Kein Risiko auf SSDs; auf mechanischen Festplatten wird es nicht angeboten.',
    ajUltimoAccesoNombre: 'NTFS-Stempel des letzten Zugriffs',
    ajUltimoAccesoDetalle:
      'Deaktiviert den NTFS-Stempel «letzter Zugriff», sodass Windows das Datum nicht mehr bei jedem Lesen einer Datei schreibt.',
    ajUltimoAccesoRiesgo:
      'Kein Risiko im normalen Betrieb; ein Backup-Tool, das sich auf dieses Datum stützt, könnte es bemerken.',
    ajPolTelemetriaNombre: 'Windows-Telemetrie auf das Minimum',
    ajPolTelemetriaDetalle:
      'Setzt die Richtlinie für Diagnosedaten auf «Erforderlich» (die Basisstufe, das Minimum unter Windows 11 Pro). Sie wird nicht abgeschaltet: Stufe 0 ist nur für Enterprise-Editionen und würde die Update-Auslieferung beeinträchtigen.',
    ajPolTelemetriaRiesgo:
      'Kein Sicherheitsrisiko; Updates werden nie abgeschaltet. Da es eine Richtlinie ist, zeigt die Einstellungen-App «Einige Einstellungen werden von Ihrer Organisation verwaltet».',
    ajCopilotNombre: 'Windows Copilot entfernen',
    ajCopilotDetalle:
      'Wendet die Richtlinie an, die Windows Copilot (den integrierten KI-Assistenten) systemweit deaktiviert. Begrenzte Wirkung auf neueren Builds (24H2/25H2): dort wird die Copilot-App separat deinstalliert.',
    ajCopilotRiesgo:
      'Kein Risiko; entfernt nur die Copilot-Schaltfläche und das Panel. Mit «Rückgängig» umkehrbar.',
    ajRecallNombre: 'Recall-Analyse deaktivieren',
    ajRecallDetalle:
      'Wendet DisableAIDataAnalysis an: Windows analysiert keine Snapshots mehr für Recall. Die Komponente wird nicht entfernt.',
    ajRecallRiesgo:
      'Kein Risiko; eine KI-Funktion, die Ihre Aktivität aufzeichnet, sammelt nicht mehr. Umkehrbar.',
    ajBusquedaWebNombre: 'Keine Websuche im Startmenü',
    ajBusquedaWebDetalle:
      'Wendet die Richtlinie an, die Web- und Bing-Vorschläge aus dem Suchfeld des Startmenüs entfernt.',
    ajBusquedaWebRiesgo:
      'Kein Risiko; die lokale Suche bleibt, nur die Webabfrage entfällt. Umkehrbar.',
    ajWidgetsNombre: 'Widgets und Neuigkeiten deaktivieren',
    ajWidgetsDetalle:
      'Wendet AllowNewsAndInterests=0 an: blendet das Widgets-Board und «Neuigkeiten und interessante Themen» aus der Taskleiste aus.',
    ajWidgetsRiesgo: 'Kein Risiko; entfernt nur dieses Board. Mit «Rückgängig» umkehrbar.',
    ajEdgeTelemetriaNombre: 'Edge-Telemetrie auf das Minimum',
    ajEdgeTelemetriaDetalle:
      'Wendet Edge-Richtlinien an: deaktiviert Metrikübermittlung, diagnosebasierte Personalisierung und Empfehlungen.',
    ajEdgeTelemetriaRiesgo:
      'Kein Risiko; SmartScreen und die Browsersicherheit bleiben unberührt. Umkehrbar.',
    ajArranqueRapidoNombre: 'Schnellstart deaktivieren',
    ajArranqueRapidoDetalle:
      'Setzt HiberbootEnabled auf 0. Windows fährt vollständig herunter, statt den Kernel zu hibernieren; der Start dauert etwas länger, ist aber sauberer, ohne die Hibernation anzutasten.',
    ajArranqueRapidoRiesgo:
      'Kein Risiko; behebt oft unvollständiges Herunterfahren und Probleme nach Updates. Mit «Rückgängig» umkehrbar.',
    ajHibernacionNombre: 'Ruhezustand deaktivieren',
    ajHibernacionDetalle:
      'Führt «powercfg /hibernate off» aus: gibt hiberfil.sys (mehrere GB) frei und entfernt die Option «Ruhezustand». Das deaktiviert auch den Schnellstart.',
    ajHibernacionRiesgo:
      'Auf einem Laptop gibt es ohne Ruhezustand keinen hybriden Standbymodus: Wenn der Akku im Standby leer wird, gehen ungespeicherte Daten verloren. Mit «Rückgängig» umkehrbar.',
    ajEnergiaNombre: 'Energiesparplan „Höchstleistung“',
    ajEnergiaDetalle:
      'Aktiviert den Energiesparplan „Höchstleistung“, um eine Drosselung bei Kompiliervorgängen und Diensten zu vermeiden.',
    ajEnergiaRiesgo:
      'Auf einem Notebook wird mehr Akku verbraucht; Sie können zum vorherigen Plan zurückkehren.',
    ajAppsFondoNombre: 'Apps im Hintergrund',
    ajAppsFondoDetalle:
      'Verhindert, dass Store-Apps in Ihrem Konto im Hintergrund laufen (unter Windows 11 begrenzte Wirkung, da dort pro App verwaltet).',
    ajAppsFondoRiesgo: 'Kein Risiko; jede App funktioniert beim Öffnen.',
    ajAnunciosBloqueoNombre: 'Werbung im Sperrbildschirm',
    ajAnunciosBloqueoDetalle:
      'Entfernt Fakten, Tipps und Werbung von Windows-Spotlight aus dem Sperrbildschirm.',
    ajAnunciosBloqueoRiesgo: 'Kein Risiko; es wird keine Werbung mehr angezeigt.',
    ajGrabacionNombre: 'Hintergrundaufnahme (Game Bar)',
    ajGrabacionDetalle:
      'Deaktiviert die Hintergrundaufnahme der Game Bar (Xbox DVR), die CPU und Datenträger belastet.',
    ajGrabacionRiesgo: 'Kein Risiko; Sie können weiterhin manuell aufnehmen.',
    ajExtensionesNombre: 'Dateierweiterungen anzeigen',
    ajExtensionesDetalle: 'Zeigt die Erweiterung aller Dateien (.exe, .txt…) im Explorer an.',
    ajExtensionesRiesgo: 'Kein Risiko; hilft, Dateien zu erkennen und Täuschungen zu vermeiden.',
    crearPuntoEtiqueta: 'Vor dem Anwenden einen Wiederherstellungspunkt erstellen',
    crearPuntoNota:
      'Windows fragt zweimal nach der Berechtigung: einmal für den Wiederherstellungspunkt und einmal zum Anwenden der Änderungen.',
    bateriaNota:
      '„Höchstleistung“ wurde nicht angehakt, um den Akku zu schonen; haken Sie es an, wenn der Computer am Stromnetz hängt.',
    puntoRecienteTitulo: 'Es gibt bereits einen aktuellen Wiederherstellungspunkt',
    puntoRecienteMsg:
      'Windows hat in den letzten 24 Stunden bereits einen Wiederherstellungspunkt erstellt und erstellt so schnell keinen weiteren. Sie können die Änderungen mit dem aktuellen Punkt anwenden.',
    puntoUsarlo: 'Damit anwenden',
    puntoApagadaTitulo: 'Der Computerschutz ist deaktiviert',
    puntoApagadaMsg:
      'Es kann kein Wiederherstellungspunkt erstellt werden, da der Computerschutz deaktiviert ist. Sie können ihn selbst in Windows aktivieren oder die Änderungen ohne Punkt anwenden.',
    puntoFalloTitulo: 'Der Wiederherstellungspunkt konnte nicht erstellt werden',
    puntoFalloMsg:
      'Windows konnte den Wiederherstellungspunkt nicht erstellen. Sie können es später erneut versuchen oder die Änderungen ohne Punkt anwenden.',
    aplicarSinPunto: 'Ohne Punkt anwenden',
  },
  inicio: {
    titulo: 'Autostart-Programme',
    intro:
      'Welche Programme mit Windows in Ihrem Konto starten. Ein Programm zu deaktivieren deinstalliert oder löscht nichts: Windows startet es einfach nicht mehr, und „Rückgängig“ stellt es wie zuvor wieder her.',
    guiaTitulo: 'So funktioniert es und was NICHT angetastet wird',
    guia1:
      'Sie sehen die Autostart-Programme IHRES Kontos (nicht die des gesamten Computers). Mit dem Schalter deaktivieren Sie ein Programm oder schalten es wieder ein.',
    guia2:
      'Es sind keine Administratorrechte nötig: Nur der Autostart-Zustand Ihres eigenen Benutzerkontos wird geändert.',
    guia3:
      'Das Programm und seine Verknüpfung werden nie gelöscht: Es wird nur markiert, ob Windows es starten soll – genau wie im Task-Manager.',
    guia4: '„Rückgängig“ stellt genau den Zustand vor Ihrer letzten Änderung wieder her.',
    guia5:
      'Sicherheitseinträge (Virenschutz, Windows-Sicherheit) können nicht deaktiviert werden. Gerätetreiber (Audio, Tasten, Touchpad) werden mit einem Hinweis angezeigt.',
    cargando: 'Autostart-Programme werden gelesen …',
    vacio: 'In Ihrem Konto gibt es keine Autostart-Programme.',
    ubicRun: 'Konto (Registrierung)',
    ubicRun32: 'Konto (Registrierung, 32 Bit)',
    ubicCarpeta: 'Autostart-Ordner',
    estadoHabilitado: 'Aktiviert',
    estadoDeshabilitado: 'Deaktiviert',
    etiquetaSeguridad: 'Sicherheit',
    etiquetaControlador: 'Treiber',
    avisoSeguridad: 'Sicherheitseintrag: kann nicht deaktiviert werden.',
    avisoOem:
      'Dies ist ein Gerätetreiber; ihn zu deaktivieren kann Audio, Tasten oder das Touchpad beeinträchtigen.',
    necesitaAdmin: 'Erfordert Administrator',
    deshabilitar: 'Deaktivieren',
    habilitar: 'Aktivieren',
    deshacer: 'Rückgängig',
    recargar: 'Aktualisieren',
    deshacerTitulo: 'Letzte Änderung rückgängig machen',
    deshacerMensaje: 'Der vorherige Autostart-Zustand dieser Einträge wird wiederhergestellt:',
    deshacerNada: 'Es gibt keine Änderung zum Rückgängigmachen.',
    hechoOk: 'Änderungen übernommen.',
    deshechoOk: 'Der vorherige Zustand wurde wiederhergestellt.',
    omitidosNota:
      'Einträge, die nicht mehr existieren, bereits so waren oder Sicherheitseinträge sind, wurden übersprungen.',
    aislado: 'In der isolierten Umgebung sind die Autostart-Programme schreibgeschützt.',
    error: 'Der Vorgang konnte nicht abgeschlossen werden.',
  },
  apps: {
    titulo: 'Windows-Apps',
    intro:
      'Deinstallieren Sie Microsoft-Store-Apps, die Sie nicht nutzen (etwa Copilot), aus Ihrem Konto. Betrifft nur Ihren Benutzer und benötigt kein Administratorrecht. Achtung: Es gibt kein Rückgängig; zum Wiederherstellen aus dem Microsoft Store neu installieren.',
    guiaTitulo: 'So funktioniert es und was NICHT angetastet wird',
    guia1:
      'Haken Sie die Apps an, die Sie entfernen möchten, und klicken Sie auf «Deinstallieren». Alles beginnt ohne Haken.',
    guia2:
      'Betrifft nur IHREN Benutzer (nicht den ganzen Rechner) und verlangt KEIN Administratorrecht.',
    guia3:
      'Es werden nur bekannte Microsoft-Store-Apps angeboten. Niemals der Store selbst, der Browser, Systemkomponenten oder etwas, das Windows als nicht entfernbar markiert.',
    guia4:
      'Es gibt KEIN automatisches Rückgängig: Um eine App zurückzuholen, installieren Sie sie aus dem Microsoft Store neu (ein Link ist vorhanden, wenn bekannt).',
    guia5:
      'Es entfernt nur die Kopie IHRES Kontos: andere Konten, das System und die Sicherheit bleiben unberührt.',
    cargando: 'Installierte Apps werden gelesen…',
    vacio: 'Keine der aufgeführten Apps ist in Ihrem Konto installiert.',
    desinstalar: 'Deinstallieren',
    recargar: 'Aktualisieren',
    reinstalar: 'Aus dem Microsoft Store neu installieren',
    buscarTienda: 'Im Microsoft Store suchen',
    hechoOk: 'Apps deinstalliert.',
    fallidasNota: 'Einige konnten nicht deinstalliert werden.',
    aislado: 'In der isolierten Umgebung sind die Apps schreibgeschützt.',
    error: 'Der Vorgang konnte nicht abgeschlossen werden.',
    ningunaSel: 'Haken Sie mindestens eine App an.',
  },
  fichaApps: {
    nombre: 'Windows-Apps',
    descripcion: 'Deinstallieren Sie ungenutzte Store-Apps aus Ihrem Konto, etwa Copilot.',
  },
  servidoresDns: {
    titulo: 'DNS-Server',
    intro:
      'Stellen Sie den DNS-Server Ihres Computers auf einen bekannten um (Cloudflare, Google oder Quad9) oder lassen Sie ihn automatisch. Wählen Sie einen Anbieter und die Netzwerkverbindungen dafür. Mit «Rückgängig» kehren Sie zurück.',
    guiaTitulo: 'So funktioniert es und was es nicht anfasst',
    guia1:
      'Wählen Sie einen DNS-Anbieter und haken Sie die gewünschten Netzwerkverbindungen an, dann «Anwenden».',
    guia2:
      'DNS ist wie das Adressbuch des Internets: Es übersetzt Namen (beispiel.com) in Adressen. Ein Wechsel kann das Surfen schneller oder privater machen.',
    guia3:
      'Es werden nur bekannte Anbieter und ihre festen Adressen angeboten: Sie geben nie eine Adresse von Hand ein. Es erscheinen nur echte, aktive Verbindungen, nie ein VPN oder virtueller Adapter.',
    guia4:
      '«Automatisch (DHCP)» gibt den DNS Ihres Routers zurück. «Rückgängig» stellt genau das wieder her, was vor der letzten Änderung da war.',
    guia5:
      'Die Änderung verlangt in einem Windows-Fenster Administratorrechte. Der vorherige Zustand wird zuerst gespeichert, damit er rückgängig gemacht werden kann.',
    cargando: 'Netzwerkverbindungen werden gelesen…',
    vacio: 'Es gibt keine aktiven physischen Netzwerkverbindungen.',
    proveedor: 'DNS-Anbieter',
    interfaces: 'Netzwerkverbindungen',
    actual: 'Aktuell:',
    personalizado: 'benutzerdefiniert',
    aplicar: 'Anwenden',
    deshacer: 'Rückgängig',
    recargar: 'Aktualisieren',
    hechoOk: 'DNS-Server geändert.',
    deshechoOk: 'DNS auf den vorherigen Zustand zurückgesetzt.',
    aislado: 'In der isolierten Umgebung sind DNS-Server schreibgeschützt.',
    fallo: 'Die Änderung konnte nicht abgeschlossen werden.',
    sinProveedor: 'Wählen Sie einen DNS-Anbieter.',
    ningunaSel: 'Haken Sie mindestens eine Netzwerkverbindung an.',
    accesoAConsulta: 'DNS einer Domain abfragen',
    accesoDesdeConsulta: 'DNS-Server des Computers ändern',
  },
  ficha: {
    nombre: 'Windows optimieren',
    descripcion:
      'Umkehrbare Einstellungen für Datenschutz, Leistung und Dienste, mit „Rückgängig“.',
  },
  fichaInicio: {
    nombre: 'Autostart-Programme',
    descripcion: 'Deaktivieren Sie umkehrbar, was mit Windows in Ihrem Konto startet.',
  },
  fichaServidoresDns: {
    nombre: 'DNS-Server',
    descripcion:
      'Ändern Sie den DNS des Computers auf Cloudflare, Google oder Quad9, oder lassen Sie ihn automatisch.',
  },
};
