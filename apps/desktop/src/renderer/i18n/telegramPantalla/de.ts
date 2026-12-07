import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en de. Misma forma que `es.ts`. */
export const telegramPantallaDe: TextosTelegramPantalla = {
  descripcion:
    'Ihr Telegram-Bot: Verbindung, Unterhaltung, antwortendes Modell und Ereignisse. Dieser Teil beantwortet nur Fragen: Er führt keine Aktionen aus dem Chat aus.',
  etiquetaPestanas: 'Telegram-Bereiche',
  pestanas: {
    conexion: 'Verbindung',
    conversacion: 'Unterhaltung',
    modelo: 'Modell',
    eventos: 'Ereignisse',
  },
  proximamente: 'Demnächst',
  proximos: {
    comandos: 'Befehle und Berechtigungen',
    comandosAyuda: 'Festlegen, welche Befehle der Bot annimmt und wer sie nutzen darf.',
    seguridad: 'Sicherheit (PIN)',
    seguridadAyuda: 'Vor jeder Aktion aus dem Chat eine PIN verlangen.',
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
    tipos: { mensaje: 'Nachricht', comando: 'Befehl', respuesta: 'Antwort' },
    resultados: {
      ok: 'Erfolgreich',
      error: 'Fehler',
      ignorado: 'Ignoriert',
      limitado: 'Limit',
      pendiente: 'Läuft',
    },
    exportar: 'CSV exportieren',
    exportado: 'CSV gespeichert.',
    verEnRegistros: 'In Protokolle ansehen',
    borrar: 'Ereignisse löschen',
    borrarTitulo: 'Telegram-Ereignisse löschen?',
    borrarTexto: 'Löscht die Ereignisliste auf diesem Computer. In Telegram ändert sich nichts.',
    errorExportar: 'Das CSV konnte nicht exportiert werden',
  },
};

