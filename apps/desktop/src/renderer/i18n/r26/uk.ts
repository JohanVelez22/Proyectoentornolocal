/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26Uk: TextosR26 = {
  recorridos: {
    paraguas: {
      titulo: 'Перевірити проєкт',
      funcionamiento: 'Робота',
      seguridad: 'Безпека',
    },
    titulo: 'Сценарії',
    intro:
      'Тести, які проходять ваш локальний сайт так, як це зробила б людина: кожен крок залишає знімок екрана, а якщо щось не вдається, ми повідомляємо, на якому кроці та як це виправити.',
    aviso:
      'Вони виконуються лише проти локального сайту проєкту. Тестові облікові дані зберігаються зашифрованими окремо, ніколи всередині файлу сценарію.',
    sinRecorridos: 'У цьому проєкті поки що немає сценаріїв.',
    sinRecorridosNota:
      'Створіть сценарій або опишіть його ШІ. Вони зберігаються як читабельні файли .md всередині .wolfcore/recorridos, щоб версіонувати їх разом із вашим проєктом.',
    paso: 'крок',
    pasos: 'кроки',
    noSePudoLeer: 'Не вдалося прочитати цей сценарій',
    correr: 'Запустити',
    correrTodos: 'Запустити всі',
    nuevo: 'Новий сценарій',
    generarIa: 'Згенерувати за допомогою ШІ',
    probarIa: 'Перевірити за допомогою ШІ',
    ia: {
      describe: 'Опишіть звичайними словами сценарій, який хочете перевірити',
      marcador:
        'Наприклад: відкрити /login, ввести пошту й пароль, натиснути «Увійти» та перевірити, що з’являється «Панель».',
      generar: 'Створити сценарій',
      generado: 'Сценарій створено. Перевірте й запустіть його.',
      errorGenerar: 'Не вдалося створити сценарій. Спробуйте описати його докладніше.',
    },
    detener: 'Зупинити',
    borrar: 'Видалити',
    confirmarBorrar:
      'Видалити сценарій «{nombre}»? Його тестові облікові дані також буде видалено.',
    corriendo: 'Відтворення «{nombre}»…',
    pasoActual: 'Крок {n}',
    exito: 'Усі кроки пройдено.',
    falloEn: 'Збій на кроці {n}.',
    rechazado: 'Не вдалося запустити: {motivo}',
    comoArreglar: 'Як це виправити',
    descripcionPaso: {
      ir: 'Перейти до {ruta}',
      pulsar: 'Натиснути «{objetivo}»',
      escribir: 'Ввести в «{campo}»',
      escribirSecreto: 'Ввести тестові облікові дані в «{campo}»',
      verTexto: 'Перевірити, що з’являється «{texto}»',
      verEstado: 'Перевірити код відповіді {codigo}',
      esperar: 'Зачекати {ms} мс',
    },
    evidenciaTitulo: 'Знімки екрана',
    borrarCapturas: 'Видалити знімки екрана',
    capturasBorradas: 'Знімки екрана видалено.',
    copiarInforme: 'Скопіювати звіт',
    informeCopiado: 'Звіт скопійовано.',
    nombreNuevo: 'Новий сценарій',
    nuevoCreado: 'Сценарій створено. Відредагуйте його в .wolfcore/recorridos, щоб додати кроки.',
    iaProximamente: 'Допомога ШІ для сценаріїв з’явиться в цій самій версії.',
  },
};
