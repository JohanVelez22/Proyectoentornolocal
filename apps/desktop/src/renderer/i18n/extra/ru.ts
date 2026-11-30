import type { TextosParciales } from '../es';

const pr = new Intl.PluralRules('ru');
/** Plural con el número delante, según la regla del idioma (uno / pocos / muchos). */
const plural = (n: number, one: string, few: string, many: string): string => {
  const cat = pr.select(n);
  return `${n} ${cat === 'one' ? one : cat === 'few' ? few : many}`;
};

/**
 * Claves añadidas después de la traducción inicial (D47 en adelante), en este idioma. Se fusionan
 * sobre el diccionario principal al cargar (ver `i18n/index.ts`); lo que falte sale en inglés.
 * Las claves pendientes las lista `node scripts/i18n-faltantes.mjs`.
 */
export const ruExtra: TextosParciales = {
  clienteHttpUi: {
    regionIdioma: 'Язык по стране (Accept-Language)',
    regionPlaceholder: 'Выберите страну…',
    respuesta: 'Ответ',
  },
  tarjetaProyecto: {
    detalles: 'Подробности',
    compartir: 'Поделиться',
  },
  guiaVideo: {
    noDisponible: 'Это видео недоступно в этой версии.',
  },
  tareas: {
    repoEjecutaResumen: 'Всё, что есть в репозитории, запускается как есть',
  },
  app: {
    lema: 'Ваше локальное окружение, готовое к работе',
  },
  resumenGlobal: {
    cortoApagado: 'Всё выключено',
    cortoEncendidos: (n: number) => `${n} запущено`,
    cortoErrores: (n: number) => plural(n, 'с ошибкой', 'с ошибками', 'с ошибками'),
    cortoCargando: 'Подключение…',
    cortoSinConexion: 'Нет связи',
    irAServicios: 'Открыть «Службы»',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre}: ошибка`,
    variosErrores: (n: number) => `${n} служб с ошибками`,
    irAlServicio: 'Перейти к службе',
    problemasInicio: (n: number) =>
      plural(n, 'проблема на «Главной»', 'проблемы на «Главной»', 'проблем на «Главной»'),
  },
  acciones: {
    irA: (destino: string) => `Перейти: ${destino}`,
    elegirOpcion: 'Выберите вариант',
    ejemploPrefijo: 'Напр.:',
    copiarCompleto: 'Копировать весь текст',
  },
  errores: {
    uacHuerfano:
      'Если появится окно разрешения Windows, вы можете его отменить: оно больше ничего не делает.',
    codigos: {
      'doctor.puerto_mismo':
        '{servicio} уже запущен вне WolfCore Dev ({programa}). Вы можете использовать его как есть или закрыть, чтобы им управлял WolfCore Dev.',
      'respaldo_nube.carpeta_invalida':
        'Эту папку использовать нельзя: выберите существующую обычную папку (не ссылку, не корень диска и не папку данных WolfCore Dev).',
      'respaldo_nube.no_escribe':
        'Не удалось записать в выбранную папку. Убедитесь, что она существует и что у вас есть права на запись.',
      'respaldo_nube.verificacion':
        'Копия не прошла проверку, поэтому не была сохранена. Ни одна из прежних копий не удалена.',
      'respaldo_nube.archivo_invalido': 'Этот файл не является резервной копией WolfCore Dev.',
      'region.pais_invalido': 'Выберите страну из списка.',
      'region.navegador_no_disponible': 'Этот браузер не установлен на этом компьютере.',
      'region.url_invalida': 'Введите адрес http или https без имени пользователя и пароля.',
      'region.limite': 'Уже открыто сеансов: {max}. Сначала закройте один из них.',
      'region.no_abrio':
        'Не удалось открыть браузер с имитацией региона. Ничего не изменено, временный профиль удалён.',
      'region.respuesta_excesiva': 'Браузер вернул слишком большой ответ, и сеанс был закрыт.',
      'region.sesion_inexistente': 'Этого сеанса больше нет.',
      'wsl.no_disponible': 'WSL недоступна на этом компьютере.',
      'wsl.distro_invalida': 'Этот дистрибутив не существует или его нельзя открыть.',
      'herramientas.ohmyposh_no_instalado': 'Oh My Posh не установлен: сначала установите его.',
      'herramientas.ohmyposh_alterado':
        'Программа Oh My Posh изменилась после установки, поэтому ваш профиль не записывается. Установите её заново.',
      'herramientas.mejora_sin_gpu':
        'Не найден GPU, совместимый с Vulkan: используется классический метод, это не ИИ.',
      'herramientas.redimension_medida': 'Указанный размер для изменения масштаба недопустим.',
      'herramientas.redimension_salida':
        'Результат ({ancho}×{alto} px) превысил бы безопасный предел ({maximo}).',
      'herramientas.svg_invalido': 'В SVG есть элементы, которые нельзя сохранить.',
      'herramientas.mejora_entrada_grande':
        'Изображение ({ancho}×{alto} px) слишком велико для улучшения с таким коэффициентом: результат превысил бы {maximo}.',
      'herramientas.mejora_no_instalada':
        'Программа улучшения изображений с помощью ИИ не установлена.',
      'herramientas.mejora_fallo': 'Программа улучшения не смогла обработать изображение.',
      'herramientas.mejora_plazo': 'Улучшение заняло более {segundos} с и было отменено.',
      'herramientas.mejora_cancelada': 'Улучшение отменено.',
      'herramientas.mejora_ocupada': 'Улучшение уже выполняется: дождитесь его завершения.',
      'bd.diagrama_invalido': 'Не удалось сохранить диаграмму: её содержимое недопустимо.',
      'ia.combo_cambio':
        'Файл .env изменился после предпросмотра: просмотрите его ещё раз перед применением комбо.',
      'ia.combo_quita_clave':
        'Блок ИИ в .env содержит сохранённый ключ: применение комбо его удалит. Подтвердите отдельно, что хотите его удалить.',
      'ia.reglas_sin_confirmar': 'Подтвердите, что хотите записать правила в файл проекта.',
      'ia.reglas_cambio':
        'Файл изменился после предпросмотра: просмотрите его ещё раз перед записью.',
      'ia.reglas_marcas_rotas':
        'Метки WolfCore Dev в файле неполные или повторяются: исправьте их вручную; ничего не изменено.',
      'ia.reglas_demasiado_grande': 'Файл слишком большой (более 1 МиБ): он не был изменён.',
      'ia.combo_invalido':
        'Комбо недействительно: проверьте название, провайдера, модель, агента и резервные.',
      'ia.combo_no_existe': 'Комбо больше не существует.',
      'lobo.pregunta_invalida': 'Введите вопрос длиной не более 800 символов.',
      'lobo.datos_sensibles': 'Вопрос похож на содержащий ключ или секрет: ничего не отправлено.',
      'lobo.nube_sin_confirmar':
        'Чтобы использовать облачного провайдера, сначала примите предупреждение: ваш вопрос покидает этот компьютер.',
      'lobo.sin_modelo_local':
        'Локальная модель Ollama недоступна: запустите Ollama и установите модель либо выберите облачного провайдера.',
      'lobo.sin_respuesta': 'Ассистент не вернул ответ. Повторите попытку.',
      'lobo.demasiadas':
        'У Lobo уже есть вопросы в обработке: дождитесь их завершения или отмените их.',
      'lobo.argumento_invalido': 'Недопустимое значение ({campo}).',
      'ia.combo_sin_confirmar': 'Подтвердите, что хотите применить комбо к файлу .env проекта.',
      'ia.combo_datos_sensibles':
        'Похоже, текст содержит ключ или секрет: провайдеру ничего не отправлено.',
      'actualizador.sin_clave': 'Обновления отключены: в этой версии не настроен ключ публикации.',
      'actualizador.firma_invalida':
        'Не удалось проверить подпись новой версии (её нет, она не совпадает или сделана другим ключом): ничего не загружено и не установлено.',
      'actualizador.url_no_permitida':
        'Новая версия указывает на загрузку вне GitHub: она отклонена, ничего не установлено.',
      'doctor.copia_aislada_antigua':
        'Есть изолированная копия данных WolfCore Dev (с того раза, когда программа работала внутри пакета MSIX): это не настоящая папка, в ней могут быть старые данные. Проверьте её и при ненадобности удалите вручную.',
      'asistentes.cli_inactiva':
        'Чтобы подключить {asistente}, нужна команда wolf: добавьте её в PATH в настройках и повторите попытку.',
      'cli.mcp_apagado':
        'MCP-сервер WolfCore Dev выключен. Включите его в разделе «Настройки › MCP-сервер» и повторите попытку.',
      'actualizador.sin_actualizacion':
        'Для этого действия нет готового обновления. Проверьте наличие обновлений ещё раз.',
      'actualizador.version_invalida': 'Указанная версия недопустима.',
      'actualizador.integridad':
        'Загрузка не совпадает с опубликованной контрольной суммой (sha512): она отклонена, ничего не установлено.',
      'actualizador.sin_red':
        'Не удалось подключиться к GitHub, чтобы найти или скачать обновление. Проверьте подключение.',
      'actualizador.respaldo':
        'Не удалось создать резервную копию перед обновлением, поэтому ничего не установлено. Освободите место и повторите попытку.',
      'actualizador.fallo': 'Не удалось завершить обновление. Повторите попытку позже.',
      'doctor.entorno_virtualizado':
        'WolfCore Dev запущен внутри изолированной копии (пакет MSIX), например из терминала другого приложения: его данные сохраняются в изолированной копии, а не в настоящей папке. Закройте приложение и откройте его из меню «Пуск».',
      'php.parche_rama_en_cambio':
        'PHP {rama} сейчас переключается на другую версию. Дождитесь завершения и повторите попытку.',
      'php.parche_procesos_ilegibles':
        'Не удалось проверить, работают ли процессы PHP; ничего не изменено.',
      'php.parche_espacio_ilegible':
        'Не удалось проверить свободное место на диске; обновление не подготовлено.',
      'php.parche_destino_invalido': 'Папка обновления PHP недопустима; ничего не установлено.',
      'php.parche_sin_novedad': 'PHP {rama} уже имеет последнее доступное исправление.',
      'php.parche_no_arranca':
        'Новое исправление PHP {rama} не запускается с вашим php.ini; оно отброшено, всё осталось как прежде.',
      'php.parche_sin_espacio':
        'Недостаточно свободного места для подготовки обновления PHP: нужно ≈{necesarios} МБ, осталось {libres} МБ.',
      'php.parche_sin_confirmar': 'Смена PHP не подтверждена; ничего не изменено.',
      'php.parche_no_preparado':
        'Для PHP {rama} ещё нет подготовленного исправления. Сначала подготовьте его.',
      'php.parche_sin_anterior':
        'Для PHP {rama} нет сохранённой предыдущей версии, к которой можно вернуться.',
      'php.parche_en_uso':
        'Всё ещё работают процессы PHP {rama} (например, из проекта). Закройте их и повторите попытку; ничего не изменено.',
      'php.parche_revertido':
        'Не удалось завершить смену PHP {rama}; всё отменено, предыдущая версия продолжает работать.',
      'php.parche_no_revertido':
        'Смену PHP {rama} не удалось ни завершить, ни полностью отменить. Проверьте «Службы» и журналы PHP.',
      'bd.vector_sin_bases': 'Выберите хотя бы одну базу.',
      'bd.vector_demasiadas': 'Слишком много баз в одной операции.',
      'bd.vector_ocupado': 'Уже выполняется другая операция pgvector. Дождитесь её завершения.',
      'bd.vector_confirmacion': 'Подтвердите операцию, чтобы продолжить.',
      'bd.vector_no_instalado':
        'pgvector не установлен: воспользуйтесь пунктом «Установить pgvector» в разделе «Базы данных».',
      'asistentes.no_existe': 'Этот ассистент не поддерживается.',
      'asistentes.no_instalado': '{asistente} не установлен.',
      'asistentes.no_compatible': '{asistente} пока нельзя подключить.',
      'asistentes.enlace_rechazado':
        '{archivo} — это ссылка (символическая или точка соединения): файл не изменён.',
      'asistentes.vista_desfasada':
        'Файл изменился после предпросмотра. Пожалуйста, проверьте предпросмотр заново.',
      'asistentes.sin_carpeta': 'Папка настроек {asistente} не существует.',
      'asistentes.entrada_no_editable':
        'Запись wolfcore в {archivo} имеет формат, который нельзя безопасно изменить; отредактируйте её вручную.',
      'discos.sin_lectura': 'Не удалось прочитать состояние дисков. Повторите попытку.',
      'discos.sin_eventos': 'Не удалось прочитать события диска.',
      'discos.admin_cancelado': 'Разрешение администратора отменено: ничего не прочитано.',
      'discos.admin_tiempo':
        'Запрос разрешения администратора не был подтверждён вовремя: ничего не прочитано.',
      'discos.admin_fallo': 'Не удалось прочитать состояние дисков с правами администратора.',
      'doctor.disco_atencion': 'Диск {modelo} требует внимания.',
      'doctor.disco_critico':
        'Диск {modelo} в критическом состоянии: как можно скорее сделайте резервную копию.',
      'servicios.no_encendio':
        '{nombre} не удалось запустить. Проверьте раздел «Службы» и журналы службы.',
      'tuneles.binario_alterado':
        'Установленный файл {nombre} больше не совпадает с проверенным при установке, поэтому он не будет использован. Установите его заново в разделе Службы.',
      'tuneles.sitio_no_confiable':
        'Сайту {dominio} ещё нет доверия: отметьте «Я доверяю этому репозиторию» в проекте, прежде чем публиковать его.',
      'clientehttp.peticion_invalida': 'Недопустимые данные в запросе: {campo}.',
      'clientehttp.variable_sin_definir':
        'Переменная «{nombre}» не определена в активном окружении.',
      'clientehttp.secreto_faltante':
        'Отсутствует сохранённое секретное значение: введите его снова и сохраните запрос или окружение.',
      'clientehttp.secreto_no_guardado':
        'Не удалось сохранить секретное значение: оно не может содержать переводы строк или превышать 16 КБ, а шифрование системы должно быть доступно.',
      'clientehttp.url_invalida': 'Недопустимый URL.',
      'clientehttp.url_con_credenciales':
        'В URL нельзя указывать пользователя или пароль: используйте вкладку аутентификации.',
      'clientehttp.protocolo': 'Принимаются только URL с http:// и https://.',
      'clientehttp.cabecera_invalida': 'Недопустимый заголовок «{nombre}».',
      'clientehttp.cuerpo_grande': 'Тело запроса превышает 1 МБ.',
      'clientehttp.plazo': 'Запрос превысил тайм-аут {segundos} с.',
      'clientehttp.cancelado': 'Запрос отменён.',
      'clientehttp.sin_conexion':
        'Не удалось подключиться ({motivo}). Проверьте адрес, порт и то, что сервер запущен.',
      'clientehttp.certificado': 'Не удалось проверить сертификат сервера ({motivo}).',
      'clientehttp.demasiadas_redirecciones': 'Более {max} перенаправлений подряд.',
      'clientehttp.curl_invalido': 'Этот текст не является корректной командой curl.',
      'clientehttp.curl_grande': 'Текст curl слишком большой (не более 64 КБ).',
      'clientehttp.no_existe': 'Элемент больше не существует.',
      'clientehttp.limite': 'Достигнут предел количества сохранённых элементов.',
      'ejemplohttp.no_arranca': 'Не удалось запустить пример сервера.',
      'laboratoriogit.sin_git': 'На этом компьютере не установлен Git.',
      'laboratoriogit.orden_invalida': 'Этой команды нет в списке лаборатории.',
      'laboratoriogit.nombre_invalido':
        'Имя может содержать только буквы, цифры, дефисы и подчёркивания (до 30 символов).',
      'laboratoriogit.mensaje_invalido':
        'Сообщение должно быть в одну строку, не длиннее 200 символов и не начинаться с «-».',
      'laboratoriogit.archivo_invalido': 'Этот файл не входит в учебные файлы.',
      'laboratoriogit.contenido_invalido': 'Содержимое должно быть текстом до 2000 символов.',
      'laboratoriogit.ruta_insegura':
        'Папка лаборатории не та, что ожидалась, поэтому её не трогаем.',
      'laboratoriogit.fallo_sistema':
        'Система не позволила подготовить или использовать папку лаборатории. Попробуйте «Сбросить лабораторию».',
      'buscar.ruta_vetada':
        'В этой папке хранятся данные WolfCore Dev: поиск в ней не выполняется.',
      'buscar.resultado_caducado': 'Этот результат больше недоступен: повторите поиск.',
      'buscar.resultado_invalido': 'Этот результат нельзя открыть.',
      'diff.raiz_invalida': 'Выберите две существующие папки, которые не являются ссылками.',
      'diff.ruta_vetada': 'В этой папке хранятся данные WolfCore Dev: она не сравнивается.',
      'diff.cancelado': 'Сравнение отменено.',
      'diff.plazo': 'Сравнение заняло более {segundos} с и было отменено.',
      'diff.memoria':
        'Для сравнения требуется слишком много памяти (более {maximo}), оно отменено.',
      'diff.ocupado': 'Сравнение уже выполняется: отмените его или подождите.',
      'diff.caducado': 'Это сравнение больше недоступно: выполните его снова.',
      'diff.archivo_invalido': 'Этот файл больше нельзя сравнить: он изменился или исчез.',
      'diff.fallo': 'Сравнение завершилось ошибкой.',
      'red.sin_confirmar': 'Подтвердите действие в диалоговом окне, прежде чем продолжить.',
      'red.rango_no_permitido':
        'Просматриваются только частные сети (10.x, от 172.16 до 172.31 и 192.168.x) не более чем на 254 устройства.',
      'red.sin_adaptador': 'Нет активной сети для просмотра.',
      'red.red_publica': 'В общедоступных сетях другие устройства не просматриваются.',
      'red.perfil_desconocido':
        'Не удалось определить, частная сеть или общедоступная, поэтому другие устройства не просматриваются.',
      'red.ocupado': 'Другая операция «Моей сети» уже выполняется: дождитесь её завершения.',
      'red.equipo_no_valido': 'Принимаются только частные IPv4-адреса локальной сети.',
      'red.equipo_desconocido': 'Этого устройства нет в списке: прочитайте сеть заново.',
      'red.recurso_no_valido': 'Этого ресурса нет в списке устройства.',
      'red.carpeta_no_valida': 'Эту общую папку отсюда удалить нельзя.',
      'red.lectura_fallo': 'Не удалось прочитать сеть этого компьютера.',
      'red.quitar_fallo': 'Не удалось закрыть общий доступ к папке.',
      'red.velocidad_fallo': 'Не удалось измерить скорость: проверьте соединение.',
      'compartir.confirmacion_requerida':
        'Публикацию в интернете необходимо подтвердить в окне WolfCore Dev.',
      'compartir.ocupado': 'Что-то уже опубликовано: сначала остановите общий доступ.',
      'compartir.ruta_invalida': 'Выберите существующую папку или файл.',
      'compartir.duracion_invalida': 'Выберите 15 минут, 1 час или 4 часа.',
      'compartir.proveedor_invalido':
        'Этот туннель не поддерживается: используйте Cloudflare или ngrok.',
      'compartir.raiz_unidad': 'Корень диска не публикуется. Выберите папку внутри него.',
      'compartir.carpeta_usuario':
        'Вся личная папка (или папка, которая её содержит) не публикуется. Выберите вложенную папку.',
      'compartir.carpeta_datos': 'Папка данных WolfCore Dev не публикуется.',
      'compartir.sitio_datos_reales':
        'Сайт с реальными данными (или что-либо внутри него) не публикуется.',
      'compartir.carpeta_secretos':
        'В этой папке хранятся ключи (.ssh, .aws, .git…), она не публикуется.',
      'compartir.carpeta_sistema': 'Системные папки не публикуются.',
      'compartir.archivo_sensible':
        'Похоже, этот файл содержит секрет или реальные данные, поэтому он не публикуется.',
      'compartir.carpeta_perfil':
        'Данные программ пользователя (AppData, .claude, .config…) не публикуются.',
      'compartir.archivo_grande':
        'Этот файл слишком велик для проверки и не является медиафайлом или пакетом: он не публикуется.',
      'compartir.tunel_sin_url':
        'Туннель не сообщил свой адрес за {segundos} с. Повторите попытку.',
      'compartir.tunel_cerrado': 'Туннель закрылся, не успев открыться.',
      'compartir.fallo': 'Не удалось опубликовать.',
      'disco.raiz_invalida': 'Выберите существующую папку или диск, доступные для чтения.',
      'disco.cancelado': 'Анализ отменён.',
      'info.ruta_invalida': 'Путь недопустим: он должен быть абсолютным и локальным.',
      'info.no_existe': 'Файл или папка не существует.',
      'info.sin_ruta':
        'Этот элемент не является файлом на диске (например, вложение или что-то внутри zip-архива): сначала сохраните его в папку.',
      'info.enlace': 'Это ссылка: выберите вместо неё файл или папку, на которые она указывает.',
      'info.hash_grande': 'Файл больше {maximo} МБ: хеши не вычисляются.',
      'disco.plazo': 'Анализ занял более {minutos} мин и был отменён.',
      'disco.memoria': 'Для анализа требуется слишком много памяти (более {maximo}).',
      'disco.ocupado': 'Анализ уже выполняется: отмените его или подождите.',
      'disco.caducado': 'Этот анализ больше недоступен: выполните его снова.',
      'disco.entrada_invalida': 'Этой папки больше нет или она изменилась: выполните анализ снова.',
      'disco.fallo': 'Анализ завершился ошибкой.',
      'reverb.no_laravel': 'Reverb доступен только в проектах Laravel.',
      'reverb.no_confiado':
        'Отметьте «Я доверяю этому репозиторию» в проекте, чтобы включить Reverb.',
      'reverb.sin_paquete':
        'Отсутствует пакет laravel/reverb: установите его командой composer require laravel/reverb.',
      'reverb.sin_confirmar': 'Подтвердите, что хотите включить Reverb.',
      'reverb.sin_activar': 'Сначала включите Reverb в проекте.',
      'env.meilisearch_no_disponible':
        'Meilisearch не установлен: установите его в разделе «Службы».',
      'bd.lentas_confirmar':
        'Изменение журнала медленных запросов затрагивает весь сервер: требуется подтверждение. Ничего не изменено.',
      'bd.lentas_umbral_invalido': 'Время должно быть от 0,1 до 60 секунд.',
      'bd.lentas_motor_no_soportado':
        'Медленные запросы можно изменять только в MySQL, MariaDB и PostgreSQL, которыми управляет WolfCore Dev.',
      'bd.lentas_literal_no_permitido':
        'SQL не показывается со значениями: в базе данных реальные данные или запрос нельзя отнести к известной базе данных.',
      'bd.lentas_entrada_no_existe': 'Этого запроса больше нет в журнале. Прочитайте его снова.',
      'bd.lentas_fallo':
        'Не удалось прочитать или изменить журнал медленных запросов. Проверьте, что сервер запущен.',
      'bd.esquema_base_no_existe': 'Такой базы данных нет на этом сервере.',
      'bd.esquema_motor_no_soportado':
        'Просмотр схемы предназначен для MySQL, MariaDB и PostgreSQL.',
      'bd.esquema_lectura_fallo':
        'Не удалось прочитать схему базы данных. Проверьте, что сервер запущен.',
      'captura.atajo_invalido':
        'Недопустимое сочетание клавиш: используйте Ctrl, Alt, Shift или Super с буквой, цифрой или клавишей F.',
      'captura.atajo_no_permitido':
        'Это сочетание не разрешено: используйте Ctrl или Super с другим модификатором (Ctrl+Alt без Shift — это AltGr и мешает вводу @) и избегайте распространённых сочетаний, таких как Ctrl+C или Alt+F4.',
      'captura.atajo_ocupado': 'Сочетание {atajo} уже используется другой программой.',
      'captura.no_disponible': 'Захват экрана недоступен на этом компьютере.',
      'captura.permiso_denegado': 'Нет разрешения на запись экрана.',
      'captura.sin_imagen': 'Нет изображения для захвата.',
      'captura.imagen_invalida': 'Недопустимое изображение захвата.',
      'disco.sin_confirmar': 'Подтвердите очистку в диалоге, прежде чем продолжить.',
      'disco.categoria_invalida': 'Такой категории очистки не существует.',
      'disco.ruta_vetada':
        'Категория затрагивает защищённый путь (данные, резервные копии, проекты или FlyEnv); ничего не очищено.',
      'disco.sin_analisis':
        'Выполните анализ снова перед очисткой: анализ устарел или отсутствует.',
      'disco.ocupada': 'Анализ или очистка уже выполняются.',
      'disco.sin_registro': 'Не удалось создать журнал очистки; ничего не удалено.',
      'editor.sin_confirmar': 'Подтвердите сохранение, прежде чем продолжить.',
      'editor.confirmacion_reforzada':
        'Похоже, этот файл содержит секреты или принадлежит сайту с реальными данными: для сохранения подтвердите дополнительной проверкой.',
      'editor.ruta_invalida': 'Недопустимый путь к файлу.',
      'editor.no_existe': 'Файл не существует.',
      'editor.no_regular': 'Редактировать можно только обычные файлы.',
      'editor.ruta_vetada':
        'Этот файл находится в папке данных WolfCore Dev: его нельзя открыть или сохранить из редактора.',
      'editor.archivo_env': 'Файлами .env управляют через переменные проекта, а не через редактор.',
      'editor.demasiado_grande': 'Файл слишком велик для редактора (максимум {maximo}).',
      'editor.binario': 'Файл не является текстовым (он двоичный): здесь его нельзя редактировать.',
      'editor.codificacion':
        'Файл не в кодировке UTF-8: редактор не открывает его, чтобы не повредить.',
      'editor.no_abierto':
        'Этот файл не был открыт в редакторе (или его версия изменилась): откройте его снова.',
      'editor.eol_mixto':
        'В файле смешаны разные окончания строк: для сохранения подтвердите их нормализацию.',
      'editor.contenido_invalido': 'Содержимое не является допустимым текстом.',
      'editor.huella_invalida': 'Отсутствует отпечаток открытого файла: откройте его снова.',
      'editor.archivo_cambiado':
        'Файл изменился вне редактора с момента открытия. Перезагрузите его или подтвердите перезапись.',
      'editor.copia_fallo': 'Не удалось создать резервную копию ({codigo}); ничего не сохранено.',
      'editor.lectura_fallo': 'Не удалось прочитать файл ({codigo}).',
      'editor.escritura_fallo': 'Не удалось сохранить файл ({codigo}). Оригинал не затронут.',
      'doctor.reparacion_tiempo':
        'Запрос разрешения администратора не был подтверждён вовремя: ничего не изменено.',
      'memoria.sin_confirmar': 'Подтвердите действие в диалоге, прежде чем продолжить.',
      'memoria.modo_invalido': 'Такого уровня освобождения не существует.',
      'memoria.no_disponible':
        'Освобождение памяти здесь недоступно или не смогло прочитать данные системы.',
      'conversor.ocupado':
        'Одно преобразование уже выполняется, другое ожидает: дождитесь завершения.',
      'doctor.firewall_reglas_acotadas':
        'Правил для программ WolfCore Dev, ограниченных локальной сетью: {cantidad} (только частный профиль, локальная подсеть и определённые порты), как те, что приложение само рекомендует для публикации сайта. Они только показаны: отсюда они не удаляются.',
      'doctor.firewall_almacen_inseguro':
        'Защищённой копии правил нельзя доверять (права или содержимое отличаются от показанного): ни одно правило не создано и не изменено.',
      'doctor.firewall_quitadas':
        'Ранее WolfCore Dev удалил правила брандмауэра ({cantidad}) и сохранил копию: при необходимости их можно создать заново.',
      'doctor.firewall_parcial':
        'Часть правил удалена, но другие нет: они изменились после показа списка, не принадлежали WolfCore Dev или Windows не позволила их удалить. Проверьте список.',
      'doctor.firewall_sin_cambios':
        'Ни одно правило не изменено: они больше не совпадают с показанными или их не удалось изменить.',
      'doctor.firewall_registro_fallido':
        'Не удалось сохранить копию правил в защищённом разделе реестра HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos: ничего не изменено.',
      'catalogo.paquete_invalido':
        'Скачанный пакет небезопасен (пути вне папки, ссылки или чрезмерный размер).',
      'catalogo.extraccion_fallo': 'Не удалось прочитать или распаковать скачанный пакет .7z.',
      'runtimes.falta_runtime':
        '{nombre} не установлен для этого проекта: установите его в разделе «Службы».',
      'runtimes.falta_jdk':
        'Для этого проекта не установлен JDK: установите Java в разделе «Службы».',
      'runtimes.instalacion_incompleta':
        'Установка {nombre} неполная: переустановите её в разделе «Службы».',
      'procesos.escucha_publica':
        'Процесс слушает {direccion}:{puerto} ({programa}) и открыт для сети. Он остановлен: слушать можно только 127.0.0.1.',
      'procesos.escucha_publica_livereload':
        'Процесс слушает {direccion}:{puerto} ({programa}) и открыт для сети. Он остановлен: слушать можно только 127.0.0.1. Это LiveReload из Spring DevTools: отключите его через spring.devtools.livereload.enabled=false.',
      'procesos.escucha_publica_inspector':
        'Процесс слушает {direccion}:{puerto} ({programa}) и открыт для сети. Он остановлен: слушать можно только 127.0.0.1. Это инспектор Node: используйте --inspect=127.0.0.1.',
    },
  },
  inicio: {
    tiles: {
      hostsSinRegistrar: (n: number) => {
        const m = n % 10;
        const c = n % 100;
        return m === 1 && c !== 11
          ? 'домен не внесён'
          : m >= 2 && m <= 4 && (c < 12 || c > 14)
            ? 'домена не внесены'
            : 'доменов не внесено';
      },
    },
    servicios: {
      irA: (nombre: string) => `Перейти к службе ${nombre}`,
    },
    tuneles: {
      irA: (nombre: string) => `Перейти к проекту ${nombre}`,
    },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number) => `${estado} (процесс ${pid})`,
    borrarDatos: {
      que: {
        meilisearch: 'все индексы Meilisearch',
      },
    },
    sinParaEncenderTodo:
      'Ничего не ожидает запуска: Nginx, PHP и базы данных ваших проектов уже запущены или не установлены. Остальные службы запускаются своей кнопкой «Запустить».',
    franjaExternos: {
      texto: 'Вы ещё не установили веб-сервер или PHP. Внешние движки обнаружены автоматически.',
      accion: 'Установить Nginx и PHP',
    },
    externos: {
      titulo: 'Обнаружено на вашем компьютере',
      ayuda: 'Ими управляет другая программа; WolfCore Dev только показывает их.',
    },
    ftp: {
      redLocalAyuda:
        'Если выключено, подключиться можно только с этого компьютера (127.0.0.1). Доступ каждого проекта включается в разделе «Проекты».',
      compartir: {
        enlace: 'Поделиться папкой или файлом…',
        ayuda:
          'FTP не публикуется через туннель: он не зашифрован, а туннель передаёт только HTTP. Чтобы опубликовать что-то в интернете, используйте «Поделиться папкой или файлом» (HTTP, только чтение); FTP остаётся в локальной сети.',
      },
    },
    datosConexion: 'Данные подключения',
    grupos: {
      complementos: 'Дополнения',
    },
    gruposAyuda: {
      complementos:
        'Программы, сопровождающие ваши службы: FTP, Composer и средства администрирования баз данных.',
    },
  },
  bd: {
    pgvector: {
      ayuda:
        'pgvector позволяет хранить и искать «векторы» (списки чисел, отражающие смысл текста или изображения), что удобно для поиска с помощью ИИ. В PostgreSQL расширение включается отдельно для каждой базы, потому что у каждой базы свои расширения.',
      variasBoton: 'Включить в нескольких базах',
      variasTitulo: 'Включить pgvector в нескольких базах',
      variasTexto:
        'Выберите базы этой службы, в которых нужно создать расширение. В базах, где оно уже есть, ничего не изменится.',
      truncado: 'Показаны только первые 200 баз: их больше, чем помещается в одну операцию.',
      variasVacio: 'В этой службе пока нет баз.',
      seleccionarTodas: 'Выбрать все',
      quitarSeleccion: 'Снять выбор',
      yaLaTiene: 'Уже включено',
      datosReales: 'Реальные данные',
      variasConfirmarTitulo: 'Подтвердите включение',
      variasConfirmarTexto: (n: number) =>
        `Расширение pgvector будет создано в выбранных базах (${n}). Никакие данные не удаляются и не изменяются.`,
      variasActivar: (n: number) => `Включить в выбранных базах (${n})`,
      informeTitulo: 'Результат по базам',
      estados: {
        activada: 'Включено',
        yaEstaba: 'Уже было включено',
        error: 'Ошибка',
        quitada: 'Удалено',
        requiereAviso: 'Не затронуто: реальные данные',
      },
      motivos: {
        dependencias: 'Расширение используется объектами',
        sistema: 'Это системная база',
        nombreNoValido:
          'Её имя недопустимо для WolfCore Dev (только строчные буквы, цифры и подчёркивание)',
        sinPgvector: 'pgvector не установлен',
        noExiste: 'Базы больше не существует',
        permiso: 'Доступ запрещён',
        conexion: 'Соединение с PostgreSQL потеряно',
        enUso: 'База используется',
        otro: 'PostgreSQL отклонил операцию',
      },
      realesTexto: (n: number) =>
        `Среди выбранных баз ${n} содержат реальные данные, поэтому их не трогали. Если хотите включить pgvector и в них, подтвердите это отдельно. Расширение не удаляет данные, но лучше иметь свежую резервную копию.`,
      realesBoton: 'Включить и в базах с реальными данными',
      cerrar: 'Закрыть',
      plantilla: {
        titulo: 'Новые базы',
        explicacion:
          'Создаёт расширение в template1 — шаблоне PostgreSQL: базы, созданные позже, получат его; существующие не изменятся.',
        estadoSi: 'Включено: новые базы будут с pgvector',
        noSePudo: 'Не удалось проверить',
        estadoNo: 'Не включено: новые базы будут без pgvector',
        activar: 'Включить и в новых базах',
        quitar: 'Убрать из новых баз',
        confirmarActivarTitulo: 'Включить pgvector в новых базах',
        confirmarActivarTexto:
          'Расширение будет создано в template1. Базы, которые вы создадите с этого момента, получат его; существующие не изменятся. Убрать его можно в любой момент.',
        confirmarQuitarTitulo: 'Убрать pgvector из новых баз',
        confirmarQuitarTexto:
          'Расширение будет удалено из template1. Новые базы больше не получат его; базы, которые его уже используют, не изменятся.',
        activadaOk: 'pgvector включён в новых базах',
        quitadaOk: 'pgvector убран из новых баз',
        yaEstaba: 'Изменений нет: так уже было',
      },
      errorBases: 'Не удалось прочитать состояние баз',
    },
    dialogoConexion: {
      tituloServicio: 'Подключение к Meilisearch',
      notaMeilisearch:
        'Чтобы использовать его в проекте: «Переменные (.env)» → «Добавить блок» → Meilisearch. Показывается предпросмотр с замаскированным ключом, нужно подтверждение. Ключ принадлежит только этому компьютеру.',
    },
  },
  instalar: {
    ngrokCuenta: {
      titulo: 'Подключение учётной записи ngrok',
      intro: 'Чтобы открывать туннели, ngrok нужен authtoken вашей учётной записи.',
      paso1: 'Войдите в панель ngrok и скопируйте свой authtoken.',
      abrirPanel: 'Открыть панель ngrok',
      paso2: 'Вставьте его в это поле.',
      etiqueta: 'Authtoken ngrok',
      marcador: 'Вставьте сюда authtoken',
      paso3: 'Сохраните его: на этом компьютере он хранится в зашифрованном виде.',
      guardar: 'Сохранить authtoken',
      borrar: 'Удалить authtoken',
      guardado: (f) => `Authtoken сохранён (заканчивается на ${f}).`,
      sinGuardar: 'Authtoken пока не сохранён.',
      nota: 'WolfCore Dev передаёт его ngrok только через переменную среды NGROK_AUTHTOKEN процесса туннеля вместе с собственной конфигурацией в вашей папке данных. Он никогда не записывает ничего в ngrok.yml вашего пользователя и не использует командную строку.',
    },
    servicios: {
      ngrok: { nombre: 'ngrok', detalle: 'Публичные туннели с вашей учётной записью (ngrok)' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Поиск для Laravel Scout (github.com/meilisearch)',
      },
    },
  },
  tunel: {
    guardarSinToken: 'Токен отсутствует: вставьте его, чтобы сохранить.',
    guardarSinCuenta: 'Подключите учётную запись Cloudflare, чтобы сохранить.',
    sinAtar: 'Не привязан',
    sinAtarAyuda:
      'Не удалось привязать этот туннель к закрытию WolfCore Dev: при аварийном завершении приложения он может остаться открытым. При следующем запуске он закроется автоматически.',
    ngrokAyuda:
      'Установите ngrok в разделе «Службы» (официальная загрузка с проверенной контрольной суммой SHA-256) или используйте тот, что уже есть на этом компьютере. Authtoken также сохраняется там, в блоке «Подключение учётной записи ngrok». Глобальная конфигурация ngrok не затрагивается.',
    sinConfianza:
      'Этому проекту не доверяют: отметьте «Я доверяю этому репозиторию», чтобы его можно было опубликовать.',
  },
  tuneles: {
    irAProyectos: 'Перейти к проектам',
    compartir: {
      enlace: 'Поделиться папкой или файлом…',
      ayuda: 'Публикует папку или один файл (только чтение) без необходимости в сайте.',
    },
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      'У процесса Reverb этого проекта нет команды WolfCore Dev (другой хост, программа или порт). Включение заменит его стандартным, который слушает только 127.0.0.1.',
    ayuda: 'Laravel WebSockets, только на 127.0.0.1.',
    puerto: (p: number) => 'Порт {p}'.replace('{p}', String(p)),
    interruptor: (dominio: string) =>
      'Включить или выключить Reverb для {d}'.replace('{d}', dominio),
    activarTitulo: 'Включить Reverb?',
    activarTexto: (dominio: string) =>
      'В {d} будет запущена команда «php artisan reverb:start», слушающая только 127.0.0.1 на свободном порту. Код проекта выполняется с его PHP.'.replace(
        '{d}',
        dominio,
      ),
    desactivarTitulo: 'Выключить Reverb?',
    desactivarTexto:
      'Процесс останавливается и удаляется из проекта. Переменные REVERB_* в .env не затрагиваются.',
    activar: 'Включить',
    desactivar: 'Выключить',
    proponer: 'Предложить переменные REVERB_*',
    tituloError: 'Reverb',
    estados: {
      apagado: 'Остановлен',
      iniciando: 'Запускается',
      encendido: 'Работает',
      error: 'Сбой',
    },
  },
  ftpSitio: {
    compartirNota:
      'FTP предназначен только для локальной сети: он не публикуется через туннель в интернете, поскольку передаёт пароль и файлы без шифрования.',
    compartirIr: 'Поделиться папкой или файлом по временной ссылке',
  },
  ia: {
    pestanas: {
      etiqueta: 'Разделы ИИ',
      agentes: 'Агенты',
      nube: 'Облако',
      local: 'Локальные модели',
    },
  },
  iaProyecto: {
    hostPrivado:
      'Базовый URL указывает на компьютер в вашей локальной сети или на адрес канального уровня: ваш ключ будет отправлен на этот компьютер. Подтвердите, что он ваш и надёжный.',
    pestanas: {
      combos: 'Комбо',
      reglas: 'Правила',
    },
    reglas: {
      titulo: 'Правила ИИ для проекта',
      intro:
        'Записывает правила WolfCore Dev в файл, который читают ИИ-агенты. Меняется только блок между метками WolfCore Dev: ваше содержимое не затрагивается, а перед этим сохраняется копия с датой.',
      proyecto: 'Проект',
      archivo: 'Файл',
      modoPoner: 'Добавить или обновить правила',
      modoQuitar: 'Удалить блок',
      vistaPrevia: 'Показать предпросмотр',
      cambios: 'Изменения',
      acciones: {
        borrar: 'Файл будет удалён: в нём были только правила WolfCore Dev.',
        crear: 'Файл будет создан вместе с блоком.',
        agregar: 'Блок будет добавлен в конец.',
        reemplazar: 'Существующий блок будет обновлён.',
        quitar: 'Блок будет удалён.',
        sin_cambios: 'Менять нечего.',
      },
      copia: 'Перед записью сохраняется копия текущего файла с датой.',
      escribir: 'Записать в проект',
      quitar: 'Удалить из проекта',
      confirmarEscribir: (archivo: string) => `Записать правила в ${archivo}?`,
      confirmarQuitar: (archivo: string) => `Удалить блок WolfCore Dev из ${archivo}?`,
      hecho: (archivo: string) => `Файл ${archivo} обновлён.`,
      hechoCopia: 'Копия предыдущего файла сохранена.',
      sinProyectos: 'Проектов пока нет.',
    },
    combos: {
      titulo: 'ИИ-комбо',
      intro:
        'Комбо объединяет провайдера, модель и агента, а также резервных провайдеров на случай сбоя основного. Оно применяется к .env проекта за один шаг. Ключи не хранятся в комбо и не записываются в .env: они остаются в зашифрованном хранилище.',
      nuevo: 'Новое комбо',
      vacio: 'Комбо пока нет.',
      sinProveedores: 'Сначала добавьте провайдера на вкладке «Облако».',
      sinModelo: 'модель провайдера',
      sinAgente: 'без агента',
      proveedorBorrado: 'Провайдер удалён',
      respaldosEtiqueta: 'Резервные',
      editar: 'Изменить',
      borrar: 'Удалить',
      aplicar: 'Применить к проекту',
      probar: 'Проверить цепочку',
      form: {
        tituloNuevo: 'Новое комбо',
        tituloEditar: 'Изменить комбо',
        nombre: 'Название',
        proveedor: 'Провайдер',
        modelo: 'Модель',
        modeloAyuda: 'Пусто: используется модель провайдера.',
        agente: 'Агент',
        respaldos: 'Резервные провайдеры',
        respaldosAyuda:
          'Они пробуются по порядку, если предыдущий не отвечает из-за квоты, баланса, тайм-аута или ошибки. Одна попытка на провайдера.',
      },
      borrarTitulo: (nombre: string) => `Удалить комбо «${nombre}»?`,
      borrarTexto: 'Удаляется только комбо; провайдеры и их ключи не меняются.',
      aplicarDialogo: {
        quitaClave:
          'Текущий блок ИИ в .env содержит ключ, записанный через «Использовать в проекте». Применение комбо удалит его из .env (он останется в копии с датой).',
        quitarClave: 'Удалить ключ из .env',
        titulo: (nombre: string) => `Применить «${nombre}»`,
        proyecto: 'Проект',
        bloque: 'Блок, который будет записан в .env',
        existeEnv: 'Файл .env уже существует: будет сохранена копия с датой.',
        sinEnv: 'Файл .env будет создан.',
        conflictos: (claves: string) => `В .env уже заданы ${claves} с другим значением.`,
        reemplazar: 'Заменить эти переменные',
        avisoClave: (proveedor: string) =>
          `Этот блок не записывает ключ ${proveedor}. Если он нужен проекту, воспользуйтесь пунктом «Использовать в проекте» на вкладке «Облако»: он запросит ваше подтверждение.`,
        escribir: 'Записать в .env',
        hecho: 'Файл .env обновлён.',
        hechoCopia: 'Копия предыдущего .env сохранена.',
      },
      prueba: {
        titulo: 'Тестовое сообщение',
        texto:
          'По цепочке провайдеров будет отправлено очень короткое тестовое сообщение; оно расходует токены вашей учётной записи. Ничего из вашего проекта не отправляется.',
        enviar: 'Отправить',
        respondio: (nombre: string) => `Ответил провайдер: ${nombre}.`,
        respondioRespaldo: (nombre: string) => `Ответил резервный провайдер: ${nombre}.`,
        fallo: 'Ни один провайдер не ответил.',
        intentos: {
          ok: 'ответил',
          limite: 'квота исчерпана',
          sin_saldo: 'баланс исчерпан',
          plazo: 'не ответил вовремя',
          sin_red: 'нет соединения',
          error: 'ошибка сервера',
          sin_clave: 'ключ не сохранён',
          sin_modelo: 'нет модели',
          tope: 'достигнут лимит времени',
        },
      },
    },
  },
  iaLocal: {
    progreso: {
      quedan: (t) => `осталось ${t}`,
      resumenTiempos: (total, manifiesto, descarga, verificacion, guardado) =>
        `Заняло ${total}: манифест ${manifiesto}, загрузка ${descarga}, проверка ${verificacion}, запись ${guardado}.`,
    },
    compat: {
      sugerenciaVram: 'Для вашего компьютера: модели до ≈{b}B, помещающиеся в память видеокарты.',
      sugerenciaRam: 'Для вашего компьютера: модели до ≈{b}B, работающие в оперативной памяти.',
      sugerenciaPequena: 'Для вашего компьютера: только очень маленькие модели (меньше 1B).',
      sugerenciaDesconocida:
        'Не удалось прочитать оборудование вашего компьютера, поэтому рекомендации нет.',
      aviso: 'Это лишь ориентир: вы можете скачать любую модель.',
      comprobando: 'Проверяем ваш компьютер…',
      niveles: {
        recomendado: 'Рекомендуется',
        lento: 'Может работать медленно',
        'no-cabe': 'Не помещается',
        desconocido: 'Нет данных',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          'Свободно помещается в память видеокарты (нужно ≈{necesario} из {disponible}).',
        'justo-vram': 'Помещается в видеокарту, но впритык (нужно ≈{necesario} из {disponible}).',
        'solo-ram':
          'Не помещается в видеокарту и будет работать в оперативной памяти (нужно ≈{necesario} из {disponible} доступных): медленнее.',
        'cabe-ram':
          'Свободно помещается в оперативную память (нужно ≈{necesario} из {disponible} доступных).',
        'ram-justo':
          'Помещается в оперативную память, но впритык (нужно ≈{necesario} из {disponible} доступных): может работать медленно.',
        'cpu-limite':
          'Помещается в оперативную память с запасом (нужно ≈{necesario} из {disponible} доступных), но без подходящей видеокарты процессор считает медленно: может работать медленно.',
        'sin-memoria': 'Нужно ≈{necesario} памяти, а в вашем компьютере доступно ≈{disponible}.',
        'sin-disco': 'На диске недостаточно свободного места для загрузки (осталось {disponible}).',
        'tamano-desconocido': 'Не удалось узнать размер модели (нет соединения с реестром Ollama).',
        'equipo-desconocido': 'Не удалось прочитать объём памяти вашего компьютера.',
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: 'Подходящие модели',
      sinCoincidencias:
        'Подходящих известных моделей нет: вы можете ввести точное название с ollama.com/library.',
      confirmarTexto: 'Скачивание можно отменить в любой момент; уже скачанное будет удалено.',
      tamano: (t: string) => `Размер загрузки: ${t}.`,
      tamanoDesconocido:
        'Не удалось определить размер (нет связи с реестром Ollama). Модели обычно занимают от 1 до более 40 ГБ.',
      libre: (l: string) => `Свободное место на диске моделей: ${l}.`,
      libreDesconocido: 'Не удалось измерить свободное место на диске.',
      sinEspacio: (t: string, l: string) =>
        `Недостаточно места: модель занимает ${t}, а свободно только ${l}. Освободите место или выберите модель поменьше.`,
    },
  },
  proyectos: {
    github: {
      comprobando: 'Проверка подключения к GitHub…',
    },
    asistente: {
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    tarjeta: {
      verEnBases: 'Показать в «Базах данных»',
    },
  },
  panel: {
    insignias: {
      memoriaAlta: 'Много памяти',
    },
    discos: {
      titulo: 'Место на дисках',
      leyendo: 'Чтение дисков…',
      sistema: 'Система',
      datos: 'Данные WolfCore',
      ambos: 'Система и данные WolfCore',
      libre: (unidad: string, libre: string, pct: number) =>
        `${unidad} свободно ${libre} (${pct} %)`,
      poco: 'Мало свободного места',
      casiLleno: 'Место почти закончилось',
      liberar: 'Освободить место',
      versiones: 'Удалить неиспользуемые версии',
      temporales: 'Очистить временные файлы и кэши WolfCore',
      ocupaMas: 'Посмотреть, что занимает больше всего места',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `${servicio} уже запущен вне WolfCore Dev (${programa}). Вы можете использовать его как есть или закрыть, чтобы им управлял WolfCore Dev.`,
      grupo: (n: number) => `Найдены проблемы (${n})`,
      verTodos: (n: number) => `Показать все (${n})`,
      verMenos: 'Показать меньше',
      masAcciones: 'Другие действия',
    },
    procesos: {
      resto: 'Другие службы',
    },
  },
  captura: {
    barra: 'Инструменты рисования',
    herramientas: {
      recuadro: 'Рамка',
      flecha: 'Стрелка',
      linea: 'Линия',
      resaltador: 'Маркер',
      texto: 'Текст',
      pixelar: 'Пикселизация',
      pixelarAyuda: 'Пикселизация (не защищает конфиденциальные данные: используйте «Скрыть»)',
      ocultar: 'Скрыть',
      ocultarAyuda: 'Скрыть сплошной заливкой (рекомендуется для конфиденциальных данных)',
    },
    deshacer: 'Отменить',
    rehacer: 'Повторить',
    copiar: 'Копировать',
    copiarAyuda:
      'Копировать в буфер обмена. Буфер обмена Windows может сохранить это в истории или синхронизировать с другими устройствами.',
    guardar: 'Сохранить…',
    alConversor: 'Отправить в конвертер изображений',
    cerrar: 'Отмена (Esc)',
    nuevaSeleccion: 'Новое выделение',
    color: 'Цвет',
    grosor: 'Толщина',
    formato: 'Формат',
    cargando: 'Подготовка снимка…',
    guiaRegion: 'Перетащите, чтобы выбрать область. Esc — отмена.',
    guiaVentana: 'Выберите окно для захвата. Esc — отмена.',
    sinVentanas: 'Нет окон, которые можно захватить.',
    textoPlaceholder: 'Введите текст и нажмите Enter',
    copiada: 'Скопировано в буфер обмена',
    guardada: (archivo: string) => `Сохранено в ${archivo}`,
    errorCargar: 'Не удалось открыть снимок.',
    errorCopiar: 'Не удалось скопировать изображение.',
    errorGuardar: 'Не удалось сохранить изображение.',
    errorConversor: 'Не удалось отправить изображение в конвертер.',
    errorVentana: 'Не удалось захватить это окно.',
    dimensiones: (ancho: number, alto: number) => `${ancho}×${alto} пикс.`,
    panel: {
      ayuda:
        'Всё происходит на этом компьютере: снимок не загружается ни в какой сервис и не сохраняется на диск, пока вы не сохраните его. Окна WolfCore Dev на мгновение скрываются, чтобы не попасть на изображение.',
      region: 'Область',
      regionAyuda: 'Перетащите по экрану, чтобы выбрать область.',
      ventana: 'Окно',
      ventanaAyuda: 'Выберите одно из открытых окон.',
      pantalla: 'Весь экран',
      pantallaAyuda: 'Экран, на котором находится курсор.',
      atajoActivo: (atajo: string) => `Глобальное сочетание клавиш активно: ${atajo} (область).`,
      atajoInactivo: 'Глобального сочетания клавиш нет. Включите его в настройках.',
      noDisponible: 'Захват экрана недоступен на этом компьютере.',
      permisoDenegado:
        'Нет разрешения на запись экрана. Включите его для WolfCore Dev в настройках системы.',
      ocupada: 'Захват уже выполняется.',
    },
    ajustes: {
      titulo: 'Захват экрана',
      descripcion:
        'Область, окно или весь экран с быстрым редактором. Всё работает локально: ничего не загружается и не сохраняется, пока вы не решите.',
      activar: 'Глобальное сочетание клавиш',
      activarAyuda:
        'По умолчанию выключено. После включения оно регистрируется, только если его не использует другая программа, и освобождается при закрытии WolfCore Dev.',
      atajo: 'Сочетание',
      grabar: 'Изменить',
      grabando: 'Нажмите сочетание клавиш…',
      grabandoAyuda:
        'Используйте Ctrl или Super с другим модификатором (например, Ctrl+Alt+Shift) и буквой, цифрой или клавишей F. Избегайте распространённых сочетаний, таких как Ctrl+C.',
      formato: 'Формат при сохранении',
      activado: (atajo: string) => `Сочетание ${atajo} включено.`,
      desactivado: 'Сочетание выключено.',
      ocupado: (atajo: string) =>
        `Сочетание ${atajo} уже используется другой программой, ничего не изменено. Попробуйте другое сочетание.`,
      ocupadoInicio:
        'Сохранённое сочетание уже используется другой программой и не было зарегистрировано. Выберите другое сочетание.',
      sinPermiso:
        'В macOS требуется разрешение на запись экрана; оно будет запрошено при первом захвате.',
      formatoGuardado: 'Формат сохранён.',
    },
  },
  ajustes: {
    indiceAria: 'Разделы настроек',
    avisos: {
      tipos: {
        'salud-disco': 'Уведомления о состоянии диска',
      },
    },
  },
  avisos: {
    hacerRespaldo: 'Сделать резервную копию',
  },
  herramientas: {
    regionSimulada: {
      intro:
        'Открывает Chrome или Edge во временном профиле с другим языком, часовым поясом и местоположением — только для этого окна. Время, регион и реестр Windows не меняются, VPN и прокси не используются, ваш настоящий профиль не затрагивается: при закрытии сеанса временный профиль удаляется.',
      navegador: 'Браузер',
      pais: 'Страна',
      url: 'Начальный адрес (необязательно)',
      urlAyuda: 'Только http или https. Если пусто, откроется пустая страница.',
      abrir: 'Открыть с этим регионом',
      abriendo: 'Открытие…',
      sinNavegadores: 'Ни Google Chrome, ни Microsoft Edge на этом компьютере не найдены.',
      sesiones: 'Открытые сеансы',
      ninguna: 'Открытых сеансов нет.',
      cerrar: 'Закрыть и удалить профиль',
      avisoIp:
        'Ваш IP-адрес при этом не меняется: сайты, которые его используют, по-прежнему видят ваше настоящее местоположение. Для этого нужен VPN или Tor (руководство в справке).',
      nota: 'Имитация общается с браузером через закрытый канал: сетевой порт не открывается.',
      instalacionUsuario: 'Установка для пользователя',
    },
    wsl: {
      intro:
        'WSL позволяет запускать дистрибутивы Linux внутри Windows. Здесь вы можете увидеть их и открыть терминал в одном из них. WolfCore Dev не устанавливает дистрибутивы и не включает компоненты Windows.',
      noDisponible: 'WSL недоступна на этом компьютере.',
      sinDistribuciones: 'В WSL не установлено ни одного дистрибутива.',
      guiaInstalar:
        'Чтобы включить WSL и установить дистрибутив, откройте PowerShell от имени администратора, выполните команду ниже и перезагрузите компьютер. WolfCore Dev не делает этого за вас, так как нужны права администратора и перезагрузка.',
      distribucion: 'Дистрибутив',
      estado: 'Состояние',
      version: 'Версия',
      porDefecto: 'По умолчанию',
      interna: 'Внутренний для Docker Desktop: не открывается',
      abrirTerminal: 'Открыть терминал',
      puertos:
        'WSL сама публикует порты дистрибутива на 127.0.0.1; WolfCore Dev не открывает и не пробрасывает порты.',
      abierta: 'Терминал открыт.',
    },
    edicionWindows: {
      intro:
        'Показывает выпуск Windows на этом компьютере. Только чтение, без прав администратора.',
      edicion: 'Выпуск',
      home: 'Windows Home',
      pro: 'Pro или выше',
      otra: 'Другой выпуск',
      noLeida: 'Не удалось прочитать выпуск Windows.',
      guiaHome:
        'На этом компьютере установлена Windows Home. Переход на Pro выполняется покупкой или с вашим легальным ключом. WolfCore Dev лишь открывает официальный экран активации Windows.',
      pasos:
        'Там можно нажать «Перейти в Microsoft Store», чтобы купить обновление, или «Изменить ключ продукта», чтобы ввести ваш легальный ключ. Windows сама запросит нужные разрешения и может перезагрузить компьютер.',
      abrir: 'Открыть активацию Windows',
      noAbrio: 'Не удалось открыть. Откройте «Параметры» › «Система» › «Активация».',
      yaPro: 'На этом компьютере уже установлен выпуск Pro или выше.',
      sinClaves:
        'WolfCore Dev не содержит ключей, активаторов и сторонних средств и никогда не запрашивает и не хранит ключи продукта.',
    },
    ohMyPosh: {
      intro:
        'Oh My Posh показывает в PowerShell цветное приглашение с данными Git. WolfCore Dev скачивает его из официального релиза (с проверенной контрольной суммой) и записывает в ваш профиль только один помеченный блок — с предпросмотром и копией.',
      programa: 'Программа',
      instalado: (version: string) => `Установлено (версия ${version})`,
      noInstalado: 'Не установлено',
      alterado:
        'Файл изменился после установки, поэтому он не будет использоваться. Установите его заново.',
      instalar: 'Установить Oh My Posh',
      instalando: 'Установка…',
      perfil: 'Профиль PowerShell',
      perfilNoInstalado: 'не установлен',
      vistaPrevia: 'Предпросмотр профиля',
      sinCambios: 'Без изменений: профиль уже такой.',
      poner: 'Записать в профиль',
      quitar: 'Удалить блок',
      aplicado: 'Профиль обновлён. Откройте новый терминал, чтобы увидеть результат.',
      copia: (ruta: string) => `Копия прежнего профиля: ${ruta}`,
      fuente: 'Шрифт Nerd Font',
      fuenteDetectada: 'На этом компьютере установлен шрифт Nerd Font.',
      fuenteNo: 'Шрифт Nerd Font не найден: без него значки Oh My Posh отображаются квадратами.',
      fuenteGuia:
        'WolfCore Dev не устанавливает шрифты. Установите шрифт для своего пользователя, без прав администратора: скачайте его (например, Meslo LGM) на nerdfonts.com, откройте .ttf и нажмите «Установить» либо выполните команду ниже в PowerShell. Затем выберите его в настройках терминала.',
      nota: 'WolfCore Dev никогда не запускает ваш профиль: он лишь записывает блок между метками WolfCore Dev, остальное остаётся без изменений.',
      hayBloque: 'В этом профиле уже есть блок WolfCore Dev.',
    },
    conversor: {
      avisoLibreOfficeResumen: 'Это преобразование использует уже установленный LibreOffice',
    },
    bom: {
      explicacionResumen: 'Показывает, у каких файлов есть BOM, и сохраняет копию перед очисткой',
    },
    certificados: {
      explicacionResumen: 'Подписывает сертификат локальным центром сертификации WolfCore Dev',
    },
    entorno: {
      discos: {
        ficha: {
          estados: {
            ok: 'В норме',
            atencion: 'Внимание',
            critico: 'Критично',
            sinDato: 'Нет данных',
          },
          recomendacion: {
            excelente: 'Ничего делать не нужно. Продолжайте делать обычные резервные копии.',
            buena: 'Продолжайте копировать важное и время от времени заглядывайте на этот экран.',
            regular: 'Скоро сделайте резервную копию и проверяйте этот диск чаще.',
            mala: 'Сейчас же сделайте резервную копию всего важного и запланируйте замену диска.',
            noDisponible:
              'Без данных ничего конкретного посоветовать нельзя; делайте резервные копии как обычно.',
          },
          explicacion: {
            excelente:
              'Диск в очень хорошем состоянии: Windows не видит проблем, признаков износа нет.',
            buena:
              'Диск работает хорошо. Есть обычный износ от использования, но ничего тревожного.',
            regular:
              'У диска есть предупреждения (износ, температура или ошибки). Он ещё работает, но за ним стоит следить.',
            mala: 'У диска серьёзные признаки неисправности. Он может отказать в любой момент.',
            noDisponible:
              'Windows не предоставил достаточно данных для оценки этого диска. Можно попробовать чтение с правами администратора.',
          },
          niveles: {
            excelente: 'Отличное',
            buena: 'Хорошее',
            regular: 'Удовлетворительное',
            mala: 'Плохое',
            noDisponible: 'Недоступно',
          },
          salud: 'Состояние',
          rendimiento: 'Производительность',
          estimado: 'Оценка',
          tiempoEncendido: 'Время работы (дни)',
          escrito: 'Всего записано данных',
          escritoMotivo:
            'Windows не выдаёт это значение без полноценной программы чтения S.M.A.R.T. Этот инструмент ничего не устанавливает и не запрашивает дополнительных разрешений для этого.',
          vidaRestante: 'Оценка оставшегося ресурса (лет)',
          vidaAgotada: 'Исчерпана',
          vidaSinBase: 'Пока оценить нельзя: измеренный износ равен 0 % или не хватает данных.',
          vidaHdd: 'Не применимо: жёсткий диск не сообщает об износе.',
          vidaUsada: 'Израсходованный ресурс',
          estimacion:
            'Состояние и производительность — приблизительные оценки по данным Windows (статус, температура, ошибки и износ). Это не значения производителя и не тест скорости.',
          rendimientoSin: 'Без показаний температуры и ошибок оценить нечего.',
          atributos: 'Атрибуты, которые даёт Windows (типа S.M.A.R.T.)',
          colAtributo: 'Атрибут',
          colValor: 'Значение',
          colEstado: 'Статус',
        },
        titulo: 'Состояние дисков',
        intro:
          'Состояние каждого диска по данным Windows, без установки чего-либо. Только чтение: на дисках ничего не изменяется.',
        actualizar: 'Обновить',
        leerAdmin: 'Прочитать с правами администратора',
        leerAdminAyuda:
          'Windows запросит ваше разрешение (UAC) только при нажатии этой кнопки. Читаются только данные, и это никогда не происходит само.',
        sinDiscos: 'Windows не сообщила ни об одном физическом диске.',
        numeroDisco: 'Диск {n}',
        unidades: 'Тома: {u}',
        sinUnidades: 'Без буквы тома',
        datosWolf: 'Данные WolfCore Dev',
        proyectos: 'Проекты',
        tipoDesconocido: 'Тип не указан',
        veredictos: {
          bien: 'Хорошо',
          atencion: 'Внимание',
          critico: 'Критично',
          no_disponible: 'Недоступно',
        },
        motivos: {
          estado_warning: 'Windows сообщает состояние «Warning» (предупреждение).',
          estado_unhealthy: 'Windows сообщает состояние «Unhealthy» (неисправен).',
          estado_operacional: 'Рабочее состояние указывает на сбой ({estado}).',
          errores_sin_corregir:
            'Есть неисправленные ошибки (чтение: {lectura}, запись: {escritura}).',
          prediccion_fallo: 'Диск предсказывает сбой (SMART).',
          desgaste: 'Износ {desgaste} % (порог: {umbral} %).',
          temperatura: 'Температура {temperatura} °C (предел: {limite} °C).',
          errores_corregidos_suben:
            'Число исправленных ошибок чтения выросло с предыдущего считывания (всего {cantidad}).',
        },
        contadores: {
          temperatura: 'Температура',
          desgaste: 'Износ',
          lecturaCorregidos: 'Исправленные ошибки чтения',
          lecturaNoCorregidos: 'Неисправленные ошибки чтения',
          escrituraCorregidos: 'Исправленные ошибки записи',
          escrituraNoCorregidos: 'Неисправленные ошибки записи',
          horas: 'Часы работы',
          prediccion: 'Прогноз сбоя',
        },
        noDisponible: 'Недоступно',
        noDisponibleMotivo: 'Недоступно ({motivo})',
        motivoSin: {
          admin: 'требуются права администратора',
          bus: 'этот тип подключения (USB или RAID) не предоставляет счётчики',
          no_soportado: 'диск или его контроллер их не поддерживает',
          no_leidos: 'Windows не вернула значений',
        },
        prediccionSin: {
          sin_acceso: 'требуются права администратора',
          no_disponible: 'этот компьютер её не предоставляет',
        },
        prediccionSinFallo: 'Сбой не ожидается',
        prediccionFallo: 'Ожидается сбой',
        bienSoloEstado: 'Хорошо (только состояние, которое сообщает Windows)',
        noAplicaHdd: 'Не применимо (HDD)',
        ultimoDatoAdmin: 'Последние данные с правами администратора: {fecha}',
        ultimoDatoContadores: 'Последние данные счётчиков: {fecha}',
        horasValor: '{n} ч',
        criterios: {
          titulo: 'Как определяется оценка?',
          critico:
            'Критично: Windows сообщает состояние Warning или Unhealthy либо рабочий сбой, есть неисправленные ошибки или диск предсказывает сбой.',
          atencion:
            'Внимание: износ {desgaste} % и выше, температура выше максимума производителя (если он не указан, {ssd} °C и выше у SSD и NVMe, {hdd} °C и выше у жёстких дисков) или рост исправленных ошибок чтения по сравнению с предыдущим считыванием.',
          bien: 'Хорошо: состояние Healthy и ничего из перечисленного выше.',
          noDisponible: 'Недоступно: Windows не предоставила достаточно данных об этом диске.',
        },
        leidoAdmin: 'Данные прочитаны с правами администратора.',
        requiereAdminAviso:
          'Для некоторых данных требуются права администратора. Вы можете прочитать их кнопкой выше: Windows запросит разрешение только тогда.',
        nota: 'Это считывание — ориентир, а не гарантия: хороший признак не исключает сбоя. Храните резервные копии важного.',
        privacidad: 'Серийные номера и уникальные идентификаторы не считываются и не показываются.',
      },
      eventosDisco: {
        titulo: 'События диска',
        intro: 'Записи журнала System Windows о дисках за последние {dias} дн. Только чтение.',
        actualizar: 'Обновить события',
        copiar: 'Копировать события',
        copiado: 'События скопированы',
        vacio: 'За последние {dias} дн. событий диска нет.',
        sinDisco: 'Диск не указан',
        disco: 'Диск {n}',
        unidad: 'Том {u}',
        gravedad: {
          info: 'Сведения',
          aviso: 'Предупреждение',
          critico: 'Критично',
        },
        explicaciones: {
          disco_7: 'На диске есть повреждённый блок.',
          disco_11: 'Контроллер обнаружил ошибку на диске.',
          disco_51: 'На диске произошла ошибка во время операции подкачки.',
          disco_52: 'Диск предсказывает, что скоро выйдет из строя.',
          disco_55: 'Обнаружено повреждение файловой системы тома.',
          disco_129: 'Windows пришлось сбросить контроллер диска, так как он не отвечал.',
          disco_98: 'Windows проверила том: он в исправном состоянии.',
          disco_140:
            'Системе не удалось записать данные в журнал транзакций тома; возможно повреждение данных.',
          disco_153: 'Операция с диском завершилась неудачей и была повторена.',
          disco_157: 'Диск был неожиданно отключён.',
        },
        tope: 'Показывается не более {n} событий.',
        cabeceraCopia: 'События диска (последние {dias} дн.)',
      },
      equipo: {
        titulo: 'Мой компьютер',
        copiarResumen: 'Скопировать сводку',
        resumenCopiado: 'Сводка скопирована',
        privacidad: 'В сводке нет серийных номеров и уникальных идентификаторов.',
        desconocido: 'неизвестно',
        sinGpu: 'Не обнаружена',
        so: 'Операционная система',
        cpu: 'Процессор',
        ram: 'Оперативная память',
        gpu: 'Видеокарта',
        placa: 'Материнская плата',
        disco: 'Диск {u}',
        compilacion: 'сборка {n}',
        nucleosHilos: 'ядер: {n}, потоков: {h}',
        ramDetalle: 'всего {total}, свободно {libre}',
        vram: '{v} видеопамяти',
        discoDetalle: 'свободно {libre} из {total}',
        ssd: 'SSD',
        hdd: 'HDD',
        resumenTitulo: 'Сводка о компьютере · WolfCore Dev {v}',
        resumenTituloSinVersion: 'Сводка о компьютере · WolfCore Dev',
      },
    },
    infoArchivo: {
      tipos: {
        excel: 'Электронная таблица',
        word: 'Текстовый документ',
        powerpoint: 'Презентация',
        pdf: 'Документ PDF',
        imagen: 'Изображение',
        audio: 'Аудио',
        video: 'Видео',
        comprimido: 'Архив',
        codigo: 'Код',
        texto: 'Текст',
        ejecutable: 'Программа или скрипт',
        basedatos: 'База данных',
        carpeta: 'Папка',
        otro: 'Файл',
      },
      cambiar: 'Выбрать другой файл',
      sueltaOtro: 'Или перетащите сюда другой файл или папку.',
      zona: 'Перетащите сюда файл или папку, чтобы увидеть сведения о них. Данные только читаются, ничего не изменяется.',
      soltarEnVentana: 'Отпустите, чтобы увидеть сведения',
      ruta: 'Путь',
      mime: 'Тип MIME',
      creado: 'Создан',
      accedido: 'Последний доступ',
      atributos: 'Атрибуты',
      soloLectura: 'Только чтение',
      oculto: 'Скрытый',
      ninguno: 'Нет',
      dimensiones: 'Размеры',
      sensible: 'Конфиденциальный файл: показаны его сведения, но никогда не содержимое.',
      esArchivo: 'Файл',
      esCarpeta: 'Папка',
      tamanoTotal: 'Общий размер',
      archivos: 'Файлы',
      carpetas: 'Вложенные папки',
      analizando: 'Анализ папки…',
      cancelar: 'Отмена',
      cancelado: 'Анализ отменён.',
      abrirDisco: 'Открыть в разделе «Использование диска»',
      incompleto:
        'Некоторые элементы не учтены: ссылки, запрещённый доступ или слишком большие папки.',
      raizUnidadTitulo: 'Проанализировать весь диск?',
      raizUnidadTexto:
        'Вы собираетесь проанализировать {ruta} — диск целиком. Это может занять много времени, так как просматривается всё содержимое. Продолжить?',
      raizUnidadAnalizar: 'Анализировать',
    },
    chmod: {
      permisos: 'Права доступа',
      propietario: 'Владелец',
      grupo: 'Группа',
      otros: 'Остальные',
      leer: 'Чтение (r)',
      escribir: 'Запись (w)',
      ejecutar: 'Выполнение (x)',
      especiales: 'Специальные биты',
      setuid: 'setuid: запускается с правами владельца',
      setgid:
        'setgid: запускается с правами группы; для папки всё, что создаётся внутри, наследует группу',
      sticky: 'sticky: в папке удалять может только владелец',
      habituales: 'Частые значения',
      octal: 'Восьмеричный',
      simbolico: 'Символьный',
      octalInvalido: 'Введите 3 или 4 цифры от 0 до 7 (например, 755).',
      simbolicoInvalido: 'Введите 9 символов, например rwxr-xr-x.',
      ejemplo: 'Пример',
      archivo: 'Имя файла',
      archivoPorDefecto: 'файл',
      nota: 'В Windows не применяется; нужно для серверов Linux и macOS.',
      avisoOtros:
        'Любой пользователь сервера сможет его изменить: не давайте право записи группе «остальные».',
    },
    lista: {
      regionSimulada: {
        nombre: 'Имитация региона',
        descripcion:
          'Chrome или Edge с другим языком, часовым поясом и местоположением во временном профиле.',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Дистрибутивы Linux и терминал внутри них.',
      },
      edicionWindows: {
        nombre: 'Из Home в Pro',
        descripcion: 'Выпуск Windows и официальное руководство по переходу на Pro.',
      },
      ohMyPosh: {
        nombre: 'Oh My Posh',
        descripcion:
          'Приглашение PowerShell с предпросмотром, копией и собственным блоком в вашем профиле.',
      },
      chmod: {
        nombre: 'Права chmod',
        descripcion: 'Флажки, восьмеричная и символьная запись, для серверов Linux и macOS.',
      },
      clienteHttp: {
        nombre: 'HTTP-клиент',
        descripcion: 'Пробуйте API: запросы, окружения, коллекции и история.',
      },
      captura: {
        nombre: 'Захват экрана',
        descripcion: 'Область, окно или весь экран с быстрым редактором.',
      },
      guiaTuneles: {
        nombre: 'Руководство по туннелям',
        descripcion: 'Cloudflare и ngrok шаг за шагом, с командами для копирования.',
      },
      guiaHttp: {
        nombre: 'Руководство по HTTP',
        descripcion: 'Коды состояния и методы, с поиском и примерами.',
      },
      guiaGit: {
        nombre: 'Руководство по Git и GitHub',
        descripcion: 'Команды и рабочие процессы, с лабораторией для безопасной практики.',
      },
      limpiezaDisco: {
        nombre: 'Очистка диска',
        descripcion:
          'Анализ и удаление временных файлов и восстановимых кэшей с предпросмотром и подтверждением.',
      },
      editor: {
        nombre: 'Редактор кода',
        descripcion:
          'Редактирование текстовых файлов с подсветкой, резервной копией и подтверждаемым сохранением.',
      },
      compartir: {
        nombre: 'Поделиться папкой или файлом',
        descripcion:
          'Публикация папки или файла в интернете по временной ссылке, только для чтения.',
      },
      miRed: {
        nombre: 'Моя сеть',
        descripcion:
          'Папки, которые открывает этот компьютер, устройства локальной сети и тест скорости. Без удалённого управления.',
      },
      usoDisco: {
        nombre: 'Использование диска',
        descripcion:
          'Что занимает место на диске или в папке: дерево, самые большие файлы и папки, по расширениям.',
      },
      diffCarpetas: {
        nombre: 'Сравнение папок',
        descripcion:
          'Сравнивает две папки: только в одной, только в другой и отличающиеся, с различиями по каждому файлу.',
      },
      grabarPantalla: {
        nombre: 'Запись экрана',
        descripcion: 'Открывает программу записи, которая уже есть в вашей системе.',
      },
    },
    secciones: {
      codigo: 'Код',
      red: 'Сеть',
      seguridad: 'Безопасность',
      archivos: 'Файлы и медиа',
      sistema: 'Система',
    },
    tarjetas: {
      comparar: {
        nombre: 'Сравнение',
        descripcion: 'Тексты и папки: различия рядом.',
      },
      qr: {
        nombre: 'QR',
        descripcion:
          'Из текста или ссылки, а также чтобы другие могли подключиться к вашему Wi-Fi.',
      },
      guias: {
        nombre: 'Руководства',
        descripcion: 'HTTP, туннели и Git, с примерами и командами для копирования.',
      },
    },
    pestanas: {
      diff: 'Тексты',
      diffCarpetas: 'Папки',
      qr: 'QR',
      qrWifi: 'Wi-Fi',
      guiaHttp: 'HTTP',
      guiaTuneles: 'Туннели',
      guiaGit: 'Git',
    },
    grabar: {
      ayuda:
        'В WolfCore Dev нет собственной программы записи: он открывает ту, что уже есть в вашей системе. Видео сохраняется там, куда его сохраняет этот инструмент.',
      abrir: 'Открыть программу записи',
      abierta: 'Открыто «Ножницы». Выберите область экрана и нажмите «Начать».',
      noSePudo:
        'Не удалось открыть «Ножницы» отсюда. Воспользуйтесь одним из сочетаний клавиш из руководства.',
      guiaTitulo: 'Как записывать в вашей системе',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Нажмите Win + Shift + R, чтобы записывать через «Ножницы».',
            'Если «Ножницы» не обновлены, нажмите Win + Alt + R, чтобы записывать через игровую панель Xbox.',
            'Остановите запись кнопкой на панели, которая появится вверху.',
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'Нажмите Cmd + Shift + 5, чтобы открыть панель захвата.',
            'Выберите запись всего экрана или выбранной части.',
            'Нажмите «Запись», а чтобы закончить — кнопку остановки в строке меню.',
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            'В каждом окружении рабочего стола есть программа записи: в GNOME — Ctrl + Alt + Shift + R, в KDE — Spectacle.',
            'Если её нет, установите OBS Studio или SimpleScreenRecorder из менеджера пакетов.',
          ],
        },
      },
    },
    errores: {
      regex: (detalle: string | null) =>
        detalle ? `Недопустимое выражение: ${detalle}` : 'Недопустимое выражение.',
      regexDetalle: {
        corchete: 'не закрыта скобка «[».',
        parentesis: 'не закрыта скобка «(».',
        parentesisSobra: 'у закрывающей скобки «)» нет открывающей.',
        nadaQueRepetir: 'у квантификатора («*», «+», «?» или «{}») нечего повторять.',
        barraAlFinal: 'шаблон не может заканчиваться обратной косой чертой.',
        rangoInvertido: 'диапазон в классе символов перевёрнут (например, «z-a»).',
        cuantificador: 'квантификатор «{}» неполный или его числа перепутаны.',
        grupo: 'недопустимо имя или вид группы.',
        escape: 'недопустима escape-последовательность с обратной косой чертой.',
      },
    },
    busqueda: {
      excluir: 'Также пропускать (через запятую)',
      incluirPesadas: 'Включать тяжёлые папки (node_modules, vendor, .git…)',
      contexto: 'Строки контекста',
      grupoNombres: (n: number) => `По имени (${n})`,
      grupoContenido: (n: number) => `По содержимому (${n})`,
      carpeta: 'папка',
      listaAria: 'Результаты поиска',
      atajos: '↑ ↓ — перемещение, Enter — открыть в редакторе, Esc — отмена или возврат к тексту.',
      sensible: (n: number) =>
        `Конфиденциальный файл: совпадение в строке ${n} (содержимое не показывается).`,
      mostrarMas: (n: number) => `Показать ещё ${n}`,
      linea: (n: number) => `строка ${n}`,
      sinGrupo: 'В этой группе нет результатов.',
      topeBytes: 'Достигнут предел чтения: сузьте поиск.',
    },
    compartir: {
      explicacionResumen: 'Публикует папку или файл в интернете: только чтение и временная ссылка',
      explicacion:
        'Публикует папку или файл с этого компьютера в интернете по временной ссылке. Только для чтения: любой, у кого есть ссылка, может просматривать и скачивать, но не загружать и не изменять. В ссылке есть секретный код, она истекает в выбранное вами время и закрывается при выходе из WolfCore Dev. Файлы .env, ключи, папка .git и сайты с реальными данными никогда не публикуются.',
      eleccion: 'Что опубликовать',
      elegirCarpeta: 'Выбрать папку…',
      elegirArchivo: 'Выбрать файл…',
      elegido: 'Выбрано',
      duracion: 'Прекратить доступ через',
      duraciones: {
        m15: '15 минут',
        h1: '1 час',
        h4: '4 часа',
      },
      tunel: 'Туннель',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare (быстрый, без аккаунта)',
        ngrok: 'ngrok (с вашим токеном)',
      },
      ngrokSinToken:
        'ngrok нужен ваш токен: сохраните его в параметрах туннеля какого-нибудь сайта.',
      compartir: 'Поделиться…',
      sinFtp: 'FTP не публикуется через туннель: он не зашифрован, а туннель передаёт только HTTP.',
      vacio: {
        titulo: 'Ничего не опубликовано',
        texto:
          'Выберите папку или файл, чтобы получить временную публичную ссылку. Ничего не публикуется, пока вы не подтвердите.',
      },
      grandes:
        'Текстовые файлы или файлы неизвестного типа размером более 8 МБ не публикуются, так как их нельзя проверить полностью; изображения, аудио, видео и пакеты (zip, 7z, gz, pdf) публикуются. В списке они отмечены.',
      comprimidos:
        'Сжатый файл (.zip, .7z, .gz) публикуется как есть, без просмотра содержимого: если в нём есть файл .env или ключи, они будут опубликованы.',
      confirmar: {
        titulo: 'Опубликовать в интернете',
        pregunta: 'Опубликовать это в интернете?',
        rutaReal: 'Реальный путь (ссылки разрешены)',
        ruta: 'Точный путь',
        aviso: (dur: string) =>
          `Это будет общедоступно в интернете в течение ${dur} с момента, когда ссылка будет готова. Любой, у кого есть ссылка, сможет просматривать и скачивать опубликованное.`,
        boton: 'Опубликовать в интернете',
      },
      abriendo: 'Открытие туннеля…',
      activa: 'Доступно',
      enlace: 'Публичная ссылка',
      copiar: 'Копировать ссылку',
      qr: 'QR-код ссылки',
      vence: (hasta: string, restan: string) => `Истекает в ${hasta} (${restan})`,
      restan: (min: number) => (min <= 1 ? 'меньше 1 минуты' : `${min} мин`),
      dejar: 'Прекратить доступ',
      fin: {
        vencio: 'Время истекло: сервер и туннель закрыты.',
        tunel: 'Туннель закрылся, и доступ прекращён.',
      },
      registro: {
        titulo: 'Обращения',
        ayuda:
          'Последние 200, только в памяти. В них никогда не показывается секретный код ссылки.',
        vacioTitulo: 'Обращений пока нет',
        vacioTexto: 'Каждый раз, когда кто-то откроет ссылку, это появится здесь.',
        col: {
          hora: 'Время',
          ip: 'IP',
          ruta: 'Путь',
          codigo: 'Код',
        },
        sinPermiso: '(без верного кода)',
      },
    },
    miRed: {
      explicacionResumen:
        'Просматривайте сеть, не управляя ни одним компьютером: только чтение и запросы',
      explicacion:
        'Просматривайте свою сеть, не управляя ни одним устройством: папки, которые открывает этот компьютер, устройства локальной сети и тест скорости. Приложение только читает и запрашивает данные: удалённого управления, удалённого рабочего стола и выполнения на других устройствах нет.',
      carpetas: {
        titulo: 'Общие папки этого компьютера',
        ayuda:
          'То, что другие устройства сети могут открыть на этом компьютере. Административные ресурсы Windows (C$, ADMIN$, IPC$) скрыты, и удалить их отсюда нельзя.',
        mostrarAdministrativas: 'Показать административные ресурсы',
        administrativa: 'Административный',
        col: {
          nombre: 'Имя',
          ruta: 'Папка',
          descripcion: 'Описание',
          usuarios: 'Подключения',
          acciones: 'Действия',
        },
        dejar: 'Закрыть общий доступ',
        vacioTitulo: 'Нет общих папок',
        vacioTexto: 'Ни одна папка этого компьютера не открыта для общего доступа в сети.',
        confirmar: {
          titulo: 'Закрыть общий доступ к папке',
          pregunta: (nombre: string) => `Закрыть общий доступ к «${nombre}»?`,
          efecto:
            'Другие устройства больше не увидят эту папку. Её файлы не удаляются и не перемещаются.',
          uac: 'Требуются права администратора: Windows покажет запрос контроля учётных записей (UAC), который вам нужно принять. Если вы отмените его или не ответите вовремя, ничего не изменится.',
          entiendo:
            'Я понимаю, что будут запрошены права администратора и что общий доступ к папке будет закрыт.',
          boton: 'Продолжить',
        },
        resultado: {
          quitada: (nombre: string) => `Общий доступ к «${nombre}» закрыт.`,
          cancelado: 'Запрос Windows отменён: ничего не изменено.',
          tiempo: 'Время на подтверждение запроса Windows истекло: ничего не изменено.',
        },
      },
      equipos: {
        titulo: 'Устройства локальной сети',
        ayuda:
          'Чтение использует ARP-таблицу этого компьютера (устройства, с которыми он уже обменивался данными): оно мгновенное и ничего не отправляет в сеть.',
        leer: 'Прочитать сеть',
        redActiva: 'Активная сеть',
        perfil: {
          privado: 'частная сеть',
          publico: 'общедоступная сеть',
          dominio: 'доменная сеть',
          desconocido: 'профиль неизвестен',
        },
        publica:
          'В общедоступных сетях другие устройства не просматриваются. Чтобы сделать сеть частной в Windows: Параметры › Сеть и Интернет › Свойства › Профиль сети.',
        tunel: 'Активная сеть — это VPN или туннель, поэтому другие устройства не просматриваются.',
        ipEsteEquipo: 'IP этого устройства',
        perfilDesconocido:
          'Не удалось определить, частная сеть или общедоступная, поэтому другие устройства не просматриваются.',
        sinRed: 'Нет активной частной сети для просмотра.',
        escanear: 'Найти устройства',
        progreso: (hechos: number, total: number) => `Проверено адресов: ${hechos} из ${total}…`,
        escaneoListo: (cantidad: number, red: string) =>
          `Поиск в ${red} завершён: устройств в списке — ${cantidad}.`,
        escaneoCancelado: (hechos: number, total: number) =>
          `Поиск отменён после проверки адресов: ${hechos} из ${total}.`,
        vacioTitulo: 'Нет устройств для показа',
        vacioTexto:
          'Нажмите «Прочитать сеть», чтобы увидеть устройства, которые этот компьютер уже знает, ничего не отправляя в сеть. Если вы уже это сделали, попробуйте «Найти устройства».',
        col: {
          ip: 'IP-адрес',
          nombre: 'Имя',
          mac: 'MAC',
          fabricante: 'Производитель',
          ping: 'Последний пинг',
        },
        ping: 'Пинг',
        verCarpetas: 'Показать папки',
        confirmar: {
          titulo: 'Поиск устройств в вашей сети',
          texto: (red: string, cantidad: number) =>
            `На каждый из ${cantidad} адресов в ${red} будет отправлен пинг — по очереди и с ограничением скорости, чтобы найти устройства.`,
          adaptador: (nombre: string) => `Сетевой адаптер: ${nombre}.`,
          limites:
            'Просматривается только ваша активная частная сеть (не более 254 адресов). Порты не проверяются, доступ к устройствам не выполняется. Вы можете отменить в любой момент.',
          boton: 'Найти устройства',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `Ответов: ${recibidos} из ${enviados} · среднее ${media} мс`,
        sinRespuesta: (enviados: number) => `0 из ${enviados} · нет ответа`,
      },
      recursos: {
        titulo: (ip: string) => `Общие папки ${ip}`,
        vacio: 'Это устройство не открывает видимых папок.',
        ayuda:
          'Они открываются в Проводнике. Если устройство запрашивает имя пользователя и пароль, их запрашивает Windows, а не это приложение.',
        abrir: 'Открыть',
        fallo: {
          denegado: 'Устройство не показывает свои папки без учётных данных.',
          inaccesible: 'Не удалось подключиться к устройству.',
          error: 'Не удалось запросить папки этого устройства.',
        },
      },
      velocidad: {
        titulo: 'Тест скорости',
        ayuda: (mb: number) =>
          `Измеряет задержку, скорость загрузки и отдачи вашего интернет-соединения. Расходует около ${mb} МБ данных.`,
        medir: 'Измерить скорость',
        fases: {
          latencia: 'Измерение задержки…',
          bajada: 'Измерение скорости загрузки…',
          subida: 'Измерение скорости отдачи…',
        },
        latencia: 'Задержка',
        bajada: 'Загрузка',
        subida: 'Отдача',
        cancelada: 'Измерение отменено: показано то, что успели измерить.',
        incompleta: 'Одно из измерений достигло предельного времени: это значение приблизительное.',
        confirmar: {
          titulo: 'Измерить скорость',
          texto: (bajada: number, subida: number, total: number) =>
            `Будет загружено около ${bajada} МБ и отправлено около ${subida} МБ в Cloudflare (speed.cloudflare.com): всего около ${total} МБ данных. Если у вас ограниченный трафик, учтите этот расход.`,
          privacidad:
            'Никакие ваши данные не отправляются: отправляются только нули. Вы можете отменить в любой момент.',
          boton: 'Измерить',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          'Каждый блок — это папка или файл, а его площадь пропорциональна занимаемому месту. Нажмите на папку, чтобы войти в неё, а чтобы вернуться, используйте «Выше на уровень» или путь сверху. Цвета показывают тип файла.',
        subir: 'Выше на уровень',
        entrar: 'Войти в эту папку',
        camino: 'Где вы находитесь',
        sinBloques: 'Здесь нечего рисовать: папка пуста или всё в ней очень маленькое.',
        tipos: 'Цвета по типам файлов',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre}: ${tamano} (${delActual} текущей папки, ${deTotal} от общего объёма)`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen: 'Что занимает место: читает только имена и размеры, ничего не меняет',
      explicacion:
        'Показывает, что занимает место на диске или в папке. Читает только имена и размеры (никогда не содержимое), не переходит по ссылкам и точкам соединения и работает в отдельном процессе. Ничего не удаляет, не перемещает и не изменяет.',
      unidades: 'Диски',
      unidad: (ruta: string, etiqueta: string) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre: string, total: string) => `свободно ${libre} из ${total}`,
      sinUnidades: 'Не удалось прочитать список дисков. Вы можете выбрать папку.',
      elegirCarpeta: 'Выбрать папку…',
      analizando: 'Анализ…',
      leyendo: 'Чтение',
      progreso: (archivos: string, carpetas: string, bytes: string) =>
        `файлов: ${archivos} · папок: ${carpetas} · ${bytes}`,
      cancelar: 'Отмена',
      cancelado: 'Анализ отменён.',
      resumen: (total: string, archivos: string, carpetas: string) =>
        `${total}; файлов: ${archivos}, папок: ${carpetas}`,
      duracion: (segundos: string) => `Заняло ${segundos} с.`,
      vistas: {
        mapa: 'Карта',
        circular: 'Круговая',
        arbol: 'Дерево',
        carpetas: 'Папки',
        archivos: 'Файлы',
        extensiones: 'Расширения',
      },
      arbolAyuda:
        'Отсортировано по размеру. Показаны только папки и файлы, которые весят не менее 0,5 % от общего объёма; остальное суммируется в «Прочее».',
      carpetasAyuda:
        '50 папок с наибольшим собственным весом: сколько весят файлы, лежащие непосредственно в них, без учёта вложенных папок.',
      archivosAyuda: '50 самых больших файлов.',
      extensionesAyuda:
        '20 расширений, занимающих больше всего места; остальные попадают в «Прочие расширения».',
      col: {
        tipo: 'Тип',
        uso: 'Занято',
        nombre: 'Имя',
        tamano: 'Размер',
        porcentaje: 'От общего',
        archivos: 'Файлы',
        ruta: 'Путь',
        extension: 'Расширение',
      },
      otros: (n: string) => `Прочее (мелких файлов: ${n})`,
      sinExtension: '(без расширения)',
      otrasExtensiones: 'Прочие расширения',
      expandir: (nombre: string) => `Развернуть ${nombre}`,
      contraer: (nombre: string) => `Свернуть ${nombre}`,
      abrir: 'Открыть в проводнике',
      copiar: 'Копировать путь',
      denegada: 'Не удалось прочитать',
      avisos: {
        enlaces: (n: number) =>
          `${plural(n, 'ссылка или точка соединения не отслежена и считается', 'ссылки или точки соединения не отслежены и считаются', 'ссылок или точек соединения не отслежено и считаются')} за 0.`,
        denegados: (n: number) =>
          `${plural(n, 'элемент не удалось прочитать', 'элемента не удалось прочитать', 'элементов не удалось прочитать')} (нет прав или он изменился во время анализа). Без прав администратора некоторые системные папки прочитать нельзя: этот инструмент их не запрашивает.`,
        enlacesDuros: (n: number) =>
          `${plural(n, 'дополнительное имя', 'дополнительных имени', 'дополнительных имён')} файлов с жёсткими ссылками не учтено дважды.`,
        enlacesDurosIncompleto:
          'Жёстких ссылок было так много, что реестр переполнился: в итоге некоторый файл может быть учтён дважды.',
        truncado: 'Достигнута максимальная глубина: некоторые папки не учтены.',
        tamanoLogico:
          'Размеры логические (то, что сообщает каждый файл), а не занятое на диске место: файлы OneDrive «только в сети», сжатые и разреженные файлы могут отличаться.',
        verEnlaces: 'Показать ссылки, по которым не переходили',
      },
      limpieza: {
        titulo: 'Освободить место',
        texto:
          'Этот инструмент только измеряет. Чтобы удалить временные файлы и восстановимые кэши или неиспользуемые версии служб, воспользуйтесь тем, что уже есть:',
        temporales: 'Очистка диска',
        versiones: 'Неиспользуемые версии (Службы)',
      },
      vacio: {
        titulo: 'Анализа пока нет',
        texto: 'Выберите диск или папку, чтобы увидеть, что занимает место. Ничего не изменяется.',
      },
      sinContenido: {
        titulo: 'Нечего считать',
        texto: 'В этой папке нет файлов, которые можно прочитать.',
      },
    },
    diffCarpetas: {
      explicacionResumen: 'Сравнивает две папки, ничего в них не меняя',
      explicacion:
        'Сравнивает две папки, ничего в них не изменяя: что есть только в одной, только в другой и что отличается. Не переходит по ссылкам и работает в отдельном процессе.',
      carpetaA: 'Папка A',
      carpetaB: 'Папка B',
      elegir: 'Выбрать папку',
      sinElegir: 'Не выбрано',
      comparar: 'Сравнить',
      comparando: 'Сравнение…',
      cancelar: 'Отмена',
      cancelada: 'Сравнение отменено.',
      iguales: 'Две папки одинаковы.',
      grupoSoloA: 'Только в A',
      grupoSoloB: 'Только в B',
      grupoDistintos: 'Отличаются',
      grupo: (nombre: string, n: number) => `${nombre} (${n})`,
      vacio: 'Нет',
      resumen: (a: number, b: number, iguales: number) =>
        `A: файлов ${a} · B: файлов ${b} · одинаковых ${iguales}`,
      truncado: 'Достигнут предел (файлы, глубина или размер): список неполный.',
      recortado: (mostrados: number, total: number) =>
        `Файлов больше, чем показано (${mostrados} из ${total}).`,
      sinComparar: (n: number) =>
        `${plural(n, 'большой файл', 'больших файла', 'больших файлов')} с одинаковым размером не сравнивались по содержимому.`,
      omitidos: (n: number) =>
        `${plural(n, 'ссылка, точка соединения или особый элемент пропущены', 'ссылки, точки соединения или особые элементы пропущены', 'ссылок, точек соединения или особых элементов пропущено')}.`,
      motivoTamano: 'разный размер',
      motivoContenido: 'тот же размер, другое содержимое',
      tamano: (a: string, b: string) => `A: ${a} · B: ${b}`,
      elegirArchivo: 'Выберите в списке файл из группы «Отличаются», чтобы увидеть его различия.',
      soloEnUno: (lado: string) => `Этот файл существует только в ${lado}.`,
      cargando: 'Чтение файлов…',
      binario: 'Файлы различаются, но не являются текстовыми: различия не показываются.',
      sensible:
        'Конфиденциальный файл (.env, ключи или реальные данные): он отличается, но его содержимое не показывается. Его можно открыть в редакторе, который запросит усиленное подтверждение.',
      tope: (kb: number) =>
        `Файлы различаются, но превышают ${kb} КБ: текстовые различия не показываются.`,
      demasiadoDistinto: 'Файлы так сильно различаются, что построчные различия не показываются.',
      saltos: {
        lf: 'LF',
        crlf: 'CRLF',
        mixto: 'смешанные окончания строк',
        ninguno: 'без окончаний строк',
      },
      saltosDistintos: (a: string, b: string) => `Окончания строк: в A — ${a}, в B — ${b}.`,
      soloSaltos:
        'Текст строк одинаков: меняются только окончания строк (включая последнее в конце файла) или BOM.',
      resumenArchivo: (agregadas: number, quitadas: number) =>
        `${plural(agregadas, 'строка добавлена', 'строки добавлены', 'строк добавлено')}, ${quitadas} удалено`,
      truncadoArchivo: 'Показаны только первые строки.',
      lineasIguales: (n: number) => `… одинаковых строк: ${n} …`,
      abrirA: 'Открыть A в редакторе',
      abrirB: 'Открыть B в редакторе',
      atajos: '↑ ↓ — перемещение, Enter — посмотреть различия, Esc — отмена.',
      listaAria: (grupo: string) => `Файлы: ${grupo}`,
      detalleAria: 'Различия файлов',
    },
    clienteHttp: {
      mas: 'Ещё',
      pestanas: {
        etiqueta: 'Разделы HTTP-клиента',
        peticion: 'Запрос',
        coleccion: 'Коллекция',
        historial: 'История',
        entornos: 'Окружения',
      },
      entorno: 'Окружение',
      sinEntorno: 'Без окружения',
      metodo: 'Метод',
      url: 'URL',
      urlPlaceholder: 'https://api.example.test/path или {{base}}/path',
      enviar: 'Отправить',
      enviarAtajo: 'Отправить (Ctrl+Enter)',
      cancelar: 'Отмена',
      nueva: 'Новый',
      guardar: 'Сохранить в коллекцию',
      nombre: 'Название',
      nombrePlaceholder: 'Название запроса',
      guardada: 'Запрос сохранён',
      ayudaVariables: 'Используйте {{variable}}, чтобы брать значения из выбранного окружения.',
      secciones: {
        params: 'Параметры',
        cabeceras: 'Заголовки',
        cuerpo: 'Тело',
        auth: 'Аутентификация',
        opciones: 'Параметры запроса',
      },
      par: {
        clave: 'Имя',
        valor: 'Значение',
        agregar: 'Добавить строку',
        quitar: 'Удалить строку',
        activa: 'Строка включена',
        falta: 'Секрет отсутствует: введите его, чтобы можно было отправить.',
      },
      cuerpo: {
        tipo: 'Тип тела',
        ninguno: 'Нет',
        json: 'JSON',
        form: 'Форма (urlencoded)',
        multipart: 'Multipart (только текст)',
        raw: 'Сырой текст',
        tipoContenido: 'Content-Type',
        texto: 'Содержимое',
        multipartAyuda: 'Только текстовые поля: файлы с диска не отправляются.',
      },
      auth: {
        tipo: 'Тип',
        ninguna: 'Нет',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'API-ключ',
        token: 'Токен',
        usuario: 'Пользователь',
        clave: 'Пароль',
        nombre: 'Имя заголовка или параметра',
        en: 'Отправлять в',
        cabecera: 'Заголовок',
        query: 'Строка запроса',
        ayuda:
          'Значение хранится в зашифрованном системой виде; коллекция, история и окружения хранят только ссылку на него.',
      },
      secreto: {
        guardado: 'Сохранено (в зашифрованном виде). Введите, чтобы заменить.',
        mostrar: 'Показать',
        ocultar: 'Скрыть',
        quitar: 'Удалить',
        valor: 'Сохранённое значение',
        porNombre: 'Оно будет сохранено в зашифрованном виде, так как имя похоже на секрет.',
      },
      opciones: {
        plazo: 'Тайм-аут (секунды)',
        plazoAyuda: 'От 1 до 120 секунд.',
        ignorarCert: 'Игнорировать ошибки сертификата для этого запроса',
        ignorarAviso:
          'Опасно: соединение больше не проверяется. Действует только для этого запроса и его хоста. Сайты WolfCore .test уже проверяются собственным центром сертификации.',
        limites:
          'Ответ до 10 МБ и не более 10 перенаправлений. Без сохранённых cookie и без системного прокси.',
      },
      respuesta: {
        enviando: 'Отправка…',
        estado: 'Статус',
        tiempo: 'Время',
        tamano: 'Размер',
        cuerpo: 'Тело',
        cabeceras: 'Заголовки',
        redirecciones: 'Перенаправления',
        vacioTitulo: 'Ответа пока нет',
        vacioTexto: 'Введите URL и нажмите «Отправить». Запрос уходит из WolfCore Dev.',
        binario: (bytes: number, tipo: string) =>
          `Двоичные данные, ${bytes} байт, тип ${tipo || 'неизвестен'}.`,
        sinCuerpo: 'У ответа нет тела.',
        truncada: 'Ответ превысил 10 МБ: он обрезан и неполный.',
        parcial: (mostrados: number) => `Показаны первые ${mostrados} символов.`,
        sinRedirecciones: 'Перенаправлений не было.',
        salto: (n: number) => `Переход ${n}`,
        urlFinal: 'Итоговый URL',
        certIgnorado: 'Для этого запроса ошибки сертификата игнорировались.',
        caWolf: 'Проверено центром сертификации WolfCore Dev.',
        copiar: 'Копировать тело',
        copiado: 'Тело скопировано',
        formato: 'Отформатированный JSON',
        crudo: 'Исходный текст',
      },
      curl: {
        copiar: 'Копировать как curl',
        incluir: 'Включить учётные данные',
        incluirAyuda:
          'Если не отмечено, секретные значения выводятся как <secreto>. Если отмечено, команда содержит реальные учётные данные.',
        copiado: 'Команда curl скопирована',
        importar: 'Импорт curl',
        importarTitulo: 'Импорт команды curl',
        importarAyuda:
          'Вставьте команду curl. Она читается только как текст: ничего не выполняется. Учётные данные попадают в зашифрованное хранилище.',
        importarPlaceholder:
          "curl -X POST https://api.example.test/path -H 'Accept: application/json'",
        importarBoton: 'Импортировать',
        importada: 'Запрос импортирован в коллекцию',
        avisos: {
          opcion_ignorada: (d: string) => `Параметр проигнорирован: ${d}`,
          archivo_ignorado: (d: string) => `Файлы на диске не читаются: ${d}`,
          inseguro_ignorado:
            '-k/--insecure проигнорирован. Если он нужен, включите вручную «Игнорировать ошибки сертификата».',
          comando_cortado:
            'Всё, что следует после оператора оболочки (|, ;, &, >), проигнорировано.',
          sin_evaluar:
            'В тексте были $(…), обратные кавычки или переменные оболочки: они не вычисляются и остаются текстом.',
          url_sin_esquema: 'В URL не было схемы: использован http://.',
          varias_urls: (d: string) => `Лишний аргумент проигнорирован: ${d}`,
          cabecera_invalida: (d: string) => `Недопустимый заголовок проигнорирован: ${d}`,
          secretos_guardados:
            'Импортированные учётные данные сохранены в зашифрованном виде; коллекция хранит только ссылку на них.',
        },
      },
      coleccion: {
        vacioTitulo: 'Коллекция пуста',
        vacioTexto: 'Сохраните запрос или импортируйте команду curl, чтобы он был под рукой.',
        abrir: 'Открыть',
        borrar: 'Удалить',
        borrada: 'Запрос удалён',
      },
      historial: {
        vacioTitulo: 'Истории нет',
        vacioTexto:
          'Здесь остаются последние 100 запросов без учётных данных: конфиденциальные заголовки показываются как ***.',
        abrir: 'Открыть',
        limpiar: 'Очистить историю',
        sinRespuesta: 'Нет ответа',
      },
      entornos: {
        vacioTitulo: 'Окружений нет',
        vacioTexto:
          'Окружение задаёт переменные, такие как {{base}} или {{token}}. Помеченные как секретные хранятся в зашифрованном виде.',
        nuevo: 'Новое окружение',
        nombre: 'Название окружения',
        variable: 'Переменная',
        valor: 'Значение',
        secreta: 'Секрет',
        agregar: 'Добавить переменную',
        quitar: 'Удалить переменную',
        guardar: 'Сохранить окружение',
        guardado: 'Окружение сохранено',
        borrar: 'Удалить окружение',
        borrado: 'Окружение удалено',
        usar: 'Использовать это окружение',
        activo: 'Активно',
        sinNombre: 'Введите название окружения.',
      },
    },
    imagenes: {
      accionRedimensionar: 'Изменить размер',
      accionVectorizar: 'Векторизовать в SVG',
      accionMejorar: 'Улучшить с помощью ИИ',
      redimModo: 'Как изменить размер',
      porPixeles: 'В пикселях',
      porPorcentaje: 'В процентах',
      porDpi: 'По DPI',
      anchoPx: 'Ширина (px)',
      altoPx: 'Высота (px)',
      mantener: 'Сохранять пропорции',
      porcentajeEtiqueta: 'Процент',
      dpiOrigen: 'Исходный DPI',
      dpiDestino: 'Целевой DPI',
      sufijoEtiqueta: 'Суффикс копии',
      copiaAviso: (s) =>
        `Рядом с оригиналом сохраняется копия с суффиксом «${s}». Оригинал никогда не изменяется и не перезаписывается; если имя уже занято, добавляется (1).`,
      tamanoResultado: (a, b) => `Результат: ${a}×${b} px`,
      redimensionar: 'Изменить размер',
      redimensionando: 'Изменение размера…',
      elegirLote: 'Выбрать несколько изображений…',
      loteElegidas: (n) => `Выбрано изображений: ${n}`,
      loteProgreso: (h, total) => `Изображение ${h} из ${total}`,
      loteResumen: (ok, mal) =>
        mal === 0
          ? `Готово: создано копий — ${ok}.`
          : `Готово: создано копий — ${ok}, с ошибкой — ${mal}.`,
      detener: 'Остановить',
      copiaCreada: (archivo) => `Копия создана: ${archivo}`,
      midiendo: 'Измеряется скорость этого компьютера…',
      tiempoEstimado: (d) => `Ожидаемое время: ${d}`,
      colores: 'Цвета',
      detalle: 'Детализация',
      detalleBajo: 'Низкая',
      detalleMedio: 'Средняя',
      detalleAlto: 'Высокая',
      vectorizar: 'Векторизовать',
      vectorizando: 'Трассировка…',
      vectorAviso:
        'Перед трассировкой изображение уменьшается до 1200 px по большей стороне. Хорошо подходит для логотипов, рисунков и снимков экрана с малым числом цветов; фотография получится неточной, а файл — тяжёлым.',
      trazados: (n) => `Контуров: ${n}`,
      guardarSvg: 'Сохранить SVG',
      errorVectorizar:
        'Не удалось векторизовать это изображение (возможно, в нём слишком много деталей).',
      sufijoVectorizada: '-vector',
      mejoraFactor: 'Коэффициент',
      mejoraTipo: 'Тип изображения',
      tipoFoto: 'Фото',
      tipoDibujo: 'Рисунок',
      mejoraConIa: (gpu) =>
        `ИИ будет работать на вашей видеокарте (${gpu}). Ничего не покидает этот компьютер.`,
      avisoNoInstalada:
        'Программа улучшения с помощью ИИ не установлена. Пока используется классический метод (Lanczos): он увеличивает изображение, но это НЕ ИИ и он не придумывает новых деталей.',
      avisoSinGpu:
        'Видеокарта, совместимая с Vulkan, не найдена. Используется классический метод (Lanczos): он увеличивает изображение, но это НЕ ИИ и он не придумывает новых деталей.',
      avisoAlterada:
        'Программа улучшения изменилась после установки и не используется. Применяется классический метод (Lanczos): он увеличивает изображение, но это НЕ ИИ.',
      mejoraDescarga:
        'Необязательная загрузка официальной программы (релиз проекта на GitHub) с проверкой отпечатка SHA-256. Она занимает несколько МБ, а ваши изображения не покидают компьютер.',
      instalarMejora: 'Установить программу улучшения',
      instalandoMejora: 'Установка…',
      mejoraHonesta:
        'ИИ добавляет правдоподобные детали, но не восстанавливает то, чего не было на изображении. В мелком тексте и на лицах он может выдумывать черты: проверьте результат.',
      mejorar: 'Улучшить',
      mejorando: 'Улучшение…',
      cancelarMejora: 'Отмена',
      mejoraCancelada: 'Улучшение отменено.',
      resultadoIa: (s) => `Улучшено с помощью ИИ за ${s} с.`,
      resultadoClasico: 'Увеличено классическим методом (Lanczos). Это не ИИ.',
      sufijoMejorada: '-enhanced',
      nombreCaptura: 'screenshot',
    },
  },
  doctor: {
    revisandoLento: (s: number) =>
      `Проверка идёт уже ${s} с. Брандмауэр и антивирус могут занимать до 15 секунд.`,
    perfilesFirewall: {
      Private: 'частный',
      Public: 'общедоступный',
      Domain: 'доменный',
      Any: 'любой',
    },
    revisiones: {
      virtualizacion: 'Изолированная среда',
      discos: 'Состояние дисков',
    },
    evidencias: {
      proceso_aislado: 'Пакет: {paquete}',
      copia_aislada: 'Изолированная копия: {ruta}',
      disco_modelo: '{modelo} (диск {numero})',
      disco_estado: 'Windows сообщает состояние {estado}.',
      disco_operacional: 'Рабочее состояние: {estado}.',
      disco_errores: 'Неисправленные ошибки: {lectura} при чтении и {escritura} при записи.',
      disco_prediccion: 'Диск предсказывает сбой (SMART).',
      disco_desgaste: 'Износ {desgaste} % (порог: {umbral} %).',
      disco_temperatura: 'Температура {temperatura} °C (предел: {limite} °C).',
      disco_corregidos: 'Число исправленных ошибок чтения выросло (всего {cantidad}).',
      texto: '{texto}',
      puerto_dueno: 'Порт {puerto}: {proceso} (PID {pid})',
      puerto_dueno_exe: 'Порт {puerto}: {proceso} (PID {pid}) — {ejecutable}',
      rango_reservado: 'Зарезервированный диапазон {desde}-{hasta} (включает {puerto})',
      ca_vencida: 'Срок действия центра сертификации истёк {dias} дн. назад',
      ca_por_vencer: 'Срок действия центра сертификации истекает через {dias} дн.',
      certificado_vencido: 'Срок действия сертификата для {dominio} истёк {dias} дн. назад',
      certificado_por_vencer: 'Срок действия сертификата для {dominio} истекает через {dias} дн.',
      firefox_perfiles: 'Профили Firefox без доверия:',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil} (открыт)',
      firefox_perfil_fuera: '{perfil} (вне папки Firefox)',
      hosts_ilegible: '{ruta}: не удалось прочитать ({motivo})',
      hosts_codificacion: '{ruta}: кодировка {codificacion}',
      hosts_bloques: '{ruta}: блоков WolfCore Dev — {bloques}',
      hosts_sin_cierre: '{ruta}: у блока WolfCore Dev нет закрывающего маркера',
      hosts_faltan: 'Отсутствуют в hosts: {dominios}',
      hosts_solo_lectura: '{ruta}: атрибут «только чтение»',
      path_repetidas: 'Повторяются: {entradas}',
      path_delante: '{entrada} стоит перед инструментами WolfCore Dev и тоже содержит {programa}',
      antivirus_sin_leer:
        'Антивирус активен; не удалось прочитать его исключения (нужны права администратора).',
      antivirus_sin_exclusion:
        'Антивирус активен, и папка данных WolfCore Dev не добавлена в исключения.',
      enlazador_ausente: 'Не найдены инструменты C++ из Visual Studio Build Tools.',
      vcredist_ausente: 'Microsoft Visual C++ 2015-2022 (x64) не установлен.',
      firewall_no_comprobado:
        'Не удалось прочитать правила брандмауэра (возможно, нужны права администратора).',
      firewall_reglas: 'WolfCore Dev: {propias} · Остатки тестов WolfCore: {pruebas}',
      firewall_acotadas: 'Правила, ограниченные локальной сетью:',
      firewall_ajenas: 'Правила других программ:',
      firewall_quitadas: 'Удалённые правила, которые можно восстановить:',
    },
    ver: 'Посмотреть',
    verPuertos: 'Посмотреть порты',
    dialogo: {
      reglas: 'Затронутые правила: снимите отметки с тех, которые не нужно трогать.',
      sinSeleccion: 'Отметьте хотя бы одно правило, чтобы продолжить.',
      reglasNota:
        'Ничего не изменится без вашего подтверждения и разрешения администратора. Если правило изменилось после показа, оно пропускается.',
    },
    reparaciones: {
      firewall:
        'Удалить эти входящие правила брандмауэра по одному и по их точному имени. Сначала копия сохраняется в защищённом разделе реестра HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos, чтобы их можно было создать заново. Правила других программ никогда не затрагиваются.',
      firewall_restaurar:
        'Создать заново отмеченные правила с той же программой, профилем, протоколом, портами и адресами, которые показаны, из защищённой копии (а не из файла в etc/). Этим программам снова будет разрешено принимать сетевые подключения.',
    },
  },
  versiones: {
    soloUltima: 'Composer всегда устанавливается в последней версии.',
    parchePhp: {
      noBorrada: (version: string) =>
        `Не удалось удалить копию ${version} (возможно, файл используется): она по-прежнему занимает место в папке исправлений.`,
      titulo: (rama: string, nueva: string) => `Обновить PHP ${rama} до ${nueva}`,
      tituloVolver: (rama: string) => `PHP ${rama}: вернуться к предыдущей версии`,
      cargando: 'Проверка исправления…',
      fallaPlan: 'Не удалось проверить исправление PHP',
      versiones: (actual: string, nueva: string) => `Текущая версия ${actual}; доступна ${nueva}.`,
      preparaTexto:
        'Оно скачивается с проверенным отпечатком и кладётся рядом. Пока ничего не меняется.',
      preparar: 'Подготовить',
      prepararFallo: 'Не удалось подготовить исправление',
      preparado: (actual: string) =>
        `Исправление подготовлено рядом. Ваши сайты продолжают использовать PHP ${actual}, пока вы не подтвердите переход.`,
      copiaHecha: 'Перед подготовкой обновления сделана копия вашего php.ini и расширений.',
      extensionesCopiadas: (lista: string) =>
        `Сторонние расширения перенесены в исправление: ${lista}.`,
      avisosTitulo: 'Расширения, которые могут не загрузиться',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo} собрано для ${api}, а этот PHP — ${apiPhp}: оно может не загрузиться. Ничего не включается и не отключается само.`,
      sitiosAfectados: (rama: string, n: number) =>
        `Эти сайты используют PHP ${rama} и будут перезапущены: ${n}`,
      sitiosMas: (n: number) => `и ещё ${n}`,
      sinSitios: (rama: string) => `Ни один сайт не использует PHP ${rama}.`,
      enUso: 'PHP используется: он будет остановлен и запущен снова.',
      noEnUso: 'PHP выключен: перезапускать нечего.',
      comprobacion:
        'Перед переходом проверяется, что не работает ни один php.exe или php-cgi.exe этой версии, даже из проекта; если что-то работает, ничего не меняется.',
      unaAnterior: (version: string) =>
        `Хранится только одна предыдущая версия: при переходе копия ${version} удаляется.`,
      cambiar: (nueva: string) => `Перейти на ${nueva}`,
      confirmarCambio: 'Подтвердить переход',
      deshacer:
        'Если что-то пойдёт не так по ходу дела, всё будет отменено, а текущая версия продолжит работать.',
      cambiado: (rama: string, nueva: string) => `PHP ${rama} теперь ${nueva}.`,
      volver: (anterior: string) => `Вернуться к предыдущей версии (${anterior})`,
      confirmarVolver: 'Подтвердить возврат',
      cambioFallo: 'Не удалось сменить PHP',
      seccionTitulo: 'Вернуться к предыдущей версии PHP',
      seccionFila: (rama: string, actual: string) => `PHP ${rama} (текущая ${actual})`,
    },
    avisoMaven:
      'WolfCore Dev запускает Maven напрямую с JDK и из соображений безопасности не читает .mvn/jvm.config и переменную MAVEN_OPTS. Если они нужны вашему проекту, запускайте Maven из терминала.',
    avisoRuby:
      'Ruby устанавливается без Devkit (MSYS2), без изменения вашего PATH и реестра Windows: установщика нет. Gem-пакетам с нативными расширениями без готового бинарного файла нужен Devkit. Это ручной шаг: откройте терминал из проекта и выполните «ridk install» (он устанавливает MSYS2 на ваш компьютер и загружает данные из интернета).',
    avisoJdk:
      'Maven и Gradle работают с JDK от WolfCore Dev, а ни один пока не установлен. Установите Java (Temurin) из списка служб.',
    avisoMeilisearch:
      'У каждой минорной версии Meilisearch свои данные. Если вы перейдёте на другую минорную версию (например, с 1.58 на 1.59), её индексы и MEILISEARCH_KEY будут новыми: потребуется переиндексация и обновление .env ваших проектов.',
    servicios: {
      ngrok: 'ngrok',
      meilisearch: 'Meilisearch',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    anteriores: (n: number) => `Предыдущие патчи (${n})`,
  },
  memoria: {
    subtitulos: {
      liviano: 'Только WolfCore Dev и его службы',
      moderado: 'А также открытые некритичные программы',
      profundo: 'Плюс файловый кэш Windows',
    },
    etiqueta: 'Освободить память',
    tituloEtiqueta: 'Освободить оперативную память',
    liberando: 'Освобождение…',
    niveles: {
      liviano: 'Лёгкий',
      moderado: 'Умеренный',
      profundo: 'Глубокий',
    },
    queHace: {
      liviano:
        'Сокращает рабочий набор WolfCore Dev и его служб; Windows загружает его заново, когда это нужно.',
      moderado:
        'То же самое, а также рабочий набор открытых некритичных программ; Windows загружает его заново, когда это нужно. Ни одна из них не закрывается.',
      profundo: 'То же самое, а также очистка файлового кэша и списка ожидания Windows.',
    },
    requiereAdmin: 'Требуется разрешение администратора',
    calculando: 'Расчёт…',
    noDisponible: 'Недоступно',
    sugerencia:
      'Наведите курсор на уровень или выберите его с клавиатуры, чтобы увидеть, что он делает и сколько освободит.',
    liberaria: (cantidad: string) => `Освободит ≈ ${cantidad}`,
    liberariaHasta: (cantidad: string) => `Освободит до ≈ ${cantidad}`,
    procesosCifra: (cantidad: string) => `≈ ${cantidad} из процессов`,
    procesosCifraHasta: (cantidad: string) => `До ≈ ${cantidad} из процессов`,
    listaEsperaCifra: (cantidad: string) =>
      `Список ожидания (${cantidad}) становится свободной памятью`,
    avisoPantallaTitulo: 'Обнаружен полноэкранный режим',
    avisoPantalla:
      'Запущена игра или приложение в полноэкранном режиме: освобождение памяти может вызвать подтормаживания.',
    notaEstimacion:
      'Это оценка по состоянию памяти на данный момент: фактический результат может отличаться. Ни одна программа не закрывается, ничего не теряется.',
    notaProfundo:
      'При следующем использовании программам может понадобиться чуть больше времени, пока они заново загрузят нужное.',
    profundoTitulo: 'Освободить память в режиме «Глубокий»',
    profundoTexto:
      'Будут очищены память процессов, список ожидания и файловый кэш Windows. Ни одна программа не закрывается, ничего не теряется.',
    confirmarUac:
      'Windows покажет окно разрешения администратора (UAC), которое необходимо принять, чтобы продолжить. Если вы его отмените, будут очищены только процессы.',
    continuar: 'Продолжить',
    cancelar: 'Отмена',
    aumentoTitulo: 'Прирост, измеренный сейчас',
    nivelAplicado: (nivel: string) => `Применённый уровень: ${nivel}.`,
    antes: 'Доступная память до',
    despues: 'Доступная память после',
    aumentoDisponible: 'Прирост доступной памяти',
    aumentoLibre: 'Прирост свободной памяти',
    procesos: (vaciados: number, omitidos: number) =>
      `Очищено процессов: ${vaciados}. Пропущено: ${omitidos}.`,
    purga: {
      hecha: 'Список ожидания и файловый кэш очищены.',
      cancelada: 'Разрешение администратора отменено: очищены только процессы.',
      tiempo:
        'Запрос разрешения администратора не был подтверждён вовремя: очищены только процессы.',
      sinCache: 'Список ожидания очищен, но Windows не удалось очистить файловый кэш.',
      error: 'Не удалось очистить список ожидания: очищены только процессы.',
    },
    notaResultado:
      '«Доступная» — это свободная память плюс список ожидания Windows. Это значение измерено сейчас: Windows сразу использует эту память повторно, поэтому оно может снова уменьшиться, как только её запросит другая программа.',
    cerrar: 'Закрыть',
  },
  guias: {
    tuneles: {
      titulo: 'Руководство по туннелям',
      copiar: 'Копировать команду',
    },
    http: {
      buscar: 'Поиск по номеру, названию или тексту',
      familia: 'Семейство',
      todas: 'Все',
      verMetodos: 'Методы',
      verCodigos: 'Коды состояния',
      resultados: (n: number) => plural(n, 'результат', 'результата', 'результатов'),
      vacio: 'Ничего не соответствует поиску.',
      seguro: 'Безопасный',
      noSeguro: 'Небезопасный',
      idempotente: 'Идемпотентный',
      noIdempotente: 'Неидемпотентный',
      noEstandar: 'Нестандартный',
      broma: 'Шуточный код (RFC 2324)',
      causas: 'Частые причины',
      solucion: 'Как исправить',
      ejemplo: 'Пример',
      copiarEjemplo: 'Копировать пример',
      probar: 'Попробовать',
      probarTitulo:
        'Попробуйте этот пример в HTTP-клиенте (ничего не отправляется, пока вы не нажмёте «Отправить»)',
      servidorActivo: (puerto: number) =>
        `Пример сервера работает по адресу 127.0.0.1:${puerto}, пока вы пользуетесь руководством или HTTP-клиентом. Он доступен только с этого компьютера и останавливается, когда вы уходите или через 10 мин без использования.`,
      sinTraduccion: 'Не переведено на этот язык: показано на английском.',
      familias: {
        '1xx': '1xx Информационные',
        '2xx': '2xx Успешные',
        '3xx': '3xx Перенаправления',
        '4xx': '4xx Ошибка клиента',
        '5xx': '5xx Ошибка сервера',
      },
    },
    git: {
      buscar: 'Поиск темы или команды',
      verGuia: 'Руководство',
      verLaboratorio: 'Лаборатория',
      todos: 'Все',
      grupos: {
        basico: 'Основы',
        ramas: 'Ветки',
        deshacer: 'Отмена изменений',
        remotos: 'Удалённые репозитории и теги',
        github: 'GitHub',
      },
      resultados: (n: number) => plural(n, 'тема', 'темы', 'тем'),
      vacio: 'Ничего не соответствует поиску.',
      ejemplo: 'Пример',
      errores: 'Частые ошибки',
      copiarEjemplo: 'Копировать пример',
      peligroso: 'Опасно',
      sinTraduccion: 'Не переведено на этот язык: показано на английском.',
      avisoGithub:
        'Эта часть носит только пояснительный характер: WolfCore Dev не создаёт аккаунты, не входит в GitHub и не использует токены из этого руководства. Имена и значения в примерах вымышленные.',
      irLaboratorio: 'Попрактиковаться в лаборатории',
      lab: {
        intro:
          'Учебный репозиторий и локальный «удалённый репозиторий» в папке, принадлежащей WolfCore Dev. Интернет и GitHub не используются, ваши проекты и настройки git не затрагиваются.',
        sinGit: {
          titulo: 'Git не установлен',
          texto:
            'Лаборатория использует git вашей системы и без него не откроется. Установите Git и снова откройте эту вкладку; WolfCore Dev ничего не устанавливает за вас.',
        },
        cargando: 'Подготовка лаборатории…',
        reiniciar: 'Сбросить лабораторию',
        reiniciarAyuda: 'Удаляет только учебную папку и возвращает её в исходное состояние.',
        reiniciado: 'Лаборатория сброшена.',
        version: (v: string) => `git ${v}`,
        ordenes: 'Команды',
        mensaje: 'Сообщение коммита',
        mensajePorDefecto: 'Учебное изменение',
        rama: 'Ветка',
        etiqueta: 'Тег',
        archivo: 'Файл',
        grupos: {
          basico: 'Основы',
          ramas: 'Ветки',
          guardar: 'Сохранение и отмена',
          remoto: 'Локальный удалённый репозиторий',
        },
        archivos: {
          titulo: 'Учебные файлы',
          ayuda: 'Можно редактировать только эти файлы, текстом до 2000 символов.',
          guardar: 'Сохранить файл',
          guardado: 'Файл сохранён.',
          areaTexto: (n: string) => `Содержимое ${n}`,
        },
        salida: 'Вывод',
        salidaVacia: 'Нажмите команду, чтобы увидеть здесь ответ git.',
        codigo: (n: number) => (n === 0 ? 'Завершено успешно' : `Завершено с кодом ${n}`),
        truncada: 'Вывод был обрезан.',
        historial: 'История',
        historialVacio: 'Коммитов пока нет: выполните git init, git add и git commit.',
        conflicto: {
          titulo: 'Упражнение с подсказками: конфликт',
          intro:
            'Две ветки меняют одну и ту же строку. Вы увидите, как возникает конфликт и как его разрешить.',
          paso: (n: number, total: number) => `Шаг ${n} из ${total}`,
          ejecutar: 'Выполнить этот шаг',
          hecho: 'Готово',
          reempezar: 'Начать заново',
          esperado: 'Git сообщил о конфликте: на этом шаге это ожидаемо.',
          elegir: {
            mia: 'Оставить версию из main (зелёная)',
            otra: 'Оставить версию из rama-a (красная)',
            ambas: 'Оставить обе',
          },
          final: 'Готово: вы разрешили конфликт. Посмотрите историю.',
          pasos: [
            {
              titulo: 'Подготовить лабораторию',
              texto:
                'Лаборатория сбрасывается и делается первый коммит с colores.txt («color: azul»).',
            },
            {
              titulo: 'Изменить строку в rama-a',
              texto: 'Создаётся ветка rama-a, строка становится «color: rojo», и делается коммит.',
            },
            {
              titulo: 'Изменить ту же строку в main',
              texto: 'Возврат в main, строка становится «color: verde», и делается коммит.',
            },
            {
              titulo: 'Попробовать слияние',
              texto:
                'rama-a сливается с main. Git не может определить, какую строку оставить, и оставляет конфликт.',
            },
            {
              titulo: 'Выбрать версию',
              texto:
                'Выберите, какую версию строки оставить. В colores.txt теперь есть маркеры конфликта.',
            },
            {
              titulo: 'Подтвердить разрешение',
              texto:
                'colores.txt добавляется в индекс (add) и делается коммит, завершающий слияние.',
            },
          ],
        },
      },
    },
  },
  editorCodigo: {
    intro: (mb: number) =>
      `Лёгкий редактор с подсветкой для текстовых файлов до ${mb} МБ. Выберите файл в системном диалоге; сохранение всегда запрашивает подтверждение и сначала оставляет копию в папке данных WolfCore Dev.`,
    abrir: 'Открыть файл…',
    abriendo: 'Открытие…',
    guardar: 'Сохранить',
    guardando: 'Сохранение…',
    recargar: 'Перезагрузить с диска',
    vacio: 'Откройте файл, чтобы начать редактирование.',
    sinCambios: 'Нет изменений',
    conCambios: 'Есть несохранённые изменения',
    posicion: (linea: number, columna: number) => `Строка ${linea}, столбец ${columna}`,
    areaTexto: (nombre: string) => `Редактор кода: ${nombre}`,
    salirTeclado: 'Чтобы выйти из редактора с клавиатуры, нажмите Esc, а затем Tab.',
    guardado: 'Файл сохранён.',
    copiaPrevia: (ruta: string) => `Резервная копия: ${ruta}`,
    cancelar: 'Отмена',
    enlaceDuro:
      'У этого файла на диске больше одного имени (жёсткая ссылка). Сохранение разрывает эту связь: другие имена сохранят прежнее содержимое.',
    saltosMixtos: {
      aviso:
        'В этом файле смешаны разные окончания строк. При сохранении все они будут приведены к LF.',
      aceptar: 'Привести окончания строк к единому виду',
    },
    envGestor: {
      aviso:
        'Файлы .env редактируются в переменных проекта, с их потоком работы с секретами. Кнопка открывает .env в корне проекта, который может не совпадать с файлом, который вы пытались открыть.',
      boton: 'Открыть .env в корне проекта',
    },
    huellaPerdida: 'Сохранено, но не удалось прочитать новый отпечаток: файл был перезагружен.',
    confirmarGuardar: {
      titulo: 'Сохранить изменения',
      texto: (nombre: string) =>
        `Сейчас будет записан файл ${nombre}. Сначала копия того, что сейчас на диске, сохраняется в папке данных WolfCore Dev.`,
      boton: 'Сохранить с резервной копией',
    },
    refuerzo: {
      abrirTitulo: 'Конфиденциальный файл',
      guardarTitulo: 'Сохранение конфиденциального файла',
      secreto:
        'Похоже, этот файл содержит секреты (закрытые ключи, токены или учётные данные). Его содержимое будет показано на экране.',
      datosReales:
        'Этот файл принадлежит сайту, помеченному как содержащий реальные данные. Ошибочное изменение может затронуть реальную информацию.',
      instruccion: (nombre: string) => `Чтобы продолжить, введите имя файла: ${nombre}`,
      etiqueta: 'Имя файла',
      abrirBoton: 'Всё равно открыть',
      guardarBoton: 'Всё равно сохранить',
    },
    cambioExterno: {
      titulo: 'Файл изменён вне редактора',
      texto:
        'Другая программа изменила его после того, как вы его открыли, поэтому ничего не сохранено. Вы можете перезагрузить его (ваши изменения будут потеряны) или перезаписать тем, что у вас здесь.',
      recargar: 'Перезагрузить и отбросить мои изменения',
      sobrescribir: 'Перезаписать…',
      sobrescribirTitulo: 'Перезапись файла',
      sobrescribirTexto:
        'Изменения, сделанные другой программой, будут потеряны. Его текущее содержимое останется в резервной копии.',
      sobrescribirBoton: 'Да, перезаписать',
      volver: 'Назад',
    },
    descartar: {
      titulo: 'Несохранённые изменения',
      texto: 'В редакторе есть несохранённые изменения. Если продолжить, они будут потеряны.',
      confirmar: 'Отбросить изменения',
      seguir: 'Продолжить редактирование',
    },
    cm: {
      'Control character': 'Управляющий символ',
      'Selection deleted': 'Выделение удалено',
      'Go to line': 'Перейти к строке',
      go: 'перейти',
      Find: 'Найти',
      Replace: 'Заменить',
      next: 'далее',
      previous: 'назад',
      all: 'все',
      'match case': 'учитывать регистр',
      regexp: 'regexp',
      'by word': 'по слову',
      replace: 'заменить',
      'replace all': 'заменить все',
      close: 'закрыть',
      'current match': 'текущее совпадение',
      'on line': 'в строке',
      'replaced match on line $': 'заменено совпадение в строке $',
      'replaced $ matches': 'заменено совпадений: $',
      'folded code': 'свёрнутый код',
      unfold: 'развернуть',
      to: 'до',
    },
  },
  limpiezaDisco: {
    intro:
      'Сначала выполняется анализ, и показывается, сколько занимает каждый пункт. Ничего не удаляется, пока вы не подтвердите, и это никогда не запускается само или в фоновом режиме.',
    analizar: 'Анализировать',
    analizando: 'Анализ…',
    cancelarAnalisis: 'Отмена',
    vacio: 'Нечего очищать.',
    categorias: {
      temp: {
        nombre: 'Временные файлы',
        ayuda:
          'Файлы в вашей папке TEMP старше 24 часов. Удаляются безвозвратно; создаются заново сами.',
      },
      'cache-chrome': {
        nombre: 'Кэш Google Chrome',
        ayuda: 'Только папки кэша каждого профиля; никогда не cookie, пароли или история.',
      },
      'cache-edge': {
        nombre: 'Кэш Microsoft Edge',
        ayuda: 'Только папки кэша каждого профиля; никогда не cookie, пароли или история.',
      },
      'cache-brave': {
        nombre: 'Кэш Brave',
        ayuda: 'Только папки кэша каждого профиля; никогда не cookie, пароли или история.',
      },
      'cache-firefox': {
        nombre: 'Кэш Firefox',
        ayuda: 'Только папка cache2 каждого профиля; никогда не cookie, пароли или история.',
      },
      'wolfcore-descargas': {
        nombre: 'Кэшированные загрузки WolfCore Dev',
        ayuda: 'Отдельные архивы, которые больше не используются. Перемещаются в корзину.',
      },
      'wolfcore-registros': {
        nombre: 'Журналы WolfCore Dev',
        ayuda: 'Журналы старше 30 дней. Перемещаются в корзину.',
      },
      prefetch: {
        nombre: 'Windows Prefetch',
        ayuda:
          'Необязательно. Windows создаёт его заново, но для этого WolfCore Dev должен работать от имени администратора.',
      },
    },
    bloqueos: {
      'navegador-abierto':
        'Браузер открыт или работает в фоне: полностью закройте его, чтобы очистить кэш (в Edge также отключите ускоренный запуск и фоновые расширения)',
      'requiere-admin': 'Требуется запуск WolfCore Dev от имени администратора',
      'ruta-vetada': 'Защищённый путь: не очищается',
      'temp-no-seguro':
        'Переменная TEMP указывает на папку, которая не является временной папкой пользователя (Документы, весь диск, сетевой путь…): не очищается',
    },
    borradoDefinitivo: 'Удаляются безвозвратно (создаются заново сами)',
    borradoPapelera: 'Перемещаются в системную корзину',
    archivos: (n: number) => plural(n, 'файл', 'файла', 'файлов'),
    carpetas: 'По папкам',
    truncado:
      'Анализ остановлен на предельном числе файлов: на самом деле их больше, чем показано.',
    marcadas: (n: number, t: number) => `Выбрано категорий: ${n} из ${t}`,
    total: (b: string) => `Будет освобождено около ${b}`,
    limpiar: 'Очистить выбранное',
    confirmarTitulo: 'Очистить эти категории?',
    confirmarTexto: (n: number) => `Будет очищено категорий: ${n}.`,
    confirmarDefinitivo: 'TEMP и кэши удаляются безвозвратно (создаются заново сами).',
    confirmarPapelera: 'Журналы и загрузки WolfCore Dev попадают в корзину.',
    confirmarPrefetch:
      'Prefetch: Windows создаёт его заново, но первые запуски программ могут быть немного медленнее.',
    confirmar: 'Да, очистить',
    cancelar: 'Отмена',
    detener: 'Остановить очистку',
    resultadoTitulo: 'Результат',
    liberado: (b: string) => `Освобождено: ${b}`,
    enPapelera: (b: string) =>
      `Из них ${b} находится в корзине (место вернётся, когда вы её очистите).`,
    saltados: (n: number) => `Пропущено файлов: ${n}`,
    cancelado: 'Очистка отменена: то, что уже удалено, остаётся удалённым.',
    topeEjecucion:
      'Достигнут предел файлов за один запуск: выполните анализ и очистку снова, чтобы продолжить.',
    registroFallido:
      'Не удалось больше записывать журнал очистки, поэтому очистка остановлена: то, что было удалено, записано в журнал до этого момента.',
    motivos: {
      'en-uso': 'Используется',
      enlace: 'Ссылка или точка повторного анализа (не отслеживается)',
      protegido: 'Защищено (.env, FlyEnv или подобное)',
      cambio: 'Изменилось после анализа',
      'sin-papelera': 'Корзина недоступна',
      ilegible: 'Не удалось прочитать',
      error: 'Ошибка при удалении',
    },
    verRegistros: 'Посмотреть журналы',
    registroEn: (r: string) => `Журнал этой очистки: ${r}`,
    otraVez: 'Начать заново',
    protegidas:
      'Никогда не затрагиваются: данные, резервные копии, проекты, базы данных и файлы .env. Ссылки не отслеживаются, и ничего вне путей из этого списка не трогается.',
  },
  preferencias: {
    efectoCristal: 'Эффект стекла',
    efectoCristalAyuda:
      'Фон с мягким градиентом и полупрозрачные поверхности, размывающие то, что находится за ними. Эффект отключается сам, если система просит уменьшить прозрачность.',
    traduccionParcial: 'Частичный перевод',
    idiomas: {
      vi: 'Tiếng Việt',
      th: 'ไทย',
      sv: 'Svenska',
      cs: 'Čeština',
      ro: 'Română',
      el: 'Ελληνικά',
    },
    asistente: 'Приветственный тур',
    asistenteAyuda:
      'Посмотрите тур по основным экранам ещё раз: службы, проекты, базы данных, инструменты и Doctor.',
    asistenteAbrir: 'Посмотреть тур',
    avanzadas: 'Показывать расширенные разделы',
    avanzadasAyuda:
      'Добавляет в боковую панель редко используемые экраны, например «Контейнеры». Они также доступны по Ctrl+K.',
    animacionInicio: 'Анимация запуска',
    animacionInicioAyuda:
      'При открытии приложения логотип рисуется светящейся линией. Её можно пропустить щелчком. Если Windows просит уменьшить анимацию, показывается только короткое затухание.',
  },
  paleta: {
    irAServicio: (nombre: string) => `Перейти к службе ${nombre}`,
    irAProyecto: (nombre: string) => `Перейти к проекту ${nombre}`,
    versionesDe: (nombre: string) => `Версии ${nombre}`,
    asistente: 'Посмотреть приветственный тур',
  },
  env: {
    bloques: {
      meilisearch: 'Meilisearch (с ключом)',
    },
  },
  estadosVacios: {
    basesSinMotor: {
      titulo: 'Пока нет ни одного движка баз данных',
      texto:
        'Установите MySQL, MariaDB, PostgreSQL или MongoDB в разделе «Службы», чтобы создавать базы данных своих проектов и управлять ими.',
      accion: 'Перейти в «Службы»',
    },
    serviciosVacio: {
      titulo: 'Службы пока не установлены',
      texto:
        'Службы (Nginx, PHP, базы данных…) — это то, что заставляет ваши сайты работать. Начните с Nginx и PHP или с базы данных.',
      accion: 'Установить службу',
    },
    registrosSinFuentes: {
      titulo: 'Журналов пока нет',
      texto:
        'Журналы появляются, как только служба, сайт или процесс запишет первую строку. Включите службу и вернитесь.',
      accion: 'Перейти в «Службы»',
    },
    registrosElegir: {
      titulo: 'Выберите журнал',
      texto: 'Выберите источник в списке выше, чтобы следить за его строками в реальном времени.',
      accion: '',
    },
    depuracionVacio: {
      titulo: 'Дампов пока нет',
      texto:
        'Когда сайт выполняет dump(), dd() или wd(), дамп мгновенно появляется здесь. Откройте свой сайт и запустите этот код.',
      accion: '',
    },
    depuracionApagado: {
      titulo: 'Перехват выключен',
      texto:
        'При включённом перехвате вызовы dump() и dd() ваших сайтов поступают сюда, не затрагивая браузер. Включите его и запустите сайт.',
      accion: 'Включить перехват',
    },
    depuracionElegir: {
      titulo: 'Выберите дамп',
      texto: 'Выберите дамп в списке, чтобы увидеть его содержимое, файл и исходный URL.',
      accion: '',
    },
    erroresVacio: {
      titulo: 'Ошибок в журналах нет',
      texto:
        'Ошибки PHP, Nginx и проектов появляются здесь сгруппированными сразу после записи. Пустой список — хорошая новость.',
      accion: '',
    },
    erroresElegir: {
      titulo: 'Выберите ошибку',
      texto: 'Выберите ошибку в списке, чтобы увидеть её трассировку и открыть файл в редакторе.',
      accion: '',
    },
    doctorSinRevision: {
      titulo: 'Проверка ещё не запускалась',
      texto:
        'Doctor проверяет порты, hosts, сертификаты и версии и подсказывает, как исправить то, что не работает. Запустите первую проверку.',
      accion: 'Проверить сейчас',
    },
    doctorSinHallazgos: {
      titulo: 'Всё в порядке',
      texto:
        'Последняя проверка не нашла проблем. Проверьте снова, если что-то перестанет отвечать.',
      accion: 'Проверить снова',
    },
    contenedoresVacio: {
      titulo: 'Контейнеров нет',
      texto:
        'Здесь появляются контейнеры Docker или Podman на этом компьютере. Создайте контейнер командой docker run или docker compose и нажмите «Обновить».',
      accion: 'Обновить',
    },
    avisos: {
      titulo: 'Уведомлений нет',
      texto: 'Здесь будут появляться сбои служб, занятые порты и истекающие сертификаты.',
      accion: '',
    },
    instantaneas: {
      titulo: 'Снимков пока нет',
      texto:
        'Снимок сохраняет состояние этой базы данных, чтобы можно было вернуться, если что-то пойдёт не так. Создайте первый кнопкой выше.',
      accion: '',
    },
    basesSinBases: {
      titulo: 'На этом сервере нет собственных баз данных',
      texto: 'Создайте базу данных для проекта или импортируйте существующий дамп.',
      accion: 'Создать базу данных',
    },
    iaNube: {
      titulo: 'Поставщиков ИИ пока нет',
      texto:
        'Поставщик (OpenAI, Anthropic, OpenRouter и другие) позволяет вашим агентам использовать облачные модели. Ключ хранится в зашифрованном виде на этом компьютере.',
      accion: 'Добавить поставщика',
    },
    iaSinModelos: {
      titulo: 'Локальных моделей пока нет',
      texto: 'Скачайте модель из списка ниже, чтобы использовать её без подключения к интернету.',
      accion: '',
    },
    versiones: {
      titulo: 'Нет версий для показа',
      texto:
        'Список загружается из официального каталога. Проверьте подключение и обновите список.',
      accion: 'Обновить список',
    },
    buscar: {
      titulo: 'Совпадений нет',
      texto:
        'В папке нет ничего, что соответствует вашему поиску. Попробуйте другие слова, снимите отметку «Учитывать регистр» или проверьте фильтры файлов.',
      accion: '',
    },
  },
  asistenteInicio: {
    animacionNota:
      'Если вы не хотите видеть анимацию логотипа при запуске, отключите её в разделе «Настройки › Внешний вид».',
    titulo: 'Приветственный тур',
    saltar: 'Пропуск',
    terminar: 'Начать работу',
    cerrar: 'Закрыть тур',
    reabrir:
      'Нажмите Esc, чтобы выйти. Вы можете посмотреть его снова в «Настройки › Внешний вид».',
    ir: (destino: string) => `Перейти: ${destino}`,
    pasos: {
      bienvenida: {
        titulo: 'Добро пожаловать в WolfCore Dev',
        texto:
          'Ваше локальное окружение разработки в одном окне: службы, сайты .test с HTTPS, базы данных, почта и инструменты. Тур займёт минуту и ничего не меняет на вашем компьютере.',
      },
      servicios: {
        titulo: 'Службы',
        texto:
          'Здесь переключателем включаются Nginx, PHP и базы данных. Если они ещё не установлены, вкладка «Версии» скачает их с проверенной контрольной суммой.',
      },
      proyectos: {
        titulo: 'Проекты',
        texto:
          'Создайте новый проект или импортируйте папку или репозиторий. У каждого сайта свой адрес .test с HTTPS.',
      },
      bases: {
        titulo: 'Базы данных',
        texto:
          'Создавайте базы данных, импортируйте и экспортируйте дампы, делайте резервные копии и восстанавливайте их, не выходя из приложения.',
      },
      herramientas: {
        titulo: 'Инструменты и Ctrl+K',
        texto:
          'Редактор, поиск, сравнение, пароли, изображения и другое, сгруппированное по разделам. Нажмите Ctrl+K на любом экране, чтобы перейти к нужному.',
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          'Проверяет порты, hosts, сертификаты и версии и подсказывает, как исправить то, что не работает. Открывайте его, когда что-то не отвечает.',
      },
      listo: {
        titulo: 'Всё готово',
        texto:
          'Начните с включения службы или создания первого проекта. Вы можете посмотреть этот тур снова в «Настройки › Внешний вид».',
      },
    },
  },
  perfiles: {
    asistente: {
      versiones: {
        sustituida: (v: string) => `Её больше нет в каталоге: вместо неё будет установлена ${v}.`,
      },
      resultado: {
        sustituida: (v: string) => `Вместо версии из профиля установлена ${v}.`,
      },
    },
    motivos: {
      version_sustituida:
        'Этой версии больше нет в каталоге: установлена самая новая из той же минорной версии (например, 8.3).',
    },
  },
  consultasLentas: {
    boton: 'Медленные запросы',
    titulo: (motor: string) => `Медленные запросы в ${motor}`,
    descripcion:
      'Запросы, которые выполняются дольше выбранного вами времени, от самого медленного к самому быстрому.',
    cargando: 'Загрузка медленных запросов…',
    estadoTitulo: 'Состояние журнала',
    estadoActivo: (s: string) => `Журналирование включено: записываются запросы дольше ${s} с.`,
    estadoApagado: 'Журналирование выключено.',
    noGestionada:
      'WolfCore Dev не управляет этим сервером (например, запущенным другой программой): здесь его можно только просматривать, но не изменять.',
    umbral: 'Записывать запросы дольше (секунд)',
    activar: 'Включить журналирование',
    aplicarUmbral: 'Изменить время',
    desactivar: 'Выключить журналирование',
    actualizar: 'Прочитать журнал снова',
    confirmarTitulo: 'Изменение журналирования медленных запросов',
    confirmarActivar: (motor: string, s: string) =>
      `Журналирование будет включено для всего сервера ${motor} (запросы дольше ${s} с) и сохранено в его конфигурации. Это затронет все его базы данных.`,
    confirmarDesactivar: (motor: string) =>
      `Журналирование будет выключено для всего сервера ${motor} и сохранено в его конфигурации. Уже записанное сохраняется.`,
    confirmarBoton: 'Подтвердить изменение',
    cancelar: 'Отмена',
    activado: 'Журналирование медленных запросов включено',
    desactivado: 'Журналирование медленных запросов выключено',
    privacidad:
      'SQL показывается так, что его значения заменены на «?», поскольку он может содержать реальные данные клиентов. Ничто из этого не покидает этот компьютер и не записывается в журналы приложения.',
    columnas: {
      duracion: 'Длительность',
      filas: 'Просмотрено строк',
      base: 'База данных',
      fecha: 'Дата',
      sql: 'Запрос',
      acciones: 'Действия',
    },
    sinBase: 'Не определена',
    verLiteral: 'Показать как есть',
    ocultarLiteral: 'Скрыть значения',
    literalAviso: 'SQL как есть, со значениями',
    sqlOculto: 'SQL скрыт',
    sqlOcultoAyuda:
      'Этот запрос нельзя показать без риска для реальных данных: на этом сервере есть базы данных с реальными данными или запрос нельзя надёжно отнести к базе данных.',
    copiar: 'Копировать',
    copiado: 'Запрос скопирован',
    truncado: (n: number) =>
      `Показаны не более ${n} самых медленных запросов из конца журнала (последние 5 МБ).`,
    vacioTitulo: 'Медленных запросов пока не записано',
    vacioTextoApagado:
      'Включите журналирование и пользуйтесь своими сайтами: запросы, выполняющиеся дольше выбранного времени, появятся здесь.',
    vacioTextoActivo:
      'Пока ни один запрос не превысил выбранное время. Пользуйтесь своими сайтами и снова прочитайте журнал.',
  },
  esquemaBd: {
    boton: 'Просмотр схемы',
    titulo: (base: string) => `Схема ${base}`,
    descripcion: 'Только чтение: таблицы, столбцы, ключи и связи. Данные ваших таблиц не читаются.',
    cargando: 'Чтение схемы…',
    error: 'Не удалось прочитать схему базы данных.',
    reintentar: 'Повторить',
    buscar: 'Поиск таблицы',
    tablas: (n: number) => plural(n, 'таблица', 'таблицы', 'таблиц'),
    vista: 'представление',
    truncado: (n: number) => `Список обрезан до ${n} таблиц: в базе данных их больше.`,
    sinResultados: 'Ни одна таблица не соответствует поиску.',
    elegir: 'Выберите таблицу в списке, чтобы увидеть её столбцы, ключи и связи.',
    columnas: 'Столбцы',
    indices: 'Индексы',
    sinIndices: 'В этой таблице нет индексов.',
    relaciones: 'Связи',
    sinRelaciones: 'У этой таблицы нет связей с другими.',
    salientes: 'Ссылается на',
    entrantes: 'На неё ссылаются',
    alBorrar: 'При удалении:',
    alActualizar: 'При обновлении:',
    irA: (tabla: string) => `Перейти к таблице ${tabla}`,
    col: {
      nombre: 'Столбец',
      tipo: 'Тип',
      nulo: 'Допускает NULL',
      defecto: 'По умолчанию',
      clave: 'Ключ',
    },
    si: 'Да',
    no: 'Нет',
    pk: 'PK',
    unico: 'уникальный',
    vacioTitulo: 'В этой базе данных нет таблиц',
    vacioTexto:
      'Когда вы создадите таблицы (например, миграциями вашего проекта), они появятся здесь.',
  },
  sitios: {
    tipos: {
      rails: 'Rails (локальный порт)',
      springboot: 'Spring Boot (локальный порт)',
      aspnet: 'ASP.NET Core (локальный порт)',
      go: 'Go (локальный порт)',
      rust: 'Rust (локальный порт)',
      bun: 'Bun (локальный порт)',
      deno: 'Deno (локальный порт)',
    },
    tiposCortos: {
      rails: 'Rails',
      springboot: 'Spring Boot',
      aspnet: 'ASP.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
    },
  },
  asistentes: {
    soloConfiguracion: 'Настройки найдены; программа не обнаружена',
    conectadoPuente: 'Подключено через мост wolf mcp: работает, пока открыт WolfCore Dev',
    motivoSinCli:
      'Нужна команда wolf: добавьте её в PATH в настройках (раздел команды wolf) и выполните обнаружение снова.',
    notaPuente:
      'Подключение идёт через мост «wolf mcp»: в файле только команда запуска, никогда не токен, и всё работает, даже если программу открыть отдельно. WolfCore Dev должен быть открыт, а MCP-сервер включён.',
    pestana: 'Подключение ассистентов',
    explicacion:
      'После подключения Ваш ИИ-ассистент (Claude, Codex…) сможет просматривать службы WolfCore Dev и управлять ими; для всего важного всегда запрашивается Ваше подтверждение.',
    alcance:
      'WolfCore Dev лишь добавляет или удаляет собственную запись «wolfcore» в настройках каждой программы, заранее сохраняет копию с датой и никогда не записывает Ваш токен в эти файлы.',
    notaVariable:
      'Чтобы всё работало, откройте ассистента из WolfCore Dev (ИИ › Агенты › «Открыть в проекте»).',
    recargar: 'Определить заново',
    conectado: 'Подключён: откройте его из WolfCore Dev (ИИ › Агенты)',
    conectadoAppGrafica: 'Откройте его из WolfCore Dev (ИИ › Агенты), чтобы он мог подключиться',
    noSePudoLeer: 'Не удалось прочитать',
    instalado: 'Установлен, не подключён',
    noInstalado: 'Не установлен',
    noCompatible: 'Пока не поддерживается',
    motivoLocales:
      'Для этого токен пришлось бы хранить открытым текстом; подключение появится вместе с безопасным мостом.',
    motivoAppGrafica:
      'Это графическое приложение, и ИИ › Агенты пока не умеет открывать его с токеном: кнопка «Подключить» остаётся отключённой, пока это не станет возможным.',
    motivoIlegible: {
      invalido:
        'Его настройки недействительны; WolfCore Dev их не трогает. Исправьте их или восстановите из копии.',
      demasiado_grande:
        'Файл превышает 5 МБ и не похож на файл настроек; WolfCore Dev его не трогает.',
      sin_acceso: 'Не удалось открыть файл (нет прав, или это не обычный файл).',
    },
    conectar: 'Подключить',
    quitar: 'Удалить',
    copiar: 'Копировать настройки',
    carpeta: 'Открыть папку настроек',
    archivo: 'Файл настроек',
    cambios: 'Вот что изменится в файле:',
    omitidas: (n: number) => `… ${n} строк без изменений …`,
    titulo: (n: string) => `Подключить ${n}`,
    tituloQuitar: (n: string) => `Удалить подключение ${n}`,
    aceptarConectar: 'Подключить',
    aceptarQuitar: 'Удалить подключение',
    preparando: 'Подготовка предпросмотра…',
    archivoNuevo: 'Файла ещё нет: он будет создан.',
    sinCambios: 'Менять нечего: всё уже так.',
    copiaPrevia: 'Перед записью рядом с файлом сохраняется копия с датой (хранятся последние 5).',
    comentarios:
      'Внимание: комментарии внутри записи «wolfcore» будут потеряны. Остальная часть файла не изменится.',
    finalesMezclados:
      'Внимание: в файле перемешаны окончания строк (CRLF и LF); поскольку файл переписывается целиком, они будут приведены к одному виду.',
    hConectado: (n: string) => `${n} подключён.`,
    hQuitado: (n: string) => `Подключение ${n} удалено.`,
    hSinCambios: 'Ничего не изменилось.',
    hCopia: (n: string) => `Копия сохранена: ${n}`,
    hTokenEscrito:
      'В файле токен был записан открытым текстом: копия его скрывает, а в файле его больше нет.',
    hTokenSigue: (donde: string) =>
      `Токен по-прежнему записан открытым текстом в другом месте файла («${donde}») и не был затронут: удалите его вручную. Предыдущая копия хранит его в скрытом виде (***).`,
    hCopiada: 'Настройки скопированы (без токена).',
  },
  avisoPlegable: {
    verDetalles: 'Показать подробности',
    ocultarDetalles: 'Скрыть подробности',
    tunelesRapidos: 'Как работают быстрые туннели',
    seguridadBuzones: 'Заметки о перехватчиках почты и безопасности',
    sinProveedores: 'Удалённых SMTP-провайдеров пока нет',
  },
  agentes: {
    notaMcpTitulo: 'Как агенты проходят аутентификацию в MCP',
  },
  actualizaciones: {
    titulo: 'Обновления',
    dialogoTitulo: 'Доступна новая версия WolfCore Dev',
    versiones: (actual: string, nueva: string) =>
      `Установленная версия: ${actual}. Новая версия: ${nueva}.`,
    notas: 'Что нового',
    smartscreen:
      'Windows может показать предупреждение SmartScreen, потому что WolfCore Dev ещё не подписан сертификатом подписи кода. Перед установкой загрузка проверяется по контрольной сумме (sha512).',
    respaldoSinBases:
      'Перед установкой сохраняется резервная копия ваших настроек. В неё не входят базы данных и пароли: при необходимости сделайте собственную копию баз. Без вашего подтверждения ничего не устанавливается.',
    masTarde: 'Позже',
    omitir: 'Пропустить эту версию',
    actualizarAhora: 'Обновить сейчас',
    instalar: 'Установить и перезапустить',
    descargando: (porcentaje: number) => `Загрузка… ${porcentaje} %`,
    lista:
      'Обновление загружено и проверено. При установке WolfCore Dev закроется и откроется снова.',
    ajustes: {
      sinClave:
        'Обновления отключены: в этой версии не настроен ключ публикации, поэтому она не может проверить подлинность новой версии. Вы можете посмотреть версии, опубликованные на GitHub, и установить их вручную.',
      abrirPagina: 'Открыть страницу версий',
      reportar: 'Сообщить о проблеме или предложить функцию',
      descripcion:
        'WolfCore Dev ищет новые версии только среди официально опубликованных на GitHub и никогда не устанавливает их без вашего подтверждения.',
      buscarAlAbrir: 'Проверять обновления при запуске',
      buscarAhora: 'Проверить сейчас',
      alDia: 'WolfCore Dev обновлён до последней версии.',
      ultima: (fecha: string) => `Последняя проверка: ${fecha}`,
      nunca: 'Проверка ещё не выполнялась.',
      omitida: (version: string) => `Пропущенная версия: ${version}`,
      volverAvisar: 'Снова уведомлять',
    },
  },
  diagramaBd: {
    boton: 'Показать диаграмму',
    titulo: (base: string) => `Диаграмма базы ${base}`,
    descripcion:
      'Только чтение: рисуются таблицы, ключи и связи, с масштабированием и перетаскиванием. Данные ваших таблиц не читаются.',
    ayuda:
      'Перетаскивайте фон, чтобы перемещаться, и используйте колесо мыши для масштабирования. Нажмите на таблицу, чтобы выделить её связи.',
    calculando: 'Расчёт диаграммы…',
    error: 'Не удалось нарисовать диаграмму базы.',
    recortado: (mostradas: number, total: number) =>
      `Показано таблиц: ${mostradas} из ${total} — ближайшие к выбранной. Выберите другую таблицу, чтобы увидеть её со связями.`,
    fueraDeVista: (n: number) => `Связи с таблицами вне поля зрения: ${n}`,
    enfocar: 'Таблица в центре',
    buscar: 'Найти таблицу…',
    acercar: 'Увеличить',
    alejar: 'Уменьшить',
    ajustar: 'Вписать в окно',
    lienzo: 'Диаграмма таблиц базы данных и их связей',
    tabla: (nombre: string, columnas: number) => `Таблица ${nombre} (столбцов: ${columnas})`,
    otrasColumnas: (n: number) => `Другие столбцы: ${n}`,
    fk: 'FK',
    leyenda:
      'PK: первичный ключ. FK: внешний ключ. Каждая линия соединяет поле с полем, на которое оно ссылается; 1:N означает, что одной строке целевой таблицы может соответствовать много связанных строк, а 1:1 — только одна.',
    esquema: 'Схема',
    todosEsquemas: 'Все схемы',
    exportarSvg: 'Экспорт в SVG',
    exportarPng: 'Экспорт в PNG',
    exportado: 'Диаграмма сохранена.',
    errorExportar: 'Не удалось экспортировать диаграмму.',
    topeAlcanzado: (n: number) =>
      `Достигнут предел в ${n} прочитанных таблиц: в базе их больше, и на диаграмме они не показаны.`,
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    fijas: {
      saludo:
        'Здравствуйте! Я Лобо, помощник WolfCore Dev. Могу объяснить, как пользоваться приложением, что означает ошибка или предупреждение, и предложить улучшения. Чем могу помочь?',
      gracias: 'Пожалуйста! Если понадобится что-то ещё по WolfCore Dev, я рядом.',
      despedida: 'До скорой встречи! Когда понадоблюсь, откройте меня по значку волка.',
      ayuda:
        'Я Лобо и работаю только в режиме чтения: смотрю в руководство и состояние приложения, чтобы объяснить, как что-то сделать, что значит ошибка или предупреждение и какое улучшение вам подойдёт. Сам я ничего не меняю и на другие темы не говорю.',
      sinModelo:
        'Чтобы ответить, мне нужна модель ИИ, а сейчас ни одной нет. Вариант 1 (локально и приватно): включите Ollama в разделе «Службы» и установите модель в ИИ › Локальные модели (например, llama3.2). Вариант 2: выберите облачного провайдера в списке ниже.',
    },
    titulo: 'Lobo, ассистент WolfCore Dev',
    abrir: 'Открыть Lobo, ассистента',
    cerrar: 'Закрыть Lobo',
    ayudaMover: 'Перетащите его или используйте стрелки; Esc закрывает панель',
    soloLectura:
      'Только чтение: Lobo смотрит руководство и состояние приложения, но ничего не меняет и не запускает.',
    conversacion: 'Беседа с Lobo',
    vacio:
      'Спросите меня о WolfCore Dev: службы, проекты, базы данных, туннели, ИИ… Если вопрос не относится к приложению, я не отвечу.',
    rechazo: 'Я могу помочь только с WolfCore Dev. Задайте вопрос о приложении.',
    irA: (pantalla: string) => `Перейти: ${pantalla}`,
    fuentes: 'Источники из руководства',
    viaLocal: (modelo: string) => `${modelo} ответил на этом компьютере`,
    viaNube: (nombre: string) => `${nombre} ответил (вопрос покинул компьютер)`,
    pensando: 'Lobo ищет в руководстве…',
    dondeSeProcesa: 'Где выполняется обработка',
    local: 'На этом компьютере (Ollama)',
    saleDelEquipo: 'покидает компьютер',
    sinModeloLocal:
      'В Ollama не установлено ни одной модели: установите её в разделе ИИ › Локальные модели или выберите облачного провайдера.',
    avisoNube: (nombre: string) =>
      `Ваш вопрос, несколько фрагментов руководства и сводка состояния без названий покинут этот компьютер и уйдут к: ${nombre}. Lobo никогда не отправляет ключи и файлы .env.`,
    aceptoNube: 'Я понимаю, что мой вопрос покидает этот компьютер',
    pregunta: 'Ваш вопрос',
    ejemplo: 'Например: как создать базу данных?',
    cancelar: 'Отмена',
    preguntar: 'Спросить',
    enmascarado: 'Часть ответа скрыта, так как она выглядела как секрет.',
  },
  respaldoNube: {
    titulo: 'Зашифрованная резервная копия в облаке',
    descripcion:
      'WolfCore Dev сохраняет зашифрованный файл в папке, которую синхронизирует Google Drive, OneDrive или Dropbox. Программа не входит ни в одно облако и не хранит вашу кодовую фразу: без неё никто не сможет открыть копию.',
    aviso:
      'Храните кодовую фразу в надёжном месте. Если вы её потеряете, восстановить копию будет невозможно.',
    carpeta: 'Синхронизируемая папка',
    sinCarpeta: 'Вы ещё не выбрали папку.',
    elegir: 'Выбрать папку…',
    sugeridas: 'Найденные папки',
    copias: 'Сколько копий хранить',
    incluirBases: 'Включить базы данных',
    incluirCa: 'Включить центр сертификации и сертификаты',
    frase: 'Кодовая фраза для шифрования',
    fraseRepetida: 'Повторите кодовую фразу',
    problemas: {
      frase_corta: (min: number) => `Кодовая фраза должна содержать не менее ${min} символов.`,
      distinta: 'Кодовые фразы не совпадают.',
    },
    respaldar: 'Создать копию сейчас',
    hecho: (copias: number) => `Копия сохранена и проверена. Копий в папке: ${copias}.`,
    listaTitulo: 'Копии в папке',
    vacia: 'В этой папке нет резервных копий.',
    verificar: 'Проверить',
    restaurar: 'Восстановить…',
    verificado: 'Копия открывается этой кодовой фразой и не повреждена.',
    pideFrase: 'Введите кодовую фразу, чтобы проверить или восстановить копию.',
  },
  nav: {
    ayuda: 'Справка',
  },
  barra: {
    memoriaAyuda: 'Выберите глубину: лёгкий, умеренный или глубокий',
    discoEtiqueta: 'Освободить место на диске',
    discoAyuda:
      'Находит временные файлы и кэши, которые можно удалить, и показывает список до удаления',
    atras: 'Назад (Alt+←)',
    adelante: 'Вперёд (Alt+→)',
    ayuda: 'Справка по этому экрану (F1)',
    volverA: (pantalla: string) => `Вернуться: ${pantalla}`,
  },
  ayuda: {
    descripcion:
      'Руководство WolfCore Dev с поиском. Нажмите F1 на любом экране, чтобы открыть его раздел.',
    buscar: 'Поиск по руководству… (например, «сменить порт», «создать базу»)',
    capitulos: 'Разделы',
    resultados: (n: number) => `Найдено: ${n}`,
    sinResultados: (q: string) =>
      `В руководстве нет результатов по запросу «${q}». Попробуйте другие слова или спросите Lobo.`,
    preguntarLobo: 'Спросить Lobo',
    soloEspanol: 'Пока руководство доступно только на испанском языке.',
    masEnManual: 'Подробнее в руководстве →',
    capituloNoExiste: 'Такого раздела нет. Выберите один из списка.',
    grupoManual: 'Руководство',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `Выбрать PHP для ${dominio} →`,
  },
};
