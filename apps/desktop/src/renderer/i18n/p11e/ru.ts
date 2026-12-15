/** Textos de la ronda de diseño del 15 dic (ru); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11eRu: typeof p11eEs = {
  hecho: {
    configurado: 'Настроено',
    listo: 'Готово',
    guardado: 'Сохранено',
    conectado: 'Подключено',
    pendiente: 'Ожидает',
    sinConfigurar: 'Не настроено',
  },
  ayuda: {
    nota: 'Ничего не отправляется: Zen-Pas откроется с готовым вопросом, чтобы вы могли его проверить.',
    ocultado: 'Ключи и ваше имя пользователя скрыты.',
    queHacer: 'Что можно сделать',
  },
  juego: {
    descripcion:
      'Тренируйтесь и пробуйте PHP, JavaScript, Python, SQL, Go, Java и Bash на том, что установлено на этом компьютере.',
  },
  inicio: {
    avisos: 'Уведомления компьютера ({n})',
    avance: 'Готово шагов: {n} из {m}',
    todoListo: 'Всё готово: {n} из {m} шагов',
    iaInvitacion:
      'Локальный ИИ (необязательно): Zen-Pas может отвечать с вашего компьютера, без интернета.',
  },
  servicios: {
    nadaPendiente: 'Запускать нечего',
  },
  errores: {
    'herramientas.juego_archivo':
      'Этот файл нельзя открыть или сохранить здесь (нужен текстовый файл .php, .js, .py, .sql, .go, .java или .sh размером до 256 КиБ).',
  },
};
