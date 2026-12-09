import type { TextosQ5b } from './es';

/** Ronda Q5b (uk): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bUk: TextosQ5b = {
  agregar: {
    titulo: 'Додати сервіс',
    descripcion: 'Тут те, що ще не встановлено. Виберіть версію й натисніть «Встановити».',
    otraVersion: 'Інша версія або змінити версію?',
    irVersiones: 'Перейти до версій',
    todoInstalado: 'Усі доступні сервіси вже встановлено.',
    paraQue: {
      nginx: 'Показує ваші сайти в браузері. Рекомендований вебсервер.',
      php: 'Запускає проєкти на PHP, як-от Laravel або WordPress.',
      apache: 'Ще один вебсервер; корисний, якщо проєкт використовує файли .htaccess.',
      mysql: 'Зберігає дані проєктів; найпопулярніша база даних для PHP.',
      mariadb: 'Вільна альтернатива MySQL; підходить майже для тих самих проєктів.',
      postgresql: 'Просунута база даних, часто використовується з Laravel, Django та Node.',
      redis: 'Швидка пам’ять для кешу, сеансів і черг завдань.',
      mongodb: 'Документна база даних для проєктів, що зберігають дані у стилі JSON.',
      mongosh: 'Термінал для запитів до MongoDB та керування нею.',
      mailpit: 'Приймає листи проєкту, не надсилаючи їх насправді. Рекомендовано.',
      smtp4dev: 'Тестова скринька для листів проєкту, з власним вікном.',
      inbucket: 'Тестова скринька для листів проєкту, у браузері.',
      papercut: 'Тестова скринька для листів проєкту, для Windows.',
      ollama: 'Запускає моделі ШІ на вашому комп’ютері, без інтернету й облікового запису.',
      meilisearch: 'Швидкий пошук для проєкту (наприклад, із Laravel Scout).',
      cloudflared: 'Дає проєкту тимчасову публічну адресу, щоб показати його іншим.',
      ngrok: 'Те саме з вашим обліковим записом ngrok: публічна адреса для перевірки чи обміну.',
    },
  },
  pma: {
    abrir: 'Відкрити phpMyAdmin',
    encenderMotor: 'Увімкніть MySQL або MariaDB, щоб відкрити phpMyAdmin.',
    sinProyectos: 'Жоден проєкт ще не використовує базу MySQL або MariaDB.',
  },
  iaLocal: {
    cualUso: 'Що вибрати?',
    cualUsoOllama: 'Ollama найпростіша: працює у фоні й рекомендована для початку.',
    cualUsoLmStudio: 'LM Studio — застосунок із власним вікном і моделями GGUF з Hugging Face.',
    motores: 'Локальний рушій ШІ',
    estados: { encendido: 'Увімкнено', apagado: 'Вимкнено', noInstalado: 'Не встановлено' },
    irAOllama: 'Перейти до ШІ › Локально › Ollama',
    irALmStudio: 'Перейти до ШІ › Локально › LM Studio',
  },
};
