/** Textos de la ronda de diseño del 15 dic (uk); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11eUk: typeof p11eEs = {
  hecho: {
    configurado: 'Налаштовано',
    listo: 'Готово',
    guardado: 'Збережено',
    conectado: 'Підключено',
    pendiente: 'Очікує',
    sinConfigurar: 'Не налаштовано',
  },
  ayuda: {
    nota: 'Нічого не надсилається: Zen-Pas відкриється з готовим запитанням, щоб ви могли його перевірити.',
    ocultado: 'Ключі та ваше ім’я користувача приховано.',
    queHacer: 'Що можна зробити',
  },
  juego: {
    descripcion:
      'Тренуйтеся та пробуйте PHP, JavaScript, Python, SQL, Go, Java і Bash на тому, що встановлено на цьому комп’ютері.',
  },
  inicio: {
    avisos: 'Сповіщення комп’ютера ({n})',
    avance: 'Готово кроків: {n} із {m}',
    todoListo: 'Усе готово: {n} із {m} кроків',
    iaInvitacion:
      'Локальний ШІ (необов’язково): Zen-Pas може відповідати з вашого комп’ютера, без інтернету.',
  },
  servicios: {
    nadaPendiente: 'Немає чого запускати',
  },
  errores: {
    'herramientas.juego_archivo':
      'Цей файл не можна відкрити чи зберегти тут (потрібен текстовий файл .php, .js, .py, .sql, .go, .java або .sh розміром до 256 КіБ).',
  },
};
