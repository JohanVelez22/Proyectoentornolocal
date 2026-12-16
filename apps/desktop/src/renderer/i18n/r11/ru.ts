import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (ru). Misma forma que `es.ts`. */
export const r11Ru: TextosR11 = {
  pdf: {
    pistaEditar:
      'Двойной щелчок, Enter или щелчок по уже выбранному элементу — редактировать текст',
    editarTexto: 'Изменить текст',
    editarTextoAyuda:
      'Ввод в выбранном тексте или заметке (также двойным щелчком или клавишей Enter)',
    cambiadoTitulo: 'PDF изменился вне редактора',
    cambiadoTexto: (nombre: string) =>
      `Другая программа изменила, переместила или удалила файл ${nombre} с тех пор, как вы открыли его здесь. Пока ничего не сохранено: если заменить его сейчас, это изменение будет потеряно.`,
    cambiadoOpciones:
      'Безопаснее всего сохранить свою работу как копию. «Загрузить заново» берёт то, что сейчас на диске, и отбрасывает то, что вы изменили здесь. «Всё равно заменить» сначала сохраняет копию того, что сейчас на диске.',
    cambiadoCopia: 'Сохранить как копию…',
    cambiadoRecargar: 'Загрузить заново',
    cambiadoReemplazar: 'Всё равно заменить',
  },
  redes: {
    tipos: { wifi: 'Wi-Fi', ethernet: 'Кабель', otro: 'Другая сеть' },
    recomendada: 'рекомендуется',
    sinSalida: 'без доступа в интернет',
    elegir:
      'Этот компьютер подключён к нескольким сетям. Выберите ту, в которой находится и телефон.',
    consejo:
      'Телефон должен быть в той же сети Wi-Fi, что и этот компьютер (не через мобильный интернет и не в гостевой сети). Адреса VPN не предлагаются: телефон не может до них добраться.',
  },
  disco: {
    progreso: (hechas: number, total: number) => `Проверено категорий: ${hechas} из ${total}`,
    encontrado: (x: string) => `Найдено на данный момент: ${x}`,
    detenerYVer: 'Остановить и показать найденное',
    incompleto:
      'Поиск не завершён: показано то, что найдено на данный момент. «Другие параметры очистки» проверяют всё.',
  },
  sandbox: {
    intro:
      'Windows Sandbox — это одноразовая копия Windows внутри вашего компьютера: проверьте установщик, скрипт или сомнительный файл, и после закрытия всё, что происходило внутри, будет удалено.',
    comprobar: 'Проверить ещё раз',
    comprobando: 'Проверка Windows Sandbox…',
    estados: {
      disponible: 'Готово к использованию',
      'no-activada': 'Не включено',
      'reinicio-pendiente': 'Нужна перезагрузка',
      'virtualizacion-apagada': 'Виртуализация отключена',
      'edicion-home': 'Нет в Windows Home',
      'no-windows': 'Только в Windows',
    },
    motivos: {
      'no-windows': 'Windows Sandbox существует только в Windows.',
      'edicion-home':
        'Windows Sandbox входит только в Windows Pro, Enterprise и Education. На вашем компьютере установлена Windows Home, поэтому включить его здесь нельзя.',
      'no-activada':
        'Windows Sandbox входит в вашу Windows, но компонент не включён. Его можно включить в разделе «Инструменты» › Windows Sandbox.',
      'reinicio-pendiente':
        'Windows Sandbox уже включён: чтобы им пользоваться, нужно перезагрузить компьютер.',
      'virtualizacion-apagada':
        'Виртуализация процессора отключена в BIOS/UEFI, а Windows Sandbox она необходима.',
    },
    irActivar: 'Включить в «Инструментах»',
    homeTitulo: 'В Windows Home нет Windows Sandbox',
    homeTexto:
      'Microsoft включает его только в Windows Pro, Enterprise и Education. В Home включать нечего: чтобы им пользоваться, нужно перейти на Windows Pro.',
    verHomeAPro: 'Открыть «Из Home в Pro»',
    activarTitulo: 'Включить Windows Sandbox',
    activarIntro:
      'Ваша Windows его содержит, но он выключен. WolfCore Dev включает его через DISM, официальное средство Windows: система один раз запросит права администратора, после чего потребуется перезагрузка.',
    activar: 'Включить Windows Sandbox',
    activando: 'Включение компонента (это может занять несколько минут)…',
    dlgTitulo: 'Включить Windows Sandbox?',
    dlgOrden: 'Будет выполнено с правами администратора:',
    dlgEfecto:
      'Включается только компонент «Песочница Windows»; больше ничего не меняется. Чтобы им пользоваться, нужно перезагрузить компьютер, и перезагрузка никогда не выполняется автоматически.',
    dlgEntiendo: 'Я понимаю, что Windows запросит права администратора',
    dlgBoton: 'Включить',
    resActivado: 'Windows Sandbox включён. Перезагрузите компьютер, чтобы начать им пользоваться.',
    resCancelado: 'Запрос прав администратора отклонён. Ничего не изменено.',
    resTiempo: 'Запрос прав администратора не получил ответа вовремя. Ничего не изменено.',
    resFallo: 'Windows не удалось включить компонент. Шаги ниже объясняют, что произошло.',
    reinicioTitulo: 'Перезагрузка компьютера',
    reinicioTexto:
      'Windows завершает установку Windows Sandbox при перезагрузке. Сначала сохраните свою работу, затем вернитесь сюда: это определится автоматически.',
    reiniciarAhora: 'Перезагрузить сейчас…',
    masTarde: 'Перезагрузить позже',
    recordatorio:
      'После перезагрузки вернитесь к этому инструменту: Windows Sandbox будет готов к работе.',
    programado: 'Компьютер перезагрузится через минуту.',
    horaReinicio: 'Время перезагрузки:',
    cancelarReinicio: 'Отменить перезагрузку',
    reinicioCancelado: 'Перезагрузка отменена.',
    dlgReinicioTitulo: 'Перезагрузить компьютер сейчас?',
    dlgReinicioTexto:
      'Компьютер перезагрузится через 60 секунд. Сохраните свою работу; до этого момента перезагрузку можно отменить отсюда.',
    dlgReinicioBoton: 'Перезагрузить через 60 секунд',
    virtTexto:
      'Включите виртуализацию в BIOS/UEFI компьютера (обычно она называется Intel VT-x, AMD-V или SVM) и проверьте ещё раз.',
    usarTitulo: 'Что вы хотите открыть?',
    vacio: 'Пустая Windows',
    vacioAyuda: 'Без ваших папок: чтобы скачать и испытать что-то с нуля.',
    conCarpeta: 'С вашей папкой',
    conCarpetaAyuda: 'Папка видна внутри Sandbox; по умолчанию только для чтения.',
    elegirCarpeta: 'Выбрать папку…',
    cambiarCarpeta: 'Изменить…',
    escritura: 'Разрешить Sandbox изменять папку',
    avisoEscritura:
      'При разрешённой записи то, что вы запустите внутри, сможет изменить или удалить файлы этой папки на вашем компьютере. Оставьте режим только для чтения, если запись не нужна.',
    dondeEsta:
      'Внутри папка появляется на рабочем столе под именем «Carpeta» (так называется папка в Sandbox).',
    abrir: 'Открыть Windows Sandbox',
    faltaCarpeta: 'Сначала выберите папку.',
    confirmarVacio: 'Будет открыта одноразовая Windows без ваших папок.',
    confirmarCarpeta: (carpeta: string) =>
      `Будет открыта одноразовая Windows с папкой «${carpeta}» только для чтения.`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `Будет открыта одноразовая Windows с папкой «${carpeta}» С ПРАВОМ ЗАПИСИ: то, что вы запустите внутри, сможет её изменить.`,
  },
  chat: {
    irAlFinal: 'Перейти в конец',
    irAlFinalNuevos: (n: number) => {
      const m10 = n % 10;
      const m100 = n % 100;
      const forma =
        m10 === 1 && m100 !== 11
          ? 'новое сообщение'
          : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)
            ? 'новых сообщения'
            : 'новых сообщений';
      return `Перейти в конец: ${n} ${forma}`;
    },
  },
};
