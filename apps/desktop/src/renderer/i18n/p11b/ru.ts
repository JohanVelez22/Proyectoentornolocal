import type { TextosP11b } from './es';

/** P11b (ru). Misma forma que `es.ts`. */
export const p11bRu: TextosP11b = {
  servicios: {
    titulo: 'Службы',
    ayuda: 'Программы, которые продолжают работать: веб-сервер, PHP, базы данных и почта.',
    enMarcha: (n: number, total: number) => `Работает: ${n} из ${total}`,
    conError: (n: number) => `С проблемами: ${n}`,
    conErrorAyuda:
      'Каждая карточка с проблемой объясняет, что случилось, и содержит кнопку, чтобы исправить или повторить.',
  },
  lenguajes: {
    titulo: 'Языки и инструменты',
    ayuda:
      'Их не запускают и не останавливают: после установки они готовы, и проекты используют их сами.',
    contador: (n: number) => `Установлено: ${n}`,
    vacioTitulo: 'Языки пока не установлены',
    vacioTexto:
      'Если проект использует Node.js, Python, Go или другой язык, установите его в разделе «Не установлено».',
    listo: 'Готово к работе',
    versionActiva: 'Активная версия',
    versionActivaAyuda: 'Её используют новые проекты.',
    instaladas: (n: number) => `Установленные версии: ${n}`,
    cambiar: 'Сменить версию',
    errorCarga: 'Не удалось прочитать, какие языки и инструменты установлены.',
    enSistema: 'Установлено в системе',
    versionSistema: 'Системная версия',
    versionDesconocida: 'версия неизвестна',
    ruta: 'Путь',
    instalarGestionada: 'Установить управляемую версию',
    notaSistema:
      'WolfCore Dev обнаруживает его, но не устанавливает и не изменяет. Управляемая версия существует рядом с системной.',
  },
  sinInstalar: {
    titulo: 'Не установлено',
    ayuda: 'То, что можно добавить при необходимости. «Установить» ведёт к выбору версии.',
    contador: (n: number) => `Доступно: ${n}`,
    lenguajes: 'Языки и инструменты',
    instalando: (porcentaje: number) => `Установка… ${porcentaje} %`,
    fallo: 'Установка не завершилась.',
    dialogo: (nombre: string) => `Установить ${nombre}`,
    paraQue: {
      node: 'Запускает проекты JavaScript: Vite, React, Vue, Next и их инструменты.',
      python: 'Запускает проекты Python, например Django, Flask или FastAPI.',
      java: 'Запускает проекты Java, например Spring Boot. Нужен для Maven и Gradle.',
      dotnet: 'Запускает и собирает проекты .NET, например ASP.NET Core.',
      go: 'Собирает и запускает проекты, написанные на Go.',
      rust: 'Собирает проекты Rust с помощью cargo и rustup.',
      bun: 'Быстрая альтернатива Node.js для запуска и установки пакетов JavaScript.',
      deno: 'Запускает JavaScript и TypeScript без настройки.',
      zig: 'Собирает проекты Zig; работает и как компилятор C.',
      kotlin: 'Собирает проекты Kotlin. Требуется Java.',
      dart: 'Запускает и собирает проекты Dart.',
      ruby: 'Запускает проекты Ruby, например Rails или Jekyll.',
      maven: 'Собирает проекты Java с файлом pom.xml.',
      gradle: 'Собирает проекты Java и Kotlin, использующие Gradle.',
      composer:
        'Устанавливает пакеты PHP, нужные вашим проектам (Laravel, Symfony…). Требуется PHP.',
    },
  },
};
