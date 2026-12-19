import type { TextosR17 } from './es';

export const r17Ru: TextosR17 = {
  zenpas: {
    ayuda:
      'Я Zen-Pas, помощник WolfCore Dev. Со мной можно говорить о чём угодно и просить о делах: «напомни завтра в 17:00 позвонить Анне», «поставь таймер на 10 минут», «запиши купить кофе». Я всё подготовлю, а вы подтвердите кнопкой.',
    nota: 'Готовит напоминания, будильники, заметки и службы; без вашего подтверждения ничего не происходит.',
    listo: 'Всё готово. Проверьте и подтвердите:',
    grupo: 'Действие, предложенное Zen-Pas',
    tipos: {
      recordatorio: 'Напоминание',
      evento: 'Событие календаря',
      alarma: 'Будильник',
      temporizador: 'Таймер',
      nota: 'Заметка',
      herramienta: 'Открыть инструмент',
      servicio: 'Служба',
    },
    hacer: {
      recordatorio: 'Создать напоминание',
      evento: 'Создать событие',
      alarma: 'Создать будильник',
      temporizador: 'Запустить таймер',
      nota: 'Сохранить заметку',
      herramienta: 'Открыть',
    },
    operaciones: {
      iniciar: 'Запустить',
      detener: 'Остановить',
      reiniciar: 'Перезапустить',
    },
    repite: {
      diaria: 'Каждый день',
      semanal: 'Каждую неделю',
      mensual: 'Каждый месяц',
    },
    proximaVez: 'Прозвонит один раз, когда в следующий раз наступит это время',
    duracion: (minutos: number) => `${minutos} мин`,
    haciendo: 'Минутку…',
    hecho: 'Готово',
    estaEn: 'Находится в разделе',
    ver: 'Посмотреть',
    descartar: 'Отклонить',
    descartada: 'Отклонено: ничего не сделано.',
    paso: 'Это время уже прошло. Попросите ещё раз, указав будущее время.',
    servicioAusente: 'Эта служба не установлена.',
    instalar: 'Посмотреть, что осталось установить',
  },
  sandbox: {
    windowsTexto:
      'Если хотите включить сами, откройте окно «Компоненты Windows» и отметьте этот пункт:',
    guiaTitulo: 'Что отметить, шаг за шагом',
    guiaMarque:
      'Найдите «Песочница Windows» (по-английски «Windows Sandbox») и поставьте флажок. Больше ничего отмечать не нужно.',
    guiaSiGris: 'Если флажок серый, сначала включите виртуализацию в BIOS или UEFI компьютера.',
  },
  ia: {
    configurarPasos: 'Настроить по шагам',
    ocultarPasos: 'Скрыть шаги',
    pasosOmni: 'Настройка OmniRoute по шагам',
    segunLmStudio: 'По данным LM Studio.',
    estimadoNombre: 'Оценка по названию модели.',
  },
  motores: {
    titulo: 'Движки контейнеров',
    enUso: 'Вы используете этот',
    usar: (motor: string) => `Использовать ${motor}`,
    instalar: (motor: string) => `Установить ${motor} по шагам`,
    ponerEnMarcha: 'Запустить',
  },
  inicio: {
    pasos: {
      servidor: 'Программа, которая показывает ваши страницы на этом компьютере.',
      stack: 'Язык и база данных ваших проектов.',
      https: 'Замок в браузере, в том числе локально.',
      sitio: 'Своя страница, чтобы проверить, что всё работает.',
    },
    siguiente: 'Следующий шаг',
    pendiente: 'Ожидает',
  },
  edicion: {
    titulo: 'От Windows Home к Windows Pro',
    actual: 'Ваша текущая',
    paraCasa: 'Для дома',
    paraTrabajar: 'Для работы и программирования',
    queGana: 'Что добавляет Windows Pro',
    yaTiene: 'Что уже доступно вам в Windows Pro',
    ventajas: {
      bitlocker: 'Шифрует диск: если компьютер украдут, файлы не прочитать.',
      hyperv: 'Виртуальные машины в составе Windows.',
      sandbox: 'Одноразовая Windows, чтобы без риска пробовать программы.',
      remoto: 'Вход на этот компьютер с другого.',
    },
    pasoCambiar: 'Сменить выпуск',
    pasoActivar: 'Активировать Windows Pro',
  },
  telegramAgenda: 'Напоминания, заметки и будильники: создание, изменение и удаление',
};
