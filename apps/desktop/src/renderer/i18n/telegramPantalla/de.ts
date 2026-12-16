import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en de. Misma forma que `es.ts`. */
export const telegramPantallaDe: TextosTelegramPantalla = {
  descripcion:
    'Ihr Telegram-Bot: Verbindung, Unterhaltung, antwortendes Modell, Ereignisse, erlaubte Befehle und Sicherheits-PIN.',
  etiquetaPestanas: 'Telegram-Bereiche',
  pestanas: {
    conexion: 'Verbindung',
    conversacion: 'Unterhaltung',
    modelo: 'Modell',
    eventos: 'Ereignisse',
    comandos: 'Befehle und Berechtigungen',
    seguridad: 'Sicherheit (PIN)',
  },
  tarjetaAjustes: {
    texto:
      'Telegram hat einen eigenen Bildschirm: Verbindung, Unterhaltung, antwortendes Modell und Ereignisse.',
    abrir: 'Telegram öffnen',
  },
  modelo: {
    titulo: 'Antwortendes Modell',
    ayuda:
      'Freier Text im Chat wird von Zen-Pas mit dem hier gewählten Modell beantwortet: einem auf diesem Computer oder einem in KI eingerichteten Anbieter.',
    responde: 'Antwortet mit: {modelo}',
    sinModelo:
      'Derzeit ist kein Modell verfügbar: Der Bot meldet im Chat, dass er nicht antworten kann.',
    nube: 'Nachrichten aus dem Telegram-Chat werden an {proveedor} gesendet.',
    nubeAyuda:
      'Der Bot weist Sie beim ersten Mal im Chat darauf hin und wartet auf Ihr „Ja“. Der Geheimnisschutz bleibt aktiv: Eine Nachricht mit Schlüsseln wird nicht gesendet.',
    ultima: 'Letzte Antwort: {modelo}, {segundos} s.',
    lentaTitulo: 'Das lokale Modell antwortet langsam',
    lenta:
      'Die letzte Antwort dauerte {segundos} s. Versuchen Sie ein leichteres lokales Modell oder eines in der Cloud (dann verlässt der Chat-Text Ihren Computer).',
    irIa: 'Modelle in KI ansehen',
    escribiendo: 'Während das Modell nachdenkt, zeigt der Chat „schreibt …“.',
  },
  conversacion: {
    titulo: 'Unterhaltung',
    ayuda:
      'Was der verknüpfte Chat empfangen und gesendet hat, ohne Token und Schlüssel. Nur auf diesem Computer gespeichert.',
    verComoChat: 'Als Chat anzeigen',
    mensajeRecibido: 'Nachricht empfangen um {hora}',
    mensajeEnviado: 'Nachricht gesendet um {hora}',
    sistema: 'System',
  },
  eventos: {
    titulo: 'Ereignisse',
    ayuda:
      'Jede Nachricht, jeder Befehl und jede Antwort des Bots mit Id, Chat, Ergebnis und Dauer. Enthält nie den Token oder Schlüssel.',
    tope: 'Die letzten {n} Ereignisse werden gespeichert.',
    vacio: 'Noch keine Ereignisse.',
    columnas: {
      id: 'Id',
      hora: 'Zeit',
      chat: 'Chat',
      usuario: 'Benutzer',
      tipo: 'Typ',
      resumen: 'Zusammenfassung',
      resultado: 'Ergebnis',
      duracion: 'Dauer',
    },
    tipos: {
      mensaje: 'Nachricht',
      comando: 'Befehl',
      respuesta: 'Antwort',
      pin: 'PIN',
      seguridad: 'Sicherheit',
    },
    resultados: {
      ok: 'Erfolgreich',
      error: 'Fehler',
      ignorado: 'Ignoriert',
      limitado: 'Limit',
      pendiente: 'Läuft',
    },
    pin: {
      correcto: 'PIN richtig',
      incorrecto: 'PIN falsch',
    },
    exportar: 'CSV exportieren',
    exportado: 'CSV gespeichert.',
    verEnRegistros: 'In Protokolle ansehen',
    borrar: 'Ereignisse löschen',
    borrarTitulo: 'Telegram-Ereignisse löschen?',
    borrarTexto: 'Löscht die Ereignisliste auf diesem Computer. In Telegram ändert sich nichts.',
    errorExportar: 'Das CSV konnte nicht exportiert werden',
  },
  conexionPin: {
    texto:
      'Aktionen aus dem Chat (einschalten, ausschalten, neu starten oder beenden) sind anfangs ausgeschaltet und verlangen immer eine PIN, die hier in der App angelegt wird.',
    comandos: 'Befehle und Berechtigungen',
    seguridad: 'Sicherheit (PIN)',
  },
  indicador: {
    bloqueado: 'Telegram: Fernaktionen gesperrt',
    notificacionTitulo: 'Telegram-Fernaktionen gesperrt',
    notificacion:
      'Es gab 5 falsche PINs. Aktionen aus dem Chat sind bis {hora} gesperrt. Telegram wurde ebenfalls benachrichtigt.',
  },
  comandos: {
    titulo: 'Befehle und Berechtigungen',
    ayuda:
      'Der Bot nimmt nur diese geschlossene Liste von Befehlen an. Er führt nie freie Befehle aus: Auf freien Text antwortet Zen-Pas, der nichts ändern kann.',
    consultasTitulo: 'Abfragen (ohne PIN)',
    accionesTitulo: 'Aktionen (verlangen die PIN)',
    accionesAyuda:
      'Sie ändern etwas auf diesem Computer. Sie sind anfangs ausgeschaltet: Schalten Sie nur die nötigen ein. Jede verlangt Ihre PIN und akzeptiert nur vorhandene Dienste oder Prozesse.',
    sinPin: 'Um Aktionen einzuschalten, legen Sie zuerst eine PIN an.',
    irSeguridad: 'Zu Sicherheit (PIN)',
    limite:
      'Höchstens {n} Aktionen pro Minute. Jeder Befehl und das PIN-Ergebnis stehen in Ereignisse.',
    errorGuardar: 'Die Berechtigungen konnten nicht gespeichert werden',
    consultas: {
      estado: 'Status der Dienste',
      servicios: 'Dienste und Prozesse mit ihrer ID',
      disco: 'Freier Speicherplatz',
      eventos: 'Letzte Ereignisse des Bots',
      ayuda: 'Liste der Befehle',
      recuperar_pin: 'Sendet einen Code an Ihre Wiederherstellungs-E-Mail (nie in den Chat)',
    },
    acciones: {
      encender: 'Einen Dienst einschalten',
      apagar: 'Einen Dienst ausschalten',
      reiniciar: 'Einen Dienst neu starten',
      detener_proceso: 'Einen Projektprozess beenden',
    },
  },
  seguridad: {
    pinTitulo: 'PIN für Fernaktionen',
    pinAyuda:
      'Aktionen aus Telegram verlangen diese PIN. Sie wird nur hier angelegt und geändert, nie aus dem Chat. Gespeichert wird nur ein verschlüsselter Fingerabdruck (scrypt): Niemand kann sie lesen.',
    sinPin: 'Noch keine PIN: Fernaktionen können nicht genutzt werden.',
    conPin: 'PIN angelegt. Noch {n} Versuche bis zur Sperre.',
    pinNuevo: 'Neue PIN',
    pinRepetir: 'PIN wiederholen',
    pinActual: 'Aktuelle PIN',
    pinFormato: '6 bis 12 Ziffern.',
    pinCorto: 'Empfohlen sind 8 Ziffern oder mehr: Eine kurze PIN ist leichter zu erraten.',
    noCoinciden: 'Die PINs stimmen nicht überein.',
    crear: 'PIN anlegen',
    cambiar: 'PIN ändern',
    quitar: 'PIN entfernen',
    quitarTitulo: 'PIN entfernen?',
    quitarTexto:
      'Fernaktionen werden ausgeschaltet. Geben Sie zur Bestätigung die aktuelle PIN ein.',
    creado: 'PIN angelegt.',
    cambiado: 'PIN geändert.',
    quitado: 'PIN entfernt. Fernaktionen wurden ausgeschaltet.',
    error: 'Die PIN-Aktion konnte nicht abgeschlossen werden',
    bloqueoTitulo: 'Fernaktionen gesperrt',
    bloqueo:
      'Es gab 5 falsche PINs. Aktionen aus dem Chat sind bis {hora} gesperrt. Die nächste Sperre dauert länger.',
    comoFunciona:
      'Nach 5 falschen PINs werden Aktionen {minutos} Min. gesperrt (jedes Mal doppelt so lange). Die Nachricht mit der PIN wird gelöscht, sobald sie ankommt.',
    olvidoTitulo: 'PIN vergessen?',
    olvidoAyuda:
      'Sie lässt sich nur hier auf diesem Computer zurücksetzen. Telegram wird benachrichtigt.',
    olvidoConCorreo:
      'Ein Code wird an {correo} gesendet. Geben Sie ihn hier zusammen mit der neuen PIN ein.',
    olvidoSinCorreo:
      'Es gibt keine Wiederherstellungs-E-Mail: Beim Bestätigen ersetzt die neue PIN die alte.',
    enviarCodigo: 'Code senden',
    codigo: 'Code aus der E-Mail',
    restablecer: 'PIN zurücksetzen',
    restablecerTitulo: 'PIN zurücksetzen?',
    restablecerTexto:
      'Die alte PIN gilt nicht mehr, die Sperre wird aufgehoben und Telegram benachrichtigt.',
    restablecido: 'PIN zurückgesetzt.',
    codigoEnviado: 'Code gesendet. Prüfen Sie Ihre E-Mail: Er gilt 10 Minuten.',
    correoTitulo: 'Wiederherstellungs-E-Mail (optional)',
    correoAyuda:
      'Wenn Sie die PIN vergessen, kommt hier der Code zum Zurücksetzen an. Er wird mit einem SMTP-Anbieter aus E-Mail über eine verschlüsselte Verbindung (TLS) gesendet; sein Passwort bleibt auf diesem Computer verschlüsselt.',
    correoVinculado: 'Verknüpft: {correo} (über {proveedor}).',
    sinProveedores: 'Richten Sie zuerst unter E-Mail einen Anbieter mit Passwort ein.',
    irCorreo: 'E-Mail öffnen',
    direccion: 'E-Mail-Adresse',
    proveedor: 'SMTP-Anbieter',
    enviarVerificacion: 'Bestätigungscode senden',
    verificar: 'Bestätigen',
    vincularTitulo: 'Einen Code an {correo} senden?',
    vincularTexto:
      'Es wird eine echte E-Mail über {proveedor} gesendet. Höchstens 3 Codes pro Stunde.',
    vinculado: 'Wiederherstellungs-E-Mail verknüpft.',
    cambiarCorreo: 'E-Mail ändern',
    quitarCorreo: 'E-Mail entfernen',
    quitarCorreoTitulo: 'Wiederherstellungs-E-Mail entfernen?',
    quitarCorreoTexto: 'Wenn Sie die PIN vergessen, können Sie sie hier ohne Code zurücksetzen.',
    restantes: 'Sie können in dieser Stunde noch {n} Codes anfordern.',
    autorizarAyuda:
      'Um die E-Mail zu ändern oder zu entfernen, geben Sie Ihre aktuelle PIN oder den Code ein, der an {correo} gesendet wird.',
    enviarCodigoActual: 'Code an meine aktuelle E-Mail senden',
    codigoActual: 'Code aus der aktuellen E-Mail',
    cancelar: 'Abbrechen',
  },
  q9: {
    pasos: {
      titulo: 'Einrichtung',
      hecho: 'Erledigt',
      pendiente: 'Offen',
      token: 'Bot-Token einfügen',
      tokenSiguiente: 'Fordern Sie es bei @BotFather mit /newbot an und fügen Sie es unten ein.',
      encender: 'Bot einschalten',
      encenderSiguiente:
        'Schalten Sie «{interruptor}» ein und warten Sie, bis der Status «{conectado}» zeigt.',
      start: '/start an {bot} senden',
      startSiguiente: 'Öffnen Sie den Bot-Chat in Telegram und senden Sie /start.',
      confirmar: 'Chat in der App bestätigen',
      confirmarSiguiente: 'Klicken Sie unten bei der Anfrage auf «{aprobar}».',
      listo: 'Alles bereit: Der Bot antwortet nur Ihrem Chat.',
      abrirTelegram: 'In Telegram öffnen',
      copiarStart: '/start kopieren',
      copiado: '/start kopiert',
      suBot: 'Ihren Bot',
    },
    ignorado:
      'Eine Nachricht von {usuario} ist angekommen, die nicht /start ist: Senden Sie /start.',
    webhook: {
      titulo: 'Dieser Bot hat einen aktiven Webhook',
      texto:
        'Telegram liefert die Nachrichten dieses Bots an eine andere Adresse, daher kann WolfCore Dev sie nicht lesen. Wenn der Bot nur für WolfCore Dev ist, entfernen Sie den Webhook.',
      quitar: 'Webhook entfernen',
      confirmarTitulo: 'Webhook entfernen?',
      confirmarTexto:
        'Das Programm oder der Dienst, der diesen Webhook nutzte, erhält die Nachrichten dieses Bots nicht mehr. Ausstehende Nachrichten werden nicht gelöscht.',
      quitado: 'Webhook entfernt: Der Bot hört wieder zu.',
    },
    comprobarToken: 'Token prüfen',
    enviarPrueba: 'Testnachricht senden',
    pruebaEnviada: 'Testnachricht an Ihren Chat gesendet.',
    pruebaSinChat: 'Verknüpfen Sie einen Chat, um eine Testnachricht zu senden.',
    nube: {
      ayuda:
        'Aus Sicherheitsgründen wird die Erlaubnis, Chat-Nachrichten in die Cloud zu senden, nur hier erteilt, nie aus Telegram. Der Geheimnisschutz bleibt aktiv.',
      permitir: 'Senden erlauben',
      retirar: 'Erlaubnis zurückziehen',
      confirmarTitulo: 'Chat-Nachrichten an {proveedor} senden?',
      confirmarTexto:
        'Was Sie in Telegram schreiben oder diktieren, verlässt Ihren Computer zu diesem Anbieter. Sie können die Erlaubnis jederzeit zurückziehen.',
      pendiente:
        'Bis Sie es erlauben, antwortet der Bot im Chat, dass dies in der App bestätigt wird.',
    },
    voz: {
      titulo: 'Mit Sprache antworten',
      ayuda:
        'Zusätzlich zum Text kann der Bot die Antwort als Sprachnachricht senden, erzeugt auf diesem Computer mit der natürlichen Stimme aus KI › Stimme.',
      modos: {
        nunca: 'Nie',
        voz: 'Wenn per Audio gesprochen wird',
        siempre: 'Immer',
      },
      usa: 'Stimme: {voz}',
      sinNeuronal:
        'Die in KI › Stimme gewählte Vorlesestimme ist keine natürliche Stimme: Der Bot antwortet nur mit Text.',
      irVoz: 'Stimme in KI › Stimme wählen',
    },
    chat: {
      hoy: 'Heute',
      ayer: 'Gestern',
      entregado: 'Zugestellt',
      notaVoz: 'Sprachnachricht',
      transcripcion: 'Transkript',
      sinAudio: 'Das Audio wird nicht gespeichert, nur das Transkript.',
      respuestaVoz: 'Sprachantwort',
      avatar: 'Zen-Pas',
    },
    eventos: {
      copiarId: 'Id kopieren',
      idCopiado: 'Id kopiert',
    },
  },
};
