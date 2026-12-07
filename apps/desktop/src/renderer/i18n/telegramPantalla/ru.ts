import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en ru. Misma forma que `es.ts`. */
export const telegramPantallaRu: TextosTelegramPantalla = {
  descripcion:
    'Ваш бот Telegram: подключение, переписка, отвечающая модель и события. Эта часть только отвечает на вопросы: она не выполняет действия из чата.',
  etiquetaPestanas: 'Разделы Telegram',
  pestanas: {
    conexion: 'Подключение',
    conversacion: 'Переписка',
    modelo: 'Модель',
    eventos: 'События',
  },
  proximamente: 'Скоро',
  proximos: {
    comandos: 'Команды и разрешения',
    comandosAyuda: 'Выбрать, какие команды принимает бот и кто может их использовать.',
    seguridad: 'Безопасность (PIN)',
    seguridadAyuda: 'Запрашивать PIN перед любым действием из чата.',
  },
  tarjetaAjustes: {
    texto:
      'У Telegram есть свой экран: подключение, переписка, отвечающая модель и события.',
    abrir: 'Открыть Telegram',
  },
  modelo: {
    titulo: 'Отвечающая модель',
    ayuda:
      'На свободный текст в чате отвечает Zen-Pas с выбранной здесь моделью: локальной на этом компьютере или любым провайдером, настроенным в ИИ.',
    responde: 'Отвечает: {modelo}',
    sinModelo:
      'Сейчас нет доступной модели: бот сообщит в чате, что не может ответить.',
    nube: 'Сообщения чата Telegram будут отправляться в {proveedor}.',
    nubeAyuda:
      'В первый раз бот предупредит вас в чате и дождётся вашего «Да». Защита секретов остаётся включённой: сообщение с ключами не отправляется.',
    ultima: 'Последний ответ: {modelo}, {segundos} с.',
    lentaTitulo: 'Локальная модель отвечает медленно',
    lenta:
      'Последний ответ занял {segundos} с. Попробуйте более лёгкую локальную модель или облачную (тогда текст чата покинет ваш компьютер).',
    irIa: 'Посмотреть модели в ИИ',
    escribiendo: 'Пока модель думает, в чате отображается «печатает…».',
  },
  conversacion: {
    titulo: 'Переписка',
    ayuda:
      'Что получил и отправил привязанный чат, без токена и ключей. Хранится только на этом компьютере.',
    verComoChat: 'Показать как чат',
    mensajeRecibido: 'Сообщение получено в {hora}',
    mensajeEnviado: 'Сообщение отправлено в {hora}',
    sistema: 'Система',
  },
  eventos: {
    titulo: 'События',
    ayuda:
      'Каждое сообщение, команда и ответ бота с идентификатором, чатом, результатом и длительностью. Никогда не содержит токен или ключи.',
    tope: 'Сохраняются последние {n} событий.',
    vacio: 'Событий пока нет.',
    columnas: {
      id: 'Id',
      hora: 'Время',
      chat: 'Чат',
      usuario: 'Пользователь',
      tipo: 'Тип',
      resumen: 'Кратко',
      resultado: 'Результат',
      duracion: 'Длительность',
    },
    tipos: { mensaje: 'Сообщение', comando: 'Команда', respuesta: 'Ответ' },
    resultados: {
      ok: 'Успешно',
      error: 'Ошибка',
      ignorado: 'Игнорировано',
      limitado: 'Лимит',
      pendiente: 'Выполняется',
    },
    exportar: 'Экспорт в CSV',
    exportado: 'CSV сохранён.',
    verEnRegistros: 'Открыть в Журналах',
    borrar: 'Удалить события',
    borrarTitulo: 'Удалить события Telegram?',
    borrarTexto: 'Список событий на этом компьютере будет удалён. В Telegram ничего не изменится.',
    errorExportar: 'Не удалось экспортировать CSV',
  },
};

