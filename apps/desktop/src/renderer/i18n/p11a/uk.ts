import type { TextosP11a } from './es';

/** P11a (uk). Misma forma que `es.ts`. */
export const p11aUk: TextosP11a = {
  buscar: {
    abrirUbicacion: 'Відкрити розташування',
    mas: 'Інші дії',
    copiarRuta: 'Копіювати шлях',
    rutaCopiada: 'Шлях скопійовано',
    abrirTerminal: 'Відкрити термінал тут',
    comprimir: 'Стиснути…',
    descomprimir: 'Розпакувати…',
    atajos:
      '↑ ↓ — переміщення; Enter відкриває файл у редакторі або показує папку у провіднику; Esc скасовує або повертає до тексту.',
    filtrosActivos:
      'Увімкнено фільтри (лише файли або пропускати також): можливо, вони відсіюють те, що ви шукаєте.',
    buscarSinFiltros: 'Шукати без фільтрів',
  },
  comprimir: {
    titulo: 'Стиснення файлів і папок',
    ayuda:
      'Архів завжди створюється як новий файл: наявний ніколи не перезаписується, за посиланнями перехід не виконується.',
    pasos: {
      origen: 'Що стиснути',
      opciones: 'Параметри',
      crear: 'Створити',
    },
    zona: 'Перетягніть сюди файли або папки',
    faltaOrigen: 'Додайте принаймні один файл або папку.',
    formato: 'Формат',
    noDisponible: 'недоступний на цьому комп’ютері',
    nivel: 'Ступінь стиснення',
    niveles: {
      sin: 'Без стиснення (лише пакування)',
      rapido: 'Швидко',
      normal: 'Звичайна',
      maximo: 'Максимальна (повільніше)',
    },
    contrasena: 'Пароль (необов’язково)',
    repetir: 'Повторіть пароль',
    noCoinciden: 'Паролі не збігаються.',
    contrasenaAyuda:
      'Шифрування AES-256. Пароль ніде не зберігається: якщо ви його забудете, вміст відновити неможливо. Імена файлів залишаються видимими.',
    contrasenaSoloZip: 'Пароль доступний лише для ZIP.',
    partes: 'Розділити на частини',
    sinDividir: 'Не розділяти',
    personalizado: 'Інший розмір…',
    tamParte: 'Розмір кожної частини (МБ)',
    partesAyuda:
      'Створюються файли .001, .002… Щоб відкрити їх, виберіть будь-який із них у «Розпакувати»: вони об’єднаються автоматично.',
    excluir: 'Виключити (необов’язково)',
    excluirAyuda: 'Імена або шаблони через кому. Приклад: node_modules, *.log',
    atras: 'Назад',
    siguiente: 'Далі',
    crear: 'Стиснути…',
    comprimiendo: 'Стиснення…',
    cancelar: 'Скасувати',
    resumenElementos: 'Елементи',
    resumenContrasena: 'Пароль',
    si: 'Так (AES-256)',
    no: 'Ні',
    progreso: 'Файли: {hechos} із {total} · {bytes} із {totalBytes}',
    dividiendo: 'Розділення на частини…',
    listo: 'Архів створено: {archivo}',
    listoPartes: 'Створено частин: {n}. Перша — {archivo}',
    excluidos: 'Виключено за шаблонами: {n}.',
    cancelado: 'Скасовано. Файл не створено.',
    abrirCarpeta: 'Відкрити папку',
    otro: 'Стиснути інше',
  },
  ayuda: {
    errorTitulo: 'Не вдалося виконати',
    pedir: 'Попросити допомоги в Zen-Pas',
    pregunta:
      'Під час роботи з «{herramienta}» у WolfCore Dev виникла помилка: «{error}». Що вона означає і як її виправити?',
  },
  descomprimir: {
    ayuda:
      'Виберіть архів або перетягніть його сюди. Перед розпакуванням можна переглянути вміст, позначити потрібне й перевірити, чи архів не пошкоджений. Поза папкою призначення нічого не записується.',
    formatos:
      'Відкриваються ZIP (також із паролем), 7z, RAR, tar, tar.gz, tar.bz2, tar.xz і tar.zst, а також багатотомні архіви (.001, .002…). Архіви 7z і RAR із паролем тут відкрити не можна.',
    pasos: {
      archivo: 'Архів',
      contenido: 'Вміст і параметри',
      extraer: 'Розпакувати',
    },
    cifradas: 'Деякі елементи захищено паролем: введіть його, щоб розпакувати або перевірити.',
    contrasena: 'Пароль',
    faltaContrasena: 'Введіть пароль архіву.',
    conCandado: 'з паролем',
    soloMarcado: 'Розпакувати лише позначене',
    marcados: 'Позначено: {n}',
    marcarTodo: 'Позначити все',
    desmarcarTodo: 'Зняти позначки',
    faltaSeleccion: 'Позначте принаймні один елемент.',
    colMarca: 'Розпакувати',
    probar: 'Перевірити',
    probando: 'Перевірка…',
    pruebaOk: 'Помилок немає: перевірено {archivos} ({bytes}).',
    pruebaMal: 'Архів пошкоджено. Елементів із помилками: {n}.',
    pruebaCancelada: 'Перевірку скасовано.',
    conflictos: 'Якщо файл уже існує',
    politica: {
      preguntar: 'Запитувати перед перезаписом',
      sobrescribir: 'Перезаписати',
      renombrar: 'Зберегти обидва (перейменувати новий)',
      omitir: 'Пропустити наявні',
    },
    renombrados: 'Перейменовано, щоб нічого не перезаписати: {n}.',
    saltados: 'Пропущено, бо вже існували: {n}.',
    abrirCarpeta: 'Відкрити папку',
    nombresTar:
      'У 7z, RAR і tar нелатинські літери можуть відображатися в цьому списку неправильно; після розпакування імена правильні.',
  },
  origen: {
    sinMarca:
      'Цей файл був позначений як завантажений з інтернету, але папка призначення не підтримує таку позначку (так буває на дисках FAT, exFAT і мережевих дисках): {n} файлів залишилися без неї, і Windows не попередить під час їх відкриття. Перевірте їх, перш ніж відкривати або запускати.',
  },
  errores: {
    'herramientas.descomprimir_contrasena': 'Неправильний пароль.',
    'herramientas.descomprimir_falta_contrasena':
      'Архів захищено паролем: введіть його, щоб продовжити.',
    'herramientas.descomprimir_partes': 'Бракує частини архіву: {nombre}.',
    'herramientas.descomprimir_seleccion': 'Нічого не позначено для розпакування.',
    'herramientas.comprimir_formato': 'Цей комп’ютер не може створювати архіви {formato}.',
    'herramientas.comprimir_sin_confirmar': 'Стиснення не підтверджено.',
    'herramientas.comprimir_invalido': 'Один із параметрів стиснення неприпустимий.',
    'herramientas.comprimir_contrasena_formato': 'Пароль підтримується лише для ZIP.',
    'herramientas.comprimir_partes':
      'Вийде більше ніж {maximo} частин: виберіть більший розмір частини.',
    'herramientas.comprimir_fallo': 'Не вдалося створити архів: {detalle}',
    'herramientas.comprimir_ocupado': 'Стиснення вже виконується.',
  },
};
