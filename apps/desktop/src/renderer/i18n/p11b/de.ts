import type { TextosP11b } from './es';

/** P11b (de). Misma forma que `es.ts`. */
export const p11bDe: TextosP11b = {
  servicios: {
    titulo: 'Dienste',
    ayuda: 'Programme, die weiterlaufen: Webserver, PHP, Datenbanken und E-Mail.',
    enMarcha: (n: number, total: number) => `Aktiv: ${n} von ${total}`,
    conError: (n: number) => `Mit Problemen: ${n}`,
    conErrorAyuda:
      'Jede Karte mit einem Problem sagt, was los ist, und hat die Schaltfläche zum Beheben oder Wiederholen.',
  },
  lenguajes: {
    titulo: 'Sprachen und Werkzeuge',
    ayuda:
      'Sie werden weder gestartet noch gestoppt: Nach der Installation sind sie bereit und Ihre Projekte verwenden sie von selbst.',
    contador: (n: number) => `Installiert: ${n}`,
    vacioTitulo: 'Noch keine Sprachen installiert',
    vacioTexto:
      'Wenn Ihr Projekt Node.js, Python, Go oder eine andere Sprache verwendet, installieren Sie sie unter „Nicht installiert“.',
    listo: 'Einsatzbereit',
    versionActiva: 'Aktive Version',
    versionActivaAyuda: 'Diese verwenden neue Projekte.',
    instaladas: (n: number) => `Installierte Versionen: ${n}`,
    cambiar: 'Version ändern',
    errorCarga: 'Es konnte nicht gelesen werden, welche Sprachen und Werkzeuge installiert sind.',
    enSistema: 'Im System installiert',
    versionSistema: 'Systemversion',
    versionDesconocida: 'unbekannte Version',
    ruta: 'Pfad',
    instalarGestionada: 'Verwaltete Version installieren',
    notaSistema:
      'WolfCore Dev erkennt sie, installiert oder ändert sie aber nicht. Eine verwaltete Version besteht neben der des Systems.',
  },
  sinInstalar: {
    titulo: 'Nicht installiert',
    ayuda:
      'Was Sie bei Bedarf hinzufügen können. „Installieren“ führt Sie zur Auswahl der Version.',
    contador: (n: number) => `Verfügbar: ${n}`,
    lenguajes: 'Sprachen und Werkzeuge',
    instalando: (porcentaje: number) => `Wird installiert… ${porcentaje} %`,
    fallo: 'Die Installation wurde nicht abgeschlossen.',
    dialogo: (nombre: string) => `${nombre} installieren`,
    paraQue: {
      node: 'Führt JavaScript-Projekte aus: Vite, React, Vue, Next und ihre Werkzeuge.',
      python: 'Führt Python-Projekte wie Django, Flask oder FastAPI aus.',
      java: 'Führt Java-Projekte wie Spring Boot aus. Maven und Gradle benötigen es.',
      dotnet: 'Führt .NET-Projekte wie ASP.NET Core aus und kompiliert sie.',
      go: 'Kompiliert in Go geschriebene Projekte und führt sie aus.',
      rust: 'Kompiliert Rust-Projekte mit cargo und rustup.',
      bun: 'Schnelle Alternative zu Node.js zum Ausführen und Installieren von JavaScript-Paketen.',
      deno: 'Führt JavaScript und TypeScript ohne Einrichtung aus.',
      zig: 'Kompiliert Zig-Projekte; dient auch als C-Compiler.',
      kotlin: 'Kompiliert Kotlin-Projekte. Benötigt Java.',
      dart: 'Führt Dart-Projekte aus und kompiliert sie.',
      ruby: 'Führt Ruby-Projekte wie Rails oder Jekyll aus.',
      maven: 'Baut Java-Projekte, die eine pom.xml-Datei haben.',
      gradle: 'Baut Java- und Kotlin-Projekte, die Gradle verwenden.',
      composer:
        'Installiert die PHP-Pakete, die Ihre Projekte benötigen (Laravel, Symfony…). Benötigt PHP.',
    },
  },
};
