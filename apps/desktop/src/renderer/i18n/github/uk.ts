/** Textos del repositorio y de GitHub (P5) en ucraniano; misma forma que es.ts. */
const plural = (n: number, uno: string, pocos: string, muchos: string): string => {
  const d = n % 10;
  const c = n % 100;
  const forma =
    d === 1 && c !== 11 ? uno : d >= 2 && d <= 4 && (c < 10 || c >= 20) ? pocos : muchos;
  return `${n} ${forma}`;
};

export const githubUk = {
  codigos: {
    'git.destino_invalido':
      'Віддалений репозиторій змінився після перевірки: перевірте ще раз, перш ніж отримувати зміни.',
    'git.sin_seguir_pisados':
      'Є невідстежувані файли, які оновлення перезапише: перемістіть або видаліть їх, перш ніж отримувати зміни. Нічого не змінено.',
    'git.subir_fallo': 'Не вдалося надіслати: {detalle}',
    'agente.ruta': 'Неприпустимий шлях у проєкті: {ruta}',
    'agente.secreto': '«{ruta}» зберігає ключі: ШІ не читає й не змінює його.',
    'agente.grande': '«{ruta}» завеликий, щоб змінювати його з ШІ.',
    'agente.binario': '«{ruta}» — не текст UTF-8, він лишається як є.',
    'agente.no_existe': '«{ruta}» не знайдено в проєкті.',
    'agente.no_se_pudo_escribir':
      'Не вдалося записати «{ruta}». Перевірте, чи не відкритий він в іншій програмі та чи є права.',
    'agente.sesion_no_existe': 'Цієї розмови більше немає. Почніть нову.',
    'agente.cambio_fuera':
      '«{ruta}» змінився деінде, нічого не перезаписано. Попросіть правку ще раз.',
    'agente.peticion_vacia': 'Напишіть, що потрібно змінити.',
    'agente.ocupado': 'У цьому проєкті вже триває правка. Дочекайтеся завершення або зупиніть її.',
    'agente.proyecto_grande':
      'Проєкт завеликий для копіювання. Використайте модель ШІ замість підписки.',
    'agente.asistente_cuota':
      '{agente} повідомляє, що ліміт підписки вичерпано. Дочекайтеся оновлення або виберіть іншого.',
    'agente.asistente_sesion':
      '{agente} потребує входу. Відкрийте його раз у ШІ › Агенти, увійдіть і поверніться.',
    'agente.asistente_fallo':
      '{agente} не зміг завершити. Перевірте, чи відкривається він у ШІ › Агенти, і повторіть.',
    'git.ruta_sin_cambios': 'У цьому файлі більше немає змін: оновіть список.',
    'git.deshacer_sin_confirmar': 'Підтвердьте, перш ніж скасовувати зміни.',
    'git.deshacer_sin_commits':
      'Ще немає коміту, до якого можна повернутися: спершу збережіть коміт.',
    'git.deshacer_fallo': 'Не вдалося скасувати зміни: {detalle}',
    'git.nada_que_recuperar': 'Немає скасованого, яке можна повернути.',
    'git.recuperar_fallo': 'Не вдалося повернути скасоване (копію збережено): {detalle}',
    'github.repo_invalido':
      'Введіть репозиторій у вигляді власник/назва або вставте його адресу на github.com.',
    'github.limite': 'GitHub просить трохи зачекати. Спробуйте ще раз за кілька хвилин.',
    'github.repo_no_encontrado':
      'GitHub не знаходить цей репозиторій: перевірте назву та чи маєте ви до нього доступ.',
    'github.sin_permiso': 'GitHub не дозволяє вашому обліковому запису цю дію в цьому репозиторії.',
    'github.sin_respuesta':
      'GitHub не відповів. Перевірте підключення до інтернету та спробуйте ще раз.',
    'github.demasiados_repos':
      'Ви вже стежите за {maximo} репозиторіями, це максимум: спершу приберіть один.',
    'github.respuesta_invalida': 'Напишіть відповідь перед публікацією (до 20 000 символів).',
    'github.confirmar_respuesta': 'Підтвердьте публікацію відповіді на GitHub.',
    'github.gh_no_instalado': 'GitHub CLI (gh) не встановлено: спершу встановіть його.',
    'github.sesion_en_curso': 'Вхід у GitHub уже виконується.',
    'github.sesion_fallo': 'Не вдалося завершити вхід у GitHub. Спробуйте ще раз.',
    'github.sesion_caducada': 'Термін дії коду минув до підтвердження. Запросіть новий.',
    'github.sin_sesion': 'Спершу увійдіть у GitHub.',
    'github.cerrar_sesion_fallo': 'Не вдалося вийти з GitHub.',
    'github.url_no_permitida': 'Відкриваються лише адреси https://github.com.',
    'github.hilo_invalido': 'Сповіщення GitHub недійсне.',
    'github.marcar_fallo': 'Не вдалося позначити як прочитане на GitHub.',
    'github.nombre_invalido': 'Назва репозиторію може містити лише літери, цифри, «.», «-» і «_».',
    'github.ya_tiene_remoto':
      'У проєкту вже є віддалений репозиторій: публікувати його не потрібно.',
    'github.dentro_de_otro_repo':
      'Тека міститься всередині іншого репозиторію git: опублікуйте його з головної теки.',
    'github.remoto_no_vacio':
      'Репозиторій {nombre} уже існує й не порожній: нічого не завантажено. Виберіть іншу назву.',
    'github.publicar_bloqueado':
      'Знайдено конфіденційних файлів або даних: {cantidad}. Нічого не завантажено.',
    'github.demasiados_archivos':
      'Файлів більше ніж {maximo}: перевірте .gitignore (чи не бракує node_modules або vendor?).',
    'github.sin_archivos': 'Виберіть принаймні один файл для завантаження.',
    'github.archivo_no_permitido':
      'Один із вибраних файлів більше не можна завантажити: перевірте ще раз.',
    'github.sin_identidad':
      'Git не знає, хто підписує коміти: вкажіть своє ім’я та електронну адресу в git (user.name і user.email).',
    'github.confirmar_publico':
      'Підтвердьте, що будь-хто зможе побачити код, перш ніж публікувати його у відкритому доступі.',
    'github.publicar_fallo':
      'Не вдалося опублікувати на GitHub. Перевірте з’єднання та спробуйте ще раз; нічого не було змінено примусово.',
    'github.publicar_en_curso': 'Публікація вже виконується.',
  },
  tipoAviso: 'Активність GitHub (PR, коментарі, issue та рецензії)',
  ui: {
    conexion: {
      iniciarSesion: 'Увійти в GitHub',
      cerrarSesion: 'Вийти',
      conectadoComo: (usuario: string) => `Ви увійшли як @${usuario}`,
      preparando: 'Підготовка входу…',
      codigoTitulo: 'Введіть цей код на GitHub',
      copiarYAbrir: 'Скопіювати код і відкрити GitHub',
      codigoCopiado: 'Код скопійовано. Вставте його на сторінці GitHub.',
      codigoAyuda:
        'Відкриється github.com/login/device. Увійдіть будь-яким зручним способом (пароль, Google, passkey або двоетапна перевірка) і вставте код. Це вікно оновиться саме.',
      vence: (hora: string) => `Код дійсний до ${hora}.`,
      esperando: 'Очікуємо вашого підтвердження на GitHub…',
      permisos: (lista: string) =>
        `Дозволи, яких запитує GitHub CLI: ${lista}. Токен зберігається в системному сховищі облікових даних; WolfCore Dev його ніколи не бачить.`,
      cancelado: 'Вхід скасовано.',
      conectado: (usuario: string) => `Готово: ви увійшли як @${usuario}.`,
      cerrarTitulo: 'Вийти з GitHub?',
      cerrarTexto:
        'GitHub CLI забуде ваш сеанс на цьому комп’ютері. Ви зможете увійти знову будь-коли.',
      sesionCerrada: 'Сеанс GitHub завершено.',
      alternativaToken:
        'Якщо ви не хочете використовувати GitHub CLI, можна зберегти токен (він зберігається в зашифрованому вигляді).',
    },
    repositorio: {
      boton: 'Відкрити репозиторій',
      titulo: (nombre: string) => `Репозиторій проєкту ${nombre}`,
      pestanaGrafo: 'Гілки та історія',
      pestanaCambios: 'Зміни',
      actualizar: 'Оновити',
      cargando: 'Читання репозиторію…',
      sinCommits: 'У цьому репозиторії ще немає комітів.',
      truncado: (n: number) => `Показано останні коміти: ${n}.`,
      diagrama: 'Діаграма гілок',
      leyenda: {
        head: 'HEAD (де ви перебуваєте)',
        local: 'Локальна гілка',
        remota: 'Віддалена гілка',
        etiqueta: 'Тег',
        fusion: 'Злиття',
      },
      ramasTitulo: 'Локальні гілки',
      sigueA: (upstream: string) => `відстежує ${upstream}`,
      sinUpstream: 'немає віддаленої гілки',
      porSubir: (n: number) =>
        plural(n, 'коміт до надсилання', 'коміти до надсилання', 'комітів до надсилання'),
      porTraer: (n: number) =>
        plural(n, 'коміт до отримання', 'коміти до отримання', 'комітів до отримання'),
      desaparecida: 'віддаленої гілки більше немає',
      actual: 'поточна',
      ramasRemotasTitulo: 'Гілки лише у віддаленому',
      soloRemota: 'лише у віддаленому',
      commitDe: (autor: string, fecha: string) => `${autor} · ${fecha}`,
      sinCambios: 'Змін немає: усе збережено.',
      zonas: {
        conflicto: 'У конфлікті',
        preparado: 'Підготовлені до коміту',
        sinPreparar: 'Не підготовлені',
        sinSeguir: 'Невідстежувані (нові)',
      },
      estados: {
        A: 'додано',
        M: 'змінено',
        D: 'видалено',
        R: 'перейменовано',
        C: 'скопійовано',
        T: 'тип змінено',
        '?': 'новий',
        U: 'у конфлікті',
      },
      cambiosTruncados: (n: number) => `Показано перші файли: ${n}.`,
      elegirArchivo: 'Виберіть файл, щоб побачити його зміни.',
      binario: 'Двійковий файл: його не можна показати.',
      sensible: 'Файл з обліковими даними: з міркувань безпеки його вміст не показується.',
      diffTruncado: 'Зміна дуже довга: показано лише початок.',
      renombradoDesde: (origen: string) => `раніше: ${origen}`,
    },
    actualizar: {
      titulo: 'Оновити з репозиторію',
      comprobando: 'Перевірка віддаленого репозиторію…',
      alDia: (upstream: string) => `Уже актуально: у ${upstream} немає нових змін.`,
      avance: (n: number, upstream: string) =>
        `У ${upstream} є ${plural(n, 'новий коміт', 'нові коміти', 'нових комітів')}. Їх буде отримано перемотуванням (fast-forward), не торкаючись ваших файлів.`,
      yMas: (n: number) => `і ще ${n}`,
      divergida: (adelante: number, atras: number) =>
        `Ваша гілка та віддалена мають різні коміти (${adelante} ваших і ${atras} віддалених). Без злиття просунутися неможливо: розв’яжіть це засобами git. Нічого не змінено.`,
      cambiosLocales: (n: number) =>
        `У вас є ${plural(n, 'файл', 'файли', 'файлів')} із незбереженими змінами. Збережіть їх (коміт) або скасуйте, перш ніж отримувати зміни. Нічого не змінено.`,
      sinUpstream: 'Ця гілка не відстежує жодної віддаленої гілки: отримувати зміни нізвідки.',
      sinRama: 'Репозиторій перебуває на окремому коміті (без гілки): отримувати нічого.',
      traer: (n: number) => `Отримати ${plural(n, 'коміт', 'коміти', 'комітів')}`,
      nota: 'Нічого не робиться примусово: просування виконується, лише якщо немає конфліктів.',
    },
    publicar: {
      sugerencia: 'Цього проєкту ще немає на GitHub.',
      boton: 'Опублікувати на GitHub',
      titulo: 'Опублікувати на GitHub',
      intro:
        'Створіть репозиторій на GitHub із цього проєкту. Перед завантаженням перевіряється, чи немає паролів, ключів та інших конфіденційних даних.',
      conectarPrimero: 'Щоб опублікувати, спершу підключіть свій обліковий запис GitHub.',
      nombre: 'Назва репозиторію',
      nombreAyuda: 'Літери, цифри, «.», «-» і «_».',
      visibilidad: 'Видимість',
      privado: 'Приватний (рекомендовано)',
      privadoAyuda: 'Його побачите лише ви та люди, яких ви запросите.',
      publico: 'Публічний',
      publicoAyuda: 'Будь-хто в інтернеті зможе побачити код.',
      publicoTitulo: 'Опублікувати код у відкритому доступі?',
      publicoTexto:
        'Будь-хто в інтернеті зможе побачити, завантажити й скопіювати весь код, який ви завантажите. Переконайтеся, що в ньому немає приватних даних. Ви впевнені, що хочете зробити його публічним?',
      publicoSi: 'Так, зробити публічним',
      publicoNo: 'Залишити приватним',
      revisando: 'Перевірка проєкту…',
      revisar: 'Перевірити ще раз',
      archivosTitulo: 'Файли, які буде завантажено',
      elegidos: (n: number, total: number) => `Вибрано ${n} із ${total}`,
      elegirTodo: 'Вибрати все',
      quitarTodo: 'Зняти вибір',
      conHistorial:
        'У проєкту вже є історія: його коміти буде завантажено як є. Щоб прибрати файл з історії, зробіть це засобами git до публікації.',
      hallazgosTitulo: 'Знайдено конфіденційні дані: публікація неможлива',
      hallazgosTexto:
        'Зніміть позначку з цих файлів (або видаліть їх із проєкту) і перевірте ще раз:',
      hallazgosHistorial:
        'Ці файли були в історії git: навіть якщо їх уже немає, вони будуть завантажені. Очистьте історію перед публікацією.',
      omitidosTitulo: 'Залишено невідміченими з міркувань безпеки',
      omitidosTexto:
        'Схоже, ці файли містять конфіденційні дані, тож їх не буде завантажено. Перевірте їхній вміст, перш ніж відмічати.',
      motivos: {
        archivo_sensible: 'файл з обліковими даними або ключами',
        clave_privada: 'закритий ключ',
        token: 'можливий токен або ключ',
        volcado_sql: 'дамп бази даних',
        respaldo: 'резервна копія',
        historial: 'був в історії git',
      },
      detectores: {
        privada: 'закритий ключ',
        github: 'токен GitHub',
        aws: 'ключ AWS',
        slack: 'токен Slack',
        stripe: 'ключ Stripe',
        anthropic: 'ключ Anthropic',
        openai: 'ключ OpenAI',
        google: 'ключ Google',
        gitlab: 'токен GitLab',
        npm: 'токен npm',
        huggingface: 'токен Hugging Face',
        telegram: 'токен Telegram',
        asignacion: 'секретне значення',
        url: 'ім’я користувача та пароль в адресі',
      } as Record<string, string>,
      linea: (n: number) => `рядок ${n}`,
      gitignoreTitulo: 'Запропонований .gitignore',
      gitignoreAyuda:
        'У проєкті немає .gitignore. Це запропонований файл, його можна змінити. Секрети, ключі, залежності (node_modules, vendor) і резервні копії завжди виключаються.',
      bloqueos: {
        tiene_remoto: 'У цього проєкту вже є віддалений репозиторій.',
        dentro_de_otro_repo:
          'Тека міститься всередині іншого репозиторію git: опублікуйте його з головної теки.',
        cambios_locales: 'Є незбережені зміни: зробіть коміт перед публікацією.',
        demasiados: (maximo: number) =>
          `Файлів більше ніж ${maximo}: перевірте .gitignore (чи не бракує node_modules або vendor?).`,
      },
      siguiente: 'Далі',
      volver: 'Назад',
      confirmarTitulo: 'Підтвердьте публікацію',
      resumenRepo: (nombre: string, visibilidad: string) =>
        `Репозиторій: ${nombre} (${visibilidad})`,
      resumenArchivos: (n: number) => `Буде завантажено файли (${n}):`,
      resumenPush: (rama: string) =>
        `Буде виконано звичайний push гілки ${rama}. Нічого не робиться примусово.`,
      visibilidades: { privado: 'приватний', publico: 'публічний' },
      publicarAhora: 'Опублікувати зараз',
      pasos: {
        revisar: 'Перевірка файлів…',
        preparar: 'Підготовка першого коміту…',
        crear: 'Створення репозиторію на GitHub…',
        subir: 'Завантаження файлів…',
      },
      hecho: 'Опубліковано на GitHub',
      hechoTexto: (url: string) => `Проєкт тепер доступний за адресою ${url}.`,
      abrir: 'Відкрити на GitHub',
    },
    avisos: {
      titulo: 'Сповіщення GitHub',
      texto:
        'Показує в Центрі сповіщень новини щодо ваших pull request, коментарів, issue та рецензій. Лише читання: раз на кілька хвилин запитує GitHub через ваш сеанс GitHub CLI. За замовчуванням вимкнено.',
      activar: 'Отримувати сповіщення GitHub',
      ultima: (hora: string) => `Остання перевірка: ${hora}.`,
      cada: (n: number) =>
        `Перевірка виконується раз на ${plural(n, 'хвилину', 'хвилини', 'хвилин')}.`,
      sinSesion: 'Увійдіть у GitHub (Проєкти › Додати проєкт › GitHub), щоб отримувати сповіщення.',
      fallo: 'Не вдалося запитати GitHub; спробу буде повторено пізніше.',
      abrir: 'Відкрити на GitHub',
      marcarLeido: 'Позначити як прочитане на GitHub',
      marcado: 'Позначено як прочитане на GitHub.',
    },
  },
};
