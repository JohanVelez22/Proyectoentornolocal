import type { TextosP11b } from './es';

/** P11b (it). Misma forma que `es.ts`. */
export const p11bIt: TextosP11b = {
  servicios: {
    titulo: 'Servizi',
    ayuda: 'Programmi che restano in esecuzione: server web, PHP, database e posta.',
    enMarcha: (n: number, total: number) => `In esecuzione: ${n} di ${total}`,
    conError: (n: number) => `Con problemi: ${n}`,
    conErrorAyuda:
      'Ogni scheda con un problema dice cosa succede e offre il pulsante per risolverlo o riprovare.',
  },
  lenguajes: {
    titulo: 'Linguaggi e strumenti',
    ayuda:
      'Non si avviano né si fermano: sono pronti appena installati e i suoi progetti li usano da soli.',
    contador: (n: number) => `Installati: ${n}`,
    vacioTitulo: 'Nessun linguaggio installato per ora',
    vacioTexto:
      'Se il suo progetto usa Node.js, Python, Go o un altro linguaggio, lo installi da «Non installati».',
    listo: 'Pronto all’uso',
    versionActiva: 'Versione attiva',
    versionActivaAyuda: 'È quella usata dai nuovi progetti.',
    instaladas: (n: number) => `Versioni installate: ${n}`,
    cambiar: 'Cambia versione',
    errorCarga: 'Impossibile leggere quali linguaggi e strumenti sono installati.',
    enSistema: 'Installato nel sistema',
    versionSistema: 'Versione del sistema',
    versionDesconocida: 'versione sconosciuta',
    ruta: 'Percorso',
    instalarGestionada: 'Installa versione gestita',
    notaSistema:
      'WolfCore Dev lo rileva, ma non lo installa né lo modifica. Una versione gestita convive con quella del sistema.',
  },
  sinInstalar: {
    titulo: 'Non installati',
    ayuda: 'Ciò che può aggiungere quando serve. «Installa» porta alla scelta della versione.',
    contador: (n: number) => `Disponibili: ${n}`,
    lenguajes: 'Linguaggi e strumenti',
    instalando: (porcentaje: number) => `Installazione… ${porcentaje}%`,
    fallo: 'L’installazione non è terminata.',
    dialogo: (nombre: string) => `Installa ${nombre}`,
    paraQue: {
      node: 'Esegue progetti JavaScript: Vite, React, Vue, Next e i loro strumenti.',
      python: 'Esegue progetti Python, come Django, Flask o FastAPI.',
      java: 'Esegue progetti Java, come Spring Boot. Maven e Gradle ne hanno bisogno.',
      dotnet: 'Esegue e compila progetti .NET, come ASP.NET Core.',
      go: 'Compila ed esegue progetti scritti in Go.',
      rust: 'Compila progetti Rust con cargo e rustup.',
      bun: 'Alternativa veloce a Node.js per eseguire e installare pacchetti JavaScript.',
      deno: 'Esegue JavaScript e TypeScript senza configurazione.',
      zig: 'Compila progetti Zig; funziona anche come compilatore C.',
      kotlin: 'Compila progetti Kotlin. Richiede Java.',
      dart: 'Esegue e compila progetti Dart.',
      ruby: 'Esegue progetti Ruby, come Rails o Jekyll.',
      maven: 'Costruisce progetti Java che hanno un file pom.xml.',
      gradle: 'Costruisce progetti Java e Kotlin che usano Gradle.',
      composer:
        'Installa i pacchetti PHP necessari ai suoi progetti (Laravel, Symfony…). Richiede PHP.',
    },
  },
};
