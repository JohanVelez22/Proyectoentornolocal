import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (de). Misma forma que `es.ts`. */
export const p2De: TextosP2 = {
  motivos: {
    sinCambios: 'Es gibt keine Änderungen zum Speichern.',
  },
  agentes: {
    quitarRegistro: 'Registrierung entfernen',
    estados: {
      huerfano:
        'WolfCore Dev ist noch aus einer früheren Installation in seiner Konfiguration eingetragen. Installieren Sie es, um es zu nutzen, oder entfernen Sie die Registrierung.',
      instalable: 'Wird mit npm über das Node von WolfCore Dev installiert.',
      winget: 'Wird mit winget, dem offiziellen Installationsprogramm von Windows, installiert.',
      manual: 'Wird von Hand installiert: Die Anleitung erklärt, wie.',
      sinConectar: 'Verbinden Sie es, damit es die Werkzeuge von WolfCore Dev nutzt.',
      conectado: 'Verbunden: Es nutzt die Werkzeuge von WolfCore Dev.',
    },
  },
  gestor: {
    compatibles:
      'SQL-Datenbanken öffnen sich in Adminer (MySQL, MariaDB und PostgreSQL). phpMyAdmin unter Dienste öffnet nur MySQL und MariaDB.',
    sinGestor:
      'MongoDB lässt sich nicht in einem Web-Manager öffnen: Adminer und phpMyAdmin verwalten nur SQL-Datenbanken. Verwenden Sie mongosh oder MongoDB Compass.',
    instalarAdminer: 'Adminer installieren',
    instalarPhp: 'PHP installieren',
    encenderPhp: 'PHP starten',
    encenderMotor: (m: string) => `${m} starten`,
    motivos: {
      faltaPhp:
        'Adminer läuft mit PHP: Installieren Sie eine PHP-Version, um die Datenbanken von hier zu öffnen.',
      noInstalado:
        'Um die Datenbanken von hier zu öffnen, installieren Sie Adminer: eine einzige Datei, ohne Einrichtung.',
      phpApagado: 'Adminer läuft mit PHP: Starten Sie es, um die Datenbanken zu öffnen.',
    },
  },
  ftp: {
    redLocalSi:
      'An: Andere Geräte in Ihrem Netz können sich verbinden, solange der FTP-Server läuft.',
    redLocalNo: 'Aus: Nur dieser Computer kann sich verbinden (127.0.0.1).',
    porProyecto: 'Jedes Projekt aktiviert seinen Zugang unter Projekte.',
  },
  carga: {
    cargando: 'Wird geladen…',
    tarde: 'Das dauert länger als üblich. Sie können warten oder abbrechen.',
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} belegt (${p} %)`,
  },
};
