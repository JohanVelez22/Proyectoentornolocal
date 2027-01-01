import type { TextosParciales } from '../es';
import { githubRu } from '../github/ru';
import { terminalRemotaRu } from '../terminalRemota/ru';
import { agendaRu } from '../agenda/ru';
import { editoresRu } from '../editores/ru';
import { piezasTerminalRu } from '../piezasTerminal/ru';
import { instalacionesRu } from '../instalaciones/ru';
import { exportarProyectoRu } from '../exportarProyecto/ru';
import { topologiaRu } from '../topologia/ru';
import { q10Ru } from '../q10/ru';
import { q8Ru } from '../q8/ru';
import { q11Ru } from '../q11/ru';
import { qa022Ru } from '../qa022/ru';
import { r11Ru } from '../r11/ru';
import { textosP8 } from '../p8';
import { r17Ru } from '../r17';
import { r18Ru } from '../r18';
import { r19Ru } from '../r19';
import { trasladoRu } from '../traslado/ru';
import { p10Ru } from '../p10/ru';
import { p4vozRu } from '../p4voz/ru';
import { p4Ru } from '../p4/ru';
import { p5Ru } from '../p5/ru';
import { p11aRu } from '../p11a/ru';
import { p11dRu } from '../p11d/ru';
import { r20Ru } from '../r20/ru';
import { r21Ru } from '../r21/ru';
import { p11cRu } from '../p11c/ru';
import { p2Ru } from '../p2/ru';
import { p3Ru } from '../p3/ru';
import { p6Ru } from '../p6/ru';
import { p7Ru } from '../p7/ru';
import { p11bRu } from '../p11b/ru';
import { p11eRu } from '../p11e/ru';
import { reporteRu } from '../reporte/ru';
import { q5bRu } from '../q5b/ru';
import { telegramPantallaRu } from '../telegramPantalla/ru';
import { p12Ru } from '../p12/ru';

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
const p8Ru = textosP8('ru');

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
    lema: 'Локальная среда, готовая к работе',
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
    aumentar: 'Увеличить',
    disminuir: 'Уменьшить',
    irA: (destino: string) => `Перейти: ${destino}`,
    elegirOpcion: 'Выберите вариант',
    ejemploPrefijo: 'Напр.:',
    copiarCompleto: 'Копировать весь текст',
  },
  errores: {
    uacHuerfano:
      'Если появится окно разрешения Windows, вы можете его отменить: оно больше ничего не делает.',
    codigos: {
      'acme.fallo': 'Не удалось выполнить запрос к Let’s Encrypt.',
      'acme.dns_sin_verificar':
        'Let’s Encrypt пока не видит TXT-запись «_acme-challenge». Убедитесь, что вы создали её в DNS своего домена, и повторите попытку через несколько минут.',
      'acme.pedido_caducado': 'Срок запроса к Let’s Encrypt истёк. Начните заново.',
      ...terminalRemotaRu.codigos,
      ...agendaRu.codigos,
      ...p7Ru.codigos,
      ...editoresRu.codigos,
      ...githubRu.codigos,
      ...p11dRu.codigos,
      ...r20Ru.codigos,
      ...r21Ru.codigos,
      ...piezasTerminalRu.codigos,
      ...instalacionesRu.codigos,
      ...exportarProyectoRu.codigos,
      ...p11cRu.codigos,
      'contenedores.compose_proyecto_ajeno':
        'Уже есть контейнеры с именем этого проекта Compose, запущенные из другой папки. Ничего не изменяется, чтобы не смешивать проекты.',
      'contenedores.compose_proveedor':
        'В этом файле Compose объявлен провайдер (provider): Compose запустил бы на вашем компьютере программу из папки проекта. Проект не будет запущен или остановлен.',
      'contenedores.no_detenido':
        'Удалить можно только остановленный контейнер. Сначала остановите его.',
      'contenedores.imagen_en_uso': 'Этот образ используется контейнером: его нельзя удалить.',
      'contenedores.sin_archivo_compose':
        'В папке этого проекта нет файла compose.yaml или docker-compose.yml.',
      'contenedores.sin_compose':
        'Для {motor} недоступен Compose. Установите плагин Compose для движка (в Docker Desktop он уже есть).',
      'ia.uso_destino_existe':
        'Файл с таким именем уже существует (добавлено .csv). Выберите другое имя, чтобы не перезаписать его.',
      'ia.uso_no_guardado':
        'Не удалось сохранить историю использования ИИ. Проверьте свободное место на диске и права на папку данных.',
      'ia.uso_sin_confirmar': 'Подтвердите удаление истории использования ИИ: это нельзя отменить.',
      'herramientas.juego_invalido': 'Недопустимые данные во фрагменте: {campo}.',
      'herramientas.juego_sin_runtime':
        '{lenguaje} не установлен. Установите его в разделе «Версии».',
      'herramientas.juego_ocupado': 'Фрагмент уже выполняется.',
      'herramientas.juego_no_lanza':
        'Не удалось запустить интерпретатор. Проверьте, что версия по-прежнему установлена.',
      'herramientas.voz_ruta_voz':
        'В пути к папке с голосом есть символы, которые программа озвучивания не поддерживает (например, буквы другого алфавита). Перенесите папку данных приложения в путь без таких символов.',
      'herramientas.transcripcion_ruta_modelo':
        'В пути к папке с моделью есть символы, которые программа расшифровки не поддерживает (например, буквы другого алфавита). Перенесите папку данных приложения в путь без таких символов.',
      'herramientas.motor_sin_confirmar': 'Перед установкой нужно подтвердить загрузку.',
      'herramientas.motor_desconocido': 'Такого пакета нет в каталоге, или он не установлен.',
      'herramientas.motor_ocupado': 'Установка уже идёт. Дождитесь её завершения.',
      'herramientas.salida_invalida': 'Это нельзя сохранить в файле такого типа.',
      'herramientas.ocr_fallo': 'Не удалось прочитать текст на изображении.',
      'herramientas.ocr_ocupada': 'Распознавание уже идёт. Дождитесь его завершения.',
      'herramientas.ocr_sin_motor': 'Распознавание изображений в этом окне недоступно.',
      'herramientas.ocr_imagen_grande':
        'Изображение слишком большое ({ancho}×{alto} пикс.; максимум {maximo}).',
      'herramientas.ocr_idioma': 'Выберите от одного до трёх установленных языков.',
      'herramientas.ocr_idioma_no_instalado':
        'Язык «{idioma}» не установлен. Установите его перед распознаванием.',
      'herramientas.ocr_plazo': 'Распознавание длилось больше {segundos} с и было отменено.',
      'herramientas.ocr_cancelada': 'Распознавание отменено.',
      'herramientas.ocr_opciones': 'Недопустимые параметры чтения.',
      'herramientas.voz_fallo': 'Не удалось преобразовать текст в речь.',
      'herramientas.voz_ocupada': 'Преобразование уже идёт. Дождитесь его завершения.',
      'herramientas.voz_sin_motor': 'Программа синтеза речи не установлена.',
      'herramientas.voz_no_instalada': 'Этот голос не установлен.',
      'herramientas.voz_texto_vacio': 'Введите текст, который хотите прослушать.',
      'herramientas.voz_texto_largo':
        'Текст слишком длинный для одного преобразования (максимум {maximo} символов).',
      'herramientas.voz_plazo': 'Преобразование длилось больше {segundos} с и было отменено.',
      'herramientas.voz_cancelada': 'Преобразование отменено.',
      'herramientas.transcripcion_fallo': 'Не удалось расшифровать аудио.',
      'herramientas.transcripcion_ocupada': 'Расшифровка уже идёт. Дождитесь её завершения.',
      'herramientas.transcripcion_sin_motor': 'Программа расшифровки не установлена.',
      'herramientas.transcripcion_sin_modelo': 'Выбранная модель не установлена.',
      'herramientas.transcripcion_formato':
        'Этот аудиоформат расшифровать нельзя. Поддерживаются: {formatos}.',
      'herramientas.transcripcion_archivo': 'Не удалось прочитать это аудио.',
      'herramientas.transcripcion_grande': 'Аудио слишком длинное или тяжёлое (максимум {maximo}).',
      'herramientas.transcripcion_vacia': 'Аудио пустое или в нём нет речи.',
      'herramientas.transcripcion_plazo':
        'Расшифровка длилась больше {segundos} с и была отменена.',
      'herramientas.transcripcion_cancelada': 'Расшифровка отменена.',
      'grabacion.config_invalida': 'Настройки записи недопустимы.',
      'grabacion.sin_confirmar': 'Сначала подтвердите, что будет записано.',
      'grabacion.ocupada': 'Запись уже идёт.',
      'grabacion.fuente_invalida': 'Этот экран или окно больше недоступны. Обновите список.',
      'grabacion.area_invalida': 'Выбранная область недопустима. Выберите её заново.',
      'grabacion.no_disponible': 'На этом компьютере нельзя записать экран.',
      'grabacion.permiso_denegado':
        'Система не разрешает запись экрана. Предоставьте разрешение в настройках системы.',
      'grabacion.sin_grabacion': 'Нет записи для сохранения.',
      'grabacion.trozo_invalido': 'Рекордер передал недопустимые данные и остановился.',
      'grabacion.escritura_fallo': 'Не удалось записать видео на диск. Проверьте свободное место.',
      'grabacion.destino_invalido': 'В это место сохранить нельзя.',
      'grabacion.destino_existe': 'Файл с таким именем уже существует; он не перезаписывается.',
      'herramientas.wsl_faltan_requisitos':
        'В дистрибутиве не хватает программ ({faltan}). Установите их командами из руководства (они запросят ваш пароль Linux) и повторите попытку.',
      'herramientas.wsl_instalacion_fallo':
        'Официальный установщик завершился с ошибкой (код {codigo}). Ваши файлы не изменены; проверьте подключение к интернету и повторите попытку.',
      'herramientas.config_sin_confirmar':
        'Подтвердите изменение, прежде чем продолжить: ничего не записано.',
      'herramientas.tema_invalido':
        'Тема Oh My Posh недействительна или изменилась после загрузки. Скачайте темы заново.',
      'herramientas.path_respaldo_distinto':
        'Резервная копия изменилась после показа, поэтому она не была применена. Откройте её снова и проверьте.',
      'herramientas.path_respaldo_ajeno':
        'Эта копия не из текущего сеанса, поэтому её нельзя применить одним щелчком. Откройте её как предложение и сохраните обычным способом.',
      'herramientas.path_invalido':
        'Запись PATH № {entrada} недопустима ({razon}). Ничего не сохранено.',
      'herramientas.path_largo':
        'Итоговый PATH содержит {longitud} символов, допустимый максимум — {maximo}. Удалите записи и повторите.',
      'herramientas.path_cambiado':
        'PATH изменился, пока вы его редактировали (его изменила другая программа). Перезагрузите его и повторите правку.',
      'herramientas.path_sin_confirmar': 'Нет подтверждения изменения PATH.',
      'herramientas.path_sin_respaldo':
        'Нет резервной копии для восстановления, либо не удалось сохранить предварительную копию. Ничего не изменено.',
      'herramientas.path_cancelado':
        'Запрос прав администратора отменён: системный PATH не изменён.',
      'herramientas.path_no_guardado': 'Не удалось сохранить PATH ({motivo}).',
      'herramientas.descomprimir_invalido': 'Файл повреждён или не является допустимым архивом.',
      'herramientas.descomprimir_necesita_7zip':
        'Этот формат (отдельные .gz, .bz2 или .xz, .cab, .iso…) здесь открыть нельзя. ZIP, 7z, RAR, tar.gz, tar.bz2 и tar.xz — можно.',
      'herramientas.descomprimir_formato':
        'Этот Windows не может безопасно открывать файлы {formato}: его программа «tar» их не поддерживает или содержимое не удалось прочитать. Попробуйте другой формат или обновите Windows.',
      'herramientas.descomprimir_sin_confirmar': 'Нет подтверждения распаковки.',
      'herramientas.descomprimir_peligroso':
        'В архиве опасные пути, или он подделан: ничего не распаковано ({nombre}).',
      'herramientas.descomprimir_cifrado':
        'Архив защищён паролем, и этот инструмент не может его открыть.',
      'herramientas.descomprimir_metodo':
        'Архив использует метод сжатия, который этот инструмент не поддерживает.',
      'herramientas.descomprimir_demasiado':
        'Архив превышает предел безопасности ({limite}, максимум {maximo}). Если вы доверяете файлу, увеличьте его в разделе «Дополнительно».',
      'herramientas.descomprimir_pisa':
        'Некоторые файлы уже существуют и были бы перезаписаны ({cantidad}): {lista}. Нет подтверждения перезаписи.',
      'herramientas.descomprimir_conflicto':
        'Там, где должна быть папка, лежит файл (или наоборот): {nombre}.',
      'herramientas.descomprimir_destino': 'Папка назначения недопустима (это файл).',
      'herramientas.descomprimir_ocupado': 'Распаковка уже выполняется.',
      ...p11aRu.errores,
      ...p11eRu.errores,
      'chat.argumento_invalido': 'Недопустимый аргумент: {campo}.',
      'chat.no_existe': 'Этого разговора больше нет.',
      'chat.no_guardado':
        'Не удалось сохранить историю чата. Проверьте свободное место на диске и права на папку данных.',
      'chat.mensaje_vacio': 'Напишите сообщение или прикрепите изображение.',
      'chat.mensaje_largo': 'Сообщение слишком длинное (не более {maximo} символов).',
      'chat.datos_sensibles':
        'Сообщение, похоже, содержит ключи или секреты ({cantidad}). Решите, убрать ли их перед отправкой.',
      'chat.nube_sin_aceptar':
        'Перед отправкой примите предупреждение об облаке для: {proveedores}.',
      'chat.sin_modelo':
        'Нет доступной локальной модели. Установите её в разделе ИИ › Локально или выберите облачного провайдера.',
      'chat.sin_vision':
        'Эта модель не поддерживает изображения. Выберите модель со зрением или уберите изображения.',
      'chat.imagen_invalida':
        'Недопустимое изображение: используйте PNG, JPEG или WebP размером до 5 МБ.',
      'chat.imagen_grande':
        'В изображении слишком много пикселей: не более {megapixeles} мегапикселей.',
      'chat.demasiadas_imagenes': 'В одном сообщении допускается не более {maximo} изображений.',
      'chat.reservado':
        'Эта информация не раскрывается, чтобы сохранить целостность проекта. С удовольствием объясню, как пользоваться любой частью WolfCore Dev.',
      'chat.nombre_archivo':
        'Имя файла нельзя использовать на этом компьютере. Попросите модель дать имя попроще.',
      'chat.fuera_de_normas':
        'Этот вопрос выходит за правила Чата. За помощью по WolfCore Dev обратитесь к Zen-Pas.',
      'chat.ocupado': 'Этот разговор уже ждёт ответа.',
      'chat.demasiadas': 'Слишком много ответов в процессе. Подождите или остановите один из них.',
      'chat.sin_respuesta':
        'Модель не вернула ответа. Повторите попытку или выберите другую модель.',
      'chat.combo_sin_opciones':
        'Сейчас нельзя использовать ни одного провайдера комбо (не хватает ключа или модели).',
      'voz.sin_via': 'Диктовка выключена. Включите её в ИИ › Голос.',
      'voz.audio_invalido': 'Записанное аудио недействительно. Попробуйте ещё раз.',
      'voz.audio_largo': 'Аудио длиннее {segundos} с.',
      'voz.sin_texto': 'В аудио ничего не удалось разобрать.',
      'voz.formato_local':
        'Локальное распознавание не поддерживает этот формат аудио: выберите провайдера в ИИ › Голос.',
      'voz.nube_sin_aceptar': 'Подтвердите в ИИ › Голос, что аудио покидает компьютер.',
      'voz.nube_sin_confirmar':
        'Перед сохранением отметьте, что понимаете: аудио покидает компьютер.',
      'voz.sin_modelo': 'Укажите модель распознавания в ИИ › Голос.',
      'voz.proveedor_sin_audio': 'Этот провайдер не умеет распознавать аудио.',
      'voz.argumento_invalido': 'Недопустимое значение в настройках голоса: {campo}.',
      'voz.ocupado': 'Диктовка уже распознаётся: дождитесь окончания.',
      'voz.proveedor_sin_voz': 'Этот провайдер не предлагает голоса (синтез речи).',
      'voz.texto_invalido': 'Текст для чтения вслух недопустим.',
      'voz.lectura_sin_proveedor': 'В ИИ › Голос не выбран голос провайдера.',
      'voz.lectura_nube_sin_aceptar': 'Подтвердите в ИИ › Голос, что текст покидает ваш компьютер.',
      'voz.lectura_nube_sin_confirmar':
        'Сначала примите предупреждение: читаемый текст покидает ваш компьютер.',
      'telegram.archivo_grande': 'Файл из Telegram слишком большой.',
      'telegram.pin_formato': 'PIN должен содержать от 6 до 12 цифр.',
      'telegram.pin_incorrecto': 'Неверный PIN. До блокировки осталось попыток: {restantes}.',
      'telegram.pin_bloqueado':
        'Удалённые действия заблокированы из-за неверных PIN. Повторите через {minutos} мин или сбросьте PIN.',
      'telegram.pin_existe':
        'PIN уже есть. Чтобы изменить его, используйте «Изменить PIN» с текущим.',
      'telegram.sin_pin': 'Сначала создайте PIN в разделе «Безопасность (PIN)».',
      'telegram.codigo_incorrecto': 'Неверный код. Осталось попыток: {restantes}.',
      'telegram.codigo_caducado':
        'Срок кода истёк, он уже использован или попытки закончились. Запросите новый.',
      'telegram.codigo_limite': 'За последний час уже запрошено 3 кода. Подождите {minutos} мин.',
      'telegram.codigo_requerido': 'Введите код, отправленный на резервную почту.',
      'telegram.sin_correo': 'Резервная почта не привязана.',
      'telegram.correo_envio':
        'Не удалось отправить письмо. Проверьте провайдера в разделе «Почта».',
      'telegram.seguridad_no_guardada':
        'Не удалось сохранить попытку на диск: в целях безопасности PIN не проверялся. Проверьте место и права папки данных.',
      'telegram.autorizacion_requerida':
        'Чтобы изменить или удалить резервную почту, введите текущий PIN или код, отправленный на эту почту.',
      'chat.sin_confirmar': 'Подтвердите действие в диалоговом окне, прежде чем продолжить.',
      'chat.documento_tipo':
        'Такой тип файла нельзя прикрепить: используйте PDF, DOCX, XLSX, текст или код.',
      'chat.documento_grande': 'Документ слишком большой (не более {maximo}).',
      'chat.documento_invalido':
        'Документ повреждён или не соответствует типу, указанному в имени.',
      'chat.documento_peligroso':
        'Документ выглядит подделанным (ZIP-бомба или недопустимое содержимое) и не был открыт.',
      'chat.documento_cifrado': 'PDF защищён паролем: снимите защиту и прикрепите его снова.',
      'chat.documento_complejo':
        'Документ слишком большой или сложный для чтения: попробуйте с его частью.',
      'chat.documento_vacio':
        'В документе нет читаемого текста. Если это скан, используйте «Изображение в текст» в Инструментах.',
      'chat.documento_ocupado':
        'Читается другой документ или идёт преобразование: подождите немного.',
      'chat.documento_caducado': 'Документ больше не подготовлен: удалите его и прикрепите снова.',
      'chat.demasiados_documentos': 'Слишком много документов: не более {maximo} в сообщении.',
      'chat.documentos_sin_confirmar':
        'Сначала подтвердите, что содержимое документов будет отправлено в {proveedores}.',
      'telegram.token_invalido':
        'Этот текст не похож на токен Telegram. Он должен выглядеть так: 123456789:AAH… (его выдаёт @BotFather).',
      'telegram.token_rechazado':
        'Telegram не принимает этот токен. Проверьте, что он скопирован полностью, или запросите новый у @BotFather.',
      'telegram.sin_chat': 'Сначала привяжите чат: отправьте боту /start и подтвердите его здесь.',
      'telegram.sin_token': 'Сначала сохраните токен бота.',
      'telegram.sin_red': 'Не удалось подключиться к Telegram. Проверьте подключение к интернету.',
      'telegram.plazo': 'Telegram не ответил вовремя. Повторите попытку.',
      'telegram.respuesta_rara': 'Telegram ответил что-то неожиданное (код {estado}).',
      'telegram.limite': 'Telegram просит подождать {segundos} с, прежде чем продолжить.',
      'telegram.conflicto':
        'Другая программа читает сообщения этого бота (или активен вебхук). Используйте бота только для WolfCore Dev.',
      'telegram.sin_confirmar': 'Подтвердите действие в диалоговом окне, прежде чем продолжить.',
      'telegram.chat_no_pendiente':
        'Этого чата больше нет в списке ожидающих. Попросите снова отправить боту /start.',
      'telegram.ya_vinculado': 'Чат уже привязан. Отвяжите его, прежде чем одобрять другой.',
      'telegram.argumento_invalido': 'Недопустимый аргумент: {campo}.',
      'wsl.sin_confirmar': 'Подтвердите действие в диалоговом окне, прежде чем продолжить.',
      'wsl.virtualizacion_apagada':
        'Виртуализация отключена в микропрограмме (BIOS/UEFI) этого компьютера. Включите её там и повторите попытку.',
      'wsl.ocupado': 'Установка WSL уже выполняется.',
      'wsl.reinicio_fallo':
        'Не удалось запланировать или отменить перезагрузку. Если перезагрузка не была запланирована, отменять нечего.',
      'edicion.sin_confirmar': 'Подтвердите действие в диалоговом окне, прежде чем продолжить.',
      'edicion.sin_entender':
        'Установите флажок, подтверждающий, что Windows останется неактивированной.',
      'edicion.no_es_home':
        'Эта система Windows больше не значится как выпуск Home, поэтому ничего не изменено.',
      'edicion.no_leida': 'Не удалось определить выпуск Windows, поэтому ничего не изменено.',
      'edicion.ocupado': 'Действие с выпуском Windows уже выполняется.',
      'red.red_cambio':
        'Сеть изменилась во время поиска, поэтому он был остановлен. Повторите поиск.',
      'proyectos.paso_generar_no_omitible':
        'Шаги, создающие проект официальной командой, нельзя пропустить.',
      'proyectos.sin_venv':
        'Отсутствует виртуальное окружение .venv: сначала выполните «Создать виртуальное окружение».',
      'ia.reglas_bloque_alterado':
        'Блок WolfCore Dev (между его метками) нельзя менять, удалять или добавлять отсюда: редактируйте только то, что вне его.',
      'ia.reglas_secreto':
        'Новый текст, похоже, содержит ключ или секрет: он не сохранён. Такие файлы обычно попадают в репозиторий.',
      'ia.plantillas_grande':
        'Файл больше {maximo} КБ: он не похож на файл шаблонов, ничего не импортировано.',
      'ia.plantillas_clave':
        'В файле есть поле ключа («{campo}»): из соображений безопасности ничего не импортировано. Шаблоны никогда не содержат ключей.',
      'ia.plantillas_url':
        'Адрес «{nombre}» не является безопасным http(s) или не официальный для своего типа: ничего не импортировано.',
      'ia.plantillas_nombre_repetido':
        'Имя «{nombre}» встречается дважды: измените его, чтобы импортировать.',
      'ia.plantillas_nombre_existe':
        'Провайдер с именем «{nombre}» уже есть: дайте ему другое имя, чтобы импортировать.',
      'ia.plantillas_invalidas':
        'Файл шаблонов недопустим или содержит лишнее (ключ, небезопасный адрес, дополнительные поля): ничего не импортировано.',
      'ia.plantillas_sin_confirmar': 'Подтвердите импорт шаблонов провайдеров.',
      'conversor.rango_invalido':
        'Указаны недопустимые страницы: используйте номера из документа, например 1-3, 5.',
      'conversor.pocos_pdf': 'Для объединения нужно от 2 до 50 PDF.',
      'herramientas.fuente_no_es_tuya':
        'Этот шрифт не установлен для вашего пользователя: можно удалять только пользовательские шрифты.',
      'plantillas.sin_archivos':
        'В папке нет файлов для сохранения: всё исключено (например .env, vendor или node_modules).',
      'herramientas.politica_directiva':
        'Политику выполнения PowerShell задают правила вашей организации: изменить её здесь нельзя.',
      'herramientas.fuente_fallo':
        'Не удалось установить шрифт. Проверьте подключение к интернету и повторите попытку.',
      'doctor.puerto_huerfano':
        'Порт {puerto} службы {servicio} занят оставшимся процессом WolfCore Dev ({proceso}).',
      'doctor.puerto_mismo':
        '{servicio} уже запущен вне WolfCore Dev ({programa}). Вы можете использовать его как есть или закрыть, чтобы им управлял WolfCore Dev.',
      'respaldo_nube.carpeta_invalida':
        'Эту папку использовать нельзя: выберите существующую обычную папку (не ссылку, не корень диска и не папку данных WolfCore Dev).',
      'respaldo_nube.no_escribe':
        'Не удалось записать в выбранную папку. Убедитесь, что она существует и что у вас есть права на запись.',
      'respaldo_nube.verificacion':
        'Копия не прошла проверку, поэтому не была сохранена. Ни одна из прежних копий не удалена.',
      'respaldo_nube.archivo_invalido': 'Этот файл не является резервной копией WolfCore Dev.',
      'copias.sin_destino': 'Выберите, где хранить резервные копии.',
      'copias.en_curso': 'Копия уже создаётся. Дождитесь её завершения.',
      'copias.fallo': 'Не удалось сделать резервную копию.',
      'copias.nada_que_copiar': 'С выбранными параметрами копировать нечего.',
      'copias.nada_que_restaurar': 'Выберите, что восстановить.',
      'copias.proyecto_sin_carpeta': 'Папка проекта не существует.',
      'copias.demasiado_grande': 'Копия была бы слишком большой (до {maximo} ГБ).',
      'copias.no_escribe':
        'Не удалось записать в папку копий. Проверьте, что она существует и доступна для записи.',
      'copias.verificacion': 'Копия не прошла проверку и не была сохранена.',
      'copias.no_encontrada': 'Этой копии больше нет в месте хранения.',
      'copias.copia_danada': 'Копия повреждена или изменена: ничего не восстановлено.',
      'copias.contrasena_requerida': 'Введите пароль копий.',
      'copias.contrasena_incorrecta': 'Неверный пароль: ничего не восстановлено.',
      'copias.contrasena_debil': 'Пароль должен содержать не менее {minimo} символов.',
      'copias.clave_ilegible': 'Не удалось прочитать сохранённый ключ копий: введите его снова.',
      'copias.sin_cifrado_sistema':
        'Этот компьютер не может хранить зашифрованные ключи (системное шифрование недоступно).',
      'copias.confirmacion': 'Подтвердите восстановление, чтобы продолжить.',
      'copias.no_preparada': 'Откройте копию снова, чтобы восстановить её.',
      'copias.sin_carpeta': 'Выберите папку для восстановления.',
      'copias.destino_existe':
        'В месте назначения уже есть папка или файл с таким именем: ничего не записано.',
      'copias.instancia_apagada':
        'Запустите экземпляр WolfCore Dev {instancia}, чтобы использовать его базу.',
      'copias.instancia_incompatible':
        'База относится к другому движку, чем экземпляр {instancia}.',
      'copias.s3_invalido': 'Поле «{campo}» хранилища S3 недействительно.',
      'copias.s3_sin_https':
        'Endpoint S3 должен использовать HTTPS (без него можно только 127.0.0.1 или [::1]).',
      'copias.s3_sin_claves': 'Не указан ключ доступа или секретный ключ S3.',
      'copias.s3_credenciales': 'Хранилище отклонило ключи доступа.',
      'copias.s3_no_existe': 'Такого бакета в хранилище нет.',
      'copias.s3_red': 'Не удалось подключиться к хранилищу S3. Проверьте endpoint и сеть.',
      'copias.s3_respuesta': 'Хранилище S3 ответило ошибкой ({estado}).',
      'copias.sin_cifrar':
        'Эта копия не зашифрована, хотя копии шифруются: её происхождение проверить нельзя.',
      'copias.nombre_no_coincide':
        'Копия не соответствует своему имени (другая дата, компьютер или тип): ничего не восстановлено.',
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
        'У Zen-Pas уже есть вопросы в обработке: дождитесь их завершения или отмените их.',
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
      'tuneles.sitio_no_confiable': p12Ru.codigos['tuneles.sitio_no_confiable'],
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
      'red.mac_invalida': 'MAC-адрес недействителен.',
      'red.alias_invalido': 'Это имя устройства недопустимо.',
      'red.conocidos_llenos': 'Сохранено слишком много устройств.',
      'red.recurso_no_valido': 'Этого ресурса нет в списке устройства.',
      'red.carpeta_no_valida': 'Эту общую папку отсюда удалить нельзя.',
      'red.lectura_fallo': 'Не удалось прочитать сеть этого компьютера.',
      'red.quitar_fallo': 'Не удалось закрыть общий доступ к папке.',
      'red.velocidad_fallo': 'Не удалось измерить скорость: проверьте соединение.',
      'red.ip_publica_fallo': 'Не удалось узнать публичный IP: проверьте соединение.',
      'compartir.confirmacion_requerida':
        'Публикацию в интернете необходимо подтвердить в окне WolfCore Dev.',
      'compartir.topes_invalidos':
        'Недопустимые лимиты: на файл — от 1 до 4096 МБ, общий — от 1 до 16384 МБ, и лимит на файл не может превышать общий.',
      'compartir.ftp_sin_red':
        'Этот компьютер не подключён к локальной сети: делиться по FTP не с кем.',
      'compartir.ftp_sin_puerto':
        'Нет свободного порта для FTP общего доступа (2122–2141): закройте программу, которая их занимает.',
      'contenedores.sin_maquina':
        'У Podman нет машины: сначала создайте её в разделе «Контейнеры».',
      'contenedores.maquina_existe': 'У Podman уже есть машина: другая не создаётся.',
      'contenedores.maquina_ocupada': 'С машиной Podman уже выполняется операция.',
      'contenedores.maquina_fallo':
        'Podman не смог завершить операцию с машиной (код {codigo}). Проверьте показанные сообщения Podman.',
      'contenedores.maquina_plazo':
        'Операция с машиной Podman заняла слишком много времени и была прервана.',
      'contenedores.maquina_cancelada': 'Операция с машиной Podman отменена.',
      'compartir.ftp_subir_archivo':
        'Чтобы разрешить загрузку, откройте доступ к папке (а не к файлу).',
      'compartir.destino_sitio':
        'Папка сайта или проекта (и всё внутри неё) не подходит для приёма файлов: выберите другую.',
      'ia.ollama_ajeno':
        'Запустите Ollama из WolfCore Dev, чтобы скачивать или удалять модели: этой Ollama управляет другая программа.',
      'compartir.ocupado': 'Что-то уже опубликовано: сначала остановите общий доступ.',
      'compartir.ruta_invalida': 'Выберите существующую папку или файл.',
      'compartir.duracion_invalida': 'Выберите 15 минут, 1 час, 24 часа или 7 дней.',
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
      'inspector.puerto_invalido':
        'Выберите порт от {min} до 65535 или оставьте поле пустым, чтобы использовать свободный.',
      'inspector.puerto_ocupado':
        'Порт {puerto} уже занят. Выберите другой или оставьте поле пустым.',
      'inspector.inactivo': 'Инспектор не слушает. Сначала нажмите «Запустить».',
      'inspector.peticion_no_existe':
        'Этого запроса больше нет: он очищен или удалён из-за лимита памяти.',
      'inspector.respuesta_invalida':
        'Ответ недопустим ({campo}). Проверьте код (200–599), заголовки и тело (до 64 КБ).',
      'inspector.metodo_no_reenviable': 'Метод {metodo} нельзя отправить повторно.',
      'inspector.cuerpo_no_reenviable':
        'Тело обрезано или двоичное: его нельзя отправить повторно как есть.',
      'inspector.confirmacion_requerida':
        'Открытие инспектора в интернет нужно подтвердить в окне. Ничего не открыто.',
      'inspector.secreto_invalido': 'Вставьте секрет вебхука (от 1 до 1024 символов).',
      'inspector.fallo': 'Не удалось выполнить действие инспектора.',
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
      'reverb.no_confiado': p12Ru.codigos['reverb.no_confiado'],
      'reverb.sin_paquete':
        'Отсутствует пакет laravel/reverb: установите его командой composer require laravel/reverb.',
      'reverb.sin_confirmar': 'Подтвердите, что хотите включить Reverb.',
      'reverb.sin_activar': 'Сначала включите Reverb в проекте.',
      'env.meilisearch_no_disponible':
        'Meilisearch не установлен: установите его в разделе «Службы».',
      'env.redis_no_disponible': 'Redis не установлен: установите его в разделе «Службы».',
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
      'bd.registro_confirmar':
        'Журнал запросов влияет на весь сервер: это нужно подтвердить. Ничего не изменено.',
      'bd.registro_motor_no_soportado': 'Журнал запросов доступен для MySQL, MariaDB и PostgreSQL.',
      'bd.registro_no_gestionada':
        'Доступно только для сервера под управлением WolfCore Dev: на внешнем это изменило бы настройки другой программы.',
      'bd.registro_minutos_invalidos': 'Автоотключение должно быть от {min} до {max} минут.',
      'bd.registro_fallo':
        'Не удалось прочитать или изменить журнал запросов. Проверьте, что сервер запущен.',
      'bd.explorador_motor_no_soportado':
        'Обозреватель данных работает с MySQL, MariaDB и PostgreSQL.',
      'bd.explorador_base_no_existe': 'База данных не существует на этом сервере.',
      'bd.explorador_tabla_no_valida': 'Выберите таблицу для просмотра.',
      'bd.explorador_tabla_no_existe': 'Таблица не существует в этой базе данных.',
      'bd.explorador_filtro_no_valido': 'Фильтр или порядок сортировки недействительны.',
      'bd.explorador_sql_vacio': 'Введите запрос.',
      'bd.explorador_una_sentencia': 'Выполняйте по одной инструкции за одну запись.',
      'bd.explorador_solo_lectura':
        'В режиме чтения разрешены только запросы (SELECT, WITH, SHOW, DESCRIBE, EXPLAIN, TABLE или VALUES). Чтобы изменить данные, используйте режим записи.',
      'bd.lector_no_disponible':
        'Не удалось открыть режим чтения: пользователь только для чтения недоступен.',
      'bd.pgadmin_no_disponible': 'pgAdmin нельзя открыть отсюда.',
      'bd.pgadmin_no_reparado':
        'Не удалось починить pgAdmin. Если он открыт, закройте его и повторите попытку.',
      'bd.pgadmin_clave_perdida':
        'Пароль pgAdmin потерян. Нажмите «Сбросить pgAdmin», чтобы начать заново.',
      'bd.pgadmin_restablecer_innecesario': 'Сбросить pgAdmin можно только при утере пароля.',
      'herramienta.dbeaver_no_disponible': 'DBeaver нельзя открыть отсюда.',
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
      'apps.sin_confirmar': 'Подтвердите удаление в диалоговом окне, прежде чем продолжить.',
      'apps.id_invalido': 'Этого приложения нет в списке тех, которые можно удалить.',
      'dns.sin_confirmar': 'Подтвердите смену DNS в окне, прежде чем продолжить.',
      'dns.id_invalido': 'Это сетевое подключение недействительно.',
      'dns.proveedor_invalido': 'Этот поставщик DNS недоступен.',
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
    avisoPanel:
      'Панель сохраняет в этом браузере ключ, который вы в неё вставите. Используйте приватное окно или очистите данные сайта после работы и не используйте её в общем браузере.',
    abrirPanel: 'Открыть веб-панель',
    grupos: {
      complementos: 'Дополнения',
    },
    gruposAyuda: {
      complementos:
        'Программы, сопровождающие ваши службы: FTP и средства администрирования баз данных.',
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
    catalogoFijo: 'Нет связи: список из комплекта WolfCore Dev; новых версий может не быть.',
    catalogoCache: (h: number) =>
      h < 1
        ? 'Нет связи: список сохранён менее 1 ч назад; новых версий может не быть.'
        : `Нет связи: список сохранён ${h} ч назад; новых версий может не быть.`,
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
    tokenCambiar: 'Изменить',
    tokenGuardadoOk: 'Токен сохранён на этом компьютере (в зашифрованном виде).',
    guardarSinToken: 'Токен отсутствует: вставьте его, чтобы сохранить.',
    guardarSinCuenta: 'Подключите учётную запись Cloudflare, чтобы сохранить.',
    sinAtar: 'Не привязан',
    sinAtarAyuda:
      'Не удалось привязать этот туннель к закрытию WolfCore Dev: при аварийном завершении приложения он может остаться открытым. При следующем запуске он закроется автоматически.',
    ngrokAyuda:
      'Установите ngrok в разделе «Службы» (официальная загрузка с проверенной контрольной суммой SHA-256) или используйте тот, что уже есть на этом компьютере. Authtoken также сохраняется там, в блоке «Подключение учётной записи ngrok». Глобальная конфигурация ngrok не затрагивается.',
    sinConfianza: p12Ru.confianza.tunel,
  },
  tuneles: {
    compartido: {
      titulo: 'Сейчас открыт доступ к папке или файлу',
      dejar: 'Закрыть доступ',
    },
    manuales: 'Ручные туннели: папка и FTP…',
    manualesAyuda: 'Пошаговое руководство по cloudflared и ngrok с предупреждениями о FTP и TCP.',
    dominiosAyuda: 'Обзор доменов и поддоменов всех ваших проектов.',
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
    plantillas: {
      abrirArchivo: 'Открыть файл .json…',
      oPegar: 'Или вставьте текст экспортированного файла:',
      guardadoArchivo: (n: number) => `Шаблоны сохранены в файл (${n}), без ключей.`,
      vistaPrevia: (n: number) => `Будет добавлено провайдеров: ${n}, без ключей:`,
      yaExiste: 'Провайдер с таким именем уже есть: дайте ему другое, чтобы импортировать.',
      nuevoNombre: (nombre: string) => `Новое имя для «${nombre}»`,
      exportar: 'Экспорт шаблонов',
      importar: 'Импорт шаблонов',
      exportado: (n: number) => `Шаблоны скопированы (${n}), без ключей.`,
      titulo: 'Импорт шаблонов провайдеров',
      pegar: 'Вставьте сюда экспортированный текст',
      revisar: 'Проверить',
      sinClaves:
        'Шаблоны не содержат ключей: каждый провайдер запросит свой. Если в файле есть что-то подозрительное (ключ, небезопасный адрес), он отклоняется целиком.',
      importarN: (n: number) => `Импортировать: ${n}`,
      importado: (n: number) => `Импортировано: ${n} (без ключей: добавьте ключ каждому).`,
    },
    dialogo: {
      nombreObligatorio: 'Введите имя поставщика.',
      urlInvalida:
        'Адрес должен начинаться с https://. Без шифрования допустим только http://127.0.0.1 (ваш компьютер), без пользователя, пробелов и параметров.',
      claveLarga:
        'Ключ слишком длинный (не более 512 символов): проверьте, что вставлен только ключ.',
      claveMalFormada: 'Ключ не может содержать пробелы, переводы строки и буквы с диакритикой.',
      avanzado: 'Дополнительно',
    },
    guia: {
      titulo: 'Краткое руководство: ИИ в облаке',
      queEs:
        'Облачный провайдер — это компания, которая запускает модели ИИ на своих серверах. Вы пользуетесь ими через интернет со своей учётной записью, а не устанавливаете модель на этот компьютер.',
      apiKey:
        'API-ключ — это длинный пароль, который выдаёт провайдер. WolfCore Dev хранит его в зашифрованном виде на этом компьютере, никогда не записывает в файлы конфигурации и больше не показывает.',
      plantilla: 'Использовать шаблон',
      openrouter:
        'Одна учётная запись и один ключ для множества моделей разных компаний; некоторые бесплатны. Удобно для проб.',
      nvidia:
        'Каталог build.nvidia.com с интерфейсом, совместимым с OpenAI (https://integrate.api.nvidia.com/v1). Ключ запрашивается на этом сайте.',
      omniroute:
        'Шлюз, который работает на вашем компьютере (npm-пакет «omniroute», лицензия MIT) и распределяет запросы между несколькими провайдерами с одного локального адреса: http://127.0.0.1:20128/v1.',
      comprobando: 'Проверка OmniRoute…',
      instalado: 'Установлен (версия {version}).',
      instaladoSinVersion: 'Установлен.',
      noInstalado: 'Установка не найдена. WolfCore Dev может установить его за вас этой командой:',
      comprobar: 'Проверить снова',
      anadir: 'Добавить OmniRoute как провайдера',
      anadido: 'OmniRoute уже в вашем списке провайдеров.',
      anadidoOk:
        'OmniRoute добавлен. Не хватает ключа доступа: создайте его в панели OmniRoute и вставьте при изменении провайдера.',
      cuandoTitulo: 'Что мне подойдёт?',
      cuandoOpcion: 'Вариант',
      cuandoSi: 'Подходит, если…',
      cuandoLocalNombre: 'Локальные модели',
      cuandoFilas: {
        gemini: 'вы хотите начать бесплатно, без карты, с моделями Google (AI Studio).',
        groq: 'вам нужен бесплатный тариф для открытых моделей вроде gpt-oss-120b.',
        openrouter:
          'вы хотите попробовать много моделей разных компаний с одним аккаунтом и одним ключом; модели с «:free» ничего не стоят.',
        mistral:
          'вам нужны модели Mistral и вы готовы платить: у API больше нет бесплатного использования.',
        cerebras:
          'вы хотите попробовать большую открытую модель вроде gpt-oss-120b с кредитом 5 USD; потребуется способ оплаты.',
        huggingface:
          'вы уже пользуетесь Hugging Face и хотите его модели с оплатой по факту использования или за счёт ежемесячных кредитов аккаунта PRO.',
        cloudflare: 'вам нужна бесплатная дневная квота (10 000 нейронов в день) без предоплаты.',
        nvidia: 'у вас уже есть аккаунт NVIDIA или нужны её модели; доступ для тестов бесплатный.',
        omniroute:
          'вы используете несколько провайдеров или бесплатных квот и хотите один локальный адрес для всех.',
        local:
          'вы не хотите, чтобы что-либо покидало ваш компьютер, или предпочитаете не зависеть от интернета и квот: используйте Ollama или LM Studio на другой вкладке.',
      },
      omni: {
        paso1: '1. Установить',
        paso2: '2. Запустить',
        paso3: '3. Создать ключ в панели',
        paso4: '4. Добавить как провайдера',
        iniciar: 'Запустить OmniRoute',
        iniciarAyuda:
          'WolfCore Dev запускает его в фоне только на 127.0.0.1 (не виден с других компьютеров) и останавливает при закрытии приложения.',
        arrancando: 'Запуск OmniRoute… В первый раз это может занять до минуты.',
        detener: 'Остановить',
        gestionado: 'Работает: запущен WolfCore Dev на {host}:{puerto}.',
        ajeno:
          'На {host}:{puerto} что-то отвечает, и это запустил не WolfCore Dev (отсюда не остановить). Если это ваш OmniRoute, переходите к шагу 3.',
        terminal: 'Открыть терминал с командой',
        comandoAyuda:
          'Или запустите его сами в терминале (кнопка уже привязывает его к 127.0.0.1):',
        errorProceso: 'OmniRoute остановился при запуске. Посмотрите последние строки его журнала.',
        registro: 'Журнал OmniRoute (последние строки)',
        sinAtar: 'Не удалось связать его с закрытием WolfCore Dev: остановите его перед выходом.',
        panel: 'Открыть панель OmniRoute',
        panelAyuda:
          'В панели откройте «Endpoints», создайте API-ключ и скопируйте его. В первый раз она попросит создать пароль для входа.',
        clave: 'API-ключ OmniRoute',
        claveAyuda:
          'Обязательно: вставьте ключ, созданный в панели OmniRoute. Он хранится в зашифрованном виде на этом компьютере, как и другие ключи, и больше не показывается.',
        anadirProbar: 'Добавить и проверить подключение',
        guardarProbar: 'Сохранить ключ и проверить',
        sigueSinResponder: 'Проверено: по-прежнему не отвечает на {host}:{puerto}.',
        responde: 'Проверено: на {host}:{puerto} что-то отвечает.',
        claveAuto:
          'Оставьте поле пустым, чтобы использовать ключ, созданный WolfCore Dev, или вставьте другой, созданный в панели. Он хранится в зашифрованном виде и больше не показывается.',
        claveWolf:
          'WolfCore Dev запустил его с обязательным ключом: создал собственный ключ, хранит его в зашифрованном виде на этом компьютере и сам указывает его у провайдера. Создавать другой в панели не нужно.',
        ajenoSinControl:
          'Он работает вне контроля WolfCore; если он не требует ключа, им может воспользоваться любая программа на вашем компьютере.',
      },
      documentacion: 'Документация',
    },
    pestanas: {
      etiqueta: 'Разделы ИИ',
      agentes: 'Агенты',
      nube: 'Облако',
      local: 'Локальные модели',
    },
    nube: {
      agregarAyuda:
        'Регистрирует облачный ИИ-сервис с вашим собственным ключом. Руководства выше открывают эту же форму уже заполненной; используйте эту кнопку для сервиса, которого в них нет.',
    },
  },
  iaProyecto: {
    hostPrivado:
      'Базовый URL указывает на компьютер в вашей локальной сети или на адрес канального уровня: ваш ключ будет отправлен на этот компьютер. Подтвердите, что он ваш и надёжный.',
    pestanas: {
      uso: 'Использование',
      combos: 'Комбо',
      reglas: 'Правила',
    },
    reglas: {
      editarAyuda:
        'Здесь можно менять остальную часть файла. Блок WolfCore Dev (между его метками) редактировать нельзя: он остаётся как есть. Изменения показываются, а перед записью сохраняется копия с датой.',
      estadoExiste: (kb: string) => `Есть · ${kb}`,
      estadoNuevo: 'Не существует: будет создан при сохранении',
      guardarCambios: 'Сохранить изменения',
      editorEtiqueta: 'Содержимое файла',
      titulo: 'Правила ИИ для проекта',
      proyecto: 'Проект',
      archivo: 'Файл',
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
      salud: {
        sinDatos: 'Не измерено',
        sano: 'Отвечает нормально',
        lento: 'Медленно',
        falla: 'Сбои',
        medir: 'Измерить',
        ayuda:
          'Измеряется по списку моделей (ничего вашего не отправляется) и тестами комбо; действует только в этой сессии.',
      },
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
        estrategias: {
          prioridad: 'Приоритет',
          rapida: 'Самый быстрый',
          rotacion: 'Ротация',
        },
        estrategia: 'Стратегия',
        estrategiaAyuda:
          'Приоритет: в заданном порядке. Самый быстрый: начинает с того, кто ответил быстрее (измеряется кнопкой «Измерить» и тестами). Ротация: каждый раз начинает с другого.',
        plazo: 'Ждать каждого провайдера (секунд)',
        plazoAyuda:
          'Если провайдер завис и не ответил за это время, пробуется следующий (от 3 до 60).',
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
      capacidades: {
        vision: 'Зрение',
        herramientas: 'Инструменты',
        razonamiento: 'Рассуждение',
        codigo: 'Код',
        embeddings: 'Эмбеддинги',
        contextoLargo: 'Длинный контекст',
        aviso:
          'Возможности берутся из таблицы известных моделей; у модели, которой в ней нет, они не показываются.',
      },
      etiquetas: {
        recomendado: 'Рекомендуется',
        liviano: 'Лёгкая',
        equilibrado: 'Сбалансированная',
        pesado: 'Тяжёлая',
        dificil: 'Тяжело для этого компьютера',
      },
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
      abrirBaseAdminer: (base: string) => `Открыть «${base}» в Adminer`,
      opcionPgAdmin: 'Открыть в pgAdmin',
      verEnBases: 'Показать в «Базах данных»',
      conectarRedis: 'Подключить Redis',
      redisYaConectado: (url: string) => `.env уже использует ${url}.`,
      redisDistintaTitulo: 'У REDIS_URL уже другое значение',
      redisDistintaTexto: (url: string) =>
        `Оно будет заменено в той же строке на ${url}. Сначала вы увидите предпросмотр, и будет сохранена копия .env.`,
      redisDistintaConfirmar: 'Посмотреть изменение',
    },
  },
  panel: {
    actividadDisco: {
      titulo: 'Диск',
      unidad: 'Выбор диска',
      activo: 'Активность',
      ayudaActivo: 'Активное время: доля времени, когда диск читал или записывал данные.',
      lectura: 'Чтение',
      escritura: 'Запись',
      tipo: 'Тип',
      tipoAyuda:
        'Тип накопителя и способ подключения. Windows не сообщает форм-фактор (M.2 или 2,5"); SSD NVMe почти всегда M.2.',
      noDisponible: 'Активность диска недоступна в этой системе.',
      graficaActivo: (unidad: string, valor: string) =>
        `График активного времени диска ${unidad} за последние 5 минут; сейчас ${valor}`,
      graficaTransferencia: (unidad: string, lectura: string, escritura: string) =>
        `График чтения и записи диска ${unidad} за последние 5 минут; чтение ${lectura}, запись ${escritura}`,
    },
    insignias: {
      memoriaAlta: 'Много памяти',
    },
    discos: {
      salud: 'Состояние диска',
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
    copiarTexto: 'Скопировать текст со снимка (изображение в текст, на этом компьютере)',
    textoCopiado: (n: number) => `Текст скопирован (${n} симв.)`,
    textoSinMotor: 'Распознавание изображений недоступно.',
    textoSinIdioma:
      'Установите язык в Инструменты › Изображение в текст, чтобы читать текст со снимка.',
    textoVacio: 'На снимке текст не найден.',
    errorTexto: 'Не удалось прочитать текст со снимка.',
    grabacion: {
      errores: {
        permiso:
          'Система не разрешила запись. Предоставьте разрешение на запись экрана (или микрофона) и повторите попытку.',
        sin_fuente: 'Выбранного экрана или окна больше нет. Обновите список и выберите другое.',
        codec: 'Этот компьютер не может кодировать видео WebM.',
        escritura: 'Не удалось записать видео на диск. Проверьте свободное место.',
        otro: 'Запись остановлена из-за ошибки. Записанное до этого момента сохранено, если это было возможно.',
      },
      calidades: {
        baja: 'Низкое',
        media: 'Среднее',
        alta: 'Высокое',
      },
      ayuda:
        'Записывайте весь экран, окно или область в видео WebM или MP4. Всё происходит на этом компьютере: ничего не отправляется в сервисы. Без вашего подтверждения запись не начинается.',
      noDisponible: 'Этот компьютер сейчас не позволяет записывать экран.',
      queGrabar: 'Что записывать',
      pantalla: 'Весь экран',
      ventana: 'Окно',
      area: 'Область',
      actualizarLista: 'Обновить список',
      sinPantallas: 'Экраны не найдены.',
      sinVentanas: 'Нет открытых окон для записи.',
      elegirArea: 'Выбрать область…',
      otraArea: 'Выбрать другую область…',
      areaAyuda: 'Выделите на экране прямоугольник, который будет записан.',
      areaElegida: (ancho, alto) => `Выбранная область: ${ancho}×${alto} px`,
      opciones: 'Параметры',
      audioSistema: 'Звук системы',
      audioSoloWindows: 'Звук системы можно записывать только в Windows.',
      microfono: 'Микрофон',
      microfonoDispositivo: 'Устройство микрофона',
      microfonoPredeterminado: 'По умолчанию в системе',
      buscarMicrofonos: 'Найти микрофоны',
      microfonoAyuda:
        'Поиск на мгновение включает микрофон, чтобы прочитать названия; ничего не записывается.',
      fps: 'Кадров в секунду',
      calidad: 'Качество',
      cuentaAtras: 'Обратный отсчёт 3 секунды',
      excluirWolf: 'Скрыть WolfCore из записи',
      excluirAyuda:
        'Окна WolfCore (и плавающий индикатор) не попадут в видео. Вы их по-прежнему видите.',
      atajoDetener: 'Сочетание для остановки',
      pulseAtajo: 'Нажмите клавиши…',
      cambiar: 'Изменить',
      atajoAyuda: 'Сочетание действует только во время записи; после неё освобождается.',
      topeDuracion: 'Максимальная длительность',
      minutos: 'мин',
      topeTamano: 'Максимальный размер',
      privacidad:
        'Будет записано всё, что появится на выбранном экране, включая пароли, сообщения и уведомления. Закройте всё лишнее до начала записи.',
      iniciar: 'Начать запись…',
      formatoNota:
        'Сохраняется в WebM (VP9 или VP8 со звуком Opus). Для преобразования в MP4 нужен ffmpeg, которого пока нет в каталоге WolfCore Dev, поэтому ничего не преобразуется и не скачивается.',
      alternativaTitulo: 'Альтернатива: средство записи вашей системы',
      confirmarTitulo: 'Начать запись?',
      confirmarTexto:
        'Проверьте, что будет записано. Запись начнётся только после нажатия «Начать запись».',
      si: 'Да',
      no: 'Нет',
      confirmarDetener: 'Как остановить',
      confirmarDetenerValor: (atajo) => `Кнопка «Остановить» на индикаторе или ${atajo}`,
      confirmarLimite: 'Останавливается сама при',
      confirmarLimiteValor: (minutos, mb) => `${minutos} мин или ${mb} МБ`,
      empezar: 'Начать запись',
      cancelar: 'Отмена',
      enCursoTitulo: 'Идёт запись',
      grabando: 'Запись',
      enPausa: 'Пауза',
      guardando: 'Сохранение…',
      preparando: 'Подготовка…',
      pausar: 'Пауза',
      reanudar: 'Продолжить',
      detener: 'Остановить',
      cercaDuracion: 'Скоро будет достигнут предел длительности: запись остановится сама.',
      cercaTamano: 'Скоро будет достигнут предел размера: запись остановится сама.',
      atajoEnCurso: (atajo) => `Сочетание для остановки: ${atajo}`,
      atajoOcupado: 'Сочетание занято другой программой; используйте кнопку «Остановить».',
      terminadaTitulo: 'Запись завершена',
      recuperadaTitulo: 'Запись, восстановленная из прошлого сеанса',
      guardadaEn: 'Сохранено в',
      sinGuardar: 'Ещё не сохранена: находится во временной папке.',
      verVista: 'Открыть просмотр',
      guardar: 'Сохранить как…',
      descartar: 'Удалить',
      nueva: 'Новая запись',
    },
    guiaArea: 'Перетащите, чтобы выбрать область записи. Esc отменяет.',
    guiaTexto: 'Перетащите, чтобы выбрать область, текст которой нужно прочитать. Esc — отмена.',
    errorArea: 'Эта область слишком мала. Выберите другую.',
    realce: {
      titulo: 'Выделение текста',
      ninguno: 'Нет',
      contorno: 'Контур',
      sombra: 'Тень',
    },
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
      cuentaPantalla: (segundos: number): string =>
        `Через ${segundos} с будет снят ВЕСЬ экран вместе со всем, что на нём будет видно (в том числе другие программы).`,
      pestanas: 'Снимок или запись',
      pestanaCaptura: 'Снимок',
      pestanaGrabacion: 'Запись',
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
    telegram: {
      activoAyudaConectado:
        'Включено: WolfCore Dev подключён к Telegram. Он только обращается к Telegram и не открывает порты.',
      activoAyudaSinConexion: 'Включено, но подключения к Telegram пока нет.',
      vinculoTitulo: 'Привязанный чат',
      vinculoAyuda:
        'Ботом может пользоваться только один личный чат. Отправьте боту /start из своего аккаунта Telegram: чат появится здесь для одобрения. Пока вы никого не одобрите, бот ничего не делает.',
      esperando: 'Ожидание: кто-нибудь должен отправить боту /start…',
      pendientesTitulo: 'Чаты, приславшие /start',
      sinUsuario: 'без @имени',
      aprobar: 'Одобрить',
      descartar: 'Отклонить',
      aprobarTitulo: 'Привязать этот чат?',
      aprobarTexto:
        '{nombre} ({usuario}, id {id}) сможет видеть состояние служб, включать и выключать их (с подтверждением) и задавать вопросы Zen-Pas. Одобряйте, только если это вы.',
      aprobarConfirmar: 'Да, это мой чат',
      vinculado: 'Привязан к {nombre} ({usuario}, id {id}).',
      desvincular: 'Отвязать',
      desvincularTitulo: 'Отвязать этот чат?',
      desvincularTexto:
        'Бот перестанет отвечать этому чату и присылать ему уведомления. Позже можно будет привязать другой чат.',
      desvincularConfirmar: 'Отвязать',
      avisosTitulo: 'Уведомления, отправляемые в Telegram',
      avisosAyuda:
        'Те же, что и в колокольчике, только отмеченные. Не чаще одного в минуту одного типа и 20 в час; в тексте никогда нет путей и ключей.',
      iaTitulo: 'Вопросы Zen-Pas',
      iaAyuda:
        'На свободный текст в чате отвечает Zen-Pas — с теми же правилами и той же защитой секретов.',
      iaModelo: 'Модель для ответов',
      iaLocal: 'Локальная модель (Ollama)',
      iaNube:
        'Эта модель работает в облаке: текст ваших вопросов покинет компьютер. Бот предупредит об этом в первый раз и дождётся вашего «Да».',
      iaNubeAceptada: 'Вы уже приняли это предупреждение для этой модели.',
      ignorados: 'Проигнорировано сообщений из других чатов: {n}',
      registroTitulo: 'Локальный журнал',
      registroAyuda:
        'Полученное и отправленное в привязанном чате, без токена и ключей. Хранится только на этом компьютере.',
      registroVacio: 'Пока ничего не было.',
      registroBorrar: 'Очистить журнал',
      sentidoRecibido: 'Получено',
      sentidoEnviado: 'Отправлено',
      sentidoSistema: 'Система',
      errorGuardar: 'Не удалось сохранить изменение Telegram',
      titulo: 'Telegram',
      descripcion:
        'Получайте уведомления WolfCore Dev на телефон и управляйте службами из личного чата. Порты не открываются: приложение лишь подключается к Telegram.',
      estadoConectado: 'Подключено',
      estadoDesconectado: 'Отключено',
      estadoError: 'Ошибка',
      estadoSinConfigurar: 'Не настроено',
      pasosTitulo: 'Как создать бота (один раз)',
      paso1: '1. В Telegram найдите @BotFather (у него синяя галочка) и отправьте ему /newbot.',
      paso2:
        '2. Выберите имя бота, затем имя пользователя, оканчивающееся на «bot», например my_wolfcore_bot.',
      paso3:
        '3. @BotFather ответит токеном — строкой вида 123456789:AAH… Скопируйте её. Тот, у кого есть токен, управляет ботом: никому его не передавайте.',
      paso4:
        '4. Вставьте его ниже и нажмите «Сохранить и проверить». Он хранится на этом компьютере в зашифрованном виде и больше не показывается.',
      tokenEtiqueta: 'Токен бота',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato: 'Не похоже на токен Telegram: цифры, двоеточие и буквы, без пробелов.',
      guardarProbar: 'Сохранить и проверить',
      cambiar: 'Изменить',
      probar: 'Проверить',
      quitar: 'Удалить токен',
      cancelar: 'Отмена',
      tokenGuardado: 'Токен сохранён (зашифрован)',
      botEs: 'Ваш бот — @{usuario}.',
      abrirBot: 'Откройте t.me/{usuario} в Telegram и отправьте /start.',
      probarOk: 'Telegram ответил: бот @{usuario} работает.',
      quitarTitulo: 'Удалить токен Telegram?',
      quitarTexto:
        'Зашифрованный токен будет удалён, чат отвязан, бот перестанет работать. Чтобы снова им пользоваться, нужно будет вставить токен заново.',
      quitarConfirmar: 'Удалить токен',
      activo: 'Telegram включён',
      activoAyuda: 'В выключенном состоянии WolfCore Dev не подключается к Telegram.',
    },
    herramientas: {
      pathAbrirVariables: 'Открыть переменные среды',
    },
    indiceAria: 'Разделы настроек',
    avisos: {
      tipos: {
        'salud-disco': 'Уведомления о состоянии диска',
        'copia-seguridad': 'Уведомления о резервных копиях',
        github: githubRu.tipoAviso,
      },
    },
  },
  avisos: {
    verSaludDiscos: 'Открыть состояние дисков',
    hacerRespaldo: 'Сделать резервную копию',
  },
  herramientas: {
    diff: {
      vacio: 'Введите или загрузите текст для сравнения.',
    },
    analizadorUrl: {
      copiarConClave: 'Копировать (с паролем)',
      copiarSinClave: 'Копировать без пароля',
      avisoSinTls:
        'Используется схема без шифрования (http, ws или ftp): всё, что идёт по сети, можно прочитать и изменить.',
      avisoCredenciales:
        'В URL есть имя пользователя или пароль. Не делитесь ей и не оставляйте на виду: любой, кто её увидит, сможет ими воспользоваться.',
      avisoHomografo:
        'Имя смешивает алфавиты или использует буквы, похожие на латинские ({etiquetas}): это может быть омограф, выдающий себя за другой сайт.',
      avisoRastreo: 'Похоже на ссылку с отслеживанием: {claves}.',
      avisoEsquema: 'Схемы не было: принято https://.',
      quitarRastreo: 'Убрать отслеживание',
      resultado: 'Итоговый URL',
      componente: 'Кодирование и декодирование компонента',
      componenteAyuda:
        'Удобно для значения параметра или сегмента пути (процентное кодирование: пробел = %20).',
      codificar: 'Кодировать',
      decodificar: 'Декодировать',
      decodificarMal: 'Недопустимая последовательность %: декодирование невозможно.',
      ayuda:
        'Вставьте URL, чтобы увидеть его по частям, изменить параметры и обнаружить отслеживание или подозрительные ссылки. Всё происходит на этом компьютере: сетевые запросы не отправляются.',
      entrada: 'URL для анализа',
      limpiar: 'Очистить',
      invalida: 'Это не похоже на корректный URL.',
      larga: 'URL слишком длинный (максимум {maximo} символов).',
      esquema: 'Схема',
      usuario: 'Пользователь',
      clave: 'Пароль',
      host: 'Хост',
      hostUnicode: 'В Юникоде',
      puerto: 'Порт',
      puertoDefecto: '{puerto} (по умолчанию для схемы)',
      ninguno: '(нет)',
      ruta: 'Путь',
      segmentos: 'Сегменты (декодированные)',
      fragmento: 'Фрагмент',
      parametros: 'Параметры запроса',
      colClave: 'Ключ',
      colValor: 'Значение',
      anadir: 'Добавить параметр',
      quitar: 'Удалить параметр {clave}',
    },
    areaJuego: {
      abrirArchivo: 'Открыть файл…',
      guardarArchivo: 'Сохранить как…',
      guardado: 'Сохранено: {archivo}.',
      salida: 'Стандартный вывод',
      salidaError: 'Вывод ошибок',
      sinSalida: '(пусто)',
      truncada: 'Обрезано до {tope}: вывод длиннее показанного.',
      codigoSalida: 'Код завершения',
      tiempo: 'Время',
      finPlazo: 'Остановлено по истечении лимита {segundos} с.',
      finDetenido: 'Остановлено до завершения.',
      senal: 'Завершено сигналом {senal}.',
      vacio: 'Напишите код для запуска.',
      editorAria: 'Код фрагмента',
      ayuda:
        'Напишите фрагмент, выберите язык и нажмите «Запустить». Удобно для практики и проверки знаний без создания проекта.',
      aviso:
        'Код выполняется на ВАШЕМ компьютере с вашими правами: он может читать, изменять и удалять ваши файлы и пользоваться сетью. Это не изолированная среда (не песочница). Запускайте только понятный вам код.',
      nota: 'Каждый запуск использует собственную временную папку, которая удаляется по окончании, минимальное окружение (без переменных и ключей WolfCore Dev), и одновременно выполняется только один фрагмент.',
      lenguaje: 'Язык',
      version: 'Версия',
      predeterminada: '{version} (по умолчанию)',
      sinRuntime: 'Ни одна версия {lenguaje} не установлена.',
      irVersiones: 'Перейти к версиям',
      ejecutar: 'Запустить',
      ejecutando: 'Выполняется…',
      detener: 'Остановить',
      atajo: 'Ctrl+Enter — запустить',
      plazo: 'Лимит времени (секунды)',
      entrada: 'Стандартный ввод (необязательно)',
      entradaAyuda: 'Текст, который программа получает через стандартный ввод.',
      ejemplo: 'Пример',
      ejemploHola: 'Привет, мир',
      ejemploBucle: 'Цикл',
      ejemploFuncion: 'Функция',
      modos: 'Режим песочницы',
      modoEditor: 'Редактор',
      modoRetos: 'Задачи',
      retos: {
        titulo: 'Учебные задачи',
        intro:
          'Короткие вопросы для практики: выберите ответ и прочитайте объяснение. Ничего не запускается, интернет не используется.',
        lenguaje: 'Язык',
        nivel: 'Уровень',
        niveles: {
          todos: 'Все',
          facil: 'Лёгкий',
          medio: 'Средний',
          dificil: 'Сложный',
        },
        tipos: {
          imprime: 'Что выведет код?',
          completa: 'Заполните пропуск (___)',
          error: 'В какой строке ошибка?',
          orden: 'Выберите правильную команду',
        },
        puntos: 'Очки',
        racha: 'Серия',
        aciertos: 'Верно',
        record: 'Рекорд',
        recordValor: (puntos, racha) => `${puntos} очк. · серия ${racha}`,
        progreso: (n, total) => `Задача ${n} из ${total}`,
        tabla: (nombre) => `Таблица ${nombre}`,
        debeImprimir: 'Должно вывести:',
        linea: (numero) => `Строка ${numero}`,
        sinFilas: '(нет строк)',
        correcto: (puntos) => `Верно! +${puntos} очк.`,
        incorrecto: (respuesta) => `Не то. Правильный ответ: ${respuesta}`,
        siguiente: 'Следующая задача',
        terminado: (n, total, puntos) => `Раунд окончен: верно ${n} из ${total}, очков: ${puntos}.`,
        otraVez: 'Ещё раз',
        nota: 'Рекорд хранится только на этом компьютере. Объяснения — на испанском и английском.',
      },
    },
    vozATexto: {
      ayuda:
        'Расшифруйте аудио или собственную речь с помощью whisper.cpp. Всё происходит на этом компьютере: аудио и текст его не покидают.',
      avisoTiempo:
        'Без совместимой видеокарты расшифровка использует процессор и может занимать в несколько раз больше времени, чем длится аудио, особенно с малой моделью. Минимальная модель намного быстрее, но чаще ошибается.',
      fuente: 'Аудио для расшифровки',
      zona: 'Перетащите или выберите аудиофайл',
      formatos:
        'Поддерживаются: {formatos}. M4A, AAC и видео нужно сначала конвертировать: в этой версии нет аудиоконвертера.',
      elegir: 'Выбрать аудио…',
      cambiar: 'Изменить…',
      indicador: '● ЗАПИСЬ: микрофон включён',
      grabacionLista: 'Запись готова ({t}). Нажмите «Расшифровать».',
      sinMicrofono:
        'Не удалось использовать микрофон. Убедитесь, что Windows разрешает доступ в Параметры › Конфиденциальность › Микрофон и что микрофон подключён.',
      muyCorta: 'Запись слишком короткая: удерживайте кнопку, пока говорите.',
      modelo: 'Модель',
      idioma: 'Язык аудио',
      automatico: 'Определять автоматически',
      sinMotor: 'Чтобы расшифровать, сначала установите программу и хотя бы одну модель.',
      transcribir: 'Расшифровать',
      transcribiendo: 'Расшифровка…',
      resultado: 'Расшифрованный текст (можно исправить)',
      vacio: 'В аудио речь не обнаружена.',
      info: 'Заняло {segundos} с',
      detectado: 'Определённый язык: {idioma}',
      copiar: 'Копировать',
      copiado: 'Текст скопирован.',
      guardarTxt: 'Сохранить как .txt…',
      guardarSrt: 'Сохранить субтитры .srt…',
      guardado: 'Сохранено: {ruta}.',
      motorTitulo: 'Программа whisper.cpp',
      motorBloqueado:
        'У этой программы нет проверяемой официальной контрольной суммы, поэтому она не устанавливается.',
      modelosTitulo: 'Модели: установите хотя бы одну',
      modelosAyuda:
        'Минимальная модель самая быстрая и чаще всего ошибается; малая точнее, но тяжелее и медленнее. Каждая модель загружается только по вашему запросу.',
      primeroPrograma: 'Сначала установите программу whisper.cpp, чтобы пользоваться моделями.',
      descripciones: {
        tiny: 'Минимальная: самая быстрая, для коротких заметок и скромных компьютеров.',
        base: 'Базовая: баланс скорости и точности на каждый день.',
        small: 'Малая: точнее, для длинных диктовок и нескольких языков.',
        'medium-q5_0': 'Средняя: очень точная при меньшем объёме памяти (сжатая).',
        'large-v3-turbo-q5_0':
          'Турбо сжатая: почти точность большой модели; для компьютеров с 16 ГБ ОЗУ и более.',
        'large-v3-turbo': 'Турбо полная: максимальная точность; тяжёлая и требует больше памяти.',
      },
      niveles: {
        rapido: 'Быстрая',
        equilibrado: 'Сбалансированная',
        preciso: 'Точная',
        muyPreciso: 'Очень точная',
      },
      recomendado: 'Рекомендуется для этого компьютера',
      ram: 'RAM ≈ {ram}',
      modelos: {
        'medium-q5_0': 'Medium (q5_0)',
        'large-v3-turbo-q5_0': 'Large-v3 Turbo (q5_0)',
        'large-v3-turbo': 'Large-v3 Turbo',
        tiny: 'Минимальная (tiny)',
        base: 'Базовая (base)',
        small: 'Малая (small)',
      },
      empezarGrabar: 'Нажмите, чтобы записать',
      detenerGrabar: 'Остановить',
      tope: 'не больше {m} мин; Esc тоже останавливает',
      privacidad:
        'Микрофон работает только с момента нажатия «Нажмите, чтобы записать» до нажатия «Остановить» (или Esc). Запись хранится в памяти окна: она не сохраняется и не покидает компьютер.',
    },
    textoAVoz: {
      ayuda:
        'Преобразуйте текст в речь нейросетевыми голосами (Kokoro и Piper, их запускает sherpa-onnx). Всё происходит на этом компьютере: текст никуда не отправляется.',
      voz: 'Голос',
      sinVoz: 'Установите ниже голос, чтобы начать.',
      texto: 'Текст',
      placeholder: 'Введите или вставьте текст для прослушивания…',
      contador: '{n} из {max} символов',
      velocidad: 'Скорость: {v}×',
      escuchar: 'Прослушать',
      generando: 'Создание…',
      detener: 'Остановить',
      guardarWav: 'Сохранить как .wav…',
      guardado: 'Сохранено: {ruta}.',
      duracion: 'Аудио длиной {segundos} с',
      noSuena: 'Не удалось воспроизвести аудио в этом окне.',
      motorTitulo: 'Программа озвучивания (sherpa-onnx)',
      vocesTitulo: 'Голоса: установите хотя бы один',
      vocesAyuda:
        'Kokoro звучит естественнее; голоса Piper весят меньше. Каждый голос загружается только по вашему запросу.',
      calidad: 'Качество: {q}',
      probar: 'Проба голоса',
      primeroPrograma:
        'Сначала установите программу озвучивания (sherpa-onnx), чтобы пользоваться голосами.',
      calidades: {
        x_low: 'очень низкое',
        low: 'низкое',
        medium: 'среднее',
        high: 'высокое',
      },
    },
    imagenATexto: {
      capturar: 'Захватить область экрана',
      capturaPermiso: 'Нет разрешения на захват экрана.',
      capturaOcupada: 'Захват уже открыт.',
      capturaNoDisponible: 'Не удалось открыть захват экрана.',
      modo: 'Что на изображении',
      modos: {
        texto: 'Текст',
        codigo: 'Код или серийный номер',
        tabla: 'Таблица или столбцы',
        linea: 'Одна строка',
      },
      modosAyuda: {
        texto: 'Абзацы, документы и снимки экрана.',
        codigo:
          'Ключи продуктов, серийные номера и коды: без словаря и только с разрешёнными символами.',
        tabla: 'Сохраняет столбцы выровненными пробелами.',
        linea: 'Одна строка текста, например заголовок или поле.',
      },
      listaBlanca: 'Разрешённые символы',
      listaBlancaAyuda:
        'Диапазоны вроде A-Z или 0-9 и отдельные символы; дефис в конце — это дефис.',
      patron: 'Что ожидается',
      patrones: {
        alfanumerico: 'Буквы и цифры',
        digitos: 'Только цифры',
        letras: 'Только буквы',
      },
      corregir: 'Исправлять типичные путаницы (0/O, 1/I/l, 5/S, 8/B)',
      corregido: 'типичные путаницы исправлены',
      preprocesar: 'Улучшить изображение перед чтением',
      preprocesarAyuda:
        'Увеличивает мелкий текст, выравнивает изображение, убирает шум и преобразует светлый текст на тёмном фоне.',
      verProcesada: 'Показать обработанное изображение',
      ocultarProcesada: 'Скрыть обработанное изображение',
      preparando: 'Подготовка изображения…',
      procesado: {
        escala: 'увеличено ×{n}',
        sinEscala: 'исходный размер',
        invertida: 'цвета инвертированы',
        girada: 'выровнено на {grados}°',
        sinRuido: 'без шума',
        noDisponible:
          'Это изображение нельзя улучшить (оно слишком большое): оно будет прочитано как есть.',
      },
      codigos: 'Читать также QR-коды и штрихкоды',
      copiarAuto: 'Копировать текст в буфер обмена по завершении',
      copiadoAuto: 'Текст прочитан и скопирован в буфер обмена.',
      dudosas: 'Выделить сомнительные слова ({n})',
      resaltar: 'Текст с выделенными сомнительными словами',
      confianzaPalabra: 'Уверенность: {confianza} %',
      codigosTitulo: 'Прочитанные коды',
      enlacesTitulo: 'Найденные ссылки и контакты',
      tipos: {
        url: 'Ссылка',
        correo: 'Почта',
        telefono: 'Телефон',
      },
      abrir: 'Открыть',
      historial: 'Последние чтения',
      historialAyuda:
        'Только в памяти этого сеанса: ничего не сохраняется на диск и всё стирается при закрытии приложения.',
      borrarHistorial: 'Очистить историю',
      restaurar: 'Показать и скопировать',
      atajo: 'Глобальное сочетание «захватить и прочитать»',
      atajoAyuda:
        'С помощью {atajo} вы выбираете область экрана из любой программы, и её текст читается здесь. Оно регистрируется, только если вы его включите.',
      atajoOcupado: 'Другая программа уже использует {atajo}: сочетание не включено.',
      atajoActivado: 'Сочетание включено.',
      atajoDesactivado: 'Сочетание выключено.',
      ayuda:
        'Прочитайте текст с изображения или снимка экрана с помощью Tesseract. Всё происходит на этом компьютере: изображение его не покидает.',
      zona: 'Перетащите, выберите или вставьте изображение (Ctrl+V)',
      elegir: 'Выбрать изображение…',
      cambiar: 'Изменить…',
      pegar: 'Вставить из буфера обмена',
      sinImagenPortapapeles: 'В буфере обмена нет изображения.',
      nombrePegada: 'Вставленное изображение',
      nombreCaptura: 'Снимок экрана',
      idiomas: 'Языки текста (до трёх)',
      sinIdiomas: 'Установите хотя бы один язык (выше, в «Языковые данные»), чтобы читать.',
      leer: 'Прочитать текст',
      leyendo: 'Чтение…',
      cancelar: 'Отмена',
      consejo:
        'Лучше всего читается чёткий ровный текст с хорошим контрастом; перекошенные и размытые фото распознаются хуже.',
      resultado: 'Прочитанный текст (можно исправить)',
      vacio: 'На изображении текст не найден.',
      info: 'Средняя уверенность: {confianza} % · {segundos} с',
      copiar: 'Копировать',
      copiado: 'Текст скопирован.',
      guardar: 'Сохранить как .txt…',
      guardado: 'Сохранено: {ruta}.',
      datosTitulo: 'Языковые данные (установите хотя бы один язык)',
      datosAyuda:
        'Каждый язык — небольшая необязательная загрузка, проверяемая по контрольной сумме, которую публикует официальный источник. Без вашего запроса ничего не загружается.',
    },
    motoresLocales: {
      instalar: 'Установить',
      quitar: 'Удалить',
      instalado: 'Установлено',
      instaladoVersion: 'Установлено (версия {version})',
      bloqueado: 'Заблокировано: нет официальной контрольной суммы',
      preparando: 'Подготовка…',
      descargando: 'Загрузка и проверка… {pct} %',
      cancelar: 'Отменить загрузку',
      confirmarTitulo: 'Скачать {nombre}',
      confirmarTexto:
        'С официального источника будет загружено {tam}; перед установкой файл проверяется по контрольной сумме. Это необязательно: больше ничего не загружается, и ничто из ваших дальнейших действий не покидает компьютер.',
      confirmarSi: 'Скачать',
      quitarTitulo: 'Удалить {nombre}',
      quitarTexto:
        'Он будет удалён с этого компьютера. Вы сможете установить его снова в любой момент.',
      quitarSi: 'Удалить',
      listo: '{nombre} установлено.',
      quitado: '{nombre} удалено.',
    },
    promptWsl: {
      titulo: 'В WSL (Linux внутри Windows)',
      intro: p12Ru.wsl.intro,
      sinWsl: 'WSL на этом компьютере ещё не готов: сначала подготовьте его инструментом «WSL».',
      sinDistros: 'В WSL ещё не установлено ни одного дистрибутива.',
      distro: 'Дистрибутив',
      programa: 'Программа',
      usuario: 'Пользователь Linux',
      porDefecto: 'по умолчанию',
      necesarios: 'Необходимые программы',
      hay: 'Есть',
      falta: 'Нет',
      faltan: (l: string) =>
        `В дистрибутиве не хватает: ${l}. Установите их в терминале WSL (потребуется пароль Linux) и вернитесь сюда:`,
      instalado: (n: string) => `${n} установлен для этого пользователя.`,
      noInstalado: (n: string) => `${n} не установлен для этого пользователя.`,
      comandoOficial: 'Официальная команда, которая будет выполнена в дистрибутиве:',
      aplicar: 'Применить в WSL',
      confirmarTitulo: (n: string, d: string) => `Установить ${n} в ${d}`,
      confirmarTexto:
        'Показанный выше официальный установщик будет запущен в дистрибутиве без прав администратора. Он скачивает программу с GitHub, а если файл настроек оболочки уже есть, сам установщик сохраняет его копию перед созданием нового. Это может занять пару минут.',
      confirmarSi: 'Да, установить',
      instalando: 'Установка… (может занять несколько минут)',
      instaladoOk: 'Установлено. Теперь можно выбрать тему.',
      yaEstaba: 'Уже было установлено.',
      temas: 'Тема',
      sinTemas: 'Темы появятся после установки программы.',
      temaAyuda: 'Некоторым темам (например, agnoster) нужен шрифт Nerd Font в терминале.',
      elegirTema: 'Выберите тему',
      temaEnUso: (n: string) => `Текущая тема: ${n}`,
      quitar: 'Убрать тему',
      abrirTerminal: 'Открыть новый терминал в этом дистрибутиве',
      sinUsuarios: 'В /home этого дистрибутива пользователей не найдено.',
    },
    fuenteTerm: {
      titulo: 'Использовать шрифт в ваших терминалах',
      ayuda:
        'Терминалы сами не меняют шрифт. Здесь он задаётся в Windows Terminal и VS Code изменением одного ключа настроек; остальное не затрагивается.',
      fuente: 'Используемый шрифт',
      sinFuentes: 'Сначала установите Nerd Font из списка выше.',
      sinArchivo: 'Настройки не найдены (программа не установлена или ни разу не запускалась).',
      noEditable:
        'Этот файл нельзя безопасно изменить (сломана запятая или скобка?). Ничего не записывается: проверьте его вручную.',
      actual: (f: string) => `Текущий шрифт: ${f}`,
      sinFuente: 'Шрифт не задан',
      usar: (n: string) => `Использовать в ${n}`,
      propias: (n: number) => `Профили со своим шрифтом: ${n}. Они не подхватят изменение.`,
      yaUsa: 'Этот шрифт уже используется.',
      notaVsCode: 'В VS Code новый шрифт ставится первым, прежние остаются запасными.',
    },
    temasOmp: {
      titulo: 'Тема',
      ayuda:
        'Выберите официальную тему Oh My Posh. Предпросмотр приблизительный: настоящие значки рисует ваш шрифт Nerd Font.',
      buscar: 'Найти тему',
      porOmision: 'Тема по умолчанию',
      enUso: (n: string) => `Тема в этом профиле: ${n}`,
      elegido: (n: string) => `Выбранная тема: ${n}`,
      sinResultados: 'Подходящих тем нет.',
      faltan:
        'Официальные темы ещё не загружены (около 150 КБ из того же официального выпуска, контрольная сумма проверяется).',
      descargar: 'Скачать темы',
      descargando: 'Загрузка…',
      alterados:
        'Загруженные темы изменились после загрузки, поэтому не используются. Скачайте их заново.',
      descargados: 'Темы загружены.',
      siguiente:
        'Выбрав тему, нажмите «Предпросмотр профиля», чтобы увидеть, что именно будет записано.',
      lista: 'Доступные темы',
      aproximada: 'Примерный вид',
      sinPrograma: 'Сначала установите Oh My Posh, чтобы выбрать тему.',
    },
    archivoAjeno: {
      vistaPrevia: 'Предпросмотр изменения',
      leyenda:
        'Строки со знаком − удаляются, строки со знаком + добавляются; всё остальное остаётся как есть.',
      sinCambios: 'Уже так и настроено: менять нечего.',
      escribir: 'Записать изменение',
      deshacer: 'Отменить',
      deshacerAviso: (c: string) =>
        `Весь файл будет возвращён к последней копии (${c}): всё, что менялось после неё, тоже откатится, как показано в предпросмотре.`,
      volverCopia: 'Вернуться к копии',
      hecho: 'Готово.',
      hechoCopia: (c: string) => `Готово. Резервная копия: ${c}`,
      hechoDeshacer: 'Готово: файл возвращён к последней копии.',
      nuevaTerminal:
        'Откройте новый терминал, чтобы увидеть изменение: уже открытые его не подхватят.',
      abrirNueva: 'Открыть новый терминал',
      archivo: 'Файл',
      diffEtiqueta: 'Различия в файле',
    },
    descomprimir: {
      estados: {
        enlace: 'не создаётся (ссылка)',
        especial: 'не создаётся (особый)',
        cifrada: 'с паролем',
        metodo: 'метод не поддерживается',
        ruta: 'опасный путь',
        duplicada: 'повтор имени',
      },
      bloqueos: {
        ruta: 'В архиве опасные пути (абсолютные, с «..», сетевые, зарезервированные имена Windows или потоки «:»). Он подделан: ничего не будет распаковано.',
        duplicada:
          'Есть повторяющиеся имена (без учёта регистра): так можно перезаписать файлы при распаковке. Ничего не будет распаковано.',
        cifrada: 'В нём есть файлы под паролем, которые этот инструмент открыть не может.',
        metodo: 'Используется метод сжатия, который этот инструмент не поддерживает.',
        entradas: 'В нём больше записей, чем задано пределом (Дополнительно).',
        bytes: 'После распаковки он весил бы больше заданного предела (Дополнительно).',
        proporcion: 'Отношение распакованного к сжатому подозрительно: похоже на бомбу сжатия.',
      },
      ayuda:
        'Выберите архив (ZIP, 7z, RAR, tar.gz, tar.bz2 или tar.xz) или перетащите его сюда. Перед извлечением вы видите всё содержимое с размерами. За пределы папки назначения ничего не записывается, и ничего не перезаписывается без вашего подтверждения.',
      zona: 'Перетащите сюда архив',
      elegir: 'Выбрать файл…',
      cambiar: 'Изменить…',
      destino: 'Назначение',
      destinoNueva: 'Новая папка рядом с файлом: {nombre}',
      elegirCarpeta: 'Выбрать другую папку…',
      usarNueva: 'Использовать новую папку',
      contenido: 'Содержимое',
      resumen: 'Файлов: {archivos}, папок: {carpetas}',
      omitidos: 'Символические ссылки и особые файлы, которые не будут созданы: {n}.',
      colNombre: 'Имя',
      colTam: 'Размер',
      mas: 'И ещё {n} не показано.',
      pisaTitulo: 'Будет перезаписано файлов: {n}',
      pisaTexto: 'Эти файлы уже есть в папке назначения, а в архиве есть другие с теми же именами.',
      pisaConfirmar: 'Да, перезаписать эти файлы ({n})',
      avanzado: 'Дополнительно: пределы безопасности',
      limitesAyuda:
        'Защищают от «бомб» сжатия: маленького файла, занимающего гигабайты после распаковки. Увеличивайте значения, только если доверяете файлу.',
      limiteMb: 'Максимальный общий размер (МБ)',
      limiteEntradas: 'Максимум записей',
      limiteProporcion: 'Максимальное отношение (распаковано / сжато)',
      extraer: 'Распаковать',
      extrayendo: 'Распаковка…',
      cancelar: 'Отмена',
      progreso: '{hechos} из {total} файлов · {bytes}',
      listo: 'Распаковано в {ruta}: файлов {archivos} ({bytes}).',
      cancelado: 'Отменено. Уже распакованное осталось в {ruta} (файлов {archivos}, {bytes}).',
      formatos:
        'Открываются ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 и tar.xz. ZIP читает само приложение; остальные — программа «tar», входящая в Windows (в старых версиях Windows 10 она может не читать 7z и RAR: в этом случае вы получите уведомление).',
      contrasena:
        'Файлы, защищённые паролем, здесь открыть нельзя. Снимите пароль в программе, которая их создала.',
    },
    registroPasos: {
      titulo: 'Что было выполнено',
      ok: 'Успешно',
      fallo: 'Ошибка',
      noEjecutado: 'Не выполнялось',
      desconocido: 'Неизвестно',
    },
    promptTerminal: {
      intro:
        '«Приглашение» (prompt) — это строка, в которую вы вводите команды. С Oh My Posh, Oh My Zsh или Oh My Bash она выглядит с цветами, значками и данными Git. Выберите свою систему и следуйте шагам: команды официальные, вы вставляете их в свой терминал. В Windows это можно сделать и прямо из WolfCore Dev — с предпросмотром и подтверждением.',
      sistema: 'Ваша система',
      detectar: 'Определить мою систему',
      detectarAyuda:
        'Автоматически выбирает операционную систему этого компьютера, ту, которую вы сейчас используете.',
      detectado: (n) => `Определена система: ${n}`,
      esteEquipo: 'Этот компьютер',
      notaWsl:
        'Если вы используете WSL, выберите «Linux» и выполняйте шаги внутри своего дистрибутива (например, Ubuntu).',
      shell: 'Ваша оболочка',
      shellAyuda:
        'Не знаете, какая у вас? Выполните «echo $SHELL» в терминале: ответ заканчивается на zsh или bash.',
      hacerloAqui: 'Сделать из WolfCore Dev',
      hacerloMano: 'Шаг за шагом с командами',
      requisitosTitulo: '1. Проверьте необходимое',
      reqWin: 'Нужен winget — он входит в обновлённые Windows 10 и 11. Чтобы проверить, выполните:',
      reqMac:
        'Нужны Zsh и Git. В macOS они уже есть (Git устанавливается вместе с инструментами командной строки Xcode). Проверьте так:',
      reqZshLinux:
        'Нужны Zsh, Git, curl и unzip. Установите их строкой для своего дистрибутива (apt — Debian и Ubuntu; dnf — Fedora):',
      reqBash:
        'Нужны Bash 4 или новее, Git, curl и unzip. Проверьте версию и, если чего-то не хватает, установите строкой для своего дистрибутива (apt — Debian и Ubuntu; dnf — Fedora):',
      instalarTitulo: '2. Установите',
      instWin: 'Установите Oh My Posh через winget — официальный установщик Windows:',
      instZsh:
        'Запустите официальный установщик Oh My Zsh. Он скачивает и запускает скрипт проекта и сохраняет копию вашего текущего .zshrc. Если хотите сначала его проверить, прочитайте его на официальной странице.',
      instBash:
        'Запустите официальный установщик Oh My Bash. Он скачивает и запускает скрипт проекта и сохраняет копию вашего текущего .bashrc. Если хотите сначала его проверить, прочитайте его на официальной странице.',
      fuenteTitulo: '3. Установите шрифт Nerd Font',
      fuenteTexto:
        'Значкам приглашения нужен шрифт Nerd Font, например Meslo. Без него вместо значков будут квадратики. После установки выберите его в настройках терминала.',
      fuenteWin: 'В Windows, когда Oh My Posh уже установлен (без прав администратора):',
      fuenteMac: 'В macOS, через Homebrew:',
      fuenteLinux:
        'В Linux скачайте Meslo из проекта Nerd Fonts, установите её только для своего пользователя и обновите кэш шрифтов:',
      activarTitulo: '4. Включите и выберите тему',
      actWin:
        'Откройте профиль PowerShell, добавьте в конец эту строку, сохраните и откройте новый терминал:',
      actZsh:
        'Откройте «~/.zshrc», замените строку ZSH_THEME на нужную тему (темы есть на официальной странице) и откройте новый терминал:',
      actBash:
        'Откройте «~/.bashrc», замените строку OSH_THEME на нужную тему (темы есть на официальной странице) и откройте новый терминал:',
      volverTitulo: '5. Как вернуть всё назад',
      volWin:
        'Удалите строку oh-my-posh из профиля (или нажмите «Убрать блок» на панели выше) и, если хотите, удалите программу:',
      volZsh:
        'Эта команда удаляет Oh My Zsh и восстанавливает ваш прежний .zshrc. После этого откройте новый терминал:',
      volBash:
        'Эта команда удаляет Oh My Bash и восстанавливает ваш прежний .bashrc. После этого откройте новый терминал:',
      volShell: 'Если установщик сменил вашу оболочку на Zsh и вы хотите вернуть Bash:',
      oficial: 'Официальные сайты',
      aviso:
        'Команды из руководства выполняются в вашем терминале, а не в WolfCore Dev: прочитайте их перед вставкой, ведь некоторые скачивают и запускают скрипт официального проекта. Кнопки WolfCore Dev (только в Windows) всегда записывают с предпросмотром и вашим подтверждением.',
      pasoFuente: '1. Шрифт (Nerd Font)',
      pasoTema: '2. Тема Oh My Posh',
      pasoApariencia: '3. Внешний вид Windows Terminal',
    },
    contrasenas: {
      pestanaGenerar: 'Создать',
    },
    fuentesNerd: {
      titulo: 'Выбрать Nerd Font',
      ayuda:
        'Шрифт скачивается из официального релиза Nerd Fonts, проверяется его отпечаток SHA-256, и он устанавливается только для вашего пользователя (без администратора). Затем выберите его в настройках терминала или редактора.',
      vistaPrevia: 'Предпросмотр',
      sinVistaPrevia:
        'Настоящий предпросмотр появится после установки; пока используется системный моноширинный шрифт.',
      instalada: 'Установлена',
      delSistema: 'Установлена в системе',
      noInstalada: 'Не установлена',
      instalar: 'Установить',
      instalando: 'Скачивание и установка…',
      quitar: 'Удалить',
      quitarTitulo: (nombre: string) => `Удалить ${nombre}?`,
      quitarTexto:
        'Удаляется только копия вашего пользователя (значение в реестре и ваша папка шрифтов). Системные шрифты не затрагиваются. Если терминал использует шрифт, изменение будет видно после его перезапуска.',
      instaladaOk: (nombre: string) => `${nombre} установлен. Выберите его в настройках терминала.`,
      quitadaOk: (nombre: string) => `${nombre} удалён.`,
      soloUsuario: 'Системные шрифты нельзя удалить отсюда.',
      buscar: 'Найти шрифт…',
      filtro: 'Какие шрифты показывать',
      todas: (n) => `Все (${n})`,
      soloInstaladas: 'Установленные',
      sinResultados: 'Ни один шрифт не подходит под поиск.',
      peso: 'Для каждого шрифта указан размер загрузки.',
      quitarVariantes:
        'Для этого шрифта также удаляются его варианты Mono и Propo, установленные для вашего пользователя.',
    },
    wsl: {
      comprobando: 'Проверка…',
      noSePudoComprobar: 'Не удалось проверить',
      rebHora: 'Ожидаемое время перезагрузки:',
      dlgComando: 'Будет выполнена команда:',
      comprobar: 'Проверить снова',
      rebTitulo: 'Нужна перезагрузка',
      rebTexto:
        'Windows нужно перезагрузиться, чтобы завершить включение WSL. Сначала сохраните работу. WolfCore Dev ничего не перезагружает сам.',
      rebMasTarde: 'Перезагрузить позже',
      rebAhora: 'Перезагрузить сейчас…',
      rebRecordatorio: 'Хорошо: перезагрузитесь, когда сможете. До этого WSL работать не будет.',
      rebDlgTitulo: 'Перезагрузка компьютера',
      rebDlgTexto:
        'Компьютер перезагрузится через 60 секунд, а Windows закроет приложения без сохранения изменений. Сохраните и закройте работу сейчас. До этого момента перезагрузку можно отменить здесь.',
      rebDlgBoton: 'Перезагрузить через 60 секунд',
      rebProgramado: 'Перезагрузка запланирована через 60 секунд.',
      rebCancelar: 'Отменить перезагрузку',
      rebCancelado: 'Перезагрузка отменена.',
      listoTitulo: 'WSL готов',
      listoTexto: 'WSL установлен и работает. Можно открыть терминал внутри дистрибутива.',
      listoSinDistro:
        'WSL работает, но дистрибутивов нет. Выберите один на шаге 2 и нажмите «Установить WSL…».',
      listoPrimera:
        'Если вы только что установили дистрибутив и его нет в списке, один раз откройте его из меню «Пуск» (например, «Ubuntu»), чтобы завершить настройку с именем пользователя и паролем.',
      paso2Intro:
        'Выберите, что установить. Только после вашего подтверждения WolfCore Dev запустит «wsl.exe --install» с правами администратора. Компоненты можно также включить самостоятельно в Windows.',
      queInstalar: 'Что установить',
      soloMotor: 'Только WSL, без дистрибутива (выберу позже)',
      abrirCaracteristicas: 'Открыть «Компоненты Windows»',
      instalar: 'Установить WSL…',
      dlgTitulo: 'Установка WSL',
      dlgInstalara: 'Будет установлено:',
      dlgEfecto:
        'Будут включены компоненты Windows, нужные WSL, и загружено выбранное. Это может занять несколько минут и требует подключения к интернету.',
      dlgUac:
        'Windows запросит права администратора (UAC). С ними запускается только wsl.exe из папки System32 с аргументом «--install».',
      dlgReinicio:
        'После завершения, вероятно, потребуется перезагрузка. WolfCore Dev никогда не перезагружает компьютер сам: вы решаете, когда.',
      dlgEntiendo:
        'Я понимаю, что запрашиваются права администратора и может потребоваться перезагрузка',
      dlgBoton: 'Установить с правами администратора',
      resInstalado:
        'Установка завершена. Если Windows потребует, перезагрузитесь, чтобы завершить настройку WSL.',
      resCancelado: 'Запрос прав администратора отменён: ничего не установлено.',
      resTiempo:
        'Время ожидания истекло. Неизвестно, как далеко всё зашло; нажмите «Проверить снова».',
      resFallo: 'Установка завершилась неудачно. Посмотрите журнал ниже.',
      etapaNoInstalado: 'WSL ещё не установлен',
      etapaVirtualizacionApagada: 'Нужно включить виртуализацию',
      etapaReinicioPendiente: 'Нужно перезагрузить компьютер',
      etapaSinDistribucion: 'WSL установлен, но без дистрибутивов',
      etapaListo: 'WSL готов',
      paso1: '1. Проверить требования',
      paso2: '2. Установить WSL',
      paso3: '3. Перезагрузить компьютер',
      paso4: '4. Пользоваться WSL',
      reqArchivo: 'Программа wsl.exe',
      reqMotor: 'Ядро WSL',
      reqMaquinaVirtual: 'Платформа виртуальной машины',
      reqSubsistema: 'Подсистема Windows для Linux',
      reqVirtualizacion: 'Виртуализация в микропрограмме (BIOS/UEFI)',
      reqReinicio: 'Ожидается перезагрузка Windows',
      valEncontrado: 'Найдено',
      valNoEncontrado: 'Не найдено',
      valResponde: 'Отвечает',
      valNoResponde: 'Не отвечает',
      valActivada: 'Включена',
      valDesactivada: 'Отключена',
      valSi: 'Да',
      valNo: 'Нет',
      valDesconocido: 'Неизвестно',
      reqNota:
        'Всё, что отмечено как «Неизвестно», не удалось прочитать без прав администратора; это не значит, что есть проблема.',
      virtApagada:
        'Виртуализация отключена в микропрограмме (BIOS/UEFI), и WSL так работать не может. Это нельзя изменить из Windows: перезагрузитесь, откройте настройки микропрограммы (обычно клавишей Del, F2 или F10 при включении) и включите «Intel Virtualization Technology» или «SVM Mode» (AMD).',
      intro:
        'WSL позволяет использовать Linux внутри Windows. Это руководство ведёт вас шаг за шагом и ничего не меняет на компьютере без вашего подтверждения.',
      noDisponible: 'WSL недоступна на этом компьютере.',
      sinDistribuciones: 'В WSL не установлено ни одного дистрибутива.',
      distribucion: 'Дистрибутив',
      estado: 'Состояние',
      version: 'Версия',
      porDefecto: 'По умолчанию',
      interna: 'Внутренний для Docker Desktop: не открывается',
      abrirTerminal: 'Открыть терминал',
      puertos:
        'WSL сама публикует порты дистрибутива на 127.0.0.1; WolfCore Dev не открывает и не пробрасывает порты.',
      abierta: 'Терминал открыт.',
      windowsTitulo: 'Параметры Windows',
      windowsTexto:
        'Всегда под рукой, в каком бы состоянии ни был WSL: открыть окно «Компоненты Windows» или установить WSL через PowerShell от имени администратора (Windows запросит разрешение; сначала подтвердите здесь).',
      instalarPs: 'Установить WSL через PowerShell (администратор)…',
      comandoPs:
        'Равнозначная команда, чтобы выполнить её самому в PowerShell от имени администратора:',
      caracteristicasNo:
        'Не удалось открыть «Компоненты Windows». Откройте их сами: нажмите «Пуск», введите «компоненты Windows» и выберите «Включение или отключение компонентов Windows».',
    },
    edicionWindows: {
      puntoDlgTitulo: 'Создание точки восстановления',
      puntoDlgTexto:
        'Windows запросит права администратора (UAC), чтобы создать точку восстановления с помощью Checkpoint-Computer. Больше ничего не меняется; если защита системы отключена, точка не создаётся.',
      puntoDlgBoton: 'Создать с правами администратора',
      dlgTitulo: 'Переход с Windows Home на Pro',
      dlgPasos: 'С одним запросом прав администратора (UAC) будет выполнено, в таком порядке:',
      dlgClave:
        'Ключ — это общедоступный универсальный ключ Microsoft для смены выпуска; он не является лицензией и не активирует Windows.',
      dlgReinicio:
        'Смена завершается перезагрузкой, которую выполняет сам Windows (changepk.exe), а не WolfCore Dev, и она может начаться сразу по окончании. Сохраните работу ДО подтверждения.',
      dlgEntiendo: 'Я понимаю, что Windows останется неактивированной, пока я не куплю лицензию',
      dlgBoton: 'Перейти на Pro с правами администратора',
      resHecho:
        'Шаги выполнены. Windows перезагрузит компьютер или попросит перезагрузиться для завершения: сохраните работу.',
      resCancelado: 'Запрос прав администратора отменён: ничего не изменено.',
      resTiempo:
        'Время ожидания истекло. Неизвестно, как далеко зашла смена выпуска; проверьте выпуск.',
      resFallo: 'Смена выпуска завершилась неудачно. Посмотрите журнал ниже.',
      aviso:
        'Выпуск будет изменён на Pro с помощью общедоступного универсального ключа Microsoft для смены выпуска (это не лицензия). Windows останется в выпуске Pro БЕЗ АКТИВАЦИИ, пока вы не приобретёте и не введёте оригинальную лицензию Windows Pro.',
      antesTitulo: 'Перед началом',
      antesTexto:
        'Сохраните и закройте работу: во время смены выпуска Windows перезагружается. Рекомендуем сначала создать точку восстановления.',
      puntoBoton: 'Создать точку восстановления',
      puntoAyuda:
        'Запрашиваются права администратора. Работает, только если включена защита системы для диска Windows.',
      puntoCreado: 'Точка восстановления создана.',
      puntoApagada:
        'Создать не удалось: похоже, защита системы отключена. Её можно включить в разделе «Защита системы» либо продолжить без точки восстановления на свой риск.',
      puntoCancelado: 'Запрос прав администратора отменён: точка восстановления не создана.',
      puntoTiempo:
        'Время ожидания истекло: неизвестно, была ли точка создана. Проверьте в разделе «Защита системы».',
      puntoFallo: 'Не удалось создать точку восстановления.',
      cambiar: 'Перейти на Windows Pro…',
      releer: 'Проверить выпуск снова',
      intro:
        'Показывает выпуск Windows на этом компьютере и, если это Home, помогает перейти на Pro. Для определения выпуска права администратора не нужны.',
      edicion: 'Выпуск',
      home: 'Windows Home',
      pro: 'Pro или выше',
      otra: 'Другой выпуск',
      noLeida: 'Не удалось прочитать выпуск Windows.',
      guiaHome:
        'На этом компьютере установлена Windows Home. Отсюда можно перейти на Pro, но сначала прочитайте, что это значит.',
      pasos:
        'Когда всё завершится и компьютер перезагрузится, Windows будет в выпуске Pro без активации. Чтобы активировать её, купите и введите оригинальную лицензию Windows Pro в разделе «Параметры» › «Активация».',
      abrir: 'Купить или ввести лицензию (Активация)',
      noAbrio: 'Не удалось открыть. Откройте «Параметры» › «Система» › «Активация».',
      yaPro: 'На этом компьютере уже установлен выпуск Pro или выше.',
      sinClaves:
        'WolfCore Dev не включает активаторов и сторонних инструментов и никогда не запрашивает и не хранит ключи продукта. Он использует только общедоступный универсальный ключ Microsoft для смены выпуска, который не является лицензией.',
      version: 'Версия',
      compilacion: (c: string) => `сборка ${c}`,
      soloIdiomaTitulo: 'Windows Home Single Language: переход на Pro часто завершается ошибкой',
      soloIdiomaTexto:
        'Эта редакция (Home Single Language) предустановлена на многих ноутбуках. При использовании универсального ключа Windows Pro система обычно отклоняет изменение с ошибкой, так как эта редакция не поддерживает обновление с помощью универсального ключа. Варианты, ни один из которых не является обязательным:',
      soloIdiomaOpciones: [
        'Всё равно попробовать: если не получится, ничего не повредится, а в некоторых версиях это работает.',
        'Приобрести лицензию Windows Pro и ввести её в разделе «Параметры» › «Активация»: Windows выполнит обновление с этой лицензией.',
        'Остаться на Home, если функции Pro не нужны: WSL 2 и Docker Desktop работают и в Home.',
      ],
      proteccionTitulo: 'Защита системы',
      proteccionQue:
        'Защита системы — это функция Windows, которая сохраняет копии состояния системы (точки восстановления). Если смена редакции пройдёт неудачно, эта копия позволит вернуться назад.',
      proteccionPorque:
        'Важно включить её до смены редакции: без неё нельзя создать точку восстановления, и в случае сбоя не будет копии, к которой можно вернуться.',
      proteccionEstado: 'Состояние',
      proteccionActiva: 'Включена',
      proteccionApagada: 'Отключена',
      proteccionDesconocida: 'Не удалось проверить',
      proteccionReleer: 'Проверить снова',
      proteccionDirectiva:
        'Политика на этом компьютере (вашей организации или администратора) отключила её: включить её из окна Windows нельзя.',
      proteccionPasosTitulo: 'Как включить',
      proteccionPasos: [
        'Нажмите Win + R, введите SystemPropertiesProtection и нажмите Enter (или воспользуйтесь кнопкой ниже).',
        'В разделе «Параметры защиты» выберите диск C: (Система).',
        'Нажмите «Настроить…».',
        'Выберите «Включить защиту системы».',
        'В разделе «Максимальное использование» оставьте от 5 % до 10 % диска.',
        'Нажмите «ОК» и закройте окно. Затем нажмите «Проверить снова».',
      ],
      proteccionAbrir: 'Открыть защиту системы',
      proteccionNoAbrio:
        'Не удалось открыть. Нажмите Win + R, введите SystemPropertiesProtection и нажмите Enter.',
      puntoTitulo: 'Точка восстановления',
      puntoNecesitaProteccion:
        'Сначала включите защиту системы (выше): при отключённой защите точку создать нельзя, и разрешение не запрашивается.',
      puntoReciente:
        'Недавняя точка восстановления уже существует; Windows создаёт её не чаще одного раза в 24 часа. Эта точка позволяет вернуться назад, можно продолжать.',
    },
    ohMyPosh: {
      politicaRebaja:
        'Внимание: ваша текущая политика строже заводской (AllSigned или заданная явно). Переход на RemoteSigned СНИЖАЕТ безопасность вашего пользователя: локальные скрипты больше не будут требовать подпись.',
      politica: 'Политика выполнения PowerShell',
      politicaBloquea: (politica: string) =>
        `PowerShell не выполняет ваш профиль (текущая политика: ${politica}), поэтому Oh My Posh не появляется.`,
      politicaDirectiva:
        'Эта политика задана правилами вашей организации: WolfCore Dev не может её изменить.',
      politicaCorregir: 'Разрешить мой профиль (RemoteSigned, только для моего пользователя)',
      politicaExplica:
        'Политика будет изменена на RemoteSigned только для вашего пользователя (без прав администратора): ваши собственные скрипты, например профиль, смогут выполняться, а скрипты, скачанные из интернета, по-прежнему будут требовать подпись. Ничего на компьютере и у других пользователей не меняется.',
      politicaSi: 'Да, изменить для моего пользователя',
      politicaHecha:
        'Готово: PowerShell теперь может выполнять ваш профиль. Откройте новый терминал, чтобы проверить.',
      politicaSigue:
        'Политика по-прежнему блокирует профиль: возможно, её задаёт другое правило компьютера. Попробуйте в новом терминале.',
      fuenteInstalar: 'Установить шрифт Meslo',
      fuenteInstalando: 'Установка шрифта…',
      fuenteInstalada:
        'Шрифт установлен. Выберите «MesloLGM Nerd Font» в настройках терминала и откройте новый терминал.',
      fuenteAviso:
        'Кнопка скачивает шрифт Meslo (Nerd Font) с GitHub, из официального проекта Nerd Fonts, с помощью самого Oh My Posh и устанавливает его только для вашего пользователя, без администратора. Нужен интернет.',
      fuenteSitio: 'Открыть nerdfonts.com',
      abrirTerminal: 'Открыть терминал',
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
        'Если вы предпочитаете сделать это вручную, выполните эту команду в PowerShell (без администратора) или скачайте шрифт с nerdfonts.com. Затем выберите его в настройках терминала.',
      nota: 'WolfCore Dev никогда не запускает ваш профиль: он лишь записывает блок между метками WolfCore Dev, остальное остаётся без изменений.',
      hayBloque: 'В этом профиле уже есть блок WolfCore Dev.',
    },
    conversor: {
      motorAyudaResumen: 'Что WolfCore Dev преобразует сам и что добавляет LibreOffice',
      necesitaMotor: 'Нужен LibreOffice',
      aproximada: 'Оформление может измениться',
      variasPaginas:
        'PDF из нескольких страниц сохраняется как .zip с одним изображением на страницу.',
      avisoMotor:
        'Для этого преобразования нужен LibreOffice. Скачайте его ниже (необязательный движок) или выберите другое преобразование.',
      cancelar: 'Отменить преобразование',
      pdfTitulo: 'Операции с PDF',
      pdfAyuda:
        'Всё выполняется на этом компьютере, и всегда создаётся новый файл: оригиналы не изменяются.',
      unir: 'Объединить PDF',
      unirAyuda: 'Объединяет несколько PDF в один в порядке списка.',
      dividir: 'Разделить PDF',
      dividirAyuda: 'Делит PDF по страницам или диапазонам; несколько частей попадают в .zip.',
      comprimir: 'Сжать PDF',
      comprimirAyuda: 'Сохраняет заново, но легче; если размер не уменьшится, ничего не создаётся.',
      rotar: 'Повернуть PDF',
      rotarAyuda: 'Поворачивает все страницы или только указанные.',
      agregarPdf: 'Добавить PDF',
      subir: 'Выше',
      bajar: 'Ниже',
      paginas: 'Страницы (необязательно)',
      paginasAyuda:
        'Например, 1-3, 5. Пусто: все страницы (при разделении — по части на страницу).',
      grados: 'Поворот',
      unirBoton: 'Объединить и сохранить…',
      dividirBoton: 'Разделить и сохранить…',
      rotarBoton: 'Повернуть и сохранить…',
      motorTitulo: 'Движок LibreOffice (необязательно)',
      motorSistema: 'Используется LibreOffice, установленный на этом компьютере.',
      motorPropio: (v: string) => `Используется LibreOffice, скачанный WolfCore Dev (${v}).`,
      motorNinguno:
        'Движка LibreOffice нет: доступны только преобразования, которые WolfCore Dev делает сам.',
      motorAyuda:
        'Без движка WolfCore Dev преобразует сам: Word в HTML, Markdown и текст; Excel и CSV друг в друга; Markdown и HTML в PDF; PDF в текст, JPG и PNG; изображения друг в друга. С LibreOffice добавляются Word в PDF и ODT, Excel в PDF, ODS и HTML, PowerPoint в PDF, ODS в Excel, PDF и CSV, а также PDF в Word (оформление может измениться).',
      motorOficial:
        'Скачивается официальный MSI The Document Foundation, проверяется его отпечаток SHA-256, и он распаковывается без установки (без администратора).',
      motorDescargar: (mb: number) => `Скачать LibreOffice (${mb} МБ)`,
      motorDescargando: 'Скачивание и подготовка… это может занять несколько минут.',
      motorQuitar: 'Удалить скачанный движок',
      motorListo: 'LibreOffice готов к преобразованию.',
      motorQuitado: 'Движок удалён.',
      cuadriculaGrados90: '90° вправо',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: '90° влево',
      avisoLibreOfficeResumen: 'Это преобразование использует уже установленный LibreOffice',
    },
    bom: {
      explicacionResumen: 'Показывает, у каких файлов есть BOM, и сохраняет копию перед очисткой',
    },
    certificados: {
      nombreInvalido: (nombre: string): string =>
        `«${nombre}» — недопустимое имя или IP: используйте буквы без диакритики, цифры и дефисы (без пробелов и символов).`,
      comodinInvalido: (nombre: string): string =>
        `«${nombre}» — недопустимый подстановочный знак: используйте *. в начале и домен из двух или более частей (например, *.misite.test).`,
      ipInvalida: (nombre: string): string =>
        `«${nombre}» — недопустимый IP: каждое число от 0 до 255.`,
      demasiadoLargo: (nombre: string): string =>
        `«${nombre}» слишком длинное: не более 253 символов всего и 63 на каждую часть между точками.`,
      sinCa:
        'Отсутствует центр сертификации (CA) WolfCore Dev: установите его, чтобы выпускать сертификаты.',
      instalarCa: 'Установить CA',
      explicacionResumen: 'Подписывает сертификат локальным центром сертификации WolfCore Dev',
    },
    entorno: {
      editorPath: {
        riesgoCarpeta:
          'Эту папку может изменить программа без прав администратора; добавлять её в системный PATH рискованно.',
        abrirRespaldo: 'Открыть копию как предложение',
        respaldoAjeno:
          'Эта копия создана в предыдущем сеансе, поэтому её нельзя применить одним щелчком. Откройте её как предложение и сохраните обычным способом (предпросмотр, «Да» и разрешение администратора).',
        rutaRealDe: 'Реальный путь: {ruta}',
        deshacerVista: 'Вот что будет сохранено, если вы подтвердите:',
        razones: {
          vacia: 'пусто',
          punto_y_coma: 'содержит «;»',
          comillas: 'содержит кавычки',
          control: 'содержит управляющие символы',
          caracteres: 'содержит недопустимые символы (< > | ? *)',
          porcentaje: '«%» без пары',
          larga: 'слишком длинная',
        },
        ayuda:
          'Каждая строка — папка из PATH. «Значение» — то, что сохранено (с %ПЕРЕМЕННЫМИ%), «Реальный путь» — результат после подстановки. Изменения сохраняются только по кнопке «Сохранить».',
        ambitoUsuario: 'Пользователя',
        ambitoSistema: 'Системный',
        sistemaAviso:
          'Системный PATH влияет на всех пользователей этого компьютера. Здесь он только для чтения: чтобы изменить, нажмите «Изменить», а при сохранении подтвердите «Да» и согласитесь на запрос прав администратора Windows.',
        editarSistema: 'Изменить',
        colValor: 'Значение',
        colReal: 'Реальный путь',
        colEstado: 'Состояние',
        noExiste: 'Не существует',
        repetida: 'Повтор',
        sinVariable: 'Переменная не задана',
        red: 'Сетевой путь (не проверяется)',
        subir: 'Вверх',
        bajar: 'Вниз',
        editar: 'Изменить',
        borrar: 'Удалить',
        aceptar: 'ОК',
        anadirCarpeta: 'Добавить папку…',
        anadirEscrita: 'Или введите путь либо %ПЕРЕМЕННАЯ%\\папка',
        anadir: 'Добавить',
        quitarInexistentes: 'Убрать несуществующие ({n})',
        quitarRepetidas: 'Убрать повторы ({n})',
        recargar: 'Перезагрузить',
        abrirVariables: 'Открыть переменные среды',
        resultado: 'Результат',
        longitud: '{n} из {max} символов',
        longitudAviso: 'Больше {n} символов: некоторые старые программы его обрезают.',
        excede: 'Превышает максимум в {n} символов: сохранить нельзя. Удалите записи.',
        cambios: 'Изменения',
        agregada: 'Добавлено',
        quitada: 'Удалено',
        movida: 'Перемещено',
        sinCambios: 'Несохранённых изменений нет.',
        invalida: 'Недопустимая запись: {razon}',
        guardar: 'Сохранить',
        cancelar: 'Отмена',
        deshacer: 'Отменить последнее сохранение',
        respaldoFecha: 'Последняя копия: {fecha}',
        guardado: 'Сохранено. Создана датированная копия предыдущего значения.',
        terminales: 'Уже открытые терминалы не видят изменения: откройте новый терминал.',
        sistemaTitulo: 'Изменить СИСТЕМНЫЙ PATH?',
        sistemaTexto:
          'Это затронет всех пользователей компьютера. Windows запросит права администратора. Сначала сохраняется датированная копия текущего значения; отменить можно отсюда.',
        sistemaSi: 'Да, изменить системный PATH',
        deshacerTitulo: 'Отменить последнее сохранение?',
        deshacerTexto:
          'Будет восстановлено значение из копии от {fecha}. Текущее значение тоже сохраняется, так что можно отменить снова.',
        deshacerSi: 'Да, отменить',
        vacio: 'PATH пуст.',
      },
      discos: {
        repuestoValor: '{n} % (порог тревоги производителя: {u} %)',
        ficha: {
          estimadoWolf: 'Оценка WolfCore',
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
        formato: {
          particion: 'Таблица разделов',
          sistemaArchivos: 'Файловая система',
          ayuda: {
            gpt: 'GPT — современный формат: поддерживает диски больше 2 ТБ и много разделов; его используют компьютеры с загрузкой UEFI.',
            mbr: 'MBR — старый формат: использует только до 2 ТБ и 4 основных раздела; его используют компьютеры с классической загрузкой BIOS.',
            raw: 'RAW: диск не инициализирован (у него ещё нет таблицы разделов).',
          },
        },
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
          repuesto_bajo:
            'Доступный резерв NVMe снизился до {repuesto} % (тревога производителя — при {umbralRepuesto} %).',
          errores_medio: 'Диск NVMe зарегистрировал ошибок носителя и целостности данных: {medio}.',
          aviso_nvme:
            'Диск NVMe выдал собственное критическое предупреждение (малый резерв, температура, сниженная надёжность или только чтение).',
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
          repuesto: 'Доступный резерв (NVMe)',
          usoVida: 'Израсходованный ресурс (NVMe)',
          erroresMedio: 'Ошибки носителя и целостности (NVMe)',
          datosLeidos: 'Всего прочитано данных (NVMe)',
          apagados: 'Небезопасные отключения (NVMe)',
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
        sinAdmin: {
          titulo: 'Часть данных видна только администратору',
          texto:
            'Windows передаёт температуру, наработку и ошибки чтения только программе с правами администратора. Поэтому «Производительность» и другие данные показаны как «Недоступно». Это не неисправность диска.',
          conocido:
            'Без этих прав известны: модель, тип, подключение, размер, разделы и состояние здоровья (выше).',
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
        nvme: 'SSD NVMe',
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
      ...p8Ru.lista,
      terminalRemota: terminalRemotaRu.lista,
      grabadorTerminal: r21Ru.terminal.lista,
      grabadorVoz: r21Ru.voz.lista,
      agenda: agendaRu.lista.agenda,
      reloj: agendaRu.lista.reloj,
      editorPdf: editoresRu.lista,
      utilidadesTerminal: piezasTerminalRu.lista,
      github: r19Ru.githubFicha,
      editarIa: r19Ru.editarIaFicha,
      crearImagenes: r19Ru.crearImagenesFicha,
      revisarProyecto: r19Ru.revisarFicha,
      saludDiscos: {
        nombre: 'Состояние дисков',
        descripcion: 'Состояние каждого диска, его события и как выносится вердикт.',
      },
      analizadorUrl: {
        nombre: 'Анализатор URL',
        descripcion:
          'Разберите URL на части, измените параметры и найдите отслеживание и подозрительные ссылки, не покидая этот компьютер.',
      },
      areaJuego: {
        nombre: 'Песочница для кода',
        descripcion: p11eRu.juego.descripcion,
      },
      vozATexto: {
        nombre: 'Речь в текст',
        descripcion:
          'Расшифровывать аудио или вашу речь с помощью whisper.cpp, ничего не отправляя за пределы компьютера.',
      },
      textoAVoz: {
        nombre: 'Текст в речь',
        descripcion:
          'Прослушайте текст естественными нейросетевыми голосами, которые работают на этом компьютере через sherpa-onnx.',
      },
      imagenATexto: {
        nombre: 'Изображение в текст (OCR)',
        descripcion:
          'Читать текст с изображения или снимка экрана с помощью Tesseract, ничего не отправляя за пределы компьютера.',
      },
      descomprimir: {
        nombre: 'Распаковка',
        descripcion:
          'Открыть архив (ZIP, 7z, RAR, tar.gz…), посмотреть содержимое и извлечь его с защитой от вредоносных архивов.',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Дистрибутивы Linux и терминал внутри них.',
      },
      portapapeles: r21Ru.portapapeles.lista,
      windowsSandbox: {
        nombre: 'Тестовая машина',
        descripcion:
          'Попробуйте что-нибудь в одноразовой машине, которая стирается при закрытии. В Windows — Windows Sandbox, в Linux — QEMU, в macOS — UTM или QEMU.',
      },
      edicionWindows: {
        nombre: 'Из Home в Pro',
        descripcion: 'Выпуск Windows и официальное руководство по переходу на Pro.',
      },
      ohMyPosh: {
        nombre: 'Настройка терминала',
        descripcion:
          'Шрифт Nerd Font, тема Oh My Posh и внешний вид Windows Terminal; руководство для Linux и macOS.',
      },
      chmod: {
        nombre: 'Права chmod',
        descripcion: 'Флажки, восьмеричная и символьная запись, для серверов Linux и macOS.',
      },
      inspectorHttp: {
        nombre: 'Инспектор вебхуков',
        descripcion: 'Принимайте и изучайте HTTP-запросы и вебхуки на локальном адресе.',
      },
      clienteHttp: {
        nombre: 'HTTP-клиент',
        descripcion: 'Пробуйте API: запросы, окружения, коллекции и история.',
      },
      captura: {
        nombre: 'Захват экрана',
        descripcion:
          'Снимок области, окна или экрана с быстрым редактором, а также запись экрана в видео.',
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
      contrasenas: {
        descripcion:
          'Создание надёжных паролей и проверка стойкости пароля — всё на этом компьютере.',
      },
      nit: {
        nombre: 'Контрольная цифра NIT',
        descripcion: 'Расчёт контрольной цифры колумбийского NIT (DIAN) и копирование полного NIT.',
      },
      listaComas: {
        nombre: 'Список ↔ запятые',
        descripcion:
          'Превратить список (по одному в строке, как столбец Excel) в значения через запятую для SQL и обратно.',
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
      ...p8Ru.tarjetas,
      clienteHttp: {
        nombre: 'HTTP-клиент',
        descripcion: 'Тестирование API и приём вебхуков: запросы, коллекции, история и инспектор.',
      },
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
      ...p8Ru.pestanas,
      diff: 'Тексты',
      diffCarpetas: 'Папки',
      qr: 'QR',
      qrWifi: 'Wi-Fi',
      clienteHttp: 'Клиент',
      inspectorHttp: 'Инспектор вебхуков',
      guiaHttp: 'HTTP',
      guiaTuneles: 'Туннели',
      guiaGit: 'Git',
      optimizarWindows: 'Настройки',
      inicioWindows: 'Программы автозагрузки',
      appsWindows: 'Приложения Windows',
      servidoresDns: 'DNS-серверы',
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
      instaladores:
        'Программы и установщики (.exe, .msi) тоже передаются, даже больше 8 МБ, если по содержимому они действительно таковыми являются.',
      navegadorBloquea:
        'Chrome, Edge и SmartScreen могут предупреждать или блокировать скачивание программ (.exe, .msi) с малоизвестных адресов: это защита в браузере скачивающего, а не сбой. Он может выбрать «Сохранить», либо вы можете отправить программу внутри .zip.',
      clave: {
        pedir: 'Запрашивать имя пользователя и пароль в дополнение к ссылке',
        usuario: 'Имя пользователя',
        clave: 'Пароль',
        generar: 'Сгенерировать другой',
        copiar: 'Копировать пароль',
        ayuda:
          'Тот, кто откроет ссылку, увидит окно браузера с запросом этих данных. Они передаются в зашифрованном виде через туннель (HTTPS), а WolfCore Dev никогда не записывает их в журнал. Передавайте их другим способом, а не вместе со ссылкой.',
      },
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
        h24: '24 часа',
        d7: '7 дней',
      },
      recibir: {
        subcarpeta:
          'Сохранится в новой пустой подпапке («Recibidos» с датой и временем) внутри неё, никогда рядом с тем, что в ней уже есть.',
        neutralizado: 'Переименован в .txt',
        neutralizadoAyuda:
          'Windows открыл бы или обработал этот файл при простом просмотре папки (ярлыки, desktop.ini…): добавлено .txt, чтобы он ничего не делал.',
        sinEspacio:
          'Загрузка отклонена: на диске недостаточно свободного места (всегда остаётся 1 ГБ или 5 %).',
        avisoTunel:
          'Туннель может ограничивать каждую отправку: с быстрым Cloudflare файлы больше примерно 100 МБ могут не пройти, даже если лимит выше.',
        resumen: 'Публикует папку или файл по временной ссылке или принимает файлы от других',
        explicacion:
          'В режиме «Принимать файлы» ссылка открывает страницу загрузки: любой, у кого она есть, может отправить файлы в выбранную вами папку в пределах лимитов. Имена очищаются, ничего не перезаписывается, каждый файл помечается как полученный из интернета (Windows обращается с ним осторожно, как со скачанным), а исполняемые типы отмечаются. Приём тоже истекает и закрывается при выходе из WolfCore Dev.',
        duracion: 'Прекратить приём через',
        dejar: 'Прекратить приём',
        cierreAyuda:
          'Закрывается сам по истечении срока или при заполнении общего лимита. Если место осталось, но следующий файл не помещается, приём остаётся открытым до истечения срока или пока вы его не закроете.',
        sinMarca: 'Без интернет-метки',
        activar: 'Принимать файлы вместо публикации',
        aviso:
          'Любой, у кого есть ссылка, сможет загружать файлы в выбранную папку в пределах заданных лимитов. Полученное может содержать вирусы: не открывайте неожиданное, особенно помеченное как исполняемое.',
        destino: 'Папка назначения',
        elegirDestino: 'Выбрать папку назначения…',
        topeArchivo: 'Лимит на файл (МБ)',
        topeTotal: 'Общий лимит (МБ)',
        topesAyuda:
          'При достижении общего лимита или времени окончания приём закрывается сам. Имена очищаются, ничего не перезаписывается: если имя занято, добавляется (1), (2)…',
        topeInvalido: 'Лимит на файл не может превышать общий.',
        iniciar: 'Принимать…',
        vacioTitulo: 'Файлы не принимаются',
        vacioTexto:
          'Выберите папку, куда будет сохраняться присланное. Ничего не откроется без вашего подтверждения.',
        confirmarTitulo: 'Приём файлов из интернета',
        confirmarPregunta: 'Открыть страницу загрузки в интернете?',
        confirmarAviso: (dur: string, total: string) =>
          `В течение ${dur} с момента готовности ссылки любой, у кого она есть, сможет загрузить до ${total} в эту папку.`,
        confirmarBoton: 'Открыть страницу загрузки',
        activa: 'Идёт приём файлов',
        contador: (archivos: number, recibido: string, total: string) =>
          `Файлы: ${archivos} · ${recibido} из ${total}`,
        porArchivo: (max: string) => `до ${max} на файл`,
        abrirCarpeta: 'Открыть папку',
        recibidos: 'Полученные файлы',
        vacioRecibidos: 'Пока ничего не пришло.',
        ejecutable: 'Исполняемый',
        ejecutableAyuda:
          'Помеченные как исполняемые файлы могут запустить код при открытии: открывайте их, только если ждали их и доверяете отправителю.',
        col: { hora: 'Время', nombre: 'Имя', tamano: 'Размер' },
        finTope: 'Лимит достигнут: страница загрузки и туннель закрыты.',
        venceFecha: (cuando: string, restan: string) => `Истекает ${cuando} (${restan})`,
      },
      tunel: 'Туннель',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare (быстрый, без аккаунта)',
        ngrok: 'ngrok (с вашим токеном)',
      },
      ngrokSinToken:
        'ngrok нужен ваш токен: сохраните его в параметрах туннеля какого-нибудь сайта.',
      compartir: 'Поделиться…',
      modo: {
        enlace: 'Ссылка (туннель)',
        ftp: 'Локальная сеть по FTP',
        activo: 'Активно',
        irFtp: 'Поделиться в локальной сети по FTP',
      },
      ftp: {
        avisoTitulo: 'FTP не шифруется',
        aviso:
          'Имя пользователя, пароль и файлы передаются по сети открыто: их может увидеть любой в этой сети. Используйте только в доверенных сетях (дома или в офисе). Для интернета и общественных сетей используйте ссылку с туннелем.',
        explicacion:
          'Открывает FTP-сервер только на время общего доступа, с новыми именем пользователя и паролем. Компьютеры вашей локальной сети подключаются FTP-клиентом (FileZilla, WinSCP или Проводник).',
        soloLectura:
          'По умолчанию только чтение: можно смотреть и скачивать, но ничего нельзя изменить или удалить.',
        permitirSubir: 'Разрешить загрузку файлов',
        permitirSubirAyuda:
          'Загруженное попадает в новую подпапку «Recibidos …» в общей папке: с безопасными именами, без перезаписи, с пометкой «получено с другого компьютера» и в этих пределах. Ничего не удаляется и не переименовывается.',
        subirSoloCarpeta: 'Чтобы разрешить загрузку, откройте доступ к папке.',
        iniciar: 'Поделиться по FTP…',
        abriendo: 'Открытие FTP…',
        activa: 'Доступно в локальной сети по FTP',
        direccion: 'Адрес',
        copiarDireccion: 'Копировать адрес FTP',
        usuario: 'Пользователь',
        clave: 'Пароль',
        mostrarClave: 'Показать',
        ocultarClave: 'Скрыть',
        qr: 'QR-код адреса FTP',
        qrAviso: 'Содержит только адрес: пароль вводится при подключении.',
        ayudaCliente:
          'На другом компьютере откройте адрес в Проводнике или FTP-клиенте (пассивный режим) и введите имя пользователя и пароль. Если Windows спросит о брандмауэре, разрешите только частные сети.',
        subidaEn: (carpeta: string) => `Загружать можно в папку «${carpeta}».`,
        confirmarTitulo: 'Поделиться в локальной сети по FTP?',
        confirmarPregunta: 'Компьютеры вашей локальной сети смогут просматривать и скачивать это:',
        confirmarAviso: (duracion: string) =>
          `Любой, у кого есть имя пользователя и пароль, сможет подключаться в течение ${duracion}. FTP не шифруется: используйте его только в доверенной сети. Доступ можно закрыть раньше.`,
        confirmarAvisoSubir: (duracion: string, total: string) =>
          `Любой, у кого есть имя пользователя и пароль, сможет подключаться в течение ${duracion} и загрузить до ${total}. FTP не шифруется: используйте его только в доверенной сети. Доступ можно закрыть раньше.`,
        confirmarBoton: 'Поделиться по FTP',
        fin: {
          vencio: 'FTP закрыт: время истекло.',
          tope: 'FTP закрыт: достигнут предел приёма.',
        },
        finRed:
          'FTP закрыт: компьютер сменил сеть (другой локальный IP), и адрес перестал действовать. Поделитесь снова, чтобы получить новый.',
        entradaBloqueada: 'Адрес заблокирован на 15 мин из-за слишком многих попыток',
        intrusoPasv: 'Другой компьютер попытался использовать канал данных (отключён)',
        posibleIncompleto:
          'FTP не сообщает общий размер: если другой компьютер оборвал передачу, файл может быть неполным. Сравните его размер с оригиналом.',
        registroAyuda:
          'Входы, скачивания и загрузки с компьютеров вашей сети (пароль никогда не записывается).',
        registroVacio: 'Пока никто не подключался.',
        entrada: 'Вход',
        entradaFallida: 'Вход отклонён',
        vacio: {
          titulo: 'Ничего не открыто по FTP',
          texto:
            'Выберите папку или файл, чтобы поделиться ими с компьютерами вашей локальной сети.',
        },
      },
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
      conexion: {
        titulo: 'Ваше подключение',
        ayuda:
          'Как этот компьютер выходит в сеть. Читается на этом компьютере, в сеть ничего не отправляется.',
        leyendo: 'Чтение подключения…',
        sinConexion: 'Нет подключения: ни один адаптер не выходит в сеть.',
        tipos: {
          wifi: 'Wi-Fi',
          ethernet: 'Ethernet',
          vpn: 'VPN или туннель',
          otro: 'Другое подключение',
        },
        enUso: 'Используется',
        copiarIp: 'Копировать IP',
        velocidad: 'Скорость канала',
        redWifi: 'Сеть Wi-Fi',
        red: 'Сеть',
        mascara: 'Маска подсети',
        ipv6Local: 'Локальный IPv6 канала',
        puerta: 'Основной шлюз',
        dns: 'DNS-серверы',
        asignacion: 'Назначение',
        dhcp: 'Автоматически (DHCP)',
        fija: 'Статический (вручную)',
        vence: (fecha: string) => `аренда до ${fecha}`,
        perfil: 'Профиль сети',
        masDetalles: 'Подробнее',
        adaptador: 'Адаптер',
        mac: 'MAC-адрес',
        servidorDhcp: 'DHCP-сервер',
        obtenida: 'Аренда получена',
        otras: (cantidad: number) => `Другие активные подключения (${cantidad})`,
        sinSalida: 'Через этот адаптер нет выхода в сеть',
        ipPublica: 'Публичный IP',
        verIpPublica: 'Показать публичный IP',
        ayudaIpPublica:
          'По нажатию внешний сервис (api.ipify.org) сообщает, с каким IP вас видно в интернете. Ничего не сохраняется.',
      },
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
        copiarIp: 'Копировать IP',
        origen: {
          dns: 'Имя из обратного DNS',
          netbios: 'Имя из NetBIOS',
          mdns: 'Имя из mDNS',
          este_equipo: 'Имя этого компьютера',
        },
        estado: {
          enLinea: 'В сети',
          soloArp: 'Есть в таблице ARP',
          esteEquipo: 'Этот компьютер',
          puerta: 'Шлюз',
          desconocido: 'Неизвестно',
          suyo: 'Ваше',
          ayudaSoloArp:
            'Этот компьютер недавно обращался к нему, но он не ответил на ping: возможно, он выключен или не отвечает.',
        },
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
          estado: 'Состояние',
          ip: 'IP-адрес',
          nombre: 'Имя',
          mac: 'MAC',
          fabricante: 'Производитель',
        },
        ping: 'Пинг',
        verCarpetas: 'Показать папки',
        ayudaDesconocido: 'Вы не отметили его как своё: это может быть чужак в вашей сети.',
        esMio: 'Это моё',
        quitarConocido: 'Убрать из моих устройств',
        alias: 'Псевдоним',
        aliasTitulo: 'Дайте устройству имя',
        aliasAyuda:
          'Имя, чтобы узнавать его в списке (напр. «Телефон Аны» или «Телевизор в гостиной»). Его видите только вы на этом компьютере.',
        bloquear: 'Заблокировать в роутере',
        guiaBloqueo: {
          titulo: 'Заблокировать это устройство в роутере',
          intro:
            'Надёжный способ выставить чужака — через панель вашего роутера, которая принадлежит вам: так он остаётся вне сети по-настоящему, а не только пока ваш компьютер включён. WolfCore Dev не разрывает соединение других устройств (это было бы атакой); настоящую блокировку делает роутер.',
          pasos: [
            'Скопируйте MAC-адрес устройства кнопкой ниже.',
            'Откройте панель роутера. Обычно она запрашивает имя пользователя и пароль, указанные на наклейке самого роутера.',
            'Найдите «Контроль доступа», «Фильтрацию MAC» или список подключённых устройств.',
            'Добавьте этот MAC в список блокировки или смените пароль Wi-Fi (WPA2/WPA3), чтобы неизвестные устройства больше не подключались.',
          ],
          abrir: 'Открыть роутер',
          copiarMac: 'Копировать MAC',
          sinRouter: 'Роутера этой сети нет в списке. Прочитайте сеть ещё раз.',
          cerrar: 'Понятно',
        },
        confirmar: {
          nombres:
            'Чтобы узнать имена, запрос имени (DNS, NetBIOS и mDNS) отправляется только найденным компьютерам. Не более 16 одновременно и не более 40 адресов в секунду.',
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
        nota: 'Этот тест измеряет реальную скорость вашего соединения в данный момент относительно Cloudflare. Она может быть ниже скорости по тарифу у провайдера (50, 100 или 200 Мб): влияют Wi-Fi, время суток и другие подключённые устройства. Для сравнения подключите компьютер кабелем.',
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
        arbol: 'Дерево',
        carpetas: 'Папки',
        archivos: 'Файлы',
        extensiones: 'Расширения',
        barras: 'Полосы',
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
      barras: {
        ayuda:
          'Каждая строка — папка или файл текущей папки, от большего к меньшему, с процентом и размером. Нажмите на папку (со значком ›), чтобы войти в неё; вернуться можно кнопкой «На уровень выше» или по пути сверху. Кольцо лишь показывает общее распределение.',
        resto: (n: string, total: string) => `И ещё ${n} элементов поменьше (всего ${total})`,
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
    nit: {
      explicacionResumen: 'Как рассчитывается контрольная цифра',
      explicacion:
        'DIAN умножает каждую цифру NIT справа налево на 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 и 71, складывает произведения и делит на 11. Если остаток 0 или 1, это и есть цифра; иначе цифра равна 11 минус остаток. Расчёт выполняется здесь: RUT не запрашивается.',
      etiqueta: 'NIT (без контрольной цифры)',
      marcador: 'Напр.: 800.197.268',
      formatos:
        'Можно вводить с точками, запятыми или пробелами. Если добавить дефис и цифру (800197268-4), эта цифра будет проверена.',
      dv: 'Контрольная цифра',
      completo: 'Полный NIT',
      copiar: 'Копировать NIT',
      copiarSinPuntos: (nit) => `Копировать ${nit}`,
      dvCorrecto: (dv) => `Введённая цифра (${dv}) верна.`,
      dvIncorrecto: (escrito, correcto) =>
        `Введённая цифра (${escrito}) не совпадает: правильная — ${correcto}.`,
      errores: {
        caracteres:
          'Вводите только цифры (допускаются точки, запятые, пробелы и дефис перед контрольной цифрой).',
        largo: 'В NIT не больше 15 цифр.',
        dv: 'После дефиса должна быть одна цифра.',
      },
      calculoTitulo: 'Показать расчёт',
      calculo: (productos, suma, residuo, dv) =>
        `${productos} = ${suma}. При делении ${suma} на 11 остаток ${residuo}, поэтому цифра — ${dv}.`,
      cedulaTitulo: 'У cédula нет контрольной цифры.',
      cedula:
        'Контрольная цифра есть только у NIT. Даже если физическое лицо использует номер cédula как NIT, цифра относится к NIT (она указана в RUT), а не к cédula.',
      privacidad: 'Ничто из введённого не покидает компьютер и не сохраняется.',
    },
    listaComas: {
      explicacionResumen: 'Для чего это',
      explicacion:
        'Вставьте столбец Excel (по одному значению в строке) — и получите значения через запятую, готовые для SQL-запроса (WHERE id IN (…)) или ячейки. Если вставить текст, разделённый запятыми, точками с запятой или табуляцией, он станет списком, по одному в строке. Направление определяется само, а всё преобразуется прямо здесь, без сети.',
      ejemplo:
        'Пример: столбец с 101, 102 и 103 превращается в «101,102,103»; с «Обернуть в IN ( … )» — в «IN (101,102,103)», готово для WHERE.',
      probarEjemplo: 'Попробовать пример',
      entrada: 'Исходный текст',
      marcador: 'Вставьте сюда столбец Excel или текст через запятую',
      salida: 'Результат',
      formas: {
        lineas: 'по одному в строке',
        tabulador: 'через табуляцию',
        puntoComa: 'через точку с запятой',
        punto: 'через точку',
        coma: 'через запятую',
        uno: 'один элемент',
        vacio: 'пусто',
      },
      direcciones: {
        aComas: 'список → через запятую',
        aLista: 'через разделитель → список (по одному в строке)',
      },
      estado: (forma, direccion) => `Ввод: ${forma}. Преобразование: ${direccion}.`,
      forzada: '(выбрано вручную)',
      invertir: 'Обратное направление',
      automatica: 'Автоматическое направление',
      intercambiar: 'Поменять местами',
      opciones: {
        separador: 'Разделитель',
        comillas: 'Кавычки',
        escapar: "Удваивать внутренние кавычки (O'Brien → 'O''Brien')",
        quitarDuplicados: 'Убрать повторы',
        quitarVacios: 'Убрать пустые',
        recortar: 'Обрезать пробелы',
        ordenar: 'Сортировать',
        envolverIn: 'Обернуть в IN ( … ) для SQL',
      },
      separadores: {
        coma: 'Запятая (,)',
        comaEspacio: 'Запятая и пробел (, )',
        puntoComa: 'Точка с запятой (;)',
        punto: 'Точка (.)',
        tabulador: 'Табуляция',
        saltoLinea: 'Перевод строки',
      },
      comillasOpciones: {
        auto: 'Автоматически',
        ninguna: 'Без кавычек',
        simples: "Одинарные ('SQL')",
        dobles: 'Двойные (")',
      },
      numeros:
        'Все элементы — числа: при «Автоматически» в режиме SQL они идут без кавычек. Выберите «Одинарные», если столбец текстовый.',
      elementos: (n) => `Элементов: ${n}`,
      duplicados: (n) => `Убрано повторов: ${n}`,
      vacios: (n) => `Убрано пустых: ${n}`,
      copiar: 'Копировать результат',
      sinResultado: 'Введите или вставьте текст выше.',
      privacidad: 'Всё преобразуется на этом компьютере: ничего не покидает его и не сохраняется.',
    },
    aparienciaTerm: {
      titulo: 'Эффект акрила и непрозрачность',
      ayuda:
        'Меняется в значениях по умолчанию для всех профилей Windows Terminal (useAcrylic и opacity). Вы видите изменение до записи, сохраняется копия с датой, и меняются только эти два ключа.',
      sinTerminal:
        'Настройки Windows Terminal не найдены: он не установлен или ни разу не открывался. Установите его из Microsoft Store, откройте один раз и вернитесь сюда.',
      acrilico: 'Эффект акрила (полупрозрачный размытый фон)',
      opacidad: (n) => `Непрозрачность: ${n} %`,
      muestraNota: 'Примерный вид: настоящий терминал зависит от Windows и фона рабочего стола.',
      actual: (acrilico, opacidad) => `Сейчас: акрил ${acrilico}, непрозрачность ${opacidad} %`,
      si: 'да',
      no: 'нет',
      sinArchivo: 'Не установлен или ни разу не открывался.',
      noEditable: 'Его settings.json нельзя безопасно изменить: он не меняется.',
      aplicar: (nombre) => `Применить в ${nombre}`,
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
      disco_repuesto:
        'Доступный резерв NVMe снизился до {repuesto} % (тревога производителя — при {umbralRepuesto} %).',
      disco_medio: 'Диск NVMe зарегистрировал ошибок носителя и целостности данных: {medio}.',
      disco_nvme:
        'Диск NVMe выдал собственное критическое предупреждение (малый резерв, температура, сниженная надёжность или только чтение).',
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
    detalle: {
      encontrado: 'Что обнаружено',
      significa: 'Что это значит',
      arreglo: 'Как исправить',
      sinDetalle: 'Проверка не сохранила подробностей, кроме сообщения выше.',
      accesos: 'Быстрые ссылки',
    },
    guia: {
      puertoOcupado: {
        significa:
          'Другая программа уже прослушивает порт, который использует эта служба WolfCore Dev, поэтому служба не может занять этот порт.',
        arreglo:
          'Закройте эту программу, если она вам не нужна, а если нужна — перенесите порт WolfCore Dev на свободный с помощью исправления из этого сообщения (другая программа не затрагивается).',
      },
      proyecto: {
        significa:
          'Проект требует версию, которая не установлена, или один из его процессов остановился с ошибкой, поэтому он не открывается в браузере.',
        arreglo:
          'Используйте исправление: WolfCore Dev установит версию с официальной контрольной суммой, запустит то, что нужно проекту, и его процессы, а затем проверит, что он открывается. Если что-то всё ещё не работает, ссылка на проект откроет его карточку.',
      },
      puertoHuerfano: {
        significa:
          'Процесс WolfCore Dev (из его папки данных) остался открытым после резкого завершения и удерживает порт, поэтому служба не может его использовать.',
        arreglo: 'Нажмите «Исправить»: WolfCore Dev закроет этот процесс и снова запустит службу.',
      },
      puertoMismo: {
        significa:
          'Служба уже запущена вне WolfCore Dev (её запустили вы или другой инструмент): она работает, но WolfCore Dev ею не управляет. Это не неисправность.',
        arreglo: 'Можно использовать её как есть или закрыть, чтобы ею управлял WolfCore Dev.',
      },
      puertoReservado: {
        significa:
          'Windows зарезервировала диапазон портов (Hyper-V, WSL или Docker), и порт этой службы попадает в него: никакая программа не сможет его использовать, пока действует резервирование.',
        arreglo:
          'Перенесите порт WolfCore Dev за пределы диапазона с помощью исправления из этого сообщения; освободить диапазон решаете вы, выполнив показанную команду.',
      },
      ca: {
        significa:
          'Центр сертификации WolfCore Dev подписывает сертификаты HTTPS ваших локальных сайтов: если срок его действия истечёт, браузеры перестанут им доверять.',
        arreglo:
          'Воспользуйтесь исправлением, чтобы создать новый центр сертификации, добавить его в доверенные в Windows и заново выпустить сертификаты (предварительно сохраняется копия).',
      },
      certificado: {
        significa:
          'Срок действия сертификата HTTPS локального сайта истекает или уже истёк: при открытии сайта браузер покажет предупреждение о безопасности.',
        arreglo:
          'Воспользуйтесь исправлением, чтобы заново выпустить сертификаты сайтов и перезагрузить Nginx.',
      },
      hosts: {
        significa:
          'WolfCore Dev регистрирует домены ваших сайтов в файле hosts Windows, чтобы браузер мог их найти: если блок отсутствует, повреждён или в файл нельзя записать, эти домены перестанут открываться.',
        arreglo:
          'Воспользуйтесь исправлением, если оно доступно: оно перезаписывает только блок WolfCore Dev, предварительно сохранив копию, и не затрагивает чужие строки.',
      },
      firefox: {
        significa:
          'Firefox использует собственное хранилище сертификатов и не доверяет центру сертификации WolfCore Dev, поэтому на сайтах HTTPS он будет показывать предупреждение.',
        arreglo:
          'Включите доверие в профилях Firefox с помощью исправления из этого сообщения; сначала закройте Firefox, так как открытые профили пропускаются.',
      },
      pathDuplicados: {
        significa:
          'В пользовательской переменной PATH повторяются записи WolfCore Dev: ничего не ломается, но список засоряется.',
        arreglo:
          'Воспользуйтесь исправлением: оно удаляет только повторяющиеся записи WolfCore Dev, сохранив копию прежнего значения; записи других программ не затрагиваются.',
      },
      pathAjeno: {
        significa:
          'Другая папка с той же программой стоит в PATH раньше папки WolfCore Dev, поэтому терминалы используют ту версию, а не версию WolfCore Dev.',
        arreglo:
          'WolfCore Dev не меняет это самостоятельно: если вы предпочитаете его версию, переместите или удалите эту запись в переменных среды Windows.',
      },
      disco: {
        significa:
          'Windows или сам диск сообщают о признаках сбоя или износа (состояние, неисправленные ошибки, прогноз отказа, износ или температура). WolfCore Dev только сообщает об этом: он никогда не затрагивает диск.',
        arreglo:
          'Как можно скорее создайте резервную копию важных данных, особенно если состояние критическое, и проверьте каждый показатель в средстве проверки состояния дисков. WolfCore Dev не восстанавливает диски.',
      },
      entornoVirtualizado: {
        significa:
          'WolfCore Dev выполняется внутри изолированной копии (пакет MSIX), например запущенный из терминала другого приложения: его данные сохраняются в этой копии, а не в настоящей папке.',
        arreglo: 'Закройте его и откройте из меню «Пуск» Windows.',
      },
      copiaAislada: {
        significa:
          'Осталась изолированная копия данных WolfCore Dev с того раза, когда он выполнялся внутри пакета MSIX: это не настоящая папка, и в ней могут быть устаревшие данные.',
        arreglo:
          'Проверьте папку, указанную выше, и удалите её вручную, если она не нужна; WolfCore Dev не удаляет её самостоятельно.',
      },
      vcredist: {
        significa:
          'Отсутствует Microsoft Visual C++ 2015-2022 (x64), необходимый для запуска PHP и других служб.',
        arreglo:
          'Воспользуйтесь исправлением, чтобы установить его через winget (установщик Microsoft запрашивает собственное разрешение), или установите вручную со страницы Microsoft.',
      },
      enlazador: {
        significa:
          'Rust установлен, но отсутствуют инструменты C++ из Visual Studio Build Tools (компоновщик MSVC): cargo не сможет компоновать собираемые программы.',
        arreglo:
          'Установите Build Tools с инструментами C++ с помощью показанной команды; они занимают несколько GB и запрашивают права администратора, поэтому решение остаётся за вами.',
      },
      antivirus: {
        significa:
          'Антивирус проверяет каждый файл, который PHP и службы читают в папке данных WolfCore Dev, поэтому они могут запускаться медленнее.',
        arreglo:
          'Добавьте папку данных в исключения антивируса с помощью показанной команды; WolfCore Dev не делает этого самостоятельно.',
      },
      fwReglas: {
        significa:
          'Windows создала правила, разрешающие программам WolfCore Dev (nginx, PHP или базам данных) принимать подключения из сети, когда было принято сообщение брандмауэра: эти программы открыты для других компьютеров.',
        arreglo:
          'Воспользуйтесь исправлением, чтобы удалить отмеченные вами правила по одному; сохраняется защищённая копия для их повторного создания, а правила других программ никогда не затрагиваются. Требуются права администратора.',
      },
      fwNoComprobado: {
        significa:
          'Не удалось прочитать правила брандмауэра Windows, поэтому неизвестно, открыта ли какая-либо программа WolfCore Dev для сети.',
        arreglo:
          'Повторите проверку; если ничего не изменилось, для чтения правил могут понадобиться права администратора. Пока что их можно посмотреть в «Брандмауэре Защитника Windows в режиме повышенной безопасности».',
      },
      fwAjenas: {
        significa:
          'Есть входящие правила других программ (FlyEnv, Laragon, XAMPP и других) для nginx, PHP или баз данных: они не принадлежат WolfCore Dev.',
        arreglo:
          'Они только отображаются: WolfCore Dev никогда их не удаляет. Если они вам не нужны, удалите их сами в «Брандмауэре Защитника Windows в режиме повышенной безопасности».',
      },
      fwAcotadas: {
        significa:
          'Эти правила WolfCore Dev ограничены локальной сетью (частный профиль, локальная подсеть и определённые порты), как те, что приложение рекомендует для публикации сайта.',
        arreglo:
          'Ничего делать не нужно: они только отображаются. Чтобы прекратить доступ, воспользуйтесь средством публикации.',
      },
      fwQuitadas: {
        significa:
          'Ранее WolfCore Dev удалил правила брандмауэра и сохранил защищённую копию: если какая-то программа перестала принимать подключения из сети, причина может быть в этом.',
        arreglo:
          'Воспользуйтесь исправлением, чтобы заново создать только отмеченные вами правила с теми же данными, что показаны; если всё работает, ничего делать не нужно.',
      },
      servicio: {
        significa: 'Служба остановилась с ошибкой и не обслуживает ваши проекты.',
        arreglo:
          'Воспользуйтесь исправлением, чтобы запустить её снова; если она опять не запустится, конец её журнала (выше и на экране журналов) подскажет причину, например занятый порт.',
      },
    },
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
    tunelesManuales: {
      carpetaAviso:
        'Любой, у кого есть ссылка, увидит всё в папке. Не делитесь ничем с паролями, ключами или файлами .env. Для безопасного доступа с ограничением по времени используйте Инструменты › Поделиться.',
      ftpTitulo: 'Открыть доступ к FTP-серверу (TCP)',
      ftpTcp:
        'FTP — это не веб: он работает по TCP. Бесплатный туннель cloudflared (trycloudflare.com) пересылает только HTTP, поэтому для FTP он НЕ подходит. В ngrok нужен аккаунт с включённым TCP (может потребоваться карта для проверки). В cloudflared понадобился бы туннель на вашем домене и на другом конце cloudflared access tcp.',
      ftpClaro:
        'FTP не шифруется: логин и пароль идут по Интернету открытым текстом. Используйте тестовую учётную запись и потом удалите её, а не учётную запись настоящего сервера.',
      ftpPasivo:
        'Кроме того, FTP открывает отдельные порты данных (пассивный режим): одного порта через туннель почти никогда не хватает. Если можно, используйте SFTP или раздавайте папку через веб.',
      ftpEjemplo: 'Пример с ngrok (порт 2121 вашего тестового FTP):',
      titulo: 'Туннели вручную: команды по инструментам',
      intro:
        'Выберите инструмент и скопируйте команду для своего случая. Каждая команда публикует что-то с вашего компьютера в Интернете: используйте её только сколько нужно и закройте потом. WolfCore Dev ни одну из них не запускает.',
      datos: 'Значения в командах',
      puerto: 'Локальный порт',
      sitio: 'Сайт (.test)',
      carpeta: 'Папка',
      herramienta: 'Инструмент туннеля',
      herramientas: {
        cloudflared:
          'cloudflared (Cloudflare): бесплатно и без учётной записи для быстрого туннеля; адрес каждый раз новый.',
        ngrok:
          'ngrok 3: нужна бесплатная учётная запись и её токен; есть инспектор запросов и файловый сервер.',
        expose: 'Expose (Beyond Code): для сайтов .test на PHP и Laravel; нужна учётная запись.',
        tailscale:
          'Tailscale: «serve» делится только с устройствами вашей частной сети; «funnel» публикует в Интернете.',
      },
      casos: {
        puerto: {
          titulo: 'Открыть локальный порт',
          texto:
            'Приложение, которое уже слушает 127.0.0.1 (Vite, Laravel с artisan serve, Node…).',
        },
        sitio: {
          titulo: 'Открыть сайт .test',
          texto:
            'Сайт Apache или Nginx с доменом .test: серверу нужен заголовок Host с этим именем.',
        },
        carpeta: {
          titulo: 'Поделиться папкой или файлом',
          texto:
            'Чтобы дать скачать файлы. Для доступа только на чтение и со сроком используйте Инструменты › Поделиться.',
        },
        clave: {
          titulo: 'С паролем',
          texto: 'Открывший ссылку должен сначала представиться.',
        },
        prueba: {
          titulo: 'Быстро открыть тестовый порт',
          texto: 'Минимальный сервер, чтобы проверить туннель, и его туннель.',
        },
        estado: {
          titulo: 'Посмотреть состояние или инспектор',
          texto: 'Какие туннели открыты и какие запросы приходят.',
        },
        cerrar: {
          titulo: 'Закрыть',
          texto: 'В конце закройте туннель, чтобы он стал недоступен.',
        },
      },
      notas: {
        cfUrl: 'Выводит адрес *.trycloudflare.com, который меняется при каждом запуске.',
        cfHost:
          '--http-host-header переписывает заголовок Host, чтобы Apache или Nginx отдали этот сайт.',
        servidorLocal:
          '1. Отдайте папку на локальном порту (только 127.0.0.1; нужен Node.js). 2. Откройте туннель к этому порту:',
        cfCorreo:
          'У cloudflared нет простого пароля: с --allowed-mail посетитель получает код на этот адрес почты.',
        claveServidor: 'Или задайте пароль на самом локальном сервере: браузер его спросит.',
        servidorPrueba: 'Минимальный сервер на Python (отдаёт текущую папку на этом порту):',
        cfHola: 'Или тестовый сервер, встроенный в cloudflared:',
        cfMetricas: 'Метрики на http://127.0.0.1:20241/metrics, пока туннель открыт.',
        cfNombre: 'Для именованных туннелей (из вашей учётной записи Cloudflare):',
        ctrlC: 'Нажмите в консоли, где он работает:',
        ngrokToken: 'Один раз: сохраните токен ngrok (он есть на dashboard.ngrok.com).',
        ngrokArchivoPolitica: 'Сохраните это в файл .yml (политика трафика ngrok):',
        ngrokPolitica:
          'И откройте туннель с этой политикой (в ngrok 3 --host-header и --basic-auth устарели):',
        ngrokArchivos:
          'В ngrok есть файловый сервер: абсолютный путь с двумя косыми после «file:».',
        ngrokInspector:
          'Открывает веб-инспектор ngrok: каждый запрос с ответом и «Replay» для повтора.',
        exposeInstalar: 'Один раз: войдите в свою учётную запись Expose.',
        exposeSitio: 'Expose открывает сайт .test по его имени.',
        exposeClave: 'Простой пароль Expose (пользователь:пароль):',
        exposePanel: 'Открывает панель Expose с запросами (порт 4040, как у ngrok).',
        tsFunnel:
          'Публично по адресу https://<устройство>.<сеть>.ts.net (Funnel использует только порты 443, 8443 и 10000).',
        tsServe: 'Только для устройств вашей сети Tailscale:',
        tsHost:
          'Tailscale не переписывает заголовок Host: добавьте имя *.ts.net как псевдоним сайта в Apache или Nginx или используйте для сайта отдельный порт.',
        tsArchivos: 'В консоли администратора и с абсолютным путём; для папки показывается список.',
        tsSinClave: 'Funnel публичный и без пароля: делитесь только внутри своей сети через serve…',
        tsEstado: 'Что сейчас публикуется:',
        tsCerrar:
          'С --bg остаётся включённым после перезагрузки: выключите через reset (или повторив команду с off).',
      },
      probar: (url) => `Проверить ${url} в HTTP-клиенте`,
      nota: 'Команды проверены по официальной документации cloudflared, ngrok, Expose и Tailscale в декабре 2026 года. Если что-то не работает, сверьтесь с документацией: она может меняться.',
      avisoPuerto:
        'Порт должен быть целым числом от 1 до 65535: в командах используется 8080, пока вы его не исправите.',
      avisoSitio:
        'Сайт может содержать только буквы, цифры, точки и дефисы (например, miapp.test): в командах используется miapp.test, пока вы его не исправите.',
      avisoCarpeta:
        'Папка должна быть путём вида C:\\ruta\\carpeta, без кавычек и символов $ ` % ! & | ; < > ^: в командах используется путь из примера, пока вы её не исправите.',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          'Внимание: пока туннель открыт, этот порт доступен из интернета. Закройте его сразу после завершения работы.',
        httpTitulo: 'Сайт (HTTP)',
        http: 'Это делает за вас WolfCore Dev: откройте сайт и нажмите «Поделиться». Подойдёт любой провайдер; проще всего Cloudflare (быстрый).',
        tcpTitulo: 'Любой порт (TCP)',
        tcp: 'Для собственного не веб-сервиса. Это умеют только провайдеры с TCP-туннелями (ngrok с подтверждённым аккаунтом, по тарифу; Tailscale в вашей частной сети). Замените 8080 своим портом.',
        ftpTitulo: 'Тестовый FTP',
        ftp: 'FTP использует второй канал для данных: через TCP-туннель он работает только в пассивном режиме с фиксированным портом данных, а пароль передаётся без шифрования. Для проб используйте пустой сайт; по возможности выбирайте SFTP (SSH).',
        bdTitulo: 'База данных',
        bd: 'Полезно, чтобы ненадолго показать данные доверенному человеку. База, открытая в интернет, сразу получает попытки входа: используйте надёжный пароль, пользователя только для чтения и закройте туннель по окончании. Ещё лучше — частная сеть.',
        sshTitulo: 'SSH',
        ssh: 'Позволяет входить на этот компьютер извне. Используйте только с ключами или надёжными паролями и закрывайте туннель по окончании. В Cloudflare подключающемуся нужен cloudflared; у ngrok для TCP требуется подтверждённый аккаунт.',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare (быстрый): только HTTP/HTTPS и без аккаунта. Адрес меняется при каждом запуске, доступность не гарантируется. Для TCP, FTP, баз данных и SSH не подходит.',
        cloudflareNombre:
          'Cloudflare с именем: нужны аккаунт и домен в Cloudflare. Публикует HTTP; для SSH или TCP подключающийся должен использовать cloudflared (или WARP) с Cloudflare Access: это не публичный порт, который откроет любой клиент.',
        ngrok:
          'ngrok: HTTP работает с бесплатным аккаунтом. TCP-туннели (SSH, база данных, FTP) требуют подтверждённого аккаунта, а ограничения зависят от тарифа. Адрес и порт могут меняться.',
        expose:
          'Expose: HTTP работает с вашим аккаунтом. TCP-туннели зависят от тарифа: прежде чем рассчитывать на них, проверьте документацию.',
        tailscale:
          'Tailscale: Serve делится только с устройствами вашей частной сети (подходит для SSH, баз данных и FTP, если на другом устройстве тоже есть Tailscale). Funnel публикует в интернет и рассчитан в основном на HTTPS.',
      },
      valores: {
        si: 'Да',
        no: 'Нет',
        cond: 'С условиями',
      },
      titulo: 'Как поделиться тем, что не является сайтом',
      ahora:
        'Сейчас WolfCore Dev открывает HTTP-туннели для ваших сайтов. Для TCP, FTP, баз данных и SSH это руководство даёт команду, которую вы выполняете в терминале сами: WolfCore Dev не запускает её и не открывает порты за вас.',
      matrizTitulo: 'Что позволяет каждый провайдер?',
      colProveedor: 'Провайдер',
      colBd: 'База данных',
      leyenda:
        'С условиями: зависит от вашего тарифа или аккаунта либо от того, что подключающийся тоже использует программу или находится в вашей частной сети. Читайте примечание к каждому провайдеру.',
      comandoNota: 'Выполните его сами в терминале; WolfCore Dev его не запускает.',
      seguridad:
        'Не открывайте базу данных, SSH или FTP в интернет без надёжных паролей и не оставляйте их открытыми: закрывайте по окончании. По возможности используйте частную сеть, например Tailscale.',
    },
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
      sim: {
        retos: {
          init: 'Создайте пустой репозиторий.',
          primerCommit:
            'Сделайте первый коммит: создайте файл, подготовьте его через git add и сохраните через git commit -m.',
          rama: 'Создайте новую ветку и переключитесь на неё.',
          commitEnRama:
            'Сделайте коммит в новой ветке (создайте ещё файл, подготовьте и закоммитьте его).',
          fusionar: 'Вернитесь на main и слейте новую ветку командой git merge.',
          deshacer:
            'Отмените последний коммит в main, сохранив изменения (git reset --soft HEAD~1).',
        },
        intro:
          'Практикуйтесь в git без риска: этот симулятор живёт только в памяти и не затрагивает ни один репозиторий или файл на вашем компьютере. Введите команду и смотрите, как меняется диаграмма.',
        prompt: 'Введите команду, например: git init',
        ejecutar: 'Выполнить',
        reiniciar: 'Начать заново',
        terminal: 'Учебный терминал',
        salidaVacia: 'Здесь появится то, что вывел бы git. Попробуйте git init.',
        ayudaTitulo: 'Поддерживаемые команды',
        ayudaTexto:
          'git init, add, commit, branch, switch, checkout, merge, log, status и reset, а также touch, echo текст > файл, cat, ls и rm, чтобы были файлы для работы. Введите help, чтобы увидеть список.',
        diagrama: 'Диаграмма коммитов и веток',
        diagramaVacio:
          'Коммитов пока нет. Создайте файл, подготовьте его через git add и сделайте первый коммит.',
        diagramaAyuda:
          'Каждый круг — это коммит; метки показывают ветки и положение HEAD (точка, в которой вы работаете).',
        retosTitulo: 'Задания с подсказками',
        retoNumero: 'Задание {n} из {total}',
        retoHecho: 'Задание выполнено!',
        todosHechos:
          'Вы выполнили все задания! Продолжайте экспериментировать сами или начните заново.',
        verPista: 'Показать подсказку',
        ocultarPista: 'Скрыть подсказку',
        saltar: 'Пропустить задание',
      },
      verSimulador: 'Симулятор',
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
            'Лаборатория использует git вашей системы. Установите его кнопкой (winget, только для вашего пользователя), и он определится без перезапуска WolfCore Dev.',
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
        descripciones: {
          init: 'создаёт репозиторий',
          status: 'показывает, что изменилось',
          add: 'готовит этот файл к коммиту',
          addTodo: 'готовит все изменения',
          commit: 'сохраняет подготовленное с сообщением',
          log: 'показывает историю в виде дерева',
          diff: 'показывает ещё не подготовленные изменения',
          diffStaged: 'показывает уже подготовленные изменения',
          branch: 'показывает список веток',
          branchN: 'создаёт ветку, не переключаясь на неё',
          switch: 'переключается на эту ветку',
          switchC: 'создаёт ветку и переключается на неё',
          merge: 'сливает эту ветку с текущей',
          mergeAbort: 'отменяет текущее слияние',
          stash: 'откладывает изменения без коммита',
          stashList: 'показывает отложенное',
          stashPop: 'возвращает последнее отложенное',
          restore: 'отбрасывает изменения в этом файле',
          restoreStaged: 'убирает файл из подготовленного',
          resetSoft: 'отменяет последний коммит, сохраняя изменения',
          revert: 'создаёт коммит, отменяющий последний',
          remoteAdd: 'подключает локальный удалённый репозиторий «origin»',
          remoteV: 'показывает настроенные удалённые репозитории',
          fetch: 'скачивает новое без слияния',
          pull: 'скачивает и сливает новое',
          push: 'отправляет ветку в удалённый репозиторий',
          pushTags: 'отправляет теги в удалённый репозиторий',
          tag: 'показывает список тегов',
          tagN: 'помечает текущий коммит этим тегом',
        },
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
          progreso: (n, total) => `Выполнено шагов: ${n} из ${total}`,
          queHace: 'Что делает',
          porQueTitulo: 'Зачем',
          porQue: [
            'Для практики нужен репозиторий хотя бы с одним коммитом: это общая отправная точка обеих веток.',
            'Ветка — отдельная линия работы: изменения в ней не затрагивают main до слияния.',
            'Тем временем main тоже движется вперёд и меняет ТУ ЖЕ строку: так готовится столкновение.',
            'git merge пытается объединить обе истории. Поскольку обе изменили одну строку, он не может решить сам и останавливается.',
            'Разрешить конфликт — значит отредактировать файл и оставить итоговый текст, убрав метки <<<<<<<, ======= и >>>>>>>.',
            'git add отмечает конфликт как разрешённый, а коммит завершает слияние: история показывает объединённые ветки.',
          ],
          ordenes: 'Команды этого шага',
          escribe: (archivo, texto) => `Записывает в ${archivo}: «${texto}»`,
          reinicia: 'Сбрасывает лабораторию (удаляет только учебную папку)',
          eligeAntes: 'Сначала выберите вариант строки.',
          resultado: 'Что ответил git',
          sinResultado: 'Нажмите «Выполнить этот шаг», и здесь, рядом с шагом, появится ответ git.',
          fallo:
            'Команда неожиданно завершилась с ошибкой: прочитайте вывод и попробуйте «Начать заново».',
          anterior: 'Назад',
          siguiente: 'Далее',
        },
        modos: 'Режим лаборатории',
        modoGuiado: 'Пошаговое упражнение',
        modoLibre: 'Свободная практика',
      },
    },
    exportar: {
      boton: 'Экспорт',
      pdf: 'PDF',
      word: 'Word (.docx)',
      preparando: 'Подготовка документа…',
      hecho: 'Руководство экспортировано',
      tituloHttp: 'Руководство по кодам состояния и методам HTTP',
      tituloGit: 'Руководство по Git и GitHub',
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
    analizandoLargo:
      'Идёт анализ диска: это может занять полминуты. Вы можете отменить в любой момент.',
    nadaQueLiberar: 'Отмеченное не освободит место (0 Б): чистить там нечего.',
    intro:
      'Сначала выполняется анализ, и показывается, сколько занимает каждый пункт. Ничего не удаляется, пока вы не подтвердите, и это никогда не запускается само или в фоновом режиме.',
    analizar: 'Анализировать',
    analizando: 'Анализ…',
    cancelarAnalisis: 'Отмена',
    analisisCancelado: 'Анализ отменён: показаны только завершённые категории.',
    ilegibles: (n: number) =>
      `Пропущено элементов, которые не удалось прочитать (нет прав или используются): ${n}.`,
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
      papelera: {
        nombre: 'Корзина',
        ayuda: 'Очищает Корзину на всех дисках. Это нельзя отменить.',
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
    borradoPapeleraVaciar: 'Удаляются безвозвратно: восстановить нельзя',
    borradoPapelera: 'Перемещаются в системную корзину',
    archivos: (n: number) => plural(n, 'файл', 'файла', 'файлов'),
    carpetas: 'По папкам',
    truncado:
      'Анализ остановился на ограничении (файлы, просмотренные папки или время), чтобы не длиться слишком долго: на самом деле больше, чем показано.',
    marcadas: (n: number, t: number) => `Выбрано категорий: ${n} из ${t}`,
    total: (b: string) => `Будет освобождено около ${b}`,
    limpiando: 'Идёт очистка…',
    progresoArchivos: (a, b) => `Обработано файлов: ${a} из ${b}`,
    progresoBytes: (a, b) => `Освобождено ${a} из примерно ${b}`,
    limpiar: 'Очистить выбранное',
    confirmarTitulo: 'Очистить эти категории?',
    confirmarTexto: (n: number) => `Будет очищено категорий: ${n}.`,
    vaciarPapeleraAviso: 'Очистку Корзины нельзя отменить.',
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
      'Достигнуто ограничение этого запуска (файлы или время): выполните анализ и очистку ещё раз, чтобы продолжить.',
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
    analizandoProgreso: (hechas: number, total: number) =>
      `Проанализировано категорий: ${hechas} из ${total}. Каждая появляется ниже сразу после завершения.`,
  },
  temasUi: {
    modo: 'Как выбирается тема',
    modoFijo: 'Выбрать тему',
    modoSistema: 'Как в системе',
    modoSistemaAyuda:
      'Тема меняется вместе со светлым или тёмным режимом системы. Нажмите светлую тему для светлого режима и тёмную — для тёмного.',
    paraClaro: 'Светлый режим',
    paraOscuro: 'Тёмный режим',
    buscar: 'Найти тему',
    sinResultados: 'Ни одна тема не подходит под запрос.',
    grupos: { claro: 'Светлые', oscuro: 'Тёмные', degradado: 'С градиентом' },
    grupoDegradadoAyuda:
      'Мягкий градиент на фоне и сплошные карточки поверх, чтобы текст оставался чётким.',
    nombres: {
      claro: 'WolfCore светлая',
      oscuro: 'WolfCore тёмная',
      aurora: 'Сияние',
      atardecer: 'Закат',
      oceano: 'Океан',
      bosque: 'Лес',
      lavanda: 'Лаванда',
      medianoche: 'Полночь',
    },
    elegir: (nombre: string) => `Использовать тему ${nombre}`,
    activo: 'Используется',
    origen: (nombre: string, licencia: string) => `Палитра ${nombre} · ${licencia}`,
    propio: 'Тема WolfCore',
    acentoDelTema: 'Из темы',
    cristalSoloWolfcore: 'Доступно только в темах WolfCore светлая и тёмная.',
    masTemas: 'Другие темы…',
    personalizar: 'Настроить список',
    personalizarAyuda:
      'Отметьте темы, которые хотите видеть. Скрытые темы исчезают из галереи и меню; их можно снова показать в любое время.',
    listo: 'Готово',
    conteo: (visibles: number, total: number) => `Видно ${visibles} из ${total}`,
    mostrarTodos: 'Показать все',
    enLista: (nombre: string) => `Показывать тему ${nombre} в списке`,
    oculto: 'Скрыта',
    fijo: 'Закреплена',
    fijoBase: 'Базовые темы WolfCore показываются всегда.',
    fijoActivo: 'Эта тема используется, её нельзя скрыть.',
    fijoSistema: 'Она используется в режиме «Следовать системе», её нельзя скрыть.',
  },
  grabacionExtra: {
    resolucion: 'Разрешение записи',
    resoluciones: {
      original: 'Исходное',
      '2160': '4K (2160p)',
      '1440': '1440p',
      '1080': '1080p',
      '720': '720p',
      '480': '480p',
    },
    esquinas: {
      'inf-der': 'Внизу справа',
      'inf-izq': 'Внизу слева',
      'sup-der': 'Вверху справа',
      'sup-izq': 'Вверху слева',
    },
    tamanos: { pequena: 'Маленькая', mediana: 'Средняя', grande: 'Большая' },
    agrandar: 'Увеличивать, если источник меньше',
    agrandarAyuda:
      'Без этого источник меньше выбранного разрешения записывается в своём размере (увеличение не добавляет деталей).',
    estimacionSinOrigen: 'Выберите, что записывать, чтобы увидеть примерный размер в минуту.',
    formato: 'Формат',
    mp4NoDisponible: 'MP4 недоступен на этом компьютере: запись идёт в WebM.',
    formatoAyuda:
      'WebM (VP9 с Opus) работает всегда. MP4 (H.264 с AAC) кодирует само приложение, без внешних программ; он открывается почти в любом плеере.',
    camara: 'Веб-камера поверх записи',
    camaraAyuda:
      'Используется камера по умолчанию; система может спросить разрешение. Она включена только во время записи.',
    camaraEsquina: 'Угол камеры',
    camaraTamano: 'Размер камеры',
    soloWindows: 'Только Windows',
    windowsMac: 'Windows и macOS',
    clicsNota:
      'Подсветка щелчков и показ клавиш недоступны: вне приложения система не даёт надёжно их считывать без отдельной программы.',
    formatoNota:
      'Сохраняется в WebM или, если компьютер поддерживает, в MP4. В предпросмотре можно обрезать начало и конец и экспортировать короткий GIF. Всё происходит на этом компьютере: ничего не загружается.',
    alternativaNota: 'Если хотите, в системе есть и собственная программа записи:',
    editar: 'Обрезка и экспорт',
    inicio: 'Начало (с)',
    fin: 'Конец (с)',
    marcarInicio: 'Начало здесь',
    marcarFin: 'Конец здесь',
    rangoInvalido: 'Начало должно быть раньше конца, минимум на полсекунды.',
    recortar: 'Обрезать',
    recortarAyuda:
      'Выбранный отрезок записывается заново (столько же, сколько он длится) и заменяет несохранённую запись.',
    recortada: 'Готово: запись обрезана.',
    cancelar: 'Отмена',
    gif: 'GIF',
    gifFps: 'Кадров в секунду',
    gifAncho: 'Ширина',
    gifExportar: 'Экспорт в GIF…',
    gifGuardado: 'GIF сохранён в',
    errorEdicion: 'Не удалось завершить. Попробуйте отрезок покороче.',
    vistaFormatoNota: 'WebM открывается в браузерах и VLC, MP4 — почти в любом плеере.',
    estimacion: (ancho: number, alto: number, fps: number, tamano: string) =>
      `На выходе ${ancho}×${alto}, ${fps} кадр/с: около ${tamano} в минуту.`,
    recortando: (pct: number) => `Обрезка… ${pct} %`,
    gifAyuda: (max: number) => `Из выбранного отрезка, не больше ${max} с и без звука.`,
    gifProgreso: (n: number, total: number) => `Кадр ${n} из ${total}…`,
    gifRecortado: (max: number) =>
      `Отрезок длиннее ${max} с: в GIF попадут только первые ${max} с.`,
  },
  preferencias: {
    efectoCristal: 'Эффект стекла',
    efectoCristalAyuda:
      'Фон с мягким градиентом и слегка полупрозрачные поверхности без размытия, чтобы текст оставался чётким. Отключается сам, если компьютер просит меньше прозрачности.',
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
      externos: (n: string) =>
        `На компьютере уже есть ${n} из другой программы, но WolfCore Dev не управляет внешними движками. Установите собственный в разделе «Службы», чтобы создавать, сохранять и восстанавливать базы здесь.`,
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
      accion: 'Добавить своего провайдера',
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
    avisos: { instancia_no_incluida: p11cRu.ui.respaldo.instanciaNoIncluida },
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
  inspectorHttp: {
    intro:
      'Принимайте вебхуки и тестовые запросы на адрес этого компьютера и сразу просматривайте их. Всё хранится в памяти: на диск ничего не записывается, пока вы не выполните экспорт.',
    control: 'Управление инспектором',
    escuchando: 'Прослушивание только на этом компьютере (127.0.0.1)',
    detenido: 'Остановлен',
    puerto: 'Порт',
    puertoAuto: 'Автоматически',
    iniciar: 'Запустить',
    detener: 'Остановить',
    urlCubo: 'Отправляйте на',
    copiarUrl: 'Копировать адрес',
    tunelActivo: 'Доступен из интернета:',
    tunel: 'Открыть через туннель',
    respuestaBoton: (codigo: number) => `Ответ: ${codigo}`,
    exportar: 'Экспорт',
    exportarJson: 'JSON',
    exportarHar: 'HAR (инструменты браузера)',
    exportado: 'Файл сохранён. Конфиденциальные заголовки скрыты.',
    limpiar: 'Очистить',
    recuento: (n: number, tam: string) => `Запросов: ${n} · ${tam}`,
    tope: 'Хранится не более 200 запросов или 20 МБ (самые старые удаляются первыми) и 1 МБ тела на запрос. Останавливается при закрытии инструмента или приложения.',
    vacioTitulo: 'Пока ничего не пришло',
    vacioTextoActivo: 'Отправьте запрос на адрес выше: он сразу появится здесь.',
    vacioTextoApagado: 'Нажмите «Запустить», чтобы принимать запросы на локальном адресе.',
    ejemplo: 'Попробуйте из терминала',
    lista: 'Полученные запросы',
    detalle: 'Сведения о запросе',
    seleccione: 'Выберите запрос, чтобы посмотреть сведения.',
    desde: (ip: string, hora: string) => `с ${ip} · ${hora}`,
    copiarCurl: 'Копировать как cURL',
    curlCopiado: 'cURL скопирован; конфиденциальные значения заменены на <secreto>.',
    curlConSecretos: 'cURL скопирован с конфиденциальными значениями, которые вы показали.',
    pestanas: {
      cuerpo: 'Тело',
      cabeceras: 'Заголовки',
      consulta: 'Параметры',
      firma: 'Подпись',
      reenviar: 'Переслать',
    },
    sinCuerpo: 'У запроса нет тела.',
    sinConsulta: 'У запроса нет параметров строки запроса.',
    verComo: 'Показать как',
    vistas: { json: 'JSON', form: 'Форма', texto: 'Текст', hex: 'Hex' },
    tamanoCuerpo: (tam: string, tipo: string) => `${tam} · ${tipo}`,
    truncado: (tam: string) => `Тело обрезано: сохранён первый МБ из ${tam}.`,
    hexRecortado: (tam: string) => `Показаны первые ${tam}.`,
    oculta: 'Скрыто как конфиденциальное',
    mostrar: 'Показать',
    ocultar: 'Скрыть',
    firma: {
      esquema: 'Поставщик подписи',
      github: 'GitHub',
      stripe: 'Stripe',
      generica: 'HMAC-SHA256',
      cabecera: 'Заголовок с подписью',
      secreto: 'Секрет вебхука',
      verificar: 'Проверить',
      ayuda:
        'GitHub подписывает в X-Hub-Signature-256, а Stripe — в Stripe-Signature. Секрет используется только для этой проверки: он не сохраняется и не записывается в журнал.',
      ok: 'Подпись верна: тело не изменялось и отправлено тем, кто знает секрет.',
      noCoincide: 'Подпись не соответствует этому секрету.',
      sinCabecera: (c: string) => `В запросе нет заголовка ${c}.`,
      truncado: 'Проверка невозможна: тело обрезано.',
      formato: 'Заголовок подписи имеет неожиданный формат.',
      antigua: (s: number) =>
        `Подписанной метке времени ${s} с: Stripe отклоняет метки старше 300 с.`,
    },
    reenviarAyuda:
      'Запрос отправляется с тем же методом, заголовками и телом на указанный URL (только http и https; не более 10 с).',
    incluirSensibles: (n: number) => `Включить чувствительные заголовки (${n})`,
    incluirSensiblesAviso:
      'Authorization, Cookie и подписи будут отправлены как есть на целевой URL: делайте это, только если он ваш.',
    cabeceraNoValida: (n: string) =>
      `Недопустимый заголовок: ${n}. Значение допускает только латинские символы (без «€», «✓» и эмодзи).`,
    noReenviable: 'Этот запрос нельзя переслать: его тело обрезано или двоичное.',
    urlDestino: 'URL назначения',
    urlDestinoEj: 'Напр.: http://localhost:8000/webhook',
    reenviar: 'Переслать',
    respuestaTitulo: 'Ответ отправителю',
    respuestaAyuda: 'Что получает отправитель запроса: код состояния, заголовки и тело (до 64 КБ).',
    codigo: 'Код состояния',
    cabeceras: 'Заголовки',
    cuerpo: 'Тело',
    guardarRespuesta: 'Сохранить ответ',
    respuestaGuardada: 'Ответ сохранён.',
    tuneles: {
      titulo: 'Инспектор вебхуков',
      inactivo:
        'Инспектор не запущен. Запустите его в разделе Инструменты › HTTP-клиент › Инспектор вебхуков и снова нажмите «Открыть через туннель».',
      texto: (p: number) =>
        `Прослушивает порт ${p} этого компьютера. Туннель даёт ему публичный адрес для приёма реальных вебхуков от GitHub, Stripe и других сервисов.`,
      puerto: 'Локальный порт',
      publica: 'Публичный адрес',
      proveedor: 'Поставщик',
      abrir: 'Открыть туннель',
      abriendo: 'Открытие…',
      cerrar: 'Закрыть туннель',
      volver: 'Вернуться к инспектору',
      detener: 'Остановить инспектор',
      nota: 'Туннель закрывается при остановке инспектора или закрытии приложения.',
      confirmarTitulo: 'Открыть инспектор в интернет?',
      confirmarTexto: (p: number) =>
        `Любой, у кого есть адрес, сможет отправлять запросы на порт ${p} этого компьютера и получит настроенный ответ. Больше ничего на компьютере не открывается.`,
    },
  },
  registroSql: {
    boton: 'Журнал запросов',
    titulo: (nombre: string) => `Журнал запросов · ${nombre}`,
    descripcion:
      'Записывает все запросы, которые получает сервер, чтобы вы видели в реальном времени, что делает ваше приложение. Это изменение для всего сервера, и оно доступно только на серверах, которыми управляет WolfCore Dev.',
    cargando: 'Чтение состояния журнала…',
    estadoTitulo: 'Состояние журнала',
    estadoActivo: 'Записываются все запросы',
    estadoApagado: 'Журнал выключен',
    apagaEn: (min: number) => `Выключится автоматически через ${min} min.`,
    fines: {
      usuario: 'Вы выключили его.',
      plazo: 'Выключился автоматически по истечении времени.',
      tope: 'Выключился автоматически при достижении предельного размера.',
      arranque: 'Отключён автоматически: он остался включённым после прошлого сеанса.',
      cierre: 'Выключен при закрытии приложения.',
    },
    noGestionada:
      'Этим сервером управляет не WolfCore Dev: включение его журнала изменило бы настройки другой программы, поэтому здесь эта функция недоступна.',
    avisoSensible:
      'Журнал сохраняет каждый запрос с его значениями (адреса эл. почты, хеши паролей, персональные данные) и быстро растёт: используйте его, только пока он нужен. Он выключается автоматически, имеет предельный размер и хранится в папке журналов WolfCore Dev.',
    avisoSinValores:
      'На этом сервере есть базы с реальными данными: запросы показываются без значений. Журнал выключается автоматически и имеет предельный размер.',
    minutos: 'Выключить через (min)',
    activar: 'Включить журнал',
    desactivar: 'Выключить журнал',
    borrar: 'Удалить журнал',
    tamano: (actual: string, tope: string) => `Файл: ${actual} (не более ${tope})`,
    confirmarTitulo: 'Изменить журнал для всего сервера?',
    confirmarBorrarTitulo: 'Удалить файл журнала?',
    confirmarActivar: (nombre: string, min: number) =>
      `${nombre} будет записывать все запросы ко всем своим базам в течение ${min} min, затем выключится автоматически.`,
    confirmarDesactivar: (nombre: string) => `${nombre} перестанет записывать запросы.`,
    confirmarBorrar: 'Файл с записанными запросами будет удалён. Это действие нельзя отменить.',
    confirmarBorrarPg:
      'В PostgreSQL запросы пишутся в собственный журнал службы: он будет полностью очищен, включая сообщения о запуске. Это действие нельзя отменить.',
    confirmarBoton: 'Да, изменить',
    activado: 'Журнал включён.',
    desactivado: 'Журнал выключен.',
    borrado: 'Файл журнала удалён.',
    filtroTexto: 'Фильтр по тексту',
    filtroBase: 'База',
    filtroTipo: 'Тип оператора',
    umbral: 'Медленные от (ms)',
    pausar: 'Пауза',
    seguir: 'Продолжить',
    limpiarVista: 'Очистить вид',
    sinDuracion:
      'MySQL и MariaDB не записывают длительность в этот журнал: для медленных запросов используйте «Медленные запросы».',
    sinCoincidencias: 'Нет запросов, подходящих под фильтр',
    vacioTitulo: 'Запросов пока нет',
    vacioActivo: 'Пользуйтесь приложением: запросы появятся здесь через несколько секунд.',
    vacioApagado: 'Включите журнал, чтобы видеть запросы в реальном времени.',
    columnas: { hora: 'Время', base: 'База', tipo: 'Тип', duracion: 'Длительность', sql: 'SQL' },
    tipos: {
      select: 'Чтение',
      insert: 'Вставка',
      update: 'Обновление',
      delete: 'Удаление',
      ddl: 'Структура',
      transaccion: 'Транзакция',
      otra: 'Другое',
    },
    lenta: 'Медленный',
    sqlOculto: 'SQL скрыт (нельзя показать без значений)',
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
    volverAlDiagrama: 'Вернуться к диаграмме',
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
    quitar: 'Отключить',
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
    conectado: 'Подключено',
    desconectar: 'Отключить',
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
      'Обновление загружено и проверено. При установке WolfCore Dev закроется, установится без мастера установки (Windows может запросить права администратора) и снова откроется сам.',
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
    abrirEnChat: 'Открыть в чате',
    abrirEnChatAyuda:
      'Zen-Pas отвечает только о WolfCore Dev. Этот вопрос можно задать в чате, который не видит ни программу, ни ваши проекты.',
    fijas: {
      saludo:
        'Здравствуйте! Я Лобо, помощник WolfCore Dev. Могу объяснить, как пользоваться приложением, что означает ошибка или предупреждение, и предложить улучшения. Чем могу помочь?',
      gracias: 'Пожалуйста! Если понадобится что-то ещё по WolfCore Dev, я рядом.',
      despedida: 'До скорой встречи! Когда понадоблюсь, откройте меня по значку волка.',
      ayuda:
        'Я Zen-Pas, ассистент WolfCore Dev. Со мной можно говорить о чём угодно: о приложении, программировании или любом вопросе. У меня нет инструментов: я ничего не меняю и не запускаю сам, а только объясняю, как это сделать.',
      sinModelo:
        'Чтобы ответить, мне нужна модель ИИ, а сейчас ни одной нет. Вариант 1 (локально и приватно): включите Ollama в разделе «Службы» и установите модель в ИИ › Локальные модели (например, llama3.2). Вариант 2: выберите облачного провайдера в списке ниже.',
    },
    titulo: 'Ассистент Zen-Pas',
    abrir: 'Открыть Zen-Pas, ассистента',
    cerrar: 'Закрыть Zen-Pas',
    ayudaMover: 'Перетащите его или используйте стрелки; Esc закрывает панель',
    soloLectura:
      'Только чтение: Zen-Pas смотрит руководство и состояние приложения, но ничего не меняет и не запускает.',
    conversacion: 'Беседа с Zen-Pas',
    vacio:
      'Спрашивайте что угодно: как пользоваться WolfCore Dev, что означает ошибка, вопрос по программированию или что-то ещё.',
    rechazo: 'Я могу помочь только с WolfCore Dev. Задайте вопрос о приложении.',
    irA: (pantalla: string) => `Перейти: ${pantalla}`,
    fuentes: 'Источники из руководства',
    viaLocal: (modelo: string) => `${modelo} ответил на этом компьютере`,
    viaNube: (nombre: string) => `${nombre} ответил (вопрос покинул компьютер)`,
    nuevaConversacion: 'Новый разговор',
    ocultar: {
      boton: 'Скрыть помощника',
      ayuda:
        'Скрыть Zen-Pas. Он вернётся, когда вы нажмёте «Попросить помощи у Zen-Pas» или из Настроек.',
      mostrar: 'Показывать помощника Zen-Pas',
      descripcion:
        'Плавающий волк, который объясняет приложение и его ошибки. Если не хотите его видеть, можете скрыть; он вернётся, когда вы попросите помощи у Zen-Pas или включите его здесь.',
    },
    pensando: 'Думаю…',
    dondeSeProcesa: 'Где выполняется обработка',
    local: 'На этом компьютере (Ollama)',
    saleDelEquipo: 'покидает компьютер',
    sinModeloLocal:
      'В Ollama не установлено ни одной модели: установите её в разделе ИИ › Локальные модели или выберите облачного провайдера.',
    avisoNube: (nombre: string) =>
      `Ваш вопрос, несколько фрагментов руководства и сводка состояния без названий покинут этот компьютер и уйдут к: ${nombre}. Zen-Pas никогда не отправляет ключи и файлы .env.`,
    aceptoNube: 'Я понимаю, что мой вопрос покидает этот компьютер',
    pregunta: 'Ваш вопрос',
    ejemplo: 'Например: как создать базу данных?',
    cancelar: 'Отмена',
    preguntar: 'Спросить',
    enmascarado: 'Часть ответа скрыта, так как она выглядела как секрет.',
  },
  copias: {
    titulo: 'Резервные копии',
    integra:
      'Копия цела: каждый файл совпадает со своим отпечатком SHA-256. Она не зашифрована, поэтому её происхождение проверить нельзя.',
    sinCifrarTitulo: 'Незашифрованная копия',
    sinCifrarTexto:
      'Без шифрования: происхождение проверить нельзя. Её мог оставить любой, кто может писать в место хранения. Открывайте, только если уверены, что она ваша.',
    sinCifrarAbrir: 'Всё равно открыть',
    soloNube: (n: number) =>
      n === 1
        ? '1 файл только в облаке не скопирован (он в OneDrive, но не скачан).'
        : `Файлов только в облаке не скопировано: ${n} (они в OneDrive, но не скачаны).`,
    configuracion: 'Настройка',
    descripcion:
      'Копии ваших проектов, баз WolfCore Dev и настроек в синхронизируемой папке (OneDrive, Google Drive, Dropbox) или в S3-совместимом хранилище. В них никогда нет .env, ключей и node_modules.',
    sinConfigurar:
      'Резервные копии ещё не настроены. Выберите, где их хранить, что включать и когда делать.',
    configurar: 'Настроить копии',
    estados: {
      ok: 'Актуально',
      error: 'Последняя не удалась',
      sin: 'Не настроено',
      curso: 'Копирование…',
      nunca: 'Копий пока нет',
    },
    estado: 'Состояние',
    ultima: 'Последняя копия',
    proxima: 'Следующая копия',
    nunca: 'Пока нет',
    soloManual: 'Только по вашему запросу',
    correcta: 'Успешно',
    fallida: (motivo: string) => `Ошибка: ${motivo}`,
    hacerAhora: 'Сделать копию сейчас',
    copiando: 'Создаётся копия…',
    hecha: (n: number) => `Копия сохранена. Хранится копий: ${n}.`,
    omitidos: (n: number) =>
      `Не вошло элементов: ${n} (например, база, служба которой остановлена).`,
    destino: 'Место хранения',
    incluir: 'Что включать',
    cuando: 'Когда',
    cifrado: 'Шифрование',
    cambiar: 'Изменить',
    probar: 'Проверить подключение',
    probarOk: 'Подключение в порядке: запись в место хранения возможна.',
    servicios: {
      onedrive: 'OneDrive',
      'google-drive': 'Google Drive',
      mega: 'MEGA',
      pcloud: 'pCloud',
      box: 'Box',
      dropbox: 'Dropbox',
      otra: 'Другая папка',
      s3: 'Совместимо с S3',
    },
    opciones: {
      proyectos: 'Проекты',
      git: 'Папка .git каждого проекта',
      bases: 'Базы данных WolfCore Dev',
      config: 'Настройки WolfCore Dev',
    },
    ayudas: {
      proyectos: 'Без node_modules и vendor. Никогда .env и файлы ключей.',
      git: 'История Git каждого проекта (занимает больше места).',
      bases:
        'Дампы запущенных экземпляров WolfCore Dev. MySQL или PostgreSQL другой программы никогда не затрагиваются.',
      config: 'Сайты, версии и настройки без ключей и секретов.',
    },
    nadaIncluido: 'Ничего не выбрано',
    frecuencias: { manual: 'Вручную', diaria: 'Каждый день', semanal: 'Каждую неделю' },
    frecuencia: 'Частота',
    hora: 'Время',
    dia: 'День',
    dias: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'],
    conservar: 'Сколько копий хранить',
    conservarAyuda: 'Самые старые копии этого компьютера удаляются автоматически (от 1 до 100).',
    resumenCuando: (frecuencia: string, hora: string, conservar: number) =>
      `${frecuencia} в ${hora} · хранится ${conservar}`,
    resumenManual: (conservar: number) => `Вручную · хранится ${conservar}`,
    programaAyuda:
      'Копия делается, пока WolfCore Dev открыт; если в это время он был закрыт, копия делается при запуске.',
    cifrar: 'Шифровать паролем',
    cifrarAyuda:
      'AES-256-GCM с ключом, полученным из вашего пароля. Без пароля восстановить ничего нельзя: храните его в надёжном месте.',
    sinCifrar: 'Без шифрования',
    cifradaRecordada: 'Зашифрованы · пароль запомнен на этом компьютере',
    cifradaSinRecordar: 'Зашифрованы · пароль запрашивается для каждой копии',
    contrasena: 'Пароль',
    contrasenaRepetir: 'Повторите пароль',
    recordar: 'Запомнить на этом компьютере (зашифрован системой)',
    recordarAyuda: 'Копии по расписанию возможны только с запомненным паролем.',
    contrasenaGuardada: 'Пароль запомнен ✓',
    olvidar: 'Забыть',
    problemaCorta: (n: number) => `Пароль должен содержать не менее ${n} символов.`,
    problemaDistinta: 'Пароли не совпадают.',
    pedirTitulo: 'Пароль копий',
    pedirTexto: 'Введите пароль, которым шифруются копии. Он используется только в этот раз.',
    continuar: 'Продолжить',
    lista: 'Сохранённые копии',
    listaVacia: 'В этом месте хранения копий пока нет.',
    actualizar: 'Обновить',
    alcances: { completa: 'Полная', proyecto: 'Проект', base: 'База данных' },
    cifradaEtiqueta: 'Зашифрована',
    deOtroEquipo: 'С другого компьютера',
    restaurar: 'Восстановить…',
    asistente: {
      titulo: 'Настройка резервных копий',
      pasos: ['Место хранения', 'Что включать', 'Когда и шифрование'],
      atras: 'Назад',
      siguiente: 'Далее',
      guardar: 'Сохранить',
      destinoAyuda:
        'WolfCore Dev записывает по одному файлу на копию; в синхронизируемой папке облачная программа загружает его.',
      detectadas: 'Синхронизируемые папки этого компьютера',
      otraCarpeta: 'Другая папка…',
      carpetaElegida: 'Выбранная папка',
      s3: 'S3-совместимое хранилище',
      s3Ayuda: 'AWS S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO… Только HTTPS.',
      endpoint: 'Endpoint',
      region: 'Регион',
      bucket: 'Бакет',
      prefijo: 'Префикс (необязательно)',
      estiloRuta: 'Адреса в стиле пути',
      estiloRutaAyuda:
        'Оставьте включённым для MinIO и большинства совместимых сервисов; отключите, если провайдер требует bucket.домен.',
      clave: 'Ключ доступа',
      secreta: 'Секретный ключ',
      guardada: 'Сохранён ✓',
      clavesAyuda: 'Ключи хранятся зашифрованными системой и больше не показываются.',
      ...r21Ru.nube.asistente,
      elegirDestino: 'Выберите место хранения, чтобы продолжить.',
      faltanClaves: 'Введите ключ доступа и секретный ключ.',
      incluirAyuda:
        'Никогда не включается: .env, закрытые ключи, учётные данные инструментов, node_modules и vendor.',
      guardado: 'Резервные копии настроены.',
    },
    restaurarTitulo: (fecha: string) => `Восстановить копию от ${fecha}`,
    abrir: 'Открыть копию',
    abriendo: 'Загрузка и проверка копии…',
    contrasenaCopia: 'Эта копия зашифрована: введите её пароль.',
    verificada: 'Копия проверена: каждый файл совпадает со своим отпечатком SHA-256.',
    proyectos: 'Проекты',
    archivos: (n: number, tamano: string) => `Файлов: ${n} · ${tamano}`,
    bases: 'Базы данных',
    baseReemplaza: 'Уже существует: будет заменена (сначала сохраняется снимок).',
    baseNueva: 'Будет создана в своём экземпляре WolfCore Dev.',
    baseApagada: 'Запустите её экземпляр WolfCore Dev, чтобы восстановить.',
    config: 'Настройки WolfCore Dev',
    configAyuda:
      'Сохраняется как профиль .wolfperfil: импортируйте его в разделе «Профили», чтобы увидеть изменения до применения.',
    carpeta: 'Папка для восстановления',
    elegirCarpeta: 'Выбрать папку…',
    sinCarpeta: 'Папка не выбрана',
    carpetaAyuda: 'Каждый проект попадает в новую подпапку: ничего не перезаписывается.',
    nadaElegido: 'Выберите, что восстановить.',
    confirmarTitulo: 'Восстановить сейчас?',
    confirmarProyectos: (n: number) => `Проектов в новые папки: ${n}.`,
    confirmarBases: (n: number) =>
      `Баз в экземпляры WolfCore Dev: ${n}; для уже существующих сначала сохраняется снимок.`,
    confirmarConfig: 'Настройки сохраняются как профиль для последующего импорта.',
    confirmar: 'Восстановить',
    restaurado: 'Восстановление завершено.',
    restauradoProyecto: (nombre: string, carpeta: string) => `${nombre} → ${carpeta}`,
    restauradoBase: (base: string) => `База ${base} восстановлена.`,
    restauradoConfig: (archivo: string) => `Профиль настроек: ${archivo}`,
    inicio: {
      ok: (hace: string) => `Копии: последняя ${hace}`,
      error: (hace: string) => `Копии: последняя не удалась (${hace})`,
      nunca: 'Копии: пока нет',
      curso: 'Копии: создаётся копия…',
      sin: 'Резервные копии не настроены',
    },
    menuProyecto: 'Копия в облако сейчас',
    menuSinConfigurar: 'Сначала настройте резервные копии в настройках.',
    menuHecha: (nombre: string) => `Копия ${nombre} сохранена в облаке.`,
    respaldarNube: 'Также сохранить в облаке',
    respaldarNubeAyuda: (destino: string) => `Дополнительно копия этой базы в: ${destino}`,
    respaldarNubeHecha: 'Копия в облаке сохранена.',
    respaldarNubeFallo: 'Локальная копия сделана, но копия в облако не удалась.',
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
    confianza: 'Сертификаты',
  },
  barra: {
    contraerBuscador: 'Свернуть поиск до лупы',
    expandirBuscador: 'Показать поиск целиком',
    plegarMenu: 'Свернуть меню',
    desplegarMenu: 'Развернуть меню',
    memoriaAyuda: 'Выберите глубину: лёгкий, умеренный или глубокий',
    discoEtiqueta: 'Освободить место на диске',
    discoAyuda:
      'Находит временные файлы и кэши, которые можно удалить, и показывает список до удаления',
    atras: 'Назад (Alt+←)',
    adelante: 'Вперёд (Alt+→)',
    volverA: (pantalla: string) => `Вернуться: ${pantalla}`,
  },
  ayuda: {
    descripcion:
      'Руководство WolfCore Dev с поиском. Нажмите F1 на любом экране, чтобы открыть его раздел.',
    buscar: 'Поиск по руководству… (например, «сменить порт», «создать базу»)',
    capitulos: 'Разделы',
    resultados: (n: number) => `Найдено: ${n}`,
    sinResultados: (q: string) =>
      `В руководстве нет результатов по запросу «${q}». Попробуйте другие слова или спросите Zen-Pas.`,
    preguntarLobo: 'Спросить Zen-Pas',
    soloEspanol: 'Пока руководство доступно только на испанском языке.',
    exportar: {
      boton: 'Экспорт',
      capituloPdf: 'Эта глава в PDF',
      capituloWord: 'Эта глава в Word (.docx)',
      completoPdf: 'Всё руководство в PDF',
      completoWord: 'Всё руководство в Word (.docx)',
      preparando: 'Подготовка документа…',
      hecho: 'Документ сохранён',
    },
    masEnManual: 'Подробнее в руководстве →',
    capituloNoExiste: 'Такого раздела нет. Выберите один из списка.',
    grupoManual: 'Руководство',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `Выбрать PHP для ${dominio} →`,
  },
  selectorModelo: {
    vision: 'зрение',
    grupoCombos: 'Комбо (несколько провайдеров с резервом)',
    comboEtiqueta: 'Комбо',
    etiqueta: 'Модель',
    automatico: 'Автоматически (первая доступная локальная модель)',
    grupoLocal: 'На этом компьютере',
    grupoNube: 'Облако (вопрос покидает компьютер)',
    nubeEtiqueta: 'Облако',
    local: 'локально',
    nube: 'облако',
    usando: 'Используется: {modelo} ({donde})',
    ollamaApagado: 'Ollama не запущен.',
    encender: 'Включить? (ИИ › Локально)',
    sinModelos: 'Локальные модели не установлены.',
    instalar: 'Установить? (ИИ › Локально)',
    buscar: 'Искать снова',
  },
  acercaDe: {
    queEs:
      'WolfCore Dev управляет вашей локальной средой разработки в Windows: службы, сайты .test с HTTPS, базы данных, туннели, инструменты и ИИ — всё в одном приложении.',
    licenciaPrograma: 'WolfCore Dev распространяется по лицензии MIT.',
    notasTitulo: (v: string) => `Что нового в версии ${v}`,
    sinNotas: 'У этой версии нет заметок.',
    anteriores: 'Предыдущие версии',
    creditosTitulo: 'Благодарности и лицензии сторонних компонентов',
    creditosTexto:
      'WolfCore Dev опирается на свободное ПО. Список создан из зависимостей, входящих в приложение, с лицензией каждой.',
    verLicencias: (n: number) => `Показать все зависимости (${n})`,
    ocultarLicencias: 'Скрыть список',
    buscarLicencia: 'Найти зависимость…',
    sinCoincidencias: 'Совпадений нет.',
    abrirManual: 'Открыть руководство',
    abrirRepositorio: 'Репозиторий и версии',
  },
  plantillas: {
    renombrar: {
      titulo: 'Переименовать шаблон',
      hecha: (nombre: string) => `Шаблон переименован в «${nombre}».`,
      error: 'Не удалось переименовать шаблон',
    },
    carpeta: {
      titulo: 'Шаблон из папки',
      intro:
        'Выберите папку проекта: копия его файлов сохранится как шаблон для новых проектов. Никогда не включаются .env, vendor, node_modules, .git, ключи и файлы, похожие на содержащие секрет.',
      elegir: 'Выбрать папку',
      cambiar: 'Сменить папку',
      sinElegir: 'Папка ещё не выбрана.',
    },
    lista: {
      desdeCarpeta: 'Создать из папки',
      editarEtiqueta: (nombre: string) => `Переименовать шаблон ${nombre}`,
    },
  },
  capacidadesModelo: {
    aria: 'Возможности модели',
    detalle: 'Семейство, размер, квантование и контекст по данным Ollama',
    segunOllama: 'По данным Ollama.',
    estimada: 'Оценка по названию модели: Ollama этого не подтверждает.',
    contexto: (n: string) => `контекст ${n}`,
    ayuda: (nombre: string, descripcion: string, origen: string) =>
      `${nombre}: ${descripcion}. ${origen}`,
    nombres: {
      vision: 'Зрение',
      audio: 'Аудио',
      herramientas: 'Инструменты',
      codigo: 'Код',
      razonamiento: 'Рассуждение',
      embeddings: 'Эмбеддинги',
      contextoLargo: 'Длинный контекст',
    },
    descripciones: {
      vision: 'понимает изображения',
      audio: 'понимает аудио',
      herramientas: 'может вызывать инструменты (функции) вашего приложения',
      codigo: 'создана для программирования и дополнения кода',
      razonamiento: 'рассуждает шаг за шагом перед ответом',
      embeddings: 'превращает текст в векторы для поиска; не для общения',
      contextoLargo: 'принимает длинные тексты целиком',
    },
  },
  graficoUso: {
    titulo: (tokens: boolean) =>
      tokens ? 'Токены по дням и провайдерам' : 'Оценка стоимости по дням и провайдерам',
    metrica: 'Показать',
    tokens: 'Токены',
    coste: 'Стоимость',
    unidadTokens: 'токенов',
    dias90: '90 дней',
    totalPeriodo: (tokens: string, coste: string) => `За период: ${tokens} · примерно ${coste}`,
    otros: 'Другие',
    sinUso: 'В этот день запросов не было',
    solicitudes: (n: number) => `Запросов: ${n}`,
    vacioTitulo: 'За этот период использования нет',
    cargando: 'Загрузка истории использования…',
  },
  panelDisco: {
    limpiezaCompleta: 'Другие параметры очистки',
    buscando: 'Ищем, что можно очистить…',
    nada: 'Сейчас нет ничего, что безопасно очистить.',
    recientes: 'Временные файлы младше 24 часов и всё, что используется, не затрагиваются.',
    limpiarX: (x: string) => `Очистить ${x}`,
    todoEnUso: 'Ничего не освобождено: файлы используются. Закройте эти программы и повторите.',
    soloPapelera: 'Всё перемещено в корзину: место освободится после её очистки.',
    ahoraLibres: (x: string) => `Теперь свободно ${x}.`,
    usados: (u: string, t: string) => `Занято ${u} из ${t}`,
  },
  nuevoProyecto: {
    campos: {
      nombreNormalizado: (nombre: string): string =>
        `Будет создан как «${nombre}» (без диакритики, строчными буквами и с дефисами).`,
      irAVersiones: 'Перейти к версиям',
    },
    terminal: {
      abrir: 'Открыть терминал в папке по завершении',
      cual: 'Терминал',
    },
    faltaRuntime: (n: string) =>
      `Не установлен ${n}: установите его в разделе «Службы» перед созданием проекта.`,
    categorias: {
      frontend: 'Фронтенд',
      backend: 'Бэкенд',
      estatico: 'Статический',
    },
    tipos: {
      php: { nombre: 'Страница PHP', descripcion: 'Готовый index.php, без загрузок.' },
      node: { nombre: 'Минимальный Node.js', descripcion: 'server.js без пакетов для загрузки.' },
      rails: {
        nombre: 'Ruby on Rails',
        descripcion: 'Ruby · rails new',
      },
      dotnet: {
        nombre: '.NET',
        descripcion: '.NET · dotnet new web',
      },
      go: {
        nombre: 'Go',
        descripcion: 'Go · net/http',
      },
      rust: {
        nombre: 'Rust',
        descripcion: 'Rust · Axum 0.8',
      },
      flask: {
        nombre: 'Flask',
        descripcion: 'Python · pip install flask',
      },
      django: {
        nombre: 'Django',
        descripcion: 'Python · django-admin startproject',
      },
      nest: {
        nombre: 'NestJS',
        descripcion: 'Node · nest new',
      },
      express: {
        nombre: 'Express',
        descripcion: 'Node · Express 5',
      },
      nuxt: {
        nombre: 'Nuxt',
        descripcion: 'Node · nuxi init',
      },
      next: {
        nombre: 'Next.js',
        descripcion: 'Node · Next.js 16',
      },
      astro: {
        nombre: 'Astro',
        descripcion: 'Node · create-astro',
      },
      angular: {
        nombre: 'Angular',
        descripcion: 'Node · ng new',
      },
      svelte: {
        nombre: 'Svelte',
        descripcion: 'Node · sv create',
      },
      vue: {
        nombre: 'Vue',
        descripcion: 'Node · create-vue',
      },
      react: {
        nombre: 'React',
        descripcion: 'Node · create-vite',
      },
    },
  },
  chat: {
    pestana: 'Чат',
    lista: 'Разговоры',
    nueva: 'Новый разговор',
    listaVacia: 'Разговоров пока нет. Напишите первое сообщение.',
    sinTitulo: 'Разговор без названия',
    renombrar: 'Переименовать',
    renombrarTitulo: 'Название разговора',
    borrar: 'Удалить',
    borrarTitulo: 'Удалить этот разговор?',
    borrarTexto: '«{titulo}» будет удалён с этого компьютера. Это действие нельзя отменить.',
    borrarTodo: 'Удалить всё',
    borrarTodoTitulo: 'Удалить всю историю чата?',
    borrarTodoTexto:
      'Все разговоры будут удалены с этого компьютера. Это действие нельзя отменить.',
    cancelar: 'Отмена',
    cerrar: 'Закрыть',
    exportar: 'Экспорт в .md',
    exportado: 'Разговор экспортирован.',
    exportadoEl: 'Экспортировано из WolfCore Dev:',
    con: 'через',
    usted: 'Вы',
    modelo: 'Модель',
    sinAcceso:
      'Этот чат не видит ни программу, ни проекты, ни файлы: только то, что вы вводите, вставляете или прикрепляете здесь. Он может создавать файлы и документы и готовить напоминания или заметки, которые вы подтверждаете.',
    vacioTitulo: 'Говорите о чём угодно',
    vacioTexto:
      'Выберите модель выше и напишите сообщение. Можно вставить текст или прикрепить документ (PDF, Word, Excel, текст или код) и, с моделью со зрением, изображение.',
    sug1: 'Объясни понятие на простом примере',
    sug2: 'Помоги составить официальное письмо',
    sug3: 'Проверь и улучши этот текст:',
    sug4: 'Дай идеи для небольшого проекта',
    escribir: 'Напишите сообщение…',
    enviar: 'Отправить',
    detener: 'Остановить',
    reintentar: 'Повторить',
    copiar: 'Копировать',
    copiado: 'Скопировано',
    copiarCodigo: 'Копировать код',
    codigo: 'код',
    atajo: 'Enter отправляет · Shift+Enter — перенос строки',
    pensando: 'Думаю…',
    razonamiento: 'Рассуждения модели',
    incompleta: 'Ответ был остановлен до завершения.',
    cortada: 'Ответ обрезан из-за ограничения длины у провайдера.',
    respondioRespaldo: 'Ответил резервный провайдер комбо.',
    enEsteEquipo: 'На этом компьютере',
    saleDelEquipo: 'Облако: текст покидает компьютер',
    adjuntar: 'Прикрепить изображение',
    sinVision:
      'Эта модель не поддерживает изображения. Выберите модель со зрением (метка «зрение»), чтобы прикреплять их.',
    imagenTipo: 'Принимаются только изображения PNG, JPEG, WebP или GIF.',
    imagenTamano: 'Изображение больше {mb} МБ.',
    imagenMaximo: 'В одном сообщении допускается не более {n} изображений.',
    imagenesMax: 'До {n} изображений по {mb} (PNG, JPEG, WebP или GIF).',
    imagenesEnviadas: 'Отправлено изображений: {n} (в истории не сохраняются).',
    quitarImagen: 'Убрать изображение',
    secretosTitulo: 'В вашем сообщении, похоже, есть ключи или секреты',
    secretosTexto:
      'Отправленное с компьютера вернуть нельзя. Вы можете убрать это из сообщения перед отправкой или отправить как есть осознанно.',
    secretosNota:
      'Это может быть ложное срабатывание (например, длинный идентификатор). История никогда не хранит ключи: при сохранении они скрываются.',
    secretoClave: 'Ключ или токен',
    secretoRotulado: 'Пароль или секретное значение',
    secretoPrivada: 'Закрытый ключ',
    secretoOpaca: 'Подозрительно длинная строка',
    secretoLargo: '{n} симв.',
    quitarYEnviar: 'Убрать и отправить',
    enviarAsi: 'Отправить как есть',
    nubeTitulo: 'Это сообщение покинет ваш компьютер',
    nubeTexto:
      'Всё, что вы напишете в этом чате (и изображения), будет отправлено через интернет в {proveedores}. Провайдер может сохранить это, а использование может быть платным по вашему тарифу. Если вы этого не хотите, выберите локальную модель.',
    nubeNota:
      'Вопрос задаётся один раз для каждого провайдера. Согласие можно отозвать в любой момент.',
    nubeAceptar: 'Понятно, продолжить',
    nubeRevocar: 'Отозвать согласие на облако',
  },
  grabadora: {
    vista: {
      titulo: 'Запись завершена',
      recuperada: 'Эта запись осталась от прошлого сеанса, закрытого до завершения.',
      topeDuracion: 'Остановлена при достижении предела длительности.',
      topeTamano: 'Остановлена при достижении предела размера.',
      cortadaPorError: 'Прервана из-за ошибки; записанное до этого момента сохранено.',
      reproductor: 'Проигрыватель записи',
      sinVideo: 'Не удалось загрузить видео.',
      duracion: 'Длительность',
      tamano: 'Размер',
      formato: 'Формат',
      guardadaEn: 'Сохранено в',
      rutaCopiada: 'Путь скопирован.',
      errorAccion:
        'Не удалось выполнить. Если это было сохранение, выберите другое имя или папку и проверьте свободное место.',
      confirmarDescartar: 'Удалить запись? Она будет стёрта без возможности восстановления.',
      descartarSi: 'Да, удалить',
      no: 'Нет',
      guardar: 'Сохранить как…',
      copiarRuta: 'Копировать путь',
      abrirCarpeta: 'Открыть папку',
      descartar: 'Удалить',
      cerrar: 'Закрыть',
      formatoNota:
        'WebM открывается в браузерах и в VLC. Для преобразования в MP4 нужен ffmpeg, которого пока нет в каталоге WolfCore Dev.',
    },
    titulo: 'Запись экрана',
    empiezaEn: 'Старт через',
    enPausa: 'Пауза',
    grabando: 'Запись',
    guardando: 'Сохранение…',
    preparando: 'Подготовка…',
    pausar: 'Пауза',
    reanudar: 'Продолжить',
    detener: 'Остановить',
    cancelar: 'Отмена',
    atajo: 'Сочетание для остановки',
    atajoOcupado: 'Сочетание занято: используйте «Остановить»',
    cercaDuracion: 'Близко к пределу длительности',
    cercaTamano: 'Близко к пределу размера',
    audioSistema: 'Звук системы',
    microfono: 'Микрофон',
    pantalla: 'Экран',
    ventana: 'Окно',
    area: 'Область',
  },
  iaUso: {
    titulo: 'История использования ИИ',
    descripcion:
      'Каждый запрос WolfCore Dev к модели: Zen-Pas, чат, Telegram, проверки и сообщения коммитов.',
    privacidad:
      'Хранится только на этом компьютере и никогда не содержит текст ваших вопросов и ответов, а также ключи. Ничего не уходит наружу.',
    periodo: 'Период',
    dias7: '7 дней',
    dias30: '30 дней',
    origen: 'Источник',
    origenTodos: 'Все источники',
    origenZenpas: 'Zen-Pas',
    origenChat: 'Чат',
    origenTelegram: 'Telegram',
    origenCombo: 'Проверка комбо',
    origenPrueba: 'Проверка провайдера',
    origenCommit: 'Сообщение коммита',
    actualizar: 'Обновить',
    exportar: 'Экспорт в CSV',
    borrar: 'Удалить историю',
    solicitudes: 'Запросы',
    conError: 'С ошибкой: {n}',
    tokens: 'Токены',
    tokensEntrada: 'Входные',
    tokensSalida: 'Выходные',
    tokensEstimados: 'Оценка (≈ 4 символа на токен) для запросов: {n}',
    coste: 'Стоимость',
    costeEstimado: 'оценка',
    sinPrecioN: 'Нет цены в таблице: {n} (не учтены)',
    duracion: 'Средняя длительность',
    vacio: 'За этот период запросов пока нет.',
    graficaTitulo: 'Токены по дням',
    graficaAria: 'График входных и выходных токенов по дням',
    graficaDia: '{dia}: запросов {solicitudes}, входных {entrada}, выходных {salida}',
    tablaTitulo: 'По провайдерам и моделям',
    colProveedor: 'Провайдер',
    colModelo: 'Модель',
    colSolicitudes: 'Запросы',
    colErrores: 'Ошибки',
    colEntrada: 'Входные',
    colSalida: 'Выходные',
    colCoste: 'Оценка стоимости',
    local: 'локально',
    sinPrecio: 'нет цены',
    notaPrecios:
      'Стоимость — оценка по таблице цен, встроенной в приложение (дата: {fecha}), в долларах за миллион токенов. Цены могут меняться, а у вашего аккаунта могут быть другие тарифы: это не счёт. Локальные модели стоят 0.',
    retencion: 'Хранится {dias} дн.; более старое удаляется автоматически.',
    borrarTitulo: 'Удалить историю использования ИИ?',
    borrarTexto: 'Все сохранённые запросы будут удалены. Это нельзя отменить.',
    borrarConfirmar: 'Удалить историю',
    borrado: 'История удалена',
    exportado: 'Файл CSV сохранён',
    errorLeer: 'Не удалось прочитать историю использования ИИ',
  },
  contenedores: {
    errorDetectar: 'Не удалось проверить наличие Docker или Podman',
    compose: {
      avisoMontajeFuera:
        'Файл подключает папку вашего компьютера за пределами папки проекта: контейнер сможет читать и изменять эти файлы.',
      avisoCapAdd:
        'Файл добавляет системные привилегии (cap_add): у контейнера будут дополнительные права на вашем компьютере.',
      avisoDispositivos: 'Файл даёт доступ к устройствам вашего компьютера (devices).',
      avisoSecurityOpt:
        'Файл отключает защиту контейнера (security_opt: unconfined, AppArmor или seccomp).',
      avisoIpcHost: 'Файл делит с контейнером межпроцессную память вашего компьютера (ipc: host).',
      avisoUsernsHost:
        'Файл использует пользователей вашего компьютера (userns_mode: host): контейнер не изолирован от них.',
      avisoBuildSsh:
        'Сборка использует ваш SSH-агент (build.ssh): она может воспользоваться вашими ключами.',
      avisoBuildFuera:
        'Сборка использует файлы за пределами папки проекта (build.context или дополнительные контексты).',
      avisoArchivoFuera:
        'Файл читает env_file, секреты или конфигурации за пределами папки проекта.',
      bloqueadoProveedor:
        'В этом файле объявлен провайдер (provider): Compose запустил бы на вашем компьютере программу из папки проекта. В целях безопасности отсюда проект нельзя ни запустить, ни остановить.',
      explicacion:
        'Docker Compose запускает сразу несколько контейнеров по файлу compose.yaml или docker-compose.yml в папке проекта. «Остановить» останавливает и удаляет эти контейнеры, но никогда не удаляет тома (их данные).',
      vacioTitulo: 'Ни один проект не использует Compose',
      vacioTexto:
        'Здесь появятся проекты WolfCore Dev, в папке которых есть файл compose.yaml или docker-compose.yml.',
      servicios: 'Сервисы',
      estadoCorriendo: 'Работает',
      estadoDetenido: 'Остановлен',
      estadoSinCrear: 'Не создан',
      resumen: (en: number, total: number) => `Работает ${en} из ${total}`,
      levantar: 'Запустить',
      bajar: 'Остановить',
      registros: 'Журналы',
      archivo: (a: string) => `Файл: ${a}`,
      sinCompose: (m: string) =>
        `Для ${m} недоступен Compose. Установите плагин Compose для движка (в Docker Desktop он уже есть).`,
      errorArchivo: 'Compose не смог прочитать файл:',
      confirmarLevantarTitulo: 'Запустить проект?',
      confirmarLevantar: (n: string, a: string) =>
        `Будет выполнено «docker compose up -d» с файлом ${a} проекта «${n}». Будет сделано всё, что указано в этом файле: возможна загрузка образов из Интернета и создание контейнеров. Проверьте файл, если писали его не вы.`,
      confirmarBajarTitulo: 'Остановить проект?',
      confirmarBajar: (n: string) =>
        `Контейнеры проекта «${n}» будут остановлены и удалены («docker compose down»). Тома и образы не удаляются: данные сохраняются.`,
      avisoSocket:
        'Файл подключает сокет Docker или Podman: этот контейнер сможет управлять всеми остальными.',
      avisoPrivilegiado:
        'Файл требует привилегированный контейнер (privileged): у него будут почти такие же права, как у вашего компьютера.',
      avisoRedHost:
        'Файл использует сеть вашего компьютера (network_mode: host): контейнер не изолирован от сети.',
      avisoPidHost:
        'Файл делит процессы вашего компьютера (pid: host): контейнер видит остальные процессы.',
      hechoLevantar: (n: string) => `Проект «${n}» запущен.`,
      hechoBajar: (n: string) => `Проект «${n}» остановлен.`,
    },
    volumenes: {
      aviso:
        'Тома хранят данные контейнеров (например, базу данных). Здесь они только перечислены: WolfCore Dev никогда их не удаляет, чтобы вы не потеряли данные случайно.',
      vacio: 'Томов нет.',
      columnaNombre: 'Имя',
      columnaDriver: 'Драйвер',
    },
    imagenes: {
      vacioTitulo: 'Образов нет',
      vacioTexto:
        'Образы — это шаблоны, из которых создаются контейнеры. Они появятся здесь, когда Docker или Podman загрузит или соберёт образ.',
      columnaNombre: 'Имя',
      columnaEtiqueta: 'Тег',
      columnaTamano: 'Размер',
      columnaEstado: 'Использование',
      enUso: 'Используется',
      sinUso: 'Не используется',
      sinNombre: '(без имени)',
      quitar: 'Удалить',
      quitarEnUso: 'Её использует контейнер: удалить нельзя',
      confirmarTitulo: 'Удалить образ?',
      confirmar: (n: string) =>
        `Образ «${n}» будет удалён с этого компьютера. Если он понадобится снова, его придётся загрузить заново. Контейнеры и тома не затрагиваются.`,
      hecho: (n: string) => `Образ «${n}» удалён.`,
    },
    queSon:
      'Контейнер — это упакованное приложение, которое работает изолированно на вашем компьютере (база данных, тестовый сервер…). Для них нужен Docker или Podman.',
    pestanaContenedores: 'Контейнеры',
    pestanaImagenes: 'Образы',
    pestanaVolumenes: 'Тома',
    pestanaCompose: 'Compose',
    abrir: 'Открыть',
    abrirEn: (u: string) => `Открыть ${u} в браузере`,
    columnaUso: 'ЦП и память',
    usoCelda: (cpu: string, mem: string) => `ЦП ${cpu} · ${mem}`,
    borrar: 'Удалить',
    borrarSoloDetenido: 'Удалить можно только остановленный контейнер',
    confirmarBorrarTitulo: 'Удалить контейнер?',
    confirmarBorrar: (n: string) =>
      `Контейнер «${n}» будет удалён. Тома (сохранённые данные) не затрагиваются. Это нельзя отменить.`,
    hechoBorrado: (n: string) => `«${n}» удалён.`,
    registroPausar: 'Пауза',
    registroSeguir: 'Следить',
    registroCopiar: 'Копировать',
    registroCopiado: 'Журнал скопирован.',
    registroPausado: (n: number) => `Пауза: новых строк в ожидании — ${n}.`,
    registroTope: (n: number) => `Показываются не более последних ${n} строк.`,
  },
  multimedia: {
    pestana: 'Голос',
    adjuntar: 'Прикрепить изображение',
    sinVision: 'Эта модель не принимает изображения: выберите модель со зрением (метка «зрение»).',
    imagenesSinVision:
      'Выбранная модель не принимает изображения: выберите модель со зрением или уберите их, чтобы задать вопрос.',
    imagenTipo: 'Этот файл не является изображением PNG, JPEG, WebP или GIF.',
    imagenTamano: 'Изображение больше {mb} МБ.',
    imagenMaximo: 'Не более {n} изображений в сообщении.',
    imagenPixeles: 'В изображении слишком много пикселей (больше {mp} мегапикселей).',
    quitarImagen: 'Убрать изображение',
    imagenAdjunta: 'Прикреплённое изображение',
    preguntaImagen: 'Что показывает это изображение и что оно значит в WolfCore Dev?',
    dictar: 'Диктовать в микрофон',
    dictadoParar: 'Остановить и распознать',
    dictadoCancelar: 'Отменить диктовку',
    grabando: 'Запись',
    transcribiendo: 'Распознавание…',
    muyCorto: 'Запись слишком короткая.',
    sinMicrofono:
      'Не удалось использовать микрофон. Проверьте, что он подключён и Windows разрешает классическим приложениям доступ к нему.',
    configurarVoz: 'Настроить в ИИ › Голос',
    motivos: {
      desactivado: 'Диктовка выключена в ИИ › Голос.',
      sinMotor:
        'Нет локальной программы распознавания: установите её в Инструменты › Речь в текст или выберите провайдера в ИИ › Голос.',
      sinModeloLocal: 'Нет модели распознавания: установите её в Инструменты › Речь в текст.',
      sinProveedor: 'Выберите в ИИ › Голос провайдера для распознавания.',
      proveedorSinAudio: 'Выбранный провайдер не умеет распознавать аудио.',
      sinModelo: 'Укажите в ИИ › Голос модель распознавания провайдера.',
      sinClave: 'У выбранного провайдера нет сохранённого ключа: добавьте его в ИИ › Облако.',
      nubeSinAceptar: 'Подтвердите в ИИ › Голос, что аудио уходит с компьютера к этому провайдеру.',
      desconocido: 'Не удалось проверить диктовку.',
    },
    leer: 'Прочитать вслух',
    pausar: 'Пауза',
    seguir: 'Продолжить',
    parar: 'Стоп',
    bloqueCodigo: 'Блок кода',
    /** Lo que se dice con la voz de un proveedor en lugar de una ruta o una clave. */
    marcadoresLectura: { ruta: 'путь', clave: 'ключ' },
    ajustes: {
      titulo: 'Голос',
      intro: 'Диктуйте вопросы Zen-Pas и Чату и слушайте ответы. Аудио никогда не сохраняется.',
      dictadoTitulo: 'Голосовая диктовка',
      dictadoIntro:
        'Как сказанное в микрофон превращается в текст (и голосовые сообщения бота Telegram).',
      viaLocal: 'На этом компьютере',
      viaProveedor: 'Через провайдера',
      viaNinguna: 'Выключено',
      localExplica: 'whisper.cpp распознаёт речь на вашем компьютере: аудио его не покидает.',
      faltaMotor:
        'Нет программы распознавания (whisper.cpp). Она устанавливается с официальной контрольной суммой в Инструменты › Речь в текст.',
      faltaModelo: 'Нет модели распознавания. Установите её в Инструменты › Речь в текст.',
      abrirVozATexto: 'Открыть «Речь в текст»',
      modeloLocal: 'Модель',
      automatico: 'Автоматически (лучшая из установленных)',
      proveedorExplica:
        'Провайдер из ИИ › Облако, который распознаёт аудио (OpenAI, Groq или другой совместимый). Если его адрес не на этом компьютере, аудио покидает компьютер.',
      sinProveedores:
        'Нет провайдера для распознавания аудио. Добавьте провайдера типа OpenAI или совместимого (например, Groq) в ИИ › Облако.',
      proveedor: 'Провайдер',
      modelo: 'Модель распознавания',
      modeloEjemplo: 'например, whisper-1',
      nube: 'облако',
      enEsteEquipo: 'на этом компьютере',
      avisoNube:
        'С {proveedor} надиктованное аудио и голосовые сообщения бота Telegram уходят с компьютера в этот сервис.',
      aceptoNube: 'Я понимаю, что аудио покидает мой компьютер',
      coste:
        'Если провайдер берёт плату за распознавание, каждая диктовка отображается в ИИ › Использование как «нет цены»: в таблице приложения нет цен за минуту аудио.',
      idioma: 'Язык диктовки',
      idiomaApp: 'Язык приложения ({idioma})',
      idiomaAuto: 'Определять',
      listo: 'Можно диктовать: {quien}.',
      guardar: 'Сохранить',
      guardado: 'Настройки голоса сохранены',
      sinGuardar: 'Есть несохранённые изменения.',
      lecturaTitulo: 'Чтение вслух',
      lecturaIntroNatural:
        'Ответы читаются естественными или системными голосами, без подключения к сети. Блоки кода не читаются.',
      lecturaIntro: 'Ответы читаются голосами Windows, без интернета. Блоки кода не читаются.',
      lecturaAuto: 'Читать ответы автоматически (Zen-Pas и Чат)',
      voz: 'Голос',
      vocesNaturales: 'Естественные голоса',
      vocesSistema: 'Системные голоса',
      descargarNaturales: 'Скачать естественные голоса',
      naturalesAyuda:
        'Естественные голоса создаются на этом компьютере и звучат намного лучше системных. Если ни один не установлен, используется системный голос.',
      vozAutomatica: 'Автоматически (язык приложения)',
      probar: 'Проверить голос',
      muestra: 'Здравствуйте, я Zen-Pas. Так будут звучать ответы.',
      sinVoces:
        'В Windows нет голосов для этого языка: будет использован голос по умолчанию. Голоса можно добавить в Параметры › Время и язык › Речь.',
      sinSintesis: 'На этом компьютере нет синтеза речи.',
      comoTranscribe: 'Как распознаётся речь',
      agregarProveedor: 'Добавить провайдера',
      guardarSinProveedor: 'Добавьте провайдера, чтобы сохранить настройки.',
      guardarSinModelo: 'Введите название модели, чтобы сохранить настройки.',
      guardarSinAviso:
        'Отметьте, что вы понимаете: аудио уходит с вашего компьютера, — иначе сохранить нельзя.',
      agregarAyudaDictado:
        'OpenAI и Groq распознают речь с помощью Whisper: в «Добавить провайдера» выберите OpenAI или «Совместимый» с шаблоном Groq.',
      sinAudioEtiqueta: 'не распознаёт аудио',
      sinAudioNota: 'Не распознают аудио: {nombres}.',
      nubeLecturaTitulo: 'Голос провайдера (необязательно)',
      modeloVoz: 'Модель голоса',
      modeloVozEjemplo: 'напр., gpt-4o-mini-tts',
      vozNube: 'Голос провайдера',
      vozNubeEjemplo: 'напр., alloy',
      sinVozEtiqueta: 'без голосов',
      sinVozNota: 'Не предлагают голоса: {nombres}.',
      avisoNubeLectura:
        'С {proveedor} текст ответов, читаемых вслух, покидает ваш компьютер и отправляется в этот сервис: ответы Zen-Pas и чата, даже если их пишет локальная модель, включая текст из прикреплённых документов. Пути и всё, что похоже на ключ, не отправляются.',
      aceptoNubeLectura: 'Я понимаю, что текст покидает мой компьютер',
      costeLectura:
        'Если провайдер берёт плату за голоса, каждое чтение отмечается в ИИ › Использование.',
      guardarVozNube: 'Сохранить голос провайдера',
      quitarVozNube: 'Удалить голос провайдера',
      vozNubeGuardada: 'Голос провайдера сохранён',
      vozNubeQuitada: 'Голос провайдера удалён: ответы зачитываются на этом компьютере.',
      vocesNube: 'Голос провайдера',
      listoLectura: 'Готово к чтению: {quien}.',
      motivosLectura: {
        sinConfigurar: 'Голос провайдера не выбран: ответы зачитываются на этом компьютере.',
        sinProveedor: 'Выбранного провайдера больше нет.',
        proveedorSinVoz: 'Выбранный провайдер не предлагает голоса.',
        sinModelo: 'Укажите модель голоса провайдера.',
        sinVoz: 'Укажите голос провайдера.',
        sinClave: 'У выбранного провайдера нет сохранённого ключа: добавьте его в ИИ › Облако.',
        nubeSinAceptar: 'Подтвердите, что текст покидает ваш компьютер и уходит этому провайдеру.',
      },
    },
  },
  panelDiagrama: {
    ayuda:
      'Перетаскивайте фон для перемещения и масштабируйте колесом мыши. Нажмите на таблицу (или найдите её), чтобы отцентрировать её, выделить связи и увидеть подробности справа.',
    cerrar: 'Закрыть панель',
    clavePrimaria: 'Первичный ключ',
    claveForanea: (destino: string) => `Внешний ключ на ${destino}`,
    admiteNulo: 'допускает NULL',
    noNulo: 'NOT NULL',
    porDefecto: (valor: string) => `по умолчанию ${valor}`,
    referenciaA: 'Ссылается на…',
    laReferencian: 'На неё ссылаются…',
    ninguna: 'Нет.',
    verEnEsquema: 'Открыть в схеме',
  },
  maquinaPodman: {
    sinMaquinaTitulo: 'У Podman нет машины',
    sinMaquina:
      'В Windows Podman запускает контейнеры внутри лёгкой виртуальной машины (WSL 2). На этом компьютере её ещё нет, поэтому Podman не отвечает.',
    avisoCrear:
      'Скачивается официальный образ машины Podman (около 1 ГБ), и она создаётся в WSL 2. Если WSL не установлен, Podman попытается его установить, и Windows может запросить права администратора или перезагрузку.',
    crear: 'Создать и запустить машину Podman',
    confirmarCrearTitulo: 'Создать машину Podman?',
    confirmarCrear:
      'Будет выполнено «podman machine init --now» с настройками Podman по умолчанию. Это может занять несколько минут; операцию можно отменить.',
    apagadaTitulo: (nombre: string) => `Машина Podman «${nombre}» остановлена`,
    apagada: 'Пока она остановлена, Podman не может показывать и запускать контейнеры.',
    encender: 'Запустить машину',
    encendida: 'Машина запущена',
    apagar: 'Остановить машину',
    confirmarApagarTitulo: 'Остановить машину Podman?',
    confirmarApagar: (nombre: string) =>
      `Машина «${nombre}» будет остановлена вместе со всеми контейнерами, работающими в ней.`,
    encendidaSinRespuesta:
      'Машина запущена, но Podman пока не отвечает. Подождите несколько секунд и нажмите «Обновить».',
    desconocidoTitulo: 'Не удалось прочитать состояние машины Podman',
    desconocido:
      'Podman не ответил на «podman machine list». Проверьте установку и повторите попытку.',
    reintentar: 'Повторить',
    cancelar: 'Отмена',
    paciencia: 'В первый раз скачивается около 1 ГБ: это может занять несколько минут.',
    operacion: {
      crear: 'Создание машины Podman…',
      encender: 'Запуск машины Podman…',
      apagar: 'Остановка машины Podman…',
    },
    hecho: {
      crear: 'Машина Podman создана и запущена.',
      encender: 'Машина Podman запущена.',
      apagar: 'Машина Podman остановлена.',
    },
    cpus: (n: number) => `${n} ЦП`,
    memoria: (gb: number) => `${gb} ГБ памяти`,
    disco: (gb: number) => `${gb} ГБ диска`,
  },
  versionesAntiguas: {
    compilacion: {
      ts: 'TS',
      nts: 'NTS',
      ayuda: {
        ts: 'Thread Safe: для загрузки PHP как модуля Apache. WolfCore Dev запускает PHP через FastCGI (php-cgi): если не уверены, установите NTS. Обе сборки ставятся в одну папку: установка одной заменяет другую.',
        nts: 'Non Thread Safe: сборка, которую использует WolfCore Dev (FastCGI с php-cgi). Обе сборки ставятся в одну папку: установка одной заменяет другую.',
      },
    },
    notas: {
      php74:
        'PHP 7.4 не получает исправлений безопасности с 28.11.2022. Для работы нужен 64-битный Visual C++ 2015–2022 (VC15) в Windows. Используйте его только для поддержки старого проекта на этом компьютере.',
    },
    mostrar: 'Показывать старые версии',
    aviso:
      'Показываются и версии без поддержки: они больше не получают исправлений безопасности. Используйте их только для тестов или поддержки проекта, которому они нужны, и никогда — для чего-то открытого.',
  },
  servidorWebSitio: {
    puertoOcupado: (nombre: string, pid: number, puerto: number) =>
      `Порт ${puerto} занят ${nombre} (PID ${pid}): Apache не запустится, пока порт не освободится.`,
    etiqueta: 'Веб-сервер',
    nginx: 'Nginx',
    apache: 'Apache',
    resumenNginx: 'Nginx',
    resumenApache: 'Apache (с .htaccess, за Nginx)',
    mostrar: 'Настроить',
    ocultar: 'Скрыть',
    elegir: 'Веб-сервер сайта',
    explicacionNginx: 'Nginx обслуживает сайт напрямую: это быстрее всего и рекомендуется.',
    explicacionApache:
      'Apache читает файлы .htaccess проекта. Nginx остаётся впереди: домен, HTTPS, поддомены и порты не меняются. Apache слушает только на этом компьютере (127.0.0.1).',
    noInstalado:
      'Apache не установлен. Установите его в разделе «Службы › Установить» (Apache Lounge, проверено официальной суммой SHA-256; нужен Visual C++ Redistributable от Microsoft).',
    irAServicios: 'Перейти к службам',
    estadoApache: (version: string, puerto: number) => `Apache ${version} · 127.0.0.1:${puerto}`,
    encendido: 'запущен',
    apagado: 'остановлен',
    verVista: 'Показать конфигурацию Apache',
    ocultarVista: 'Скрыть конфигурацию',
    vistaAyuda: (ruta: string) =>
      `Записывается в ${ruta}, только если «httpd -t» её принимает; предыдущая сохраняется как копия.`,
    copiar: 'Копировать',
    copiado: 'Конфигурация скопирована',
    aplicar: 'Применить',
    confirmarTitulo: 'Сменить веб-сервер',
    confirmarApache: (dominio: string) =>
      `${dominio} будет обслуживаться Apache, и его файлы .htaccess начнут действовать. Если Nginx запущен, будет запущен и Apache.`,
    confirmarNginx: (dominio: string) =>
      `${dominio} снова будет обслуживаться только Nginx, и его файлы .htaccess перестанут действовать.`,
    confirmar: 'Сменить',
    cambiado: 'Веб-сервер изменён.',
    falloApache: 'Apache не принял конфигурацию',
    errorCargar: 'Не удалось прочитать веб-сервер сайта',
  },
  pruebasSitio: {
    scripts: 'Что выполняется (package.json)',
    codigoRepo: 'Выполняется код из репозитория: тесты и всё, что они загружают.',
    corepack: 'В первый раз corepack может скачать менеджер пакетов проекта.',
    noConfiado: p12Ru.confianza.pruebas,
    etiqueta: 'Тесты',
    sinEjecutar: 'Не запускались',
    sinPruebas: 'Не найдены',
    enCurso: 'Выполняются…',
    mostrar: 'Показать',
    ocultar: 'Скрыть',
    ejecutor: 'Средство запуска',
    ejecutores: {
      pest: 'Pest',
      artisan: 'Laravel (artisan test)',
      phpunit: 'PHPUnit',
      npm: 'npm',
      pnpm: 'pnpm',
      yarn: 'Yarn',
      pytest: 'pytest',
    },
    comando: 'Команда',
    ayuda:
      'Запускается в папке проекта с его PHP, Node или Python. Ничего не запускается, пока вы не нажмёте кнопку.',
    vacio:
      'Тесты не найдены. Ищутся Pest и PHPUnit (vendor/bin), php artisan test, скрипт «test» в package.json и pytest.',
    ejecutar: 'Запустить тесты',
    cancelar: 'Отмена',
    salida: 'Вывод тестов',
    sinSalida: 'Вывода пока нет.',
    enmascarado: 'Пароли и токены скрываются в выводе.',
    pasadas: (n: number) => `Пройдено: ${n}`,
    fallidas: (n: number) => `С ошибкой: ${n}`,
    duracion: (d: string) => `Длительность: ${d}`,
    ultimo: (fecha: string) => `Последний: ${fecha}`,
    estado: {
      ok: 'Пройдены',
      fallo: 'Есть ошибки',
      cancelada: 'Отменено',
      error: 'Не удалось запустить',
    },
    errorCargar: 'Не удалось прочитать состояние тестов',
  },
  insigniaCalidad: {
    baja: 'Низкое качество',
    media: 'Среднее качество',
    alta: 'Высокое качество',
  },
  vocesTts: {
    licencias: {
      'public-domain': 'Общественное достояние',
      'no-card': 'карточка не опубликована',
      'see-card': 'см. карточку голоса',
      'all-rights-reserved': 'Все права защищены',
    },
    retirada: 'убран из каталога',
    noComercial: 'только некоммерческое использование',
    niveles: {
      natural: 'Естественное',
      alta: 'Высокое',
      media: 'Среднее',
      basica: 'Базовое',
    },
    generos: {
      f: 'Женский голос',
      m: 'Мужской голос',
    },
    licencia: 'Лицензия: {licencia}',
    kokoroTitulo: 'Голоса Kokoro',
    masNatural: 'Самые естественные',
    kokoroNombre: 'Пакет голосов Kokoro',
    kokoroDetalle: '{n} голосов: {idiomas}. Одна загрузка для всех.',
    vocesIncluidas: 'Голоса в пакете',
    piperTitulo: 'Голоса Piper',
    piperAyuda:
      'Одна загрузка на голос. Цветная метка показывает качество: зелёный — высокое, оранжевый — среднее, красный — низкое.',
    filtroIdioma: 'Язык голосов',
    todos: 'Все языки',
  },
  exploradorIa: {
    nube: {
      gratis: 'Бесплатно',
      creditos: 'С кредитами',
      pago: 'Платно',
      urlBase: 'Адрес',
      modelo: 'Модель',
      crearClave: 'Создать ключ',
      cuenta: 'Замените ID_DE_CUENTA в адресе на идентификатор вашего аккаунта Cloudflare.',
      verificado: (fecha: string) => `Адрес проверен по официальной документации ${fecha}.`,
      limites: {
        gemini:
          'Бесплатный уровень в AI Studio, без карты, с лимитами в минуту и в день, зависящими от модели.',
        groq: 'Бесплатный план с лимитами в минуту и в день для каждой модели; актуальные лимиты смотрите в консоли.',
        openrouter:
          'Бесплатные модели («openrouter/free» выбирает одну за вас): 20 запросов в минуту и 50 в день (1000 в день, если купить не менее 10 кредитов).',
        mistral:
          'У API больше нет бесплатного использования: ключ работает только с предоплаченными кредитами или с планом Pro или Team.',
        cerebras:
          '5 USD пробных кредитов, которые сгорают через 30 дней; сначала нужно добавить подтверждённый способ оплаты.',
        huggingface:
          'Оплата по факту использования: бесплатные аккаунты покупают кредиты; PRO и командные включают 2 USD в месяц.',
        cloudflare:
          '10 000 бесплатных нейронов в день (сброс в 00:00 UTC); для некоторых моделей нужен способ оплаты.',
        nvidia:
          'Бесплатный доступ для тестов и прототипов по программе NVIDIA Developer Program; актуальные лимиты смотрите на build.nvidia.com.',
      },
    },
    explorador: {
      equipo: 'Ваш компьютер',
      libre: 'Свободно для моделей',
      discoModelos: 'Диск моделей',
      discoLibre: 'свободно {libre}',
      queSignifica: 'Что означает каждая метка',
      significados: {
        conversar:
          'Модели, с которыми можно разговаривать: задавать вопросы, писать, делать выжимки и переводить.',
        codigo: 'Обучены программировать: пишут, объясняют и исправляют код.',
        vision: 'Кроме текста понимают изображения: фото, скриншоты и отсканированные документы.',
        herramientas:
          'Могут вызывать функции и программы (искать, читать файлы…); это нужно агентам.',
        razonamiento: 'Думают шаг за шагом перед ответом: медленнее, но точнее в сложных задачах.',
        embeddings:
          'Не ведут диалог: превращают текст в числа для поиска по смыслу (семантический поиск, RAG).',
      },
      recomendados: 'Рекомендуется для вашего компьютера',
      recomendadosAyuda:
        'Свободно помещаются в память вашего компьютера и будут работать плавно. По одной каждого типа.',
      campoOllama: 'Название модели',
      placeholderOllama: 'Введите название, например llama3.2:3b',
      campoLmStudio: 'Поиск на Hugging Face',
      placeholderLmStudio: 'Например qwen3 или gemma',
      autores: 'Авторы (через запятую)',
      ordenar: 'Сортировать по',
      orden: {
        popularidad: 'Популярности',
        tamano: 'Размеру',
      },
      filtrar: 'Фильтр моделей',
      filtros: {
        conversar: 'Для общения',
        codigo: 'Код',
        vision: 'Зрение',
        herramientas: 'Инструменты',
        razonamiento: 'Рассуждение',
        embeddings: 'Embeddings',
        cabe: 'Подходит моему компьютеру',
      },
      veredicto: {
        fluido: 'Работает плавно',
        lento: 'Работает, но медленно',
        no: 'Не рекомендуется',
        desconocido: 'Нет данных',
      },
      descripcionOriginal: 'Оригинальное описание (английский)',
      tamanos: (n: number) =>
        n % 10 === 1 && n % 100 !== 11
          ? `${n} размер`
          : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)
            ? `${n} размера`
            : `${n} размеров`,
      sinTamano: 'Размер неизвестен',
      aprox: '≈',
      cuantizacion: 'Квантование',
      descargar: 'Скачать',
      confirmarGrande: (tam: string) => `Размер ${tam}: скачать?`,
      confirmarDisco: (tam: string, libre: string) =>
        `Размер ${tam}, после загрузки останется всего ${libre}: скачать?`,
      mostrando: (n: number, total: number) => `Показано ${n} из ${total}`,
      sinResultadosTitulo: 'Ничего не найдено',
      sinResultados: 'Ни одна модель не подходит под фильтры.',
      mostrarMas: 'Показать ещё',
      cargando: 'Подготовка каталога…',
      errorBusqueda:
        'Не удалось выполнить поиск на Hugging Face. Проверьте подключение и повторите попытку.',
      reintentar: 'Повторить',
      catalogoIncluido: (fecha: string, dias: number) =>
        `Каталог из приложения, получен ${fecha} (${dias} дн. назад).`,
      catalogoActualizado: (fecha: string, dias: number) =>
        `Каталог обновлён ${fecha} (${dias} дн. назад).`,
      actualizarCatalogo: 'Обновить каталог',
      catalogoListo: 'Каталог обновлён.',
      catalogoFallo: 'Не удалось обновить каталог.',
      archivoDescartado: 'Сохранённый каталог оказался недействительным и был отброшен.',
    },
  },
  sugerenciasIa: {
    titulo: 'Рекомендации',
    capacidades: 'Возможности',
    categorias: {
      general: 'Для общения',
      codigo: 'Для программирования',
      vision: 'Понимает изображения',
      razonamiento: 'Рассуждает пошагово',
      embeddings: 'Эмбеддинги: поиск и RAG (не для чата)',
    },
    datos: (tam: string, ram: string) => `Загрузка ≈ ${tam} · Рекомендуемая ОЗУ ≈ ${ram}`,
    instalado: 'Установлена',
    descargando: 'Загрузка…',
    elegir: 'Выбрать',
    elegirDe: (n: string) => `Выбрать ${n} для загрузки`,
    fueraDeLista: 'Этой модели нет в рекомендациях: её возможности станут известны после загрузки.',
  },
  lmStudio: {
    titulo: 'LM Studio',
    encendido: 'Обнаружен',
    apagado: 'Не обнаружен',
    local: 'На этом компьютере',
    comprobar: 'Проверить снова',
    descripcionEncendido:
      'Локальный сервер LM Studio отвечает на 127.0.0.1:1234. Его модели уже можно использовать в Чате и в Zen-Pas; чтобы использовать их в комбо, добавьте его как локального поставщика.',
    descripcionApagado: 'Локальный сервер LM Studio не отвечает на 127.0.0.1:1234.',
    sinModelos: 'В LM Studio нет доступных моделей: скачайте или загрузите их в LM Studio.',
    modelos: (n: number) => (n === 1 ? '1 модель LM Studio' : `Моделей LM Studio: ${n}`),
    embedding: 'Эмбеддинги',
    usarEnCombos: 'Использовать в комбо',
    anadido: 'LM Studio добавлен как локальный поставщик: теперь его можно выбрать в Комбо.',
    yaEstaba: 'LM Studio уже есть среди ваших поставщиков.',
    irACombos: 'Перейти к Комбо',
    soloLectura:
      'Модели скачиваются отсюда через CLI LM Studio (lms); чтобы загрузить или удалить их, используйте LM Studio.',
  },
  reglasIa: {
    explicacion:
      'WolfCore добавляет в ваш проект блок инструкций для ИИ-ассистентов, таких как Claude или Cursor; ваш собственный текст не изменяется.',
    estado: 'Состояние',
    estados: {
      sin: 'Правил нет',
      alDia: 'Правила актуальны',
      nueva: 'Есть новая версия',
      rotas: 'Метки повреждены',
    },
    anadir: 'Добавить правила WolfCore',
    actualizar: 'Обновить правила',
    quitar: 'Удалить правила WolfCore',
    abrirEditor: 'Открыть файл в редакторе',
    cerrarEditor: 'Закрыть редактор',
    ayudaAlDia: 'Правила в этом файле уже соответствуют этой версии WolfCore Dev.',
    ayudaRotas:
      'Метки блока WolfCore Dev неполные или повторяются: исправьте их в редакторе, прежде чем добавлять или удалять правила.',
  },
  terminalRemota: terminalRemotaRu.ui,
  agenda: agendaRu.ui.agenda,
  reloj: agendaRu.ui.reloj,
  editorPdf: editoresRu.pdf,
  editorCodigoExt: editoresRu.codigo,
  instalaciones: instalacionesRu.ui,
  exportarProyecto: exportarProyectoRu.ui,
  piezasTerminal: {
    ui: piezasTerminalRu.ui,
    piezas: piezasTerminalRu.piezas,
    integraciones: piezasTerminalRu.integraciones,
  },
  p6: {
    grabacion: {
      nombrePantalla: (nombre: string, ancho: number, alto: number, principal: boolean) =>
        `${nombre} · ${ancho}×${alto}${principal ? ' · основной' : ''}`,
      pantallaAyuda:
        'Записывается весь монитор со всем, что на нём показано. Если мониторов несколько, выберите нужный по миниатюре.',
      ventanaAyuda:
        'Записывается только выбранное окно, без остального рабочего стола. Чтобы записать весь монитор, выберите вариант «весь экран».',
      sinMiniatura: 'Нет предпросмотра',
    },
    captura: {
      seleccionar: 'Выбрать',
      seleccionarAyuda:
        'Выбрать: выберите примечание, чтобы переместить его, изменить размер или удалить',
      pincel: 'Кисть',
      pincelAyuda: 'Кисть: рисуйте от руки',
      resaltarZona: 'Выделить область',
      eliminar: 'Удалить выбранное примечание (Del)',
      ayudaSeleccion: 'Перетащите, чтобы переместить · маркеры меняют размер · Del — удалить',
    },
    wsl: {
      reqHyperV: 'Hyper-V (для WSL 2 не нужен)',
      reqHipervisor: 'Платформа низкоуровневой оболочки Windows (для WSL 2 не нужна)',
      guiaTitulo: 'Первая установка WSL по шагам',
      guiaPaso1:
        'Отметьте «Подсистема Windows для Linux» и «Платформа виртуальной машины»: WSL 2 нужны обе.',
      guiaPaso2:
        'Hyper-V и «Платформа низкоуровневой оболочки Windows» для WSL 2 не нужны: они нужны только для Docker с Hyper-V или для виртуальных машин, а в Windows Home Hyper-V нет.',
      guiaPaso3: 'Нажмите «ОК» и перезагрузите компьютер, когда Windows попросит.',
      guiaUac:
        'При открытии этого окна Windows запросит разрешение администратора: это нормально, запрос показывает Windows, а не WolfCore Dev.',
    },
    apariencia: {
      forzarTitulo: 'Показывать анимации, даже если Windows их отключила',
      forzarAyuda:
        'По умолчанию настройки Windows соблюдаются: если «Эффекты анимации» отключены (Специальные возможности › Визуальные эффекты), анимация запуска — лишь короткое появление. Так часто бывает на новых компьютерах и при удалённом рабочем столе или AnyDesk. Включите, чтобы увидеть полную анимацию запуска.',
    },
  },
  topologia: topologiaRu,
  q5b: q5bRu,
  q10: q10Ru,
  q8: q8Ru,
  q11: q11Ru,
  qa022: { ...qa022Ru, palabrasClave: { ...qa022Ru.palabrasClave, ...p8Ru.palabrasClave } },
  r11: r11Ru,
  p8: p8Ru,
  r17: r17Ru,
  r18: r18Ru,
  r19: r19Ru,
  traslado: trasladoRu,
  p10: p10Ru,
  p4voz: p4vozRu,
  p4: p4Ru,
  p5: p5Ru,
  p11a: p11aRu,
  p11d: p11dRu,
  r20: r20Ru,
  r21: r21Ru,
  p11c: p11cRu.ui,
  p2: p2Ru,
  p3: p3Ru,
  prepararIa: p6Ru,
  p7: p7Ru.ui,
  p11b: p11bRu,
  p11e: p11eRu,
  reporte: reporteRu,
  telegramPantalla: telegramPantallaRu,
  github: githubRu.ui,
  primerosPasos: {
    titulo: 'Мастер первых шагов',
    pasoDe: (n: number, total: number) => `Шаг ${n} из ${total}`,
    etiquetas: {
      bienvenida: 'Привет',
      empezar: 'Старт',
      servidor: 'Веб-сервер',
      stack: 'Технология',
      https: 'HTTPS',
      sitio: 'Первый сайт',
    },
    hecho: 'Готово',
    atras: 'Назад',
    omitir: 'Пропустить шаг',
    luego: 'Сделаю позже',
    continuar: 'Продолжить',
    cerrar: 'Закрыть мастер',
    recomendado: 'Рекомендуется',
    tardaMas: 'Займёт больше времени',
    yaHecho: 'Уже сделано',
    salir: {
      titulo: 'Выйти из мастера?',
      texto: 'Всё установленное останется. Открыть мастер снова можно в Настройки › Общие.',
      seguir: 'Остаться',
      salir: 'Выйти',
    },
    bienvenida: {
      titulo: 'Добро пожаловать в WolfCore Dev',
      texto:
        'Через несколько минут у вас будет веб-сервер, нужный язык и, если хотите, база данных, а также первый сайт по адресу https://my-site.test. Любой шаг можно пропустить.',
      idioma: 'Язык',
      tema: 'Тема',
      nota: 'Ничего не устанавливается и не меняется, пока вы не нажмёте кнопку нужного шага.',
      empezar: 'Начать',
    },
    empezar: {
      titulo: 'С чего начнём?',
      texto:
        'Выберите, как начать первый проект: с нуля, импортировать из другой программы или восстановить из профиля.',
      cero: 'С нуля',
      ceroTexto: 'Установим только то, что вы выберете.',
      importar: 'Перенести мои проекты',
      importarTexto:
        'Из Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay или EnvKit. Перед импортом вы увидите список.',
      encontrado: (programa: string, n: number) =>
        `Найдено: ${programa} · ${n} ${n % 10 === 1 && n % 100 !== 11 ? 'проект' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'проекта' : 'проектов'}`,
      ninguno:
        'На этом компьютере не найдены Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay и EnvKit.',
      abrirImportador: 'Открыть импорт',
      perfil: 'Восстановить профиль',
      perfilTexto: 'Файл .wolfperfil, экспортированный на другом компьютере.',
      abrirPerfil: 'Выбрать профиль',
      otraPila: (programa: string) =>
        `${programa} может использовать порты 80 и 3306. WolfCore Dev не будет его останавливать: закройте его сами или выберите другой порт на следующем шаге.`,
    },
    servidor: {
      titulo: 'Веб-сервер',
      texto: 'Он отдаёт ваши сайты .test и слушает только этот компьютер (127.0.0.1).',
      nginx: 'Быстрый и лёгкий. Подходит для большинства проектов.',
      apache: 'Для сайтов с .htaccess. Работает за Nginx.',
      puertoOcupado: (puerto: number, programa: string) =>
        `Порт ${puerto} занят программой ${programa}. WolfCore Dev не будет её останавливать.`,
      usarOtroPuerto: 'Использовать другой порт',
      sinArreglo: 'Автоматического решения нет: закройте эту программу или проверьте её в Doctor.',
      puertoCambiado: 'Готово: WolfCore Dev будет использовать другой порт.',
      carpeta: 'Папка проектов',
      cambiar: 'Изменить…',
      vigilar: 'Автоматически добавлять новые проекты из этой папки',
      instalar: (nombre: string) => `Установить ${nombre}`,
    },
    stack: {
      titulo: 'Выберите технологию',
      texto: 'Профиль отмечает обычный выбор. Любой флажок можно изменить.',
      perfiles: {
        php: 'PHP / Laravel',
        wordpress: 'WordPress',
        node: 'Node / JS',
        python: 'Python',
        go: 'Go',
        rust: 'Rust',
        personalizado: 'Свой',
      },
      lenguajes: 'Языки и инструменты',
      base: 'База данных',
      ninguna: 'Нет',
      componentes: {
        php: 'Laravel, WordPress и PHP',
        composer: 'Пакеты PHP',
        node: 'JavaScript и TypeScript',
        python: 'Скрипты, Django и FastAPI',
        go: 'Серверы и утилиты на Go',
        rust: 'Быстрые и надёжные серверы на Rust',
        mailpit: 'Тестовая почта',
        redis: 'Кэш и очереди',
      },
      bases: {
        mysql: 'Самая совместимая (8.4 LTS)',
        mariadb: 'Совместима с MySQL',
        postgresql: 'Для сложных данных',
      },
      sinVersion: 'Нет версии с официальной контрольной суммой: не предлагается.',
      total: (tamano: string) =>
        `Из официальных источников будет загружено около ${tamano}. Каждый файл проверяется по контрольной сумме SHA-256.`,
      totalSinTamano:
        'Загрузка из официальных источников. Каждый файл проверяется по контрольной сумме SHA-256.',
      nada: 'Всё отмеченное уже установлено.',
      instalar: (n: number) => `Установить (${n})`,
    },
    plan: {
      listo: 'Готово',
      seInstalara: 'Будет установлено',
      cargando: 'Чтение каталога…',
    },
    progreso: {
      fases: {
        esperando: 'Ожидание',
        descargando: 'Загрузка',
        verificando: 'Проверка суммы',
        extrayendo: 'Распаковка',
        compilando: 'Сборка',
        listo: 'Готово',
        error: 'Ошибка',
        cancelado: 'Отменено',
      },
      cancelar: 'Отмена',
      reintentar: 'Повторить',
      reintentarFallidos: 'Повторить неудавшееся',
      anuncio: (nombre: string, fase: string) => `${nombre}: ${fase}`,
    },
    https: {
      titulo: 'Домены .test и HTTPS',
      texto:
        'WolfCore Dev создаёт центр сертификации только для этого компьютера, ограниченный именами .test.',
      instalada: 'Доверенный на этом компьютере',
      noInstalada: 'Пока не доверенный',
      instalar: 'Установить локальный центр',
      confirmarTitulo: 'Установка локального центра сертификации',
      confirmarTexto:
        'Windows покажет предупреждение безопасности: подтвердите, что доверяете «WolfCore Dev». Он действует только для имён .test.',
      firefox: 'Также в Firefox (сначала закройте его)',
      node: 'Также в Node.js (в каждом терминале)',
      hosts:
        'Каждый сайт добавляет в файл hosts строку «127.0.0.1 имя.test». При изменении Windows запрашивает права администратора.',
      omitido:
        'Без этого сайты открываются с предупреждением браузера. Это можно сделать позже в Настройки › HTTPS.',
    },
    sitio: {
      titulo: 'Ваш первый сайт',
      texto: 'Создадим его сейчас и откроем в браузере.',
      opciones: {
        php: {
          titulo: 'Стартовая страница PHP',
          texto: 'Файл index.php, показывающий версию PHP.',
          coste: 'Без загрузок · секунды',
        },
        laravel: {
          titulo: 'Laravel',
          texto: 'Новое приложение Laravel.',
          coste: 'Загрузка пакетов · несколько минут',
        },
        node: {
          titulo: 'Node.js',
          texto: 'Крошечный сервер в server.js.',
          coste: 'Без загрузок · секунды',
        },
        react: {
          titulo: 'Vite + React',
          texto: 'Проект React на Vite.',
          coste: 'Загрузка пакетов · несколько минут',
        },
      },
      existente: 'У меня уже есть проект',
      existenteTexto:
        'Выберите его папку в Проекты: сайт работает прямо из неё, ничего не копируется.',
      elegirCarpeta: 'Выбрать мою папку',
      nombre: 'Имя',
      url: (url: string) => `Откроется по адресу ${url}`,
      nombreInvalido: 'Строчные буквы, цифры и дефисы (до 40).',
      nombreUsado: 'Сайт с таким именем уже есть.',
      antes: 'Перед созданием',
      sinCarpeta: 'Сначала выберите папку проектов на шаге «Веб-сервер».',
      crear: (dominio: string) => `Создать ${dominio}`,
      creando: 'Создание сайта…',
      fallo: 'Не удалось создать сайт.',
      deshacer: 'Отменить созданное',
      deshacerTitulo: 'Отменить созданное',
      deshacerTexto:
        'Сайт и его строка в файле hosts будут удалены. Если в папке только то, что создал мастер, она попадёт в Корзину.',
      deshecho: 'Сайт удалён.',
      deshechoCarpeta: 'Сайт удалён, его папка в Корзине.',
    },
    final: {
      titulo: 'Всё готово',
      comprobando: 'Проверка сайта…',
      ok: (url: string) => `${url} отвечает.`,
      abrir: 'Открыть в браузере',
      irProyectos: 'Перейти в Проекты',
      bloqueado: 'Что-то мешает открыть сайт:',
      bloqueos: {
        servicio: (nombre: string) => `${nombre} выключен.`,
        puerto: (puerto: number, programa: string) =>
          `Порт ${puerto} занят программой ${programa}.`,
        ca: 'Браузер пока не доверяет локальному центру.',
        noResponde: (puerto: number) => `На порту ${puerto} никто не отвечает.`,
      },
      encender: 'Включить',
      encenderTitulo: (nombre: string) => `Включить ${nombre}`,
      encenderTexto: 'Работает только на этом компьютере (127.0.0.1).',
      comprobar: 'Проверить снова',
      sinSitio: 'Вы не создали сайт: это можно сделать в любое время в Проекты.',
      cambios: 'Что изменилось на вашем компьютере',
      sinCambios: 'На вашем компьютере ничего не изменилось.',
      cambio: {
        instalado: (nombre: string, version: string) =>
          `${nombre} ${version}, в папке данных WolfCore Dev`,
        phpDefecto: (rama: string) => `PHP ${rama} — это PHP терминала`,
        carpeta: (ruta: string) => `Папка проектов: ${ruta}`,
        ca: 'Локальный центр в сертификатах вашего пользователя',
        firefox: 'Firefox доверяет локальному центру',
        node: 'Переменная NODE_EXTRA_CA_CERTS вашего пользователя',
        sitio: (dominio: string) => `Сайт ${dominio} и его строка в файле hosts`,
        puerto: 'Порт WolfCore Dev изменён, чтобы не мешать другой программе',
      },
      recorrido: 'Показать, где что находится?',
      verRecorrido: 'Смотреть тур (1 мин)',
      terminar: 'Завершить',
    },
    reabrir: {
      ajustes: 'Мастер первых шагов',
      ajustesAyuda: 'Настраивает веб-сервер, языки, HTTPS и первый сайт. Отмечает уже сделанное.',
      abrir: 'Открыть',
      paleta: 'Открыть мастер первых шагов',
      vacio: 'Впервые здесь? Настройте окружение за несколько минут.',
      vacioBoton: 'Настроить окружение',
    },
  },
  adjuntos: {
    adjuntar: 'Прикрепить изображения или документы',
    adjuntarDocumentos: 'Прикрепить документы (эта модель не принимает изображения)',
    leyendo: 'Чтение документа…',
    quitar: 'Убрать',
    paginasUsadas: 'Использованы первые {n} из {total} страниц',
    caracteresUsados: 'Использованы первые {n} символов',
    maximo: 'Можно прикрепить до {n} документов к сообщению.',
    tipoNoAdmitido: '«{nombre}» нельзя прикрепить: используйте PDF, DOCX, XLSX, текст или код.',
    grande: '«{nombre}» слишком большой: не более {tamano}.',
    ayuda: 'Документы: PDF, DOCX, XLSX, текст или код (до {n}), читаются на этом компьютере.',
    soltar: 'Перетащите сюда изображения или документы',
    enviados: 'Прикреплённые документы',
    nubeTitulo: 'Отправить документы в облако',
    nubeUno: 'Содержимое «{nombre}» будет отправлено в {proveedor}.',
    nubeVarios: 'Содержимое этих документов будет отправлено в {proveedor}:',
    nubeNota:
      'Текст извлечён на этом компьютере. Поставщик получит его и обработает по своим условиям.',
    recordar: 'Запомнить мой выбор в этом разговоре',
    enviar: 'Отправить',
    cancelar: 'Отмена',
    preguntaDocumento: 'Кратко изложите этот документ.',
  },

  p12: p12Ru,
};
