import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en uk. Misma forma que `es.ts`. */
export const telegramPantallaUk: TextosTelegramPantalla = {
  descripcion:
    'Ваш бот Telegram: підключення, розмова, модель, що відповідає, і події. Ця частина лише відповідає на запитання: вона не виконує дій із чату.',
  etiquetaPestanas: 'Розділи Telegram',
  pestanas: {
    conexion: 'Підключення',
    conversacion: 'Розмова',
    modelo: 'Модель',
    eventos: 'Події',
  },
  proximamente: 'Незабаром',
  proximos: {
    comandos: 'Команди й дозволи',
    comandosAyuda: 'Вибрати, які команди приймає бот і хто може ними користуватися.',
    seguridad: 'Безпека (PIN)',
    seguridadAyuda: 'Запитувати PIN перед будь-якою дією з чату.',
  },
  tarjetaAjustes: {
    texto:
      'У Telegram є власний екран: підключення, розмова, модель, що відповідає, і події.',
    abrir: 'Відкрити Telegram',
  },
  modelo: {
    titulo: 'Модель, що відповідає',
    ayuda:
      'На вільний текст у чаті відповідає Zen-Pas із вибраною тут моделлю: локальною на цьому комп\'ютері або будь-яким провайдером, налаштованим в ШІ.',
    responde: 'Відповідає: {modelo}',
    sinModelo:
      'Зараз немає доступної моделі: бот повідомить у чаті, що не може відповісти.',
    nube: 'Повідомлення чату Telegram надсилатимуться до {proveedor}.',
    nubeAyuda:
      'Уперше бот попередить вас у чаті та чекатиме вашого «Так». Захист секретів лишається ввімкненим: повідомлення з ключами не надсилається.',
    ultima: 'Остання відповідь: {modelo}, {segundos} с.',
    lentaTitulo: 'Локальна модель відповідає повільно',
    lenta:
      'Остання відповідь тривала {segundos} с. Спробуйте легшу локальну модель або хмарну (тоді текст чату залишить ваш комп\'ютер).',
    irIa: 'Переглянути моделі в ШІ',
    escribiendo: 'Поки модель думає, у чаті відображається «друкує…».',
  },
  conversacion: {
    titulo: 'Розмова',
    ayuda:
      'Що отримав і надіслав прив\'язаний чат, без токена й ключів. Зберігається лише на цьому комп\'ютері.',
    verComoChat: 'Показати як чат',
    mensajeRecibido: 'Повідомлення отримано о {hora}',
    mensajeEnviado: 'Повідомлення надіслано о {hora}',
    sistema: 'Система',
  },
  eventos: {
    titulo: 'Події',
    ayuda:
      'Кожне повідомлення, команда й відповідь бота з ідентифікатором, чатом, результатом і тривалістю. Ніколи не містить токена чи ключів.',
    tope: 'Зберігається {n} останніх подій.',
    vacio: 'Подій ще немає.',
    columnas: {
      id: 'Id',
      hora: 'Час',
      chat: 'Чат',
      usuario: 'Користувач',
      tipo: 'Тип',
      resumen: 'Стисло',
      resultado: 'Результат',
      duracion: 'Тривалість',
    },
    tipos: { mensaje: 'Повідомлення', comando: 'Команда', respuesta: 'Відповідь' },
    resultados: {
      ok: 'Успішно',
      error: 'Помилка',
      ignorado: 'Проігноровано',
      limitado: 'Ліміт',
      pendiente: 'Виконується',
    },
    exportar: 'Експортувати в CSV',
    exportado: 'CSV збережено.',
    verEnRegistros: 'Переглянути в Журналах',
    borrar: 'Видалити події',
    borrarTitulo: 'Видалити події Telegram?',
    borrarTexto: 'Список подій на цьому комп\'ютері буде видалено. У Telegram нічого не зміниться.',
    errorExportar: 'Не вдалося експортувати CSV',
  },
};

