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
      'Suchen Sie ein beliebiges Repository: Geben Sie Besitzer/Name, seine Adresse oder ein paar Wörter ein und wählen Sie, welchem Sie folgen.',
    dejar: 'Nicht mehr folgen',
    siguiendo: 'Gefolgt',
    perdido: (repo: string): string =>
      `GitHub findet ${repo} nicht mehr: vielleicht umbenannt, privat gemacht oder gelöscht.`,
    vacio:
      'Noch keine Repositorys. Veröffentlichen Sie ein Projekt unter Projekte oder folgen Sie einem.',
    volver: 'Alle Repositorys',
    privado: 'Privat',
    publico: 'Öffentlich',
    sugerencias: {
      tema: (x: string): string =>
        `„${x}“ ist eine GitHub-Themenseite, kein Repository. Das sind die beliebtesten Repositorys des Themas; wählen Sie eines zum Folgen:`,
      cuenta: (x: string): string =>
        `„${x}“ ist ein GitHub-Konto, kein Repository. Das sind seine Repositorys:`,
      busqueda: (x: string): string => `„${x}“ ist kein Repository. Diese passen zur Suche:`,
      noEncontrado: (x: string): string =>
        `GitHub findet „${x}“ nicht: Es existiert nicht, wurde umbenannt oder ist privat und Ihr Konto darf es nicht sehen. Vielleicht meinten Sie eines davon:`,
      invalido: 'Das ist kein GitHub-Repository.',
      ninguno: 'Es wurde kein Repository gefunden.',
      ejemplos:
        'Gültige Formen: vuejs/pinia · https://github.com/vuejs/pinia · git@github.com:vuejs/pinia.git',
      cerrar: 'Schließen',
      titulo: 'Kein Repository',
    },
    visibilidad: {
      titulo: 'Anzeigen',
      todos: 'Alle',
      publicos: 'Öffentlich',
      privados: 'Privat',
      seguidos: 'Gefolgt',
    },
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
    visitantes: (n: number): string => (n === 1 ? '1 Person' : `${n} verschiedene Personen`),
    cifraAyuda: {
      estrellas: 'Sehen, wer einen Stern vergeben hat',
      descargas: 'Versionen und ihre Downloads ansehen',
      problemas: 'Offene Issues ansehen',
      propuestas: 'Offene Pull Requests ansehen',
      copias: 'Forks auf GitHub ansehen',
      observadores: 'Beobachter auf GitHub ansehen',
      visitas: 'Zugriffe auf GitHub ansehen',
    },
    tipoFiltro: {
      titulo: 'Art',
      todos: 'Alle',
      problemas: 'Issues',
      propuestas: 'Pull Requests',
    },
    buscarRepo: 'Suchen',
    encontrado: {
      titulo: 'Repository gefunden',
      texto: 'Das ist das Repository. Klicken Sie auf „Folgen“, um es in Ihre Liste aufzunehmen:',
      resultados: 'Ergebnisse',
    },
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
    descargas: (n: string): string => (n === '1' ? '1 Download' : `${n} Downloads`),
    comentarios: (n: number): string => (n === 1 ? '1 Kommentar' : `${n} Kommentare`),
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
    reparar: 'Alles reparieren',
    repararAyuda:
      'Installiert die fehlende Version, schaltet ein, was das Projekt braucht, und startet seine Prozesse neu.',
    errorComprobar: 'Projekt konnte nicht geprüft werden',
    reparando: 'Wird repariert…',
    nadaQueReparar: 'Es gab nichts zu reparieren: Das Projekt hat bereits, was es braucht.',
    informe: {
      titulo: 'Reparaturbericht',
      intro: 'Das hat „Alles reparieren“ gefunden und Schritt für Schritt getan.',
      hecho: {
        instalar: (x: string) => `${x} fehlte: wurde installiert.`,
        configuracion: 'Die Nginx-Konfiguration Ihrer Sites wurde neu erstellt.',
        encender: (x: string) => `${x} war aus: wurde gestartet.`,
        proceso: (x: string) => `${x} war angehalten: wurde neu gestartet.`,
      },
      fallo: {
        instalar: (x: string) => `${x} fehlt und konnte nicht installiert werden.`,
        configuracion: 'Die Nginx-Konfiguration konnte nicht neu erstellt werden.',
        encender: (x: string) => `${x} ist aus und konnte nicht gestartet werden.`,
        proceso: (x: string) => `${x} ist angehalten und konnte nicht gestartet werden.`,
      },
      abre: (x: string) => `Ergebnis: Das Projekt öffnet sich jetzt unter ${x}`,
      noAbre: 'Ergebnis: Etwas verhindert noch das Öffnen:',
      puertoAjeno:
        'Die Reparatur schließt keine Programme außerhalb von WolfCore: Schließen Sie es selbst oder ändern Sie den Port in den Einstellungen.',
      entendido: 'Verstanden',
      copiar: 'Bericht kopieren',
      copiado: 'Bericht kopiert',
    },
    hecho: 'Das wurde erledigt:',
    pasos: {
      instalar: 'Installiert',
      configuracion: 'Konfiguration neu erzeugt',
      encender: 'Gestartet',
      proceso: 'Gestartet',
    },
    porReparar: {
      instalar: 'Installieren',
      encender: 'Starten',
      iniciar: 'Starten',
    },
    faltaVersion: (nombre: string, pide: string): string =>
      `Das Projekt verlangt ${nombre} ${pide}, das nicht installiert ist.`,
    faltaPista: 'Klicken Sie rechts auf „Alles reparieren“, um sie zu installieren.',
    faltaUsa: (nombre: string, pide: string, usa: string): string =>
      `Das Projekt verlangt ${nombre} ${pide}, das nicht installiert ist; bis dahin wird ${usa} verwendet.`,
    instalar: 'Installieren',
    instalando: 'Wird installiert…',
    sinVersion: (nombre: string, pide: string): string =>
      `Es gibt keine Version von ${nombre} ${pide} mit offizieller Prüfsumme. Wählen Sie unter Dienste › Versionen eine andere.`,
    noInstalado: 'Nicht installiert',
    sinProyecto: (dominio: string): string => `Es gibt kein Projekt mit der Domain ${dominio}.`,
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
  revision: {
    titulo: (dominio: string): string => `${dominio} prüfen`,
    menu: 'Projekt prüfen',
    etiqueta: 'Prüfung',
    sinHacer: 'Noch nicht geprüft',
    intro:
      'WolfCore geht Ihr Projekt wie ein Besucher durch und sagt, was nicht klappt und wie Sie es beheben. Bekannte Fehler behebt es mit Ihrer Erlaubnis. Beim Prüfen sendet es keine Formulare und löscht nichts.',
    limite:
      'Zahlungen, Berechnungen und Formulare werden nicht geprüft: Testen Sie diese vor dem Veröffentlichen selbst.',
    paginas: 'Zu prüfende Seiten',
    hasta: (n: number): string => `Bis zu ${n}`,
    externos: 'Auch Links zu anderen Websites prüfen',
    externosAyuda: 'Fragt diese Websites, ob die Seite existiert. Benötigt Internet.',
    capturas: 'Beweis-Screenshots speichern',
    capturasAyuda:
      'Ein Bild der Startseite und der Seiten mit Problemen. Auf Ihrem Gerät gespeichert.',
    evidenciaTitulo: 'Beweis',
    borrarCapturas: 'Screenshots löschen',
    capturasBorradas: 'Screenshots gelöscht.',
    sesion: 'Vor der Prüfung anmelden',
    sesionAyuda:
      'Ein Fenster mit Ihrem Projekt öffnet sich, damit Sie sich anmelden und auch private Seiten geprüft werden. Die Sitzung wird danach vergessen.',
    empezar: 'Jetzt prüfen',
    otraVez: 'Erneut prüfen',
    detener: 'Stoppen',
    continuar: 'Angemeldet, weiter',
    ventanaSesion: 'Melden Sie sich an und schließen Sie dieses Fenster, um die Prüfung zu starten',
    esperandoSesion:
      'Melden Sie sich im geöffneten Fenster an. Die Prüfung beginnt, wenn Sie es schließen.',
    mirando: (ruta: string): string => `Sehe mir ${ruta} an`,
    comprobando: 'Links und Dateien werden geprüft…',
    bien: 'Alles in Ordnung: nichts zu beheben.',
    nivel: {
      grave: 'Zu beheben',
      aviso: 'Sollten Sie ansehen',
      sugerencia: 'Verbesserungen',
    },
    vistas: (n: number): string => `Geprüfte Seiten: ${n}`,
    ultima: (fecha: string): string => `Letzte Prüfung: ${fecha}`,
    resueltos: (n: number): string => `Seit dem letzten Mal behoben: ${n}`,
    pendientes: (n: number): string =>
      `Wegen des Limits nicht besucht: ${n}. Wählen Sie mehr Seiten, um sie einzuschließen.`,
    omitidos: (n: number): string =>
      `Nicht geöffnete Links, die löschen, senden oder abmelden könnten: ${n}`,
    pidenSesion: (n: number): string =>
      `Seiten mit Anmeldung: ${n}. Aktivieren Sie „Vor der Prüfung anmelden“, um sie einzuschließen.`,
    cancelada: 'Prüfung gestoppt: Dies ist nur ein Teil.',
    verPaginas: 'Geprüfte Seiten ansehen',
    mas: (n: number): string => `und ${n} weitere`,
    copiar: 'Bericht kopieren',
    copiado: 'Bericht kopiert',
    abrir: 'Seite öffnen',
    sinProblemas: 'Keine Probleme',
    tipo: {
      no_abre: 'Die Seite öffnet sich nicht',
      error_servidor: 'Die Seite hat einen internen Fehler',
      error_visible: 'Auf der Seite ist ein Fehler zu sehen',
      archivo_expuesto: 'Eine private Datei ist im Web sichtbar',
      enlace_roto: 'Link führt ins Leere',
      pagina_vacia: 'Die Seite ist leer',
      recurso_falta: 'Eine benötigte Datei fehlt',
      imagen_rota: 'Bild wird nicht angezeigt',
      error_js: 'JavaScript-Fehler',
      lenta: 'Lädt zu langsam',
      movil_desborda: 'Ragt auf dem Handy über den Rand',
      movil_sin_ajuste: 'Nicht für Handys angepasst',
      contenido_mixto: 'Unsicherer Inhalt auf einer sicheren Seite',
      certificado: 'Der Browser vertraut dem Schloss nicht',
      externo_roto: 'Link zu einer nicht mehr vorhandenen Seite',
      pesada: 'Sehr große Dateien',
      sin_titulo: 'Seite ohne Titel',
      imagen_sin_texto: 'Bild ohne Beschreibung',
      sin_nombre: 'Feld oder Knopf ohne Namen',
      sin_idioma: 'Sprache nicht angegeben',
    },
    ayuda: {
      no_abre:
        'Das Projekt hat nicht richtig geantwortet. Prüfen Sie unter Dienste, ob alles läuft, oder lassen Sie Doctor die Ursache suchen.',
      error_servidor:
        'Der Code brach mit einem Fehler ab und Besucher sehen die Seite nicht. Sehen Sie in die Protokolle: Die erste Zeile nennt den Grund, oft die Datenbank oder ein Wert in der .env.',
      error_visible:
        'Die Seite öffnet sich, zeigt aber eine Fehlermeldung des Codes. Sie nennt Datei und Zeile: Beheben Sie es dort.',
      archivo_expuesto:
        'Wer diese Adresse öffnet, sähe interne Daten, sogar Schlüssel. Lassen Sie nur den öffentlichen Ordner ausliefern (bei Laravel public) und veröffentlichen Sie erst danach.',
      enlace_roto:
        'Beim Klick erscheint „nicht gefunden“. Korrigieren Sie die Adresse auf dieser Seite oder legen Sie die fehlende an.',
      pagina_vacia:
        'Sie antwortet, zeigt aber nichts. Meist ein JavaScript-Fehler oder ein fehlender Build: Führen Sie npm run build aus oder starten Sie den Entwicklungsprozess.',
      recurso_falta:
        'Ohne sie fehlen eventuell Stile oder Funktionen. Prüfen Sie den Dateinamen; mit Vite führen Sie npm run build aus.',
      imagen_rota:
        'Prüfen Sie, ob die Datei existiert und der Name stimmt, auch Großbuchstaben. Bei Laravel und hochgeladenen Bildern: php artisan storage:link.',
      error_js:
        'Man sieht es nicht sofort, aber ein Knopf, Menü oder eine Liste reagiert eventuell nicht. Die Meldung sagt, was fehlschlug.',
      lenta:
        'Auch beim zweiten Versuch über 3 Sekunden. Meist eine lange Liste ohne Seitenaufteilung, viele Datenbankabfragen oder große Bilder.',
      movil_desborda:
        'Man muss seitlich scrollen. Das Detail nennt das Element: Geben Sie ihm höchstens 100 % Breite oder setzen Sie eine Tabelle in einen scrollbaren Kasten.',
      movil_sin_ajuste:
        'Auf dem Handy erscheint sie winzig. Fügen Sie in <head> ein: <meta name="viewport" content="width=device-width, initial-scale=1">',
      contenido_mixto:
        'Der Browser kann ihn blockieren. Ersetzen Sie http:// durch https://; bei Laravel prüfen Sie auch APP_URL.',
      certificado:
        'Beim Öffnen erscheint „nicht sicher“. Öffnen Sie HTTPS und installieren Sie das lokale WolfCore-Zertifikat.',
      externo_roto:
        'Die Zielseite existiert nicht. Aktualisieren Sie die Adresse oder entfernen Sie den Link.',
      pesada:
        'Bei langsamer Verbindung dauert es lange. Verkleinern Sie Bilder oder wandeln Sie sie unter Werkzeuge › Bilder in WebP um.',
      sin_titulo: 'Er steht im Tab und bei Google. Setzen Sie ihn in <title> innerhalb von <head>.',
      imagen_sin_texto:
        'Blinde Menschen und Google wissen nicht, was zu sehen ist. Ergänzen Sie alt="was man sieht" oder alt="" bei reiner Zierde.',
      sin_nombre:
        'Es ist unklar, wozu es dient. Geben Sie dem Feld ein <label> oder einem Symbolknopf aria-label="was er tut".',
      sin_idioma:
        'Browser bieten eventuell eine falsche Übersetzung an. Geben Sie die Sprache am Anfang an: <html lang="de">.',
    },
    reales:
      'Dieses Projekt nutzt echte Daten. Die Prüfung öffnet nur Seiten; sichern Sie trotzdem vorher die Datenbank, falls eine beim Öffnen Daten ändert.',
    arreglo: {
      encender_base: 'Datenbank starten',
      dependencias: 'Fehlendes installieren',
      clave_app: 'Projektschlüssel erstellen',
      base: 'Datenbank erstellen',
      tablas: 'Fehlende Tabellen erstellen',
      compilar: 'Stile kompilieren',
      imagenes: 'Hochgeladene Bilder verknüpfen',
    },
    arreglarTodo: (n: number): string => `Mögliches beheben (${n})`,
    arreglar: 'Beheben',
    confirmar: (nombre: string): string => `${nombre} beheben?`,
    seHara: 'Das wird in Ihrem Projekt getan. Ihr Code wird nicht geändert.',
    conCopia: 'Zuerst wird die Datenbank gesichert. Schlägt das fehl, wird nichts geändert.',
    arreglando: 'Wird behoben… Das kann einige Minuten dauern.',
    hecho: 'Behoben. Es wird zur Bestätigung erneut geprüft.',
    sinArreglar: 'Die Behebung konnte nicht abgeschlossen werden.',
    copiaEn: (ruta: string): string => `Datenbankkopie: ${ruta}`,
    preguntarTodo: 'Zen-Pas zu allem fragen',
    pregunta: (nombre: string): string =>
      `Ich habe mein Projekt ${nombre} geprüft, mit diesem Ergebnis. Was behebe ich zuerst und wie, Schritt für Schritt?`,
    doctorTitulo: 'Projekte mit Problemen',
    verYArreglar: 'Ansehen und beheben',
    aplicado: 'Behoben.',
  },
  temas: {
    propios: 'Ihre Designs',
    crear: 'Design erstellen',
    editar: (nombre: string): string => `„${nombre}“ bearbeiten`,
    tituloNuevo: 'Neues Design',
    tituloEditar: 'Design bearbeiten',
    ayuda:
      'Ändern Sie die Farben und sehen Sie sofort das Ergebnis. Nichts wird übernommen, bevor Sie speichern.',
    nombre: 'Name des Designs',
    nombreInicial: 'Mein Design',
    nombreFalta: 'Geben Sie dem Design einen Namen.',
    partir: 'Ausgehen von den Farben von',
    fondo: 'Hintergrund',
    degradado: 'Hintergrund mit Verlauf',
    fondo2: 'Zweite Hintergrundfarbe',
    tarjeta: 'Karten und Menü',
    acento: 'Hauptfarbe',
    texto: 'Text',
    vista: 'So wird es aussehen',
    modoClaro: 'Helles Design',
    modoOscuro: 'Dunkles Design',
    legible: 'Mit diesen Farben ist alles gut lesbar.',
    ajustado: (colores: string): string =>
      `Damit alles gut lesbar ist, wird beim Anzeigen leicht angepasst: ${colores}.`,
    guardar: 'Speichern und verwenden',
    borrar: 'Design löschen',
    borrarAviso: (nombre: string): string =>
      `„${nombre}“ löschen? Es lässt sich nicht wiederherstellen. Wenn Sie es gerade verwenden, kehrt das WolfCore-Design zurück.`,
    lleno: (max: number): string =>
      `Sie haben bereits ${max} Designs dieser Art. Löschen Sie eines, um ein weiteres zu speichern.`,
    creado: 'Von Ihnen erstellt',
    acentoAqui:
      'Dieses Design nutzt seine eigene Hauptfarbe: Sie können sie beim Bearbeiten ändern.',
  },
  avance: {
    corregir: (nombre: string): string =>
      `Beheben Sie im Code von „${nombre}“ diese bei der Prüfung gefundenen Fehler, ohne sonst etwas zu ändern:`,
    restante: (x: string): string => `Noch etwa ${x}`,
    paso: (a: number, b: number): string => `Schritt ${a} von ${b}`,
    memoria: {
      medir: 'Speicher wird gemessen',
      elegir: 'Programme werden ausgewählt',
      vaciar: (n: number): string => `Speicher von ${n} Programmen wird freigegeben`,
      cache: 'Cache wird geleert: Bestätigen Sie die Windows-Abfrage',
      comprobar: 'Ergebnis wird geprüft',
    },
  },
  revisarFicha: {
    nombre: 'Projekt prüfen',
    descripcion:
      'Testet Ihr Projekt wie ein Besucher: findet defekte Seiten, Fehler und Sicherheitslücken und erklärt, wie Sie sie beheben.',
  },
  revisarHerr: {
    elegir: 'Wählen Sie das Projekt, das Sie testen möchten.',
    sinProyectos:
      'Sie haben noch keine Projekte. Fügen Sie eines hinzu und prüfen Sie es dann hier.',
    revisar: 'Prüfen',
    irProyectos: 'Zu den Projekten',
  },
  gitRepo: {
    nota: 'Sehen Sie, was sich geändert hat, speichern Sie es mit einem Commit und laden Sie es von hier hoch. Nichts wird ohne Ihre Bestätigung hochgeladen.',
    botonAyuda: 'Änderungen, Commits, Branches und Aktivität dieses Projekts',
    subir: 'Hochladen',
    subirTitulo: 'Ihre Commits hochladen?',
    subirTexto: (rama: string): string =>
      `Die Commits des Branches „${rama}“ werden an das entfernte Repository gesendet. Vorhandenes wird dort weder gelöscht noch ersetzt.`,
    subido: (n: number, destino: string): string => `Nach ${destino} hochgeladene Commits: ${n}`,
    alDia: 'Es war bereits alles hochgeladen.',
    traerPrimero:
      'Nichts wurde hochgeladen: Das entfernte Repository enthält Commits, die Sie nicht haben. Holen Sie die Änderungen und laden Sie erneut hoch.',
    sinRemoto: 'Dieses Projekt ist noch nicht auf GitHub. Veröffentlichen Sie es über seine Karte.',
    sinCommits:
      'Es wurde nichts hochgeladen: Dieses Projekt hat noch keinen Commit. Machen Sie mindestens einen und laden Sie erneut hoch.',
    nadaQueSubir: 'Es gibt nichts Neues zum Hochladen.',
    bloqueadoSubir:
      'Nichts wurde hochgeladen: Diese Dateien enthalten Schlüssel oder private Daten, die sichtbar würden.',
    bloqueadoPreparar:
      'Aus Sicherheitsgründen ausgelassen: Sie scheinen Schlüssel oder Datenkopien zu enthalten.',
    consejoClaves:
      'Bewahren Sie Schlüssel in der Datei .env auf und tragen Sie sie in .gitignore ein. Wurde ein Schlüssel schon einmal hochgeladen, ändern Sie ihn.',
    incluir: (ruta: string): string => `${ruta} in den Commit aufnehmen`,
    ejemplo: 'Schreiben Sie, was sich geändert hat, z. B.: Kontaktformular korrigieren',
    seGuardan: (n: number): string => `Zu speichernde Dateien: ${n}`,
    marque: 'Markieren Sie die Dateien, die Sie speichern möchten.',
    firmaTitulo: 'Mit welchem Namen signieren Sie Ihre Änderungen?',
    firmaTexto:
      'Git verlangt für jeden Commit einen Namen und eine E-Mail-Adresse. Sie werden nur in diesem Projekt gespeichert. Wenn Sie es veröffentlichen, ist die E-Mail-Adresse im Repository sichtbar.',
    firmaNombre: 'Name',
    firmaCorreo: 'E-Mail-Adresse',
    actividad: 'Aktivität',
    actividadAyuda:
      'Was in diesem Projekt passiert ist, Neuestes zuerst: Commits, Uploads, GitHub, Fehler und Prüfungen.',
    filtroTodo: 'Alles',
    filtroCambios: 'Änderungen',
    filtroErrores: 'Fehler und Prüfung',
    subida: (destino: string): string => `Änderungen nach ${destino} hochgeladen`,
    recibido: (destino: string): string => `Änderungen von ${destino} erhalten`,
    veces: (n: number): string => `${n}-mal gesehen`,
    revisionBien: 'Projektprüfung: alles in Ordnung',
    revisionMal: (n: number): string => `Projektprüfung: ${n} zu beheben`,
    sinActividad: 'Hier gibt es noch nichts anzuzeigen.',
    copiar: 'Bericht kopieren',
    deshacer: 'Rückgängig',
    deshacerArchivo: (r: string): string => `Änderungen an ${r} rückgängig machen`,
    deshacerGrupo: 'Alle rückgängig',
    deshacerGrupoAyuda: 'Setzt diese Dateien auf den Stand des letzten Commits zurück',
    deshacerTitulo: 'Änderungen rückgängig machen?',
    deshacerTexto: (n: number, l: string): string =>
      `Sie kehren zum Stand des letzten Commits zurück; neue Dateien werden entfernt. Dateien: ${n} (${l}). Vorher wird eine Kopie gespeichert, die Sie mit „Rückgängiges wiederherstellen“ zurückholen können.`,
    deshecho: (n: number): string => `Rückgängig gemachte Änderungen: ${n}`,
    recuperar: (n: number): string => `Rückgängiges wiederherstellen (${n})`,
    recuperarAyuda: 'Rückgängig gemachte Änderungen sind in einer Kopie gespeichert.',
    recuperado: 'Das Rückgängige wurde wiederhergestellt.',
  },
  crearImagenesFicha: {
    nombre: 'Bilder erstellen',
    descripcion:
      'Erzeugen Sie Bilder per KI aus einer Beschreibung oder bearbeiten Sie ein hochgeladenes; mit Gemini, OpenAI oder einem lokalen Server.',
  },
  editarIaFicha: {
    nombre: 'Mit KI bearbeiten',
    descripcion:
      'Bitten Sie um eine Änderung an Ihrem Projekt und sehen Sie sie in Rot und Grün, bevor Sie sie annehmen, mit der Live-Seite daneben.',
  },
  editarIa: {
    proyecto: 'Projekt',
    quien: 'Wer die Änderung macht',
    conModelo: 'KI-Modell',
    conAsistente: 'Abo',
    elegirAsistente: 'Assistenten wählen',
    sinInstalar: 'nicht installiert',
    sinAsistentes:
      'Um Ihr Abo zu nutzen, installieren Sie zuerst einen dieser Assistenten und melden Sie sich an.',
    irAgentes: 'Assistenten installieren',
    notaAsistente:
      'Er arbeitet mit einer Kopie des Projekts, ohne .env und Schlüssel. Ihr Code geht an den Anbieter Ihres Abos.',
    vacioTitulo: 'Was möchten Sie ändern?',
    vacioTexto:
      'Bitten Sie in eigenen Worten. Nichts wird ins Projekt geschrieben, bevor Sie es annehmen, und Sie können es immer rückgängig machen.',
    ejemplo1: 'Ändere die Farbe der Hauptschaltfläche und runde ihre Ecken ab',
    ejemplo2: 'Füge ein Kontaktformular mit Name, E-Mail und Nachricht hinzu',
    ejemplo3: 'Suche Fehler im Code und behebe sie',
    pedir: 'Gewünschte Änderung eingeben…',
    seguir: 'Weitere Anpassung…',
    archivos: 'Dateien im Fokus (optional)',
    enviar: 'Änderungen vorschlagen',
    detener: 'Anhalten',
    trabajando: 'Arbeitet an Ihrem Projekt…',
    fasePensando: 'Denkt nach…',
    faseEscribiendo: 'Schreibt die Antwort…',
    faseEditando: (archivo: string): string => `Bearbeitet ${archivo}…`,
    faseRevisando: 'Prüft das Ergebnis…',
    plan: 'Plan',
    sinPropuesta: 'Es wurde keine Dateiänderung vorgeschlagen.',
    sinPropuestaPista:
      'Sehr kleine Modelle behaupten manchmal, etwas geändert zu haben, ohne es zu tun: Versuchen Sie ein größeres Modell oder einen Abo-Assistenten.',
    editar: 'Bearbeiten',
    editarAyuda:
      'Passen Sie den Vorschlag von Hand an (ein Text, ein Emoji…), bevor Sie ihn annehmen.',
    guardarEdicion: 'Änderungen speichern',
    editado: 'Gespeichert: Prüfen Sie es und nehmen Sie es an, um es ins Projekt zu schreiben.',
    descartado: 'Änderung abgelehnt: Die Datei bleibt, wie sie war.',
    proponiendo: 'Schlägt vor…',
    faseLeyendo: 'Liest die Datei…',
    nueva: 'Neue Unterhaltung',
    cambios: 'Änderungen',
    vista: 'Live-Ansicht',
    historial: 'Verlauf',
    pasos: (n: number): string => `Schritte: ${n}`,
    pasoLeer: 'Gelesen:',
    pasoBuscar: 'Gesucht:',
    pasoEditar: 'Schlägt Änderung vor:',
    pasoCrear: 'Schlägt neue Datei vor:',
    pasoBorrar: 'Schlägt Löschen vor:',
    pasoCorregir: 'Korrigiert den Vorschlag für',
    pasoOmitir: 'Nicht geteilt:',
    sinCambios:
      'Hier sehen Sie jede vorgeschlagene Änderung: rot, was wegfällt, grün, was hinzukommt.',
    aMedias: 'Es wurde vor dem Ende angehalten. Sie können um Fortsetzung bitten.',
    nada: 'Die Änderung konnte nicht vorgeschlagen werden. Beschreiben Sie sie genauer oder wählen Sie ein stärkeres Modell.',
    aceptar: 'Annehmen',
    rechazar: 'Ablehnen',
    deshacer: 'Rückgängig',
    aceptarTodo: 'Alles annehmen',
    rechazarTodo: 'Alles ablehnen',
    deshacerTodo: 'Alles rückgängig',
    aceptado: 'Angenommen',
    rechazado: 'Abgelehnt',
    nuevo: 'Neu',
    seBorra: 'Wird gelöscht',
    quedan: (n: number): string => `Offen: ${n}`,
    decidido: 'Alles entschieden',
    iguales: (n: number): string => `Unveränderte Zeilen: ${n}`,
    seQuita: 'Entfällt',
    sePone: 'Neu',
    ajeno:
      'Diese Datei wurde woanders geändert. Damit nichts überschrieben wird, bitten Sie erneut um die Änderung.',
    fallos: (lista: string): string => `Nicht geschrieben, da woanders geändert: ${lista}`,
    enProyecto: 'Ist jetzt in Ihrem Projekt',
    historialVacio:
      'Ihre Unterhaltungen zu diesem Projekt bleiben hier, um sie fortzusetzen oder eine Änderung später rückgängig zu machen.',
    resumen: (n: number, a: number, p: number): string =>
      `Dateien: ${n} · Angenommen: ${a} · Offen: ${p}`,
    abrir: 'Öffnen',
    borrar: 'Löschen',
    borrarTexto:
      'Diese Unterhaltung wird gelöscht, und ihre Änderungen lassen sich hier nicht mehr rückgängig machen. Projektdateien bleiben unberührt.',
    movil: 'Telefon',
    tableta: 'Tablet',
    escritorio: 'Voll',
    ancho: 'Seitenbreite',
    atras: 'Zurück',
    recargar: 'Neu laden',
    navegador: 'Im Browser öffnen',
    vistaFallo: 'Die Seite wurde nicht geöffnet. Prüfen Sie gleich hier, was fehlt:',
    errores: (n: number): string => `Fehler auf der Seite: ${n}`,
    sinErrores: 'Keine Fehler auf der Seite',
    corregir: 'Korrektur anfordern',
    corregirTexto: (url: string): string =>
      `Die Seite ${url} zeigt diese Fehler. Finde die Ursache und behebe sie:`,
    sinProyectos: 'Sie haben noch keine Projekte. Fügen Sie eines hinzu und kommen Sie zurück.',
    secretos:
      'Etwas, das wie ein Schlüssel aussah, wurde vor dem Senden aus Ihrer Nachricht entfernt.',
    origen: 'Mit KI bearbeiten',
  },
  versiones: {
    titulo: 'Versionen',
    cambiar: 'Ändern',
    ocultar: 'Ausblenden',
    verResumen: 'PHP, Python, Node…',
    resumenVacio: 'Keine Version gewählt',
    explicacion:
      'Wählen Sie die Version jeder Sprache für dieses Projekt. Beim Übernehmen wird die Konfiguration aktualisiert, seine Prozesse werden neu gestartet und Benötigtes wird gestartet.',
    ninguna: 'Dieses Projekt nutzt keine Sprachen mit wählbaren Versionen.',
    automatica: 'Automatisch (die, die das Projekt verlangt)',
    elegir: (n: string): string => `${n}-Version`,
    sinInstaladas: (n: string): string => `Keine ${n}-Version installiert`,
    instalarOtra: 'Andere installieren',
    aplicar: 'Übernehmen',
    elijaOtra: 'Wählen Sie eine andere Version aus der Liste, um sie anzuwenden.',
    aplicado: 'Versionen geändert.',
    fallo: 'Version konnte nicht geändert werden',
    falta: (n: string, v: string): string => `${n} ${v} (nicht installiert)`,
    puertosPhp: 'Intern für PHP (FastCGI), fest je Version',
  },
};
