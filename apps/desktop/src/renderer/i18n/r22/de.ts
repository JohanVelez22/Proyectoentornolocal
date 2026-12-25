/* Textos de «Auditar seguridad» (R20). Generado; editar con cuidado. */
import type { TextosR22 } from './es';

export const r22De: TextosR22 = {
  auditoria: {
    titulo: 'Sicherheit prüfen',
    intro:
      'Prüft dieses lokale Projekt auf bekannte Sicherheitsprobleme. Es liest nur: Es führt nichts aus, rührt die Datenbank nicht an und verlässt diesen Rechner nie.',
    avisoLegal:
      'Nur für Ihre eigenen Projekte, auf diesem Rechner. Eine Hilfe, keine Garantie: Prüfen Sie jeden Befund.',
    elegir: 'Projekt auswählen',
    sinProyectos: 'Noch keine Projekte.',
    opcionSondas: 'Auch die laufende Website testen',
    opcionSondasAyuda:
      'Fragt Seiten der lokalen Website ab (nur lesend), um sichtbare sensible Dateien, Header, Cookies und die Antwort auf Eingaben mit „<>“ oder Anführungszeichen zu erkennen. Das Projekt muss laufen.',
    opcionCapturas: 'Beweis-Screenshot speichern',
    opcionCapturasAyuda:
      'Speichert ein Bild der Startseite für den Bericht. Sie können es später löschen.',
    auditar: 'Prüfen',
    auditando: 'Prüfung läuft…',
    cancelar: 'Abbrechen',
    faseCodigo: 'Code wird geprüft…',
    faseSondas: 'Website wird getestet…',
    faseCapturas: 'Screenshot wird gespeichert…',
    sinHallazgos: 'Keine bekannten Probleme gefunden.',
    sinHallazgosNota: 'Das ist keine Garantie für Sicherheit: Es deckt die häufigsten Probleme ab.',
    estadoSinProyecto: 'Das Projekt konnte nicht gelesen werden.',
    estadoNoAbre: 'Die Website antwortete nicht; nur der Code wurde geprüft.',
    archivosMirados: 'geprüfte Dateien',
    conSondas: 'Die laufende Website wurde getestet.',
    donde: 'Wo',
    evidencia: 'Was zu sehen war',
    comoArreglar: 'So beheben',
    casos: 'Fälle',
    caso: 'Fall',
    copiarInforme: 'Bericht kopieren',
    guardarInforme: 'Bericht speichern',
    informeCopiado: 'Bericht kopiert.',
    evidenciaTitulo: 'Beweis',
    personalizadosTitulo: 'Projekteigene Audits',
    arregloLabel: 'So beheben Sie es',
    borrarCapturas: 'Screenshots löschen',
    capturasBorradas: 'Screenshots gelöscht.',
    resumenTitulo: 'Ergebnis',
    ultima: 'Letzte Prüfung',
    verInforme: 'Bericht ansehen',
    noLocalAviso:
      'Die Website wird nur geprüft, wenn sie lokal ist (localhost oder eine .test/.localhost-Domain).',
    niveles: {
      critico: 'Kritisch',
      alto: 'Hoch',
      medio: 'Mittel',
      bajo: 'Niedrig',
    },
    tipos: {
      inyeccion_sql: {
        titulo: 'SQL-Injection',
        texto:
          'Eine Abfrage wird mit Daten von außen zusammengesetzt. Jemand könnte die Datenbank lesen oder löschen. Nutzen Sie vorbereitete Anweisungen mit Parametern (? oder :name); fügen Sie nie Text ein.',
      },
      inyeccion_comandos: {
        titulo: 'Befehls-Injection',
        texto:
          'Etwas wird mit Daten von außen im System ausgeführt. Es könnten Befehle auf Ihrem Rechner laufen. Rufen Sie das System nicht mit Nutzerdaten auf; wenn unvermeidbar, streng prüfen und escapen.',
      },
      secreto_en_codigo: {
        titulo: 'Geheimnis im Code',
        texto:
          'Ein Schlüssel, Token oder Passwort steht im Code. Wer den Code sieht, hat es. Verschieben Sie es in eine .env oder den Geheimnisspeicher und wechseln Sie es, falls es geleakt ist.',
      },
      env_versionado: {
        titulo: '.env im Repository',
        texto:
          'Die .env ist nicht in .gitignore: Ihre Geheimnisse könnten ins Repository gelangen. Fügen Sie sie zu .gitignore hinzu und wechseln Sie bereits übertragene Schlüssel.',
      },
      depuracion_activa: {
        titulo: 'Debug-Modus an',
        texto:
          'Der Debug-Modus zeigt jedem Fehler, Pfade und interne Daten. Schalten Sie ihn in der Produktion aus (APP_DEBUG=false, DEBUG=False, display_errors=Off).',
      },
      xss_salida: {
        titulo: 'Nicht escapte Ausgabe (XSS)',
        texto:
          'Daten von außen werden ohne Escaping auf der Seite ausgegeben. Es könnten Skripte eingeschleust werden. Escapen Sie die Ausgabe immer (htmlspecialchars, Templates mit Auto-Escaping; meiden Sie v-html oder innerHTML mit Nutzerdaten).',
      },
      clave_insegura: {
        titulo: 'Unsicherer App-Schlüssel',
        texto:
          'Der Anwendungsschlüssel ist leer oder der Beispielschlüssel. Erzeugen Sie einen eigenen, zufälligen (z. B. php artisan key:generate).',
      },
      credencial_debil: {
        titulo: 'Schwache Zugangsdaten',
        texto:
          'Es gibt ein leeres oder sehr häufiges Passwort (root, admin…). Setzen Sie ein starkes, eindeutiges Passwort.',
      },
      cors_abierto: {
        titulo: 'CORS für alle offen',
        texto:
          'Zugriff von jeder Herkunft ist erlaubt (Access-Control-Allow-Origin: *). Beschränken Sie es auf die wirklich nötigen Ursprünge.',
      },
      archivo_expuesto: {
        titulo: 'Sensible Datei sichtbar',
        texto:
          'Eine private Datei lässt sich aus dem Web herunterladen (.env, .git, .sql-Sicherungen…). Sperren Sie sie am Server oder nehmen Sie sie aus dem öffentlichen Ordner.',
      },
      xss_reflejado: {
        titulo: 'Reflektiertes XSS',
        texto:
          'Die Website gab eine „<>“-Marke ungeschützt zurück: anfällig für über die Adresse eingeschleuste Skripte. Escapen Sie die Ausgabe.',
      },
      sql_error: {
        titulo: 'SQL-Fehler sichtbar',
        texto:
          'Ein Anführungszeichen an einem Parameter führte zu einem Datenbankfehler: mögliche SQL-Injection. Nutzen Sie vorbereitete Anweisungen und zeigen Sie keine Fehler.',
      },
      sin_cabeceras: {
        titulo: 'Fehlende Sicherheits-Header',
        texto:
          'Die Website sendet keine schützenden Header (X-Content-Type-Options, X-Frame-Options oder CSP, Referrer-Policy…). Fügen Sie sie am Server hinzu.',
      },
      cookie_insegura: {
        titulo: 'Unsicheres Cookie',
        texto:
          'Einem Cookie fehlen HttpOnly, Secure oder SameSite, es ist leichter zu stehlen oder zu missbrauchen. Fügen Sie diese Attribute hinzu.',
      },
      listado_directorios: {
        titulo: 'Verzeichnisauflistung offen',
        texto:
          'Der Server zeigt den Inhalt eines Ordners (Index of /). Schalten Sie die Verzeichnisauflistung aus.',
      },
      revela_version: {
        titulo: 'Serverversion sichtbar',
        texto:
          'Der Server nennt seine genaue Version (Server, X-Powered-By), was Angreifern hilft. Verbergen Sie sie.',
      },
    },
  },
};
