import type { TextosP11b } from './es';

/** P11b (uk). Misma forma que `es.ts`. */
export const p11bUk: TextosP11b = {
  servicios: {
    titulo: 'Служби',
    ayuda: 'Програми, які продовжують працювати: вебсервер, PHP, бази даних і пошта.',
    enMarcha: (n: number, total: number) => `Працює: ${n} з ${total}`,
    conError: (n: number) => `З проблемами: ${n}`,
    conErrorAyuda:
      'Кожна картка з проблемою пояснює, що сталося, і має кнопку, щоб виправити або повторити.',
  },
  lenguajes: {
    titulo: 'Мови та інструменти',
    ayuda:
      'Їх не запускають і не зупиняють: після встановлення вони готові, і проєкти використовують їх самі.',
    contador: (n: number) => `Встановлено: ${n}`,
    vacioTitulo: 'Мови ще не встановлено',
    vacioTexto:
      'Якщо проєкт використовує Node.js, Python, Go або іншу мову, встановіть її в розділі «Не встановлено».',
    listo: 'Готово до роботи',
    versionActiva: 'Активна версія',
    versionActivaAyuda: 'Її використовують нові проєкти.',
    instaladas: (n: number) => `Встановлені версії: ${n}`,
    cambiar: 'Змінити версію',
    errorCarga: 'Не вдалося прочитати, які мови та інструменти встановлено.',
    enSistema: 'Встановлено в системі',
    versionSistema: 'Системна версія',
    versionDesconocida: 'версія невідома',
    ruta: 'Шлях',
    instalarGestionada: 'Встановити керовану версію',
    notaSistema:
      'WolfCore Dev виявляє його, але не встановлює і не змінює. Керована версія існує поруч із системною.',
  },
  sinInstalar: {
    titulo: 'Не встановлено',
    ayuda: 'Те, що можна додати за потреби. «Встановити» веде до вибору версії.',
    contador: (n: number) => `Доступно: ${n}`,
    lenguajes: 'Мови та інструменти',
    instalando: (porcentaje: number) => `Встановлення… ${porcentaje} %`,
    fallo: 'Встановлення не завершилося.',
    dialogo: (nombre: string) => `Встановити ${nombre}`,
    paraQue: {
      node: 'Запускає проєкти JavaScript: Vite, React, Vue, Next та їхні інструменти.',
      python: 'Запускає проєкти Python, наприклад Django, Flask або FastAPI.',
      java: 'Запускає проєкти Java, наприклад Spring Boot. Потрібен для Maven і Gradle.',
      dotnet: 'Запускає та збирає проєкти .NET, наприклад ASP.NET Core.',
      go: 'Збирає та запускає проєкти, написані на Go.',
      rust: 'Збирає проєкти Rust за допомогою cargo і rustup.',
      bun: 'Швидка альтернатива Node.js для запуску та встановлення пакетів JavaScript.',
      deno: 'Запускає JavaScript і TypeScript без налаштування.',
      zig: 'Збирає проєкти Zig; працює і як компілятор C.',
      kotlin: 'Збирає проєкти Kotlin. Потрібна Java.',
      dart: 'Запускає та збирає проєкти Dart.',
      ruby: 'Запускає проєкти Ruby, наприклад Rails або Jekyll.',
      maven: 'Збирає проєкти Java з файлом pom.xml.',
      gradle: 'Збирає проєкти Java і Kotlin, що використовують Gradle.',
      composer: 'Встановлює пакети PHP, потрібні вашим проєктам (Laravel, Symfony…). Потрібен PHP.',
    },
  },
};
