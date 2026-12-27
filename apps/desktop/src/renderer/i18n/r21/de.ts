import type { TextosR21 } from './es';

export const r21De: TextosR21 = {
  terminal: {
    lista: {
      nombre: 'Terminal aufnehmen',
      descripcion:
        'Nehmen Sie auf, was Sie in einer Konsole dieses Computers tun, bewahren Sie es auf und teilen Sie es mit einem asciinema-Link.',
    },
    claves: 'aufnehmen konsole anleitung vorführung link teilen video',
    pestanas: {
      grabar: 'Aufnehmen',
      mias: 'Meine Aufnahmen',
      reproductor: 'Player',
      cuenta: 'Konto',
    },
    consola: 'Konsole',
    titulo: 'Titel (optional)',
    tituloEjemplo: 'Laravel Schritt für Schritt installieren',
    donde: 'Öffnen in',
    lugares: { inicio: 'Mein Ordner', proyecto: 'Ein Projekt', otra: 'Anderer Ordner' },
    elegirCarpeta: 'Ordner wählen…',
    faltaConsola: 'Wählen Sie eine Konsole.',
    faltaProyecto: 'Wählen Sie ein Projekt.',
    faltaCarpeta: 'Wählen Sie einen Ordner.',
    faltaNombre: 'Geben Sie einen Namen ein.',
    aviso:
      'Alles, was in der Konsole erscheint, wird aufgenommen, auch angezeigte Schlüssel. Es bleibt auf diesem Computer: Veröffentlicht wird es nur, wenn Sie auf „Zu asciinema hochladen“ klicken.',
    empezar: 'Öffnen und aufnehmen',
    abriendo: 'Konsole wird geöffnet…',
    grabandoAyuda:
      'Geben Sie Ihre Befehle ein. Mit „Beenden und speichern“ oder mit exit wird die Aufnahme automatisch gespeichert.',
    detener: 'Beenden und speichern',
    guardando: 'Aufnahme wird gespeichert…',
    guardada: 'Aufnahme gespeichert',
    vacia: 'Es wurde nichts gespeichert: Die Konsole hat keinen Text angezeigt.',
    reintentar: 'Erneut versuchen',
    otra: 'Neue Aufnahme',
    importar: '.cast importieren',
    abrirCarpeta: 'Ordner öffnen',
    sinGrabaciones: 'Noch keine Aufnahmen. Was Sie unter „Aufnehmen“ erstellen, erscheint hier.',
    origenes: { local: 'Dieser Computer', remota: 'Server', importada: 'Importiert' },
    exportar: 'Kopie speichern',
    renombrar: 'Umbenennen',
    borrar: 'Löschen',
    borrarTitulo: 'Diese Aufnahme löschen?',
    borrarTexto: (n) =>
      `„${n}“ wird von diesem Computer gelöscht. Falls Sie sie zu asciinema hochgeladen haben, bleibt sie dort veröffentlicht.`,
    pegarTexto: (n) =>
      `Sie fügen gleich ${n} Zeilen ein. Jeder Zeilenumbruch kann auf diesem Computer einen Befehl ausführen.`,
    guardarEnMias: 'In Meine Aufnahmen speichern',
    cuentaTexto:
      'Sie können ohne Konto aufnehmen und speichern. Verknüpfen Sie eines, wenn Sie Links veröffentlichen möchten, die nicht ablaufen, und sie bei asciinema verwalten wollen.',
    cuentaPasos: [
      'Klicken Sie auf „Mit meinem Konto verknüpfen“: asciinema öffnet sich im Browser.',
      'Melden Sie sich mit Ihrer E-Mail an; asciinema schickt Ihnen einen Link, ohne Passwort.',
      'Kommen Sie hierher zurück: Was Sie von diesem Computer hochladen, liegt dann in Ihrem Konto.',
    ],
    cuentaNota:
      'WolfCore Dev sieht weder Ihre E-Mail noch Ihre Sitzung: Es speichert nur verschlüsselt die Kennung dieses Computers. Zum Trennen entfernen Sie sie in den Einstellungen Ihres asciinema-Kontos.',
  },
  voz: {
    lista: {
      nombre: 'Sprachrekorder',
      descripcion:
        'Nehmen Sie Ihre Stimme auf oder öffnen Sie eine Audiodatei, schneiden und entrauschen Sie sie, stellen Sie den Klang ein und speichern Sie sie. Alles auf diesem Computer.',
    },
    claves: 'aufnehmen stimme audio mikrofon equalizer schneiden rauschen notiz podcast sprecher',
    nombreInicial: 'Meine Aufnahme',
    grabar: 'Aufnehmen',
    detener: 'Beenden',
    pausar: 'Pause',
    seguir: 'Fortsetzen',
    abrir: 'Audio öffnen',
    microfono: 'Mikrofon',
    microfonoSistema: 'Standard des Systems',
    limpiarAlGrabar: 'Echo und Rauschen beim Aufnehmen verringern',
    nivel: 'Mikrofonpegel',
    ayuda: 'Bis zu 20 Minuten. Sie können hier auch eine Audiodatei ablegen.',
    grabandoAyuda:
      'Sprechen Sie so, dass der Balken grün bleibt. Wird er rot, gehen Sie etwas vom Mikrofon weg.',
    sinPermiso:
      'Das System erlaubt die Nutzung des Mikrofons nicht. Aktivieren Sie es in den Datenschutzeinstellungen des Computers und versuchen Sie es erneut.',
    sinMicrofono: 'Kein Mikrofon gefunden. Schließen Sie eines an und versuchen Sie es erneut.',
    falloMicrofono:
      'Das Mikrofon ließ sich nicht öffnen. Prüfen Sie, ob ein anderes Programm es benutzt.',
    falloAudio: 'Diese Datei ist kein Audio, das sich öffnen lässt.',
    archivoGrande: 'Die Datei ist größer als 200 MB.',
    abriendo: 'Audio wird geöffnet…',
    limpiando: 'Rauschen wird entfernt…',
    sinRuido: 'Es wurde kein Hintergrundrauschen gefunden.',
    onda: 'Wellenform des Audios',
    seleccion: 'Ausgewählter Teil',
    elegido: (a, b) => `Ausgewählt von ${a} bis ${b}`,
    comoElegir: 'Ziehen Sie über die Welle, um einen Teil auszuwählen.',
    sinSeleccion: 'Wählen Sie zuerst einen Teil der Welle aus.',
    mientrasGraba: 'Beenden Sie zuerst die Aufnahme.',
    escuchar: 'Anhören',
    parar: 'Anhalten',
    recortar: 'Nur das behalten',
    quitar: 'Das entfernen',
    silenciar: 'Stummschalten',
    fundidoEntrada: 'Einblenden',
    fundidoSalida: 'Ausblenden',
    quitarRuido: 'Hintergrundrauschen entfernen',
    normalizar: 'Lautstärke anpassen',
    deshacer: 'Rückgängig',
    rehacer: 'Wiederholen',
    nadaQueDeshacer: 'Es gibt nichts rückgängig zu machen.',
    nadaQueRehacer: 'Es gibt nichts zu wiederholen.',
    descartar: 'Verwerfen',
    descartarTitulo: 'Dieses Audio verwerfen?',
    descartarTexto: 'Nicht Gespeichertes geht verloren.',
    ecualizador: 'Equalizer',
    ecualizadorAyuda: 'Stellen Sie ihn beim Anhören ein: Gespeichert wird, was Sie hören.',
    preajuste: 'Stil',
    propio: 'Eigener',
    preajustes: {
      natural: 'Natürlich',
      clara: 'Klare Stimme',
      podcast: 'Podcast',
      radio: 'Radio',
      calida: 'Warm',
      telefono: 'Telefon',
    },
    bandas: ['Bässe', 'Körper', 'Mitten', 'Präsenz', 'Brillanz', 'Luft'],
    cortarGraves: 'Schläge und Brummen entfernen',
    nivelar: 'Gleichmäßige Stimme',
    volumen: 'Lautstärke',
    nombre: 'Dateiname',
    formato: 'Format',
    formatoWav: 'WAV: verlustfrei, gut zum Weiterbearbeiten. Etwa 6 MB pro Minute.',
    formatoOgg: 'OGG (Opus): etwa achtmal kleiner, gut zum Verschicken im Chat.',
    guardar: 'Speichern…',
    guardado: (ruta) => `Gespeichert in ${ruta}`,
  },
  acciones: {
    pinTitulo: 'PIN eingeben',
    pinTexto: 'Zum Einschalten einer Fernaktion ist Ihre PIN nötig, auch hier.',
    pinCampo: 'PIN',
    activar: 'Einschalten',
  },
  nube: {
    asistente: {
      nubeComo: 'Wie hochladen',
      nubeDirecta: 'Direkt',
      nubeDirectaAyuda:
        'WolfCore Dev lädt jede Sicherung mit Ihrem Konto in Ihre Cloud hoch, ohne weitere Installation.',
      nubeApp: 'Mit der App',
      nubeAppAyuda:
        'WolfCore Dev legt jede Sicherung in den Ordner, den die App des Dienstes mit der Cloud synchronisiert.',
      nubeAppEncontrada: (s: string): string => `${s}-App gefunden`,
      nubeAppFalta: (s: string): string =>
        `Die ${s}-App wurde auf diesem Computer nicht gefunden. Laden Sie sie von der offiziellen Seite, melden Sie sich an und suchen Sie erneut, oder wählen Sie ihren Ordner.`,
      nubeAppDescargar: (s: string): string => `${s} herunterladen`,
      nubeAppBuscar: 'Erneut suchen',
      nubeAppElegir: 'Ordner wählen…',
      nube: 'In die Cloud hochladen',
      nubeOpcionAyuda:
        'Google Drive, OneDrive, Dropbox, MEGA, pCloud oder Box: direkt mit Ihrem Konto oder über die Desktop-App.',
      nubeServicio: 'Dienst',
      nubeCarpeta: 'Ordner in der Cloud',
      nubePrograma:
        'Für das direkte Hochladen in die Cloud wird rclone benötigt, ein freies, kostenloses Programm (etwa 30 MB). Es wird von der offiziellen Seite geladen und sein Fingerabdruck vor der Nutzung geprüft.',
      nubeProgramaAlterado:
        'Das Programm rclone hat sich seit dem Herunterladen verändert und wird nicht verwendet. Laden Sie es erneut herunter.',
      nubeInstalar: 'rclone herunterladen',
      nubeReinstalar: 'Erneut herunterladen',
      nubeCuentaLista: (s: string): string => `${s}-Konto verbunden`,
      nubeDesconectar: 'Trennen',
      nubeCorreo: 'E-Mail des Kontos',
      nubeClave: 'Passwort',
      nubeAyudaClave:
        'Es wird vor dem Speichern geprüft und vom System verschlüsselt. Ein MEGA-Konto mit Zwei-Faktor-Bestätigung lässt sich so nicht verbinden.',
      nubeAyudaNavegador: (s: string): string =>
        `${s} öffnet sich im Browser, damit Sie sich anmelden und den Zugriff erlauben. WolfCore Dev sieht Ihr Passwort nie; die Sitzung bleibt verschlüsselt auf diesem Computer.`,
      nubeConectar: (s: string): string => `${s} verbinden`,
      nubeCancelar: 'Abbrechen',
      nubeEsperando:
        'Schließen Sie die Anmeldung im Browser ab; dieses Fenster macht danach von selbst weiter.',
      nubeFaltaClave: 'Geben Sie E-Mail und Passwort ein.',
      nubeConectada: (s: string): string => `${s} verbunden.`,
      nubeNota:
        'MediaFire und TeleDrive können nicht genutzt werden: Sie bieten keine Verbindung, die rclone unterstützt.',
      ningunaDetectada:
        'OneDrive, Google Drive oder Dropbox wurden auf diesem Computer nicht gefunden. Wählen Sie „Cloud mit Ihrem Konto“, einen anderen Ordner oder S3-Speicher.',
    },
    descripcion:
      'Sicherungen Ihrer Projekte, der WolfCore-Dev-Datenbanken und Ihrer Einstellungen in einem synchronisierten Ordner, direkt in Ihrer Cloud (Google Drive, OneDrive, Dropbox, MEGA, pCloud oder Box) oder in S3-kompatiblem Speicher. Nie mit .env, Schlüsseln oder node_modules.',
  },
  portapapeles: {
    lista: {
      nombre: 'Zwischenablage',
      descripcion:
        'Verlauf von allem, was Sie kopieren (Text und Bilder), um es per Tastenkürzel erneut einzufügen – unter Windows, Linux und macOS.',
    },
    nombre: 'Zwischenablage',
    cerrar: 'Schließen',
    contador: (n: number): string => `${n} von 15`,
    inactivo: 'Der Verlauf ist aus. Schalten Sie ihn unter Werkzeuge › Zwischenablage ein.',
    vacio: 'Noch nichts da. Kopieren Sie einen Text oder ein Bild, dann erscheint es hier.',
    imagen: (a: number, b: number): string => `Bild ${a} × ${b}`,
    eliminar: 'Löschen',
    arrastrar: 'Ziehen, um die Reihenfolge zu ändern (im kleinen Fenster auch Alt+↑ und Alt+↓)',
    pie: (p: string): string =>
      `Mit Pfeiltasten und Eingabe wählen: Es wird kopiert, einfügen mit ${p}.`,
    activar: 'Kopiertes behalten',
    activarAyuda: (n: number, a: string): string =>
      `Behält die letzten ${n} Texte und Bilder, die Sie in einem beliebigen Programm kopieren. Öffnen mit ${a}, dann eines wählen und erneut einfügen.`,
    atajoOcupado: (a: string): string =>
      `Ein anderes Programm nutzt bereits ${a}: Öffnen Sie den Verlauf mit der Schaltfläche hier.`,
    noPersistente:
      'Die Systemverschlüsselung ist nicht verfügbar: Der Verlauf wird beim Schließen von WolfCore Dev gelöscht.',
    privacidad:
      'Er wird verschlüsselt auf diesem Computer gespeichert und verlässt ihn nie. Was ein Passwortmanager als verborgen markiert, wird nie gespeichert.',
    abrirVentana: 'Kleines Fenster öffnen',
    copiar: 'Kopieren',
    copiado: (p: string): string => `Kopiert. Einfügen mit ${p}.`,
    vaciar: 'Alles leeren',
    vaciarTitulo: 'Verlauf leeren?',
    vaciarTexto:
      'Der gesamte gespeicherte Verlauf wird gelöscht. Was gerade kopiert ist, bleibt in der Zwischenablage.',
    caracteres: (n: number): string => `${n} Zeichen`,
  },
  certificadosVista: {
    descripcion:
      'Das https://-Schloss Ihrer Projekte: was es ist, wozu es dient und wo ihm vertraut wird.',
    queEsTitulo: 'Was ist das?',
    queEs:
      'Mit HTTPS erstellt WolfCore Dev auf diesem Computer eine eigene Zertifizierungsstelle und signiert damit das Zertifikat jedes Projekts, zum Beispiel shop.test. Der Browser zeigt das Schloss nur, wenn er dieser Stelle vertraut.',
    porQueTitulo: 'Wozu dient es?',
    porQue:
      'Ohne dieses Vertrauen erscheint „Dies ist keine sichere Verbindung“ und alles, was HTTPS verlangt, funktioniert nicht mehr: Google-Anmeldung, sichere Cookies, Kamera, Benachrichtigungen oder Testzahlungen.',
    seguroTitulo: 'Ist es sicher?',
    seguro:
      'Ja. Die Stelle existiert nur auf diesem Computer, ihr privater Schlüssel verlässt ihn nie und sie signiert nur lokale Domains. Sie können sie jederzeit in den Einstellungen entfernen.',
    dondeTitulo: 'Wo wird vertraut?',
    donde:
      'Das System (und damit Chrome und Edge) vertraut ihr beim Erstellen. Firefox, Node.js und Python haben eigene Listen: Schalten Sie sie hier nur ein, wenn Ihre Projekte sie nutzen.',
    falta:
      'Das Schloss funktioniert noch nicht: Das System muss der Stelle von WolfCore Dev erst vertrauen. Beim Aktivieren fragt das System nach einer Bestätigung.',
    activar: 'Zertifikat aktivieren',
    listo: 'Die Stelle ist erstellt und das System vertraut ihr.',
    revisar: 'Mit dem Doctor prüfen',
  },
  letsEncrypt: {
    titulo: 'Zertifikat für eine eigene Domain (Let’s Encrypt)',
    descripcion:
      'Wenn Sie eine Internet-Domain haben, holen Sie hier ein echtes Platzhalter-Zertifikat *.ihredomain von Let’s Encrypt — gültig in jedem Browser, auf manuellem Weg (ohne die Schlüssel Ihres DNS-Anbieters anzugeben).',
    queEs:
      'Die lokale Zertifizierungsstelle oben ist für .test-Domains auf diesem Computer. Eine echte Internet-Domain braucht ein Zertifikat einer öffentlichen Stelle wie Let’s Encrypt.',
    comodinNota:
      'Es wird ein Platzhalter *.ihredomain (und ihredomain selbst) angefordert, sodass ein Zertifikat für alle Ihre Subdomains gilt.',
    pruebas: 'Testumgebung (beim ersten Mal empfohlen)',
    pruebasNota:
      'Die Testumgebung von Let’s Encrypt hat keine Grenzen, aber Browser vertrauen ihren Zertifikaten nicht. Nutzen Sie sie zum Üben und schalten Sie sie für das endgültige Zertifikat ab.',
    dominio: 'Ihre Domain',
    pedir: 'Zertifikat anfordern',
    aceptoTerminos: 'Ich akzeptiere die Let’s Encrypt-Bedingungen',
    verTerminos: 'Bedingungen lesen',
    paso1: 'Schritt 1: Legen Sie diesen Eintrag im DNS Ihrer Domain an',
    paso1Nota:
      'Öffnen Sie das Panel, in dem Sie Ihre Domain verwalten, und legen Sie den angegebenen TXT-Eintrag an. Die Verbreitung kann einige Minuten dauern.',
    nombre: 'Name',
    valor: 'Wert',
    paso2: 'Schritt 2: prüfen und ausstellen',
    paso2Nota:
      'Sobald der Eintrag im DNS angelegt ist, klicken Sie, damit Let’s Encrypt ihn prüft und das Zertifikat ausstellt.',
    emitir: 'Prüfen und ausstellen',
    emitido: 'Zertifikat ausgestellt und auf diesem Computer gespeichert.',
    guardados: 'Gespeicherte Zertifikate',
    sinGuardados: 'Noch keine Let’s Encrypt-Zertifikate.',
    caducado: 'Abgelaufen',
    renovarPronto: 'Bald erneuern',
    vencePronto: (dias: number) =>
      `Läuft in ${dias} ${dias === 1 ? 'Tag' : 'Tagen'} ab — jetzt erneuern`,
    borrarConfirma:
      'Die gespeicherte Kopie dieses Zertifikats löschen? Das betrifft weder Ihre Domain noch Let’s Encrypt; es entfernt nur die Kopie auf diesem Computer.',
    claveNota:
      'Der private Schlüssel des Zertifikats wird auf diesem Computer gespeichert und verlässt ihn nie.',
    guiaTitulo: 'So funktioniert es',
    guia1:
      'Sie brauchen eine eigene Internet-Domain (zum Beispiel meinedomain.com) und Zugang zum Panel, in dem ihr DNS verwaltet wird.',
    guia2:
      'WolfCore Dev fordert das Zertifikat bei Let’s Encrypt an und zeigt Ihnen einen TXT-Eintrag „_acme-challenge“, den Sie in Ihrem DNS anlegen; so prüft Let’s Encrypt, dass die Domain Ihnen gehört.',
    guia3:
      'Nach der Prüfung stellt es ein Platzhalter-Zertifikat *.ihredomain aus, das in jedem Browser gültig ist, und warnt Sie vor Ablauf zur Erneuerung.',
    caducaEn: (dias: number) => `Läuft in ${dias} ${dias === 1 ? 'Tag' : 'Tagen'} ab`,
  },
  doctorAyuda: {
    antivirusAbrir: 'Ausschlüsse öffnen',
    antivirusNota:
      'WolfCore Dev hat keinen eigenen Virenschutz und braucht keinen: Gemeint ist der Ihres Computers (unter Windows Microsoft Defender). Den WolfCore-Dev-Ordner auszuschließen lässt PHP und Datenbanken schneller starten.',
    antivirusPasos:
      'Klicken Sie im geöffneten Fenster auf „Ausschluss hinzufügen“ › „Ordner“ und wählen Sie:',
    antivirusCarpeta: 'Ordner kopieren',
    recomprobar: 'Erneut prüfen',
  },
  reglasEditor: {
    suyas: 'Von Ihnen angepasst',
    titulo: 'Inhalt der Datei',
    ayuda:
      'Schreiben Sie hier, was die KI über dieses Projekt wissen soll. Beim Speichern sehen Sie die Änderungen und eine Kopie bleibt erhalten.',
    ejemplo:
      'Die Datei gibt es noch nicht: Klicken Sie auf „Projektblatt hinzufügen“ oder schreiben Sie Ihre Regeln.',
    avisoSuyas:
      'Sie haben die Regeln von WolfCore Dev geändert. Nach dem Speichern gehören sie Ihnen und WolfCore Dev aktualisiert sie nicht mehr.',
    ficha: 'Projektblatt hinzufügen',
    descartar: 'Änderungen verwerfen',
    releer: 'Neu einlesen',
  },
  habilidades: {
    pestana: 'Fähigkeiten',
    intro:
      'Anleitungen, denen die KI je nach Frage folgt, damit sie mit Methode antwortet und nichts erfindet. Der Chat nutzt sie.',
    nueva: 'Neue Fähigkeit',
    importar: 'SKILL.md importieren',
    descubrir: 'Auf GitHub entdecken',
    siempre: 'Immer verwenden',
    incluida: 'Enthalten',
    nombre: 'Name',
    cuando: 'Wann verwenden',
    instrucciones: 'Anweisungen',
    copiar: 'Kopieren und bearbeiten',
    borrarTitulo: 'Diese Fähigkeit löschen?',
    importada: 'Prüfen Sie den Text vor dem Speichern: Die KI befolgt ihn wörtlich.',
    contexto: 'Gemeinsamer Kontext',
    contextoAyuda:
      'Was die KI immer wissen soll. Chat und Zen-Pas lesen es. Bei einem Cloud-Modell geht es an diesen Anbieter: Schreiben Sie keine Schlüssel.',
    contextoEjemplo:
      'Ich arbeite mit Laravel und MySQL. Ich bevorzuge kurze Antworten mit Beispielen.',
    guardado: 'Gespeichert.',
    conectar: 'MCP-Werkzeuge',
    conectarAyuda:
      'Verbinden Sie Claude Code, Codex, Cursor und andere mit Ihren Projekten und Diensten in WolfCore Dev.',
    conectarBoton: 'Verbindungen ansehen',
    editarTitulo: 'Fähigkeit bearbeiten',
    incluidas: {
      'wc-sin-inventar': { nombre: 'Nichts erfinden', descripcion: 'In allen Antworten.' },
      'wc-programar': {
        nombre: 'Programmieren',
        descripcion: 'Code, Skripte und Webseiten schreiben oder ändern.',
      },
      'wc-depurar': {
        nombre: 'Fehler finden',
        descripcion: 'Fehlermeldungen und Dinge, die nicht funktionieren.',
      },
      'wc-sql': { nombre: 'Datenbanken', descripcion: 'SQL-Abfragen, Tabellen und Datenmodelle.' },
      'wc-redactar': {
        nombre: 'Schreiben und korrigieren',
        descripcion: 'E-Mails, Briefe, Berichte und Textkorrektur.',
      },
      'wc-explicar': {
        nombre: 'Einfach erklären',
        descripcion: 'Ein Thema von Grund auf verstehen.',
      },
    },
  },
  extensiones: {
    plugins: 'Plugins',
    pluginsAyuda:
      'Sie bündeln Fähigkeiten und Hooks im Claude-Code-Format. Vor dem Installieren sehen Sie den gesamten Inhalt.',
    pluginsVacio: 'Noch keine Plugins.',
    deCarpeta: 'Ordner öffnen',
    deGithub: 'Von GitHub',
    repoAyuda:
      'Eine Kopie wird zum Ansehen heruntergeladen. Ohne Ihre Entscheidung wird nichts installiert oder ausgeführt.',
    elegirUno: 'Dieses Repository enthält mehrere Plugins. Wählen Sie eines.',
    verContenido: 'Inhalt ansehen',
    trae: (h: number, g: number): string => `Fähigkeiten: ${h} · Hooks: ${g}`,
    noSirve: 'Nicht unterstützt',
    mcp: (x: string): string =>
      `Gibt MCP-Server an (${x}). Sie werden in Claude Code oder einem anderen Agenten genutzt, nicht hier.`,
    instalado: 'Plugin installiert.',
    instaladoHooks: 'Plugin installiert. Seine Hooks warten auf Ihre Erlaubnis.',
    alterado: 'Dateien verändert: gestoppt',
    quitarPlugin: 'Dieses Plugin entfernen?',
    quitarHook: 'Diesen Hook entfernen?',
    hooks: 'Hooks',
    hooksAyuda:
      'Programme, die an einem Punkt im Chat oder bei Mit KI bearbeiten von selbst laufen. Jedes braucht Ihre Erlaubnis und darf auf diesem Computer alles, was Sie dürfen: Genehmigen Sie nur, was Sie verstehen.',
    hooksVacio: 'Noch keine Hooks.',
    encender: 'Hooks erlauben',
    nuevo: 'Hook hinzufügen',
    archivo: 'Wählen Sie eine .js-, .php- oder .py-Datei',
    cambioNota:
      'Ändert der Hook die Datei, lässt sich diese Änderung in Mit KI bearbeiten nicht mehr rückgängig machen.',
    revisar: 'Prüfen und genehmigen',
    retirar: 'Erlaubnis entziehen',
    aprobar: 'Genehmigen',
    aprobarTitulo: 'Das wird ausgeführt',
    aprobarNota:
      'Lesen Sie es vor dem Genehmigen. Ändert sich die Datei später, läuft sie nicht mehr und Sie werden erneut gefragt.',
    ultimaBien: 'Der letzte Lauf war erfolgreich',
    ultimaMal: (s: string): string => `Der letzte Lauf schlug fehl: ${s}`,
    cuando: {
      pregunta: 'Bevor eine Frage im Chat gesendet wird',
      respuesta: 'Wenn eine Chat-Antwort fertig ist',
      cambio: 'Wenn Sie eine Änderung aus Mit KI bearbeiten annehmen',
    },
    permiso: {
      pendiente: 'Keine Erlaubnis',
      aprobado: 'Genehmigt',
      cambio: 'Geändert: bitte prüfen',
      falta: 'Nicht gefunden',
    },
  },
  revisionArreglo: {
    conIa: 'Mit KI beheben',
    guia: 'WolfCore Dev behebt Bekanntes mit einem Klick (Dienste, Abhängigkeiten, Datenbank). Was im Code liegt, schlägt die KI vor: Sie zeigt jede Änderung und Sie entscheiden.',
  },
  pruebasProyecto: {
    que: 'Findet die Tests im Projekt (Dateien und Befehle, die prüfen, ob der Code funktioniert) und führt sie für Sie aus.',
    archivosTxt: (n: number): string => (n === 1 ? '1 Testdatei' : `${n} Testdateien`),
    vacioTitulo: 'Dieses Projekt hat noch keine Tests',
    vacio:
      'Ein Test ist eine kleine Datei, die prüft, ob etwas funktioniert. Mit Tests wissen Sie sofort, ob eine Änderung etwas kaputt gemacht hat.',
    faltaComposer:
      'Die PHP-Abhängigkeiten (Composer) fehlen: Installieren Sie sie, um die Tests auszuführen.',
    faltaNode: 'Die Node-Abhängigkeiten fehlen: Installieren Sie sie, um die Tests auszuführen.',
    instalar: 'Abhängigkeiten installieren',
    memoria:
      'Ihre Daten sind sicher: Die Tests nutzen eine temporäre Datenbank im Speicher, nie die des Projekts.',
    bloqueada:
      'Nicht ausführbar: Sie würden die echte Datenbank nutzen und könnten sie leeren. Leeren Sie den Konfigurationscache (php artisan config:clear) oder geben Sie in phpunit.xml eine andere Datenbank an.',
    crear: 'Beispieltest erstellen',
    creada: (x: string): string => `Test erstellt: ${x}. Sie können ihn jetzt ausführen.`,
    crearIa: 'Tests mit KI erstellen',
    encargoCrear:
      'Erstelle automatische Tests für die wichtigsten Teile dieses Projekts mit dem Werkzeug, das es bereits nutzt. Ändere vorhandenen Code nicht, nutze Testdaten und rühre die echte Datenbank nicht an.',
    fallaron: 'Fehlgeschlagene Tests',
    corregirIa: 'Mit KI beheben',
    encargoCorregir:
      'Korrigiere das Projekt, damit diese Tests bestehen, ohne die Tests zu löschen oder abzuschwächen:',
    verMas: (n: number): string => `und ${n} weitere`,
  },
  buscadorServicios: {
    buscar: 'Dienst oder Sprache suchen',
    nada: (x: string): string => `Keine Treffer für „${x}“.`,
  },
  gitTarjeta: {
    guardarSubir: 'Speichern und hochladen',
    guardarSubirAyuda: 'Änderungen ansehen, mit einem Commit speichern und ins Repository senden',
    alDia: 'Auf dem Stand des Repositorys',
    comprobado: (x: string): string => `Geprüft: ${x}`,
    traerAyuda: 'Ansehen, was im Repository angekommen ist, und in diesen Ordner holen',
    unir: {
      abrir: 'Beide zusammenführen…',
      titulo: 'Ihre Änderungen mit dem Repository zusammenführen',
      mirando: 'Prüfen, ob es zusammenpasst…',
      limpia: (a: number, b: number): string =>
        `Sie passen von selbst zusammen: ${a} von hier und ${b} aus dem Repository. Auf keiner Seite geht etwas verloren.`,
      sinGuardar:
        'Auf diesem Computer gibt es ungespeicherte Änderungen. Speichern Sie sie zuerst mit einem Commit und versuchen Sie es erneut.',
      choques: (n: number): string =>
        `Beide Seiten haben in ${n} Datei(en) dieselben Zeilen geändert. Wählen Sie jeweils, welche bleibt.`,
      todoMio: 'Alles von mir',
      todoSuyo: 'Alles aus dem Repository',
      mio: 'Meine',
      suyo: 'Repository',
      nota: 'Sie entscheiden nur, wo es sich überschneidet: Alle übrigen Änderungen beider Seiten bleiben erhalten. Bei einem Fehler ist alles wieder wie vorher.',
      faltan: (n: number): string => `Noch zu wählen: ${n}`,
      boton: 'Zusammenführen',
      hecho: 'Änderungen zusammengeführt. Sie können sie jetzt hochladen.',
    },
    ramas: {
      cambiar: 'Wechseln',
      nueva: 'Branch erstellen',
      ejemplo: 'Name des neuen Branches, zum Beispiel zahlung-fix',
    },
    falsas: {
      boton: 'Das sind keine echten Schlüssel…',
      titulo: 'Sind es wirklich keine Schlüssel?',
      texto: (r: string): string =>
        `Prüfen Sie diese Dateien, bevor Sie fortfahren: ${r}. Ein echter Schlüssel wäre für alle nutzbar, die das Repository sehen.`,
      si: 'Geprüft, aufnehmen',
    },
  },
  desechable: {
    nombre: 'Wegwerfmaschine',
    intro:
      'Ein vollständiges Linux in einem Fenster: Testen Sie ein Installationsprogramm, ein Skript oder eine verdächtige Datei. Beim Schließen wird alles gelöscht, was darin passiert ist.',
    pasos: {
      equipo: {
        titulo: 'Computer prüfen',
        explicacion:
          'Die Maschine nutzt die Virtualisierung des Prozessors und braucht mindestens 6 GB Arbeitsspeicher.',
        hecho: 'Dieser Computer ist geeignet.',
      },
      programa: {
        titulo: 'QEMU installieren',
        explicacion:
          'Das ist das freie Programm, das die Maschine ausführt. Es wird nur einmal installiert.',
        hecho: 'QEMU ist installiert.',
      },
      imagen: {
        titulo: 'System auswählen',
        explicacion:
          'Es wird einmal von der offiziellen Website heruntergeladen und darauf geprüft, dass es niemand verändert hat.',
      },
      abrir: {
        titulo: 'Öffnen',
        explicacion:
          'Wählen Sie, ob darin einer Ihrer Ordner sichtbar ist und ob sie Netzwerkzugriff hat.',
      },
    },
    sinKvm:
      'Dieses System bietet kein KVM, die Virtualisierung von Linux. Aktualisieren Sie den Kernel oder schalten Sie sie im BIOS/UEFI ein und prüfen Sie erneut.',
    sinPermiso:
      'Ihr Benutzer darf die Virtualisierung noch nicht verwenden. Fügen Sie diesen Befehl im Terminal ein, melden Sie sich ab und wieder an:',
    sinOrden:
      'Installieren Sie QEMU über die Softwareverwaltung Ihrer Distribution und prüfen Sie erneut.',
    noArm: 'Für den Prozessor dieses Computers gibt es kein Abbild.',
    verificar: 'Es wird geprüft, ob das Abbild das offizielle ist …',
    seguir: 'Download fortsetzen',
    descargada: 'Heruntergeladen',
    borrar:
      'Dieses Abbild löschen? Der Speicherplatz wird frei und Sie können es erneut herunterladen.',
    vacia: 'Ohne einen Ihrer Ordner',
    carpetaAyuda:
      'Darin erscheint er als schreibgeschützter USB-Stick: eine Kopie ohne node_modules, vendor und .git, bis 450 MB.',
    redAyuda:
      'Mit Netzwerk ist alles, was dieser Computer bereitstellt, darin unter http://10.0.2.2 erreichbar.',
    abierta:
      'Die Maschine ist in einem anderen Fenster geöffnet. Schließen Sie sie, um sie zu löschen.',
    mostrar: 'Datei anzeigen',
    otros: 'Andere Programme für virtuelle Maschinen',
    proyecto: 'In einer Wegwerfmaschine öffnen',
    incorporada: 'In PHP enthalten',
    memoria: (gb: number): string =>
      `Dieser Computer hat ${gb} GB Arbeitsspeicher, nötig sind 6 GB.`,
    descargar: (tam: string): string => `Herunterladen (${tam})`,
    sistemas: {
      fedora: 'GNOME-Desktop mit aktueller Software.',
      ubuntu: 'Die bekannteste, in der Version mit Langzeitunterstützung.',
      debian: 'Stabil und schlicht, mit GNOME-Desktop.',
      arch: 'Nur Konsole: für alle, die Linux schon kennen.',
    },
    utm: {
      titulo: 'Mit UTM verwenden',
      pasos: [
        'Laden Sie das Abbild hier herunter und klicken Sie auf „Datei anzeigen“.',
        'Wählen Sie in UTM „Neue virtuelle Maschine erstellen“, „Virtualisieren“ und „Linux“.',
        'Wählen Sie unter „Boot-ISO-Image“ die heruntergeladene Datei und 4 GB Arbeitsspeicher.',
        'Damit nichts gespeichert wird, öffnen Sie sie mit „Ausführen, ohne Änderungen zu speichern“.',
      ],
    },
  },
  unix: {
    terminalAbierta:
      'Ein Terminal mit dem Befehl wurde geöffnet. Geben Sie dort Ihr Passwort ein und klicken Sie danach auf „{boton}“.',
    sinPaquete:
      'Für dieses System gibt es kein Paket, das sich von hier installieren lässt. Laden Sie es von der offiziellen Seite herunter:',
    noDisponibles: 'Keine offizielle Version für {sistema}: {nombres}.',
    pgIncluido:
      'Es ist in PostgreSQL enthalten. Fehlt es in Ihrer Version, installieren Sie eine neuere unter Dienste › Versionen.',
    hosts:
      'Öffnen Sie ein Terminal, fügen Sie diesen Befehl ein und drücken Sie die Eingabetaste. Es fragt nach Ihrem Passwort.',
    terminalSistema: 'Das des Systems',
    terminalAyuda:
      'Das Terminal, das „Terminal“ in Projekten öffnet, mit PHP und Variablen des jeweiligen Projekts.',
    cortafuegos:
      'WolfCore Dev ändert die Firewall nicht. Falls Ihre die Verbindung blockiert, führen Sie diesen Befehl in einem Terminal aus: Er öffnet nur diesen Port.',
    cli: 'Steuern Sie WolfCore Dev über das Terminal: wolf status, wolf use php@8.4, wolf share, wolf logs. Funktioniert nur bei geöffneter App.',
    fuenteTerm:
      'Terminals wechseln die Schrift nicht von selbst. Hier wird sie in VS Code gesetzt, indem ein einziger Schlüssel der Einstellungen geändert wird. In Ihrem Terminal wählen Sie sie in den Einstellungen.',
    descomprimir:
      'Öffnet ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 und tar.xz. Unter Linux brauchen 7z und RAR „bsdtar“: Das Paket heißt libarchive-tools in Debian und Ubuntu, bsdtar in Fedora und libarchive in Arch.',
    ruby: 'Ruby wird in einem eigenen Ordner installiert, ohne den PATH zu ändern. Gems mit nativen Erweiterungen brauchen die Build-Werkzeuge Ihres Systems.',
    podmanSin:
      'Podman führt Container in einer schlanken virtuellen Maschine aus. Dieser Computer hat noch keine, deshalb antwortet Podman nicht.',
    podmanCrear:
      'Das offizielle Image der Podman-Maschine wird heruntergeladen (etwa 1 GB) und nur einmal erstellt.',
    gestor:
      'Die Installation läuft über die Paketverwaltung Ihres Systems. Vorher sehen Sie den genauen Befehl.',
    hermes:
      'Hermes Agent hat keine Desktop-App und sein Installer ist ein Skript ohne veröffentlichte Prüfsumme: WolfCore Dev führt es nicht aus. Folgen Sie der offiziellen Anleitung.',
    posh: 'Oh My Posh zeigt in Bash und Zsh einen farbigen Prompt mit Git-Daten. WolfCore Dev lädt es mit geprüfter Prüfsumme herunter und schreibt nur einen markierten Block in Ihre Startdatei, mit Vorschau und Kopie.',
    poshPerfil: 'Startdatei Ihrer Shell',
    poshFuente:
      'Wenn Sie es lieber von Hand machen, führen Sie diesen Befehl in einem Terminal aus oder laden Sie eine Schrift von nerdfonts.com herunter. Wählen Sie sie danach in den Einstellungen Ihres Terminals.',
    poshLista: 'Nerd Font und Oh-My-Posh-Design für Bash und Zsh.',
  },
  codigos: {
    'desechable.no_cumple':
      'Vor dem Öffnen der Maschine fehlt noch ein Schritt. Prüfen Sie erneut unter Werkzeuge › Wegwerfmaschine.',
    'desechable.ocupada':
      'Diese Maschine ist geöffnet oder wird heruntergeladen. Schließen Sie sie oder warten Sie.',
    'desechable.sin_espacio':
      'Für das Abbild fehlt Speicherplatz: {necesarios} GB sind nötig, {libres} GB sind frei.',
    'desechable.carpeta_grande':
      'Der Ordner ist größer als {maximo} MB, mehr nimmt die Maschine nicht an. Wählen Sie einen kleineren.',
    'desechable.no_abrio': 'Die Maschine konnte nicht geöffnet werden. {detalle}',
    'extensiones.no_valido':
      'Dieser Ordner ist kein nutzbares Plugin: keine Fähigkeiten, Hooks oder MCP-Server.',
    'extensiones.con_enlaces':
      'Das Plugin enthält eine Verknüpfung ({ruta}), die aus dem Ordner hinausführen könnte. Es wurde nicht geöffnet.',
    'extensiones.muy_grande':
      'Das Plugin ist zu groß (höchstens {archivos} Dateien und {megas} MB).',
    'extensiones.sin_confirmar': 'Bitte bestätigen Sie zuerst.',
    'extensiones.cambio': 'Der Inhalt hat sich geändert. Prüfen Sie ihn vor dem Genehmigen erneut.',
    'extensiones.bloqueado': 'Der Hook „{nombre}“ hat die Frage gestoppt. {detalle}',
    'git.unir_fallo': 'Zusammenführen fehlgeschlagen. Das Projekt ist unverändert. {detalle}',
    'git.sin_identidad':
      'Geben Sie zuerst an, wer die Commits unterschreibt: Name und E-Mail unter Repository ansehen › Änderungen.',
    'git.rama_invalida':
      'Dieser Branch-Name ist ungültig: Verwenden Sie Buchstaben, Zahlen, Bindestriche oder /.',
    'git.rama_existe': 'Es gibt bereits einen Branch mit diesem Namen.',
    'git.rama_fallo': 'Branch konnte nicht gewechselt werden. {detalle}',
    'pruebas.base_real':
      'Die Tests würden die echte Datenbank nutzen und könnten sie leeren: Sie wurden nicht ausgeführt.',
    'copias.nube_sin_programa':
      'rclone, das Programm zum Hochladen in die Cloud, fehlt. Laden Sie es unter Sicherungen › Einrichten › Cloud mit Ihrem Konto herunter.',
    'copias.nube_sin_cuenta':
      'Verbinden Sie zuerst Ihr Cloud-Konto unter Sicherungen › Einrichten.',
    'copias.nube_sesion':
      'Die Cloud hat die Sitzung abgelehnt (abgelaufen, Zugriff entzogen oder falsches Passwort). Verbinden Sie das Konto erneut.',
    'copias.nube_sin_espacio':
      'In Ihrer Cloud ist kein Platz für die Sicherung. Geben Sie Speicher frei oder behalten Sie weniger Sicherungen.',
    'copias.nube_red':
      'Die Cloud ist nicht erreichbar. Prüfen Sie die Internetverbindung und versuchen Sie es erneut.',
    'copias.nube_fallo':
      'Die Cloud hat mit einem Fehler geantwortet. Versuchen Sie es in einigen Minuten erneut.',
    'copias.nube_sin_respuesta':
      'Die Anmeldung im Browser wurde nicht innerhalb von 5 Minuten abgeschlossen. Klicken Sie erneut auf Verbinden und erlauben Sie den Zugriff auf der geöffneten Seite.',
    'ia.bloqueada':
      'Der Anbieter hat die Antwort mit seinen Inhaltsfiltern blockiert. Formulieren Sie die Anfrage anders oder verwenden Sie ein anderes Modell.',
    'escritorio.sin_cliente':
      'Auf diesem Computer gibt es kein Remotedesktop-Programm. Installieren Sie unter Linux FreeRDP oder Remmina, auf dem Mac „Windows App“ aus dem App Store. Klicken Sie danach erneut auf Verbinden.',
    'escritorio.no_abrio':
      'Remotedesktop hat sich sofort geschlossen: Prüfen Sie Benutzer und Passwort und ob sich dieser Benutzer per Remotedesktop anmelden darf.',
    'sftp.nombre_invalido':
      'Dieser Name ist auf dem Server nicht gültig: keine Schrägstriche, nicht leer lassen.',
    'sftp.cancelado': 'Die Übertragung wurde abgebrochen.',
    'sftp.no_existe': 'Das ist nicht mehr auf dem Server: Lesen Sie den Ordner neu ein.',
    'sftp.sin_permiso':
      'Ihr Benutzer hat auf dem Server keine Berechtigung dafür. Versuchen Sie es in Ihrem persönlichen Ordner oder mit einem anderen Benutzer.',
    'sftp.disco_lleno':
      'Auf dem Datenträger ist kein Platz mehr: Schaffen Sie Platz und versuchen Sie es erneut.',
    'sftp.fallo':
      'Der Server konnte den Vorgang nicht abschließen. Lesen Sie den Ordner neu ein und versuchen Sie es noch einmal.',
    'sftp.solo_archivos':
      'Es lassen sich nur einzelne Dateien übertragen. Komprimieren Sie den Ordner, um ihn ganz zu übertragen.',
    'sftp.ya_existe':
      'Auf dem Server gibt es bereits etwas namens „{nombre}“: Wählen Sie einen anderen Namen.',
    'sftp.no_reemplazable':
      '„{nombre}“ ist auf dem Server ein Ordner und kann nicht durch eine Datei ersetzt werden.',
    'sftp.carpeta_no_vacia': 'Der Ordner ist nicht leer: Löschen Sie zuerst seinen Inhalt.',
    'sftp.no_disponible':
      'Dieser Server zeigt seine Dateien nicht über SSH (SFTP deaktiviert). Das Terminal funktioniert weiter.',
    'sftp.ocupado':
      'Es läuft bereits eine Übertragung: Warten Sie das Ende ab oder brechen Sie sie ab.',
    'proyectos.destino_no_elegido':
      'Klonen Sie in Ihren Projektordner oder in einen, den Sie über „Ordner wählen“ auswählen.',
    'copias.nube_cancelada': 'Die Anmeldung wurde abgebrochen.',
    'copias.nube_carpeta':
      'Der Name des Cloud-Ordners ist ungültig: Verwenden Sie Buchstaben, Ziffern, Leerzeichen, Punkte, Bindestriche oder Klammern.',
    'cast.no_existe': 'Diese Aufnahme ist nicht mehr im Ordner.',
    'cast.no_guardada':
      'Die Aufnahme konnte nicht gespeichert werden. Prüfen Sie den freien Platz und die Rechte des Datenordners und klicken Sie auf „Erneut versuchen“.',
    'telegram.cambio_no_guardado':
      'Die Änderung konnte nicht gespeichert werden: Alles bleibt, wie es war. Prüfen Sie den Platz und die Rechte des Datenordners und versuchen Sie es erneut.',
    'telegram.espera_sin_aviso':
      'Die 24-Stunden-Wartezeit braucht jemanden, der gewarnt wird: Verknüpfen Sie zuerst einen Telegram- oder WhatsApp-Chat oder nutzen Sie den Wiederherstellungscode oder den Code per E-Mail.',
  },
};
