import type { TextosP11b } from './es';

/** P11b (en). Misma forma que `es.ts`. */
export const p11bEn: TextosP11b = {
  servicios: {
    titulo: 'Services',
    ayuda: 'Programs that keep running: web server, PHP, databases and mail.',
    enMarcha: (n: number, total: number) => `Running: ${n} of ${total}`,
    conError: (n: number) => `With problems: ${n}`,
    conErrorAyuda:
      'Each card with a problem says what is wrong and has the button to fix it or retry.',
  },
  lenguajes: {
    titulo: 'Languages and tools',
    ayuda:
      'They are not started or stopped: they are ready once installed and your projects use them on their own.',
    contador: (n: number) => `Installed: ${n}`,
    vacioTitulo: 'No languages installed yet',
    vacioTexto:
      'If your project uses Node.js, Python, Go or another language, install it from “Not installed”.',
    listo: 'Ready to use',
    versionActiva: 'Active version',
    versionActivaAyuda: 'The one new projects use.',
    instaladas: (n: number) => `Installed versions: ${n}`,
    cambiar: 'Change version',
    errorCarga: 'Could not read which languages and tools are installed.',
    enSistema: 'Installed on the system',
    versionSistema: 'System version',
    versionDesconocida: 'unknown version',
    ruta: 'Path',
    instalarGestionada: 'Install managed version',
    notaSistema:
      'WolfCore Dev detects it but does not install or change it. A managed version lives alongside the system one.',
  },
  sinInstalar: {
    titulo: 'Not installed',
    ayuda: 'What you can add when you need it. “Install” takes you to choose the version.',
    contador: (n: number) => `Available: ${n}`,
    lenguajes: 'Languages and tools',
    instalando: (porcentaje: number) => `Installing… ${porcentaje}%`,
    fallo: 'The installation did not finish.',
    dialogo: (nombre: string) => `Install ${nombre}`,
    paraQue: {
      node: 'Runs JavaScript projects: Vite, React, Vue, Next and their tools.',
      python: 'Runs Python projects such as Django, Flask or FastAPI.',
      java: 'Runs Java projects such as Spring Boot. Maven and Gradle need it.',
      dotnet: 'Runs and builds .NET projects such as ASP.NET Core.',
      go: 'Builds and runs projects written in Go.',
      rust: 'Builds Rust projects with cargo and rustup.',
      bun: 'A fast alternative to Node.js for running and installing JavaScript packages.',
      deno: 'Runs JavaScript and TypeScript with no setup.',
      zig: 'Builds Zig projects; also works as a C compiler.',
      kotlin: 'Builds Kotlin projects. Needs Java.',
      dart: 'Runs and builds Dart projects.',
      ruby: 'Runs Ruby projects such as Rails or Jekyll.',
      maven: 'Builds Java projects that have a pom.xml file.',
      gradle: 'Builds Java and Kotlin projects that use Gradle.',
      composer: 'Installs the PHP packages your projects need (Laravel, Symfony…). Needs PHP.',
    },
  },
};
