import type { TextosP11d } from './es';

/** P11 (de). Misma forma que `es.ts`. */
export const p11dDe: TextosP11d = {
  git: {
    pestana: 'Neuigkeiten',
    boton: (n: number): string => `Neuigkeiten (${n})`,
    botonAyuda:
      'Neue Commits im Remote und, mit verbundenem GitHub, neue Issues, Pull Requests und Kommentare.',
    descripcion:
      'Was es im Remote dieses Projekts Neues gibt. In Ihrem Ordner ändert sich nichts, bis Sie auf „Änderungen holen“ klicken.',
    commitsTitulo: (rama: string): string => `Neue Commits in ${rama}`,
    commitsNinguno: 'Im Remote gibt es keine neuen Commits.',
    sinRevisar:
      'Das Remote dieses Projekts wurde noch nicht abgefragt. Klicken Sie auf „Aktualisieren“, um es jetzt zu prüfen.',
    sinRemoto: 'Dieser Branch folgt keinem Remote-Branch: Es gibt nichts zu holen.',
    errorRemoto:
      'Das Remote konnte nicht abgefragt werden. Prüfen Sie die Verbindung und ob Git Zugriff auf das Repository hat (testen Sie „git fetch“ im Terminal) und klicken Sie auf „Aktualisieren“.',
    yMas: (n: number): string => `…und ${n} weitere.`,
    traer: 'Änderungen holen',
    consultado: (fecha: string): string => `Abgefragt: ${fecha}`,
    actualizar: 'Aktualisieren',
    githubTitulo: 'Auf GitHub',
    githubNinguna: 'Es gibt keine neuen Issues, Pull Requests oder Kommentare.',
    githubSinSesion:
      'Verbinden Sie Ihr GitHub-Konto, um hier neue Issues, Pull Requests und Kommentare dieses Repositorys zu sehen.',
    githubError:
      'GitHub konnte nicht abgefragt werden. Prüfen Sie die Verbindung und ob Ihr Konto Zugriff auf dieses Repository hat, und klicken Sie auf „Aktualisieren“.',
    githubLimite:
      'GitHub hat darum gebeten, vor der nächsten Abfrage zu warten. Es wird der letzte bekannte Stand gezeigt; versuchen Sie es später erneut.',
    githubNota:
      'Nur Lesen: „Als gelesen markieren“ wird auf diesem Computer gespeichert, nicht auf GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull Request',
    tipoComentario: 'Kommentar',
    abrir: 'Öffnen',
    marcarLeido: 'Als gelesen markieren',
    marcarTodo: 'Alle als gelesen markieren',
    nuevo: 'Neu',
    errorAccion: 'Die Aktion konnte nicht abgeschlossen werden',
    ajustesIndice: 'Verlauf, Git und E-Mail',
  },
  remoto: {
    canalEtiqueta: 'Kanal der Fernsteuerung',
    telegramResumen:
      'Kostenlos. Sie brauchen ein Telegram-Konto und einen mit @BotFather erstellten Bot (etwa zwei Minuten). Damit erhalten Sie Hinweise und geben Befehle aus Ihrem Chat.',
    whatsappResumen:
      'Nur Hinweise. Verwendet die offizielle API von Meta (WhatsApp Cloud API): Sie brauchen ein Meta-Entwicklerkonto, und Meta berechnet jeden zugestellten Hinweis.',
    necesitaTitulo: 'Was Sie brauchen',
    necesita1:
      'Ein Meta-Entwicklerkonto und eine App mit dem Produkt WhatsApp. Beides anzulegen ist kostenlos.',
    necesita2:
      'Eine Unternehmensnummer. Meta stellt eine kostenlose Testnummer bereit, die nur an von Ihnen freigegebene Nummern schreibt (höchstens fünf). Für den Dauerbetrieb registrieren Sie eine eigene Nummer, die nicht in der WhatsApp-App verwendet wird.',
    necesita3: 'Ein dauerhaftes Zugriffstoken und eine von Meta genehmigte Nachrichtenvorlage.',
    cuestaTitulo: 'Was es kostet',
    cuesta1:
      'Meta berechnet jede zugestellte Nachricht je nach Land der Empfängernummer. Prüfen Sie den aktuellen Tarif, bevor Sie die Hinweise einschalten.',
    cuesta2:
      'WolfCore Dev berechnet nichts und nutzt keine Zwischenstellen: Die Nachrichten gehen von Ihrem Computer an Meta. Damit es nicht teuer wird, werden höchstens zehn Hinweise pro Stunde gesendet.',
    verTarifas: 'Tarife von Meta ansehen',
    soloAvisos:
      'Über WhatsApp werden nur Hinweise gesendet. Befehle zu empfangen würde einen im Internet erreichbaren Server erfordern; für Befehle vom Telefon nutzen Sie Telegram. Es werden keine Programme verwendet, die WhatsApp Web automatisieren: Meta sperrt Nummern, die das tun.',
    asistenteTitulo: 'WhatsApp-Hinweise einrichten',
    p1Titulo: 'App bei Meta erstellen und Kennungen kopieren',
    p1Texto:
      'Erstellen Sie in Meta for Developers eine App und fügen Sie das Produkt WhatsApp hinzu. Unter „API-Einrichtung“ sehen Sie die Kennung der Telefonnummer und die des WhatsApp-Business-Kontos: Kopieren Sie beide hierher (nur Ziffern; es ist nicht die Telefonnummer).',
    abrirMeta: 'Meta for Developers öffnen',
    idNumero: 'Kennung der Telefonnummer',
    idCuenta: 'Kennung des WhatsApp-Business-Kontos',
    p2Titulo: 'Zugriffstoken einfügen',
    p2Texto:
      'Das temporäre Token im Dashboard läuft nach wenigen Stunden ab. Für dauerhafte Hinweise legen Sie in den Unternehmenseinstellungen einen Systemnutzer an und erzeugen ein dauerhaftes Token mit den Berechtigungen whatsapp_business_messaging und whatsapp_business_management.',
    token: 'Zugriffstoken',
    tokenGuardado: (final: string): string =>
      `Token gespeichert (endet auf ${final}). Es wird verschlüsselt auf diesem Computer gespeichert.`,
    guardarComprobar: 'Speichern und prüfen',
    numeroVerificado: (telefono: string, nombre: string): string =>
      `Meta erkennt sie: ${telefono} · ${nombre}`,
    borrarToken: 'Token löschen',
    borrarTokenTexto:
      'Das WhatsApp-Token von diesem Computer löschen? Die WhatsApp-Hinweise werden ausgeschaltet.',
    p3Titulo: 'Ihre WhatsApp-Nummer angeben',
    p3Texto:
      'Das ist die Nummer, die die Hinweise erhält, mit Ländervorwahl (zum Beispiel 57 300 123 4567). Wenn Sie die Testnummer von Meta verwenden, fügen Sie Ihre Nummer zuerst im API-Dashboard zur Empfängerliste hinzu.',
    destino: 'Nummer, die die Hinweise erhält',
    p4Titulo: 'Testnachricht senden',
    p4Texto:
      'Gesendet wird die Vorlage „hello_world“, die Meta mit jedem Konto anlegt. Kommt sie an, stimmen Token, Kennungen und Ihre Nummer.',
    probar: 'Testnachricht senden',
    probarTitulo: 'Testnachricht senden?',
    probarTexto: (numero: string): string =>
      `Es wird eine echte WhatsApp-Nachricht an ${numero} gesendet. Meta kann sie nach seinem Tarif berechnen.`,
    enviado: 'Nachricht gesendet. Sehen Sie in WhatsApp nach.',
    p5Titulo: 'Vorlage für Hinweise erstellen',
    p5Texto:
      'Meta erlaubt Hinweise nur mit genehmigten Vorlagen (freie Nachrichten gehen nur in den 24 Stunden, nachdem Sie der Nummer geschrieben haben). Erstellen Sie diese im WhatsApp Manager › Nachrichtenvorlagen mit der Kategorie „Dienstprogramm“. Die Prüfung dauert meist Minuten, höchstens einen Tag.',
    plantillaNombre: 'Name der Vorlage',
    plantillaIdioma: 'Sprachcode (es, de, en_US…)',
    plantillaCuerpoTitulo: 'Text der Vorlage (unverändert kopieren)',
    plantillaCuerpo:
      'Hinweis von WolfCore Dev: {{1}}. Details: {{2}}. Von Ihrem Computer gesendet.',
    plantillaEjemplos:
      'Beispielwerte für die Variablen: {{1}} „Dienst gestoppt“ und {{2}} „Nginx wurde beendet“.',
    comprobarPlantilla: 'Vorlage speichern und prüfen',
    probarPlantilla: 'Mit dieser Vorlage testen',
    estadoAprobada: 'Von Meta genehmigt.',
    estadoPendiente: 'In Prüfung: Prüfen Sie in einigen Minuten erneut.',
    estadoRechazada:
      'Meta hat sie abgelehnt oder pausiert: Sehen Sie den Grund im WhatsApp Manager nach, korrigieren Sie sie und prüfen Sie erneut.',
    estadoOtroIdioma:
      'Sie existiert, aber mit einem anderen Sprachcode: Geben Sie hier denselben ein wie beim Erstellen.',
    estadoNoExiste:
      'In diesem Konto gibt es keine Vorlage mit diesem Namen: Erstellen Sie sie mit dem genauen Namen und prüfen Sie erneut.',
    ejemploTitulo: 'Testnachricht',
    ejemploCuerpo: 'Wenn Sie das lesen, funktionieren die WhatsApp-Hinweise',
    p6Titulo: 'Hinweise einschalten und auswählen',
    p6Texto:
      'Jeder markierte Hinweis wird mit Ihrer Vorlage gesendet: höchstens einer pro Minute aus derselben Quelle und zehn pro Stunde.',
    activar: 'Hinweise über WhatsApp senden',
    ultimoBien: (fecha: string): string => `Letzter Versand: ${fecha}. Meta hat ihn angenommen.`,
    ultimoMal: (fecha: string, motivo: string): string =>
      `Letzter Versand: ${fecha}. Fehlgeschlagen: ${motivo}`,
    omitidos: (n: number): string =>
      `${n} Hinweise wurden wegen des Häufigkeitslimits nicht gesendet.`,
    desvincular: 'WhatsApp entfernen',
    desvincularTexto:
      'Das Token und alle WhatsApp-Einstellungen von diesem Computer löschen? Bei Meta ändert sich nichts.',
  },
  ia: {
    avisoGratis:
      'Kostenlose Angebote haben Limits, die sich oft ändern, und manche Anbieter verwenden, was Sie senden, um ihre Modelle zu verbessern. Senden Sie über ein kostenloses Angebot keine Schlüssel, personenbezogenen Daten oder privaten Code. Verwenden Sie immer Ihren eigenen Schlüssel: Dienste, die Schlüssel anderer Personen verteilen, sind nicht vertrauenswürdig und werden hier nicht angeboten.',
    entrena: 'Das kostenlose Angebot kann verwenden, was Sie senden, um die Modelle zu verbessern.',
    freeTexto:
      'Open-Source-Programm (FreeLLMAPI), das Sie auf Ihrem Computer installieren; es bündelt die kostenlosen Angebote mehrerer Anbieter unter einer Adresse. Sie tragen Ihre eigenen Schlüssel ein; fremde Schlüssel werden nicht verwendet. Fügen Sie als Schlüssel den einheitlichen Schlüssel ein, den das Programm anzeigt.',
    freeAviso:
      'Für persönliche Tests gedacht: Jeder Anbieter behält seine Limits und seine Bedingungen zur Datennutzung. Es muss auf Ihrem Computer laufen, damit es antwortet.',
    freeRepositorio: 'Repository und Installation ansehen',
    enSuEquipo: 'Auf Ihrem Computer',
  },
  codigos: {
    'whatsapp.argumento_invalido':
      'Ungültiger Wert: {campo}. Prüfen Sie ihn und versuchen Sie es erneut.',
    'whatsapp.token_invalido':
      'Dieser Text sieht nicht wie ein Meta-Zugriffstoken aus. Kopieren Sie es vollständig aus dem App-Dashboard, ohne Leerzeichen.',
    'whatsapp.token_rechazado':
      'Meta hat das Token abgelehnt: Es ist abgelaufen oder wurde widerrufen. Erzeugen Sie ein neues (am besten ein dauerhaftes eines Systemnutzers) und fügen Sie es in Schritt 2 ein.',
    'whatsapp.sin_permiso':
      'Das Token hat keine Berechtigung für diese Nummer. Geben Sie ihm die Berechtigungen whatsapp_business_messaging und whatsapp_business_management und weisen Sie das WhatsApp-Konto dem Systemnutzer zu.',
    'whatsapp.destino_no_permitido':
      'Meta erlaubt keine Nachrichten an diese Nummer. Fügen Sie sie bei der Testnummer zuerst im API-Dashboard zur Empfängerliste hinzu.',
    'whatsapp.plantilla':
      'Meta akzeptiert die Vorlage nicht: Sie existiert nicht mit diesem Namen und dieser Sprache, ist nicht genehmigt oder ihre Variablen passen nicht. Prüfen Sie sie in Schritt 5.',
    'whatsapp.limite':
      'Meta hat den Versand vorerst begrenzt. Warten Sie einige Minuten, bevor Sie es erneut versuchen.',
    'whatsapp.no_entregable':
      'Die Nachricht konnte nicht zugestellt werden. Prüfen Sie, ob die Nummer WhatsApp hat und die Ländervorwahl enthält.',
    'whatsapp.pago':
      'Meta verlangt eine gültige Zahlungsmethode im WhatsApp-Business-Konto. Fügen Sie sie in den Unternehmenseinstellungen hinzu.',
    'whatsapp.dato_rechazado':
      'Meta hat einen Wert abgelehnt. Prüfen Sie die Kennungen aus Schritt 1 und die Zielnummer.',
    'whatsapp.fallo':
      'Meta hat mit einem Fehler geantwortet (Code {estado}). Versuchen Sie es später erneut.',
    'whatsapp.sin_red':
      'Keine Verbindung zu Meta. Prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.',
    'whatsapp.sin_confirmar': 'Bestätigen Sie die Aktion im Dialog, bevor Sie fortfahren.',
    'whatsapp.incompleto':
      'Die Einrichtung ist unvollständig: Schließen Sie die vorherigen Schritte des Assistenten ab (Kennung, Token und Zielnummer).',
  },
};
