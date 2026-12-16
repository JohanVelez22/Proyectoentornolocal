import type { TextosP11b } from './es';

/** P11b (pl). Misma forma que `es.ts`. */
export const p11bPl: TextosP11b = {
  servicios: {
    titulo: 'Usługi',
    ayuda: 'Programy, które działają w tle: serwer WWW, PHP, bazy danych i poczta.',
    enMarcha: (n: number, total: number) => `Działa: ${n} z ${total}`,
    conError: (n: number) => `Z problemami: ${n}`,
    conErrorAyuda:
      'Każda karta z problemem mówi, co się dzieje, i ma przycisk, by to naprawić lub spróbować ponownie.',
  },
  lenguajes: {
    titulo: 'Języki i narzędzia',
    ayuda:
      'Nie uruchamia się ich ani nie zatrzymuje: po instalacji są gotowe, a projekty używają ich same.',
    contador: (n: number) => `Zainstalowane: ${n}`,
    vacioTitulo: 'Nie ma jeszcze zainstalowanych języków',
    vacioTexto:
      'Jeśli projekt używa Node.js, Pythona, Go lub innego języka, zainstaluj go w sekcji „Niezainstalowane”.',
    listo: 'Gotowe do użycia',
    versionActiva: 'Aktywna wersja',
    versionActivaAyuda: 'Tej używają nowe projekty.',
    instaladas: (n: number) => `Zainstalowane wersje: ${n}`,
    cambiar: 'Zmień wersję',
    errorCarga: 'Nie udało się odczytać, które języki i narzędzia są zainstalowane.',
    enSistema: 'Zainstalowane w systemie',
    versionSistema: 'Wersja systemowa',
    versionDesconocida: 'nieznana wersja',
    ruta: 'Ścieżka',
    instalarGestionada: 'Zainstaluj wersję zarządzaną',
    notaSistema:
      'WolfCore Dev to wykrywa, ale nie instaluje ani nie zmienia. Wersja zarządzana działa obok systemowej.',
  },
  sinInstalar: {
    titulo: 'Niezainstalowane',
    ayuda: 'To, co można dodać w razie potrzeby. „Zainstaluj” prowadzi do wyboru wersji.',
    contador: (n: number) => `Dostępne: ${n}`,
    lenguajes: 'Języki i narzędzia',
    instalando: (porcentaje: number) => `Instalowanie… ${porcentaje}%`,
    fallo: 'Instalacja nie została ukończona.',
    dialogo: (nombre: string) => `Zainstaluj ${nombre}`,
    paraQue: {
      node: 'Uruchamia projekty JavaScript: Vite, React, Vue, Next i ich narzędzia.',
      python: 'Uruchamia projekty Pythona, takie jak Django, Flask czy FastAPI.',
      java: 'Uruchamia projekty Javy, takie jak Spring Boot. Maven i Gradle jej potrzebują.',
      dotnet: 'Uruchamia i kompiluje projekty .NET, takie jak ASP.NET Core.',
      go: 'Kompiluje i uruchamia projekty napisane w Go.',
      rust: 'Kompiluje projekty Rust za pomocą cargo i rustup.',
      bun: 'Szybka alternatywa dla Node.js do uruchamiania i instalowania pakietów JavaScript.',
      deno: 'Uruchamia JavaScript i TypeScript bez konfiguracji.',
      zig: 'Kompiluje projekty Zig; działa też jako kompilator C.',
      kotlin: 'Kompiluje projekty Kotlina. Wymaga Javy.',
      dart: 'Uruchamia i kompiluje projekty Darta.',
      ruby: 'Uruchamia projekty Ruby, takie jak Rails czy Jekyll.',
      maven: 'Buduje projekty Javy z plikiem pom.xml.',
      gradle: 'Buduje projekty Javy i Kotlina korzystające z Gradle.',
      composer: 'Instaluje pakiety PHP potrzebne projektom (Laravel, Symfony…). Wymaga PHP.',
    },
  },
};
