/** Textos de la ronda de avisos, reloj, chat y GitHub (17 de diciembre). */
import type { TextosR19 } from './es';

export const r19De: TextosR19 = {
  avisos: {
    filtrar: 'Benachrichtigungen filtern',
    todos: 'Alle',
    error: 'Fehler',
    aviso: 'Warnungen',
    info: 'Information',
    sinLeer: 'Ungelesen',
    nada: 'Keine Benachrichtigungen dieser Art.',
  },
  tonos: {
    elegir: 'Klingelton wählen',
    fuerte: 'laut',
    probar: 'Anhören',
    detener: 'Stoppen',
  },
  hora: {
    formato: 'Zeitformat',
    formatoAyuda: 'So werden Uhrzeiten im ganzen Programm angezeigt: 5:00 PM oder 17:00.',
    automatico: 'Automatisch',
    doce: '12 Std.',
    veinticuatro: '24 Std.',
    horas: 'Stunden',
    minutos: 'Minuten',
  },
  cercanos: {
    titulo: 'Demnächst',
    ver: 'In der Agenda ansehen',
    tarde: 'Später erinnern',
    hora: 'Bis dahin ausblenden',
    insistir: 'Schon vorher daran erinnern',
    insistirAyuda:
      'In den zwei Tagen davor erscheint es beim Öffnen des Programms und alle vier Stunden, nur tagsüber, bis Sie reagieren oder es so weit ist.',
    evento: 'An diesen Termin erinnern',
    eventoAyuda: 'An den zwei Tagen davor und, mit Uhrzeit, auch 1 Stunde und 10 Minuten vorher.',
  },
  bot: {
    reservado:
      'Diese Information ist nicht erlaubt: Ich behalte sie für mich, um die Integrität des Projekts zu schützen. Gern erkläre ich Ihnen, wie Sie jeden Teil von WolfCore Dev nutzen.',
    esto: 'Das haben Sie notiert:',
    nada: 'Sie haben im Moment nichts notiert.',
    mas: (n: number): string => `und ${n} weitere`,
    abrir: 'Öffnen',
    apagada: 'aus',
    yaTieneAntes: 'Bevor ich es anlege, habe ich nachgesehen: Es gibt schon etwas sehr Ähnliches:',
    yaTiene: 'Schon vorhanden',
    deTodosModos: 'Trotzdem anlegen',
    yaEnMarcha: 'Läuft bereits.',
    yaDetenido: 'Ist bereits gestoppt.',
    alModelo: 'Nicht gemeint: an das Modell senden',
  },
  chat: {
    guardarTodos: (n: number): string => `Alle ${n} Dateien speichern`,
    guardarTodosAyuda:
      'Wählen Sie einen Ordner: Alle werden mit ihrem Namen gespeichert, nichts wird ersetzt.',
    guardados: (n: number): string => `${n} Dateien gespeichert`,
    guardarRespuesta: 'Speichern unter…',
    guardado: 'Gespeichert',
    formatos: {
      docx: 'Word-Dokument',
      pdf: 'PDF',
      xlsx: 'Excel (die Tabellen)',
      html: 'Webseite (HTML)',
      md: 'Markdown',
    },
  },
  githubFicha: {
    nombre: 'GitHub',
    descripcion:
      'Sterne, gemeldete Probleme, Kommentare, Änderungen, Branches und Downloads Ihrer Repositorys, ohne die Website zu öffnen.',
  },
  github: {
    conectar:
      'Verbinden Sie Ihr Konto, um zu sehen, wie es Ihren Repositorys geht. Es wird nur gelesen: Nichts wird ohne Ihre Bestätigung veröffentlicht.',
    buscar: 'Repositorys durchsuchen',
    seguir: 'Folgen',
    seguirAyuda:
      'Folgen Sie einem beliebigen Repository: Besitzer/Name eingeben oder Adresse einfügen.',
    dejar: 'Nicht mehr folgen',
    siguiendo: 'Gefolgt',
    perdido: (repo: string): string =>
      `GitHub findet ${repo} nicht mehr: vielleicht umbenannt, privat gemacht oder gelöscht.`,
    vacio:
      'Noch keine Repositorys. Veröffentlichen Sie ein Projekt unter Projekte oder folgen Sie einem.',
    volver: 'Alle Repositorys',
    privado: 'Privat',
    publico: 'Öffentlich',
    abrir: 'Auf GitHub öffnen',
    consultado: (cuando: string): string => `Abgefragt: ${cuando}`,
    cifras: {
      estrellas: 'Sterne',
      descargas: 'Downloads',
      problemas: 'Offene Probleme',
      propuestas: 'Offene Vorschläge',
      copias: 'Kopien (Forks)',
      observadores: 'Beobachter',
      visitas: 'Besuche (14 Tage)',
    },
    visitantes: (n: number): string => `${n} verschiedene Personen`,
    pestanas: {
      conversaciones: 'Probleme und Vorschläge',
      cambios: 'Änderungen',
      ramas: 'Branches',
      versiones: 'Versionen',
      estrellas: 'Neueste Sterne',
    },
    filtro: {
      titulo: 'Was anzeigen',
      abiertos: 'Offen',
      cerrados: 'Geschlossen',
      todos: 'Alle',
    },
    tipo: {
      problema: 'Problem',
      propuesta: 'Vorschlag',
    },
    estado: {
      abierto: 'Offen',
      cerrado: 'Geschlossen',
      fusionado: 'Übernommen',
    },
    sinConversaciones: 'Hier ist nichts: Niemand hat so etwas gemeldet.',
    sinVersiones: 'Dieses Repository hat keine Versionen veröffentlicht.',
    sinEstrellas: 'Noch niemand hat einen Stern vergeben, oder GitHub zeigt nicht, wer.',
    principal: 'Haupt',
    previa: 'Vorabversion',
    descargas: (n: string): string => `${n} Downloads`,
    comentarios: (n: number): string => `${n} Kommentare`,
    anteriores: (n: number): string => `Es gibt ${n} frühere Kommentare: auf GitHub ansehen.`,
    sinTexto: 'Keine Beschreibung.',
    responder: 'Ihre Antwort',
    publicar: 'Antwort veröffentlichen',
    confirmar: (repo: string, usuario: string): string =>
      `Sie wird in ${repo} mit Ihrem Konto (${usuario}) veröffentlicht und ist für alle sichtbar, die das Repository sehen können.`,
    publicada: 'Antwort veröffentlicht',
    bloqueada: 'Diese Unterhaltung ist für Kommentare gesperrt.',
    verTodo: 'Sterne, Branches und Versionen ansehen',
    deOtros:
      'Was andere auf GitHub schreiben, wird unverändert angezeigt; nichts öffnet sich von selbst.',
    archivos: 'Dateien',
  },
  ia: {
    pensar: 'Gründlicher nachdenken',
    pensarSi:
      'Gründlicher nachdenken ist an: Das Modell überlegt vor der Antwort und braucht länger. Klicken Sie für direkte Antworten.',
    pensarNo:
      'Das Modell antwortet direkt (am schnellsten). Klicken Sie, damit es bei schwierigen Fragen gründlicher nachdenkt.',
    masModelos: 'Weitere Modelle',
    claveGratis: 'Kostenlosen Schlüssel verwenden…',
    respaldo: (p: string): string =>
      `Das Modell dieses Computers hat geantwortet, weil ${p} es nicht konnte.`,
    suscripcion: (donde: string): string =>
      `Sie zahlen schon für Claude, ChatGPT oder Gemini? Diese Abos gelten für deren offizielle Programme unter ${donde}. Chat und Assistent nutzen API-Schlüssel (auch kostenlose) oder ein Modell auf diesem Computer.`,
    supertonic: (i: string): string =>
      `4 Stimmen für ${i}. Weniger als halb so groß wie Kokoro und schneller.`,
    geminiGratis:
      'Sehr natürliche Stimmen, kostenlos mit einem Schlüssel von Google AI Studio, mit Tageslimit. Im kostenlosen Tarif darf Google die Texte zur Verbesserung seiner Produkte verwenden.',
    lecturaIntro:
      'Standardmäßig werden Antworten auf diesem Computer vorgelesen. Wenn Sie eine Stimme von Google Gemini (kostenlos mit Ihrem Schlüssel), OpenAI oder einem anderen kompatiblen Anbieter möchten, wählen Sie sie hier. Der Telegram-Bot antwortet weiter mit den Stimmen dieses Computers.',
    lecturaSinProveedor:
      'Kein Anbieter hat Stimmen. Fügen Sie Google Gemini (kostenlos mit einem AI-Studio-Schlüssel), OpenAI oder einen kompatiblen Anbieter mit /audio/speech hinzu.',
    lecturaAgregar:
      'Google Gemini hat kostenlose Stimmen, OpenAI bietet eigene (gpt-4o-mini-tts): Wählen Sie unter „Anbieter hinzufügen“ einen der beiden.',
  },
  raiz: {
    etiqueta: 'Im Browser geöffneter Ordner',
    misma: 'Der Projektordner',
    ayuda:
      'Er wird automatisch erkannt. Ändern Sie ihn nur, wenn die Seite leer ist oder 404 zeigt.',
    subio: (carpeta: string): string =>
      `Sie haben den öffentlichen Ordner des Projekts gewählt. Verwendet wird der ganze Projektordner: ${carpeta}`,
    bajo: (carpeta: string): string =>
      `Das Projekt liegt im gewählten Ordner. Verwendet wird: ${carpeta}`,
  },
  permiso: {
    titulo: 'Berechtigung für Domains',
    dado: 'Windows fragt nicht mehr',
    falta: 'Windows fragt jedes Mal',
    dar: 'Nicht mehr fragen',
    quitar: 'Wieder fragen',
    ayuda:
      'Windows fragt beim Hinzufügen einer Domain nach. Bestätigen Sie einmal, und weitere Websites entstehen ohne Fenster. Das gilt nur für lokale Domains wie .test.',
    hecho: 'Fertig: Weitere Websites entstehen ohne Windows-Fenster.',
    retirado: 'Windows fragt beim Hinzufügen einer Domain wieder nach.',
    fallo: 'Die Berechtigung wurde nicht erteilt. Kein Problem: Windows fragt bei Bedarf.',
  },
  abre: {
    menu: 'Prüfen, ob es öffnet',
    titulo: (sitio: string): string => `Öffnet ${sitio}?`,
    codigo: (codigo: number): string => `Der Browser zeigt den Fehler ${codigo}.`,
    causas: {
      carpeta:
        'Der gewählte Ordner hat keine Startseite. Wählen Sie den Projektordner oder seinen öffentlichen Ordner.',
      sitio_desconocido:
        'Der Webserver kennt diese Website noch nicht. Öffnen Sie sie mit Bearbeiten und speichern Sie, um sie neu anzulegen.',
      host_rechazado:
        'Das Projekt akzeptiert diese Domain nicht. Fügen Sie .test zu den erlaubten Hosts hinzu (in Django: ALLOWED_HOSTS in settings.py).',
      proceso:
        'Der Server des Projekts ist aus oder startet noch. Schalten Sie ihn ein und prüfen Sie erneut.',
      php: 'PHP antwortet nicht. Starten Sie es unter Dienste neu.',
      dependencias:
        'Die Abhängigkeiten des Projekts fehlen. Wiederholen Sie die Einrichtung, um sie zu installieren.',
      clave_app:
        'Der Anwendungsschlüssel (APP_KEY) fehlt. Wiederholen Sie die Einrichtung, um ihn zu erzeugen.',
      base_apagada:
        'Die Datenbank ist aus oder nutzt einen anderen Port. Schalten Sie sie unter Dienste ein und prüfen Sie DB_PORT in der .env.',
      base_falta:
        'Die Datenbank aus der .env existiert nicht. Wiederholen Sie die Einrichtung: Sie legt sie an oder stellt Ihre Sicherung wieder her.',
      base_clave:
        'Die Datenbank lehnt Benutzer oder Passwort ab. Prüfen Sie DB_USERNAME und DB_PASSWORD in der .env.',
      base_tablas:
        'In der Datenbank fehlen Tabellen. Wiederholen Sie die Einrichtung: Sie legt sie an oder stellt Ihre Sicherung wieder her.',
      base_controlador:
        'PHP fehlt die Erweiterung für diese Datenbank. Aktivieren Sie sie unter Dienste in den PHP-Einstellungen.',
      compilar:
        'Die kompilierten Stile und Skripte fehlen. Wiederholen Sie die Einrichtung, um sie zu erstellen.',
      sin_portada:
        'Das Projekt läuft, hat aber keine Seite unter der Hauptadresse. Versuchen Sie eine andere Adresse, etwa /admin oder /api.',
      tarda:
        'Das Projekt braucht zu lange zum Antworten. Beim ersten Mal kann das normal sein: Warten Sie eine Minute und prüfen Sie erneut.',
      error_proyecto:
        'Der Server läuft, aber der Code des Projekts schlägt fehl. Der genaue Grund steht in den Protokollen.',
    },
    acciones: {
      editar: 'Website bearbeiten',
      preparar: 'Einrichtung wiederholen',
      env: '.env öffnen',
      registros: 'Protokolle ansehen',
      servicios: 'Zu Dienste',
    },
  },
  doctor: {
    buscarCausa: 'Ursache mit Doctor suchen',
  },
  red: {
    sinConexion:
      'Keine Verbindung zum Server. Prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut. Funktioniert sie, warten Sie kurz: Der Dienst ist eventuell gestört oder wird von Virenschutz, VPN oder Proxy blockiert.',
  },
};
