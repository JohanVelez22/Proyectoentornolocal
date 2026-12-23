import type { TextosR20 } from './es';

export const r20De: TextosR20 = {
  pin: {
    recTitulo: 'Wiederherstellungscode',
    recTexto:
      'Bewahren Sie ihn außerhalb dieses Computers auf: auf Papier oder im Passwortmanager. Er wird nur einmal angezeigt und erlaubt eine neue PIN, falls Sie die aktuelle vergessen.',
    recGuardado: 'Ich habe ihn gesichert',
    recHay: 'Sie haben einen gespeicherten Wiederherstellungscode.',
    recFalta: 'Sie haben noch keinen Wiederherstellungscode.',
    recCrear: 'Neuen Code erstellen',
    recCrearTexto: 'Der bisherige Code gilt dann nicht mehr. Geben Sie Ihre aktuelle PIN ein.',
    olvidoAyuda:
      'Zurücksetzen nur an diesem Computer und mit einem Nachweis, dass Sie es sind. Ihre Chats werden benachrichtigt.',
    como: 'So weisen Sie sich aus',
    porCodigo: 'Wiederherstellungscode',
    porCorreo: 'Code per E-Mail',
    porEspera: '24 Stunden warten',
    esperaTexto:
      'Ohne Code und E-Mail können Sie eine Wartezeit von 24 Stunden anfordern. Ihre Chats werden benachrichtigt und können sie mit /cancelar_espera abbrechen, falls jemand anderes sie angefordert hat. Danach können Sie eine neue PIN erstellen; die Fernaktionen sind dann ausgeschaltet.',
    esperaPedir: 'Wartezeit starten',
    esperaCancelar: 'Wartezeit abbrechen',
    esperaHasta: 'Sie können ab {fecha} eine neue PIN erstellen.',
    esperaLista: 'Die Wartezeit ist vorbei: Sie können jetzt eine neue PIN erstellen.',
    correoPin: 'Geben Sie Ihre aktuelle PIN ein, um die E-Mail zu verknüpfen.',
    correoCuales:
      'Der Code kann an jede Adresse gehen, auch Outlook oder Hotmail. Zum Senden eignet sich Gmail mit einem App-Passwort; Microsoft erlaubt das Senden mit Passwort über Outlook und Hotmail nicht mehr.',
    quitarCorreoTexto:
      'Wenn Sie die PIN vergessen, können Sie sie nur mit dem Wiederherstellungscode oder nach 24 Stunden Wartezeit zurücksetzen.',
    sinProveedorGuia:
      'Um Ihnen den Code zu senden, braucht die App ein Konto, das E-Mails verschickt. Am einfachsten ist Ihr Gmail: in einer Minute eingerichtet. Der Code kann an jede Adresse gehen, auch an Outlook oder Hotmail.',
    configurarGmail: 'Mit Gmail einrichten',
  },
  gmail: {
    titulo: 'So senden Sie mit Ihrem Gmail',
    paso1:
      'Aktivieren Sie die Bestätigung in zwei Schritten für Ihr Google-Konto, falls noch nicht geschehen.',
    paso2:
      'Erstellen Sie ein App-Passwort (16 Buchstaben). Es ist nicht Ihr Kontopasswort und lässt sich jederzeit löschen.',
    paso3:
      'Geben Sie unten Ihre Gmail-Adresse als Benutzer ein und fügen Sie das App-Passwort ein. Der Absender wird automatisch ausgefüllt.',
    boton: 'App-Passwort erstellen',
  },
  comandos: {
    proyectos: 'Ihre Projekte und ob sie laufen',
    cancelar_espera: 'Bricht eine 24-stündige Wartezeit zum Zurücksetzen der PIN ab',
    git: 'Branch, nicht committete Änderungen und letzte Commits',
    captura: 'Ein Bild vom Bildschirm dieses Computers',
    tunel: 'Öffentlichen Link eines Projekts öffnen oder schließen',
    compartidas: 'Diese Befehle, die Berechtigungen und die PIN gelten auch für WhatsApp.',
  },
  wa: {
    resumen:
      'Erhalten Sie Hinweise und schreiben Sie Ihrem Computer über WhatsApp. Es gibt zwei Wege: WAHA, verknüpft per QR-Code, und den offiziellen Weg von Meta.',
    titulo: 'Über WhatsApp chatten',
    texto:
      'Fragen Sie dasselbe wie über Telegram: Status der Dienste, Projekte, Bildschirmfotos, öffentliche Links, Git-Änderungen und Fragen an Zen-Pas, auch als Sprachnachricht. Es gelten dieselbe PIN und dieselben Berechtigungen.',
    permisos: 'Berechtigungen und PIN',
    via: 'Verbindungsweg',
    viaWaha: 'QR-Code (WAHA)',
    viaMeta: 'Offiziell von Meta',
    wahaTexto:
      'Kostenlos und ohne Meta-Konto. WAHA ist quelloffen, läuft in einem Docker- oder Podman-Container auf diesem Computer und wird wie WhatsApp Web verknüpft.',
    wahaRiesgo:
      'WAHA ist kein offizieller Weg von Meta: WhatsApp könnte die Nummer sperren. Mit den Schutzmaßnahmen der App ist das Risiko gering: Sie antwortet nur Ihrer Nummer, schreibt nie zuerst oder an andere, verschickt keine Massennachrichten und antwortet im menschlichen Tempo (als gelesen markieren, „schreibt…“ anzeigen, Antworten zeitlich verteilen). Am sichersten ist eine zweite Nummer.',
    metaTexto:
      'Kein Risiko für Ihre Nummer. Nötig sind die Schritte 1 und 2 des Hinweis-Assistenten weiter unten und das App Secret. Meta erlaubt Antworten nur innerhalb von 24 Stunden nach Ihrer letzten Nachricht.',
    telefono: 'Ihre WhatsApp-Nummer',
    telefonoAyuda:
      'Mit Ländervorwahl (zum Beispiel 57 300 123 4567). Die App antwortet nur dieser Nummer.',
    motor: 'Container mit',
    tunel: 'Öffentlicher Link mit',
    encender: 'Einschalten',
    apagar: 'Ausschalten',
    encenderTitulo: 'WhatsApp-Chat einschalten?',
    encenderBaja:
      'WAHA wird heruntergeladen (etwa {mb} MB, nur beim ersten Mal) und auf diesem Computer gestartet.',
    encenderWaha: 'WAHA wird auf diesem Computer gestartet.',
    encenderMeta:
      'Es wird ein öffentlicher Link geöffnet, der nur von Meta signierte Nachrichten annimmt.',
    fases: {
      apagado: 'Ausgeschaltet',
      descargando: 'WAHA wird heruntergeladen…',
      arrancando: 'Wird gestartet…',
      qr: 'Warten auf das Scannen des Codes',
      telefono: 'Bestätigen Sie die Verknüpfung auf Ihrem Telefon',
      conectado: 'Verbunden',
      tunel: 'Link wird geöffnet…',
      registrando: 'Adresse wird an Meta gesendet…',
      error: 'Verbindung nicht möglich',
    },
    qrTexto:
      'Öffnen Sie auf dem Telefon WhatsApp › Verknüpfte Geräte › Gerät hinzufügen und scannen Sie diesen Code. Er ändert sich alle paar Sekunden.',
    qrAlt: 'QR-Code zum Verknüpfen von WhatsApp',
    otroQr: 'Neuen Code erzeugen',
    vinculadoOtro: 'Verknüpft: +{numero}. Senden Sie /ayuda von Ihrem WhatsApp an diese Nummer.',
    vinculadoPropio:
      'Ihre eigene Nummer ist verknüpft: Schreiben Sie /ayuda in den Chat mit sich selbst.',
    listoMeta: 'Senden Sie /ayuda an die Nummer Ihres Meta-Kontos.',
    secreto: 'App Secret von Meta',
    secretoAyuda:
      'In Ihrer Meta-App: Einstellungen › Allgemeines › App Secret (App-Geheimcode). Damit wird geprüft, dass jede Nachricht von Meta stammt. Es wird verschlüsselt gespeichert.',
    secretoHay: 'App Secret gespeichert.',
    webhookTexto:
      'Nur beim ersten Mal: Öffnen Sie bei Meta WhatsApp › Konfiguration, fügen Sie diese zwei Werte ein, klicken Sie auf „Überprüfen und speichern“ und aktivieren Sie das Feld „messages“.',
    url: 'Callback-URL',
    verificacion: 'Verifizierungstoken',
    webhookBien: 'Meta liefert die Nachrichten bereits.',
    avisos: 'Auch die Hinweise der App an diesen Chat senden',
    desvincular: 'Verknüpfung aufheben',
    desvincularTitulo: 'WhatsApp-Verknüpfung aufheben?',
    desvincularTexto:
      'Die Sitzung wird beendet und das zu diesem Chat Gespeicherte von diesem Computer gelöscht.',
  },
  salir: {
    detalle: 'Wenn sie weiterlaufen, funktionieren Ihre Projekte auch bei geschlossener App.',
  },
  aislado: {
    titulo: 'Isolierte Umgebung',
    texto:
      'Öffnet eine Konsole in einem Wegwerf-Container: Er sieht den Projektordner nur lesend, hat keine Verbindung und wird beim Verlassen gelöscht. Fügen Sie diesen Befehl ins Terminal ein.',
    nota: 'Er isoliert weniger als eine virtuelle Maschine, weil er den Systemkern mitbenutzt. Für Programme, denen Sie nicht trauen, nutzen Sie Werkzeuge › Virtuelle Maschinen.',
    requiere: 'Benötigt Docker oder Podman.',
  },
  codigos: {
    'telegram.prueba_requerida':
      'Für eine neue PIN brauchen Sie den Wiederherstellungscode, den Code aus der E-Mail oder die abgelaufene 24-Stunden-Wartezeit.',
    'telegram.recuperacion_incorrecta':
      'Der Wiederherstellungscode ist nicht richtig. Prüfen Sie jeden Buchstaben und jede Zahl.',
    'whatsapp.waha_fallo':
      'WAHA hat nicht geantwortet oder konnte nicht verknüpft werden. Prüfen Sie, ob Docker oder Podman läuft, und klicken Sie auf „Einschalten“.',
    'whatsapp.waha_puerto':
      'Für WAHA ist kein Port frei. Schließen Sie ein Programm und versuchen Sie es erneut.',
    'whatsapp.secreto_invalido':
      'Das App Secret ist ungültig: Es hat 32 Zeichen, Zahlen und Buchstaben von a bis f.',
    'whatsapp.webhook_rechazado':
      'Meta hat die Adresse nicht angenommen. Prüfen Sie das App Secret und die Rechte des Tokens und schalten Sie erneut ein.',
  },
};
