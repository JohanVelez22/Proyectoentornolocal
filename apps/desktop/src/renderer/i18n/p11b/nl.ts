import type { TextosP11b } from './es';

/** P11b (nl). Misma forma que `es.ts`. */
export const p11bNl: TextosP11b = {
  servicios: {
    titulo: 'Services',
    ayuda: 'Programma’s die blijven draaien: webserver, PHP, databases en e-mail.',
    enMarcha: (n: number, total: number) => `Actief: ${n} van ${total}`,
    conError: (n: number) => `Met problemen: ${n}`,
    conErrorAyuda:
      'Elke kaart met een probleem zegt wat er aan de hand is en heeft de knop om het op te lossen of opnieuw te proberen.',
  },
  lenguajes: {
    titulo: 'Talen en hulpmiddelen',
    ayuda:
      'Ze worden niet gestart of gestopt: na installatie zijn ze klaar en uw projecten gebruiken ze vanzelf.',
    contador: (n: number) => `Geïnstalleerd: ${n}`,
    vacioTitulo: 'Nog geen talen geïnstalleerd',
    vacioTexto:
      'Gebruikt uw project Node.js, Python, Go of een andere taal, installeer die dan via ‘Niet geïnstalleerd’.',
    listo: 'Klaar voor gebruik',
    versionActiva: 'Actieve versie',
    versionActivaAyuda: 'Deze gebruiken nieuwe projecten.',
    instaladas: (n: number) => `Geïnstalleerde versies: ${n}`,
    cambiar: 'Versie wijzigen',
    errorCarga: 'Kan niet lezen welke talen en hulpmiddelen zijn geïnstalleerd.',
    enSistema: 'Op het systeem geïnstalleerd',
    versionSistema: 'Systeemversie',
    versionDesconocida: 'onbekende versie',
    ruta: 'Pad',
    instalarGestionada: 'Beheerde versie installeren',
    notaSistema:
      'WolfCore Dev detecteert het, maar installeert of wijzigt het niet. Een beheerde versie bestaat naast die van het systeem.',
  },
  sinInstalar: {
    titulo: 'Niet geïnstalleerd',
    ayuda:
      'Wat u kunt toevoegen wanneer u het nodig hebt. ‘Installeren’ brengt u naar de versiekeuze.',
    contador: (n: number) => `Beschikbaar: ${n}`,
    lenguajes: 'Talen en hulpmiddelen',
    instalando: (porcentaje: number) => `Installeren… ${porcentaje}%`,
    fallo: 'De installatie is niet voltooid.',
    dialogo: (nombre: string) => `${nombre} installeren`,
    paraQue: {
      node: 'Voert JavaScript-projecten uit: Vite, React, Vue, Next en hun hulpmiddelen.',
      python: 'Voert Python-projecten uit, zoals Django, Flask of FastAPI.',
      java: 'Voert Java-projecten uit, zoals Spring Boot. Maven en Gradle hebben het nodig.',
      dotnet: 'Voert .NET-projecten uit en bouwt ze, zoals ASP.NET Core.',
      go: 'Bouwt en voert projecten uit die in Go zijn geschreven.',
      rust: 'Bouwt Rust-projecten met cargo en rustup.',
      bun: 'Snel alternatief voor Node.js om JavaScript-pakketten uit te voeren en te installeren.',
      deno: 'Voert JavaScript en TypeScript uit zonder configuratie.',
      zig: 'Bouwt Zig-projecten; werkt ook als C-compiler.',
      kotlin: 'Bouwt Kotlin-projecten. Heeft Java nodig.',
      dart: 'Voert Dart-projecten uit en bouwt ze.',
      ruby: 'Voert Ruby-projecten uit, zoals Rails of Jekyll.',
      maven: 'Bouwt Java-projecten met een pom.xml-bestand.',
      gradle: 'Bouwt Java- en Kotlin-projecten die Gradle gebruiken.',
      composer:
        'Installeert de PHP-pakketten die uw projecten nodig hebben (Laravel, Symfony…). Heeft PHP nodig.',
    },
  },
};
