import type { TextosQ5b } from './es';

/** Ronda Q5b (ru): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bRu: TextosQ5b = {
  agregar: {
    titulo: 'Добавить сервис',
    descripcion: 'Здесь то, что ещё не установлено. Выберите версию и нажмите «Установить».',
    otraVersion: 'Другая версия или сменить версию?',
    irVersiones: 'Перейти к версиям',
    todoInstalado: 'Все доступные сервисы уже установлены.',
    paraQue: {
      nginx: 'Показывает ваши сайты в браузере. Рекомендуемый веб-сервер.',
      php: 'Запускает проекты на PHP, например Laravel или WordPress.',
      apache: 'Ещё один веб-сервер; полезен, если проект использует файлы .htaccess.',
      mysql: 'Хранит данные проектов; самая популярная база данных для PHP.',
      mariadb: 'Свободная альтернатива MySQL; подходит почти для тех же проектов.',
      postgresql: 'Продвинутая база данных, часто используется с Laravel, Django и Node.',
      redis: 'Быстрая память для кэша, сессий и очередей задач.',
      mongodb: 'Документная база данных для проектов, хранящих данные в стиле JSON.',
      mongosh: 'Терминал для запросов к MongoDB и управления ею.',
      mailpit: 'Принимает письма проекта, не отправляя их по-настоящему. Рекомендуется.',
      smtp4dev: 'Тестовый ящик для писем проекта, в отдельном окне.',
      inbucket: 'Тестовый ящик для писем проекта, в браузере.',
      papercut: 'Тестовый ящик для писем проекта, для Windows.',
      ollama: 'Запускает модели ИИ на вашем компьютере, без интернета и аккаунта.',
      meilisearch: 'Быстрый поиск для проекта (например, с Laravel Scout).',
      cloudflared: 'Даёт проекту временный публичный адрес, чтобы показать его другим.',
      ngrok: 'То же с вашим аккаунтом ngrok: публичный адрес для проверки или обмена.',
    },
  },
  pma: {
    abrir: 'Открыть phpMyAdmin',
    encenderMotor: 'Включите MySQL или MariaDB, чтобы открыть phpMyAdmin.',
    sinProyectos: 'Ни один проект пока не использует базу MySQL или MariaDB.',
  },
  iaLocal: {
    cualUso: 'Что выбрать?',
    cualUsoOllama: 'Ollama проще всего: работает в фоне и рекомендуется для начала.',
    cualUsoLmStudio: 'LM Studio — приложение с собственным окном и моделями GGUF с Hugging Face.',
    motores: 'Локальный движок ИИ',
    estados: { encendido: 'Включён', apagado: 'Выключен', noInstalado: 'Не установлен' },
    irAOllama: 'Перейти в ИИ › Локально › Ollama',
    irALmStudio: 'Перейти в ИИ › Локально › LM Studio',
  },
};
