/** Textos de «Reportar un problema» (de); la forma de referencia es `reporte/es.ts`. */
import type { reporteEs } from './es';

export const reporteDe: typeof reporteEs = {
  boton: 'Problem melden',
  esteError: 'Dieses Problem melden',
  titulo: 'Problem melden',
  intro:
    'Beschreiben Sie in eigenen Worten, was passiert ist. Von hier wird nichts gesendet: Sie kopieren den Text und fügen ihn auf der Meldeseite von GitHub ein.',
  publico:
    'Meldungen sind öffentlich: Jeder kann sie lesen. Schreiben Sie keine Passwörter, Schlüssel oder Daten Ihrer Kunden hinein.',
  cuenta: 'Zum Veröffentlichen der Meldung brauchen Sie ein GitHub-Konto (kostenlos).',
  hacia: 'Was haben Sie gerade gemacht?',
  haciaEjemplo: 'Zum Beispiel: Ich habe MySQL unter Dienste gestartet.',
  esperaba: 'Was hätte passieren sollen?',
  esperabaEjemplo: 'Zum Beispiel: MySQL sollte eingeschaltet bleiben.',
  paso: 'Was ist tatsächlich passiert?',
  pasoEjemplo: 'Zum Beispiel: Eine Fehlermeldung erschien und es blieb aus.',
  incluir: 'Technische Zusammenfassung beifügen (empfohlen)',
  incluirAyuda:
    'Sie enthält die Version von WolfCore Dev, die Ihres Systems, Ihre Dienste und die letzten Fehler. Sie enthält weder Ihren Benutzernamen noch Pfade, Projekte, Domains, IP-Adressen oder E-Mail-Adressen.',
  vista: 'Das ist alles, was kopiert wird',
  vistaAyuda:
    'Lesen Sie es vor dem Kopieren. Was privat aussah, wurde bereits durch Marken wie [ruta] oder [correo] ersetzt.',
  preparando: 'Technische Zusammenfassung wird vorbereitet…',
  sinResumen:
    'Die technische Zusammenfassung konnte nicht vorbereitet werden. Sie können die Meldung ohne sie kopieren.',
  copiarAbrir: 'Kopieren und GitHub öffnen',
  soloCopiar: 'Nur kopieren',
  copiado: 'Text kopiert',
  copiadoPegar:
    'Fügen Sie ihn auf der geöffneten Seite ein (Strg+V) und veröffentlichen Sie ihn dort.',
  faltaTexto: 'Schreiben Sie mindestens, was passiert ist.',
  encabezados: {
    hacia: 'Was ich gemacht habe',
    esperaba: 'Was ich erwartet habe',
    paso: 'Was passiert ist',
    sinRespuesta: '(keine Antwort)',
  },
  resumen: {
    titulo: 'Technische Zusammenfassung',
    sistema: 'System',
    servicios: 'Dienste',
    sinVersion: 'ohne Version',
    encendido: 'an',
    apagado: 'aus',
    iniciando: 'startet',
    error: 'mit Fehler',
    externo: 'extern',
    errores: 'Letzte Fehler dieser Sitzung',
    sinErrores: 'keine',
    sinCodigo: 'ohne Code',
  },
  errorEn: 'In {herramienta}: {error}',
  guia: {
    boton: 'Leitfaden für Einsteiger',
    inicio: 'Lieber Schritt für Schritt lesen?',
    inicioEnlace: 'Leitfaden für Einsteiger öffnen',
  },
};
