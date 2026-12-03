import type { TextosTerminalRemota } from './es';

const plural = (n: number, eins: string, mehrere: string): string =>
  `${n} ${n === 1 ? eins : mehrere}`;

export const terminalRemotaDe: TextosTerminalRemota = {
  lista: {
    nombre: 'Remote-Terminal (SSH und Telnet)',
    descripcion:
      'Verbinden Sie sich per SSH (oder Telnet) mit einem Server wie mit PuTTY: mehrere Tabs, geprüfter Fingerabdruck, .cast-Aufzeichnung und Player.',
  },
  codigos: {
    'terminal.host_invalido': 'Der Server ist kein gültiger Name und keine gültige IP-Adresse.',
    'terminal.puerto_invalido': 'Der Port muss zwischen 1 und 65535 liegen.',
    'terminal.usuario_invalido':
      'Der Benutzername ist ungültig (Buchstaben, Ziffern und . _ - @ \\ $).',
    'terminal.sesion_no_existe': 'Diese Sitzung existiert nicht mehr.',
    'terminal.demasiadas_sesiones':
      'Es sind bereits {maximo} Sitzungen geöffnet: Schließen Sie eine, um eine weitere zu öffnen.',
    'terminal.demasiados_hosts':
      'Es sind bereits {maximo} Server gespeichert: Löschen Sie einen, um einen weiteren zu speichern.',
    'terminal.host_no_existe': 'Dieser Server ist nicht mehr gespeichert.',
    'terminal.confirmacion_requerida': 'Bestätigen Sie die Aktion im Fenster von WolfCore Dev.',
    'terminal.escritura_grande': 'Was Sie einfügen möchten, ist zu groß.',
    'terminal.conexion_rechazada':
      'Der Server hat die Verbindung abgelehnt: Prüfen Sie den Port und ob der Dienst läuft.',
    'terminal.host_desconocido': 'Dieser Server wurde nicht gefunden: Prüfen Sie den Namen (DNS).',
    'terminal.plazo': 'Der Server hat nicht rechtzeitig geantwortet.',
    'terminal.conexion_cortada': 'Die Verbindung wurde unterbrochen.',
    'terminal.red': 'Es konnte keine Verbindung zum Server hergestellt werden.',
    'ssh.autenticacion_fallo':
      'Der Server hat die Anmeldedaten nicht akzeptiert (Benutzer, Passwort oder Schlüssel).',
    'ssh.contrasena_no_coincide':
      'Das gespeicherte Passwort gehört zu einem anderen Server oder Benutzer: Geben Sie es für dieses Ziel ein.',
    'ssh.contrasena_requerida': 'Geben Sie das Passwort ein.',
    'ssh.clave_no_elegida': 'Wählen Sie die Datei des privaten Schlüssels.',
    'ssh.clave_ilegible': 'Die gewählte Datei ist kein gültiger privater Schlüssel.',
    'ssh.frase_requerida': 'Der private Schlüssel ist mit einer Passphrase geschützt.',
    'ssh.frase_incorrecta': 'Die Passphrase ist nicht korrekt.',
    'ssh.agente_no_disponible':
      'Der SSH-Agent konnte nicht verwendet werden: Prüfen Sie, ob der Dienst OpenSSH Authentication Agent (oder Pageant) läuft und Schlüssel enthält.',
    'ssh.huella_cambiada':
      'Der Fingerabdruck des Servers hat sich geändert: Die Verbindung wurde blockiert, weil es sich um einen Angriff handeln könnte.',
    'ssh.huella_rechazada':
      'Dem Fingerabdruck des Servers wurde nicht vertraut: Es wurde keine Verbindung hergestellt.',
    'ssh.shell_fallo': 'Der Server hat keine Terminalsitzung geöffnet.',
    'cast.invalido': 'Die Datei ist keine gültige asciicast-Aufzeichnung (.cast).',
    'cast.demasiado_grande': 'Die Aufzeichnung überschreitet die Grenze von {megas} MB.',
    'cast.sin_grabacion': 'Es gibt keine Aufzeichnung zum Speichern.',
    'cast.ya_grabando': 'Diese Sitzung wird bereits aufgezeichnet.',
    'asciinema.servidor_invalido':
      'Der asciinema-Server ist ungültig: Verwenden Sie eine https-Adresse ohne Pfad (zum Beispiel https://asciinema.org).',
    'asciinema.no_autorizado': 'Der asciinema-Server hat diesen Computer nicht akzeptiert.',
    'asciinema.cuenta_requerida':
      'Der Server verlangt, diesen Computer mit einem Konto zu verknüpfen: Klicken Sie auf „Mit meinem Konto verknüpfen“ und versuchen Sie es erneut.',
    'asciinema.demasiado_grande': 'Die Aufzeichnung ist größer, als der Server zulässt.',
    'asciinema.rechazado': 'Der Server hat die Aufzeichnung abgelehnt (ungültiges Format).',
    'asciinema.fallo': 'Der asciinema-Server hat mit einem Fehler geantwortet ({estado}).',
    'asciinema.red': 'Es konnte keine Verbindung zum asciinema-Server hergestellt werden.',
    'asciinema.respuesta_invalida': 'Die Antwort des asciinema-Servers ist ungültig.',
  },
  ui: {
    pestanaSesiones: 'Sitzungen',
    pestanaReproductor: 'Player',
    nuevaConexion: 'Neue Verbindung',
    cerrarPestana: 'Tab schließen',
    guardados: 'Gespeicherte Server',
    sinGuardados: 'Noch keine gespeicherten Server.',
    importarPutty: 'Aus PuTTY importieren',
    puttyTitulo: 'In PuTTY gespeicherte Sitzungen',
    puttyAyuda:
      'Wählen Sie die aus, die Sie hier speichern möchten. Server, Port, Benutzer und Schlüsselpfad werden übernommen; niemals Passwörter.',
    puttyVacio: 'Es wurden keine in PuTTY gespeicherten SSH- oder Telnet-Sitzungen gefunden.',
    puttyImportar: (n: number) => `${plural(n, 'Sitzung', 'Sitzungen')} importieren`,
    puttyHecho: (n: number) => `${plural(n, 'Sitzung', 'Sitzungen')} importiert.`,
    protocolo: 'Protokoll',
    servidor: 'Server',
    servidorPlaceholder: 'server.beispiel.de oder 192.168.1.10',
    puerto: 'Port',
    usuario: 'Benutzer',
    autenticacion: 'Authentifizierung',
    authContrasena: 'Passwort',
    authClave: 'Privater Schlüssel',
    authAgente: 'SSH-Agent',
    contrasena: 'Passwort',
    contrasenaAyuda:
      'Wird für diese Verbindung verwendet und nicht gespeichert, außer Sie aktivieren „Merken“.',
    recordar: 'Passwort auf diesem Computer merken (verschlüsselt)',
    recordarSoloGuardado: 'Um das Passwort zu merken, speichern Sie zuerst den Server.',
    contrasenaGuardada: 'Für diesen Server ist ein Passwort gespeichert.',
    olvidarContrasena: 'Gemerktes Passwort löschen',
    contrasenaOlvidada: 'Gemerktes Passwort gelöscht',
    clave: 'Schlüsseldatei',
    elegirClave: 'Auswählen…',
    sinClave: 'Kein Schlüssel ausgewählt',
    claveAyuda:
      'ed25519, ECDSA oder RSA (OpenSSH, PEM oder PuTTY .ppk). Hat er eine Passphrase, wird sie beim Verbinden abgefragt und nicht gespeichert.',
    agente: 'Agent',
    agenteOpenssh: 'OpenSSH (Windows-Dienst)',
    agentePageant: 'Pageant (PuTTY)',
    keepalive: 'Verbindung aufrechterhalten (keep-alive)',
    nombre: 'Name',
    nombrePlaceholder: 'Mein Server',
    guardar: 'Server speichern',
    guardado: 'Server gespeichert',
    conectar: 'Verbinden',
    editar: 'Bearbeiten',
    borrar: 'Löschen',
    borrarTitulo: 'Server löschen',
    borrarTexto: (n: string) =>
      `„${n}“ und das gemerkte Passwort, falls vorhanden, werden gelöscht. Bekannte Fingerabdrücke bleiben erhalten.`,
    avisoTelnetTitulo: 'Telnet verschlüsselt nichts',
    avisoTelnet:
      'Alles, was Sie eingeben, auch Benutzernamen und Passwörter, wird im Klartext über das Netzwerk übertragen. Verwenden Sie es nur in vertrauenswürdigen Netzwerken, um zu testen, ob ein Port antwortet, oder um mit alten Geräten zu kommunizieren.',
    fases: {
      conectando: 'Verbinden…',
      huella: 'Server wird geprüft…',
      autenticando: 'Authentifizierung…',
      conectado: 'Verbunden',
      cerrado: 'Getrennt',
    },
    grabar: 'Aufzeichnen',
    detener: 'Aufnahme stoppen',
    grabando: 'Aufzeichnung läuft',
    buscar: 'Suchen',
    buscarPlaceholder: 'Im Terminal suchen',
    anterior: 'Zurück',
    siguiente: 'Weiter',
    copiar: 'Kopieren',
    pegar: 'Einfügen',
    copiado: 'In die Zwischenablage kopiert',
    sinSeleccion: 'Markieren Sie Text im Terminal, um ihn zu kopieren.',
    reconectar: 'Neu verbinden',
    cerrarSesion: 'Sitzung schließen',
    atajos:
      'Strg+Umschalt+C kopiert und Strg+Umschalt+V fügt ein (Strg+C unterbricht weiterhin auf dem Server).',
    guardadaNoAplica: (destino: string) =>
      `Das gespeicherte Passwort gilt für ${destino}: Bei geändertem Server, Port oder Benutzer wird es nicht verwendet. Geben Sie es ein oder wählen Sie den gespeicherten Server erneut.`,
    enlaceTitulo: 'Link öffnen',
    enlaceTexto: 'Diese Adresse wird in Ihrem Browser geöffnet:',
    enlaceAbrir: 'Im Browser öffnen',
    pegarControl: (n: number) =>
      `Aus dem eingefügten Text entfernte Steuerzeichen (z. B. ESC), da sie das Terminal manipulieren könnten: ${n}.`,
    huellaNuevaTitulo: 'Erste Verbindung mit diesem Server',
    huellaNuevaTexto:
      'WolfCore Dev kennt den Schlüssel dieses Servers noch nicht. Vergleichen Sie den Fingerabdruck mit dem, den Ihnen der Administrator nennt (zum Beispiel mit „ssh-keygen -lf“ auf dem Server), bevor Sie ihm vertrauen.',
    huellaServidor: 'Server',
    huellaAlgoritmo: 'Schlüsseltyp',
    huellaHuella: 'SHA256-Fingerabdruck',
    confiar: 'Vertrauen und verbinden',
    noConfiar: 'Nicht vertrauen',
    huellaCambiadaTitulo: 'Der Fingerabdruck des Servers hat sich GEÄNDERT: Verbindung blockiert',
    huellaCambiadaTexto:
      'Der Schlüssel dieses Servers ist nicht der, der beim ersten Mal gespeichert wurde. Vielleicht wurde er neu installiert oder sein Schlüssel geändert, es kann sich aber auch um einen Angriff handeln (jemand gibt sich als der Server aus). Fahren Sie nicht fort, ohne es mit dem Administrator zu klären.',
    huellaAnterior: 'Gespeicherter Fingerabdruck',
    huellaNueva: 'Jetzt vorgelegter Fingerabdruck',
    borrarHuella: 'Alten Fingerabdruck löschen',
    borrarHuellaTitulo: 'Gespeicherten Fingerabdruck löschen?',
    borrarHuellaTexto:
      'Tun Sie dies nur, wenn der Administrator des Servers bestätigt hat, dass sich sein Schlüssel geändert hat. Bei der nächsten Verbindung müssen Sie den neuen Fingerabdruck bestätigen.',
    huellaBorrada: 'Fingerabdruck gelöscht. Verbinden Sie sich neu, um den neuen zu prüfen.',
    fraseTitulo: 'Passphrase des Schlüssels',
    fraseTexto:
      'Der private Schlüssel ist geschützt. Geben Sie seine Passphrase ein: Sie wird nur für diese Verbindung verwendet und nicht gespeichert.',
    frase: 'Passphrase',
    contrasenaTitulo: (destino: string) => `Passwort für ${destino}`,
    aceptar: 'OK',
    cancelar: 'Abbrechen',
    pegarTitulo: 'Mehrere Zeilen einfügen',
    pegarTexto: (n: number) =>
      `Sie fügen gleich ${plural(n, 'Zeile', 'Zeilen')} ein. Jeder Zeilenumbruch kann einen Befehl auf dem Server ausführen.`,
    pegarConfirmar: 'Einfügen',
    grabarTitulo: 'Diese Sitzung aufzeichnen',
    grabarTexto:
      'Ab jetzt wird alles, was auf dem Bildschirm erscheint, im asciicast-Format (.cast, dem von asciinema) gespeichert, auch angezeigte Geheimnisse (Schlüssel, Tokens, Umgebungsvariablen).',
    grabarEntrada: 'Auch meine Eingaben aufzeichnen',
    grabarEntradaAviso:
      'Standardmäßig aus: Es würde erfasst, was Sie ohne Echo eingeben, etwa Passwörter.',
    grabarEmpezar: 'Aufzeichnung starten',
    grabacionTitulo: 'Aufzeichnung gestoppt',
    grabacionResumen: (tiempo: string, kb: number) => `${tiempo} · ${kb} KB`,
    grabacionLlena:
      'Die Aufzeichnung hat die Größengrenze erreicht und wurde automatisch gestoppt.',
    grabacionPendiente: 'Es gibt eine nicht gespeicherte Aufzeichnung.',
    guardarCast: '.cast speichern…',
    descartar: 'Verwerfen',
    guardadaEn: (ruta: string) => `Aufzeichnung gespeichert unter ${ruta}`,
    reproducir: 'Abspielen',
    subir: 'Zu asciinema hochladen…',
    abrirCast: '.cast öffnen…',
    reproductorVacio:
      'Öffnen Sie eine .cast-Aufzeichnung (asciicast v1, v2 oder v3), um sie hier anzusehen.',
    reproducirBoton: 'Abspielen',
    pausa: 'Pause',
    velocidad: 'Geschwindigkeit',
    saltarSilencios: 'Lange Pausen überspringen',
    desdeElPrincipio: 'Von Anfang an',
    progreso: 'Fortschritt',
    sinTitulo: 'Ohne Titel',
    tamanoTerminal: (c: number, f: number) => `${c}×${f}`,
    subirTitulo: 'Zu asciinema hochladen',
    subirAviso:
      'Die Aufzeichnung wird AUSSERHALB dieses Computers auf dem angegebenen Server veröffentlicht und kann Geheimnisse enthalten, die auf dem Bildschirm erschienen sind. Prüfen Sie sie vor dem Hochladen.',
    titulo: 'Titel',
    visibilidad: 'Sichtbarkeit',
    visibilidades: {
      unlisted: 'Nicht gelistet (nur mit dem Link)',
      private: 'Privat (nur Ihr Konto)',
      public: 'Öffentlich',
    },
    servidorAsciinema: 'Server',
    servidorAsciinemaAyuda: 'asciinema.org oder ein eigener (https).',
    revisando: 'Aufzeichnung wird geprüft…',
    secretosEncontrados: (n: number) =>
      `${plural(n, 'mögliches Geheimnis', 'mögliche Geheimnisse')} im angezeigten Bildschirminhalt gefunden. Prüfen Sie die Aufzeichnung vor dem Hochladen.`,
    sinSecretos: 'Keine bekannten Geheimnisse gefunden (prüfen Sie sie trotzdem).',
    conEntrada:
      'Diese Aufzeichnung enthält die Eingaben (Tastenanschläge): Sie kann Passwörter enthalten.',
    vincularTexto:
      'Ohne Verknüpfung wird die Aufzeichnung anonym hochgeladen und der Server kann sie nach einiger Zeit löschen. Um sie in Ihrem Konto zu behalten, verknüpfen Sie diesen Computer: Die Seite öffnet sich in Ihrem Browser.',
    vincular: 'Mit meinem Konto verknüpfen',
    subirConfirmar: 'Hochladen',
    subida: 'Aufzeichnung hochgeladen',
    copiarEnlace: 'Link kopieren',
    abrirEnlace: 'Öffnen',
    enlaceCopiado: 'Link kopiert',
  },
};
