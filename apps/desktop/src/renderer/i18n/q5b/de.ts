import type { TextosQ5b } from './es';

/** Ronda Q5b (de): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bDe: TextosQ5b = {
  agregar: {
    titulo: 'Dienst hinzufügen',
    descripcion:
      'Hier steht, was Sie noch nicht installiert haben. Wählen Sie eine Version und klicken Sie auf Installieren.',
    otraVersion: 'Eine andere Version oder die Version wechseln?',
    irVersiones: 'Zu Versionen',
    todoInstalado: 'Sie haben bereits alle verfügbaren Dienste installiert.',
    paraQue: {
      nginx: 'Zeigt Ihre Websites im Browser an. Der empfohlene Webserver.',
      php: 'Führt in PHP geschriebene Projekte aus, etwa Laravel oder WordPress.',
      apache: 'Ein weiterer Webserver; nützlich, wenn Ihr Projekt .htaccess-Dateien nutzt.',
      mysql: 'Speichert die Daten Ihrer Projekte; die am häufigsten mit PHP genutzte Datenbank.',
      mariadb: 'Freie Alternative zu MySQL; passt für fast dieselben Projekte.',
      postgresql: 'Fortgeschrittene Datenbank, oft mit Laravel, Django und Node genutzt.',
      redis: 'Schneller Speicher für Cache, Sitzungen und Warteschlangen.',
      mongodb: 'Dokumentendatenbank für Projekte, die JSON-artige Daten speichern.',
      mongosh: 'Terminal zum Abfragen und Verwalten von MongoDB.',
      mailpit: 'Fängt die E-Mails Ihres Projekts ab, ohne sie wirklich zu senden. Empfohlen.',
      smtp4dev: 'Test-Postfach für die E-Mails Ihres Projekts, mit eigenem Fenster.',
      inbucket: 'Test-Postfach für die E-Mails Ihres Projekts, im Browser.',
      papercut: 'Test-Postfach für die E-Mails Ihres Projekts, für Windows.',
      ollama: 'Führt KI-Modelle auf Ihrem Rechner aus, ohne Internet und ohne Konto.',
      meilisearch: 'Schnelle Suche für Ihr Projekt (zum Beispiel mit Laravel Scout).',
      cloudflared:
        'Gibt einem Projekt eine vorübergehende öffentliche Adresse, um es anderen zu zeigen.',
      ngrok: 'Dasselbe mit Ihrem ngrok-Konto: eine öffentliche Adresse zum Testen oder Teilen.',
    },
  },
  pma: {
    abrir: 'phpMyAdmin öffnen',
    encenderMotor: 'Starten Sie MySQL oder MariaDB, um phpMyAdmin zu öffnen.',
    sinProyectos: 'Noch kein Projekt nutzt eine MySQL- oder MariaDB-Datenbank.',
  },
  iaLocal: {
    cualUso: 'Welche nehme ich?',
    cualUsoOllama:
      'Ollama ist am einfachsten: Es läuft im Hintergrund und wird für den Einstieg empfohlen.',
    cualUsoLmStudio:
      'LM Studio ist eine App mit eigenem Fenster und GGUF-Modellen von Hugging Face.',
    motores: 'Lokale KI-Engine',
    estados: { encendido: 'An', apagado: 'Aus', noInstalado: 'Nicht installiert' },
    irAOllama: 'Zu KI › Lokal › Ollama',
    irALmStudio: 'Zu KI › Lokal › LM Studio',
  },
};
