/** Textos de la ronda de diseño del 15 dic (de); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11eDe: typeof p11eEs = {
  hecho: {
    configurado: 'Eingerichtet',
    listo: 'Bereit',
    guardado: 'Gespeichert',
    conectado: 'Verbunden',
    pendiente: 'Ausstehend',
    sinConfigurar: 'Nicht eingerichtet',
  },
  ayuda: {
    nota: 'Es wird nichts gesendet: Zen-Pas öffnet sich mit der fertigen Frage, damit Sie sie prüfen können.',
    ocultado: 'Schlüssel und Ihr Benutzername wurden ausgeblendet.',
    queHacer: 'Das können Sie tun',
  },
  juego: {
    descripcion:
      'Üben und testen Sie PHP, JavaScript, Python, SQL, Go, Java und Bash mit dem, was auf diesem Rechner installiert ist.',
  },
  inicio: {
    avisos: 'Hinweise dieses Computers ({n})',
    avance: '{n} von {m} Schritten erledigt',
    todoListo: 'Alles bereit: {n} von {m} Schritten',
    iaInvitacion:
      'Lokale KI (optional): Zen-Pas kann von Ihrem Computer aus antworten, ohne Internet.',
  },
  servicios: {
    nadaPendiente: 'Nichts zu starten',
  },
  errores: {
    'herramientas.juego_archivo':
      'Diese Datei kann hier nicht geöffnet oder gespeichert werden (nötig ist eine Textdatei .php, .js, .py, .sql, .go, .java oder .sh bis 256 KiB).',
  },
};
