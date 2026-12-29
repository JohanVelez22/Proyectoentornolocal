/** Textos del repositorio y de GitHub (P5) en ruso; misma forma que es.ts. */
const plural = (n: number, uno: string, pocos: string, muchos: string): string => {
  const d = n % 10;
  const c = n % 100;
  const forma =
    d === 1 && c !== 11 ? uno : d >= 2 && d <= 4 && (c < 10 || c >= 20) ? pocos : muchos;
  return `${n} ${forma}`;
};

export const githubRu = {
  codigos: {
    'git.destino_invalido':
      'Удалённый репозиторий изменился после проверки: проверьте ещё раз, прежде чем получать изменения.',
    'git.sin_seguir_pisados':
      'Есть неотслеживаемые файлы, которые обновление перезапишет: переместите или удалите их, прежде чем получать изменения. Ничего не изменено.',
    'git.subir_fallo': 'Не удалось отправить: {detalle}',
    'agente.ruta': 'Недопустимый путь внутри проекта: {ruta}',
    'agente.secreto': '«{ruta}» хранит ключи: ИИ не читает и не меняет его.',
    'agente.grande': '«{ruta}» слишком большой, чтобы изменять его с ИИ.',
    'agente.binario': '«{ruta}» — не текст UTF-8, он остаётся как есть.',
    'agente.no_existe': '«{ruta}» не найден в проекте.',
    'agente.no_se_pudo_escribir':
      'Не удалось записать «{ruta}». Проверьте, не открыт ли он в другой программе и есть ли права.',
    'agente.sesion_no_existe': 'Этого разговора больше нет. Начните новый.',
    'agente.cambio_fuera':
      '«{ruta}» изменился в другом месте, ничего не перезаписано. Попросите правку ещё раз.',
    'agente.peticion_vacia': 'Напишите, что нужно изменить.',
    'agente.ocupado': 'В этом проекте уже идёт правка. Дождитесь конца или остановите её.',
    'agente.proyecto_grande':
      'Проект слишком большой для копирования. Используйте модель ИИ вместо подписки.',
    'agente.asistente_cuota':
      '{agente} сообщает, что лимит подписки исчерпан. Дождитесь обновления или выберите другого.',
    'agente.asistente_sesion':
      '{agente} требует входа. Откройте его один раз в ИИ › Агенты, войдите и вернитесь.',
    'agente.asistente_fallo':
      '{agente} не смог закончить. Проверьте, открывается ли он в ИИ › Агенты, и повторите.',
    'git.ruta_sin_cambios': 'В этом файле больше нет изменений: обновите список.',
    'git.deshacer_sin_confirmar': 'Подтвердите, прежде чем отменять изменения.',
    'git.deshacer_sin_commits':
      'Пока нет коммита, к которому можно вернуться: сначала сохраните коммит.',
    'git.deshacer_fallo': 'Не удалось отменить изменения: {detalle}',
    'git.nada_que_recuperar': 'Нечего возвращать: ничего не отменено.',
    'git.recuperar_fallo': 'Не удалось вернуть отменённое (копия сохранена): {detalle}',
    'github.repo_invalido':
      'Введите репозиторий в виде владелец/имя или вставьте его адрес на github.com.',
    'github.limite': 'GitHub просит немного подождать. Повторите попытку через несколько минут.',
    'github.repo_no_encontrado':
      'GitHub не находит этот репозиторий: проверьте имя и есть ли у вас к нему доступ.',
    'github.sin_permiso': 'GitHub не разрешает вашему аккаунту это действие в данном репозитории.',
    'github.sin_respuesta':
      'GitHub не ответил. Проверьте подключение к интернету и повторите попытку.',
    'github.demasiados_repos':
      'Вы уже следите за {maximo} репозиториями, это максимум: сначала уберите один.',
    'github.respuesta_invalida': 'Напишите ответ перед публикацией (до 20 000 символов).',
    'github.confirmar_respuesta': 'Подтвердите публикацию ответа на GitHub.',
    'github.gh_no_instalado': 'GitHub CLI (gh) не установлен: сначала установите его.',
    'github.sesion_en_curso': 'Вход в GitHub уже выполняется.',
    'github.sesion_fallo': 'Не удалось завершить вход в GitHub. Повторите попытку.',
    'github.sesion_caducada': 'Срок действия кода истёк до подтверждения. Запросите новый.',
    'github.sin_sesion': 'Сначала войдите в GitHub.',
    'github.cerrar_sesion_fallo': 'Не удалось выйти из GitHub.',
    'github.url_no_permitida': 'Открываются только адреса https://github.com.',
    'github.hilo_invalido': 'Уведомление GitHub недействительно.',
    'github.marcar_fallo': 'Не удалось отметить как прочитанное на GitHub.',
    'github.nombre_invalido':
      'Имя репозитория может содержать только буквы, цифры, «.», «-» и «_».',
    'github.ya_tiene_remoto': 'У проекта уже есть удалённый репозиторий: публиковать его не нужно.',
    'github.dentro_de_otro_repo':
      'Папка находится внутри другого репозитория git: опубликуйте его из главной папки.',
    'github.remoto_no_vacio':
      'Репозиторий {nombre} уже существует и не пуст: ничего не загружено. Выберите другое имя.',
    'github.publicar_bloqueado':
      'Найдено конфиденциальных файлов или данных: {cantidad}. Ничего не загружено.',
    'github.demasiados_archivos':
      'Файлов больше {maximo}: проверьте .gitignore (не пропущены ли node_modules или vendor?).',
    'github.sin_archivos': 'Выберите хотя бы один файл для загрузки.',
    'github.archivo_no_permitido':
      'Один из выбранных файлов больше нельзя загрузить: проверьте ещё раз.',
    'github.sin_identidad':
      'Git не знает, кто подписывает коммиты: укажите своё имя и адрес электронной почты в git (user.name и user.email).',
    'github.confirmar_publico':
      'Подтвердите, что любой сможет увидеть код, прежде чем публиковать его в открытом доступе.',
    'github.publicar_fallo':
      'Не удалось опубликовать на GitHub. Проверьте подключение и повторите попытку; ничего не было принудительно изменено.',
    'github.publicar_en_curso': 'Публикация уже выполняется.',
  },
  tipoAviso: 'Активность GitHub (PR, комментарии, issue и ревью)',
  ui: {
    conexion: {
      iniciarSesion: 'Войти в GitHub',
      cerrarSesion: 'Выйти',
      conectadoComo: (usuario: string) => `Вы вошли как @${usuario}`,
      preparando: 'Подготовка входа…',
      codigoTitulo: 'Введите этот код на GitHub',
      copiarYAbrir: 'Скопировать код и открыть GitHub',
      codigoCopiado: 'Код скопирован. Вставьте его на странице GitHub.',
      codigoAyuda:
        'Откроется github.com/login/device. Войдите любым удобным способом (пароль, Google, passkey или двухэтапная проверка) и вставьте код. Это окно обновится само.',
      vence: (hora: string) => `Код действителен до ${hora}.`,
      esperando: 'Ожидаем вашего подтверждения на GitHub…',
      permisos: (lista: string) =>
        `Разрешения, запрашиваемые GitHub CLI: ${lista}. Токен хранится в системном хранилище учётных данных; WolfCore Dev его никогда не видит.`,
      cancelado: 'Вход отменён.',
      conectado: (usuario: string) => `Готово: вы вошли как @${usuario}.`,
      cerrarTitulo: 'Выйти из GitHub?',
      cerrarTexto:
        'GitHub CLI забудет ваш сеанс на этом компьютере. Вы сможете войти снова в любой момент.',
      sesionCerrada: 'Сеанс GitHub завершён.',
      alternativaToken:
        'Если вы не хотите использовать GitHub CLI, можно сохранить токен (он хранится в зашифрованном виде).',
    },
    repositorio: {
      boton: 'Открыть репозиторий',
      titulo: (nombre: string) => `Репозиторий проекта ${nombre}`,
      pestanaGrafo: 'Ветки и история',
      pestanaCambios: 'Изменения',
      actualizar: 'Обновить',
      cargando: 'Чтение репозитория…',
      sinCommits: 'В этом репозитории пока нет коммитов.',
      truncado: (n: number) => `Показаны последние коммиты: ${n}.`,
      diagrama: 'Диаграмма веток',
      leyenda: {
        head: 'HEAD (где вы находитесь)',
        local: 'Локальная ветка',
        remota: 'Удалённая ветка',
        etiqueta: 'Тег',
        fusion: 'Слияние',
      },
      ramasTitulo: 'Локальные ветки',
      sigueA: (upstream: string) => `отслеживает ${upstream}`,
      sinUpstream: 'нет удалённой ветки',
      porSubir: (n: number) =>
        plural(n, 'коммит к отправке', 'коммита к отправке', 'коммитов к отправке'),
      porTraer: (n: number) =>
        plural(n, 'коммит к получению', 'коммита к получению', 'коммитов к получению'),
      desaparecida: 'удалённой ветки больше нет',
      actual: 'текущая',
      ramasRemotasTitulo: 'Ветки только в удалённом',
      soloRemota: 'только в удалённом',
      commitDe: (autor: string, fecha: string) => `${autor} · ${fecha}`,
      sinCambios: 'Изменений нет: всё сохранено.',
      zonas: {
        conflicto: 'В конфликте',
        preparado: 'Подготовлены к коммиту',
        sinPreparar: 'Не подготовлены',
        sinSeguir: 'Неотслеживаемые (новые)',
      },
      estados: {
        A: 'добавлен',
        M: 'изменён',
        D: 'удалён',
        R: 'переименован',
        C: 'скопирован',
        T: 'тип изменён',
        '?': 'новый',
        U: 'в конфликте',
      },
      cambiosTruncados: (n: number) => `Показаны первые файлы: ${n}.`,
      elegirArchivo: 'Выберите файл, чтобы увидеть его изменения.',
      binario: 'Двоичный файл: показать его нельзя.',
      sensible:
        'Файл с учётными данными: из соображений безопасности его содержимое не показывается.',
      diffTruncado: 'Изменение очень длинное: показано только начало.',
      renombradoDesde: (origen: string) => `раньше: ${origen}`,
    },
    actualizar: {
      titulo: 'Обновить из репозитория',
      comprobando: 'Проверка удалённого репозитория…',
      alDia: (upstream: string) => `Уже актуально: в ${upstream} нет новых изменений.`,
      avance: (n: number, upstream: string) =>
        `В ${upstream} есть ${plural(n, 'новый коммит', 'новых коммита', 'новых коммитов')}. Они будут получены перемоткой (fast-forward), не затрагивая ваши файлы.`,
      yMas: (n: number) => `и ещё ${n}`,
      divergida: (adelante: number, atras: number) =>
        `Ваша ветка и удалённая содержат разные коммиты (${adelante} ваших и ${atras} удалённых). Без слияния продвинуться нельзя: решите это средствами git. Ничего не изменено.`,
      cambiosLocales: (n: number) =>
        `У вас ${plural(n, 'файл', 'файла', 'файлов')} с несохранёнными изменениями. Сохраните их (коммит) или отмените, прежде чем получать изменения. Ничего не изменено.`,
      sinUpstream: 'Эта ветка не отслеживает ни одну удалённую ветку: получать изменения неоткуда.',
      sinRama: 'Репозиторий находится на отдельном коммите (без ветки): получать нечего.',
      traer: (n: number) => `Получить ${plural(n, 'коммит', 'коммита', 'коммитов')}`,
      nota: 'Ничего не делается принудительно: продвижение выполняется, только если нет конфликтов.',
    },
    publicar: {
      sugerencia: 'Этого проекта ещё нет на GitHub.',
      boton: 'Опубликовать на GitHub',
      titulo: 'Опубликовать на GitHub',
      intro:
        'Создайте репозиторий на GitHub из этого проекта. Перед загрузкой проверяется, нет ли паролей, ключей и других конфиденциальных данных.',
      conectarPrimero: 'Чтобы опубликовать, сначала подключите свою учётную запись GitHub.',
      nombre: 'Имя репозитория',
      nombreAyuda: 'Буквы, цифры, «.», «-» и «_».',
      visibilidad: 'Видимость',
      privado: 'Приватный (рекомендуется)',
      privadoAyuda: 'Его увидите только вы и приглашённые вами люди.',
      publico: 'Публичный',
      publicoAyuda: 'Любой пользователь интернета сможет увидеть код.',
      publicoTitulo: 'Опубликовать код в открытом доступе?',
      publicoTexto:
        'Любой пользователь интернета сможет увидеть, скачать и скопировать весь загруженный вами код. Убедитесь, что в нём нет личных данных. Вы уверены, что хотите сделать его публичным?',
      publicoSi: 'Да, сделать публичным',
      publicoNo: 'Оставить приватным',
      revisando: 'Проверка проекта…',
      revisar: 'Проверить ещё раз',
      archivosTitulo: 'Файлы, которые будут загружены',
      elegidos: (n: number, total: number) => `Выбрано ${n} из ${total}`,
      elegirTodo: 'Выбрать все',
      quitarTodo: 'Снять выбор',
      conHistorial:
        'У проекта уже есть история: его коммиты будут загружены как есть. Чтобы убрать файл из истории, сделайте это средствами git до публикации.',
      hallazgosTitulo: 'Найдены конфиденциальные данные: публикация невозможна',
      hallazgosTexto:
        'Снимите отметку с этих файлов (или удалите их из проекта) и проверьте ещё раз:',
      hallazgosHistorial:
        'Эти файлы были в истории git: даже если их уже нет, они будут загружены. Очистите историю перед публикацией.',
      omitidosTitulo: 'Не отмечены из соображений безопасности',
      omitidosTexto:
        'Похоже, эти файлы содержат конфиденциальные данные, и они не будут загружены. Проверьте их содержимое, прежде чем отмечать.',
      motivos: {
        archivo_sensible: 'файл с учётными данными или ключами',
        clave_privada: 'закрытый ключ',
        token: 'возможный токен или ключ',
        volcado_sql: 'дамп базы данных',
        respaldo: 'резервная копия',
        historial: 'был в истории git',
      },
      detectores: {
        privada: 'закрытый ключ',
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
        asignacion: 'секретное значение',
        url: 'имя пользователя и пароль в адресе',
      } as Record<string, string>,
      linea: (n: number) => `строка ${n}`,
      gitignoreTitulo: 'Предлагаемый .gitignore',
      gitignoreAyuda:
        'В проекте нет .gitignore. Это предлагаемый файл, его можно изменить. Секреты, ключи, зависимости (node_modules, vendor) и резервные копии всегда исключаются.',
      bloqueos: {
        tiene_remoto: 'У этого проекта уже есть удалённый репозиторий.',
        dentro_de_otro_repo:
          'Папка находится внутри другого репозитория git: опубликуйте его из главной папки.',
        cambios_locales: 'Есть несохранённые изменения: сделайте коммит перед публикацией.',
        demasiados: (maximo: number) =>
          `Файлов больше ${maximo}: проверьте .gitignore (не пропущены ли node_modules или vendor?).`,
      },
      siguiente: 'Далее',
      volver: 'Назад',
      confirmarTitulo: 'Подтвердите публикацию',
      resumenRepo: (nombre: string, visibilidad: string) =>
        `Репозиторий: ${nombre} (${visibilidad})`,
      resumenArchivos: (n: number) => `Будут загружены файлы (${n}):`,
      resumenPush: (rama: string) =>
        `Будет выполнен обычный push ветки ${rama}. Ничего не делается принудительно.`,
      visibilidades: { privado: 'приватный', publico: 'публичный' },
      publicarAhora: 'Опубликовать сейчас',
      pasos: {
        revisar: 'Проверка файлов…',
        preparar: 'Подготовка первого коммита…',
        crear: 'Создание репозитория на GitHub…',
        subir: 'Загрузка файлов…',
      },
      hecho: 'Опубликовано на GitHub',
      hechoTexto: (url: string) => `Проект теперь доступен по адресу ${url}.`,
      abrir: 'Открыть на GitHub',
    },
    avisos: {
      titulo: 'Уведомления GitHub',
      texto:
        'Показывает в Центре уведомлений новости по вашим pull request, комментариям, issue и ревью. Только чтение: раз в несколько минут запрашивает GitHub через ваш сеанс GitHub CLI. По умолчанию выключено.',
      activar: 'Получать уведомления GitHub',
      ultima: (hora: string) => `Последняя проверка: ${hora}.`,
      cada: (n: number) => `Проверка выполняется раз в ${plural(n, 'минуту', 'минуты', 'минут')}.`,
      sinSesion:
        'Войдите в GitHub (Проекты › Добавить проект › GitHub), чтобы получать уведомления.',
      fallo: 'Не удалось запросить GitHub; попытка будет повторена позже.',
      abrir: 'Открыть на GitHub',
      marcarLeido: 'Отметить как прочитанное на GitHub',
      marcado: 'Отмечено как прочитанное на GitHub.',
    },
  },
};
