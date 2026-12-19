import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (uk). Misma forma que `es.ts`. */
export const r11Uk: TextosR11 = {
  pdf: {
    pistaEditar:
      'Подвійне клацання, Enter або клацання по вже вибраному елементу — редагувати текст',
    editarTexto: 'Редагувати текст',
    editarTextoAyuda:
      'Введення у вибраному тексті або нотатці (також подвійним клацанням або клавішею Enter)',
    cambiadoTitulo: 'PDF змінився поза редактором',
    cambiadoTexto: (nombre: string) =>
      `Інша програма змінила, перемістила або видалила файл ${nombre} відтоді, як ви відкрили його тут. Поки що нічого не збережено: якщо замінити його зараз, цю зміну буде втрачено.`,
    cambiadoOpciones:
      'Найбезпечніше зберегти свою роботу як копію. «Завантажити знову» бере те, що зараз на диску, і відкидає те, що ви змінили тут. «Усе одно замінити» спершу зберігає копію того, що зараз на диску.',
    cambiadoCopia: 'Зберегти як копію…',
    cambiadoRecargar: 'Завантажити знову',
    cambiadoReemplazar: 'Усе одно замінити',
  },
  redes: {
    tipos: { wifi: 'Wi-Fi', ethernet: 'Кабель', otro: 'Інша мережа' },
    recomendada: 'рекомендовано',
    sinSalida: 'без доступу до інтернету',
    elegir: 'Цей комп’ютер підключено до кількох мереж. Виберіть ту, у якій є й телефон.',
    consejo:
      'Телефон має бути в тій самій мережі Wi-Fi, що й цей комп’ютер (не через мобільний інтернет і не в гостьовій мережі). Адреси VPN не пропонуються: телефон не може до них дістатися.',
  },
  disco: {
    progreso: (hechas: number, total: number) => `Перевірено категорій: ${hechas} із ${total}`,
    encontrado: (x: string) => `Знайдено наразі: ${x}`,
    detenerYVer: 'Зупинити й показати знайдене',
    incompleto:
      'Пошук не завершено: показано те, що знайдено наразі. «Інші параметри очищення» перевіряють усе.',
  },
  sandbox: {
    intro:
      'Windows Sandbox — це одноразова копія Windows усередині вашого комп’ютера: перевірте інсталятор, скрипт або підозрілий файл, і після закриття все, що відбувалося всередині, буде видалено.',
    comprobar: 'Перевірити ще раз',
    comprobando: 'Перевірка Windows Sandbox…',
    estados: {
      disponible: 'Готово до використання',
      'no-activada': 'Не ввімкнено',
      'reinicio-pendiente': 'Потрібне перезавантаження',
      'virtualizacion-apagada': 'Віртуалізацію вимкнено',
      'edicion-home': 'Немає у Windows Home',
      'no-windows': 'Лише у Windows',
    },
    motivos: {
      'no-windows': 'Windows Sandbox існує лише у Windows.',
      'edicion-home':
        'Windows Sandbox входить лише до Windows Pro, Enterprise та Education. На вашому комп’ютері встановлено Windows Home, тож ввімкнути його тут не можна.',
      'no-activada':
        'Windows Sandbox входить до вашої Windows, але компонент не ввімкнено. Його можна ввімкнути в розділі «Інструменти» › Windows Sandbox.',
      'reinicio-pendiente':
        'Windows Sandbox уже ввімкнено: щоб ним користуватися, потрібно перезавантажити комп’ютер.',
      'virtualizacion-apagada':
        'Віртуалізацію процесора вимкнено в BIOS/UEFI, а Windows Sandbox її потребує.',
    },
    irActivar: 'Ввімкнути в «Інструментах»',
    homeTitulo: 'У Windows Home немає Windows Sandbox',
    homeTexto:
      'Microsoft включає його лише до Windows Pro, Enterprise та Education. У Home вмикати нічого: щоб ним користуватися, потрібно перейти на Windows Pro.',
    verHomeAPro: 'Відкрити «З Home на Pro»',
    activarTitulo: 'Ввімкнути Windows Sandbox',
    activar: 'Ввімкнути Windows Sandbox',
    activando: 'Увімкнення компонента (це може тривати кілька хвилин)…',
    dlgTitulo: 'Ввімкнути Windows Sandbox?',
    dlgOrden: 'Буде виконано з правами адміністратора:',
    dlgEfecto:
      'Вмикається лише компонент «Пісочниця Windows»; більше нічого не змінюється. Щоб ним користуватися, потрібно перезавантажити комп’ютер, і перезавантаження ніколи не відбувається автоматично.',
    dlgEntiendo: 'Я розумію, що Windows запросить права адміністратора',
    dlgBoton: 'Ввімкнути',
    resActivado:
      'Windows Sandbox ввімкнено. Перезавантажте комп’ютер, щоб почати ним користуватися.',
    resCancelado: 'Запит прав адміністратора скасовано. Нічого не змінено.',
    resTiempo: 'Запит прав адміністратора не отримав відповіді вчасно. Нічого не змінено.',
    resFallo: 'Windows не вдалося ввімкнути компонент. Кроки нижче пояснюють, що сталося.',
    reinicioTitulo: 'Перезавантаження комп’ютера',
    reinicioTexto:
      'Windows завершує встановлення Windows Sandbox під час перезавантаження. Спершу збережіть свою роботу, а потім поверніться сюди: це визначиться автоматично.',
    reiniciarAhora: 'Перезавантажити зараз…',
    masTarde: 'Перезавантажити пізніше',
    recordatorio:
      'Після перезавантаження поверніться до цього інструмента: Windows Sandbox буде готовий до роботи.',
    programado: 'Комп’ютер перезавантажиться за хвилину.',
    horaReinicio: 'Час перезавантаження:',
    cancelarReinicio: 'Скасувати перезавантаження',
    reinicioCancelado: 'Перезавантаження скасовано.',
    dlgReinicioTitulo: 'Перезавантажити комп’ютер зараз?',
    dlgReinicioTexto:
      'Комп’ютер перезавантажиться за 60 секунд. Збережіть свою роботу; до цього моменту перезавантаження можна скасувати звідси.',
    dlgReinicioBoton: 'Перезавантажити через 60 секунд',
    virtTexto:
      'Ввімкніть віртуалізацію в BIOS/UEFI комп’ютера (зазвичай вона називається Intel VT-x, AMD-V або SVM) і перевірте ще раз.',
    usarTitulo: 'Що ви хочете відкрити?',
    vacio: 'Порожня Windows',
    vacioAyuda: 'Без ваших папок: щоб завантажити й випробувати щось з нуля.',
    conCarpeta: 'З вашою папкою',
    conCarpetaAyuda: 'Папка видима всередині Sandbox; за замовчуванням лише для читання.',
    elegirCarpeta: 'Вибрати папку…',
    cambiarCarpeta: 'Змінити…',
    escritura: 'Дозволити Sandbox змінювати папку',
    avisoEscritura:
      'Якщо запис дозволено, те, що ви запустите всередині, зможе змінити або видалити файли цієї папки на вашому комп’ютері. Залиште режим лише для читання, якщо запис не потрібен.',
    dondeEsta:
      'Всередині папка з’являється на робочому столі під назвою «Carpeta» (так називається папка в Sandbox).',
    abrir: 'Відкрити Windows Sandbox',
    faltaCarpeta: 'Спершу виберіть папку.',
    confirmarVacio: 'Буде відкрито одноразову Windows без ваших папок.',
    confirmarCarpeta: (carpeta: string) =>
      `Буде відкрито одноразову Windows із папкою «${carpeta}» лише для читання.`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `Буде відкрито одноразову Windows із папкою «${carpeta}» З ПРАВОМ ЗАПИСУ: те, що ви запустите всередині, зможе її змінити.`,
  },
  chat: {
    irAlFinal: 'Перейти в кінець',
    irAlFinalNuevos: (n: number) => {
      const m10 = n % 10;
      const m100 = n % 100;
      const forma =
        m10 === 1 && m100 !== 11
          ? 'нове повідомлення'
          : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)
            ? 'нові повідомлення'
            : 'нових повідомлень';
      return `Перейти в кінець: ${n} ${forma}`;
    },
  },
};
