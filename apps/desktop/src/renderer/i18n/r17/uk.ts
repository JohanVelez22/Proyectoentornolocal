import type { TextosR17 } from './es';

export const r17Uk: TextosR17 = {
  zenpas: {
    ayuda:
      'Я Zen-Pas, помічник WolfCore Dev. Зі мною можна говорити про що завгодно й просити про справи: «нагадай завтра о 17:00 подзвонити Анні», «постав таймер на 10 хвилин», «запиши купити каву». Я все підготую, а ви підтвердите кнопкою.',
    nota: 'Готує нагадування, будильники, нотатки та служби; без вашого підтвердження нічого не відбувається.',
    listo: 'Усе готово. Перевірте й підтвердьте:',
    grupo: 'Дія, запропонована Zen-Pas',
    tipos: {
      recordatorio: 'Нагадування',
      evento: 'Подія календаря',
      alarma: 'Будильник',
      temporizador: 'Таймер',
      nota: 'Нотатка',
      herramienta: 'Відкрити інструмент',
      servicio: 'Служба',
    },
    hacer: {
      recordatorio: 'Створити нагадування',
      evento: 'Створити подію',
      alarma: 'Створити будильник',
      temporizador: 'Запустити таймер',
      nota: 'Зберегти нотатку',
      herramienta: 'Відкрити',
    },
    operaciones: {
      iniciar: 'Запустити',
      detener: 'Зупинити',
      reiniciar: 'Перезапустити',
    },
    repite: {
      diaria: 'Щодня',
      semanal: 'Щотижня',
      mensual: 'Щомісяця',
    },
    proximaVez: 'Задзвонить один раз, коли наступного разу настане цей час',
    duracion: (minutos: number) => `${minutos} хв`,
    haciendo: 'Хвилинку…',
    hecho: 'Готово',
    estaEn: 'Розташування:',
    ver: 'Переглянути',
    descartar: 'Відхилити',
    descartada: 'Відхилено: нічого не зроблено.',
    paso: 'Цей час уже минув. Попросіть ще раз, указавши майбутній час.',
    servicioAusente: 'Цю службу не встановлено.',
    instalar: 'Переглянути, що залишилося встановити',
  },
  sandbox: {
    windowsTexto:
      'Якщо хочете ввімкнути самі, відкрийте вікно «Компоненти Windows» і позначте цей пункт:',
    guiaTitulo: 'Що позначити, крок за кроком',
    guiaMarque:
      'Знайдіть «Пісочниця Windows» (англійською «Windows Sandbox») і поставте прапорець. Більше нічого позначати не потрібно.',
    guiaSiGris: 'Якщо прапорець сірий, спершу ввімкніть віртуалізацію в BIOS або UEFI комп’ютера.',
  },
  ia: {
    configurarPasos: 'Налаштувати покроково',
    ocultarPasos: 'Сховати кроки',
    pasosOmni: 'Налаштування OmniRoute крок за кроком',
    segunLmStudio: 'За даними LM Studio.',
    estimadoNombre: 'Оцінено за назвою моделі.',
  },
  motores: {
    titulo: 'Рушії контейнерів',
    enUso: 'Ви використовуєте цей',
    usar: (motor: string) => `Використати ${motor}`,
    instalar: (motor: string) => `Встановити ${motor} покроково`,
    ponerEnMarcha: 'Запустити',
  },
  inicio: {
    pasos: {
      servidor: 'Програма, що показує ваші сторінки на цьому комп’ютері.',
      stack: 'Мова та база даних ваших проєктів.',
      https: 'Замок у браузері, зокрема локально.',
      sitio: 'Власна сторінка, щоб перевірити, що все працює.',
    },
    siguiente: 'Наступний крок',
    pendiente: 'Очікує',
  },
  edicion: {
    titulo: 'Від Windows Home до Windows Pro',
    actual: 'Ваша поточна',
    paraCasa: 'Для дому',
    paraTrabajar: 'Для роботи та програмування',
    queGana: 'Що додає Windows Pro',
    yaTiene: 'Чим ви вже можете користуватися у Windows Pro',
    ventajas: {
      bitlocker: 'Шифрує диск: якщо комп’ютер вкрадуть, файли не прочитати.',
      hyperv: 'Віртуальні машини у складі Windows.',
      sandbox: 'Одноразова Windows, щоб без ризику пробувати програми.',
      remoto: 'Вхід на цей комп’ютер з іншого.',
    },
    pasoCambiar: 'Змінити випуск',
    pasoActivar: 'Активувати Windows Pro',
  },
  telegramAgenda: 'Нагадування, нотатки та будильники: створення, зміна й видалення',
};
