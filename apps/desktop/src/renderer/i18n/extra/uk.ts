import type { TextosParciales } from '../es';
import { githubUk } from '../github/uk';
import { terminalRemotaUk } from '../terminalRemota/uk';
import { agendaUk } from '../agenda/uk';
import { editoresUk } from '../editores/uk';
import { piezasTerminalUk } from '../piezasTerminal/uk';
import { instalacionesUk } from '../instalaciones/uk';
import { exportarProyectoUk } from '../exportarProyecto/uk';
import { topologiaUk } from '../topologia/uk';
import { q10Uk } from '../q10/uk';
import { q8Uk } from '../q8/uk';
import { q11Uk } from '../q11/uk';
import { qa022Uk } from '../qa022/uk';
import { r11Uk } from '../r11/uk';
import { textosP8 } from '../p8';
import { r17Uk } from '../r17';
import { r18Uk } from '../r18';
import { r19Uk } from '../r19';
import { trasladoUk } from '../traslado/uk';
import { p10Uk } from '../p10/uk';
import { p4vozUk } from '../p4voz/uk';
import { p4Uk } from '../p4/uk';
import { p5Uk } from '../p5/uk';
import { p11aUk } from '../p11a/uk';
import { p11dUk } from '../p11d/uk';
import { r20Uk } from '../r20/uk';
import { r21Uk } from '../r21/uk';
import { p11cUk } from '../p11c/uk';
import { p2Uk } from '../p2/uk';
import { p3Uk } from '../p3/uk';
import { p6Uk } from '../p6/uk';
import { p7Uk } from '../p7/uk';
import { p11bUk } from '../p11b/uk';
import { p11eUk } from '../p11e/uk';
import { reporteUk } from '../reporte/uk';
import { q5bUk } from '../q5b/uk';
import { telegramPantallaUk } from '../telegramPantalla/uk';
import { p12Uk } from '../p12/uk';

const pr = new Intl.PluralRules('uk');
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
const p8Uk = textosP8('uk');

export const ukExtra: TextosParciales = {
  clienteHttpUi: {
    regionIdioma: 'Мова за країною (Accept-Language)',
    regionPlaceholder: 'Виберіть країну…',
    respuesta: 'Відповідь',
  },
  tarjetaProyecto: {
    detalles: 'Докладніше',
    compartir: 'Поділитися',
  },
  guiaVideo: {
    noDisponible: 'Це відео недоступне в цій версії.',
  },
  tareas: {
    repoEjecutaResumen: 'Усе, що є в репозиторії, запускається як є',
  },
  app: {
    lema: 'Ваше локальне середовище, готове до роботи',
  },
  resumenGlobal: {
    cortoApagado: 'Усе вимкнено',
    cortoEncendidos: (n: number) => `${n} запущено`,
    cortoErrores: (n: number) => plural(n, 'з помилкою', 'з помилками', 'з помилками'),
    cortoCargando: 'Підключення…',
    cortoSinConexion: "Немає зв'язку",
    irAServicios: 'Відкрити «Служби»',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre}: помилка`,
    variosErrores: (n: number) => `${n} служб із помилками`,
    irAlServicio: 'Перейти до служби',
    problemasInicio: (n: number) =>
      plural(n, 'проблема на «Головній»', 'проблеми на «Головній»', 'проблем на «Головній»'),
  },
  acciones: {
    aumentar: 'Збільшити',
    disminuir: 'Зменшити',
    irA: (destino: string) => `Перейти до: ${destino}`,
    elegirOpcion: 'Виберіть варіант',
    ejemploPrefijo: 'Напр.:',
    copiarCompleto: 'Копіювати весь текст',
  },
  errores: {
    uacHuerfano:
      'Якщо з’явиться вікно дозволу Windows, ви можете його скасувати: воно вже нічого не робить.',
    codigos: {
      'acme.fallo': 'Не вдалося виконати запит до Let’s Encrypt.',
      'acme.dns_sin_verificar':
        'Let’s Encrypt поки не бачить TXT-запис «_acme-challenge». Переконайтеся, що ви створили його в DNS свого домену, і повторіть спробу за кілька хвилин.',
      'acme.pedido_caducado': 'Термін запиту до Let’s Encrypt вичерпано. Почніть заново.',
      ...terminalRemotaUk.codigos,
      ...agendaUk.codigos,
      ...p7Uk.codigos,
      ...editoresUk.codigos,
      ...githubUk.codigos,
      ...p11dUk.codigos,
      ...r20Uk.codigos,
      ...r21Uk.codigos,
      ...piezasTerminalUk.codigos,
      ...instalacionesUk.codigos,
      ...exportarProyectoUk.codigos,
      ...p11cUk.codigos,
      'contenedores.compose_proyecto_ajeno':
        'Уже є контейнери з назвою цього проєкту Compose, запущені з іншої папки. Нічого не змінюється, щоб не змішувати проєкти.',
      'contenedores.compose_proveedor':
        'У цьому файлі Compose оголошено провайдера (provider): Compose запустив би на вашому комп’ютері програму з папки проєкту. Проєкт не буде запущено чи зупинено.',
      'contenedores.no_detenido': 'Видалити можна лише зупинений контейнер. Спершу зупиніть його.',
      'contenedores.imagen_en_uso': 'Цей образ використовує контейнер: його не можна видалити.',
      'contenedores.sin_archivo_compose':
        'У теці цього проєкту немає файлу compose.yaml чи docker-compose.yml.',
      'contenedores.sin_compose':
        'Для {motor} недоступний Compose. Встановіть плагін Compose для рушія (у Docker Desktop він уже є).',
      'ia.uso_destino_existe':
        'Файл із такою назвою вже існує (додано .csv). Виберіть іншу назву, щоб не перезаписати його.',
      'ia.uso_no_guardado':
        'Не вдалося зберегти історію використання ШІ. Перевірте вільне місце на диску та права на теку даних.',
      'ia.uso_sin_confirmar':
        'Підтвердьте видалення історії використання ШІ: це не можна скасувати.',
      'herramientas.juego_invalido': 'Недійсні дані у фрагменті: {campo}.',
      'herramientas.juego_sin_runtime':
        '{lenguaje} не встановлено. Встановіть його в розділі «Версії».',
      'herramientas.juego_ocupado': 'Фрагмент уже виконується.',
      'herramientas.juego_no_lanza':
        'Не вдалося запустити інтерпретатор. Перевірте, чи версія все ще встановлена.',
      'herramientas.voz_ruta_voz':
        'У шляху до папки з голосом є символи, які програма озвучування не підтримує (наприклад, літери іншого алфавіту). Перенесіть папку даних застосунку в шлях без таких символів.',
      'herramientas.transcripcion_ruta_modelo':
        'У шляху до папки з моделлю є символи, які програма розпізнавання мовлення не підтримує (наприклад, літери іншого алфавіту). Перенесіть папку даних застосунку в шлях без таких символів.',
      'herramientas.motor_sin_confirmar': 'Перед встановленням потрібно підтвердити завантаження.',
      'herramientas.motor_desconocido': 'Такого пакета немає в каталозі, або його не встановлено.',
      'herramientas.motor_ocupado': 'Встановлення вже триває. Дочекайтеся його завершення.',
      'herramientas.salida_invalida': 'Це не можна зберегти у файлі такого типу.',
      'herramientas.ocr_fallo': 'Не вдалося прочитати текст на зображенні.',
      'herramientas.ocr_ocupada': 'Розпізнавання вже триває. Дочекайтеся його завершення.',
      'herramientas.ocr_sin_motor': 'Розпізнавання зображень у цьому вікні недоступне.',
      'herramientas.ocr_imagen_grande':
        'Зображення завелике для розпізнавання ({ancho}×{alto} пікс.; максимум {maximo}).',
      'herramientas.ocr_idioma': 'Виберіть від однієї до трьох встановлених мов.',
      'herramientas.ocr_idioma_no_instalado':
        'Мову «{idioma}» не встановлено. Встановіть її перед розпізнаванням.',
      'herramientas.ocr_plazo': 'Розпізнавання тривало понад {segundos} с і було скасоване.',
      'herramientas.ocr_cancelada': 'Розпізнавання скасовано.',
      'herramientas.ocr_opciones': 'Неприпустимі параметри читання.',
      'herramientas.voz_fallo': 'Не вдалося перетворити текст на мовлення.',
      'herramientas.voz_ocupada': 'Перетворення вже триває. Дочекайтеся його завершення.',
      'herramientas.voz_sin_motor': 'Програму мовлення не встановлено.',
      'herramientas.voz_no_instalada': 'Цей голос не встановлено.',
      'herramientas.voz_texto_vacio': 'Введіть текст, який хочете прослухати.',
      'herramientas.voz_texto_largo':
        'Текст задовгий для одного перетворення (максимум {maximo} символів).',
      'herramientas.voz_plazo': 'Перетворення тривало понад {segundos} с і було скасоване.',
      'herramientas.voz_cancelada': 'Перетворення скасовано.',
      'herramientas.transcripcion_fallo': 'Не вдалося розшифрувати аудіо.',
      'herramientas.transcripcion_ocupada': 'Розшифровка вже триває. Дочекайтеся її завершення.',
      'herramientas.transcripcion_sin_motor': 'Програму розшифрування не встановлено.',
      'herramientas.transcripcion_sin_modelo': 'Вибрану модель не встановлено.',
      'herramientas.transcripcion_formato':
        'Цей аудіоформат розшифрувати не можна. Підтримуються: {formatos}.',
      'herramientas.transcripcion_archivo': 'Не вдалося прочитати це аудіо.',
      'herramientas.transcripcion_grande': 'Аудіо задовге або завелике (максимум {maximo}).',
      'herramientas.transcripcion_vacia': 'Аудіо порожнє або в ньому немає мовлення.',
      'herramientas.transcripcion_plazo':
        'Розшифровка тривала понад {segundos} с і була скасована.',
      'herramientas.transcripcion_cancelada': 'Розшифровку скасовано.',
      'grabacion.config_invalida': 'Налаштування запису недійсні.',
      'grabacion.sin_confirmar': 'Спочатку підтвердьте, що буде записано.',
      'grabacion.ocupada': 'Запис уже триває.',
      'grabacion.fuente_invalida': 'Цей екран або вікно більше недоступні. Оновіть список.',
      'grabacion.area_invalida': 'Вибрана область недійсна. Виберіть її знову.',
      'grabacion.no_disponible': 'На цьому комп’ютері не можна записати екран.',
      'grabacion.permiso_denegado':
        'Система не дозволяє записувати екран. Надайте дозвіл у налаштуваннях системи.',
      'grabacion.sin_grabacion': 'Немає запису для збереження.',
      'grabacion.trozo_invalido': 'Рекордер надіслав недійсні дані й зупинився.',
      'grabacion.escritura_fallo': 'Не вдалося записати відео на диск. Перевірте вільне місце.',
      'grabacion.destino_invalido': 'У це місце зберегти не можна.',
      'grabacion.destino_existe': 'Файл із такою назвою вже існує; його не буде перезаписано.',
      'herramientas.wsl_faltan_requisitos':
        'У дистрибутиві бракує програм ({faltan}). Установіть їх командами з посібника (вони запросять ваш пароль Linux) і повторіть спробу.',
      'herramientas.wsl_instalacion_fallo':
        'Офіційний інсталятор завершився з помилкою (код {codigo}). Жоден ваш файл не змінено; перевірте підключення до інтернету й повторіть спробу.',
      'herramientas.config_sin_confirmar':
        'Підтвердьте зміну, перш ніж продовжити: нічого не записано.',
      'herramientas.tema_invalido':
        'Тема Oh My Posh недійсна або змінилася після завантаження. Завантажте теми знову.',
      'herramientas.path_respaldo_distinto':
        'Резервна копія змінилася після показу, тому її не застосовано. Відкрийте її знову й перевірте.',
      'herramientas.path_respaldo_ajeno':
        'Ця копія не з цього сеансу, тому її не можна застосувати одним клацанням. Відкрийте її як пропозицію та збережіть звичайним способом.',
      'herramientas.path_invalido':
        'Запис PATH № {entrada} недійсний ({razon}). Нічого не збережено.',
      'herramientas.path_largo':
        'Підсумковий PATH має {longitud} символів, а дозволений максимум — {maximo}. Видаліть записи й повторіть.',
      'herramientas.path_cambiado':
        'PATH змінився, поки ви його редагували (його змінила інша програма). Перезавантажте його й повторіть правку.',
      'herramientas.path_sin_confirmar': 'Немає підтвердження зміни PATH.',
      'herramientas.path_sin_respaldo':
        'Немає резервної копії для відновлення, або не вдалося зберегти попередню копію. Нічого не змінено.',
      'herramientas.path_cancelado': 'Дозвіл адміністратора скасовано: системний PATH не змінено.',
      'herramientas.path_no_guardado': 'Не вдалося зберегти PATH ({motivo}).',
      'herramientas.descomprimir_invalido': 'Файл пошкоджено або це не дійсний архів.',
      'herramientas.descomprimir_necesita_7zip':
        'Цей формат (окремі .gz, .bz2 або .xz, .cab, .iso…) тут відкрити не можна. ZIP, 7z, RAR, tar.gz, tar.bz2 і tar.xz — можна.',
      'herramientas.descomprimir_formato':
        'Цей Windows не може безпечно відкривати файли {formato}: його програма «tar» їх не підтримує або вміст не вдалося прочитати. Спробуйте інший формат або оновіть Windows.',
      'herramientas.descomprimir_sin_confirmar': 'Немає підтвердження розпакування.',
      'herramientas.descomprimir_peligroso':
        'В архіві небезпечні шляхи, або його підроблено: нічого не розпаковано ({nombre}).',
      'herramientas.descomprimir_cifrado':
        'Архів захищено паролем, і цей інструмент не може його відкрити.',
      'herramientas.descomprimir_metodo':
        'Архів використовує метод стиснення, якого цей інструмент не підтримує.',
      'herramientas.descomprimir_demasiado':
        'Архів перевищує межу безпеки ({limite}, максимум {maximo}). Якщо довіряєте файлу, збільште її в розділі «Додатково».',
      'herramientas.descomprimir_pisa':
        'Деякі файли вже існують і були б перезаписані ({cantidad}): {lista}. Немає підтвердження перезапису.',
      'herramientas.descomprimir_conflicto':
        'Там, де має бути папка, лежить файл (або навпаки): {nombre}.',
      'herramientas.descomprimir_destino': 'Папка призначення недійсна (це файл).',
      'herramientas.descomprimir_ocupado': 'Розпакування вже виконується.',
      ...p11aUk.errores,
      ...p11eUk.errores,
      'chat.argumento_invalido': 'Недійсний аргумент: {campo}.',
      'chat.no_existe': 'Цієї розмови більше не існує.',
      'chat.no_guardado':
        'Не вдалося зберегти історію чату. Перевірте вільне місце на диску та права на теку даних.',
      'chat.mensaje_vacio': 'Напишіть повідомлення або додайте зображення.',
      'chat.mensaje_largo': 'Повідомлення задовге (щонайбільше {maximo} символів).',
      'chat.datos_sensibles':
        'Повідомлення, схоже, містить ключі або секрети ({cantidad}). Вирішіть, чи прибрати їх перед надсиланням.',
      'chat.nube_sin_aceptar':
        'Перед надсиланням прийміть попередження про хмару для: {proveedores}.',
      'chat.sin_modelo':
        'Немає доступної локальної моделі. Установіть її в розділі ШІ › Локально або виберіть хмарного провайдера.',
      'chat.sin_vision':
        'Ця модель не підтримує зображення. Виберіть модель із зором або приберіть зображення.',
      'chat.imagen_invalida': 'Недійсне зображення: використовуйте PNG, JPEG або WebP до 5 МБ.',
      'chat.imagen_grande':
        'У зображенні забагато пікселів: щонайбільше {megapixeles} мегапікселів.',
      'chat.demasiadas_imagenes':
        'В одному повідомленні можна додати не більше {maximo} зображень.',
      'chat.reservado':
        'Ця інформація не розголошується, щоб зберегти цілісність проєкту. Залюбки поясню, як користуватися будь-якою частиною WolfCore Dev.',
      'chat.nombre_archivo':
        'Назву файлу не можна використати на цьому комп’ютері. Попросіть модель дати простішу назву.',
      'chat.fuera_de_normas':
        'Це запитання виходить за правила Чату. По допомогу з WolfCore Dev зверніться до Zen-Pas.',
      'chat.ocupado': 'Ця розмова вже чекає на відповідь.',
      'chat.demasiadas': 'Забагато відповідей у процесі. Зачекайте або зупиніть одну з них.',
      'chat.sin_respuesta':
        'Модель не повернула відповіді. Спробуйте ще раз або виберіть іншу модель.',
      'chat.combo_sin_opciones':
        'Жодного провайдера комбо зараз не можна використати (бракує ключа або моделі).',
      'voz.sin_via': 'Диктування вимкнено. Увімкніть його в ШІ › Голос.',
      'voz.audio_invalido': 'Записане аудіо недійсне. Спробуйте ще раз.',
      'voz.audio_largo': 'Аудіо довше за {segundos} с.',
      'voz.sin_texto': 'В аудіо нічого не вдалося розібрати.',
      'voz.formato_local':
        'Локальне розпізнавання не підтримує цей формат аудіо: виберіть провайдера в ШІ › Голос.',
      'voz.nube_sin_aceptar': 'Підтвердьте в ШІ › Голос, що аудіо залишає комп’ютер.',
      'voz.nube_sin_confirmar':
        'Перед збереженням позначте, що розумієте: аудіо залишає комп’ютер.',
      'voz.sin_modelo': 'Укажіть модель розпізнавання в ШІ › Голос.',
      'voz.proveedor_sin_audio': 'Цей провайдер не розпізнає аудіо.',
      'voz.argumento_invalido': 'Неприпустиме значення в налаштуваннях голосу: {campo}.',
      'voz.ocupado': 'Диктування вже розпізнається: дочекайтеся завершення.',
      'voz.proveedor_sin_voz': 'Цей провайдер не пропонує голосів (синтез мовлення).',
      'voz.texto_invalido': 'Текст для читання вголос недійсний.',
      'voz.lectura_sin_proveedor': 'У ШІ › Голос не вибрано голос провайдера.',
      'voz.lectura_nube_sin_aceptar': 'Підтвердьте в ШІ › Голос, що текст залишає ваш комп’ютер.',
      'voz.lectura_nube_sin_confirmar':
        'Спершу прийміть попередження: текст, що читається, залишає ваш комп’ютер.',
      'telegram.archivo_grande': 'Файл із Telegram завеликий.',
      'telegram.pin_formato': 'PIN має містити від 6 до 12 цифр.',
      'telegram.pin_incorrecto': 'Неправильний PIN. До блокування залишилося спроб: {restantes}.',
      'telegram.pin_bloqueado':
        'Віддалені дії заблоковано через неправильні PIN. Спробуйте за {minutos} хв або скиньте PIN.',
      'telegram.pin_existe':
        'PIN уже є. Щоб змінити його, скористайтеся «Змінити PIN» із поточним.',
      'telegram.sin_pin': 'Спершу створіть PIN у розділі «Безпека (PIN)».',
      'telegram.codigo_incorrecto': 'Неправильний код. Залишилося спроб: {restantes}.',
      'telegram.codigo_caducado':
        'Строк дії коду минув, його вже використано або спроби вичерпано. Запросіть новий.',
      'telegram.codigo_limite': 'За останню годину вже запитано 3 коди. Зачекайте {minutos} хв.',
      'telegram.codigo_requerido': 'Введіть код, надісланий на резервну пошту.',
      'telegram.sin_correo': 'Резервну пошту не прив’язано.',
      'telegram.correo_envio': 'Не вдалося надіслати лист. Перевірте провайдера в розділі «Пошта».',
      'telegram.seguridad_no_guardada':
        'Не вдалося зберегти спробу на диск: з міркувань безпеки PIN не перевірявся. Перевірте місце й дозволи теки даних.',
      'telegram.autorizacion_requerida':
        'Щоб змінити або видалити резервну пошту, введіть поточний PIN або код, надісланий на цю пошту.',
      'chat.sin_confirmar': 'Підтвердьте дію у діалозі, перш ніж продовжити.',
      'chat.documento_tipo':
        'Такий тип файлу не можна додати: використовуйте PDF, DOCX, XLSX, текст або код.',
      'chat.documento_grande': 'Документ завеликий (не більше {maximo}).',
      'chat.documento_invalido': 'Документ пошкоджений або не відповідає типу, вказаному в назві.',
      'chat.documento_peligroso':
        'Документ виглядає підробленим (ZIP-бомба або недозволений вміст) і не був відкритий.',
      'chat.documento_cifrado': 'PDF захищено паролем: зніміть захист і додайте його знову.',
      'chat.documento_complejo':
        'Документ завеликий або надто складний для читання: спробуйте з його частиною.',
      'chat.documento_vacio':
        'У документі немає тексту, який можна прочитати. Якщо це скан, скористайтеся «Зображення в текст» в Інструментах.',
      'chat.documento_ocupado':
        'Читається інший документ або триває перетворення: зачекайте трохи.',
      'chat.documento_caducado':
        'Документ більше не підготовлений: приберіть його і додайте знову.',
      'chat.demasiados_documentos': 'Забагато документів: не більше {maximo} у повідомленні.',
      'chat.documentos_sin_confirmar':
        'Спершу підтвердьте, що вміст документів буде надіслано до {proveedores}.',
      'telegram.token_invalido':
        'Цей текст не схожий на токен Telegram. Він має виглядати так: 123456789:AAH… (його видає @BotFather).',
      'telegram.token_rechazado':
        'Telegram не приймає цей токен. Перевірте, що його скопійовано повністю, або попросіть новий у @BotFather.',
      'telegram.sin_chat': 'Спочатку прив’яжіть чат: надішліть боту /start і підтвердьте його тут.',
      'telegram.sin_token': 'Спершу збережіть токен бота.',
      'telegram.sin_red':
        'Не вдалося підключитися до Telegram. Перевірте підключення до інтернету.',
      'telegram.plazo': 'Telegram не відповів вчасно. Спробуйте ще раз.',
      'telegram.respuesta_rara': 'Telegram відповів несподіваним чином (код {estado}).',
      'telegram.limite': 'Telegram просить зачекати {segundos} с, перш ніж продовжити.',
      'telegram.conflicto':
        'Інша програма читає повідомлення цього бота (або активний вебхук). Використовуйте бота лише для WolfCore Dev.',
      'telegram.sin_confirmar': 'Підтвердьте дію у діалозі, перш ніж продовжити.',
      'telegram.chat_no_pendiente':
        'Цього чату більше немає у списку очікування. Попросіть знову надіслати боту /start.',
      'telegram.ya_vinculado': 'Чат уже прив’язано. Відв’яжіть його, перш ніж схвалювати інший.',
      'telegram.argumento_invalido': 'Недійсний аргумент: {campo}.',
      'wsl.sin_confirmar': 'Підтвердьте дію у діалозі, перш ніж продовжити.',
      'wsl.virtualizacion_apagada':
        'Віртуалізацію вимкнено в мікропрограмі (BIOS/UEFI) цього комп’ютера. Увімкніть її там і спробуйте ще раз.',
      'wsl.ocupado': 'Установлення WSL уже виконується.',
      'wsl.reinicio_fallo':
        'Не вдалося запланувати чи скасувати перезавантаження. Якщо жодного не було заплановано, скасовувати нічого.',
      'edicion.sin_confirmar': 'Підтвердьте дію у діалозі, перш ніж продовжити.',
      'edicion.sin_entender':
        'Позначте прапорець, що підтверджує: Windows залишиться неактивованою.',
      'edicion.no_es_home':
        'Ця Windows більше не відображається як випуск Home, тож нічого не змінено.',
      'edicion.no_leida': 'Не вдалося прочитати випуск Windows, тож нічого не змінено.',
      'edicion.ocupado': 'Дія з випуском уже виконується.',
      'red.red_cambio': 'Мережа змінилася під час пошуку, тому його зупинено. Повторіть пошук.',
      'proyectos.paso_generar_no_omitible':
        'Кроки, що створюють проєкт офіційною командою, не можна пропустити.',
      'proyectos.sin_venv':
        'Відсутнє віртуальне середовище .venv: спочатку виконайте «Створити віртуальне середовище».',
      'ia.reglas_bloque_alterado':
        'Блок WolfCore Dev (між його мітками) не можна змінювати, видаляти чи додавати звідси: редагуйте лише те, що поза ним.',
      'ia.reglas_secreto':
        'Новий текст, схоже, містить ключ або секрет: його не збережено. Такі файли зазвичай потрапляють до репозиторію.',
      'ia.plantillas_grande':
        'Файл більший за {maximo} КБ: він не схожий на файл шаблонів, нічого не імпортовано.',
      'ia.plantillas_clave':
        'У файлі є поле ключа («{campo}»): з міркувань безпеки нічого не імпортовано. Шаблони ніколи не містять ключів.',
      'ia.plantillas_url':
        'Адреса «{nombre}» не є безпечною http(s) або не офіційна для свого типу: нічого не імпортовано.',
      'ia.plantillas_nombre_repetido':
        'Назва «{nombre}» трапляється двічі: змініть її, щоб імпортувати.',
      'ia.plantillas_nombre_existe':
        'Провайдер із назвою «{nombre}» уже є: дайте йому іншу назву, щоб імпортувати.',
      'ia.plantillas_invalidas':
        'Файл шаблонів недійсний або містить зайве (ключ, небезпечну адресу чи додаткові поля): нічого не імпортовано.',
      'ia.plantillas_sin_confirmar': 'Підтвердьте імпорт шаблонів провайдерів.',
      'conversor.rango_invalido':
        'Вказані сторінки недійсні: використовуйте номери з документа, наприклад 1-3, 5.',
      'conversor.pocos_pdf': 'Для об’єднання потрібно від 2 до 50 PDF.',
      'herramientas.fuente_no_es_tuya':
        'Цей шрифт не встановлено для вашого користувача: можна видаляти лише користувацькі шрифти.',
      'plantillas.sin_archivos':
        'У папці немає файлів для збереження: усе виключено (наприклад .env, vendor або node_modules).',
      'herramientas.politica_directiva':
        'Політику виконання PowerShell задають правила організації: змінити її тут не можна.',
      'herramientas.fuente_fallo':
        'Не вдалося встановити шрифт. Перевірте підключення до інтернету й повторіть спробу.',
      'doctor.puerto_huerfano':
        'Порт {puerto} служби {servicio} зайнятий залишеним процесом WolfCore Dev ({proceso}).',
      'doctor.puerto_mismo':
        '{servicio} уже запущено поза WolfCore Dev ({programa}). Ви можете користуватися ним як є або закрити його, щоб ним керував WolfCore Dev.',
      'respaldo_nube.carpeta_invalida':
        'Цю папку не можна використати: виберіть наявну звичайну папку (не посилання, не корінь диска й не папку даних WolfCore Dev).',
      'respaldo_nube.no_escribe':
        'Не вдалося записати у вибрану папку. Переконайтеся, що вона існує й що у вас є право запису.',
      'respaldo_nube.verificacion':
        'Копія не пройшла перевірку, тому її не збережено. Жодну попередню копію не видалено.',
      'respaldo_nube.archivo_invalido': 'Цей файл не є резервною копією WolfCore Dev.',
      'copias.sin_destino': 'Виберіть, де зберігати резервні копії.',
      'copias.en_curso': 'Копія вже створюється. Дочекайтеся її завершення.',
      'copias.fallo': 'Не вдалося зробити резервну копію.',
      'copias.nada_que_copiar': 'З вибраними параметрами копіювати нічого.',
      'copias.nada_que_restaurar': 'Виберіть, що відновити.',
      'copias.proyecto_sin_carpeta': 'Теки проєкту не існує.',
      'copias.demasiado_grande': 'Копія була б завеликою (до {maximo} ГБ).',
      'copias.no_escribe':
        'Не вдалося записати в теку копій. Перевірте, що вона існує й доступна для запису.',
      'copias.verificacion': 'Копія не пройшла перевірку й не була збережена.',
      'copias.no_encontrada': 'Цієї копії більше немає в місці зберігання.',
      'copias.copia_danada': 'Копія пошкоджена або змінена: нічого не відновлено.',
      'copias.contrasena_requerida': 'Введіть пароль копій.',
      'copias.contrasena_incorrecta': 'Неправильний пароль: нічого не відновлено.',
      'copias.contrasena_debil': 'Пароль має містити щонайменше {minimo} символів.',
      'copias.clave_ilegible': 'Не вдалося прочитати збережений ключ копій: введіть його знову.',
      'copias.sin_cifrado_sistema':
        'Цей комп’ютер не може зберігати зашифровані ключі (системне шифрування недоступне).',
      'copias.confirmacion': 'Підтвердьте відновлення, щоб продовжити.',
      'copias.no_preparada': 'Відкрийте копію знову, щоб відновити її.',
      'copias.sin_carpeta': 'Виберіть теку для відновлення.',
      'copias.destino_existe':
        'У місці призначення вже є тека або файл із такою назвою: нічого не записано.',
      'copias.instancia_apagada':
        'Запустіть екземпляр WolfCore Dev {instancia}, щоб використати його базу.',
      'copias.instancia_incompatible': 'База належить до іншого рушія, ніж екземпляр {instancia}.',
      'copias.s3_invalido': 'Поле «{campo}» сховища S3 недійсне.',
      'copias.s3_sin_https':
        'Endpoint S3 має використовувати HTTPS (без нього можна лише 127.0.0.1 або [::1]).',
      'copias.s3_sin_claves': 'Не вказано ключ доступу або секретний ключ S3.',
      'copias.s3_credenciales': 'Сховище відхилило ключі доступу.',
      'copias.s3_no_existe': 'Такого бакета у сховищі немає.',
      'copias.s3_red': 'Не вдалося під’єднатися до сховища S3. Перевірте endpoint і мережу.',
      'copias.s3_respuesta': 'Сховище S3 відповіло помилкою ({estado}).',
      'copias.sin_cifrar':
        'Ця копія не зашифрована, хоча копії шифруються: її походження перевірити не можна.',
      'copias.nombre_no_coincide':
        'Копія не відповідає своїй назві (інша дата, комп’ютер або тип): нічого не відновлено.',
      'wsl.no_disponible': 'WSL недоступна на цьому комп’ютері.',
      'wsl.distro_invalida': 'Цього дистрибутива не існує, або його не можна відкрити.',
      'herramientas.ohmyposh_no_instalado': 'Oh My Posh не встановлено: спершу встановіть його.',
      'herramientas.ohmyposh_alterado':
        'Програма Oh My Posh змінилася після встановлення, тому ваш профіль не записано. Встановіть її знову.',
      'herramientas.mejora_sin_gpu':
        'Не знайдено GPU, сумісного з Vulkan: використовується класичний метод, це не ШІ.',
      'herramientas.redimension_medida': 'Указаний розмір для зміни масштабу недійсний.',
      'herramientas.redimension_salida':
        'Результат ({ancho}×{alto} px) перевищив би безпечну межу ({maximo}).',
      'herramientas.svg_invalido': 'У SVG є елементи, які неможливо зберегти.',
      'herramientas.mejora_entrada_grande':
        'Зображення ({ancho}×{alto} px) завелике для покращення з таким коефіцієнтом: результат перевищив би {maximo}.',
      'herramientas.mejora_no_instalada':
        'Програму покращення зображень за допомогою ШІ не встановлено.',
      'herramientas.mejora_fallo': 'Програма покращення не змогла обробити зображення.',
      'herramientas.mejora_plazo': 'Покращення тривало понад {segundos} с і було скасовано.',
      'herramientas.mejora_cancelada': 'Покращення скасовано.',
      'herramientas.mejora_ocupada': 'Покращення вже виконується: дочекайтеся його завершення.',
      'bd.diagrama_invalido': 'Не вдалося зберегти діаграму: її вміст недійсний.',
      'ia.combo_cambio':
        'Файл .env змінився після попереднього перегляду: перегляньте його ще раз перед застосуванням комбо.',
      'ia.combo_quita_clave':
        'Блок ШІ в .env містить збережений ключ: застосування комбо його видалить. Підтвердьте окремо, що хочете його видалити.',
      'ia.reglas_sin_confirmar': 'Підтвердьте, що хочете записати правила у файл проєкту.',
      'ia.reglas_cambio':
        'Файл змінився після попереднього перегляду: перегляньте його ще раз перед записом.',
      'ia.reglas_marcas_rotas':
        'Мітки WolfCore Dev у файлі неповні або повторюються: виправте їх вручну; нічого не змінено.',
      'ia.reglas_demasiado_grande': 'Файл завеликий (понад 1 МіБ): його не змінено.',
      'ia.combo_invalido':
        'Комбо недійсне: перевірте назву, провайдера, модель, агента та резервні.',
      'ia.combo_no_existe': 'Комбо більше не існує.',
      'lobo.pregunta_invalida': 'Введіть запитання довжиною не більше 800 символів.',
      'lobo.datos_sensibles':
        'Запитання схоже на таке, що містить ключ або секрет: нічого не надіслано.',
      'lobo.nube_sin_confirmar':
        'Щоб використати хмарного провайдера, спершу прийміть попередження: ваше запитання залишає цей комп’ютер.',
      'lobo.sin_modelo_local':
        'Локальна модель Ollama недоступна: запустіть Ollama і встановіть модель або виберіть хмарного провайдера.',
      'lobo.sin_respuesta': 'Асистент не повернув відповіді. Спробуйте ще раз.',
      'lobo.demasiadas':
        'У Zen-Pas вже є запитання в обробці: дочекайтеся їх завершення або скасуйте їх.',
      'lobo.argumento_invalido': 'Недійсне значення ({campo}).',
      'ia.combo_sin_confirmar': 'Підтвердьте, що хочете застосувати комбо до файлу .env проєкту.',
      'ia.combo_datos_sensibles':
        'Схоже, текст містить ключ або секрет: провайдеру нічого не надіслано.',
      'actualizador.sin_clave': 'Оновлення вимкнено: у цій версії не налаштовано ключ публікації.',
      'actualizador.firma_invalida':
        'Не вдалося перевірити підпис нової версії (його немає, він не збігається або зроблений іншим ключем): нічого не завантажено й не встановлено.',
      'actualizador.url_no_permitida':
        'Нова версія вказує на завантаження поза GitHub: її відхилено, нічого не встановлено.',
      'doctor.copia_aislada_antigua':
        'Є ізольована копія даних WolfCore Dev (з того разу, коли програма працювала всередині пакета MSIX): це не справжня тека, у ній можуть бути старі дані. Перевірте її й за непотреби видаліть уручну.',
      'asistentes.cli_inactiva':
        'Щоб підключити {asistente}, потрібна команда wolf: додайте її до PATH у налаштуваннях і повторіть спробу.',
      'cli.mcp_apagado':
        'MCP-сервер WolfCore Dev вимкнено. Увімкніть його в розділі «Налаштування › MCP-сервер» і повторіть спробу.',
      'actualizador.sin_actualizacion':
        'Для цієї дії немає готового оновлення. Перевірте наявність оновлень ще раз.',
      'actualizador.version_invalida': 'Указана версія недійсна.',
      'actualizador.integridad':
        'Завантаження не збігається з опублікованою контрольною сумою (sha512): його відхилено, нічого не встановлено.',
      'actualizador.sin_red':
        "Не вдалося підключитися до GitHub, щоб знайти або завантажити оновлення. Перевірте з'єднання.",
      'actualizador.respaldo':
        'Не вдалося створити резервну копію перед оновленням, тому нічого не встановлено. Звільніть місце й повторіть спробу.',
      'actualizador.fallo': 'Не вдалося завершити оновлення. Повторіть спробу пізніше.',
      'doctor.entorno_virtualizado':
        'WolfCore Dev запущено всередині ізольованої копії (пакет MSIX), наприклад із термінала іншого застосунку: його дані зберігаються в ізольованій копії, а не в справжній теці. Закрийте застосунок і відкрийте його з меню «Пуск».',
      'php.parche_rama_en_cambio':
        'PHP {rama} зараз перемикається на іншу версію. Дочекайтеся завершення й повторіть спробу.',
      'php.parche_procesos_ilegibles':
        'Не вдалося перевірити, чи працюють процеси PHP; нічого не змінено.',
      'php.parche_espacio_ilegible':
        'Не вдалося перевірити вільне місце на диску; оновлення не підготовлено.',
      'php.parche_destino_invalido': 'Папка оновлення PHP недійсна; нічого не встановлено.',
      'php.parche_sin_novedad': 'PHP {rama} уже має останнє доступне виправлення.',
      'php.parche_no_arranca':
        'Нове виправлення PHP {rama} не запускається з вашим php.ini; його відкинуто, усе залишилося як раніше.',
      'php.parche_sin_espacio':
        'Недостатньо вільного місця для підготовки оновлення PHP: потрібно ≈{necesarios} МБ, залишилось {libres} МБ.',
      'php.parche_sin_confirmar': 'Зміну PHP не підтверджено; нічого не змінено.',
      'php.parche_no_preparado':
        'Для PHP {rama} ще немає підготовленого виправлення. Спершу підготуйте його.',
      'php.parche_sin_anterior':
        'Для PHP {rama} немає збереженої попередньої версії, до якої можна повернутися.',
      'php.parche_en_uso':
        'Досі працюють процеси PHP {rama} (наприклад, із проєкту). Закрийте їх і повторіть спробу; нічого не змінено.',
      'php.parche_revertido':
        'Не вдалося завершити зміну PHP {rama}; усе скасовано, попередня версія продовжує працювати.',
      'php.parche_no_revertido':
        'Зміну PHP {rama} не вдалося ані завершити, ані повністю скасувати. Перевірте «Служби» та журнали PHP.',
      'bd.vector_sin_bases': 'Виберіть принаймні одну базу.',
      'bd.vector_demasiadas': 'Забагато баз в одній операції.',
      'bd.vector_ocupado': 'Уже виконується інша операція pgvector. Дочекайтеся її завершення.',
      'bd.vector_confirmacion': 'Підтвердьте операцію, щоб продовжити.',
      'bd.vector_no_instalado':
        'pgvector не встановлено: скористайтеся пунктом «Установити pgvector» у розділі «Бази даних».',
      'asistentes.no_existe': 'Цей асистент не підтримується.',
      'asistentes.no_instalado': '{asistente} не встановлено.',
      'asistentes.no_compatible': '{asistente} поки що не можна підключити.',
      'asistentes.enlace_rechazado':
        '{archivo} — це посилання (символічне або точка з’єднання): файл не змінено.',
      'asistentes.vista_desfasada':
        'Файл змінився після попереднього перегляду. Будь ласка, перегляньте його ще раз.',
      'asistentes.sin_carpeta': 'Папки налаштувань {asistente} не існує.',
      'asistentes.entrada_no_editable':
        'Запис wolfcore у {archivo} має формат, який не можна безпечно змінити; відредагуйте його вручну.',
      'discos.sin_lectura': 'Не вдалося прочитати стан дисків. Спробуйте ще раз.',
      'discos.sin_eventos': 'Не вдалося прочитати події диска.',
      'discos.admin_cancelado': 'Дозвіл адміністратора скасовано: нічого не прочитано.',
      'discos.admin_tiempo':
        'Запит дозволу адміністратора не підтверджено вчасно: нічого не прочитано.',
      'discos.admin_fallo': 'Не вдалося прочитати стан дисків із правами адміністратора.',
      'doctor.disco_atencion': 'Диск {modelo} потребує уваги.',
      'doctor.disco_critico':
        'Диск {modelo} у критичному стані: якнайшвидше зробіть резервну копію.',
      'servicios.no_encendio':
        '{nombre} не вдалося запустити. Перевірте розділ «Служби» та журнали служби.',
      'tuneles.binario_alterado':
        'Встановлений файл {nombre} більше не збігається з перевіреним під час встановлення, тому його не буде використано. Встановіть його знову в розділі «Служби».',
      'tuneles.sitio_no_confiable': p12Uk.codigos['tuneles.sitio_no_confiable'],
      'clientehttp.peticion_invalida': 'Недопустимі дані в запиті: {campo}.',
      'clientehttp.variable_sin_definir': 'Змінну «{nombre}» не визначено в активному середовищі.',
      'clientehttp.secreto_faltante':
        'Відсутнє збережене секретне значення: введіть його знову та збережіть запит або середовище.',
      'clientehttp.secreto_no_guardado':
        'Не вдалося зберегти секретне значення: воно не може містити розривів рядків чи перевищувати 16 КБ, а шифрування системи має бути доступним.',
      'clientehttp.url_invalida': 'Недопустимий URL.',
      'clientehttp.url_con_credenciales':
        'В URL не можна вказувати користувача чи пароль: скористайтеся вкладкою автентифікації.',
      'clientehttp.protocolo': 'Приймаються лише URL з http:// та https://.',
      'clientehttp.cabecera_invalida': 'Недопустимий заголовок «{nombre}».',
      'clientehttp.cuerpo_grande': 'Тіло запиту перевищує 1 МБ.',
      'clientehttp.plazo': 'Запит перевищив тайм-аут {segundos} с.',
      'clientehttp.cancelado': 'Запит скасовано.',
      'clientehttp.sin_conexion':
        'Не вдалося підключитися ({motivo}). Перевірте адресу, порт і те, що сервер запущено.',
      'clientehttp.certificado': 'Не вдалося перевірити сертифікат сервера ({motivo}).',
      'clientehttp.demasiadas_redirecciones': 'Понад {max} перенаправлень поспіль.',
      'clientehttp.curl_invalido': 'Цей текст не є коректною командою curl.',
      'clientehttp.curl_grande': 'Текст curl завеликий (не більше 64 КБ).',
      'clientehttp.no_existe': 'Елемента більше не існує.',
      'clientehttp.limite': 'Досягнуто ліміту збережених елементів.',
      'ejemplohttp.no_arranca': 'Не вдалося запустити приклад сервера.',
      'laboratoriogit.sin_git': "На цьому комп'ютері не встановлено Git.",
      'laboratoriogit.orden_invalida': 'Цієї команди немає в списку лабораторії.',
      'laboratoriogit.nombre_invalido':
        'Назва може містити лише літери, цифри, дефіси та підкреслення (до 30 символів).',
      'laboratoriogit.mensaje_invalido':
        'Повідомлення має бути в один рядок, не довше 200 символів і не починатися з «-».',
      'laboratoriogit.archivo_invalido': 'Цей файл не належить до навчальних файлів.',
      'laboratoriogit.contenido_invalido': 'Вміст має бути текстом до 2000 символів.',
      'laboratoriogit.ruta_insegura':
        'Папка лабораторії не та, що очікувалася, тому її не чіпаємо.',
      'laboratoriogit.fallo_sistema':
        'Система не дозволила підготувати чи використати папку лабораторії. Спробуйте «Скинути лабораторію».',
      'buscar.ruta_vetada':
        'У цій папці зберігаються дані WolfCore Dev: пошук у ній не виконується.',
      'buscar.resultado_caducado': 'Цей результат більше недоступний: повторіть пошук.',
      'buscar.resultado_invalido': 'Цей результат не можна відкрити.',
      'diff.raiz_invalida': 'Виберіть дві наявні папки, які не є посиланнями.',
      'diff.ruta_vetada': 'У цій папці зберігаються дані WolfCore Dev: її не порівнюють.',
      'diff.cancelado': 'Порівняння скасовано.',
      'diff.plazo': 'Порівняння тривало понад {segundos} с і було скасовано.',
      'diff.memoria': "Для порівняння потрібно забагато пам'яті (понад {maximo}), його скасовано.",
      'diff.ocupado': 'Порівняння вже виконується: скасуйте його або зачекайте.',
      'diff.caducado': 'Це порівняння більше недоступне: виконайте його знову.',
      'diff.archivo_invalido': 'Цей файл більше не можна порівняти: він змінився або зник.',
      'diff.fallo': 'Порівняння завершилося помилкою.',
      'red.sin_confirmar': 'Підтвердьте дію у діалозі, перш ніж продовжити.',
      'red.rango_no_permitido':
        'Переглядаються лише приватні мережі (10.x, від 172.16 до 172.31 і 192.168.x) не більш ніж на 254 пристрої.',
      'red.sin_adaptador': 'Немає активної мережі для перегляду.',
      'red.red_publica': 'У публічних мережах інші пристрої не переглядаються.',
      'red.perfil_desconocido':
        'Не вдалося визначити, чи мережа приватна, чи публічна, тому інші пристрої не переглядаються.',
      'red.ocupado': 'Інша операція «Моєї мережі» вже виконується: зачекайте на її завершення.',
      'red.equipo_no_valido': 'Приймаються лише приватні IPv4-адреси локальної мережі.',
      'red.equipo_desconocido': 'Цього пристрою немає в списку: прочитайте мережу знову.',
      'red.mac_invalida': 'MAC-адреса недійсна.',
      'red.alias_invalido': 'Ця назва пристрою недійсна.',
      'red.conocidos_llenos': 'Збережено забагато пристроїв.',
      'red.recurso_no_valido': 'Цього ресурсу немає в списку пристрою.',
      'red.carpeta_no_valida': 'Цю спільну папку звідси видалити не можна.',
      'red.lectura_fallo': 'Не вдалося прочитати мережу цього комп’ютера.',
      'red.quitar_fallo': 'Не вдалося закрити спільний доступ до папки.',
      'red.velocidad_fallo': 'Не вдалося виміряти швидкість: перевірте з’єднання.',
      'red.ip_publica_fallo': 'Не вдалося дізнатися публічну IP: перевірте з’єднання.',
      'compartir.confirmacion_requerida':
        'Публікацію в інтернеті потрібно підтвердити у вікні WolfCore Dev.',
      'compartir.topes_invalidos':
        'Ліміти недійсні: на файл — від 1 до 4096 МБ, загальний — від 1 до 16384 МБ, і ліміт на файл не може перевищувати загальний.',
      'compartir.ftp_sin_red':
        'Цей комп’ютер не підключено до локальної мережі: ділитися через FTP нема з ким.',
      'compartir.ftp_sin_puerto':
        'Немає вільного порту для FTP спільного доступу (2122–2141): закрийте програму, що їх займає.',
      'contenedores.sin_maquina':
        'Podman не має машини: спершу створіть її в розділі «Контейнери».',
      'contenedores.maquina_existe': 'Podman уже має машину: іншу не створено.',
      'contenedores.maquina_ocupada': 'З машиною Podman уже виконується операція.',
      'contenedores.maquina_fallo':
        'Podman не зміг завершити операцію з машиною (код {codigo}). Перегляньте показані повідомлення Podman.',
      'contenedores.maquina_plazo':
        'Операція з машиною Podman тривала надто довго й була перервана.',
      'contenedores.maquina_cancelada': 'Операцію з машиною Podman скасовано.',
      'compartir.ftp_subir_archivo':
        'Щоб дозволити надсилання, надайте доступ до папки (а не до файлу).',
      'compartir.destino_sitio':
        'Папка сайту чи проєкту (і все всередині неї) не підходить для приймання файлів: виберіть іншу.',
      'ia.ollama_ajeno':
        'Запустіть Ollama з WolfCore Dev, щоб завантажувати чи видаляти моделі: цією Ollama керує інша програма.',
      'compartir.ocupado': 'Щось уже опубліковано: спочатку зупиніть спільний доступ.',
      'compartir.ruta_invalida': 'Виберіть наявну папку або файл.',
      'compartir.duracion_invalida': 'Виберіть 15 хвилин, 1 годину, 24 години або 7 днів.',
      'compartir.proveedor_invalido':
        'Цей тунель не підтримується: використовуйте Cloudflare або ngrok.',
      'compartir.raiz_unidad': 'Корінь диска не публікується. Виберіть папку всередині нього.',
      'compartir.carpeta_usuario':
        'Уся особиста папка (або папка, що її містить) не публікується. Виберіть вкладену папку.',
      'compartir.carpeta_datos': 'Папка даних WolfCore Dev не публікується.',
      'compartir.sitio_datos_reales':
        'Сайт зі справжніми даними (або будь-що всередині нього) не публікується.',
      'compartir.carpeta_secretos':
        'У цій папці зберігаються ключі (.ssh, .aws, .git…), вона не публікується.',
      'compartir.carpeta_sistema': 'Системні папки не публікуються.',
      'compartir.archivo_sensible':
        'Схоже, цей файл містить секрет або справжні дані, тому він не публікується.',
      'compartir.carpeta_perfil':
        'Дані програм користувача (AppData, .claude, .config…) не публікуються.',
      'compartir.archivo_grande':
        'Цей файл завеликий для перевірки та не є медіафайлом чи пакетом: він не публікується.',
      'compartir.tunel_sin_url':
        'Тунель не повідомив свою адресу за {segundos} с. Повторіть спробу.',
      'compartir.tunel_cerrado': 'Тунель закрився, не встигнувши відкритися.',
      'compartir.fallo': 'Не вдалося опублікувати.',
      'inspector.puerto_invalido':
        'Виберіть порт від {min} до 65535 або залиште поле порожнім, щоб використати вільний.',
      'inspector.puerto_ocupado':
        'Порт {puerto} уже зайнятий. Виберіть інший або залиште поле порожнім.',
      'inspector.inactivo': 'Інспектор не слухає. Спершу натисніть «Запустити».',
      'inspector.peticion_no_existe':
        'Цього запиту вже немає: його очищено або вилучено через ліміт пам’яті.',
      'inspector.respuesta_invalida':
        'Відповідь недійсна ({campo}). Перевірте код (200–599), заголовки й тіло (до 64 КБ).',
      'inspector.metodo_no_reenviable': 'Метод {metodo} не можна надіслати повторно.',
      'inspector.cuerpo_no_reenviable':
        'Тіло обрізане або двійкове: його не можна надіслати повторно як є.',
      'inspector.confirmacion_requerida':
        'Відкриття інспектора в інтернет треба підтвердити у вікні. Нічого не відкрито.',
      'inspector.secreto_invalido': 'Вставте секрет вебхука (від 1 до 1024 символів).',
      'inspector.fallo': 'Не вдалося виконати дію інспектора.',
      'disco.raiz_invalida': 'Виберіть наявну папку або диск, доступні для читання.',
      'disco.cancelado': 'Аналіз скасовано.',
      'info.ruta_invalida': 'Шлях недійсний: він має бути абсолютним і локальним.',
      'info.no_existe': 'Файлу або теки не існує.',
      'info.sin_ruta':
        'Цей елемент не є файлом на диску (наприклад, вкладення або щось усередині zip-архіву): спершу збережіть його в теці.',
      'info.enlace': 'Це посилання: виберіть натомість файл або теку, на які воно вказує.',
      'info.hash_grande': 'Файл перевищує {maximo} МБ: хеші не обчислюються.',
      'disco.plazo': 'Аналіз тривав понад {minutos} хв і був скасований.',
      'disco.memoria': "Для аналізу потрібно забагато пам'яті (понад {maximo}).",
      'disco.ocupado': 'Аналіз уже виконується: скасуйте його або зачекайте.',
      'disco.caducado': 'Цей аналіз більше недоступний: виконайте його знову.',
      'disco.entrada_invalida': 'Цієї папки вже немає або вона змінилася: виконайте аналіз знову.',
      'disco.fallo': 'Аналіз завершився помилкою.',
      'reverb.no_laravel': 'Reverb доступний лише в проєктах Laravel.',
      'reverb.no_confiado': p12Uk.codigos['reverb.no_confiado'],
      'reverb.sin_paquete':
        'Відсутній пакет laravel/reverb: встановіть його командою composer require laravel/reverb.',
      'reverb.sin_confirmar': 'Підтвердьте, що хочете увімкнути Reverb.',
      'reverb.sin_activar': 'Спочатку ввімкніть Reverb у проєкті.',
      'env.meilisearch_no_disponible':
        'Meilisearch не встановлено: встановіть його в розділі «Служби».',
      'env.redis_no_disponible': 'Redis не встановлено: встановіть його в розділі «Служби».',
      'bd.lentas_confirmar':
        'Зміна журналу повільних запитів впливає на весь сервер: потрібне підтвердження. Нічого не змінено.',
      'bd.lentas_umbral_invalido': 'Час має бути від 0,1 до 60 секунд.',
      'bd.lentas_motor_no_soportado':
        'Повільні запити можна змінювати лише в MySQL, MariaDB і PostgreSQL, якими керує WolfCore Dev.',
      'bd.lentas_literal_no_permitido':
        'SQL не показується зі значеннями: у базі даних справжні дані або запит не можна віднести до відомої бази даних.',
      'bd.lentas_entrada_no_existe': 'Цього запиту вже немає в журналі. Прочитайте його знову.',
      'bd.lentas_fallo':
        'Не вдалося прочитати чи змінити журнал повільних запитів. Перевірте, що сервер запущено.',
      'bd.registro_confirmar':
        'Журнал запитів впливає на весь сервер: це треба підтвердити. Нічого не змінено.',
      'bd.registro_motor_no_soportado': 'Журнал запитів доступний для MySQL, MariaDB і PostgreSQL.',
      'bd.registro_no_gestionada':
        'Доступно лише для сервера під керуванням WolfCore Dev: на зовнішньому це змінило б налаштування іншої програми.',
      'bd.registro_minutos_invalidos': 'Автовимкнення має бути від {min} до {max} хвилин.',
      'bd.registro_fallo':
        'Не вдалося прочитати чи змінити журнал запитів. Перевірте, що сервер запущено.',
      'bd.explorador_motor_no_soportado': 'Оглядач даних працює з MySQL, MariaDB та PostgreSQL.',
      'bd.explorador_base_no_existe': 'База даних не існує на цьому сервері.',
      'bd.explorador_tabla_no_valida': 'Виберіть таблицю для перегляду.',
      'bd.explorador_tabla_no_existe': 'Таблиця не існує в цій базі даних.',
      'bd.explorador_filtro_no_valido': 'Фільтр або порядок сортування недійсні.',
      'bd.explorador_sql_vacio': 'Введіть запит.',
      'bd.explorador_una_sentencia': 'Виконуйте лише одну інструкцію за один запис.',
      'bd.explorador_solo_lectura':
        'У режимі читання дозволені лише запити (SELECT, WITH, SHOW, DESCRIBE, EXPLAIN, TABLE або VALUES). Щоб змінити дані, скористайтеся режимом запису.',
      'bd.lector_no_disponible':
        'Не вдалося відкрити режим читання: користувач лише для читання недоступний.',
      'bd.pgadmin_no_disponible': 'pgAdmin не можна відкрити звідси.',
      'bd.pgadmin_no_reparado':
        'Не вдалося полагодити pgAdmin. Якщо він відкритий, закрийте його і спробуйте ще раз.',
      'bd.pgadmin_clave_perdida':
        'Пароль pgAdmin втрачено. Натисніть «Скинути pgAdmin», щоб почати заново.',
      'bd.pgadmin_restablecer_innecesario': 'Скинути pgAdmin можна лише в разі втрати пароля.',
      'herramienta.dbeaver_no_disponible': 'DBeaver не можна відкрити звідси.',
      'bd.esquema_base_no_existe': 'Такої бази даних немає на цьому сервері.',
      'bd.esquema_motor_no_soportado':
        'Перегляд схеми призначений для MySQL, MariaDB і PostgreSQL.',
      'bd.esquema_lectura_fallo':
        'Не вдалося прочитати схему бази даних. Перевірте, що сервер запущено.',
      'captura.atajo_invalido':
        'Недопустиме поєднання клавіш: використовуйте Ctrl, Alt, Shift або Super з літерою, цифрою чи клавішею F.',
      'captura.atajo_no_permitido':
        'Це поєднання не дозволено: використовуйте Ctrl або Super з іншим модифікатором (Ctrl+Alt без Shift — це AltGr і заважає введенню @) та уникайте поширених поєднань, як-от Ctrl+C чи Alt+F4.',
      'captura.atajo_ocupado': 'Поєднання {atajo} уже використовує інша програма.',
      'captura.no_disponible': "Захоплення екрана недоступне на цьому комп'ютері.",
      'captura.permiso_denegado': 'Немає дозволу на запис екрана.',
      'captura.sin_imagen': 'Немає зображення для захоплення.',
      'captura.imagen_invalida': 'Недопустиме зображення захоплення.',
      'disco.sin_confirmar': 'Підтвердьте очищення в діалозі, перш ніж продовжити.',
      'disco.categoria_invalida': 'Такої категорії очищення не існує.',
      'disco.ruta_vetada':
        'Категорія зачіпає захищений шлях (дані, резервні копії, проєкти чи FlyEnv); нічого не очищено.',
      'disco.sin_analisis':
        'Виконайте аналіз знову перед очищенням: аналіз застарів або відсутній.',
      'disco.ocupada': 'Аналіз або очищення вже виконуються.',
      'disco.sin_registro': 'Не вдалося створити журнал очищення; нічого не видалено.',
      'apps.sin_confirmar': 'Підтвердьте видалення в діалоговому вікні, перш ніж продовжити.',
      'apps.id_invalido': 'Цього застосунку немає в списку тих, які можна видалити.',
      'dns.sin_confirmar': 'Підтвердьте зміну DNS у вікні, перш ніж продовжити.',
      'dns.id_invalido': 'Це мережеве підключення недійсне.',
      'dns.proveedor_invalido': 'Цей постачальник DNS недоступний.',
      'editor.sin_confirmar': 'Підтвердьте збереження, перш ніж продовжити.',
      'editor.confirmacion_reforzada':
        'Схоже, цей файл містить секрети або належить сайту зі справжніми даними: для збереження підтвердьте додатковою перевіркою.',
      'editor.ruta_invalida': 'Недопустимий шлях до файлу.',
      'editor.no_existe': 'Файл не існує.',
      'editor.no_regular': 'Редагувати можна лише звичайні файли.',
      'editor.ruta_vetada':
        'Цей файл розташований у папці даних WolfCore Dev: його не можна відкрити чи зберегти з редактора.',
      'editor.archivo_env': 'Файлами .env керують через змінні проєкту, а не через редактор.',
      'editor.demasiado_grande': 'Файл завеликий для редактора (максимум {maximo}).',
      'editor.binario': 'Файл не є текстовим (він двійковий): тут його не можна редагувати.',
      'editor.codificacion':
        'Файл не в кодуванні UTF-8: редактор не відкриває його, щоб не пошкодити.',
      'editor.no_abierto':
        'Цей файл не було відкрито в редакторі (або його версія змінилася): відкрийте його знову.',
      'editor.eol_mixto':
        'У файлі змішані різні закінчення рядків: для збереження підтвердьте їх нормалізацію.',
      'editor.contenido_invalido': 'Вміст не є допустимим текстом.',
      'editor.huella_invalida': 'Відсутній відбиток відкритого файлу: відкрийте його знову.',
      'editor.archivo_cambiado':
        'Файл змінився поза редактором із моменту відкриття. Перезавантажте його або підтвердьте перезапис.',
      'editor.copia_fallo': 'Не вдалося створити резервну копію ({codigo}); нічого не збережено.',
      'editor.lectura_fallo': 'Не вдалося прочитати файл ({codigo}).',
      'editor.escritura_fallo': 'Не вдалося зберегти файл ({codigo}). Оригінал не чіпали.',
      'doctor.reparacion_tiempo':
        'Запит дозволу адміністратора не підтверджено вчасно: нічого не змінено.',
      'memoria.sin_confirmar': 'Підтвердьте дію в діалозі, перш ніж продовжити.',
      'memoria.modo_invalido': 'Такого рівня звільнення не існує.',
      'memoria.no_disponible':
        'Звільнення пам’яті тут недоступне або не змогло прочитати дані системи.',
      'conversor.ocupado': 'Одне перетворення вже виконується, інше очікує: зачекайте завершення.',
      'doctor.firewall_reglas_acotadas':
        'Правил для програм WolfCore Dev, обмежених локальною мережею: {cantidad} (лише приватний профіль, локальна підмережа та певні порти), як ті, що застосунок сам рекомендує для публікації сайту. Їх лише показано: звідси вони не видаляються.',
      'doctor.firewall_almacen_inseguro':
        'Захищеній копії правил не можна довіряти (права або вміст відрізняються від показаного): жодного правила не створено й не змінено.',
      'doctor.firewall_quitadas':
        'Раніше WolfCore Dev видалив правила брандмауера ({cantidad}) і зберіг копію: за потреби їх можна створити знову.',
      'doctor.firewall_parcial':
        'Частину правил видалено, а інші ні: вони змінилися після показу списку, не належали WolfCore Dev або Windows не дозволила їх видалити. Перевірте список.',
      'doctor.firewall_sin_cambios':
        'Жодного правила не змінено: вони більше не збігаються з показаними або їх не вдалося змінити.',
      'doctor.firewall_registro_fallido':
        'Не вдалося зберегти копію правил у захищеному розділі реєстру HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos: нічого не змінено.',
      'catalogo.paquete_invalido':
        'Завантажений пакет небезпечний (шляхи поза папкою, посилання або надмірний розмір).',
      'catalogo.extraccion_fallo': 'Не вдалося прочитати чи розпакувати завантажений пакет .7z.',
      'runtimes.falta_runtime':
        '{nombre} не встановлено для цього проєкту: встановіть його в розділі «Служби».',
      'runtimes.falta_jdk':
        'Для цього проєкту не встановлено JDK: встановіть Java в розділі «Служби».',
      'runtimes.instalacion_incompleta':
        'Установлення {nombre} неповне: перевстановіть його в розділі «Служби».',
      'procesos.escucha_publica':
        'Процес слухає {direccion}:{puerto} ({programa}) і відкритий для мережі. Його зупинено: слухати можна лише 127.0.0.1.',
      'procesos.escucha_publica_livereload':
        'Процес слухає {direccion}:{puerto} ({programa}) і відкритий для мережі. Його зупинено: слухати можна лише 127.0.0.1. Це LiveReload зі Spring DevTools: вимкніть його через spring.devtools.livereload.enabled=false.',
      'procesos.escucha_publica_inspector':
        'Процес слухає {direccion}:{puerto} ({programa}) і відкритий для мережі. Його зупинено: слухати можна лише 127.0.0.1. Це інспектор Node: використовуйте --inspect=127.0.0.1.',
    },
  },
  inicio: {
    tiles: {
      hostsSinRegistrar: (n: number) => {
        const m = n % 10;
        const c = n % 100;
        return m === 1 && c !== 11
          ? 'домен не внесено'
          : m >= 2 && m <= 4 && (c < 12 || c > 14)
            ? 'домени не внесено'
            : 'доменів не внесено';
      },
    },
    servicios: {
      irA: (nombre: string) => `Перейти до служби ${nombre}`,
    },
    tuneles: {
      irA: (nombre: string) => `Перейти до проєкту ${nombre}`,
    },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number) => `${estado} (процес ${pid})`,
    borrarDatos: {
      que: {
        meilisearch: 'усі індекси Meilisearch',
      },
    },
    sinParaEncenderTodo:
      'Нічого не очікує запуску: Nginx, PHP і бази даних ваших проєктів уже запущено або не встановлено. Інші служби вмикаються власною кнопкою «Увімкнути».',
    franjaExternos: {
      texto: 'Ви ще не встановили вебсервер або PHP. Зовнішні рушії виявлено автоматично.',
      accion: 'Встановити Nginx і PHP',
    },
    externos: {
      titulo: "Виявлено на вашому комп'ютері",
      ayuda: 'Ними керує інша програма; WolfCore Dev лише показує їх.',
    },
    ftp: {
      redLocalAyuda:
        "Коли вимкнено, підключитися можна лише з цього комп'ютера (127.0.0.1). Доступ кожного проєкту вмикається в розділі «Проєкти».",
      compartir: {
        enlace: 'Поділитися папкою або файлом…',
        ayuda:
          'FTP не публікується через тунель: він не зашифрований, а тунель передає лише HTTP. Щоб опублікувати щось в інтернеті, скористайтеся «Поділитися папкою або файлом» (HTTP, лише читання); FTP залишається в локальній мережі.',
      },
    },
    datosConexion: 'Дані підключення',
    avisoPanel:
      'Панель зберігає в цьому браузері ключ, який ви в неї вставите. Користуйтеся приватним вікном або очистіть дані сайту після роботи й не використовуйте її в спільному браузері.',
    abrirPanel: 'Відкрити веб-панель',
    grupos: {
      complementos: 'Додатки',
    },
    gruposAyuda: {
      complementos: 'Програми, що доповнюють ваші служби: FTP та засоби адміністрування баз даних.',
    },
  },
  bd: {
    pgvector: {
      ayuda:
        'pgvector дає змогу зберігати й шукати «вектори» (списки чисел, що передають зміст тексту чи зображення), що корисно для пошуку за допомогою ШІ. У PostgreSQL розширення вмикається окремо для кожної бази, бо кожна база має власні розширення.',
      variasBoton: 'Увімкнути в кількох базах',
      variasTitulo: 'Увімкнути pgvector у кількох базах',
      variasTexto:
        'Виберіть бази цього екземпляра, в яких потрібно створити розширення. Бази, що вже мають його, не зміняться.',
      truncado: 'Показано лише перші 200 баз: їх більше, ніж вміщує одна операція.',
      variasVacio: 'У цьому екземплярі ще немає баз.',
      seleccionarTodas: 'Вибрати всі',
      quitarSeleccion: 'Зняти вибір',
      yaLaTiene: 'Уже ввімкнено',
      datosReales: 'Реальні дані',
      variasConfirmarTitulo: 'Підтвердьте вмикання',
      variasConfirmarTexto: (n: number) =>
        `Розширення pgvector буде створено у вибраних базах (${n}). Жодні дані не видаляються і не змінюються.`,
      variasActivar: (n: number) => `Увімкнути у вибраних базах (${n})`,
      informeTitulo: 'Результат за базами',
      estados: {
        activada: 'Увімкнено',
        yaEstaba: 'Уже було ввімкнено',
        error: 'Помилка',
        quitada: 'Вилучено',
        requiereAviso: 'Не чіпали: реальні дані',
      },
      motivos: {
        dependencias: 'Розширення використовують об’єкти',
        sistema: 'Це системна база',
        nombreNoValido: 'Назва недійсна для WolfCore Dev (лише малі літери, цифри та підкреслення)',
        sinPgvector: 'pgvector не встановлено',
        noExiste: 'Бази більше не існує',
        permiso: 'У доступі відмовлено',
        conexion: 'З’єднання з PostgreSQL втрачено',
        enUso: 'Базу використовують',
        otro: 'PostgreSQL відхилив операцію',
      },
      realesTexto: (n: number) =>
        `Серед вибраних баз ${n} містять реальні дані, тому їх не чіпали. Якщо хочете ввімкнути pgvector і в них, підтвердьте це окремо. Розширення не видаляє дані, але краще мати свіжу резервну копію.`,
      realesBoton: 'Увімкнути й у базах із реальними даними',
      cerrar: 'Закрити',
      plantilla: {
        titulo: 'Нові бази',
        explicacion:
          'Створює розширення в template1 — шаблоні PostgreSQL: бази, створені пізніше, матимуть його; наявні не зміняться.',
        estadoSi: 'Увімкнено: нові бази матимуть pgvector',
        noSePudo: 'Не вдалося перевірити',
        estadoNo: 'Не ввімкнено: нові бази не матимуть pgvector',
        activar: 'Увімкнути й у нових базах',
        quitar: 'Прибрати з нових баз',
        confirmarActivarTitulo: 'Увімкнути pgvector у нових базах',
        confirmarActivarTexto:
          'Розширення буде створено в template1. Бази, які ви створите відтепер, матимуть його; наявні не зміняться. Прибрати його можна будь-коли.',
        confirmarQuitarTitulo: 'Прибрати pgvector з нових баз',
        confirmarQuitarTexto:
          'Розширення буде вилучено з template1. Нові бази більше не матимуть його; бази, що вже його використовують, не зміняться.',
        activadaOk: 'pgvector увімкнено в нових базах',
        quitadaOk: 'pgvector прибрано з нових баз',
        yaEstaba: 'Без змін: так уже було',
      },
      errorBases: 'Не вдалося прочитати стан баз',
    },
    dialogoConexion: {
      tituloServicio: 'Підключення до Meilisearch',
      notaMeilisearch:
        "Щоб використовувати його в проєкті: «Змінні (.env)» → «Додати блок» → Meilisearch. Показується попередній перегляд із замаскованим ключем, потрібне підтвердження. Ключ належить лише цьому комп'ютеру.",
    },
  },
  instalar: {
    catalogoFijo: 'Немає зв’язку: список із комплекту WolfCore Dev; нових версій може не бути.',
    catalogoCache: (h: number) =>
      h < 1
        ? 'Немає зв’язку: список збережено менш ніж 1 год тому; нових версій може не бути.'
        : `Немає зв’язку: список збережено ${h} год тому; нових версій може не бути.`,
    ngrokCuenta: {
      titulo: 'Підключення облікового запису ngrok',
      intro: 'Щоб відкривати тунелі, ngrok потрібен authtoken вашого облікового запису.',
      paso1: 'Увійдіть у панель ngrok і скопіюйте свій authtoken.',
      abrirPanel: 'Відкрити панель ngrok',
      paso2: 'Вставте його в це поле.',
      etiqueta: 'Authtoken ngrok',
      marcador: 'Вставте сюди authtoken',
      paso3: 'Збережіть його: на цьому комп’ютері він зберігається в зашифрованому вигляді.',
      guardar: 'Зберегти authtoken',
      borrar: 'Видалити authtoken',
      guardado: (f) => `Authtoken збережено (закінчується на ${f}).`,
      sinGuardar: 'Authtoken ще не збережено.',
      nota: 'WolfCore Dev передає його ngrok лише через змінну середовища NGROK_AUTHTOKEN процесу тунелю разом із власною конфігурацією у вашій папці даних. Він ніколи не записує нічого в ngrok.yml вашого користувача й не використовує командний рядок.',
    },
    servicios: {
      ngrok: { nombre: 'ngrok', detalle: 'Публічні тунелі з вашим обліковим записом (ngrok)' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Пошук для Laravel Scout (github.com/meilisearch)',
      },
    },
  },
  tunel: {
    tokenCambiar: 'Змінити',
    tokenGuardadoOk: "Токен збережено на цьому комп'ютері (зашифровано).",
    guardarSinToken: 'Токен відсутній: вставте його, щоб зберегти.',
    guardarSinCuenta: 'Підключіть обліковий запис Cloudflare, щоб зберегти.',
    sinAtar: 'Не прив’язано',
    sinAtarAyuda:
      'Не вдалося прив’язати цей тунель до закриття WolfCore Dev: якщо застосунок аварійно завершиться, він може залишитися відкритим. Під час наступного запуску його буде закрито автоматично.',
    ngrokAyuda:
      'Установіть ngrok у розділі «Служби» (офіційне завантаження з перевіреною контрольною сумою SHA-256) або скористайтеся тим, що вже є на цьому комп’ютері. Authtoken також зберігається там, у блоці «Підключення облікового запису ngrok». Глобальна конфігурація ngrok не змінюється.',
    sinConfianza: p12Uk.confianza.tunel,
  },
  tuneles: {
    compartido: {
      titulo: 'Тека або файл, до яких зараз відкрито доступ',
      dejar: 'Закрити доступ',
    },
    manuales: 'Ручні тунелі: тека й FTP…',
    manualesAyuda: 'Покроковий посібник із cloudflared і ngrok із попередженнями щодо FTP і TCP.',
    dominiosAyuda: 'Огляд доменів і субдоменів усіх ваших проєктів.',
    irAProyectos: 'Перейти до проєктів',
    compartir: {
      enlace: 'Поділитися папкою або файлом…',
      ayuda: 'Публікує папку або один файл (лише читання) без потреби в сайті.',
    },
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      'У процесу Reverb цього проєкту немає команди WolfCore Dev (інший хост, програма чи порт). Увімкнення замінить його стандартним, який слухає лише 127.0.0.1.',
    ayuda: 'Laravel WebSockets, лише на 127.0.0.1.',
    puerto: (p: number) => 'Порт {p}'.replace('{p}', String(p)),
    interruptor: (dominio: string) =>
      'Увімкнути чи вимкнути Reverb для {d}'.replace('{d}', dominio),
    activarTitulo: 'Увімкнути Reverb?',
    activarTexto: (dominio: string) =>
      'У {d} буде запущено команду «php artisan reverb:start», яка слухає лише 127.0.0.1 на вільному порту. Код проєкту виконується з його PHP.'.replace(
        '{d}',
        dominio,
      ),
    desactivarTitulo: 'Вимкнути Reverb?',
    desactivarTexto:
      'Процес зупиняється й видаляється з проєкту. Змінні REVERB_* у .env не чіпаються.',
    activar: 'Увімкнути',
    desactivar: 'Вимкнути',
    proponer: 'Запропонувати змінні REVERB_*',
    tituloError: 'Reverb',
    estados: {
      apagado: 'Зупинено',
      iniciando: 'Запускається',
      encendido: 'Працює',
      error: 'Збій',
    },
  },
  ftpSitio: {
    compartirNota:
      'FTP призначений лише для локальної мережі: він не публікується через тунель в інтернеті, бо передає пароль і файли без шифрування.',
    compartirIr: 'Поділитися папкою або файлом за тимчасовим посиланням',
  },
  ia: {
    plantillas: {
      abrirArchivo: 'Відкрити файл .json…',
      oPegar: 'Або вставте текст експортованого файлу:',
      guardadoArchivo: (n: number) => `Шаблони збережено у файл (${n}), без ключів.`,
      vistaPrevia: (n: number) => `Буде додано провайдерів: ${n}, без ключів:`,
      yaExiste: 'Провайдер із такою назвою вже є: дайте йому іншу, щоб імпортувати.',
      nuevoNombre: (nombre: string) => `Нова назва для «${nombre}»`,
      exportar: 'Експортувати шаблони',
      importar: 'Імпортувати шаблони',
      exportado: (n: number) => `Шаблони скопійовано (${n}), без ключів.`,
      titulo: 'Імпорт шаблонів провайдерів',
      pegar: 'Вставте сюди експортований текст',
      revisar: 'Перевірити',
      sinClaves:
        'Шаблони не містять ключів: кожен провайдер попросить свій. Якщо у файлі є щось підозріле (ключ, небезпечна адреса), його відхиляють повністю.',
      importarN: (n: number) => `Імпортувати: ${n}`,
      importado: (n: number) => `Імпортовано: ${n} (без ключів: додайте ключ кожному).`,
    },
    dialogo: {
      nombreObligatorio: 'Введіть назву постачальника.',
      urlInvalida:
        'Адреса має починатися з https://. Без шифрування допустимо лише http://127.0.0.1 (ваш комп’ютер), без користувача, пробілів і параметрів.',
      claveLarga: 'Ключ задовгий (не більше 512 символів): перевірте, що вставлено лише ключ.',
      claveMalFormada: 'Ключ не може містити пробілів, переносів рядка й літер з діакритикою.',
      avanzado: 'Додатково',
    },
    guia: {
      titulo: 'Короткий посібник: ШІ в хмарі',
      queEs:
        'Хмарний провайдер — це компанія, яка запускає моделі ШІ на своїх серверах. Ви користуєтеся ними через інтернет зі своїм обліковим записом, а не встановлюєте модель на цей комп’ютер.',
      apiKey:
        'API-ключ — це довгий пароль, який видає провайдер. WolfCore Dev зберігає його зашифрованим на цьому комп’ютері, ніколи не записує у файли конфігурації й більше не показує.',
      plantilla: 'Використати цей шаблон',
      openrouter:
        'Один обліковий запис і один ключ для багатьох моделей різних компаній; деякі безкоштовні. Зручно для спроб.',
      nvidia:
        'Каталог build.nvidia.com з інтерфейсом, сумісним з OpenAI (https://integrate.api.nvidia.com/v1). Ключ запитують на цьому сайті.',
      omniroute:
        'Шлюз, що працює на вашому комп’ютері (npm-пакет «omniroute», ліцензія MIT) і розподіляє запити між кількома провайдерами з однієї локальної адреси: http://127.0.0.1:20128/v1.',
      comprobando: 'Перевірка OmniRoute…',
      instalado: 'Встановлено (версія {version}).',
      instaladoSinVersion: 'Встановлено.',
      noInstalado:
        'Встановлення не знайдено. WolfCore Dev може встановити його замість вас цією командою:',
      comprobar: 'Перевірити знову',
      anadir: 'Додати OmniRoute як провайдера',
      anadido: 'OmniRoute уже є у вашому списку провайдерів.',
      anadidoOk:
        'OmniRoute додано. Бракує ключа доступу: створіть його в панелі OmniRoute і вставте під час редагування провайдера.',
      cuandoTitulo: 'Що мені підходить?',
      cuandoOpcion: 'Варіант',
      cuandoSi: 'Підходить, якщо…',
      cuandoLocalNombre: 'Локальні моделі',
      cuandoFilas: {
        gemini: 'ви хочете почати безкоштовно, без картки, з моделями Google (AI Studio).',
        groq: 'вам потрібен безкоштовний тариф для відкритих моделей на кшталт gpt-oss-120b.',
        openrouter:
          'ви хочете спробувати багато моделей різних компаній з одним акаунтом і одним ключем; ті, що з «:free», нічого не коштують.',
        mistral:
          'вам потрібні моделі Mistral і ви готові платити: API більше не має безкоштовного використання.',
        cerebras:
          'ви хочете спробувати велику відкриту модель на кшталт gpt-oss-120b з кредитом 5 USD; потрібен спосіб оплати.',
        huggingface:
          'ви вже користуєтеся Hugging Face і хочете його моделі з оплатою за використання або за рахунок щомісячних кредитів акаунта PRO.',
        cloudflare:
          'вам потрібна безкоштовна денна квота (10 000 нейронів на день) без передоплати.',
        nvidia: 'у вас уже є акаунт NVIDIA або потрібні її моделі; доступ для тестів безкоштовний.',
        omniroute:
          'ви використовуєте кількох провайдерів або безкоштовні квоти й хочете одну локальну адресу для всіх.',
        local:
          'ви не хочете, щоб щось залишало ваш комп’ютер, або вважаєте за краще не залежати від інтернету й квот: використовуйте Ollama або LM Studio на іншій вкладці.',
      },
      omni: {
        paso1: '1. Встановити',
        paso2: '2. Запустити',
        paso3: '3. Створити ключ у панелі',
        paso4: '4. Додати як провайдера',
        iniciar: 'Запустити OmniRoute',
        iniciarAyuda:
          'WolfCore Dev запускає його у фоні лише на 127.0.0.1 (не видно з інших комп’ютерів) і зупиняє, коли застосунок закривається.',
        arrancando: 'Запуск OmniRoute… Першого разу це може тривати до хвилини.',
        detener: 'Зупинити',
        gestionado: 'Працює: запущено WolfCore Dev на {host}:{puerto}.',
        ajeno:
          'На {host}:{puerto} щось відповідає, і це запустив не WolfCore Dev (звідси не зупинити). Якщо це ваш OmniRoute, переходьте до кроку 3.',
        terminal: 'Відкрити термінал із командою',
        comandoAyuda:
          'Або запустіть його самі в терміналі (кнопка вже прив’язує його до 127.0.0.1):',
        errorProceso:
          'OmniRoute зупинився під час запуску. Перегляньте останні рядки його журналу.',
        registro: 'Журнал OmniRoute (останні рядки)',
        sinAtar:
          'Не вдалося пов’язати його із закриттям WolfCore Dev: зупиніть його перед виходом.',
        panel: 'Відкрити панель OmniRoute',
        panelAyuda:
          'У панелі відкрийте «Endpoints», створіть API-ключ і скопіюйте його. Першого разу вона попросить створити пароль доступу.',
        clave: 'API-ключ OmniRoute',
        claveAyuda:
          'Обов’язково: вставте ключ, створений у панелі OmniRoute. Він зберігається в зашифрованому вигляді на цьому комп’ютері, як і інші ключі, і більше не показується.',
        anadirProbar: 'Додати й перевірити з’єднання',
        guardarProbar: 'Зберегти ключ і перевірити',
        sigueSinResponder: 'Перевірено: досі не відповідає на {host}:{puerto}.',
        responde: 'Перевірено: на {host}:{puerto} щось відповідає.',
        claveAuto:
          'Залиште поле порожнім, щоб використати ключ, створений WolfCore Dev, або вставте інший, створений у панелі. Він зберігається в зашифрованому вигляді й більше не показується.',
        claveWolf:
          'WolfCore Dev запустив його з обов’язковим ключем: створив власний ключ, зберігає його в зашифрованому вигляді на цьому комп’ютері й сам указує його в постачальника. Створювати інший у панелі не потрібно.',
        ajenoSinControl:
          'Він працює поза контролем WolfCore; якщо він не вимагає ключа, ним може скористатися будь-яка програма на вашому комп’ютері.',
      },
      documentacion: 'Документація',
    },
    pestanas: {
      etiqueta: 'Розділи ШІ',
      agentes: 'Агенти',
      nube: 'Хмара',
      local: 'Локальні моделі',
    },
    nube: {
      agregarAyuda:
        'Реєструє хмарний ШІ-сервіс із вашим власним ключем. Посібники вище відкривають цю саму форму вже заповненою; користуйтеся цією кнопкою для сервісу, якого в них немає.',
    },
  },
  iaProyecto: {
    hostPrivado:
      'Базовий URL вказує на комп’ютер у вашій локальній мережі або на адресу канального рівня: ваш ключ буде надіслано на цей комп’ютер. Підтвердьте, що він ваш і надійний.',
    pestanas: {
      uso: 'Використання',
      combos: 'Комбо',
      reglas: 'Правила',
    },
    reglas: {
      editarAyuda:
        'Тут можна змінювати решту файлу. Блок WolfCore Dev (між його мітками) редагувати не можна: він лишається як є. Зміни показуються, а перед записом зберігається копія з датою.',
      estadoExiste: (kb: string) => `Є · ${kb}`,
      estadoNuevo: 'Немає: буде створено під час збереження',
      guardarCambios: 'Зберегти зміни',
      editorEtiqueta: 'Вміст файлу',
      titulo: 'Правила ШІ для проєкту',
      proyecto: 'Проєкт',
      archivo: 'Файл',
      vistaPrevia: 'Показати попередній перегляд',
      cambios: 'Зміни',
      acciones: {
        borrar: 'Файл буде видалено: у ньому були лише правила WolfCore Dev.',
        crear: 'Файл буде створено разом із блоком.',
        agregar: 'Блок буде додано в кінець.',
        reemplazar: 'Наявний блок буде оновлено.',
        quitar: 'Блок буде вилучено.',
        sin_cambios: 'Змінювати нічого.',
      },
      copia: 'Перед записом зберігається копія поточного файлу з датою.',
      escribir: 'Записати в проєкт',
      quitar: 'Вилучити з проєкту',
      confirmarEscribir: (archivo: string) => `Записати правила в ${archivo}?`,
      confirmarQuitar: (archivo: string) => `Вилучити блок WolfCore Dev з ${archivo}?`,
      hecho: (archivo: string) => `Файл ${archivo} оновлено.`,
      hechoCopia: 'Копію попереднього файлу збережено.',
      sinProyectos: 'Проєктів поки немає.',
    },
    combos: {
      salud: {
        sinDatos: 'Не виміряно',
        sano: 'Відповідає добре',
        lento: 'Повільно',
        falla: 'Збої',
        medir: 'Виміряти',
        ayuda:
          'Вимірюється списком моделей (нічого вашого не надсилається) і тестами комбо; діє лише в цій сесії.',
      },
      titulo: 'ШІ-комбо',
      intro:
        'Комбо поєднує провайдера, модель і агента, а також резервних провайдерів на випадок збою основного. Воно застосовується до .env проєкту за один крок. Ключі не зберігаються в комбо й не записуються в .env: вони лишаються в зашифрованому сховищі.',
      nuevo: 'Нове комбо',
      vacio: 'Комбо поки немає.',
      sinProveedores: 'Спершу додайте провайдера на вкладці «Хмара».',
      sinModelo: 'модель провайдера',
      sinAgente: 'без агента',
      proveedorBorrado: 'Провайдера видалено',
      respaldosEtiqueta: 'Резервні',
      editar: 'Змінити',
      borrar: 'Видалити',
      aplicar: 'Застосувати до проєкту',
      probar: 'Перевірити ланцюжок',
      form: {
        estrategias: {
          prioridad: 'Пріоритет',
          rapida: 'Найшвидший',
          rotacion: 'Ротація',
        },
        estrategia: 'Стратегія',
        estrategiaAyuda:
          'Пріоритет: у заданому порядку. Найшвидший: починає з того, хто відповів швидше (вимірюється кнопкою «Виміряти» й тестами). Ротація: щоразу починає з іншого.',
        plazo: 'Чекати на кожного провайдера (секунд)',
        plazoAyuda:
          'Якщо провайдер завис і не відповів за цей час, пробується наступний (від 3 до 60).',
        tituloNuevo: 'Нове комбо',
        tituloEditar: 'Змінити комбо',
        nombre: 'Назва',
        proveedor: 'Провайдер',
        modelo: 'Модель',
        modeloAyuda: 'Порожньо: використовується модель провайдера.',
        agente: 'Агент',
        respaldos: 'Резервні провайдери',
        respaldosAyuda:
          'Їх пробують по черзі, якщо попередній не відповідає через квоту, баланс, тайм-аут або помилку. Одна спроба на провайдера.',
      },
      borrarTitulo: (nombre: string) => `Видалити комбо «${nombre}»?`,
      borrarTexto: 'Видаляється лише комбо; провайдери та їхні ключі не змінюються.',
      aplicarDialogo: {
        quitaClave:
          'Поточний блок ШІ в .env містить ключ, записаний через «Використати в проєкті». Застосування комбо видалить його з .env (він залишиться в копії з датою).',
        quitarClave: 'Видалити ключ із .env',
        titulo: (nombre: string) => `Застосувати «${nombre}»`,
        proyecto: 'Проєкт',
        bloque: 'Блок, який буде записано в .env',
        existeEnv: 'Файл .env уже існує: буде збережено копію з датою.',
        sinEnv: 'Файл .env буде створено.',
        conflictos: (claves: string) => `У .env уже задано ${claves} з іншим значенням.`,
        reemplazar: 'Замінити ці змінні',
        avisoClave: (proveedor: string) =>
          `Цей блок не записує ключ ${proveedor}. Якщо він потрібен проєкту, скористайтеся пунктом «Використати в проєкті» на вкладці «Хмара»: він запитає ваше підтвердження.`,
        escribir: 'Записати в .env',
        hecho: 'Файл .env оновлено.',
        hechoCopia: 'Копію попереднього .env збережено.',
      },
      prueba: {
        titulo: 'Тестове повідомлення',
        texto:
          'Ланцюжком провайдерів буде надіслано дуже коротке тестове повідомлення; воно витрачає токени вашого облікового запису. Нічого з вашого проєкту не надсилається.',
        enviar: 'Надіслати',
        respondio: (nombre: string) => `Відповів провайдер: ${nombre}.`,
        respondioRespaldo: (nombre: string) => `Відповів резервний провайдер: ${nombre}.`,
        fallo: 'Жоден провайдер не відповів.',
        intentos: {
          ok: 'відповів',
          limite: 'квоту вичерпано',
          sin_saldo: 'баланс вичерпано',
          plazo: 'не відповів вчасно',
          sin_red: 'немає з’єднання',
          error: 'помилка сервера',
          sin_clave: 'ключ не збережено',
          sin_modelo: 'немає моделі',
          tope: 'досягнуто ліміт часу',
        },
      },
    },
  },
  iaLocal: {
    progreso: {
      quedan: (t) => `залишилось ${t}`,
      resumenTiempos: (total, manifiesto, descarga, verificacion, guardado) =>
        `Тривало ${total}: маніфест ${manifiesto}, завантаження ${descarga}, перевірка ${verificacion}, запис ${guardado}.`,
    },
    compat: {
      capacidades: {
        vision: 'Зір',
        herramientas: 'Інструменти',
        razonamiento: 'Міркування',
        codigo: 'Код',
        embeddings: 'Ембединги',
        contextoLargo: 'Довгий контекст',
        aviso:
          'Можливості беруться з таблиці відомих моделей; модель, якої в ній немає, їх не показує.',
      },
      etiquetas: {
        recomendado: 'Рекомендовано',
        liviano: 'Легка',
        equilibrado: 'Збалансована',
        pesado: 'Важка',
        dificil: 'Важко для цього комп’ютера',
      },
      sugerenciaVram: 'Для вашого комп’ютера: моделі до ≈{b}B, що вміщуються в пам’ять відеокарти.',
      sugerenciaRam: 'Для вашого комп’ютера: моделі до ≈{b}B, що працюють в оперативній пам’яті.',
      sugerenciaPequena: 'Для вашого комп’ютера: лише дуже малі моделі (менше 1B).',
      sugerenciaDesconocida:
        'Не вдалося прочитати обладнання вашого комп’ютера, тому рекомендації немає.',
      aviso: 'Це лише орієнтир: ви можете завантажити будь-яку модель.',
      comprobando: 'Перевіряємо ваш комп’ютер…',
      niveles: {
        recomendado: 'Рекомендовано',
        lento: 'Може працювати повільно',
        'no-cabe': 'Не вміщується',
        desconocido: 'Немає даних',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          'Вільно вміщується в пам’ять відеокарти (потрібно ≈{necesario} із {disponible}).',
        'justo-vram':
          'Вміщується у відеокарту, але впритул (потрібно ≈{necesario} із {disponible}).',
        'solo-ram':
          'Не вміщується у відеокарту й працюватиме в оперативній пам’яті (потрібно ≈{necesario} із {disponible} доступних): повільніше.',
        'cabe-ram':
          'Вільно вміщується в оперативну пам’ять (потрібно ≈{necesario} із {disponible} доступних).',
        'ram-justo':
          'Вміщується в оперативну пам’ять, але впритул (потрібно ≈{necesario} із {disponible} доступних): може працювати повільно.',
        'cpu-limite':
          'Вміщується в оперативну пам’ять із запасом (потрібно ≈{necesario} із {disponible} доступних), але без придатної відеокарти процесор рахує повільно: може працювати повільно.',
        'sin-memoria':
          'Потрібно ≈{necesario} пам’яті, а на вашому комп’ютері доступно ≈{disponible}.',
        'sin-disco':
          'На диску недостатньо вільного місця для завантаження (залишилось {disponible}).',
        'tamano-desconocido':
          'Не вдалося дізнатися розмір моделі (немає з’єднання з реєстром Ollama).',
        'equipo-desconocido': 'Не вдалося прочитати обсяг пам’яті вашого комп’ютера.',
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: 'Відповідні моделі',
      sinCoincidencias:
        'Відповідних відомих моделей немає: ви можете ввести точну назву з ollama.com/library.',
      confirmarTexto:
        'Завантаження можна скасувати будь-коли; те, що вже завантажено, буде видалено.',
      tamano: (t: string) => `Розмір завантаження: ${t}.`,
      tamanoDesconocido:
        "Не вдалося визначити розмір (немає зв'язку з реєстром Ollama). Моделі зазвичай займають від 1 до понад 40 ГБ.",
      libre: (l: string) => `Вільне місце на диску моделей: ${l}.`,
      libreDesconocido: 'Не вдалося виміряти вільне місце на диску.',
      sinEspacio: (t: string, l: string) =>
        `Недостатньо місця: модель займає ${t}, а вільно лише ${l}. Звільніть місце або виберіть меншу модель.`,
    },
  },
  proyectos: {
    github: {
      comprobando: 'Перевірка з’єднання з GitHub…',
    },
    asistente: {
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    tarjeta: {
      abrirBaseAdminer: (base: string) => `Відкрити «${base}» в Adminer`,
      opcionPgAdmin: 'Відкрити в pgAdmin',
      verEnBases: 'Показати в «Базах даних»',
      conectarRedis: 'Підключити Redis',
      redisYaConectado: (url: string) => `.env уже використовує ${url}.`,
      redisDistintaTitulo: 'REDIS_URL уже має інше значення',
      redisDistintaTexto: (url: string) =>
        `Його буде замінено в тому ж рядку на ${url}. Спершу ви побачите попередній перегляд, і буде збережено копію .env.`,
      redisDistintaConfirmar: 'Переглянути зміну',
    },
  },
  panel: {
    actividadDisco: {
      titulo: 'Диск',
      unidad: 'Вибір диска',
      activo: 'Активність',
      ayudaActivo: 'Активний час: частка часу, коли диск читав або записував дані.',
      lectura: 'Читання',
      escritura: 'Запис',
      tipo: 'Тип',
      tipoAyuda:
        'Тип накопичувача і спосіб підключення. Windows не повідомляє форм-фактор (M.2 або 2,5"); SSD NVMe майже завжди M.2.',
      noDisponible: 'Активність диска недоступна в цій системі.',
      graficaActivo: (unidad: string, valor: string) =>
        `Графік активного часу диска ${unidad} за останні 5 хвилин; зараз ${valor}`,
      graficaTransferencia: (unidad: string, lectura: string, escritura: string) =>
        `Графік читання й запису диска ${unidad} за останні 5 хвилин; читання ${lectura}, запис ${escritura}`,
    },
    insignias: {
      memoriaAlta: "Багато пам'яті",
    },
    discos: {
      salud: 'Стан диска',
      titulo: 'Місце на дисках',
      leyendo: 'Читання дисків…',
      sistema: 'Система',
      datos: 'Дані WolfCore',
      ambos: 'Система й дані WolfCore',
      libre: (unidad: string, libre: string, pct: number) => `${unidad} вільно ${libre} (${pct} %)`,
      poco: 'Мало вільного місця',
      casiLleno: 'Місце майже закінчилося',
      liberar: 'Звільнити місце',
      versiones: 'Видалити невикористовувані версії',
      temporales: 'Очистити тимчасові файли й кеші WolfCore',
      ocupaMas: 'Подивитися, що займає найбільше місця',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `${servicio} уже запущено поза WolfCore Dev (${programa}). Ви можете користуватися ним як є або закрити його, щоб ним керував WolfCore Dev.`,
      grupo: (n: number) => `Виявлено проблеми (${n})`,
      verTodos: (n: number) => `Показати всі (${n})`,
      verMenos: 'Показати менше',
      masAcciones: 'Інші дії',
    },
    procesos: {
      resto: 'Інші служби',
    },
  },
  captura: {
    copiarTexto: 'Скопіювати текст зі знімка (зображення в текст, на цьому комп’ютері)',
    textoCopiado: (n: number) => `Текст скопійовано (${n} симв.)`,
    textoSinMotor: 'Розпізнавання зображень недоступне.',
    textoSinIdioma:
      'Встановіть мову в Інструменти › Зображення в текст, щоб читати текст зі знімка.',
    textoVacio: 'На знімку текст не знайдено.',
    errorTexto: 'Не вдалося прочитати текст зі знімка.',
    grabacion: {
      errores: {
        permiso:
          'Система не дозволила запис. Надайте дозвіл на запис екрана (або мікрофона) й повторіть спробу.',
        sin_fuente: 'Вибраного екрана або вікна вже немає. Оновіть список і виберіть інше.',
        codec: 'Цей комп’ютер не може кодувати відео WebM.',
        escritura: 'Не вдалося записати відео на диск. Перевірте вільне місце.',
        otro: 'Запис зупинено через помилку. Записане до цього моменту збережено, якщо це було можливо.',
      },
      calidades: {
        baja: 'Низька',
        media: 'Середня',
        alta: 'Висока',
      },
      ayuda:
        'Записуйте весь екран, вікно або область у відео WebM або MP4. Усе відбувається на цьому комп’ютері: нічого не надсилається до жодного сервісу. Без вашого підтвердження запис не починається.',
      noDisponible: 'Цей комп’ютер зараз не дозволяє записувати екран.',
      queGrabar: 'Що записувати',
      pantalla: 'Весь екран',
      ventana: 'Вікно',
      area: 'Область',
      actualizarLista: 'Оновити список',
      sinPantallas: 'Екранів не знайдено.',
      sinVentanas: 'Немає відкритих вікон для запису.',
      elegirArea: 'Вибрати область…',
      otraArea: 'Вибрати іншу область…',
      areaAyuda: 'Перетягніть на екрані, щоб позначити прямокутник для запису.',
      areaElegida: (ancho, alto) => `Вибрана область: ${ancho}×${alto} px`,
      opciones: 'Параметри',
      audioSistema: 'Звук системи',
      audioSoloWindows: 'Звук системи можна записувати лише у Windows.',
      microfono: 'Мікрофон',
      microfonoDispositivo: 'Пристрій мікрофона',
      microfonoPredeterminado: 'Типовий у системі',
      buscarMicrofonos: 'Знайти мікрофони',
      microfonoAyuda: 'Пошук на мить вмикає мікрофон, щоб прочитати назви; нічого не записується.',
      fps: 'Кадрів за секунду',
      calidad: 'Якість',
      cuentaAtras: 'Зворотний відлік 3 секунди',
      excluirWolf: 'Приховати WolfCore із запису',
      excluirAyuda:
        'Вікна WolfCore (і плаваючий індикатор) не потраплять у відео. Ви їх і далі бачите.',
      atajoDetener: 'Скорочення для зупинки',
      pulseAtajo: 'Натисніть клавіші…',
      cambiar: 'Змінити',
      atajoAyuda: 'Скорочення зареєстровано лише під час запису; після нього воно звільняється.',
      topeDuracion: 'Максимальна тривалість',
      minutos: 'хв',
      topeTamano: 'Максимальний розмір',
      privacidad:
        'Буде записано все, що з’явиться на вибраному екрані, зокрема паролі, повідомлення та сповіщення. Закрийте зайве до початку запису.',
      iniciar: 'Почати запис…',
      formatoNota:
        'Зберігається у WebM (VP9 або VP8 зі звуком Opus). Для перетворення на MP4 потрібен ffmpeg, якого ще немає в каталозі WolfCore Dev, тому нічого не перетворюється й не завантажується.',
      alternativaTitulo: 'Альтернатива: засіб запису вашої системи',
      confirmarTitulo: 'Почати запис?',
      confirmarTexto:
        'Перевірте, що буде записано. Запис почнеться лише після натискання «Почати запис».',
      si: 'Так',
      no: 'Ні',
      confirmarDetener: 'Як зупинити',
      confirmarDetenerValor: (atajo) => `Кнопка «Зупинити» на індикаторі або ${atajo}`,
      confirmarLimite: 'Зупиняється сама при',
      confirmarLimiteValor: (minutos, mb) => `${minutos} хв або ${mb} МБ`,
      empezar: 'Почати запис',
      cancelar: 'Скасувати',
      enCursoTitulo: 'Триває запис',
      grabando: 'Запис',
      enPausa: 'Пауза',
      guardando: 'Збереження…',
      preparando: 'Підготовка…',
      pausar: 'Пауза',
      reanudar: 'Продовжити',
      detener: 'Зупинити',
      cercaDuracion: 'Незабаром буде досягнуто межі тривалості: запис зупиниться сам.',
      cercaTamano: 'Незабаром буде досягнуто межі розміру: запис зупиниться сам.',
      atajoEnCurso: (atajo) => `Скорочення для зупинки: ${atajo}`,
      atajoOcupado: 'Скорочення використовує інша програма; скористайтеся кнопкою «Зупинити».',
      terminadaTitulo: 'Запис завершено',
      recuperadaTitulo: 'Запис, відновлений з попереднього сеансу',
      guardadaEn: 'Збережено в',
      sinGuardar: 'Ще не збережено: перебуває в тимчасовій папці.',
      verVista: 'Відкрити перегляд',
      guardar: 'Зберегти як…',
      descartar: 'Видалити',
      nueva: 'Новий запис',
    },
    guiaArea: 'Перетягніть, щоб вибрати область запису. Esc скасовує.',
    guiaTexto: 'Перетягніть, щоб вибрати область, текст якої потрібно прочитати. Esc — скасувати.',
    errorArea: 'Ця область надто мала. Виберіть іншу.',
    realce: {
      titulo: 'Виділення тексту',
      ninguno: 'Немає',
      contorno: 'Контур',
      sombra: 'Тінь',
    },
    barra: 'Інструменти малювання',
    herramientas: {
      recuadro: 'Рамка',
      flecha: 'Стрілка',
      linea: 'Лінія',
      resaltador: 'Маркер',
      texto: 'Текст',
      pixelar: 'Пікселізація',
      pixelarAyuda: 'Пікселізація (не захищає конфіденційні дані: використовуйте «Приховати»)',
      ocultar: 'Приховати',
      ocultarAyuda: 'Приховати суцільною заливкою (рекомендовано для конфіденційних даних)',
    },
    deshacer: 'Скасувати',
    rehacer: 'Повторити',
    copiar: 'Копіювати',
    copiarAyuda:
      'Копіювати в буфер обміну. Буфер обміну Windows може зберегти це в історії або синхронізувати з іншими пристроями.',
    guardar: 'Зберегти…',
    alConversor: 'Надіслати до конвертера зображень',
    cerrar: 'Скасувати (Esc)',
    nuevaSeleccion: 'Нове виділення',
    color: 'Колір',
    grosor: 'Товщина',
    formato: 'Формат',
    cargando: 'Підготовка знімка…',
    guiaRegion: 'Перетягніть, щоб вибрати область. Esc — скасування.',
    guiaVentana: 'Виберіть вікно для захоплення. Esc — скасування.',
    sinVentanas: 'Немає вікон, які можна захопити.',
    textoPlaceholder: 'Введіть текст і натисніть Enter',
    copiada: 'Скопійовано в буфер обміну',
    guardada: (archivo: string) => `Збережено в ${archivo}`,
    errorCargar: 'Не вдалося відкрити знімок.',
    errorCopiar: 'Не вдалося скопіювати зображення.',
    errorGuardar: 'Не вдалося зберегти зображення.',
    errorConversor: 'Не вдалося надіслати зображення до конвертера.',
    errorVentana: 'Не вдалося захопити це вікно.',
    dimensiones: (ancho: number, alto: number) => `${ancho}×${alto} пікс.`,
    panel: {
      cuentaPantalla: (segundos: number): string =>
        `Через ${segundos} с буде знято ВЕСЬ екран разом з усім, що буде видно (зокрема інші програми).`,
      pestanas: 'Знімок або запис',
      pestanaCaptura: 'Знімок',
      pestanaGrabacion: 'Запис',
      ayuda:
        "Усе відбувається на цьому комп'ютері: знімок не завантажується в жоден сервіс і не зберігається на диск, доки Ви його не збережете. Вікна WolfCore Dev на мить ховаються, щоб не потрапити на зображення.",
      region: 'Область',
      regionAyuda: 'Перетягніть по екрану, щоб вибрати область.',
      ventana: 'Вікно',
      ventanaAyuda: 'Виберіть одне з відкритих вікон.',
      pantalla: 'Весь екран',
      pantallaAyuda: 'Екран, на якому розташований курсор.',
      atajoActivo: (atajo: string) => `Глобальне поєднання клавіш активне: ${atajo} (область).`,
      atajoInactivo: 'Глобального поєднання клавіш немає. Увімкніть його в налаштуваннях.',
      noDisponible: "Захоплення екрана недоступне на цьому комп'ютері.",
      permisoDenegado:
        'Немає дозволу на запис екрана. Увімкніть його для WolfCore Dev у налаштуваннях системи.',
      ocupada: 'Захоплення вже виконується.',
    },
    ajustes: {
      titulo: 'Захоплення екрана',
      descripcion:
        'Область, вікно або весь екран зі швидким редактором. Усе працює локально: нічого не завантажується й не зберігається, доки Ви не вирішите.',
      activar: 'Глобальне поєднання клавіш',
      activarAyuda:
        'За замовчуванням вимкнено. Після ввімкнення воно реєструється, лише якщо його не використовує інша програма, і звільняється під час закриття WolfCore Dev.',
      atajo: 'Поєднання',
      grabar: 'Змінити',
      grabando: 'Натисніть поєднання клавіш…',
      grabandoAyuda:
        'Використовуйте Ctrl або Super з іншим модифікатором (наприклад, Ctrl+Alt+Shift) і літерою, цифрою чи клавішею F. Уникайте поширених поєднань, як-от Ctrl+C.',
      formato: 'Формат під час збереження',
      activado: (atajo: string) => `Поєднання ${atajo} увімкнено.`,
      desactivado: 'Поєднання вимкнено.',
      ocupado: (atajo: string) =>
        `Поєднання ${atajo} уже використовує інша програма, нічого не змінено. Спробуйте інше поєднання.`,
      ocupadoInicio:
        'Збережене поєднання вже використовує інша програма, і його не зареєстровано. Виберіть інше поєднання.',
      sinPermiso:
        'У macOS потрібен дозвіл на запис екрана; його запросять під час першого захоплення.',
      formatoGuardado: 'Формат збережено.',
    },
  },
  ajustes: {
    telegram: {
      activoAyudaConectado:
        'Увімкнено: WolfCore Dev підключений до Telegram. Він лише звертається до Telegram і не відкриває порти.',
      activoAyudaSinConexion: "Увімкнено, але з'єднання з Telegram ще немає.",
      vinculoTitulo: 'Прив’язаний чат',
      vinculoAyuda:
        'Ботом може користуватися лише один приватний чат. Надішліть боту /start зі свого облікового запису Telegram: чат з’явиться тут для схвалення. Доки ви нікого не схвалите, бот нічого не робить.',
      esperando: 'Очікуємо, поки хтось надішле боту /start…',
      pendientesTitulo: 'Чати, що надіслали /start',
      sinUsuario: 'без @імені',
      aprobar: 'Схвалити',
      descartar: 'Відхилити',
      aprobarTitulo: 'Прив’язати цей чат?',
      aprobarTexto:
        '{nombre} ({usuario}, id {id}) зможе бачити стан служб, вмикати й вимикати їх (з підтвердженням) і ставити запитання Zen-Pas. Схвалюйте, лише якщо це ви.',
      aprobarConfirmar: 'Так, це мій чат',
      vinculado: 'Прив’язано до {nombre} ({usuario}, id {id}).',
      desvincular: 'Відв’язати',
      desvincularTitulo: 'Відв’язати цей чат?',
      desvincularTexto:
        'Бот перестане відповідати цьому чату та надсилати йому сповіщення. Пізніше можна буде прив’язати інший чат.',
      desvincularConfirmar: 'Відв’язати',
      avisosTitulo: 'Сповіщення, що надсилаються в Telegram',
      avisosAyuda:
        'Ті самі, що й у дзвіночку, лише позначені. Не частіше одного на хвилину одного типу й 20 на годину; у тексті ніколи немає шляхів чи ключів.',
      iaTitulo: 'Запитання до Zen-Pas',
      iaAyuda:
        'На довільний текст у чаті відповідає Zen-Pas — з тими самими правилами й захистом секретів.',
      iaModelo: 'Модель для відповідей',
      iaLocal: 'Локальна модель (Ollama)',
      iaNube:
        'Ця модель працює в хмарі: текст ваших запитань залишить комп’ютер. Бот попередить уперше й дочекається вашого «Так».',
      iaNubeAceptada: 'Ви вже прийняли це попередження для цієї моделі.',
      ignorados: 'Проігноровано повідомлень з інших чатів: {n}',
      registroTitulo: 'Локальний журнал',
      registroAyuda:
        'Отримане й надіслане в прив’язаному чаті, без токена й ключів. Зберігається лише на цьому комп’ютері.',
      registroVacio: 'Поки що нічого немає.',
      registroBorrar: 'Очистити журнал',
      sentidoRecibido: 'Отримано',
      sentidoEnviado: 'Надіслано',
      sentidoSistema: 'Система',
      errorGuardar: 'Не вдалося зберегти зміну Telegram',
      titulo: 'Telegram',
      descripcion:
        'Отримуйте сповіщення WolfCore Dev на телефон і керуйте службами з приватного чату. Порти не відкриваються: застосунок лише підключається до Telegram.',
      estadoConectado: 'Підключено',
      estadoDesconectado: 'Відключено',
      estadoError: 'Помилка',
      estadoSinConfigurar: 'Не налаштовано',
      pasosTitulo: 'Як створити бота (лише раз)',
      paso1: '1. У Telegram знайдіть @BotFather (він має синю позначку) і надішліть йому /newbot.',
      paso2:
        '2. Виберіть ім’я бота, а потім ім’я користувача, що закінчується на «bot», наприклад my_wolfcore_bot.',
      paso3:
        '3. @BotFather відповість токеном — рядком на кшталт 123456789:AAH… Скопіюйте його. Хто має токен, той керує ботом: нікому його не передавайте.',
      paso4:
        '4. Вставте його нижче й натисніть «Зберегти й перевірити». Він зберігається на цьому комп’ютері в зашифрованому вигляді й більше не показується.',
      tokenEtiqueta: 'Токен бота',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato: 'Не схоже на токен Telegram: цифри, двокрапка й літери, без пробілів.',
      guardarProbar: 'Зберегти й перевірити',
      cambiar: 'Змінити',
      probar: 'Перевірити',
      quitar: 'Видалити токен',
      cancelar: 'Скасувати',
      tokenGuardado: 'Токен збережено (зашифровано)',
      botEs: 'Ваш бот — @{usuario}.',
      abrirBot: 'Відкрийте t.me/{usuario} у Telegram і надішліть /start.',
      probarOk: 'Telegram відповів: бот @{usuario} працює.',
      quitarTitulo: 'Видалити токен Telegram?',
      quitarTexto:
        'Зашифрований токен буде видалено, чат відв’язано, а бот перестане працювати. Щоб знову ним користуватися, потрібно буде вставити токен заново.',
      quitarConfirmar: 'Видалити токен',
      activo: 'Telegram увімкнено',
      activoAyuda: 'Вимкнено — WolfCore Dev не підключається до Telegram.',
    },
    herramientas: {
      pathAbrirVariables: 'Відкрити змінні середовища',
    },
    indiceAria: 'Розділи налаштувань',
    avisos: {
      tipos: {
        'salud-disco': 'Сповіщення про стан диска',
        'copia-seguridad': 'Сповіщення про резервні копії',
        github: githubUk.tipoAviso,
      },
    },
  },
  avisos: {
    verSaludDiscos: 'Переглянути стан дисків',
    hacerRespaldo: 'Зробити резервну копію',
  },
  herramientas: {
    diff: {
      vacio: 'Введіть або завантажте текст для порівняння.',
    },
    analizadorUrl: {
      copiarConClave: 'Копіювати (з паролем)',
      copiarSinClave: 'Копіювати без пароля',
      avisoSinTls:
        'Використовується схема без шифрування (http, ws або ftp): усе, що йде мережею, можна прочитати й змінити.',
      avisoCredenciales:
        'URL містить ім’я користувача або пароль. Не діліться ним і не залишайте на видноті: будь-хто, хто його побачить, зможе ними скористатися.',
      avisoHomografo:
        'Ім’я змішує алфавіти або використовує літери, схожі на латинські ({etiquetas}): це може бути омограф, що видає себе за інший сайт.',
      avisoRastreo: 'Схоже на посилання з відстеженням: {claves}.',
      avisoEsquema: 'Схеми не було: прийнято https://.',
      quitarRastreo: 'Прибрати відстеження',
      resultado: 'Підсумковий URL',
      componente: 'Кодування чи декодування компонента',
      componenteAyuda:
        'Зручно для значення параметра або сегмента шляху (відсоткове кодування: пробіл = %20).',
      codificar: 'Кодувати',
      decodificar: 'Декодувати',
      decodificarMal: 'Недійсна послідовність %: декодувати неможливо.',
      ayuda:
        'Вставте URL, щоб побачити його по частинах, змінити параметри та виявити відстеження чи підозрілі посилання. Усе відбувається на цьому комп’ютері: жодних мережевих запитів не надсилається.',
      entrada: 'URL для аналізу',
      limpiar: 'Очистити',
      invalida: 'Це не схоже на дійсний URL.',
      larga: 'URL задовгий (максимум {maximo} символів).',
      esquema: 'Схема',
      usuario: 'Користувач',
      clave: 'Пароль',
      host: 'Хост',
      hostUnicode: 'В Юнікоді',
      puerto: 'Порт',
      puertoDefecto: '{puerto} (типовий для схеми)',
      ninguno: '(немає)',
      ruta: 'Шлях',
      segmentos: 'Сегменти (декодовані)',
      fragmento: 'Фрагмент',
      parametros: 'Параметри запиту',
      colClave: 'Ключ',
      colValor: 'Значення',
      anadir: 'Додати параметр',
      quitar: 'Видалити параметр {clave}',
    },
    areaJuego: {
      abrirArchivo: 'Відкрити файл…',
      guardarArchivo: 'Зберегти як…',
      guardado: 'Збережено: {archivo}.',
      salida: 'Стандартний вивід',
      salidaError: 'Вивід помилок',
      sinSalida: '(порожньо)',
      truncada: 'Обрізано до {tope}: виводу більше, ніж показано.',
      codigoSalida: 'Код завершення',
      tiempo: 'Час',
      finPlazo: 'Зупинено після перевищення ліміту {segundos} с.',
      finDetenido: 'Зупинено до завершення.',
      senal: 'Завершено сигналом {senal}.',
      vacio: 'Напишіть код для запуску.',
      editorAria: 'Код фрагмента',
      ayuda:
        'Напишіть фрагмент, виберіть мову й натисніть «Запустити». Зручно для практики та перевірки знань без створення проєкту.',
      aviso:
        'Код виконується на ВАШОМУ комп’ютері з вашими правами: він може читати, змінювати чи видаляти ваші файли й користуватися мережею. Це не ізольоване середовище (не пісочниця). Запускайте лише зрозумілий вам код.',
      nota: 'Кожен запуск використовує власну тимчасову папку, що видаляється після завершення, мінімальне середовище (без змінних і ключів WolfCore Dev), і одночасно виконується лише один фрагмент.',
      lenguaje: 'Мова',
      version: 'Версія',
      predeterminada: '{version} (типова)',
      sinRuntime: 'Жодної версії {lenguaje} не встановлено.',
      irVersiones: 'Перейти до версій',
      ejecutar: 'Запустити',
      ejecutando: 'Виконується…',
      detener: 'Зупинити',
      atajo: 'Ctrl+Enter — запустити',
      plazo: 'Ліміт часу (секунди)',
      entrada: 'Стандартне введення (необов’язково)',
      entradaAyuda: 'Текст, який програма отримує через стандартне введення.',
      ejemplo: 'Приклад',
      ejemploHola: 'Привіт, світе',
      ejemploBucle: 'Цикл',
      ejemploFuncion: 'Функція',
      modos: 'Режим пісочниці',
      modoEditor: 'Редактор',
      modoRetos: 'Завдання',
      retos: {
        titulo: 'Навчальні завдання',
        intro:
          'Короткі запитання для практики: виберіть відповідь і прочитайте пояснення. Нічого не запускається, інтернет не використовується.',
        lenguaje: 'Мова',
        nivel: 'Рівень',
        niveles: {
          todos: 'Усі',
          facil: 'Легкий',
          medio: 'Середній',
          dificil: 'Складний',
        },
        tipos: {
          imprime: 'Що виведе код?',
          completa: 'Заповніть пропуск (___)',
          error: 'У якому рядку помилка?',
          orden: 'Виберіть правильну команду',
        },
        puntos: 'Бали',
        racha: 'Серія',
        aciertos: 'Правильно',
        record: 'Рекорд',
        recordValor: (puntos, racha) => `${puntos} б. · серія ${racha}`,
        progreso: (n, total) => `Завдання ${n} з ${total}`,
        tabla: (nombre) => `Таблиця ${nombre}`,
        debeImprimir: 'Має вивести:',
        linea: (numero) => `Рядок ${numero}`,
        sinFilas: '(немає рядків)',
        correcto: (puntos) => `Правильно! +${puntos} б.`,
        incorrecto: (respuesta) => `Не те. Правильна відповідь: ${respuesta}`,
        siguiente: 'Наступне завдання',
        terminado: (n, total, puntos) =>
          `Раунд завершено: правильно ${n} з ${total}, балів: ${puntos}.`,
        otraVez: 'Ще раз',
        nota: 'Рекорд зберігається лише на цьому комп’ютері. Пояснення — іспанською та англійською.',
      },
    },
    vozATexto: {
      ayuda:
        'Розшифруйте аудіо або власний голос за допомогою whisper.cpp. Усе відбувається на цьому комп’ютері: аудіо й текст його не залишають.',
      avisoTiempo:
        'Без сумісної відеокарти розшифрування використовує процесор і може тривати в кілька разів довше за аудіо, особливо з малою моделлю. Мінімальна модель набагато швидша, але частіше помиляється.',
      fuente: 'Аудіо для розшифрування',
      zona: 'Перетягніть або виберіть аудіофайл',
      formatos:
        'Підтримуються: {formatos}. M4A, AAC і відео потрібно спершу конвертувати: у цій версії немає аудіоконвертера.',
      elegir: 'Вибрати аудіо…',
      cambiar: 'Змінити…',
      indicador: '● ЗАПИС: мікрофон увімкнено',
      grabacionLista: 'Запис готовий ({t}). Натисніть «Розшифрувати».',
      sinMicrofono:
        'Не вдалося використати мікрофон. Переконайтеся, що Windows дозволяє доступ у Параметри › Конфіденційність › Мікрофон і що мікрофон підключено.',
      muyCorta: 'Запис надто короткий: утримуйте кнопку, поки говорите.',
      modelo: 'Модель',
      idioma: 'Мова аудіо',
      automatico: 'Визначати автоматично',
      sinMotor: 'Щоб розшифрувати, спершу встановіть програму й хоча б одну модель.',
      transcribir: 'Розшифрувати',
      transcribiendo: 'Розшифровування…',
      resultado: 'Розшифрований текст (можна виправити)',
      vacio: 'В аудіо мовлення не виявлено.',
      info: 'Тривало {segundos} с',
      detectado: 'Виявлена мова: {idioma}',
      copiar: 'Копіювати',
      copiado: 'Текст скопійовано.',
      guardarTxt: 'Зберегти як .txt…',
      guardarSrt: 'Зберегти субтитри .srt…',
      guardado: 'Збережено в {ruta}.',
      motorTitulo: 'Програма whisper.cpp',
      motorBloqueado:
        'Ця програма не має перевірюваної офіційної контрольної суми, тому її не встановлюють.',
      modelosTitulo: 'Моделі: встановіть хоча б одну',
      modelosAyuda:
        'Мінімальна модель найшвидша й найчастіше помиляється; мала точніша, але більша й повільніша. Кожна модель завантажується лише за вашим запитом.',
      primeroPrograma: 'Щоб користуватися моделями, спершу встановіть програму whisper.cpp.',
      descripciones: {
        tiny: 'Мінімальна: найшвидша, для коротких нотаток і скромних комп’ютерів.',
        base: 'Базова: баланс швидкості й точності на щодень.',
        small: 'Мала: точніша, для довгих диктувань і кількох мов.',
        'medium-q5_0': 'Середня: дуже точна за меншого обсягу пам’яті (стиснута).',
        'large-v3-turbo-q5_0':
          'Турбо стиснута: майже точність великої моделі; для комп’ютерів із 16 ГБ ОЗП і більше.',
        'large-v3-turbo': 'Турбо повна: максимальна точність; важка й потребує більше пам’яті.',
      },
      niveles: {
        rapido: 'Швидка',
        equilibrado: 'Збалансована',
        preciso: 'Точна',
        muyPreciso: 'Дуже точна',
      },
      recomendado: 'Рекомендовано для цього комп’ютера',
      ram: 'RAM ≈ {ram}',
      modelos: {
        'medium-q5_0': 'Medium (q5_0)',
        'large-v3-turbo-q5_0': 'Large-v3 Turbo (q5_0)',
        'large-v3-turbo': 'Large-v3 Turbo',
        tiny: 'Мінімальна (tiny)',
        base: 'Базова (base)',
        small: 'Мала (small)',
      },
      empezarGrabar: 'Натисніть, щоб записати',
      detenerGrabar: 'Зупинити',
      tope: 'не більше {m} хв; Esc теж зупиняє',
      privacidad:
        'Мікрофон працює лише від натискання «Натисніть, щоб записати» до натискання «Зупинити» (або Esc). Запис зберігається в пам’яті вікна: він не зберігається на диск і не залишає комп’ютер.',
    },
    textoAVoz: {
      ayuda:
        'Перетворюйте текст на мовлення нейромережевими голосами (Kokoro і Piper, які запускає sherpa-onnx). Усе відбувається на цьому комп’ютері: текст нікуди не надсилається.',
      voz: 'Голос',
      sinVoz: 'Щоб почати, встановіть нижче голос.',
      texto: 'Текст',
      placeholder: 'Введіть або вставте текст, який хочете прослухати…',
      contador: '{n} із {max} символів',
      velocidad: 'Швидкість: {v}×',
      escuchar: 'Прослухати',
      generando: 'Створення…',
      detener: 'Зупинити',
      guardarWav: 'Зберегти як .wav…',
      guardado: 'Збережено в {ruta}.',
      duracion: 'Аудіо тривалістю {segundos} с',
      noSuena: 'Не вдалося відтворити аудіо в цьому вікні.',
      motorTitulo: 'Програма озвучування (sherpa-onnx)',
      vocesTitulo: 'Голоси: встановіть хоча б один',
      vocesAyuda:
        'Kokoro звучить природніше; голоси Piper легші. Кожен голос завантажується лише на ваш запит.',
      calidad: 'Якість: {q}',
      probar: 'Спробувати голос',
      primeroPrograma:
        'Щоб користуватися голосами, спершу встановіть програму озвучування (sherpa-onnx).',
      calidades: {
        x_low: 'дуже низька',
        low: 'низька',
        medium: 'середня',
        high: 'висока',
      },
    },
    imagenATexto: {
      capturar: 'Захопити область екрана',
      capturaPermiso: 'Немає дозволу на захоплення екрана.',
      capturaOcupada: 'Захоплення вже відкрите.',
      capturaNoDisponible: 'Не вдалося відкрити захоплення екрана.',
      modo: 'Що на зображенні',
      modos: {
        texto: 'Текст',
        codigo: 'Код або серійний номер',
        tabla: 'Таблиця або стовпці',
        linea: 'Один рядок',
      },
      modosAyuda: {
        texto: 'Абзаци, документи та знімки екрана.',
        codigo:
          'Ключі продуктів, серійні номери та коди: без словника й лише з дозволеними символами.',
        tabla: 'Зберігає стовпці вирівняними пробілами.',
        linea: 'Один рядок тексту, наприклад заголовок або поле.',
      },
      listaBlanca: 'Дозволені символи',
      listaBlancaAyuda:
        'Діапазони на кшталт A-Z або 0-9 та окремі символи; дефіс у кінці — це дефіс.',
      patron: 'Що очікується',
      patrones: {
        alfanumerico: 'Літери й цифри',
        digitos: 'Лише цифри',
        letras: 'Лише літери',
      },
      corregir: 'Виправляти типові плутанини (0/O, 1/I/l, 5/S, 8/B)',
      corregido: 'типові плутанини виправлено',
      preprocesar: 'Покращити зображення перед читанням',
      preprocesarAyuda:
        'Збільшує дрібний текст, вирівнює зображення, прибирає шум і перетворює світлий текст на темному тлі.',
      verProcesada: 'Показати оброблене зображення',
      ocultarProcesada: 'Сховати оброблене зображення',
      preparando: 'Підготовка зображення…',
      procesado: {
        escala: 'збільшено ×{n}',
        sinEscala: 'початковий розмір',
        invertida: 'кольори інвертовано',
        girada: 'вирівняно на {grados}°',
        sinRuido: 'без шуму',
        noDisponible: 'Це зображення не можна покращити (воно завелике): його буде прочитано як є.',
      },
      codigos: 'Читати також QR-коди та штрихкоди',
      copiarAuto: 'Копіювати текст у буфер обміну після завершення',
      copiadoAuto: 'Текст прочитано й скопійовано в буфер обміну.',
      dudosas: 'Виділити сумнівні слова ({n})',
      resaltar: 'Текст із виділеними сумнівними словами',
      confianzaPalabra: 'Упевненість: {confianza} %',
      codigosTitulo: 'Прочитані коди',
      enlacesTitulo: 'Знайдені посилання та контакти',
      tipos: {
        url: 'Посилання',
        correo: 'Пошта',
        telefono: 'Телефон',
      },
      abrir: 'Відкрити',
      historial: 'Останні читання',
      historialAyuda:
        "Лише в пам'яті цього сеансу: нічого не зберігається на диск і все стирається після закриття застосунку.",
      borrarHistorial: 'Очистити історію',
      restaurar: 'Переглянути й скопіювати',
      atajo: 'Глобальне сполучення «захопити й прочитати»',
      atajoAyuda:
        'За допомогою {atajo} ви вибираєте область екрана з будь-якої програми, і її текст читається тут. Реєструється, лише якщо ви його ввімкнете.',
      atajoOcupado: 'Інша програма вже використовує {atajo}: сполучення не ввімкнено.',
      atajoActivado: 'Сполучення ввімкнено.',
      atajoDesactivado: 'Сполучення вимкнено.',
      ayuda:
        'Прочитайте текст із зображення чи знімка екрана за допомогою Tesseract. Усе відбувається на цьому комп’ютері: зображення його не залишає.',
      zona: 'Перетягніть, виберіть або вставте зображення (Ctrl+V)',
      elegir: 'Вибрати зображення…',
      cambiar: 'Змінити…',
      pegar: 'Вставити з буфера обміну',
      sinImagenPortapapeles: 'У буфері обміну немає зображення.',
      nombrePegada: 'Вставлене зображення',
      nombreCaptura: 'Знімок екрана',
      idiomas: 'Мови тексту (до трьох)',
      sinIdiomas: 'Встановіть принаймні одну мову (вище, у «Мовні дані»), щоб читати.',
      leer: 'Прочитати текст',
      leyendo: 'Читання…',
      cancelar: 'Скасувати',
      consejo:
        'Найкраще читається чіткий рівний текст із добрим контрастом; перекошені чи розмиті фото розпізнаються гірше.',
      resultado: 'Прочитаний текст (можна виправити)',
      vacio: 'На зображенні текст не знайдено.',
      info: 'Середня впевненість: {confianza} % · {segundos} с',
      copiar: 'Копіювати',
      copiado: 'Текст скопійовано.',
      guardar: 'Зберегти як .txt…',
      guardado: 'Збережено в {ruta}.',
      datosTitulo: 'Мовні дані (встановіть хоча б одну мову)',
      datosAyuda:
        'Кожна мова — невелике необов’язкове завантаження, що перевіряється за контрольною сумою, яку публікує офіційне джерело. Без вашого запиту нічого не завантажується.',
    },
    motoresLocales: {
      instalar: 'Встановити',
      quitar: 'Вилучити',
      instalado: 'Встановлено',
      instaladoVersion: 'Встановлено (версія {version})',
      bloqueado: 'Заблоковано: немає офіційної контрольної суми',
      preparando: 'Підготовка…',
      descargando: 'Завантаження й перевірка… {pct} %',
      cancelar: 'Скасувати завантаження',
      confirmarTitulo: 'Завантажити {nombre}',
      confirmarTexto:
        'З офіційного джерела буде завантажено {tam}; перед встановленням файл перевіряється за контрольною сумою. Це необов’язково: більше нічого не завантажується, і ніщо з ваших подальших дій не залишає комп’ютер.',
      confirmarSi: 'Завантажити',
      quitarTitulo: 'Вилучити {nombre}',
      quitarTexto:
        'Його буде видалено з цього комп’ютера. Ви зможете встановити його знову будь-коли.',
      quitarSi: 'Вилучити',
      listo: '{nombre} встановлено.',
      quitado: '{nombre} видалено.',
    },
    promptWsl: {
      titulo: 'У WSL (Linux усередині Windows)',
      intro: p12Uk.wsl.intro,
      sinWsl: 'WSL на цьому комп’ютері ще не готовий: спершу підготуйте його інструментом «WSL».',
      sinDistros: 'У WSL ще не встановлено жодного дистрибутива.',
      distro: 'Дистрибутив',
      programa: 'Програма',
      usuario: 'Користувач Linux',
      porDefecto: 'за замовчуванням',
      necesarios: 'Потрібні програми',
      hay: 'Є',
      falta: 'Немає',
      faltan: (l: string) =>
        `У дистрибутиві бракує: ${l}. Установіть їх у терміналі WSL (знадобиться пароль Linux) і поверніться сюди:`,
      instalado: (n: string) => `${n} установлено для цього користувача.`,
      noInstalado: (n: string) => `${n} не встановлено для цього користувача.`,
      comandoOficial: 'Офіційна команда, яку буде виконано в дистрибутиві:',
      aplicar: 'Застосувати у WSL',
      confirmarTitulo: (n: string, d: string) => `Установити ${n} у ${d}`,
      confirmarTexto:
        'Показаний вище офіційний інсталятор буде запущено в дистрибутиві без прав адміністратора. Він завантажує програму з GitHub, а якщо файл налаштувань оболонки вже є, сам інсталятор зберігає його копію перед створенням нового. Це може тривати кілька хвилин.',
      confirmarSi: 'Так, установити',
      instalando: 'Установлення… (може тривати кілька хвилин)',
      instaladoOk: 'Установлено. Тепер можна вибрати тему.',
      yaEstaba: 'Уже було встановлено.',
      temas: 'Тема',
      sinTemas: 'Теми з’являться після встановлення програми.',
      temaAyuda: 'Деяким темам (наприклад, agnoster) потрібен шрифт Nerd Font у терміналі.',
      elegirTema: 'Виберіть тему',
      temaEnUso: (n: string) => `Поточна тема: ${n}`,
      quitar: 'Прибрати тему',
      abrirTerminal: 'Відкрити новий термінал у цьому дистрибутиві',
      sinUsuarios: 'У /home цього дистрибутива користувачів не знайдено.',
    },
    fuenteTerm: {
      titulo: 'Використати шрифт у ваших терміналах',
      ayuda:
        'Термінали самі не змінюють шрифт. Тут його задають у Windows Terminal і VS Code зміною одного ключа налаштувань; решту не чіпають.',
      fuente: 'Шрифт для використання',
      sinFuentes: 'Спершу встановіть Nerd Font зі списку вище.',
      sinArchivo:
        'Налаштувань не знайдено (програму не встановлено або її жодного разу не відкривали).',
      noEditable:
        'Цей файл не можна безпечно редагувати (зіпсовано кому чи дужку?). Нічого не записується: перевірте його вручну.',
      actual: (f: string) => `Поточний шрифт: ${f}`,
      sinFuente: 'Шрифт не задано',
      usar: (n: string) => `Використати в ${n}`,
      propias: (n: number) => `Профілі з власним шрифтом: ${n}. Вони не підхоплять зміну.`,
      yaUsa: 'Уже використовує цей шрифт.',
      notaVsCode: 'У VS Code новий шрифт ставлять першим, а попередні лишаються запасними.',
    },
    temasOmp: {
      titulo: 'Тема',
      ayuda:
        'Виберіть офіційну тему Oh My Posh. Попередній перегляд приблизний: справжні значки малює ваш шрифт Nerd Font.',
      buscar: 'Знайти тему',
      porOmision: 'Тема за замовчуванням',
      enUso: (n: string) => `Тема в цьому профілі: ${n}`,
      elegido: (n: string) => `Вибрана тема: ${n}`,
      sinResultados: 'Жодна тема не підходить.',
      faltan:
        'Офіційні теми ще не завантажено (близько 150 КБ з того самого офіційного випуску, контрольну суму перевіряють).',
      descargar: 'Завантажити теми',
      descargando: 'Завантаження…',
      alterados:
        'Завантажені теми змінилися після завантаження, тому їх не використовують. Завантажте їх знову.',
      descargados: 'Теми завантажено.',
      siguiente:
        'Вибравши тему, натисніть «Попередній перегляд профілю», щоб побачити, що саме буде записано.',
      lista: 'Доступні теми',
      aproximada: 'Приблизний вигляд',
      sinPrograma: 'Щоб вибрати тему, спершу встановіть Oh My Posh.',
    },
    archivoAjeno: {
      vistaPrevia: 'Попередній перегляд зміни',
      leyenda:
        'Рядки зі знаком − видаляються, рядки зі знаком + додаються; решта лишається без змін.',
      sinCambios: 'Уже так і налаштовано: змінювати нічого.',
      escribir: 'Записати зміну',
      deshacer: 'Скасувати',
      deshacerAviso: (c: string) =>
        `УВЕСЬ файл повернеться до останньої копії (${c}): усе, що змінювалося після неї, теж відкотиться, як видно в попередньому перегляді.`,
      volverCopia: 'Повернутися до копії',
      hecho: 'Готово.',
      hechoCopia: (c: string) => `Готово. Резервна копія: ${c}`,
      hechoDeshacer: 'Готово: файл повернуто до останньої копії.',
      nuevaTerminal: 'Відкрийте новий термінал, щоб побачити зміну: уже відкриті її не підхоплять.',
      abrirNueva: 'Відкрити новий термінал',
      archivo: 'Файл',
      diffEtiqueta: 'Відмінності у файлі',
    },
    descomprimir: {
      estados: {
        enlace: 'не створюється (посилання)',
        especial: 'не створюється (особливий)',
        cifrada: 'з паролем',
        metodo: 'метод не підтримується',
        ruta: 'небезпечний шлях',
        duplicada: 'повтор імені',
      },
      bloqueos: {
        ruta: 'В архіві небезпечні шляхи (абсолютні, з «..», мережеві, зарезервовані імена Windows або потоки «:»). Його підроблено: нічого не буде розпаковано.',
        duplicada:
          'Є повторювані імена (без урахування регістру): так можна перезаписати файли під час розпакування. Нічого не буде розпаковано.',
        cifrada: 'У ньому є файли під паролем, які цей інструмент відкрити не може.',
        metodo: 'Використовує метод стиснення, якого цей інструмент не підтримує.',
        entradas: 'У ньому більше записів, ніж задано межею (Додатково).',
        bytes: 'Після розпакування воно важило б більше за задану межу (Додатково).',
        proporcion: 'Відношення розпакованого до стиснутого підозріле: схоже на бомбу стиснення.',
      },
      ayuda:
        'Виберіть архів (ZIP, 7z, RAR, tar.gz, tar.bz2 або tar.xz) або перетягніть його сюди. Перед видобуванням ви бачите весь вміст із розмірами. За межі папки призначення нічого не записується, і нічого не перезаписується без вашого підтвердження.',
      zona: 'Перетягніть сюди архів',
      elegir: 'Вибрати файл…',
      cambiar: 'Змінити…',
      destino: 'Призначення',
      destinoNueva: 'Нова папка поруч із файлом: {nombre}',
      elegirCarpeta: 'Вибрати іншу папку…',
      usarNueva: 'Використати нову папку',
      contenido: 'Вміст',
      resumen: 'Файлів: {archivos}, папок: {carpetas}',
      omitidos: 'Символічні посилання або особливі файли, які не буде створено: {n}.',
      colNombre: 'Назва',
      colTam: 'Розмір',
      mas: 'І ще {n} не показано.',
      pisaTitulo: 'Буде перезаписано файлів: {n}',
      pisaTexto: 'Ці файли вже є в папці призначення, а в архіві є інші з тими самими іменами.',
      pisaConfirmar: 'Так, перезаписати ці файли ({n})',
      avanzado: 'Додатково: межі безпеки',
      limitesAyuda:
        'Захищають від «бомб» стиснення: малого файлу, що займає гігабайти після розпакування. Збільшуйте значення, лише якщо довіряєте файлу.',
      limiteMb: 'Максимальний загальний розмір (МБ)',
      limiteEntradas: 'Максимум записів',
      limiteProporcion: 'Максимальне відношення (розпаковано / стиснуто)',
      extraer: 'Розпакувати',
      extrayendo: 'Розпакування…',
      cancelar: 'Скасувати',
      progreso: '{hechos} із {total} файлів · {bytes}',
      listo: 'Розпаковано в {ruta}: файлів {archivos} ({bytes}).',
      cancelado: 'Скасовано. Уже розпаковане залишилось у {ruta} (файлів {archivos}, {bytes}).',
      formatos:
        'Відкриваються ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 і tar.xz. ZIP читає сам застосунок; решту — програма «tar», що входить до Windows (у старих версіях Windows 10 вона може не читати 7z і RAR: у такому разі вас повідомлять).',
      contrasena:
        'Файли, захищені паролем, тут відкрити не можна. Зніміть пароль у програмі, яка їх створила.',
    },
    registroPasos: {
      titulo: 'Що було виконано',
      ok: 'Успішно',
      fallo: 'Помилка',
      noEjecutado: 'Не виконувалося',
      desconocido: 'Невідомо',
    },
    promptTerminal: {
      intro:
        '«Запрошення» (prompt) — це рядок, у який ви вводите команди. З Oh My Posh, Oh My Zsh або Oh My Bash він виглядає з кольорами, значками й даними Git. Виберіть свою систему та виконуйте кроки: команди офіційні, ви вставляєте їх у свій термінал. У Windows це можна зробити й просто з WolfCore Dev — з попереднім переглядом і підтвердженням.',
      sistema: 'Ваша система',
      detectar: 'Визначити мою систему',
      detectarAyuda:
        'Автоматично вибирає операційну систему цього комп’ютера, ту, якою ви зараз користуєтеся.',
      detectado: (n) => `Визначено систему: ${n}`,
      esteEquipo: 'Цей комп’ютер',
      notaWsl:
        'Якщо ви користуєтеся WSL, виберіть «Linux» і виконуйте кроки всередині свого дистрибутива (наприклад, Ubuntu).',
      shell: 'Ваша оболонка',
      shellAyuda:
        'Не знаєте, яку використовуєте? Виконайте «echo $SHELL» у терміналі: відповідь закінчується на zsh або bash.',
      hacerloAqui: 'Зробити з WolfCore Dev',
      hacerloMano: 'Крок за кроком із командами',
      requisitosTitulo: '1. Перевірте необхідне',
      reqWin:
        'Потрібен winget, який входить до оновлених Windows 10 і 11. Щоб перевірити, виконайте:',
      reqMac:
        'Потрібні Zsh і Git. У macOS вони вже є (Git встановлюється разом з інструментами командного рядка Xcode). Перевірте так:',
      reqZshLinux:
        'Потрібні Zsh, Git, curl і unzip. Встановіть їх рядком для свого дистрибутива (apt — Debian і Ubuntu; dnf — Fedora):',
      reqBash:
        'Потрібні Bash 4 або новіший, Git, curl і unzip. Перевірте версію, а чого бракує — встановіть рядком для свого дистрибутива (apt — Debian і Ubuntu; dnf — Fedora):',
      instalarTitulo: '2. Встановіть',
      instWin: 'Встановіть Oh My Posh через winget — офіційний інсталятор Windows:',
      instZsh:
        'Запустіть офіційний інсталятор Oh My Zsh. Він завантажує й запускає скрипт проєкту та зберігає копію вашого поточного .zshrc. Якщо хочете спершу його переглянути, прочитайте його на офіційній сторінці.',
      instBash:
        'Запустіть офіційний інсталятор Oh My Bash. Він завантажує й запускає скрипт проєкту та зберігає копію вашого поточного .bashrc. Якщо хочете спершу його переглянути, прочитайте його на офіційній сторінці.',
      fuenteTitulo: '3. Встановіть шрифт Nerd Font',
      fuenteTexto:
        'Значкам запрошення потрібен шрифт Nerd Font, наприклад Meslo. Без нього замість значків будуть квадратики. Після встановлення виберіть його в налаштуваннях терміналу.',
      fuenteWin: 'У Windows, коли Oh My Posh уже встановлено (без прав адміністратора):',
      fuenteMac: 'У macOS, через Homebrew:',
      fuenteLinux:
        'У Linux завантажте Meslo з проєкту Nerd Fonts, встановіть її лише для свого користувача та оновіть кеш шрифтів:',
      activarTitulo: '4. Увімкніть і виберіть тему',
      actWin:
        'Відкрийте профіль PowerShell, додайте наприкінці цей рядок, збережіть і відкрийте новий термінал:',
      actZsh:
        'Відкрийте «~/.zshrc», змініть рядок ZSH_THEME на потрібну тему (теми є на офіційній сторінці) і відкрийте новий термінал:',
      actBash:
        'Відкрийте «~/.bashrc», змініть рядок OSH_THEME на потрібну тему (теми є на офіційній сторінці) і відкрийте новий термінал:',
      volverTitulo: '5. Як повернути все назад',
      volWin:
        'Видаліть рядок oh-my-posh із профілю (або натисніть «Прибрати блок» на панелі вище) і, якщо хочете, видаліть програму:',
      volZsh:
        'Ця команда видаляє Oh My Zsh і відновлює ваш попередній .zshrc. Після цього відкрийте новий термінал:',
      volBash:
        'Ця команда видаляє Oh My Bash і відновлює ваш попередній .bashrc. Після цього відкрийте новий термінал:',
      volShell: 'Якщо інсталятор змінив вашу оболонку на Zsh і ви хочете повернути Bash:',
      oficial: 'Офіційні сайти',
      aviso:
        'Команди з посібника виконуються у вашому терміналі, а не у WolfCore Dev: прочитайте їх перед вставленням, бо деякі завантажують і запускають скрипт офіційного проєкту. Кнопки WolfCore Dev (лише Windows) завжди записують із попереднім переглядом і вашим підтвердженням.',
      pasoFuente: '1. Шрифт (Nerd Font)',
      pasoTema: '2. Тема Oh My Posh',
      pasoApariencia: '3. Вигляд Windows Terminal',
    },
    contrasenas: {
      pestanaGenerar: 'Створити',
    },
    fuentesNerd: {
      titulo: 'Вибрати Nerd Font',
      ayuda:
        'Шрифт завантажується з офіційного релізу Nerd Fonts, перевіряється його відбиток SHA-256, і він встановлюється лише для вашого користувача (без адміністратора). Потім виберіть його в налаштуваннях терміналу чи редактора.',
      vistaPrevia: 'Попередній перегляд',
      sinVistaPrevia:
        'Справжній попередній перегляд з’явиться після встановлення; поки що використовується системний моноширинний шрифт.',
      instalada: 'Встановлено',
      delSistema: 'Встановлено в системі',
      noInstalada: 'Не встановлено',
      instalar: 'Встановити',
      instalando: 'Завантаження й встановлення…',
      quitar: 'Видалити',
      quitarTitulo: (nombre: string) => `Видалити ${nombre}?`,
      quitarTexto:
        'Видаляється лише копія вашого користувача (значення в реєстрі та ваша папка шрифтів). Системні шрифти не чіпаються. Якщо термінал використовує шрифт, зміна буде видна після його перезапуску.',
      instaladaOk: (nombre: string) =>
        `${nombre} встановлено. Виберіть її в налаштуваннях терміналу.`,
      quitadaOk: (nombre: string) => `${nombre} видалено.`,
      soloUsuario: 'Системні шрифти звідси видалити не можна.',
      buscar: 'Знайти шрифт…',
      filtro: 'Які шрифти показувати',
      todas: (n) => `Усі (${n})`,
      soloInstaladas: 'Встановлені',
      sinResultados: 'Жоден шрифт не відповідає пошуку.',
      peso: 'Для кожного шрифту вказано розмір завантаження.',
      quitarVariantes:
        'Для цього шрифту також видаляються його варіанти Mono й Propo, встановлені для вашого користувача.',
    },
    wsl: {
      comprobando: 'Перевірка…',
      noSePudoComprobar: 'Не вдалося перевірити',
      rebHora: 'Очікуваний час перезавантаження:',
      dlgComando: 'Буде виконано команду:',
      comprobar: 'Перевірити знову',
      rebTitulo: 'Потрібне перезавантаження',
      rebTexto:
        'Windows потрібно перезавантажити, щоб завершити ввімкнення WSL. Спершу збережіть роботу. WolfCore Dev нічого не перезавантажує самостійно.',
      rebMasTarde: 'Перезавантажити пізніше',
      rebAhora: 'Перезавантажити зараз…',
      rebRecordatorio: 'Гаразд: перезавантажтеся, коли зможете. До того WSL не працюватиме.',
      rebDlgTitulo: 'Перезавантаження комп’ютера',
      rebDlgTexto:
        'Комп’ютер перезавантажиться за 60 секунд, а Windows закриє програми без збереження змін. Збережіть і закрийте роботу зараз. До того моменту перезавантаження можна скасувати тут.',
      rebDlgBoton: 'Перезавантажити через 60 секунд',
      rebProgramado: 'Перезавантаження заплановано за 60 секунд.',
      rebCancelar: 'Скасувати перезавантаження',
      rebCancelado: 'Перезавантаження скасовано.',
      listoTitulo: 'WSL готовий',
      listoTexto: 'WSL встановлено й працює. Можна відкрити термінал усередині дистрибутива.',
      listoSinDistro:
        'WSL працює, але дистрибутивів немає. Виберіть один на кроці 2 і натисніть «Встановити WSL…».',
      listoPrimera:
        'Якщо ви щойно встановили дистрибутив і його немає в списку, один раз відкрийте його з меню «Пуск» (наприклад, «Ubuntu»), щоб завершити налаштування з ім’ям користувача та паролем.',
      paso2Intro:
        'Виберіть, що встановити. Лише після вашого підтвердження WolfCore Dev запустить «wsl.exe --install» з правами адміністратора. Компоненти можна також увімкнути самостійно у Windows.',
      queInstalar: 'Що встановити',
      soloMotor: 'Лише WSL, без дистрибутива (оберу пізніше)',
      abrirCaracteristicas: 'Відкрити «Компоненти Windows»',
      instalar: 'Встановити WSL…',
      dlgTitulo: 'Встановлення WSL',
      dlgInstalara: 'Буде встановлено:',
      dlgEfecto:
        'Буде ввімкнено компоненти Windows, потрібні для WSL, і завантажено вибране. Це може тривати кілька хвилин і потребує підключення до інтернету.',
      dlgUac:
        'Windows запитає права адміністратора (UAC). З ними запускається лише wsl.exe з папки System32 з аргументом «--install».',
      dlgReinicio:
        'Після завершення, імовірно, знадобиться перезавантаження. WolfCore Dev ніколи не перезавантажує комп’ютер самостійно: ви вирішуєте, коли.',
      dlgEntiendo:
        'Я розумію, що буде запитано права адміністратора і може знадобитися перезавантаження',
      dlgBoton: 'Встановити з правами адміністратора',
      resInstalado:
        'Встановлення завершено. Якщо Windows цього вимагає, перезавантажтеся, щоб завершити налаштування WSL.',
      resCancelado: 'Запит прав адміністратора скасовано: нічого не встановлено.',
      resTiempo:
        'Час очікування минув. Невідомо, як далеко все зайшло; натисніть «Перевірити знову».',
      resFallo: 'Встановлення завершилося невдало. Перегляньте журнал нижче.',
      etapaNoInstalado: 'WSL ще не встановлено',
      etapaVirtualizacionApagada: 'Потрібно ввімкнути віртуалізацію',
      etapaReinicioPendiente: 'Потрібно перезавантажити комп’ютер',
      etapaSinDistribucion: 'WSL встановлено, але без жодного дистрибутива',
      etapaListo: 'WSL готовий',
      paso1: '1. Перевірити вимоги',
      paso2: '2. Встановити WSL',
      paso3: '3. Перезавантажити комп’ютер',
      paso4: '4. Користуватися WSL',
      reqArchivo: 'Програма wsl.exe',
      reqMotor: 'Рушій WSL',
      reqMaquinaVirtual: 'Платформа віртуальної машини',
      reqSubsistema: 'Підсистема Windows для Linux',
      reqVirtualizacion: 'Віртуалізація в мікропрограмі (BIOS/UEFI)',
      reqReinicio: 'Очікує перезавантаження Windows',
      valEncontrado: 'Знайдено',
      valNoEncontrado: 'Не знайдено',
      valResponde: 'Відповідає',
      valNoResponde: 'Не відповідає',
      valActivada: 'Увімкнено',
      valDesactivada: 'Вимкнено',
      valSi: 'Так',
      valNo: 'Ні',
      valDesconocido: 'Невідомо',
      reqNota:
        'Те пункти, що позначені як «Невідомо», не вдалося прочитати без прав адміністратора; це не означає, що є проблема.',
      virtApagada:
        'Віртуалізацію вимкнено в мікропрограмі (BIOS/UEFI), і WSL так працювати не може. Змінити це з Windows неможливо: перезавантажте комп’ютер, відкрийте налаштування мікропрограми (зазвичай клавішею Del, F2 або F10 під час запуску) та ввімкніть «Intel Virtualization Technology» або «SVM Mode» (AMD).',
      intro:
        'WSL дає змогу користуватися Linux усередині Windows. Цей посібник проводить вас крок за кроком і нічого не змінює на комп’ютері без вашого підтвердження.',
      noDisponible: 'WSL недоступна на цьому комп’ютері.',
      sinDistribuciones: 'У WSL не встановлено жодного дистрибутива.',
      distribucion: 'Дистрибутив',
      estado: 'Стан',
      version: 'Версія',
      porDefecto: 'За замовчуванням',
      interna: 'Внутрішній для Docker Desktop: не відкривається',
      abrirTerminal: 'Відкрити термінал',
      puertos:
        'WSL сама публікує порти дистрибутива на 127.0.0.1; WolfCore Dev не відкриває й не пересилає порти.',
      abierta: 'Термінал відкрито.',
      windowsTitulo: 'Параметри Windows',
      windowsTexto:
        'Завжди під рукою, хоч би в якому стані був WSL: відкрити вікно «Компоненти Windows» або встановити WSL через PowerShell від імені адміністратора (Windows запитає дозвіл; спершу підтвердьте тут).',
      instalarPs: 'Встановити WSL через PowerShell (адміністратор)…',
      comandoPs:
        'Рівнозначна команда, щоб виконати її самостійно в PowerShell від імені адміністратора:',
      caracteristicasNo:
        'Не вдалося відкрити «Компоненти Windows». Відкрийте їх самі: натисніть «Пуск», введіть «компоненти Windows» і виберіть «Вимкнення або увімкнення компонентів Windows».',
    },
    edicionWindows: {
      puntoDlgTitulo: 'Створення точки відновлення',
      puntoDlgTexto:
        'Windows запитає права адміністратора (UAC), щоб створити точку відновлення за допомогою Checkpoint-Computer. Більше нічого не змінюється; якщо захист системи вимкнено, точку не буде створено.',
      puntoDlgBoton: 'Створити з правами адміністратора',
      dlgTitulo: 'Перехід із Windows Home на Pro',
      dlgPasos: 'За одного запиту прав адміністратора (UAC) буде виконано в такому порядку:',
      dlgClave:
        'Ключ — це загальнодоступний універсальний ключ Microsoft для зміни випуску; він не є ліцензією й не активує Windows.',
      dlgReinicio:
        'Зміна завершується перезавантаженням, яке виконує сам Windows (changepk.exe), а не WolfCore Dev, і воно може початися одразу після завершення. Збережіть роботу ДО підтвердження.',
      dlgEntiendo: 'Я розумію, що Windows залишиться неактивованою, доки я не куплю ліцензію',
      dlgBoton: 'Перейти на Pro з правами адміністратора',
      resHecho:
        'Кроки виконано. Windows перезавантажить комп’ютер або попросить перезавантажити його для завершення: збережіть роботу.',
      resCancelado: 'Запит прав адміністратора скасовано: нічого не змінено.',
      resTiempo: 'Час очікування минув. Невідомо, як далеко зайшла зміна; перевірте випуск.',
      resFallo: 'Зміна завершилася невдало. Перегляньте журнал нижче.',
      aviso:
        'Це змінить випуск на Pro за допомогою загальнодоступного універсального ключа Microsoft для зміни випуску (це не ліцензія). Windows залишиться у випуску Pro БЕЗ АКТИВАЦІЇ, доки ви не придбаєте й не введете оригінальну ліцензію Windows Pro.',
      antesTitulo: 'Перш ніж почати',
      antesTexto:
        'Збережіть і закрийте роботу: під час зміни Windows перезавантажується. Радимо спершу створити точку відновлення.',
      puntoBoton: 'Створити точку відновлення',
      puntoAyuda:
        'Запитує права адміністратора. Працює, лише якщо для диска Windows увімкнено захист системи.',
      puntoCreado: 'Точку відновлення створено.',
      puntoApagada:
        'Створити не вдалося: схоже, захист системи вимкнено. Його можна ввімкнути в розділі «Захист системи» або продовжити без точки відновлення на власний ризик.',
      puntoCancelado: 'Запит прав адміністратора скасовано: точку відновлення не створено.',
      puntoTiempo:
        'Час очікування минув: невідомо, чи створено точку. Перевірте в розділі «Захист системи».',
      puntoFallo: 'Не вдалося створити точку відновлення.',
      cambiar: 'Перейти на Windows Pro…',
      releer: 'Перевірити випуск знову',
      intro:
        'Показує випуск Windows на цьому комп’ютері й, якщо це Home, допомагає перейти на Pro. Щоб визначити випуск, права адміністратора не потрібні.',
      edicion: 'Випуск',
      home: 'Windows Home',
      pro: 'Pro або вище',
      otra: 'Інший випуск',
      noLeida: 'Не вдалося прочитати випуск Windows.',
      guiaHome:
        'На цьому комп’ютері встановлено Windows Home. Звідси можна перейти на Pro, але спершу прочитайте, що це означає.',
      pasos:
        'Коли все завершиться й комп’ютер перезавантажиться, Windows буде у випуску Pro без активації. Щоб активувати її, придбайте й введіть оригінальну ліцензію Windows Pro в розділі «Параметри» › «Активація».',
      abrir: 'Придбати або ввести ліцензію (Активація)',
      noAbrio: 'Не вдалося відкрити. Відкрийте «Параметри» › «Система» › «Активація».',
      yaPro: 'На цьому комп’ютері вже встановлено випуск Pro або вище.',
      sinClaves:
        'WolfCore Dev не містить активаторів чи сторонніх інструментів і ніколи не запитує та не зберігає ключі продукту. Він використовує лише загальнодоступний універсальний ключ Microsoft для зміни випуску, який не є ліцензією.',
      version: 'Версія',
      compilacion: (c: string) => `збірка ${c}`,
      soloIdiomaTitulo: 'Windows Home Single Language: перехід на Pro часто завершується помилкою',
      soloIdiomaTexto:
        "Ця редакція (Home Single Language) попередньо встановлена на багатьох ноутбуках. Із загальним ключем Windows Pro система зазвичай відхиляє зміну з помилкою, оскільки ця редакція не підтримує оновлення за допомогою загального ключа. Варіанти, жоден з яких не є обов'язковим:",
      soloIdiomaOpciones: [
        'Усе одно спробувати: у разі невдачі нічого не пошкодиться, а в деяких версіях це працює.',
        'Придбати ліцензію Windows Pro і ввести її в «Параметри» › «Активація»: Windows виконає оновлення з цією ліцензією.',
        'Залишитися на Home, якщо функції Pro не потрібні: WSL 2 і Docker Desktop працюють у Home.',
      ],
      proteccionTitulo: 'Захист системи',
      proteccionQue:
        'Захист системи — це функція Windows, яка зберігає копії стану системи (точки відновлення). Якщо зміна редакції пройде невдало, ця копія дозволить повернутися назад.',
      proteccionPorque:
        'Важливо ввімкнути її перед зміною редакції: без неї не можна створити точку відновлення, а в разі збою не буде копії, до якої можна повернутися.',
      proteccionEstado: 'Стан',
      proteccionActiva: 'Увімкнено',
      proteccionApagada: 'Вимкнено',
      proteccionDesconocida: 'Не вдалося перевірити',
      proteccionReleer: 'Перевірити знову',
      proteccionDirectiva:
        "Політика на цьому комп'ютері (вашої організації або адміністратора) вимкнула її: увімкнути її з вікна Windows неможливо.",
      proteccionPasosTitulo: 'Як увімкнути',
      proteccionPasos: [
        'Натисніть Win + R, введіть SystemPropertiesProtection і натисніть Enter (або скористайтеся кнопкою нижче).',
        'У розділі «Параметри захисту» виберіть диск C: (Система).',
        'Натисніть «Налаштувати…».',
        'Виберіть «Увімкнути захист системи».',
        'У розділі «Максимальне використання» залиште від 5 % до 10 % диска.',
        'Натисніть «OK» і закрийте вікно. Потім натисніть «Перевірити знову».',
      ],
      proteccionAbrir: 'Відкрити захист системи',
      proteccionNoAbrio:
        'Не вдалося відкрити. Натисніть Win + R, введіть SystemPropertiesProtection і натисніть Enter.',
      puntoTitulo: 'Точка відновлення',
      puntoNecesitaProteccion:
        'Спочатку ввімкніть захист системи (вище): коли його вимкнено, точку створити неможливо, і дозвіл не запитується.',
      puntoReciente:
        'Нещодавня точка відновлення вже існує; Windows створює її не частіше ніж раз на 24 години. Ця точка дозволяє повернутися назад, можна продовжувати.',
    },
    ohMyPosh: {
      politicaRebaja:
        'Увага: ваша поточна політика суворіша за заводську (AllSigned або задана явно). Перехід на RemoteSigned ЗНИЖУЄ безпеку вашого користувача: локальні скрипти більше не вимагатимуть підпису.',
      politica: 'Політика виконання PowerShell',
      politicaBloquea: (politica: string) =>
        `PowerShell не дозволяє виконати ваш профіль (поточна політика: ${politica}), тому Oh My Posh не з'являється.`,
      politicaDirectiva:
        'Цю політику задано правилами вашої організації: WolfCore Dev не може її змінити.',
      politicaCorregir: 'Дозволити мій профіль (RemoteSigned, лише мій користувач)',
      politicaExplica:
        "Політику буде змінено на RemoteSigned лише для вашого користувача (без адміністратора): ваші власні скрипти, як-от профіль, зможуть виконуватися, а скрипти, завантажені з інтернету, як і раніше вимагатимуть підпису. Нічого на комп'ютері й у інших користувачів не змінюється.",
      politicaSi: 'Так, змінити для мого користувача',
      politicaHecha:
        'Готово: PowerShell тепер може виконувати ваш профіль. Відкрийте новий термінал, щоб перевірити.',
      politicaSigue:
        "Політика досі блокує профіль: можливо, її задає інше правило комп'ютера. Спробуйте в новому терміналі.",
      fuenteInstalar: 'Встановити шрифт Meslo',
      fuenteInstalando: 'Встановлення шрифту…',
      fuenteInstalada:
        'Шрифт встановлено. Виберіть «MesloLGM Nerd Font» у налаштуваннях терміналу й відкрийте новий термінал.',
      fuenteAviso:
        'Кнопка завантажує шрифт Meslo (Nerd Font) з GitHub, з офіційного проєкту Nerd Fonts, за допомогою самого Oh My Posh і встановлює його лише для вашого користувача, без адміністратора. Потрібен інтернет.',
      fuenteSitio: 'Відкрити nerdfonts.com',
      abrirTerminal: 'Відкрити термінал',
      intro:
        'Oh My Posh показує в PowerShell кольорове запрошення з даними Git. WolfCore Dev завантажує його з офіційного релізу (з перевіреною контрольною сумою) і записує у ваш профіль лише один позначений блок — із попереднім переглядом і копією.',
      programa: 'Програма',
      instalado: (version: string) => `Встановлено (версія ${version})`,
      noInstalado: 'Не встановлено',
      alterado:
        'Файл змінився після встановлення, тому його не буде використано. Встановіть його знову.',
      instalar: 'Встановити Oh My Posh',
      instalando: 'Встановлення…',
      perfil: 'Профіль PowerShell',
      perfilNoInstalado: 'не встановлено',
      vistaPrevia: 'Попередній перегляд профілю',
      sinCambios: 'Без змін: профіль уже такий.',
      poner: 'Записати в профіль',
      quitar: 'Видалити блок',
      aplicado: 'Профіль оновлено. Відкрийте новий термінал, щоб побачити результат.',
      copia: (ruta: string) => `Копія попереднього профілю: ${ruta}`,
      fuente: 'Шрифт Nerd Font',
      fuenteDetectada: 'На цьому комп’ютері встановлено шрифт Nerd Font.',
      fuenteNo:
        'Шрифт Nerd Font не виявлено: без нього значки Oh My Posh відображаються квадратами.',
      fuenteGuia:
        'Якщо ви віддаєте перевагу ручному способу, виконайте цю команду в PowerShell (без адміністратора) або завантажте шрифт із nerdfonts.com. Потім виберіть його в налаштуваннях терміналу.',
      nota: 'WolfCore Dev ніколи не запускає ваш профіль: він лише записує блок між позначками WolfCore Dev, решта лишається без змін.',
      hayBloque: 'У цьому профілі вже є блок WolfCore Dev.',
    },
    conversor: {
      motorAyudaResumen: 'Що WolfCore Dev перетворює сам і що додає LibreOffice',
      necesitaMotor: 'Потрібен LibreOffice',
      aproximada: 'Оформлення може змінитися',
      variasPaginas: 'PDF з кількох сторінок зберігається як .zip з одним зображенням на сторінку.',
      avisoMotor:
        'Для цього перетворення потрібен LibreOffice. Завантажте його нижче (необов’язковий рушій) або виберіть інше перетворення.',
      cancelar: 'Скасувати перетворення',
      pdfTitulo: 'Операції з PDF',
      pdfAyuda:
        'Усе відбувається на цьому комп’ютері, і завжди створюється новий файл: оригінали не чіпаються.',
      unir: 'Об’єднати PDF',
      unirAyuda: 'Об’єднує кілька PDF в один у порядку списку.',
      dividir: 'Розділити PDF',
      dividirAyuda: 'Ділить PDF за сторінками чи діапазонами; кілька частин потрапляють у .zip.',
      comprimir: 'Стиснути PDF',
      comprimirAyuda:
        'Зберігає знову, але легше; якщо розмір не зменшиться, нічого не створюється.',
      rotar: 'Повернути PDF',
      rotarAyuda: 'Повертає всі сторінки або лише вказані.',
      agregarPdf: 'Додати PDF',
      subir: 'Вгору',
      bajar: 'Вниз',
      paginas: 'Сторінки (необов’язково)',
      paginasAyuda:
        'Наприклад, 1-3, 5. Порожньо: усі сторінки (у «Розділити» — по частині на сторінку).',
      grados: 'Поворот',
      unirBoton: 'Об’єднати й зберегти…',
      dividirBoton: 'Розділити й зберегти…',
      rotarBoton: 'Повернути й зберегти…',
      motorTitulo: 'Рушій LibreOffice (необов’язково)',
      motorSistema: 'Використовується LibreOffice, встановлений на цьому комп’ютері.',
      motorPropio: (v: string) => `Використовується LibreOffice, завантажений WolfCore Dev (${v}).`,
      motorNinguno:
        'Рушія LibreOffice немає: доступні лише перетворення, які WolfCore Dev робить сам.',
      motorAyuda:
        'Без рушія WolfCore Dev перетворює сам: Word у HTML, Markdown і текст; Excel і CSV одне в одне; Markdown і HTML у PDF; PDF у текст, JPG і PNG; зображення одне в одне. З LibreOffice додаються: Word у PDF і ODT, Excel у PDF, ODS і HTML, PowerPoint у PDF, ODS в Excel, PDF і CSV, а також PDF у Word (оформлення може змінитися).',
      motorOficial:
        'Завантажується офіційний MSI The Document Foundation, перевіряється його відбиток SHA-256, і він розпаковується без встановлення (без адміністратора).',
      motorDescargar: (mb: number) => `Завантажити LibreOffice (${mb} МБ)`,
      motorDescargando: 'Завантаження й підготовка… це може тривати кілька хвилин.',
      motorQuitar: 'Видалити завантажений рушій',
      motorListo: 'LibreOffice готовий до перетворення.',
      motorQuitado: 'Рушій видалено.',
      cuadriculaGrados90: '90° вправо',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: '90° вліво',
      avisoLibreOfficeResumen: 'Це перетворення використовує вже встановлений LibreOffice',
    },
    bom: {
      explicacionResumen: 'Показує, які файли мають BOM, і зберігає копію перед очищенням',
    },
    certificados: {
      nombreInvalido: (nombre: string): string =>
        `«${nombre}» — недійсне ім’я або IP: використовуйте літери без діакритики, цифри та дефіси (без пробілів і символів).`,
      comodinInvalido: (nombre: string): string =>
        `«${nombre}» — недійсний шаблон: використовуйте *. на початку та домен із двох або більше частин (наприклад, *.misite.test).`,
      ipInvalida: (nombre: string): string =>
        `«${nombre}» — недійсний IP: кожне число від 0 до 255.`,
      demasiadoLargo: (nombre: string): string =>
        `«${nombre}» задовге: не більше 253 символів загалом і 63 на кожну частину між крапками.`,
      sinCa:
        'Бракує центру сертифікації (CA) WolfCore Dev: встановіть його, щоб випускати сертифікати.',
      instalarCa: 'Встановити CA',
      explicacionResumen: 'Підписує сертифікат локальним центром сертифікації WolfCore Dev',
    },
    entorno: {
      editorPath: {
        riesgoCarpeta:
          'Цю папку може змінити програма без прав адміністратора; додавати її до системного PATH ризиковано.',
        abrirRespaldo: 'Відкрити копію як пропозицію',
        respaldoAjeno:
          'Ця копія з попереднього сеансу, тому її не можна застосувати одним клацанням. Відкрийте її як пропозицію та збережіть звичайним способом (попередній перегляд, «Так» і дозвіл адміністратора).',
        rutaRealDe: 'Справжній шлях: {ruta}',
        deshacerVista: 'Це буде збережено, якщо ви підтвердите:',
        razones: {
          vacia: 'порожньо',
          punto_y_coma: 'містить «;»',
          comillas: 'містить лапки',
          control: 'містить керувальні символи',
          caracteres: 'містить недопустимі символи (< > | ? *)',
          porcentaje: '«%» без пари',
          larga: 'задовга',
        },
        ayuda:
          'Кожен рядок — папка з PATH. «Значення» — те, що збережено (з %ЗМІННИМИ%), «Реальний шлях» — результат після підстановки. Зміни зберігаються лише після «Зберегти».',
        ambitoUsuario: 'Користувача',
        ambitoSistema: 'Системний',
        sistemaAviso:
          'Системний PATH впливає на всіх користувачів цього комп’ютера. Тут він лише для перегляду: щоб змінити, натисніть «Змінити», а під час збереження підтвердьте «Так» і дозвольте права адміністратора Windows.',
        editarSistema: 'Змінити',
        colValor: 'Значення',
        colReal: 'Реальний шлях',
        colEstado: 'Стан',
        noExiste: 'Не існує',
        repetida: 'Повтор',
        sinVariable: 'Змінну не задано',
        red: 'Мережевий шлях (не перевіряється)',
        subir: 'Вгору',
        bajar: 'Вниз',
        editar: 'Змінити',
        borrar: 'Видалити',
        aceptar: 'OK',
        anadirCarpeta: 'Додати папку…',
        anadirEscrita: 'Або введіть шлях чи %ЗМІННА%\\папка',
        anadir: 'Додати',
        quitarInexistentes: 'Прибрати неіснуючі ({n})',
        quitarRepetidas: 'Прибрати повтори ({n})',
        recargar: 'Перезавантажити',
        abrirVariables: 'Відкрити змінні середовища',
        resultado: 'Результат',
        longitud: '{n} із {max} символів',
        longitudAviso: 'Понад {n} символів: деякі старі програми його обрізають.',
        excede: 'Перевищує максимум у {n} символів: зберегти не можна. Видаліть записи.',
        cambios: 'Зміни',
        agregada: 'Додано',
        quitada: 'Видалено',
        movida: 'Переміщено',
        sinCambios: 'Незбережених змін немає.',
        invalida: 'Недійсний запис: {razon}',
        guardar: 'Зберегти',
        cancelar: 'Скасувати',
        deshacer: 'Скасувати останнє збереження',
        respaldoFecha: 'Остання копія: {fecha}',
        guardado: 'Збережено. Створено датовану копію попереднього значення.',
        terminales: 'Уже відкриті термінали не бачать зміни: відкрийте новий термінал.',
        sistemaTitulo: 'Змінити СИСТЕМНИЙ PATH?',
        sistemaTexto:
          'Це стосується всіх користувачів комп’ютера. Windows запросить права адміністратора. Спочатку зберігається датована копія поточного значення, і ви зможете скасувати звідси.',
        sistemaSi: 'Так, змінити системний PATH',
        deshacerTitulo: 'Скасувати останнє збереження?',
        deshacerTexto:
          'Буде відновлено значення з копії від {fecha}. Поточне значення теж зберігається, тож можна скасувати знову.',
        deshacerSi: 'Так, скасувати',
        vacio: 'PATH порожній.',
      },
      discos: {
        repuestoValor: '{n} % (поріг тривоги виробника: {u} %)',
        ficha: {
          estimadoWolf: 'Оцінка WolfCore',
          estados: {
            ok: 'Норма',
            atencion: 'Увага',
            critico: 'Критично',
            sinDato: 'Немає даних',
          },
          recomendacion: {
            excelente: 'Нічого робити не потрібно. Продовжуйте звичайне резервне копіювання.',
            buena: 'Продовжуйте копіювати важливе й час від часу заглядайте на цей екран.',
            regular: 'Скоро зробіть резервну копію й перевіряйте цей диск частіше.',
            mala: 'Негайно зробіть резервну копію всього важливого й заплануйте заміну.',
            noDisponible:
              'Без даних нічого конкретного порадити не можна; робіть резервні копії як завжди.',
          },
          explicacion: {
            excelente: 'Диск у дуже доброму стані: Windows не бачить проблем, ознак зносу немає.',
            buena: 'Диск працює добре. Є звичайний знос від використання, але нічого тривожного.',
            regular:
              'Диск має попередження (знос, температура або помилки). Він ще працює, але за ним варто стежити.',
            mala: 'Диск має серйозні ознаки несправності. Він може вийти з ладу будь-коли.',
            noDisponible:
              'Windows не надав достатньо даних для оцінки цього диска. Можна спробувати читання з правами адміністратора.',
          },
          niveles: {
            excelente: 'Відмінний',
            buena: 'Добрий',
            regular: 'Задовільний',
            mala: 'Поганий',
            noDisponible: 'Недоступно',
          },
          salud: 'Стан',
          rendimiento: 'Продуктивність',
          estimado: 'Оцінка',
          tiempoEncendido: 'Час роботи (дні)',
          escrito: 'Усього записано даних',
          escritoMotivo:
            'Windows не надає це значення без повноцінної програми читання S.M.A.R.T. Цей інструмент нічого не встановлює і не запитує додаткових дозволів для цього.',
          vidaRestante: 'Орієнтовний залишок ресурсу (роки)',
          vidaAgotada: 'Вичерпано',
          vidaSinBase: 'Поки що оцінити неможливо: виміряний знос дорівнює 0 % або бракує даних.',
          vidaHdd: 'Не застосовується: жорсткий диск не повідомляє про знос.',
          vidaUsada: 'Використаний ресурс',
          estimacion:
            'Стан і продуктивність — приблизні оцінки за даними Windows (статус, температура, помилки та знос). Це не значення виробника і не тест швидкості.',
          rendimientoSin: 'Без показань температури чи помилок немає підстав для оцінки.',
          atributos: 'Атрибути, які надає Windows (типу S.M.A.R.T.)',
          colAtributo: 'Атрибут',
          colValor: 'Значення',
          colEstado: 'Статус',
        },
        titulo: 'Стан дисків',
        intro:
          'Стан кожного диска за даними Windows, без встановлення будь-чого. Лише читання: на дисках нічого не змінюється.',
        actualizar: 'Оновити',
        leerAdmin: 'Прочитати з правами адміністратора',
        leerAdminAyuda:
          'Windows запитає ваш дозвіл (UAC) лише після натискання цієї кнопки. Вона тільки читає дані й ніколи не виконується сама.',
        sinDiscos: 'Windows не повідомила про жодний фізичний диск.',
        numeroDisco: 'Диск {n}',
        unidades: 'Томи: {u}',
        sinUnidades: 'Без літери тому',
        formato: {
          particion: 'Таблиця розділів',
          sistemaArchivos: 'Файлова система',
          ayuda: {
            gpt: 'GPT — сучасний формат: підтримує диски понад 2 ТБ і багато розділів; його використовують комп’ютери із завантаженням UEFI.',
            mbr: 'MBR — старий формат: використовує лише до 2 ТБ і 4 основні розділи; його використовують комп’ютери з класичним завантаженням BIOS.',
            raw: 'RAW: диск не ініціалізовано (у нього ще немає таблиці розділів).',
          },
        },
        datosWolf: 'Дані WolfCore Dev',
        proyectos: 'Проєкти',
        tipoDesconocido: 'Тип не вказано',
        veredictos: {
          bien: 'Добре',
          atencion: 'Увага',
          critico: 'Критично',
          no_disponible: 'Недоступно',
        },
        motivos: {
          repuesto_bajo:
            'Доступний резерв NVMe знизився до {repuesto} % (тривога виробника — при {umbralRepuesto} %).',
          errores_medio: 'Диск NVMe зареєстрував помилок носія та цілісності даних: {medio}.',
          aviso_nvme:
            'Диск NVMe подав власне критичне попередження (малий резерв, температура, знижена надійність або лише читання).',
          estado_warning: 'Windows повідомляє стан «Warning» (попередження).',
          estado_unhealthy: 'Windows повідомляє стан «Unhealthy» (несправний).',
          estado_operacional: 'Робочий стан указує на збій ({estado}).',
          errores_sin_corregir: 'Є невиправлені помилки (читання: {lectura}, запису: {escritura}).',
          prediccion_fallo: 'Диск прогнозує збій (SMART).',
          desgaste: 'Знос {desgaste} % (поріг: {umbral} %).',
          temperatura: 'Температура {temperatura} °C (межа: {limite} °C).',
          errores_corregidos_suben:
            'Кількість виправлених помилок читання зросла порівняно з попереднім зчитуванням (усього {cantidad}).',
        },
        contadores: {
          repuesto: 'Доступний резерв (NVMe)',
          usoVida: 'Використаний ресурс (NVMe)',
          erroresMedio: 'Помилки носія та цілісності (NVMe)',
          datosLeidos: 'Усього прочитано даних (NVMe)',
          apagados: 'Небезпечні вимкнення (NVMe)',
          temperatura: 'Температура',
          desgaste: 'Знос',
          lecturaCorregidos: 'Виправлені помилки читання',
          lecturaNoCorregidos: 'Невиправлені помилки читання',
          escrituraCorregidos: 'Виправлені помилки запису',
          escrituraNoCorregidos: 'Невиправлені помилки запису',
          horas: 'Години роботи',
          prediccion: 'Прогноз збою',
        },
        noDisponible: 'Недоступно',
        noDisponibleMotivo: 'Недоступно ({motivo})',
        motivoSin: {
          admin: 'потрібні права адміністратора',
          bus: 'цей тип підключення (USB або RAID) не надає лічильників',
          no_soportado: 'диск або його контролер їх не підтримує',
          no_leidos: 'Windows не повернула значень',
        },
        prediccionSin: {
          sin_acceso: 'потрібні права адміністратора',
          no_disponible: 'цей комп’ютер її не надає',
        },
        prediccionSinFallo: 'Збій не очікується',
        prediccionFallo: 'Очікується збій',
        bienSoloEstado: 'Добре (лише стан, який повідомляє Windows)',
        noAplicaHdd: 'Не застосовується (HDD)',
        ultimoDatoAdmin: 'Останні дані з правами адміністратора: {fecha}',
        ultimoDatoContadores: 'Останні дані лічильників: {fecha}',
        horasValor: '{n} год',
        criterios: {
          titulo: 'Як визначається оцінка?',
          critico:
            'Критично: Windows повідомляє стан Warning або Unhealthy чи робочий збій, є невиправлені помилки або диск прогнозує збій.',
          atencion:
            'Увага: знос {desgaste} % і вище, температура вище за максимум виробника (якщо його немає, {ssd} °C і вище для SSD та NVMe, {hdd} °C і вище для жорстких дисків) або зростання виправлених помилок читання порівняно з попереднім зчитуванням.',
          bien: 'Добре: стан Healthy і нічого з наведеного вище.',
          noDisponible: 'Недоступно: Windows не надала достатньо даних про цей диск.',
        },
        sinAdmin: {
          titulo: 'Частину даних бачить лише адміністратор',
          texto:
            'Windows передає температуру, напрацювання та помилки читання лише програмі з правами адміністратора. Тому «Продуктивність» та інші дані показано як «Недоступно». Це не несправність диска.',
          conocido:
            'Без цих прав відомо: модель, тип, підключення, розмір, розділи та стан здоров’я (вище).',
        },
        leidoAdmin: 'Дані прочитано з правами адміністратора.',
        requiereAdminAviso:
          'Для деяких даних потрібні права адміністратора. Ви можете прочитати їх кнопкою вище: Windows запитає дозвіл лише тоді.',
        nota: 'Це зчитування — орієнтир, а не гарантія: добра ознака не виключає збою. Зберігайте резервні копії важливого.',
        privacidad: 'Серійні номери та унікальні ідентифікатори не зчитуються і не показуються.',
      },
      eventosDisco: {
        titulo: 'Події диска',
        intro: 'Записи журналу System Windows про диски за останні {dias} дн. Лише читання.',
        actualizar: 'Оновити події',
        copiar: 'Копіювати події',
        copiado: 'Події скопійовано',
        vacio: 'За останні {dias} дн. подій диска немає.',
        sinDisco: 'Диск не вказано',
        disco: 'Диск {n}',
        unidad: 'Том {u}',
        gravedad: {
          info: 'Відомості',
          aviso: 'Попередження',
          critico: 'Критично',
        },
        explicaciones: {
          disco_7: 'На диску є пошкоджений блок.',
          disco_11: 'Контролер виявив помилку на диску.',
          disco_51: 'На диску сталася помилка під час операції підкачування.',
          disco_52: 'Диск прогнозує, що вийде з ладу.',
          disco_55: 'Виявлено пошкодження файлової системи тому.',
          disco_129: 'Windows довелося скинути контролер диска, бо він не відповідав.',
          disco_98: 'Windows перевірила том: він у справному стані.',
          disco_140:
            'Системі не вдалося записати дані в журнал транзакцій тому; можливе пошкодження даних.',
          disco_153: 'Операція з диском завершилася невдачею й була повторена.',
          disco_157: 'Диск було несподівано відключено.',
        },
        tope: 'Показується щонайбільше {n} подій.',
        cabeceraCopia: 'Події диска (останні {dias} дн.)',
      },
      equipo: {
        titulo: 'Мій комп’ютер',
        copiarResumen: 'Копіювати зведення',
        resumenCopiado: 'Зведення скопійовано',
        privacidad: 'У зведенні немає серійних номерів і унікальних ідентифікаторів.',
        desconocido: 'невідомо',
        sinGpu: 'Не виявлено',
        so: 'Операційна система',
        cpu: 'Процесор',
        ram: 'Оперативна пам’ять',
        gpu: 'Відеокарта',
        placa: 'Материнська плата',
        disco: 'Диск {u}',
        compilacion: 'збірка {n}',
        nucleosHilos: 'ядер: {n}, потоків: {h}',
        ramDetalle: 'усього {total}, вільно {libre}',
        vram: '{v} відеопам’яті',
        discoDetalle: 'вільно {libre} із {total}',
        ssd: 'SSD',
        nvme: 'SSD NVMe',
        hdd: 'HDD',
        resumenTitulo: 'Зведення про комп’ютер · WolfCore Dev {v}',
        resumenTituloSinVersion: 'Зведення про комп’ютер · WolfCore Dev',
      },
    },
    infoArchivo: {
      tipos: {
        excel: 'Електронна таблиця',
        word: 'Текстовий документ',
        powerpoint: 'Презентація',
        pdf: 'Документ PDF',
        imagen: 'Зображення',
        audio: 'Аудіо',
        video: 'Відео',
        comprimido: 'Архів',
        codigo: 'Код',
        texto: 'Текст',
        ejecutable: 'Програма або скрипт',
        basedatos: 'База даних',
        carpeta: 'Тека',
        otro: 'Файл',
      },
      cambiar: 'Змінити файл',
      sueltaOtro: 'Або перетягніть сюди інший файл чи теку.',
      zona: 'Перетягніть сюди файл або теку, щоб побачити відомості про них. Дані лише читаються, нічого не змінюється.',
      soltarEnVentana: 'Відпустіть, щоб побачити відомості',
      ruta: 'Шлях',
      mime: 'Тип MIME',
      creado: 'Створено',
      accedido: 'Останній доступ',
      atributos: 'Атрибути',
      soloLectura: 'Лише читання',
      oculto: 'Прихований',
      ninguno: 'Немає',
      dimensiones: 'Розміри',
      sensible: 'Конфіденційний файл: показано його відомості, але ніколи вміст.',
      esArchivo: 'Файл',
      esCarpeta: 'Тека',
      tamanoTotal: 'Загальний розмір',
      archivos: 'Файли',
      carpetas: 'Підтеки',
      analizando: 'Аналіз теки…',
      cancelar: 'Скасувати',
      cancelado: 'Аналіз скасовано.',
      abrirDisco: 'Відкрити у розділі «Використання диска»',
      incompleto:
        'Деякі елементи не враховано: посилання, відмовлений доступ або надто великі теки.',
      raizUnidadTitulo: 'Проаналізувати весь диск?',
      raizUnidadTexto:
        'Ви збираєтеся проаналізувати {ruta} — диск повністю. Це може тривати довго, адже переглядається весь вміст. Продовжити?',
      raizUnidadAnalizar: 'Аналізувати',
    },
    chmod: {
      permisos: 'Права доступу',
      propietario: 'Власник',
      grupo: 'Група',
      otros: 'Інші',
      leer: 'Читання (r)',
      escribir: 'Запис (w)',
      ejecutar: 'Виконання (x)',
      especiales: 'Спеціальні біти',
      setuid: 'setuid: запускається з правами власника',
      setgid:
        'setgid: запускається з правами групи; для теки все, що створюється всередині, успадковує групу',
      sticky: 'sticky: у теці видаляти може лише власник',
      habituales: 'Поширені значення',
      octal: 'Вісімковий',
      simbolico: 'Символьний',
      octalInvalido: 'Введіть 3 або 4 цифри від 0 до 7 (наприклад, 755).',
      simbolicoInvalido: 'Введіть 9 символів, наприклад rwxr-xr-x.',
      ejemplo: 'Приклад',
      archivo: 'Назва файлу',
      archivoPorDefecto: 'файл',
      nota: 'У Windows не застосовується; потрібне для серверів Linux і macOS.',
      avisoOtros:
        'Будь-який користувач сервера зможе його змінити: не надавайте право запису групі «інші».',
    },
    lista: {
      ...p8Uk.lista,
      terminalRemota: terminalRemotaUk.lista,
      grabadorTerminal: r21Uk.terminal.lista,
      grabadorVoz: r21Uk.voz.lista,
      agenda: agendaUk.lista.agenda,
      reloj: agendaUk.lista.reloj,
      editorPdf: editoresUk.lista,
      utilidadesTerminal: piezasTerminalUk.lista,
      github: r19Uk.githubFicha,
      editarIa: r19Uk.editarIaFicha,
      crearImagenes: r19Uk.crearImagenesFicha,
      revisarProyecto: r19Uk.revisarFicha,
      saludDiscos: {
        nombre: 'Стан дисків',
        descripcion: 'Стан кожного диска, його події та як ухвалюється вердикт.',
      },
      analizadorUrl: {
        nombre: 'Аналізатор URL',
        descripcion:
          'Розбийте URL на частини, змініть параметри та знайдіть відстеження й підозрілі посилання, не залишаючи цей комп’ютер.',
      },
      areaJuego: {
        nombre: 'Пісочниця для коду',
        descripcion: p11eUk.juego.descripcion,
      },
      vozATexto: {
        nombre: 'Мовлення в текст',
        descripcion:
          'Розшифровуйте аудіо чи свій голос за допомогою whisper.cpp, нічого не надсилаючи поза цей комп’ютер.',
      },
      textoAVoz: {
        nombre: 'Текст у мовлення',
        descripcion:
          "Прослухайте текст природними нейронними голосами, які працюють на цьому комп'ютері через sherpa-onnx.",
      },
      imagenATexto: {
        nombre: 'Зображення в текст (OCR)',
        descripcion:
          'Читайте текст із зображення чи знімка екрана за допомогою Tesseract, нічого не надсилаючи поза цей комп’ютер.',
      },
      descomprimir: {
        nombre: 'Розпакування',
        descripcion:
          'Відкрити архів (ZIP, 7z, RAR, tar.gz…), переглянути вміст і видобути його із захистом від шкідливих архівів.',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Дистрибутиви Linux і термінал усередині них.',
      },
      portapapeles: r21Uk.portapapeles.lista,
      windowsSandbox: {
        nombre: 'Тестова машина',
        descripcion:
          'Спробуйте щось в одноразовій машині, що стирається після закриття. У Windows — Windows Sandbox, у Linux — QEMU, у macOS — UTM або QEMU.',
      },
      edicionWindows: {
        nombre: 'З Home на Pro',
        descripcion: 'Випуск Windows і офіційний посібник переходу на Pro.',
      },
      ohMyPosh: {
        nombre: 'Налаштування термінала',
        descripcion:
          'Шрифт Nerd Font, тема Oh My Posh і вигляд Windows Terminal; посібник для Linux і macOS.',
      },
      chmod: {
        nombre: 'Права chmod',
        descripcion: 'Прапорці, вісімковий і символьний запис, для серверів Linux і macOS.',
      },
      inspectorHttp: {
        nombre: 'Інспектор вебхуків',
        descripcion: 'Отримуйте й аналізуйте HTTP-запити та вебхуки на локальній адресі.',
      },
      clienteHttp: {
        nombre: 'HTTP-клієнт',
        descripcion: 'Пробуйте API: запити, середовища, колекції та історія.',
      },
      captura: {
        nombre: 'Захоплення екрана',
        descripcion:
          'Знімок області, вікна або екрана зі швидким редактором, а також запис екрана у відео.',
      },
      guiaTuneles: {
        nombre: 'Посібник із тунелів',
        descripcion: 'Cloudflare і ngrok крок за кроком, з командами для копіювання.',
      },
      guiaHttp: {
        nombre: 'Посібник із HTTP',
        descripcion: 'Коди стану та методи, з пошуком і прикладами.',
      },
      guiaGit: {
        nombre: 'Посібник із Git і GitHub',
        descripcion: 'Команди та робочі процеси, з лабораторією для безпечної практики.',
      },
      limpiezaDisco: {
        nombre: 'Очищення диска',
        descripcion:
          'Аналіз і видалення тимчасових файлів та відновлюваних кешів із попереднім переглядом і підтвердженням.',
      },
      editor: {
        nombre: 'Редактор коду',
        descripcion:
          'Редагування текстових файлів із підсвічуванням, резервною копією та підтверджуваним збереженням.',
      },
      compartir: {
        nombre: 'Поділитися папкою або файлом',
        descripcion:
          'Публікація папки або файлу в інтернеті за тимчасовим посиланням, лише для читання.',
      },
      miRed: {
        nombre: 'Моя мережа',
        descripcion:
          'Папки, до яких цей комп’ютер надає доступ, пристрої локальної мережі та тест швидкості. Без віддаленого керування.',
      },
      usoDisco: {
        nombre: 'Використання диска',
        descripcion:
          'Що займає місце на диску чи в папці: дерево, найбільші файли й папки, за розширеннями.',
      },
      diffCarpetas: {
        nombre: 'Порівняння папок',
        descripcion:
          'Порівнює дві папки: лише в одній, лише в іншій і відмінні, з відмінностями кожного файлу.',
      },
      contrasenas: {
        descripcion:
          'Створення надійних паролів і перевірка стійкості пароля — усе на цьому комп’ютері.',
      },
      nit: {
        nombre: 'Контрольна цифра NIT',
        descripcion:
          'Обчислення контрольної цифри колумбійського NIT (DIAN) і копіювання повного NIT.',
      },
      listaComas: {
        nombre: 'Список ↔ коми',
        descripcion:
          'Перетворити список (по одному в рядку, як стовпець Excel) на значення через кому для SQL і навпаки.',
      },
    },
    secciones: {
      codigo: 'Код',
      red: 'Мережа',
      seguridad: 'Безпека',
      archivos: 'Файли та медіа',
      sistema: 'Система',
    },
    tarjetas: {
      ...p8Uk.tarjetas,
      clienteHttp: {
        nombre: 'HTTP-клієнт',
        descripcion:
          'Тестування API та отримання вебхуків: запити, колекції, історія та інспектор.',
      },
      comparar: {
        nombre: 'Порівняння',
        descripcion: 'Тексти та папки: відмінності поруч.',
      },
      qr: {
        nombre: 'QR',
        descripcion: 'З тексту чи посилання, а також щоб інші могли підключитися до вашого Wi-Fi.',
      },
      guias: {
        nombre: 'Посібники',
        descripcion: 'HTTP, тунелі та Git, з прикладами й командами для копіювання.',
      },
    },
    pestanas: {
      ...p8Uk.pestanas,
      diff: 'Тексти',
      diffCarpetas: 'Папки',
      qr: 'QR',
      qrWifi: 'Wi-Fi',
      clienteHttp: 'Клієнт',
      inspectorHttp: 'Інспектор вебхуків',
      guiaHttp: 'HTTP',
      guiaTuneles: 'Тунелі',
      guiaGit: 'Git',
      optimizarWindows: 'Налаштування',
      inicioWindows: 'Програми автозапуску',
      appsWindows: 'Застосунки Windows',
      servidoresDns: 'DNS-сервери',
    },
    grabar: {
      ayuda:
        'У WolfCore Dev немає власної програми запису: він відкриває ту, що вже є у вашій системі. Відео зберігається там, куди його зберігає цей інструмент.',
      abrir: 'Відкрити програму запису',
      abierta: 'Відкрито «Ножиці». Виберіть область екрана й натисніть «Почати».',
      noSePudo:
        'Не вдалося відкрити «Ножиці» звідси. Скористайтеся одним із поєднань клавіш із посібника.',
      guiaTitulo: 'Як записувати у вашій системі',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Натисніть Win + Shift + R, щоб записувати через «Ножиці».',
            'Якщо «Ножиці» не оновлено, натисніть Win + Alt + R, щоб записувати через ігрову панель Xbox.',
            "Зупиніть запис кнопкою на панелі, що з'явиться вгорі.",
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'Натисніть Cmd + Shift + 5, щоб відкрити панель захоплення.',
            'Виберіть запис усього екрана або вибраної частини.',
            'Натисніть «Запис», а щоб завершити — кнопку зупинки в рядку меню.',
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            'У кожному середовищі робочого столу є програма запису: у GNOME — Ctrl + Alt + Shift + R, у KDE — Spectacle.',
            'Якщо її немає, встановіть OBS Studio або SimpleScreenRecorder із менеджера пакетів.',
          ],
        },
      },
    },
    errores: {
      regex: (detalle: string | null) =>
        detalle ? `Недопустимий вираз: ${detalle}` : 'Недопустимий вираз.',
      regexDetalle: {
        corchete: 'не закрито дужку «[».',
        parentesis: 'не закрито дужку «(».',
        parentesisSobra: 'у закривної дужки «)» немає відкривної.',
        nadaQueRepetir: 'у квантифікатора («*», «+», «?» або «{}») немає що повторювати.',
        barraAlFinal: 'шаблон не може закінчуватися зворотною похилою рискою.',
        rangoInvertido: 'діапазон у класі символів перевернуто (наприклад, «z-a»).',
        cuantificador: 'квантифікатор «{}» неповний або його числа переплутано.',
        grupo: 'недопустима назва чи вигляд групи.',
        escape: 'недопустима escape-послідовність зі зворотною похилою рискою.',
      },
    },
    busqueda: {
      excluir: 'Також пропускати (через кому)',
      incluirPesadas: 'Включати важкі папки (node_modules, vendor, .git…)',
      contexto: 'Рядки контексту',
      grupoNombres: (n: number) => `За назвою (${n})`,
      grupoContenido: (n: number) => `За вмістом (${n})`,
      carpeta: 'папка',
      listaAria: 'Результати пошуку',
      atajos:
        '↑ ↓ — переміщення, Enter — відкрити в редакторі, Esc — скасування або повернення до тексту.',
      sensible: (n: number) => `Конфіденційний файл: збіг у рядку ${n} (вміст не показується).`,
      mostrarMas: (n: number) => `Показати ще ${n}`,
      linea: (n: number) => `рядок ${n}`,
      sinGrupo: 'У цій групі немає результатів.',
      topeBytes: 'Досягнуто ліміту читання: звузьте пошук.',
    },
    compartir: {
      instaladores:
        'Програми та інсталятори (.exe, .msi) теж передаються навіть понад 8 МБ, якщо за вмістом вони справді такими є.',
      navegadorBloquea:
        'Chrome, Edge і SmartScreen можуть попереджати про завантаження програм (.exe, .msi) із маловідомих адрес або блокувати його: це захист у браузері того, хто завантажує, а не збій. Він може вибрати «Зберегти», або ви можете надіслати програму в .zip.',
      clave: {
        pedir: "Вимагати ім'я користувача й пароль на додачу до посилання",
        usuario: "Ім'я користувача",
        clave: 'Пароль',
        generar: 'Згенерувати інший',
        copiar: 'Копіювати пароль',
        ayuda:
          'Той, хто відкриє посилання, побачить вікно браузера із запитом цих даних. Вони передаються зашифрованими через тунель (HTTPS), а WolfCore Dev ніколи не записує їх у журнал. Передавайте їх іншим каналом, а не разом із посиланням.',
      },
      explicacionResumen: 'Публікує папку або файл в інтернеті: лише читання і тимчасове посилання',
      explicacion:
        "Публікує папку або файл із цього комп'ютера в інтернеті за тимчасовим посиланням. Лише для читання: будь-хто, у кого є посилання, може переглядати й завантажувати, але не вивантажувати чи змінювати. У посиланні є секретний код, воно спливає у вибраний вами час і закривається під час виходу з WolfCore Dev. Файли .env, ключі, папка .git і сайти зі справжніми даними ніколи не публікуються.",
      eleccion: 'Що опублікувати',
      elegirCarpeta: 'Вибрати папку…',
      elegirArchivo: 'Вибрати файл…',
      elegido: 'Вибрано',
      duracion: 'Припинити доступ через',
      duraciones: {
        m15: '15 хвилин',
        h1: '1 година',
        h4: '4 години',
        h24: '24 години',
        d7: '7 днів',
      },
      recibir: {
        subcarpeta:
          'Збережеться в новій порожній підпапці («Recibidos» з датою й часом) усередині неї, ніколи поруч із тим, що в ній уже є.',
        neutralizado: 'Перейменовано на .txt',
        neutralizadoAyuda:
          'Windows відкрив би чи обробив цей файл під час простого перегляду папки (ярлики, desktop.ini…): додано .txt, щоб він нічого не робив.',
        sinEspacio:
          'Завантаження відхилено: на диску недостатньо вільного місця (завжди лишається 1 ГБ або 5 %).',
        avisoTunel:
          'Тунель може обмежувати кожне надсилання: зі швидким Cloudflare файли понад приблизно 100 МБ можуть не пройти, навіть якщо ліміт більший.',
        resumen: 'Публікує папку чи файл за тимчасовим посиланням або приймає файли від інших',
        explicacion:
          'У режимі «Приймати файли» посилання відкриває сторінку завантаження: будь-хто, хто його має, може надіслати файли до вибраної папки в межах лімітів. Імена очищуються, нічого не перезаписується, кожен файл позначається як отриманий з інтернету (Windows обробляє його обережно, як завантажений), а виконувані типи позначаються. Приймання теж спливає й закривається, коли ви виходите з WolfCore Dev.',
        duracion: 'Припинити приймання через',
        dejar: 'Припинити приймання',
        cierreAyuda:
          'Закривається саме після закінчення строку або коли заповнено загальний ліміт. Якщо місце лишилося, але наступний файл не вміщується, лишається відкритим до закінчення строку або доки ви його не закриєте.',
        sinMarca: 'Без позначки інтернету',
        activar: 'Приймати файли замість поширення',
        aviso:
          'Будь-хто з посиланням зможе завантажувати файли до вибраної папки в межах встановлених лімітів. Отримане може містити віруси: не відкривайте нічого неочікуваного, особливо позначене як виконуване.',
        destino: 'Папка призначення',
        elegirDestino: 'Вибрати папку призначення…',
        topeArchivo: 'Ліміт на файл (МБ)',
        topeTotal: 'Загальний ліміт (МБ)',
        topesAyuda:
          'Після досягнення загального ліміту або часу завершення приймання закривається само. Імена очищуються, нічого не перезаписується: якщо ім’я зайняте, додається (1), (2)…',
        topeInvalido: 'Ліміт на файл не може перевищувати загальний.',
        iniciar: 'Приймати…',
        vacioTitulo: 'Файли не приймаються',
        vacioTexto:
          'Виберіть папку, куди зберігатиметься надіслане. Нічого не відкриється без вашого підтвердження.',
        confirmarTitulo: 'Приймання файлів з інтернету',
        confirmarPregunta: 'Відкрити сторінку завантаження в інтернеті?',
        confirmarAviso: (dur: string, total: string) =>
          `Протягом ${dur} від моменту готовності посилання будь-хто, хто його має, зможе завантажити до ${total} у цю папку.`,
        confirmarBoton: 'Відкрити сторінку завантаження',
        activa: 'Триває приймання файлів',
        contador: (archivos: number, recibido: string, total: string) =>
          `Файли: ${archivos} · ${recibido} з ${total}`,
        porArchivo: (max: string) => `до ${max} на файл`,
        abrirCarpeta: 'Відкрити папку',
        recibidos: 'Отримані файли',
        vacioRecibidos: 'Поки нічого не надійшло.',
        ejecutable: 'Виконуваний',
        ejecutableAyuda:
          'Позначені як виконувані файли можуть запустити код під час відкриття: відкривайте їх, лише якщо чекали на них і довіряєте відправникові.',
        col: { hora: 'Час', nombre: 'Назва', tamano: 'Розмір' },
        finTope: 'Ліміт досягнуто: сторінку завантаження й тунель закрито.',
        venceFecha: (cuando: string, restan: string) => `Спливає ${cuando} (${restan})`,
      },
      tunel: 'Тунель',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare (швидкий, без облікового запису)',
        ngrok: 'ngrok (з вашим токеном)',
      },
      ngrokSinToken: 'ngrok потрібен ваш токен: збережіть його в параметрах тунелю якогось сайту.',
      compartir: 'Поділитися…',
      modo: {
        enlace: 'Посилання (тунель)',
        ftp: 'Локальна мережа через FTP',
        activo: 'Активно',
        irFtp: 'Поділитися в локальній мережі через FTP',
      },
      ftp: {
        avisoTitulo: 'FTP не шифрується',
        aviso:
          'Ім’я користувача, пароль і файли передаються мережею відкрито: їх може побачити будь-хто в ній. Використовуйте лише в довірених мережах (вдома чи в офісі). Для інтернету чи публічних мереж використовуйте посилання з тунелем.',
        explicacion:
          'Відкриває FTP-сервер лише на час спільного доступу, з новими іменем користувача та паролем. Комп’ютери вашої локальної мережі підключаються FTP-клієнтом (FileZilla, WinSCP або Провідник).',
        soloLectura:
          'Типово лише читання: можна переглядати й завантажувати, але нічого не можна змінити чи видалити.',
        permitirSubir: 'Дозволити надсилання файлів',
        permitirSubirAyuda:
          'Надіслане потрапляє в нову підпапку «Recibidos …» у спільній папці: з безпечними іменами, без перезапису, з позначкою «отримано з іншого комп’ютера» та в цих межах. Нічого не видаляється й не перейменовується.',
        subirSoloCarpeta: 'Щоб дозволити надсилання, надайте доступ до папки.',
        iniciar: 'Поділитися через FTP…',
        abriendo: 'Відкриття FTP…',
        activa: 'Доступно в локальній мережі через FTP',
        direccion: 'Адреса',
        copiarDireccion: 'Копіювати адресу FTP',
        usuario: 'Користувач',
        clave: 'Пароль',
        mostrarClave: 'Показати',
        ocultarClave: 'Сховати',
        qr: 'QR-код адреси FTP',
        qrAviso: 'Містить лише адресу: пароль вводиться під час підключення.',
        ayudaCliente:
          'На іншому комп’ютері відкрийте адресу в Провіднику або FTP-клієнті (пасивний режим) і введіть ім’я користувача та пароль. Якщо Windows запитає про брандмауер, дозвольте лише приватні мережі.',
        subidaEn: (carpeta: string) => `Надсилати можна в папку «${carpeta}».`,
        confirmarTitulo: 'Поділитися в локальній мережі через FTP?',
        confirmarPregunta:
          'Комп’ютери вашої локальної мережі зможуть переглядати й завантажувати це:',
        confirmarAviso: (duracion: string) =>
          `Будь-хто з іменем користувача та паролем зможе підключатися протягом ${duracion}. FTP не шифрується: використовуйте його лише в довіреній мережі. Доступ можна закрити раніше.`,
        confirmarAvisoSubir: (duracion: string, total: string) =>
          `Будь-хто з іменем користувача та паролем зможе підключатися протягом ${duracion} і надіслати до ${total}. FTP не шифрується: використовуйте його лише в довіреній мережі. Доступ можна закрити раніше.`,
        confirmarBoton: 'Поділитися через FTP',
        fin: {
          vencio: 'FTP закрито: час вичерпано.',
          tope: 'FTP закрито: досягнуто межі отримання.',
        },
        finRed:
          'FTP закрито: комп’ютер змінив мережу (інший локальний IP), і адреса перестала діяти. Поділіться знову, щоб отримати нову.',
        entradaBloqueada: 'Адресу заблоковано на 15 хв через забагато спроб',
        intrusoPasv: 'Інший комп’ютер спробував використати канал даних (відключено)',
        posibleIncompleto:
          'FTP не повідомляє загальний розмір: якщо інший комп’ютер обірвав передавання, файл може бути неповним. Порівняйте його розмір з оригіналом.',
        registroAyuda:
          'Входи, завантаження й надсилання з комп’ютерів вашої мережі (пароль ніколи не записується).',
        registroVacio: 'Ще ніхто не підключався.',
        entrada: 'Вхід',
        entradaFallida: 'Вхід відхилено',
        vacio: {
          titulo: 'Нічого не відкрито через FTP',
          texto:
            'Виберіть папку або файл, щоб поділитися ними з комп’ютерами вашої локальної мережі.',
        },
      },
      sinFtp: 'FTP не публікується через тунель: він не зашифрований, а тунель передає лише HTTP.',
      vacio: {
        titulo: 'Нічого не опубліковано',
        texto:
          'Виберіть папку або файл, щоб отримати тимчасове публічне посилання. Нічого не публікується, доки Ви не підтвердите.',
      },
      grandes:
        'Текстові файли чи файли невідомого типу розміром понад 8 МБ не публікуються, бо їх неможливо повністю перевірити; зображення, аудіо, відео та пакети (zip, 7z, gz, pdf) публікуються. У списку вони позначені.',
      comprimidos:
        'Стиснений файл (.zip, .7z, .gz) публікується як є, без перегляду вмісту: якщо в ньому є файл .env або ключі, їх буде опубліковано.',
      confirmar: {
        titulo: 'Опублікувати в інтернеті',
        pregunta: 'Опублікувати це в інтернеті?',
        rutaReal: 'Реальний шлях (посилання розкрито)',
        ruta: 'Точний шлях',
        aviso: (dur: string) =>
          `Це буде загальнодоступним в інтернеті протягом ${dur} з моменту, коли посилання буде готове. Будь-хто, у кого є посилання, зможе переглядати й завантажувати опубліковане.`,
        boton: 'Опублікувати в інтернеті',
      },
      abriendo: 'Відкриття тунелю…',
      activa: 'Доступно',
      enlace: 'Публічне посилання',
      copiar: 'Копіювати посилання',
      qr: 'QR-код посилання',
      vence: (hasta: string, restan: string) => `Спливає о ${hasta} (${restan})`,
      restan: (min: number) => (min <= 1 ? 'менше 1 хвилини' : `${min} хв`),
      dejar: 'Припинити доступ',
      fin: {
        vencio: 'Час вичерпано: сервер і тунель закрито.',
        tunel: 'Тунель закрився, і доступ припинено.',
      },
      registro: {
        titulo: 'Звернення',
        ayuda: "Останні 200, лише в пам'яті. У них ніколи не показується секретний код посилання.",
        vacioTitulo: 'Звернень поки немає',
        vacioTexto: "Щоразу, коли хтось відкриє посилання, це з'явиться тут.",
        col: {
          hora: 'Час',
          ip: 'IP',
          ruta: 'Шлях',
          codigo: 'Код',
        },
        sinPermiso: '(без правильного коду)',
      },
    },
    miRed: {
      conexion: {
        titulo: 'Ваше підключення',
        ayuda:
          'Як цей комп’ютер виходить у мережу. Читається на цьому комп’ютері, у мережу нічого не надсилається.',
        leyendo: 'Читання підключення…',
        sinConexion: 'Немає підключення: жоден адаптер не виходить у мережу.',
        tipos: {
          wifi: 'Wi-Fi',
          ethernet: 'Ethernet',
          vpn: 'VPN або тунель',
          otro: 'Інше підключення',
        },
        enUso: 'Використовується',
        copiarIp: 'Копіювати IP',
        velocidad: 'Швидкість каналу',
        redWifi: 'Мережа Wi-Fi',
        red: 'Мережа',
        mascara: 'Маска підмережі',
        ipv6Local: 'Локальний IPv6 каналу',
        puerta: 'Основний шлюз',
        dns: 'DNS-сервери',
        asignacion: 'Призначення',
        dhcp: 'Автоматично (DHCP)',
        fija: 'Статична (вручну)',
        vence: (fecha: string) => `оренда до ${fecha}`,
        perfil: 'Профіль мережі',
        masDetalles: 'Докладніше',
        adaptador: 'Адаптер',
        mac: 'MAC-адреса',
        servidorDhcp: 'DHCP-сервер',
        obtenida: 'Оренду отримано',
        otras: (cantidad: number) => `Інші активні підключення (${cantidad})`,
        sinSalida: 'Через цей адаптер немає виходу в мережу',
        ipPublica: 'Публічна IP',
        verIpPublica: 'Показати публічну IP',
        ayudaIpPublica:
          'Після натискання зовнішній сервіс (api.ipify.org) повідомляє, з якою IP вас видно в інтернеті. Нічого не зберігається.',
      },
      explicacionResumen:
        'Переглядайте мережу, не керуючи жодним комп’ютером: лише читання й запити',
      explicacion:
        'Переглядайте свою мережу, не керуючи жодним пристроєм: папки, до яких цей комп’ютер надає доступ, пристрої локальної мережі та тест швидкості. Застосунок лише читає й запитує дані: віддаленого керування, віддаленого робочого стола та виконання на інших пристроях немає.',
      carpetas: {
        titulo: 'Спільні папки цього комп’ютера',
        ayuda:
          'Те, що інші пристрої мережі можуть відкрити на цьому комп’ютері. Адміністративні ресурси Windows (C$, ADMIN$, IPC$) приховано, і видалити їх звідси не можна.',
        mostrarAdministrativas: 'Показати адміністративні ресурси',
        administrativa: 'Адміністративний',
        col: {
          nombre: 'Ім’я',
          ruta: 'Папка',
          descripcion: 'Опис',
          usuarios: 'Підключення',
          acciones: 'Дії',
        },
        dejar: 'Закрити спільний доступ',
        vacioTitulo: 'Немає спільних папок',
        vacioTexto: 'Жодну папку цього комп’ютера не відкрито для спільного доступу в мережі.',
        confirmar: {
          titulo: 'Закрити спільний доступ до папки',
          pregunta: (nombre: string) => `Закрити спільний доступ до «${nombre}»?`,
          efecto:
            'Інші пристрої більше не бачитимуть цю папку. Її файли не видаляються й не переміщуються.',
          uac: 'Потрібні права адміністратора: Windows покаже запит контролю облікових записів (UAC), який ви маєте прийняти. Якщо ви скасуєте його або не відповісте вчасно, нічого не зміниться.',
          entiendo:
            'Я розумію, що будуть запитані права адміністратора і що спільний доступ до папки буде закрито.',
          boton: 'Продовжити',
        },
        resultado: {
          quitada: (nombre: string) => `Спільний доступ до «${nombre}» закрито.`,
          cancelado: 'Запит Windows скасовано: нічого не змінено.',
          tiempo: 'Час на підтвердження запиту Windows минув: нічого не змінено.',
        },
      },
      equipos: {
        copiarIp: 'Копіювати IP',
        origen: {
          dns: 'Ім’я зі зворотного DNS',
          netbios: 'Ім’я з NetBIOS',
          mdns: 'Ім’я з mDNS',
          este_equipo: 'Ім’я цього комп’ютера',
        },
        estado: {
          enLinea: 'У мережі',
          soloArp: 'Є в таблиці ARP',
          esteEquipo: 'Цей комп’ютер',
          puerta: 'Шлюз',
          desconocido: 'Невідоме',
          suyo: 'Ваше',
          ayudaSoloArp:
            'Цей комп’ютер нещодавно звертався до нього, але він не відповів на ping: можливо, він вимкнений або не відповідає.',
        },
        titulo: 'Пристрої локальної мережі',
        ayuda:
          'Читання використовує ARP-таблицю цього комп’ютера (пристрої, з якими він уже обмінювався даними): воно миттєве й нічого не надсилає в мережу.',
        leer: 'Прочитати мережу',
        redActiva: 'Активна мережа',
        perfil: {
          privado: 'приватна мережа',
          publico: 'публічна мережа',
          dominio: 'доменна мережа',
          desconocido: 'профіль невідомий',
        },
        publica:
          'У публічних мережах інші пристрої не переглядаються. Щоб зробити мережу приватною у Windows: Параметри › Мережа й Інтернет › Властивості › Мережевий профіль.',
        tunel: 'Активна мережа — це VPN або тунель, тому інші пристрої не переглядаються.',
        ipEsteEquipo: 'IP цього пристрою',
        perfilDesconocido:
          'Не вдалося визначити, чи мережа приватна, чи публічна, тому інші пристрої не переглядаються.',
        sinRed: 'Немає активної приватної мережі для перегляду.',
        escanear: 'Знайти пристрої',
        progreso: (hechos: number, total: number) => `Перевірено адрес: ${hechos} із ${total}…`,
        escaneoListo: (cantidad: number, red: string) =>
          `Пошук у ${red} завершено: пристроїв у списку — ${cantidad}.`,
        escaneoCancelado: (hechos: number, total: number) =>
          `Пошук скасовано після перевірки адрес: ${hechos} із ${total}.`,
        vacioTitulo: 'Немає пристроїв для показу',
        vacioTexto:
          'Натисніть «Прочитати мережу», щоб побачити пристрої, які цей комп’ютер уже знає, нічого не надсилаючи в мережу. Якщо ви вже це зробили, спробуйте «Знайти пристрої».',
        col: {
          estado: 'Стан',
          ip: 'IP-адреса',
          nombre: 'Ім’я',
          mac: 'MAC',
          fabricante: 'Виробник',
        },
        ping: 'Пінг',
        verCarpetas: 'Показати папки',
        ayudaDesconocido: 'Ви не позначили його як своє: це може бути чужак у вашій мережі.',
        esMio: 'Це моє',
        quitarConocido: 'Прибрати з моїх пристроїв',
        alias: 'Псевдонім',
        aliasTitulo: 'Дайте пристрою назву',
        aliasAyuda:
          'Назва, щоб упізнавати його в списку (напр. «Телефон Ани» або «Телевізор у вітальні»). Її бачите лише ви на цьому комп’ютері.',
        bloquear: 'Заблокувати в роутері',
        guiaBloqueo: {
          titulo: 'Заблокувати цей пристрій у роутері',
          intro:
            'Надійний спосіб виставити чужака — через панель вашого роутера, яка належить вам: так він залишається поза мережею по-справжньому, а не лише поки ваш комп’ютер увімкнений. WolfCore Dev не розриває з’єднання інших пристроїв (це був би напад); справжнє блокування виконує роутер.',
          pasos: [
            'Скопіюйте MAC-адресу пристрою кнопкою нижче.',
            'Відкрийте панель роутера. Зазвичай вона запитує ім’я користувача й пароль, указані на наклейці самого роутера.',
            'Знайдіть «Контроль доступу», «Фільтрацію MAC» або список підключених пристроїв.',
            'Додайте цю MAC до списку блокування або змініть пароль Wi-Fi (WPA2/WPA3), щоб невідомі пристрої більше не під’єднувалися.',
          ],
          abrir: 'Відкрити роутер',
          copiarMac: 'Копіювати MAC',
          sinRouter: 'Роутера цієї мережі немає у списку. Прочитайте мережу ще раз.',
          cerrar: 'Зрозуміло',
        },
        confirmar: {
          nombres:
            'Щоб дізнатися імена, запит імені (DNS, NetBIOS і mDNS) надсилається лише знайденим комп’ютерам. Не більше 16 одночасно і не більше 40 адрес на секунду.',
          titulo: 'Пошук пристроїв у вашій мережі',
          texto: (red: string, cantidad: number) =>
            `На кожну з ${cantidad} адрес у ${red} буде надіслано пінг — по черзі й з обмеженням швидкості, щоб знайти пристрої.`,
          adaptador: (nombre: string) => `Мережевий адаптер: ${nombre}.`,
          limites:
            'Переглядається лише ваша активна приватна мережа (не більше 254 адрес). Порти не перевіряються, доступу до пристроїв немає. Ви можете скасувати в будь-який момент.',
          boton: 'Знайти пристрої',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `Відповідей: ${recibidos} із ${enviados} · середнє ${media} мс`,
        sinRespuesta: (enviados: number) => `0 із ${enviados} · немає відповіді`,
      },
      recursos: {
        titulo: (ip: string) => `Спільні папки ${ip}`,
        vacio: 'Цей пристрій не надає доступ до видимих папок.',
        ayuda:
          'Вони відкриваються в Провіднику. Якщо пристрій запитує ім’я користувача й пароль, їх запитує Windows, а не цей застосунок.',
        abrir: 'Відкрити',
        fallo: {
          denegado: 'Пристрій не показує свої папки без облікових даних.',
          inaccesible: 'Не вдалося підключитися до пристрою.',
          error: 'Не вдалося запитати папки цього пристрою.',
        },
      },
      velocidad: {
        titulo: 'Тест швидкості',
        ayuda: (mb: number) =>
          `Вимірює затримку, швидкість завантаження й віддачі вашого інтернет-з’єднання. Витрачає близько ${mb} МБ даних.`,
        nota: 'Цей тест вимірює реальну швидкість вашого з’єднання зараз, відносно Cloudflare. Вона може бути нижчою за швидкість за тарифом у провайдера (50, 100 або 200 Мб): впливають Wi-Fi, час доби та інші підключені пристрої. Для порівняння підключіть комп’ютер кабелем.',
        medir: 'Виміряти швидкість',
        fases: {
          latencia: 'Вимірювання затримки…',
          bajada: 'Вимірювання швидкості завантаження…',
          subida: 'Вимірювання швидкості віддачі…',
        },
        latencia: 'Затримка',
        bajada: 'Завантаження',
        subida: 'Віддача',
        cancelada: 'Вимірювання скасовано: показано те, що встигли виміряти.',
        incompleta: 'Одне з вимірювань досягло граничного часу: це значення приблизне.',
        confirmar: {
          titulo: 'Виміряти швидкість',
          texto: (bajada: number, subida: number, total: number) =>
            `Буде завантажено близько ${bajada} МБ і надіслано близько ${subida} МБ до Cloudflare (speed.cloudflare.com): разом близько ${total} МБ даних. Якщо ваш трафік обмежений, враховуйте цю витрату.`,
          privacidad:
            'Жодні ваші дані не надсилаються: надсилаються лише нулі. Ви можете скасувати в будь-який момент.',
          boton: 'Виміряти',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          'Кожен блок — це тека або файл, а його площа пропорційна зайнятому місцю. Натисніть на теку, щоб увійти в неї, а щоб повернутися, скористайтеся «На рівень вище» або шляхом угорі. Кольори показують тип файлу.',
        subir: 'На рівень вище',
        entrar: 'Увійти в цю теку',
        camino: 'Де ви перебуваєте',
        sinBloques: 'Тут нічого малювати: тека порожня або все в ній дуже мале.',
        tipos: 'Кольори за типом файлів',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre}: ${tamano} (${delActual} поточної теки, ${deTotal} від загального обсягу)`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen: 'Що займає місце: читає лише імена й розміри, нічого не змінює',
      explicacion:
        "Показує, що займає місце на диску чи в папці. Читає лише назви й розміри (ніколи вміст), не переходить за посиланнями та точками з'єднання й працює в окремому процесі. Нічого не видаляє, не переміщує й не змінює.",
      unidades: 'Диски',
      unidad: (ruta: string, etiqueta: string) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre: string, total: string) => `вільно ${libre} із ${total}`,
      sinUnidades: 'Не вдалося прочитати список дисків. Ви можете вибрати папку.',
      elegirCarpeta: 'Вибрати папку…',
      analizando: 'Аналіз…',
      leyendo: 'Читання',
      progreso: (archivos: string, carpetas: string, bytes: string) =>
        `файлів: ${archivos} · папок: ${carpetas} · ${bytes}`,
      cancelar: 'Скасувати',
      cancelado: 'Аналіз скасовано.',
      resumen: (total: string, archivos: string, carpetas: string) =>
        `${total}; файлів: ${archivos}, папок: ${carpetas}`,
      duracion: (segundos: string) => `Тривало ${segundos} с.`,
      vistas: {
        mapa: 'Карта',
        arbol: 'Дерево',
        carpetas: 'Папки',
        archivos: 'Файли',
        extensiones: 'Розширення',
        barras: 'Смуги',
      },
      arbolAyuda:
        'Відсортовано за розміром. Показано лише папки й файли, які важать не менше 0,5 % від загального обсягу; решта підсумовується в «Інше».',
      carpetasAyuda:
        '50 папок із найбільшою власною вагою: скільки важать файли, що лежать безпосередньо в них, без урахування вкладених папок.',
      archivosAyuda: '50 найбільших файлів.',
      extensionesAyuda:
        '20 розширень, що займають найбільше місця; решта потрапляє в «Інші розширення».',
      col: {
        tipo: 'Тип',
        uso: 'Зайнято',
        nombre: 'Назва',
        tamano: 'Розмір',
        porcentaje: 'Від загального',
        archivos: 'Файли',
        ruta: 'Шлях',
        extension: 'Розширення',
      },
      otros: (n: string) => `Інше (дрібних файлів: ${n})`,
      sinExtension: '(без розширення)',
      otrasExtensiones: 'Інші розширення',
      expandir: (nombre: string) => `Розгорнути ${nombre}`,
      contraer: (nombre: string) => `Згорнути ${nombre}`,
      abrir: 'Відкрити в провіднику',
      copiar: 'Копіювати шлях',
      denegada: 'Не вдалося прочитати',
      avisos: {
        enlaces: (n: number) =>
          `${plural(n, "посилання чи точку з'єднання не відстежено, і воно враховується", "посилання чи точки з'єднання не відстежено, і вони враховуються", "посилань чи точок з'єднання не відстежено, і вони враховуються")} як 0.`,
        denegados: (n: number) =>
          `${plural(n, 'елемент не вдалося прочитати', 'елементи не вдалося прочитати', 'елементів не вдалося прочитати')} (немає прав або він змінився під час аналізу). Без прав адміністратора деякі системні папки прочитати неможливо: цей інструмент їх не запитує.`,
        enlacesDuros: (n: number) =>
          `${plural(n, 'додаткову назву', 'додаткові назви', 'додаткових назв')} файлів із жорсткими посиланнями не враховано двічі.`,
        enlacesDurosIncompleto:
          'Жорстких посилань було так багато, що реєстр переповнився: у підсумку якийсь файл може бути врахований двічі.',
        truncado: 'Досягнуто максимальної глибини: деякі папки не враховано.',
        tamanoLogico:
          'Розміри логічні (те, що повідомляє кожен файл), а не зайняте на диску місце: файли OneDrive «лише в мережі», стиснуті та розріджені файли можуть відрізнятися.',
        verEnlaces: 'Показати посилання, за якими не переходили',
      },
      limpieza: {
        titulo: 'Звільнити місце',
        texto:
          'Цей інструмент лише вимірює. Щоб видалити тимчасові файли та відновлювані кеші чи невикористовувані версії служб, скористайтеся тим, що вже є:',
        temporales: 'Очищення диска',
        versiones: 'Невикористовувані версії (Служби)',
      },
      vacio: {
        titulo: 'Аналізу поки немає',
        texto: 'Виберіть диск або папку, щоб побачити, що займає місце. Нічого не змінюється.',
      },
      sinContenido: {
        titulo: 'Нічого рахувати',
        texto: 'У цій папці немає файлів, які можна прочитати.',
      },
      barras: {
        ayuda:
          'Кожен рядок — папка або файл поточної папки, від більшого до меншого, з відсотком і розміром. Натисніть папку (зі знаком ›), щоб увійти; повернутися можна кнопкою «На рівень вище» або шляхом угорі. Кільце лише підсумовує розподіл.',
        resto: (n: string, total: string) => `І ще ${n} менших елементів (усього ${total})`,
      },
    },
    diffCarpetas: {
      explicacionResumen: 'Порівнює дві папки, нічого в них не змінюючи',
      explicacion:
        'Порівнює дві папки, нічого в них не змінюючи: що є лише в одній, лише в іншій і що відрізняється. Не переходить за посиланнями й працює в окремому процесі.',
      carpetaA: 'Папка A',
      carpetaB: 'Папка B',
      elegir: 'Вибрати папку',
      sinElegir: 'Не вибрано',
      comparar: 'Порівняти',
      comparando: 'Порівняння…',
      cancelar: 'Скасувати',
      cancelada: 'Порівняння скасовано.',
      iguales: 'Дві папки однакові.',
      grupoSoloA: 'Лише в A',
      grupoSoloB: 'Лише в B',
      grupoDistintos: 'Відрізняються',
      grupo: (nombre: string, n: number) => `${nombre} (${n})`,
      vacio: 'Немає',
      resumen: (a: number, b: number, iguales: number) =>
        `A: файлів ${a} · B: файлів ${b} · однакових ${iguales}`,
      truncado: 'Досягнуто ліміту (файли, глибина чи розмір): список неповний.',
      recortado: (mostrados: number, total: number) =>
        `Файлів більше, ніж показано (${mostrados} із ${total}).`,
      sinComparar: (n: number) =>
        `${plural(n, 'великий файл', 'великі файли', 'великих файлів')} з однаковим розміром не порівнювалися за вмістом.`,
      omitidos: (n: number) =>
        `${plural(n, "посилання, точку з'єднання чи особливий елемент пропущено", "посилання, точки з'єднання чи особливі елементи пропущено", "посилань, точок з'єднання чи особливих елементів пропущено")}.`,
      motivoTamano: 'різний розмір',
      motivoContenido: 'той самий розмір, інший вміст',
      tamano: (a: string, b: string) => `A: ${a} · B: ${b}`,
      elegirArchivo:
        'Виберіть у списку файл із групи «Відрізняються», щоб побачити його відмінності.',
      soloEnUno: (lado: string) => `Цей файл існує лише в ${lado}.`,
      cargando: 'Читання файлів…',
      binario: 'Файли відрізняються, але не є текстовими: відмінності не показуються.',
      sensible:
        'Конфіденційний файл (.env, ключі чи справжні дані): він відрізняється, але його вміст не показується. Його можна відкрити в редакторі, який запросить посилене підтвердження.',
      tope: (kb: number) =>
        `Файли відрізняються, але перевищують ${kb} КБ: текстові відмінності не показуються.`,
      demasiadoDistinto: 'Файли настільки різні, що порядкові відмінності не показуються.',
      saltos: {
        lf: 'LF',
        crlf: 'CRLF',
        mixto: 'змішані закінчення рядків',
        ninguno: 'без закінчень рядків',
      },
      saltosDistintos: (a: string, b: string) => `Закінчення рядків: у A — ${a}, у B — ${b}.`,
      soloSaltos:
        'Текст рядків однаковий: змінюються лише закінчення рядків (зокрема останнє в кінці файлу) або BOM.',
      resumenArchivo: (agregadas: number, quitadas: number) =>
        `${plural(agregadas, 'рядок додано', 'рядки додано', 'рядків додано')}, ${quitadas} видалено`,
      truncadoArchivo: 'Показано лише перші рядки.',
      lineasIguales: (n: number) => `… однакових рядків: ${n} …`,
      abrirA: 'Відкрити A в редакторі',
      abrirB: 'Відкрити B в редакторі',
      atajos: '↑ ↓ — переміщення, Enter — переглянути відмінності, Esc — скасування.',
      listaAria: (grupo: string) => `Файли: ${grupo}`,
      detalleAria: 'Відмінності файлів',
    },
    clienteHttp: {
      mas: 'Ще',
      pestanas: {
        etiqueta: 'Розділи HTTP-клієнта',
        peticion: 'Запит',
        coleccion: 'Колекція',
        historial: 'Історія',
        entornos: 'Середовища',
      },
      entorno: 'Середовище',
      sinEntorno: 'Без середовища',
      metodo: 'Метод',
      url: 'URL',
      urlPlaceholder: 'https://api.example.test/path або {{base}}/path',
      enviar: 'Надіслати',
      enviarAtajo: 'Надіслати (Ctrl+Enter)',
      cancelar: 'Скасувати',
      nueva: 'Новий',
      guardar: 'Зберегти в колекцію',
      nombre: 'Назва',
      nombrePlaceholder: 'Назва запиту',
      guardada: 'Запит збережено',
      ayudaVariables: 'Використовуйте {{variable}}, щоб брати значення з вибраного середовища.',
      secciones: {
        params: 'Параметри',
        cabeceras: 'Заголовки',
        cuerpo: 'Тіло',
        auth: 'Автентифікація',
        opciones: 'Параметри запиту',
      },
      par: {
        clave: 'Назва',
        valor: 'Значення',
        agregar: 'Додати рядок',
        quitar: 'Видалити рядок',
        activa: 'Рядок увімкнено',
        falta: 'Секрет відсутній: введіть його, щоб можна було надіслати.',
      },
      cuerpo: {
        tipo: 'Тип тіла',
        ninguno: 'Немає',
        json: 'JSON',
        form: 'Форма (urlencoded)',
        multipart: 'Multipart (лише текст)',
        raw: 'Сирий текст',
        tipoContenido: 'Content-Type',
        texto: 'Вміст',
        multipartAyuda: 'Лише текстові поля: файли з диска не надсилаються.',
      },
      auth: {
        tipo: 'Тип',
        ninguna: 'Немає',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'API-ключ',
        token: 'Токен',
        usuario: 'Користувач',
        clave: 'Пароль',
        nombre: 'Назва заголовка чи параметра',
        en: 'Надсилати в',
        cabecera: 'Заголовок',
        query: 'Рядок запиту',
        ayuda:
          'Значення зберігається в зашифрованому системою вигляді; колекція, історія та середовища зберігають лише посилання на нього.',
      },
      secreto: {
        guardado: 'Збережено (у зашифрованому вигляді). Введіть, щоб замінити.',
        mostrar: 'Показати',
        ocultar: 'Приховати',
        quitar: 'Видалити',
        valor: 'Збережене значення',
        porNombre: 'Воно буде збережене в зашифрованому вигляді, бо назва схожа на секрет.',
      },
      opciones: {
        plazo: 'Тайм-аут (секунди)',
        plazoAyuda: 'Від 1 до 120 секунд.',
        ignorarCert: 'Ігнорувати помилки сертифіката для цього запиту',
        ignorarAviso:
          "Небезпечно: з'єднання більше не перевіряється. Діє лише для цього запиту та його хоста. Сайти WolfCore .test уже перевіряються власним центром сертифікації.",
        limites:
          'Відповідь до 10 МБ і не більше 10 перенаправлень. Без збережених cookie та без системного проксі.',
      },
      respuesta: {
        enviando: 'Надсилання…',
        estado: 'Статус',
        tiempo: 'Час',
        tamano: 'Розмір',
        cuerpo: 'Тіло',
        cabeceras: 'Заголовки',
        redirecciones: 'Перенаправлення',
        vacioTitulo: 'Відповіді поки немає',
        vacioTexto: 'Введіть URL і натисніть «Надіслати». Запит надходить із WolfCore Dev.',
        binario: (bytes: number, tipo: string) =>
          `Двійкові дані, ${bytes} байт, тип ${tipo || 'невідомий'}.`,
        sinCuerpo: 'У відповіді немає тіла.',
        truncada: 'Відповідь перевищила 10 МБ: її обрізано, і вона неповна.',
        parcial: (mostrados: number) => `Показано перші ${mostrados} символів.`,
        sinRedirecciones: 'Перенаправлень не було.',
        salto: (n: number) => `Перехід ${n}`,
        urlFinal: 'Підсумковий URL',
        certIgnorado: 'Для цього запиту помилки сертифіката ігнорувалися.',
        caWolf: 'Перевірено центром сертифікації WolfCore Dev.',
        copiar: 'Копіювати тіло',
        copiado: 'Тіло скопійовано',
        formato: 'Відформатований JSON',
        crudo: 'Вихідний текст',
      },
      curl: {
        copiar: 'Копіювати як curl',
        incluir: 'Включити облікові дані',
        incluirAyuda:
          'Якщо не позначено, секретні значення виводяться як <secreto>. Якщо позначено, команда містить справжні облікові дані.',
        copiado: 'Команду curl скопійовано',
        importar: 'Імпорт curl',
        importarTitulo: 'Імпорт команди curl',
        importarAyuda:
          'Вставте команду curl. Вона читається лише як текст: нічого не виконується. Облікові дані потрапляють у зашифроване сховище.',
        importarPlaceholder:
          "curl -X POST https://api.example.test/path -H 'Accept: application/json'",
        importarBoton: 'Імпортувати',
        importada: 'Запит імпортовано в колекцію',
        avisos: {
          opcion_ignorada: (d: string) => `Параметр проігноровано: ${d}`,
          archivo_ignorado: (d: string) => `Файли на диску не читаються: ${d}`,
          inseguro_ignorado:
            '-k/--insecure проігноровано. Якщо він потрібен, увімкніть вручну «Ігнорувати помилки сертифіката».',
          comando_cortado: 'Усе, що йде після оператора оболонки (|, ;, &, >), проігноровано.',
          sin_evaluar:
            'У тексті були $(…), зворотні лапки або змінні оболонки: вони не обчислюються й залишаються текстом.',
          url_sin_esquema: 'В URL не було схеми: використано http://.',
          varias_urls: (d: string) => `Зайвий аргумент проігноровано: ${d}`,
          cabecera_invalida: (d: string) => `Недопустимий заголовок проігноровано: ${d}`,
          secretos_guardados:
            'Імпортовані облікові дані збережено в зашифрованому вигляді; колекція зберігає лише посилання на них.',
        },
      },
      coleccion: {
        vacioTitulo: 'Колекція порожня',
        vacioTexto: 'Збережіть запит або імпортуйте команду curl, щоб він був під рукою.',
        abrir: 'Відкрити',
        borrar: 'Видалити',
        borrada: 'Запит видалено',
      },
      historial: {
        vacioTitulo: 'Історії немає',
        vacioTexto:
          'Тут залишаються останні 100 запитів без облікових даних: конфіденційні заголовки показуються як ***.',
        abrir: 'Відкрити',
        limpiar: 'Очистити історію',
        sinRespuesta: 'Немає відповіді',
      },
      entornos: {
        vacioTitulo: 'Середовищ немає',
        vacioTexto:
          'Середовище задає змінні, як-от {{base}} чи {{token}}. Позначені як секретні зберігаються в зашифрованому вигляді.',
        nuevo: 'Нове середовище',
        nombre: 'Назва середовища',
        variable: 'Змінна',
        valor: 'Значення',
        secreta: 'Секрет',
        agregar: 'Додати змінну',
        quitar: 'Видалити змінну',
        guardar: 'Зберегти середовище',
        guardado: 'Середовище збережено',
        borrar: 'Видалити середовище',
        borrado: 'Середовище видалено',
        usar: 'Використовувати це середовище',
        activo: 'Активне',
        sinNombre: 'Введіть назву середовища.',
      },
    },
    imagenes: {
      accionRedimensionar: 'Змінити розмір',
      accionVectorizar: 'Векторизувати в SVG',
      accionMejorar: 'Покращити за допомогою ШІ',
      redimModo: 'Як змінити розмір',
      porPixeles: 'У пікселях',
      porPorcentaje: 'У відсотках',
      porDpi: 'За DPI',
      anchoPx: 'Ширина (px)',
      altoPx: 'Висота (px)',
      mantener: 'Зберігати пропорції',
      porcentajeEtiqueta: 'Відсоток',
      dpiOrigen: 'Початковий DPI',
      dpiDestino: 'Цільовий DPI',
      sufijoEtiqueta: 'Суфікс копії',
      copiaAviso: (s) =>
        `Поруч з оригіналом зберігається копія із суфіксом «${s}». Оригінал ніколи не змінюється і не перезаписується; якщо назва вже зайнята, додається (1).`,
      tamanoResultado: (a, b) => `Результат: ${a}×${b} px`,
      redimensionar: 'Змінити розмір',
      redimensionando: 'Зміна розміру…',
      elegirLote: 'Вибрати кілька зображень…',
      loteElegidas: (n) => `Вибрано зображень: ${n}`,
      loteProgreso: (h, total) => `Зображення ${h} з ${total}`,
      loteResumen: (ok, mal) =>
        mal === 0
          ? `Готово: створено копій — ${ok}.`
          : `Готово: створено копій — ${ok}, з помилкою — ${mal}.`,
      detener: 'Зупинити',
      copiaCreada: (archivo) => `Копію створено: ${archivo}`,
      midiendo: 'Вимірюється швидкість цього комп’ютера…',
      tiempoEstimado: (d) => `Орієнтовний час: ${d}`,
      colores: 'Кольори',
      detalle: 'Деталізація',
      detalleBajo: 'Низька',
      detalleMedio: 'Середня',
      detalleAlto: 'Висока',
      vectorizar: 'Векторизувати',
      vectorizando: 'Трасування…',
      vectorAviso:
        'Перед трасуванням зображення зменшується до 1200 px за довшою стороною. Добре підходить для логотипів, малюнків і знімків екрана з малою кількістю кольорів; фотографія вийде неточною, а файл — важким.',
      trazados: (n) => `Контурів: ${n}`,
      guardarSvg: 'Зберегти SVG',
      errorVectorizar:
        'Не вдалося векторизувати це зображення (можливо, у ньому забагато деталей).',
      sufijoVectorizada: '-vector',
      mejoraFactor: 'Коефіцієнт',
      mejoraTipo: 'Тип зображення',
      tipoFoto: 'Фото',
      tipoDibujo: 'Малюнок',
      mejoraConIa: (gpu) =>
        `ШІ працюватиме на вашій відеокарті (${gpu}). Нічого не залишає цей комп’ютер.`,
      avisoNoInstalada:
        'Програму покращення за допомогою ШІ не встановлено. Поки що використовується класичний метод (Lanczos): він збільшує зображення, але це НЕ ШІ і він не вигадує нових деталей.',
      avisoSinGpu:
        'Відеокарту, сумісну з Vulkan, не знайдено. Використовується класичний метод (Lanczos): він збільшує зображення, але це НЕ ШІ і він не вигадує нових деталей.',
      avisoAlterada:
        'Програма покращення змінилася після встановлення і не використовується. Застосовується класичний метод (Lanczos): він збільшує зображення, але це НЕ ШІ.',
      mejoraDescarga:
        'Необов’язкове завантаження офіційної програми (випуск проєкту на GitHub) з перевіркою відбитка SHA-256. Вона займає кілька МБ, а ваші зображення не залишають комп’ютер.',
      instalarMejora: 'Встановити програму покращення',
      instalandoMejora: 'Встановлення…',
      mejoraHonesta:
        'ШІ додає правдоподібні деталі, але не відновлює того, чого не було на зображенні. На дрібному тексті чи обличчях він може вигадувати риси: перевірте результат.',
      mejorar: 'Покращити',
      mejorando: 'Покращення…',
      cancelarMejora: 'Скасувати',
      mejoraCancelada: 'Покращення скасовано.',
      resultadoIa: (s) => `Покращено за допомогою ШІ за ${s} с.`,
      resultadoClasico: 'Збільшено класичним методом (Lanczos). Це не ШІ.',
      sufijoMejorada: '-enhanced',
      nombreCaptura: 'screenshot',
    },
    nit: {
      explicacionResumen: 'Як обчислюється контрольна цифра',
      explicacion:
        'DIAN множить кожну цифру NIT справа наліво на 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 і 71, додає добутки й ділить на 11. Якщо остача 0 або 1, це і є цифра; інакше цифра дорівнює 11 мінус остача. Обчислення виконується тут: RUT не запитується.',
      etiqueta: 'NIT (без контрольної цифри)',
      marcador: 'Напр.: 800.197.268',
      formatos:
        'Можна вводити з крапками, комами чи пробілами. Якщо додати дефіс і цифру (800197268-4), цю цифру буде перевірено.',
      dv: 'Контрольна цифра',
      completo: 'Повний NIT',
      copiar: 'Копіювати NIT',
      copiarSinPuntos: (nit) => `Копіювати ${nit}`,
      dvCorrecto: (dv) => `Введена цифра (${dv}) правильна.`,
      dvIncorrecto: (escrito, correcto) =>
        `Введена цифра (${escrito}) не збігається: правильна — ${correcto}.`,
      errores: {
        caracteres:
          'Вводьте лише цифри (дозволено крапки, коми, пробіли й дефіс перед контрольною цифрою).',
        largo: 'NIT має не більше 15 цифр.',
        dv: 'Після дефіса має бути одна цифра.',
      },
      calculoTitulo: 'Показати обчислення',
      calculo: (productos, suma, residuo, dv) =>
        `${productos} = ${suma}. Під час ділення ${suma} на 11 остача ${residuo}, тож цифра — ${dv}.`,
      cedulaTitulo: 'У cédula немає контрольної цифри.',
      cedula:
        'Контрольна цифра існує лише для NIT. Навіть якщо фізична особа використовує номер cédula як NIT, цифра належить NIT (вказана в RUT), а не cédula.',
      privacidad: 'Ніщо з введеного не залишає комп’ютер і не зберігається.',
    },
    listaComas: {
      explicacionResumen: 'Для чого це',
      explicacion:
        'Вставте стовпець Excel (по одному значенню в рядку) — і отримаєте значення через кому, готові для SQL-запиту (WHERE id IN (…)) або клітинки. Якщо вставити текст, розділений комами, крапками з комою чи табуляцією, він стане списком, по одному в рядку. Напрямок визначається сам, а все перетворюється просто тут, без мережі.',
      ejemplo:
        'Приклад: стовпець із 101, 102 і 103 стає «101,102,103»; з «Обгорнути в IN ( … )» — «IN (101,102,103)», готово для WHERE.',
      probarEjemplo: 'Спробувати приклад',
      entrada: 'Вхідний текст',
      marcador: 'Вставте сюди стовпець Excel або текст через кому',
      salida: 'Результат',
      formas: {
        lineas: 'по одному в рядку',
        tabulador: 'через табуляцію',
        puntoComa: 'через крапку з комою',
        punto: 'через крапку',
        coma: 'через кому',
        uno: 'один елемент',
        vacio: 'порожньо',
      },
      direcciones: {
        aComas: 'список → через кому',
        aLista: 'через роздільник → список (по одному в рядку)',
      },
      estado: (forma, direccion) => `Вхід: ${forma}. Перетворення: ${direccion}.`,
      forzada: '(вибрано вручну)',
      invertir: 'Змінити напрямок',
      automatica: 'Автоматичний напрямок',
      intercambiar: 'Поміняти місцями',
      opciones: {
        separador: 'Роздільник',
        comillas: 'Лапки',
        escapar: "Подвоювати внутрішні лапки (O'Brien → 'O''Brien')",
        quitarDuplicados: 'Прибрати повтори',
        quitarVacios: 'Прибрати порожні',
        recortar: 'Обрізати пробіли',
        ordenar: 'Сортувати',
        envolverIn: 'Обгорнути в IN ( … ) для SQL',
      },
      separadores: {
        coma: 'Кома (,)',
        comaEspacio: 'Кома і пробіл (, )',
        puntoComa: 'Крапка з комою (;)',
        punto: 'Крапка (.)',
        tabulador: 'Табуляція',
        saltoLinea: 'Новий рядок',
      },
      comillasOpciones: {
        auto: 'Автоматично',
        ninguna: 'Без лапок',
        simples: "Одинарні ('SQL')",
        dobles: 'Подвійні (")',
      },
      numeros:
        'Усі елементи — числа: з «Автоматично» в режимі SQL вони без лапок. Виберіть «Одинарні», якщо стовпець текстовий.',
      elementos: (n) => `Елементів: ${n}`,
      duplicados: (n) => `Прибрано повторів: ${n}`,
      vacios: (n) => `Прибрано порожніх: ${n}`,
      copiar: 'Копіювати результат',
      sinResultado: 'Введіть або вставте текст вище.',
      privacidad:
        'Усе перетворюється на цьому комп’ютері: нічого не виходить назовні й не зберігається.',
    },
    aparienciaTerm: {
      titulo: 'Ефект акрилу й непрозорість',
      ayuda:
        'Змінюється у значеннях за замовчуванням для всіх профілів Windows Terminal (useAcrylic і opacity). Ви бачите зміну до запису, зберігається копія з датою, і змінюються лише ці два ключі.',
      sinTerminal:
        'Налаштування Windows Terminal не знайдено: його не встановлено або жодного разу не відкривали. Встановіть його з Microsoft Store, відкрийте один раз і поверніться сюди.',
      acrilico: 'Ефект акрилу (напівпрозоре розмите тло)',
      opacidad: (n) => `Непрозорість: ${n}%`,
      muestraNota:
        'Приблизний вигляд: справжній термінал залежить від Windows і тла робочого стола.',
      actual: (acrilico, opacidad) => `Зараз: акрил ${acrilico}, непрозорість ${opacidad}%`,
      si: 'так',
      no: 'ні',
      sinArchivo: 'Не встановлено або жодного разу не відкривали.',
      noEditable: 'Його settings.json не можна безпечно редагувати: він не змінюється.',
      aplicar: (nombre) => `Застосувати в ${nombre}`,
    },
  },
  doctor: {
    revisandoLento: (s: number) =>
      `Перевірка триває ${s} с. Перевірка брандмауера й антивірусу може тривати до 15 секунд.`,
    perfilesFirewall: {
      Private: 'приватний',
      Public: 'загальний',
      Domain: 'доменний',
      Any: 'будь-який',
    },
    revisiones: {
      virtualizacion: 'Ізольоване середовище',
      discos: 'Стан дисків',
    },
    evidencias: {
      proceso_aislado: 'Пакет: {paquete}',
      copia_aislada: 'Ізольована копія: {ruta}',
      disco_modelo: '{modelo} (диск {numero})',
      disco_estado: 'Windows повідомляє стан {estado}.',
      disco_operacional: 'Робочий стан: {estado}.',
      disco_errores: 'Невиправлені помилки: {lectura} читання та {escritura} запису.',
      disco_prediccion: 'Диск прогнозує збій (SMART).',
      disco_desgaste: 'Знос {desgaste} % (поріг: {umbral} %).',
      disco_temperatura: 'Температура {temperatura} °C (межа: {limite} °C).',
      disco_corregidos: 'Кількість виправлених помилок читання зросла (усього {cantidad}).',
      disco_repuesto:
        'Доступний резерв NVMe знизився до {repuesto} % (тривога виробника — при {umbralRepuesto} %).',
      disco_medio: 'Диск NVMe зареєстрував помилок носія та цілісності даних: {medio}.',
      disco_nvme:
        'Диск NVMe подав власне критичне попередження (малий резерв, температура, знижена надійність або лише читання).',
      texto: '{texto}',
      puerto_dueno: 'Порт {puerto}: {proceso} (PID {pid})',
      puerto_dueno_exe: 'Порт {puerto}: {proceso} (PID {pid}) — {ejecutable}',
      rango_reservado: 'Зарезервований діапазон {desde}-{hasta} (містить {puerto})',
      ca_vencida: 'Термін дії центру сертифікації скінчився {dias} дн. тому',
      ca_por_vencer: 'Термін дії центру сертифікації спливає через {dias} дн.',
      certificado_vencido: 'Термін дії сертифіката для {dominio} скінчився {dias} дн. тому',
      certificado_por_vencer: 'Термін дії сертифіката для {dominio} спливає через {dias} дн.',
      firefox_perfiles: 'Профілі Firefox без довіри:',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil} (відкрито)',
      firefox_perfil_fuera: '{perfil} (поза папкою Firefox)',
      hosts_ilegible: '{ruta}: не вдалося прочитати ({motivo})',
      hosts_codificacion: '{ruta}: кодування {codificacion}',
      hosts_bloques: '{ruta}: блоків WolfCore Dev — {bloques}',
      hosts_sin_cierre: '{ruta}: у блока WolfCore Dev немає закривного маркера',
      hosts_faltan: 'Відсутні в hosts: {dominios}',
      hosts_solo_lectura: '{ruta}: атрибут «лише читання»',
      path_repetidas: 'Повторюються: {entradas}',
      path_delante: '{entrada} стоїть перед інструментами WolfCore Dev і також містить {programa}',
      antivirus_sin_leer:
        'Антивірус активний; не вдалося прочитати його винятки (потрібні права адміністратора).',
      antivirus_sin_exclusion:
        'Антивірус активний, і папку даних WolfCore Dev не додано до винятків.',
      enlazador_ausente: 'Не знайдено інструментів C++ з Visual Studio Build Tools.',
      vcredist_ausente: 'Microsoft Visual C++ 2015-2022 (x64) не встановлено.',
      firewall_no_comprobado:
        'Не вдалося прочитати правила брандмауера (можливо, потрібні права адміністратора).',
      firewall_reglas: 'WolfCore Dev: {propias} · Залишки тестів WolfCore: {pruebas}',
      firewall_acotadas: 'Правила, обмежені локальною мережею:',
      firewall_ajenas: 'Правила інших програм:',
      firewall_quitadas: 'Видалені правила, які можна відновити:',
    },
    ver: 'Переглянути',
    verPuertos: 'Переглянути порти',
    detalle: {
      encontrado: 'Що виявлено',
      significa: 'Що це означає',
      arreglo: 'Як виправити',
      sinDetalle: 'Перевірка не зберегла подробиць, окрім повідомлення вище.',
      accesos: 'Швидкі посилання',
    },
    guia: {
      puertoOcupado: {
        significa:
          'Інша програма вже прослуховує порт, який використовує ця служба WolfCore Dev, тому служба не може зайняти цей порт.',
        arreglo:
          'Закрийте цю програму, якщо вона Вам не потрібна, а якщо потрібна — перенесіть порт WolfCore Dev на вільний за допомогою виправлення з цього повідомлення (інша програма не зачіпається).',
      },
      proyecto: {
        significa:
          'Проєкт потребує версії, яку не встановлено, або один з його процесів зупинився з помилкою, тому він не відкривається в браузері.',
        arreglo:
          'Скористайтеся виправленням: WolfCore Dev встановить версію з офіційною контрольною сумою, запустить потрібне проєкту та його процеси й перевірить, що він відкривається. Якщо щось і далі не працює, посилання на проєкт відкриє його картку.',
      },
      puertoHuerfano: {
        significa:
          'Процес WolfCore Dev (з його папки даних) лишився відкритим після різкого завершення й утримує порт, тож служба не може його використати.',
        arreglo: 'Натисніть «Виправити»: WolfCore Dev закриє цей процес і знову запустить службу.',
      },
      puertoMismo: {
        significa:
          'Служба вже запущена поза WolfCore Dev (її запустили Ви або інший інструмент): вона працює, але WolfCore Dev нею не керує. Це не несправність.',
        arreglo: 'Можна користуватися нею як є або закрити її, щоб нею керував WolfCore Dev.',
      },
      puertoReservado: {
        significa:
          'Windows зарезервувала діапазон портів (Hyper-V, WSL або Docker), і порт цієї служби потрапляє в нього: жодна програма не зможе його використовувати, доки діє резервування.',
        arreglo:
          'Перенесіть порт WolfCore Dev за межі діапазону за допомогою виправлення з цього повідомлення; звільнити діапазон вирішуєте Ви, виконавши показану команду.',
      },
      ca: {
        significa:
          'Центр сертифікації WolfCore Dev підписує сертифікати HTTPS Ваших локальних сайтів: якщо термін його дії спливе, браузери перестануть їм довіряти.',
        arreglo:
          'Скористайтеся виправленням, щоб створити новий центр сертифікації, додати його до довірених у Windows і знову випустити сертифікати (попередньо зберігається копія).',
      },
      certificado: {
        significa:
          'Термін дії сертифіката HTTPS локального сайту спливає або вже сплив: під час відкриття сайту браузер покаже попередження про безпеку.',
        arreglo:
          'Скористайтеся виправленням, щоб знову випустити сертифікати сайтів і перезавантажити Nginx.',
      },
      hosts: {
        significa:
          'WolfCore Dev реєструє домени Ваших сайтів у файлі hosts Windows, щоб браузер міг їх знайти: якщо блок відсутній, пошкоджений або у файл не можна записати, ці домени перестануть відкриватися.',
        arreglo:
          'Скористайтеся виправленням, якщо воно доступне: воно переписує лише блок WolfCore Dev, попередньо зберігши копію, і не зачіпає чужі рядки.',
      },
      firefox: {
        significa:
          'Firefox використовує власне сховище сертифікатів і не довіряє центру сертифікації WolfCore Dev, тому на сайтах HTTPS показуватиме попередження.',
        arreglo:
          'Увімкніть довіру в профілях Firefox за допомогою виправлення з цього повідомлення; спершу закрийте Firefox, оскільки відкриті профілі пропускаються.',
      },
      pathDuplicados: {
        significa:
          'У PATH користувача повторюються записи WolfCore Dev: нічого не ламається, але список засмічується.',
        arreglo:
          'Скористайтеся виправленням: воно видаляє лише повторювані записи WolfCore Dev, зберігши копію попереднього значення; записи інших програм не зачіпаються.',
      },
      pathAjeno: {
        significa:
          'Інша папка з тією самою програмою стоїть у PATH раніше за папку WolfCore Dev, тому термінали використовують ту версію, а не версію WolfCore Dev.',
        arreglo:
          'WolfCore Dev не змінює цього самостійно: якщо Ви віддаєте перевагу його версії, перемістіть або видаліть цей запис у змінних середовища Windows.',
      },
      disco: {
        significa:
          'Windows або сам диск повідомляють про ознаки збою чи зносу (стан, невиправлені помилки, прогноз відмови, знос або температура). WolfCore Dev лише повідомляє про це: він ніколи не зачіпає диск.',
        arreglo:
          'Якнайшвидше створіть резервну копію важливих даних, особливо якщо стан критичний, і перевірте кожен показник у засобі перевірки стану дисків. WolfCore Dev не ремонтує диски.',
      },
      entornoVirtualizado: {
        significa:
          'WolfCore Dev виконується всередині ізольованої копії (пакет MSIX), наприклад запущений із терміналу іншого застосунку: його дані зберігаються в цій копії, а не в справжній папці.',
        arreglo: 'Закрийте його та відкрийте з меню «Пуск» Windows.',
      },
      copiaAislada: {
        significa:
          'Залишилася ізольована копія даних WolfCore Dev із того разу, коли він виконувався всередині пакета MSIX: це не справжня папка, і в ній можуть бути застарілі дані.',
        arreglo:
          'Перевірте папку, указану вище, і видаліть її вручну, якщо вона не потрібна; WolfCore Dev не видаляє її самостійно.',
      },
      vcredist: {
        significa:
          'Бракує Microsoft Visual C++ 2015-2022 (x64), який потрібен для запуску PHP та інших служб.',
        arreglo:
          'Скористайтеся виправленням, щоб установити його через winget (інсталятор Microsoft запитує власний дозвіл), або встановіть вручну зі сторінки Microsoft.',
      },
      enlazador: {
        significa:
          'Rust установлено, але бракує інструментів C++ із Visual Studio Build Tools (компонувальник MSVC): cargo не зможе компонувати програми, які збирає.',
        arreglo:
          'Установіть Build Tools з інструментами C++ за допомогою показаної команди; вони займають кілька GB і запитують права адміністратора, тому рішення залишається за Вами.',
      },
      antivirus: {
        significa:
          'Антивірус перевіряє кожен файл, який PHP і служби читають у папці даних WolfCore Dev, тому вони можуть запускатися повільніше.',
        arreglo:
          'Додайте папку даних до винятків антивіруса за допомогою показаної команди; WolfCore Dev не робить цього самостійно.',
      },
      fwReglas: {
        significa:
          'Windows створила правила, що дозволяють програмам WolfCore Dev (nginx, PHP або базам даних) приймати підключення з мережі, коли було прийнято повідомлення брандмауера: ці програми відкриті для інших комп’ютерів.',
        arreglo:
          'Скористайтеся виправленням, щоб видалити позначені Вами правила по одному; зберігається захищена копія для їх повторного створення, а правила інших програм ніколи не зачіпаються. Потрібні права адміністратора.',
      },
      fwNoComprobado: {
        significa:
          'Не вдалося прочитати правила брандмауера Windows, тому невідомо, чи відкрита якась програма WolfCore Dev для мережі.',
        arreglo:
          'Повторіть перевірку; якщо нічого не змінилося, для читання правил можуть знадобитися права адміністратора. Тим часом їх можна переглянути в «Брандмауері Windows у режимі підвищеної безпеки».',
      },
      fwAjenas: {
        significa:
          'Є вхідні правила інших програм (FlyEnv, Laragon, XAMPP та інших) для nginx, PHP або баз даних: вони не належать WolfCore Dev.',
        arreglo:
          'Їх лише показано: WolfCore Dev ніколи їх не видаляє. Якщо вони Вам не потрібні, видаліть їх самі в «Брандмауері Windows у режимі підвищеної безпеки».',
      },
      fwAcotadas: {
        significa:
          'Ці правила WolfCore Dev обмежені локальною мережею (приватний профіль, локальна підмережа та певні порти), як ті, що застосунок рекомендує для публікації сайту.',
        arreglo:
          'Нічого робити не потрібно: їх лише показано. Щоб припинити доступ, скористайтеся засобом публікації.',
      },
      fwQuitadas: {
        significa:
          'Раніше WolfCore Dev видалив правила брандмауера та зберіг захищену копію: якщо якась програма перестала приймати підключення з мережі, причина може бути в цьому.',
        arreglo:
          'Скористайтеся виправленням, щоб знову створити лише позначені Вами правила з тими самими даними, що показано; якщо все працює, нічого робити не потрібно.',
      },
      servicio: {
        significa: 'Служба зупинилася з помилкою і не обслуговує Ваші проєкти.',
        arreglo:
          'Скористайтеся виправленням, щоб запустити її знову; якщо вона знову не запуститься, кінець її журналу (вище та на екрані журналів) підкаже причину, наприклад зайнятий порт.',
      },
    },
    dialogo: {
      reglas: 'Задіяні правила: зніміть позначки з тих, яких не потрібно чіпати.',
      sinSeleccion: 'Позначте принаймні одне правило, щоб продовжити.',
      reglasNota:
        'Нічого не зміниться без вашого підтвердження та дозволу адміністратора. Якщо правило змінилося після показу, його буде пропущено.',
    },
    reparaciones: {
      firewall:
        'Видалити ці вхідні правила брандмауера по одному та за їхньою точною назвою. Спочатку копію зберігають у захищеному розділі реєстру HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos, щоб їх можна було створити знову. Правила інших програм ніколи не чіпаються.',
      firewall_restaurar:
        'Створити знову позначені правила з тією самою програмою, профілем, протоколом, портами й адресами, що показані, із захищеної копії (а не з файлу в etc/). Ці програми знову зможуть приймати мережеві підключення.',
    },
  },
  versiones: {
    soloUltima: 'Composer завжди встановлюється в останній версії.',
    parchePhp: {
      noBorrada: (version: string) =>
        `Не вдалося видалити копію ${version} (можливо, файл використовується): вона й далі займає місце в папці виправлень.`,
      titulo: (rama: string, nueva: string) => `Оновити PHP ${rama} до ${nueva}`,
      tituloVolver: (rama: string) => `PHP ${rama}: повернутися до попередньої версії`,
      cargando: 'Перевірка виправлення…',
      fallaPlan: 'Не вдалося перевірити виправлення PHP',
      versiones: (actual: string, nueva: string) => `Поточна версія ${actual}; доступна ${nueva}.`,
      preparaTexto:
        'Його завантажують із перевіреним відбитком і кладуть поруч. Поки що нічого не змінюється.',
      preparar: 'Підготувати',
      prepararFallo: 'Не вдалося підготувати виправлення',
      preparado: (actual: string) =>
        `Виправлення підготовлено поруч. Ваші сайти й надалі використовують PHP ${actual}, доки ви не підтвердите перехід.`,
      copiaHecha: 'Перед підготовкою оновлення зроблено копію вашого php.ini та розширень.',
      extensionesCopiadas: (lista: string) =>
        `Сторонні розширення перенесено у виправлення: ${lista}.`,
      avisosTitulo: 'Розширення, які можуть не завантажитися',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo} зібрано для ${api}, а цей PHP — ${apiPhp}: воно може не завантажитися. Нічого не вмикається й не вимикається само.`,
      sitiosAfectados: (rama: string, n: number) =>
        `Ці сайти використовують PHP ${rama} і будуть перезапущені: ${n}`,
      sitiosMas: (n: number) => `та ще ${n}`,
      sinSitios: (rama: string) => `Жоден сайт не використовує PHP ${rama}.`,
      enUso: 'PHP використовується: його зупинять і запустять знову.',
      noEnUso: 'PHP вимкнено: перезапускати нічого.',
      comprobacion:
        'Перед переходом перевіряють, що не працює жоден php.exe чи php-cgi.exe цієї версії, навіть із проєкту; якщо щось працює, нічого не змінюється.',
      unaAnterior: (version: string) =>
        `Зберігається лише одна попередня версія: під час переходу копію ${version} видаляють.`,
      cambiar: (nueva: string) => `Перейти на ${nueva}`,
      confirmarCambio: 'Підтвердити перехід',
      deshacer:
        'Якщо щось піде не так посеред процесу, усе буде скасовано, а поточна версія працюватиме далі.',
      cambiado: (rama: string, nueva: string) => `PHP ${rama} тепер ${nueva}.`,
      volver: (anterior: string) => `Повернутися до попередньої версії (${anterior})`,
      confirmarVolver: 'Підтвердити повернення',
      cambioFallo: 'Не вдалося змінити PHP',
      seccionTitulo: 'Повернутися до попередньої версії PHP',
      seccionFila: (rama: string, actual: string) => `PHP ${rama} (поточна ${actual})`,
    },
    avisoMaven:
      'WolfCore Dev запускає Maven безпосередньо з JDK і з міркувань безпеки не читає .mvn/jvm.config та змінну MAVEN_OPTS. Якщо вони потрібні вашому проєкту, запускайте Maven із термінала.',
    avisoRuby:
      "Ruby встановлюється без Devkit (MSYS2), без зміни вашого PATH і реєстру Windows: інсталятора немає. Gem-пакетам із нативними розширеннями без готового бінарного файлу потрібен Devkit. Це ручний крок: відкрийте термінал із проєкту та виконайте «ridk install» (він встановлює MSYS2 на ваш комп'ютер і завантажує дані з інтернету).",
    avisoJdk:
      'Maven і Gradle працюють із JDK від WolfCore Dev, а жодного ще не встановлено. Встановіть Java (Temurin) зі списку служб.',
    avisoMeilisearch:
      'Кожна мінорна версія Meilisearch має власні дані. Якщо ви перейдете на іншу мінорну версію (наприклад, з 1.58 на 1.59), її індекси та MEILISEARCH_KEY будуть новими: потрібно буде переіндексувати й оновити .env ваших проєктів.',
    servicios: {
      ngrok: 'ngrok',
      meilisearch: 'Meilisearch',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    anteriores: (n: number) => `Попередні патчі (${n})`,
  },
  memoria: {
    subtitulos: {
      liviano: 'Лише WolfCore Dev і його служби',
      moderado: 'Також відкриті некритичні програми',
      profundo: 'Плюс файловий кеш Windows',
    },
    etiqueta: 'Звільнити пам’ять',
    tituloEtiqueta: 'Звільнити оперативну пам’ять',
    liberando: 'Звільнення…',
    niveles: {
      liviano: 'Легкий',
      moderado: 'Помірний',
      profundo: 'Глибокий',
    },
    queHace: {
      liviano:
        'Скорочує робочий набір WolfCore Dev і його служб; Windows завантажує його знову, коли це потрібно.',
      moderado:
        'Те саме, а також робочий набір відкритих некритичних програм; Windows завантажує його знову, коли це потрібно. Жодна з них не закривається.',
      profundo: 'Те саме, а також очищення файлового кешу та списку очікування Windows.',
    },
    requiereAdmin: 'Потрібен дозвіл адміністратора',
    calculando: 'Обчислення…',
    noDisponible: 'Недоступно',
    sugerencia:
      'Наведіть вказівник на рівень або виберіть його з клавіатури, щоб побачити, що він робить і скільки звільнить.',
    liberaria: (cantidad: string) => `Звільнить ≈ ${cantidad}`,
    liberariaHasta: (cantidad: string) => `Звільнить до ≈ ${cantidad}`,
    procesosCifra: (cantidad: string) => `≈ ${cantidad} із процесів`,
    procesosCifraHasta: (cantidad: string) => `До ≈ ${cantidad} із процесів`,
    listaEsperaCifra: (cantidad: string) => `Список очікування (${cantidad}) стає вільною пам’яттю`,
    avisoPantallaTitulo: 'Виявлено повноекранний режим',
    avisoPantalla:
      'Запущено гру або застосунок на весь екран: звільнення пам’яті може спричинити пригальмовування.',
    notaEstimacion:
      'Це оцінка за станом пам’яті на цей момент: фактичний результат може відрізнятися. Жодна програма не закривається, нічого не втрачається.',
    notaProfundo:
      'Під час наступного використання програмам може знадобитися трохи більше часу, поки вони знову завантажать потрібне.',
    profundoTitulo: 'Звільнити пам’ять у режимі «Глибокий»',
    profundoTexto:
      'Буде очищено пам’ять процесів, список очікування та файловий кеш Windows. Жодна програма не закривається, нічого не втрачається.',
    confirmarUac:
      'Windows покаже вікно дозволу адміністратора (UAC), яке потрібно прийняти, щоб продовжити. Якщо ви його скасуєте, буде очищено лише процеси.',
    continuar: 'Продовжити',
    cancelar: 'Скасувати',
    aumentoTitulo: 'Приріст, виміряний зараз',
    nivelAplicado: (nivel: string) => `Застосований рівень: ${nivel}.`,
    antes: 'Доступна пам’ять до',
    despues: 'Доступна пам’ять після',
    aumentoDisponible: 'Приріст доступної пам’яті',
    aumentoLibre: 'Приріст вільної пам’яті',
    procesos: (vaciados: number, omitidos: number) =>
      `Очищено процесів: ${vaciados}. Пропущено: ${omitidos}.`,
    purga: {
      hecha: 'Список очікування та файловий кеш очищено.',
      cancelada: 'Дозвіл адміністратора скасовано: очищено лише процеси.',
      tiempo: 'Запит дозволу адміністратора не підтверджено вчасно: очищено лише процеси.',
      sinCache: 'Список очікування очищено, але Windows не вдалося очистити файловий кеш.',
      error: 'Не вдалося очистити список очікування: очищено лише процеси.',
    },
    notaResultado:
      '«Доступна» — це вільна пам’ять плюс список очікування Windows. Це значення виміряно зараз: Windows одразу використовує цю пам’ять повторно, тому воно може знову зменшитися, щойно її запросить інша програма.',
    cerrar: 'Закрити',
  },
  guias: {
    tunelesManuales: {
      carpetaAviso:
        'Будь-хто з посиланням побачить усе в теці. Не діліться нічим із паролями, ключами чи файлами .env. Для безпечного доступу з терміном використовуйте Інструменти › Поділитися.',
      ftpTitulo: 'Відкриття FTP-сервера (TCP)',
      ftpTcp:
        'FTP — це не веб: він працює через TCP. Безкоштовний тунель cloudflared (trycloudflare.com) пересилає лише HTTP, тож для FTP він НЕ підходить. В ngrok потрібен акаунт зі ввімкненим TCP (може знадобитися картка для перевірки). У cloudflared потрібен тунель на вашому домені, а з іншого боку cloudflared access tcp.',
      ftpClaro:
        'FTP не шифрується: логін і пароль ідуть Інтернетом відкритим текстом. Використовуйте тестовий обліковий запис і потім видаліть його, а не запис справжнього сервера.',
      ftpPasivo:
        'Крім того, FTP відкриває окремі порти даних (пасивний режим): одного порту через тунель майже ніколи не вистачає. Якщо можна, використовуйте SFTP або діліться текою через веб.',
      ftpEjemplo: 'Приклад з ngrok (порт 2121 вашого тестового FTP):',
      titulo: 'Тунелі вручну: команди за інструментами',
      intro:
        'Виберіть інструмент і скопіюйте команду для свого випадку. Кожна команда публікує щось із вашого комп’ютера в Інтернеті: використовуйте її лише стільки, скільки потрібно, і закрийте потім. WolfCore Dev жодної з них не виконує.',
      datos: 'Значення в командах',
      puerto: 'Локальний порт',
      sitio: 'Сайт (.test)',
      carpeta: 'Папка',
      herramienta: 'Інструмент тунелю',
      herramientas: {
        cloudflared:
          'cloudflared (Cloudflare): швидкий тунель безкоштовний і без облікового запису; адреса щоразу нова.',
        ngrok:
          'ngrok 3: потрібен безкоштовний обліковий запис і його токен; є інспектор запитів і файловий сервер.',
        expose:
          'Expose (Beyond Code): для сайтів .test на PHP і Laravel; потрібен обліковий запис.',
        tailscale:
          'Tailscale: «serve» ділиться лише з пристроями вашої приватної мережі; «funnel» публікує в Інтернеті.',
      },
      casos: {
        puerto: {
          titulo: 'Відкрити локальний порт',
          texto: 'Застосунок, який уже слухає 127.0.0.1 (Vite, Laravel з artisan serve, Node…).',
        },
        sitio: {
          titulo: 'Відкрити сайт .test',
          texto:
            'Сайт Apache або Nginx з доменом .test: серверу потрібен заголовок Host із цим іменем.',
        },
        carpeta: {
          titulo: 'Поділитися папкою або файлом',
          texto:
            'Щоб дати завантажити файли. Для доступу лише на читання й з терміном використовуйте Інструменти › Поділитися.',
        },
        clave: {
          titulo: 'З паролем',
          texto: 'Хто відкриє посилання, має спершу автентифікуватися.',
        },
        prueba: {
          titulo: 'Швидко відкрити тестовий порт',
          texto: 'Мінімальний сервер, щоб перевірити тунель, і його тунель.',
        },
        estado: {
          titulo: 'Переглянути стан або інспектор',
          texto: 'Які тунелі відкриті та які запити надходять.',
        },
        cerrar: {
          titulo: 'Закрити',
          texto: 'Наприкінці закрийте тунель, щоб він став недоступним.',
        },
      },
      notas: {
        cfUrl: 'Виводить адресу *.trycloudflare.com, яка змінюється за кожного запуску.',
        cfHost:
          '--http-host-header переписує заголовок Host, щоб Apache або Nginx віддали цей сайт.',
        servidorLocal:
          '1. Віддайте папку на локальному порту (лише 127.0.0.1; потрібен Node.js). 2. Відкрийте тунель до цього порту:',
        cfCorreo:
          'cloudflared не має простого пароля: з --allowed-mail відвідувач отримує код на цю адресу пошти.',
        claveServidor: 'Або задайте пароль на самому локальному сервері: браузер його запитає.',
        servidorPrueba: 'Мінімальний сервер на Python (віддає поточну папку на цьому порту):',
        cfHola: 'Або тестовий сервер, вбудований у cloudflared:',
        cfMetricas: 'Метрики на http://127.0.0.1:20241/metrics, поки тунель відкритий.',
        cfNombre: 'Для іменованих тунелів (з вашого облікового запису Cloudflare):',
        ctrlC: 'Натисніть у консолі, де він працює:',
        ngrokToken: 'Один раз: збережіть токен ngrok (видно на dashboard.ngrok.com).',
        ngrokArchivoPolitica: 'Збережіть це у файл .yml (політика трафіку ngrok):',
        ngrokPolitica:
          'І відкрийте тунель із цією політикою (у ngrok 3 --host-header і --basic-auth застаріли):',
        ngrokArchivos:
          'У ngrok є файловий сервер: абсолютний шлях із двома скісними після «file:».',
        ngrokInspector:
          'Відкриває веб-інспектор ngrok: кожен запит із відповіддю та «Replay» для повтору.',
        exposeInstalar: 'Один раз: увійдіть у свій обліковий запис Expose.',
        exposeSitio: 'Expose відкриває сайт .test за його іменем.',
        exposeClave: 'Простий пароль Expose (користувач:пароль):',
        exposePanel: 'Відкриває панель Expose із запитами (порт 4040, як у ngrok).',
        tsFunnel:
          'Публічно за адресою https://<пристрій>.<мережа>.ts.net (Funnel використовує лише порти 443, 8443 і 10000).',
        tsServe: 'Лише для пристроїв вашої мережі Tailscale:',
        tsHost:
          'Tailscale не переписує заголовок Host: додайте ім’я *.ts.net як псевдонім сайту в Apache чи Nginx або використайте для сайту окремий порт.',
        tsArchivos: 'У консолі адміністратора й з абсолютним шляхом; для папки показується список.',
        tsSinClave: 'Funnel публічний і без пароля: діліться лише у своїй мережі через serve…',
        tsEstado: 'Що зараз публікується:',
        tsCerrar:
          'З --bg лишається ввімкненим після перезапуску: вимкніть через reset (або повторіть команду з off).',
      },
      probar: (url) => `Перевірити ${url} в HTTP-клієнті`,
      nota: 'Команди перевірено за офіційною документацією cloudflared, ngrok, Expose і Tailscale у грудні 2026 року. Якщо щось не працює, зверніться до документації: вона може змінюватися.',
      avisoPuerto:
        'Порт має бути цілим числом від 1 до 65535: у командах використовується 8080, доки ви його не виправите.',
      avisoSitio:
        'Сайт може містити лише літери, цифри, крапки й дефіси (наприклад, miapp.test): у командах використовується miapp.test, доки ви його не виправите.',
      avisoCarpeta:
        'Папка має бути шляхом на зразок C:\\ruta\\carpeta, без лапок і символів $ ` % ! & | ; < > ^: у командах використовується шлях із прикладу, доки ви її не виправите.',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          'Увага: поки тунель відкритий, цей порт доступний з інтернету. Закрийте його одразу після завершення.',
        httpTitulo: 'Вебсайт (HTTP)',
        http: 'Це робить за вас WolfCore Dev: відкрийте сайт і натисніть «Поділитися». Підійде будь-який провайдер; найпростіший Cloudflare швидкий.',
        tcpTitulo: 'Будь-який порт (TCP)',
        tcp: 'Для власного невеб-сервісу. Це вміють лише провайдери з TCP-тунелями (ngrok з підтвердженим обліковим записом, залежно від тарифу; Tailscale у вашій приватній мережі). Замініть 8080 своїм портом.',
        ftpTitulo: 'Тестовий FTP',
        ftp: 'FTP використовує другий канал для даних: через TCP-тунель він працює лише в пасивному режимі з фіксованим портом даних, а пароль передається без шифрування. Для проб використовуйте порожній сайт; за можливості обирайте SFTP (SSH).',
        bdTitulo: 'База даних',
        bd: 'Корисно, щоб ненадовго показати дані довіреній людині. База, відкрита в інтернет, одразу отримує спроби входу: використовуйте надійний пароль, користувача лише для читання й закрийте тунель після завершення. Ще краще — приватна мережа.',
        sshTitulo: 'SSH',
        ssh: 'Дозволяє входити на цей комп’ютер ззовні. Використовуйте лише з ключами чи надійними паролями й закривайте тунель після завершення. У Cloudflare тому, хто підключається, потрібен cloudflared; у ngrok для TCP потрібен підтверджений обліковий запис.',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare швидкий: лише HTTP/HTTPS і без облікового запису. Адреса змінюється щоразу, доступність не гарантується. Не підходить для TCP, FTP, баз даних і SSH.',
        cloudflareNombre:
          'Cloudflare іменований: потрібні обліковий запис і домен у Cloudflare. Публікує HTTP; для SSH чи TCP той, хто підключається, має використовувати cloudflared (або WARP) з Cloudflare Access: це не публічний порт, який відкриє будь-який клієнт.',
        ngrok:
          'ngrok: HTTP працює з безкоштовним обліковим записом. TCP-тунелі (SSH, база даних, FTP) вимагають підтвердженого облікового запису, а обмеження залежать від тарифу. Адреса й порт можуть змінюватися.',
        expose:
          'Expose: HTTP працює з вашим обліковим записом. TCP-тунелі залежать від тарифу: перш ніж на них покладатися, перевірте документацію.',
        tailscale:
          'Tailscale: Serve ділиться лише з пристроями у вашій приватній мережі (підходить для SSH, баз даних і FTP, якщо інший пристрій теж має Tailscale). Funnel публікує в інтернеті й призначений здебільшого для HTTPS.',
      },
      valores: {
        si: 'Так',
        no: 'Ні',
        cond: 'З умовами',
      },
      titulo: 'Як поділитися тим, що не є вебсайтом',
      ahora:
        'Наразі WolfCore Dev відкриває HTTP-тунелі для ваших сайтів. Для TCP, FTP, баз даних і SSH цей посібник дає команду, яку ви виконуєте в терміналі самі: WolfCore Dev не запускає її й не відкриває портів за вас.',
      matrizTitulo: 'Що дозволяє кожен провайдер?',
      colProveedor: 'Провайдер',
      colBd: 'База даних',
      leyenda:
        'З умовами: залежить від вашого тарифу чи облікового запису або від того, що той, хто підключається, також користується програмою чи перебуває у вашій приватній мережі. Читайте примітку до кожного провайдера.',
      comandoNota: 'Виконайте її самі в терміналі; WolfCore Dev її не запускає.',
      seguridad:
        'Не відкривайте базу даних, SSH чи FTP в інтернет без надійних паролів і не залишайте їх відкритими: закривайте після завершення. Якщо можливо, використовуйте приватну мережу, наприклад Tailscale.',
    },
    tuneles: {
      titulo: 'Посібник із тунелів',
      copiar: 'Копіювати команду',
    },
    http: {
      buscar: 'Пошук за номером, назвою чи текстом',
      familia: 'Родина',
      todas: 'Усі',
      verMetodos: 'Методи',
      verCodigos: 'Коди стану',
      resultados: (n: number) => plural(n, 'результат', 'результати', 'результатів'),
      vacio: 'Нічого не відповідає пошуку.',
      seguro: 'Безпечний',
      noSeguro: 'Небезпечний',
      idempotente: 'Ідемпотентний',
      noIdempotente: 'Неідемпотентний',
      noEstandar: 'Нестандартний',
      broma: 'Жартівливий код (RFC 2324)',
      causas: 'Поширені причини',
      solucion: 'Як виправити',
      ejemplo: 'Приклад',
      copiarEjemplo: 'Копіювати приклад',
      probar: 'Спробувати',
      probarTitulo:
        'Спробуйте цей приклад в HTTP-клієнті (нічого не надсилається, доки ви не натиснете «Надіслати»)',
      servidorActivo: (puerto: number) =>
        `Приклад сервера працює за адресою 127.0.0.1:${puerto}, поки ви користуєтеся посібником чи HTTP-клієнтом. Він доступний лише з цього комп'ютера й зупиняється, коли ви йдете або через 10 хв без використання.`,
      sinTraduccion: 'Не перекладено цією мовою: показано англійською.',
      familias: {
        '1xx': '1xx Інформаційні',
        '2xx': '2xx Успішні',
        '3xx': '3xx Перенаправлення',
        '4xx': '4xx Помилка клієнта',
        '5xx': '5xx Помилка сервера',
      },
    },
    git: {
      sim: {
        retos: {
          init: 'Створіть порожній репозиторій.',
          primerCommit:
            'Зробіть перший коміт: створіть файл, підготуйте його через git add і збережіть через git commit -m.',
          rama: 'Створіть нову гілку й перемкніться на неї.',
          commitEnRama:
            'Зробіть коміт у новій гілці (створіть ще один файл, підготуйте й закомітьте його).',
          fusionar: 'Поверніться на main і злийте нову гілку командою git merge.',
          deshacer: 'Скасуйте останній коміт у main, зберігши зміни (git reset --soft HEAD~1).',
        },
        intro:
          'Практикуйте git без ризику: цей симулятор живе лише в пам’яті й не торкається жодного репозиторію чи файлу на вашому комп’ютері. Введіть команду й дивіться, як змінюється діаграма.',
        prompt: 'Введіть команду, наприклад: git init',
        ejecutar: 'Виконати',
        reiniciar: 'Почати спочатку',
        terminal: 'Навчальний термінал',
        salidaVacia: 'Тут з’явиться те, що вивів би git. Спробуйте git init.',
        ayudaTitulo: 'Підтримувані команди',
        ayudaTexto:
          'git init, add, commit, branch, switch, checkout, merge, log, status і reset, а також touch, echo текст > файл, cat, ls і rm, щоб мати файли для роботи. Введіть help, щоб побачити список.',
        diagrama: 'Діаграма комітів і гілок',
        diagramaVacio:
          'Комітів ще немає. Створіть файл, підготуйте його через git add і зробіть перший коміт.',
        diagramaAyuda:
          'Кожне коло — це коміт; мітки показують гілки та місце HEAD (точка, де ви працюєте).',
        retosTitulo: 'Завдання з підказками',
        retoNumero: 'Завдання {n} з {total}',
        retoHecho: 'Завдання виконано!',
        todosHechos:
          'Ви виконали всі завдання! Продовжуйте експериментувати самі або почніть спочатку.',
        verPista: 'Показати підказку',
        ocultarPista: 'Сховати підказку',
        saltar: 'Пропустити завдання',
      },
      verSimulador: 'Симулятор',
      buscar: 'Пошук теми чи команди',
      verGuia: 'Посібник',
      verLaboratorio: 'Лабораторія',
      todos: 'Усі',
      grupos: {
        basico: 'Основи',
        ramas: 'Гілки',
        deshacer: 'Скасування змін',
        remotos: 'Віддалені репозиторії та теги',
        github: 'GitHub',
      },
      resultados: (n: number) => plural(n, 'тема', 'теми', 'тем'),
      vacio: 'Нічого не відповідає пошуку.',
      ejemplo: 'Приклад',
      errores: 'Поширені помилки',
      copiarEjemplo: 'Копіювати приклад',
      peligroso: 'Небезпечно',
      sinTraduccion: 'Не перекладено цією мовою: показано англійською.',
      avisoGithub:
        'Ця частина має лише пояснювальний характер: WolfCore Dev не створює облікових записів, не входить у GitHub і не використовує токени з цього посібника. Назви та значення в прикладах вигадані.',
      irLaboratorio: 'Потренуватися в лабораторії',
      lab: {
        intro:
          'Навчальний репозиторій і локальний «віддалений репозиторій» у папці, що належить WolfCore Dev. Інтернет і GitHub не використовуються, ваші проєкти та налаштування git не зачіпаються.',
        sinGit: {
          titulo: 'Git не встановлено',
          texto:
            'Лабораторія використовує git вашої системи. Встановіть його кнопкою (winget, лише для вашого користувача), і його буде виявлено без перезапуску WolfCore Dev.',
        },
        cargando: 'Підготовка лабораторії…',
        reiniciar: 'Скинути лабораторію',
        reiniciarAyuda: 'Видаляє лише навчальну папку й повертає її в початковий стан.',
        reiniciado: 'Лабораторію скинуто.',
        version: (v: string) => `git ${v}`,
        ordenes: 'Команди',
        mensaje: 'Повідомлення коміту',
        mensajePorDefecto: 'Навчальна зміна',
        rama: 'Гілка',
        etiqueta: 'Тег',
        archivo: 'Файл',
        descripciones: {
          init: 'створює репозиторій',
          status: 'показує, що змінилося',
          add: 'готує цей файл до коміту',
          addTodo: 'готує всі зміни',
          commit: 'зберігає підготовлене з повідомленням',
          log: 'показує історію у вигляді дерева',
          diff: 'показує ще не підготовлені зміни',
          diffStaged: 'показує вже підготовлені зміни',
          branch: 'показує список гілок',
          branchN: 'створює гілку, не перемикаючись на неї',
          switch: 'перемикається на цю гілку',
          switchC: 'створює гілку й перемикається на неї',
          merge: 'зливає цю гілку з поточною',
          mergeAbort: 'скасовує поточне злиття',
          stash: 'відкладає зміни без коміту',
          stashList: 'показує відкладене',
          stashPop: 'повертає останнє відкладене',
          restore: 'відкидає зміни в цьому файлі',
          restoreStaged: 'прибирає файл із підготовленого',
          resetSoft: 'скасовує останній коміт, зберігаючи зміни',
          revert: 'створює коміт, що скасовує останній',
          remoteAdd: 'підключає локальний віддалений репозиторій «origin»',
          remoteV: 'показує налаштовані віддалені репозиторії',
          fetch: 'завантажує нове без злиття',
          pull: 'завантажує й зливає нове',
          push: 'надсилає гілку у віддалений репозиторій',
          pushTags: 'надсилає теги у віддалений репозиторій',
          tag: 'показує список тегів',
          tagN: 'позначає поточний коміт цим тегом',
        },
        grupos: {
          basico: 'Основи',
          ramas: 'Гілки',
          guardar: 'Збереження та скасування',
          remoto: 'Локальний віддалений репозиторій',
        },
        archivos: {
          titulo: 'Навчальні файли',
          ayuda: 'Можна редагувати лише ці файли, текстом до 2000 символів.',
          guardar: 'Зберегти файл',
          guardado: 'Файл збережено.',
          areaTexto: (n: string) => `Вміст ${n}`,
        },
        salida: 'Вивід',
        salidaVacia: 'Натисніть команду, щоб побачити тут відповідь git.',
        codigo: (n: number) => (n === 0 ? 'Завершено успішно' : `Завершено з кодом ${n}`),
        truncada: 'Вивід було обрізано.',
        historial: 'Історія',
        historialVacio: 'Комітів поки немає: виконайте git init, git add і git commit.',
        conflicto: {
          titulo: 'Вправа з підказками: конфлікт',
          intro:
            "Дві гілки змінюють той самий рядок. Ви побачите, як виникає конфлікт і як його розв'язати.",
          paso: (n: number, total: number) => `Крок ${n} із ${total}`,
          ejecutar: 'Виконати цей крок',
          hecho: 'Готово',
          reempezar: 'Почати знову',
          esperado: 'Git повідомив про конфлікт: на цьому кроці це очікувано.',
          elegir: {
            mia: 'Залишити версію з main (зелена)',
            otra: 'Залишити версію з rama-a (червона)',
            ambas: 'Залишити обидві',
          },
          final: "Готово: ви розв'язали конфлікт. Подивіться історію.",
          pasos: [
            {
              titulo: 'Підготувати лабораторію',
              texto: 'Лабораторію скидають і роблять перший коміт із colores.txt («color: azul»).',
            },
            {
              titulo: 'Змінити рядок у rama-a',
              texto: 'Створюється гілка rama-a, рядок стає «color: rojo», і робиться коміт.',
            },
            {
              titulo: 'Змінити той самий рядок у main',
              texto: 'Повернення в main, рядок стає «color: verde», і робиться коміт.',
            },
            {
              titulo: 'Спробувати злиття',
              texto:
                'rama-a зливається з main. Git не може визначити, який рядок залишити, і залишає конфлікт.',
            },
            {
              titulo: 'Вибрати версію',
              texto:
                'Виберіть, яку версію рядка залишити. У colores.txt тепер є маркери конфлікту.',
            },
            {
              titulo: "Підтвердити розв'язання",
              texto: 'colores.txt додається до індексу (add) і робиться коміт, що завершує злиття.',
            },
          ],
          progreso: (n, total) => `Виконано кроків: ${n} з ${total}`,
          queHace: 'Що робить',
          porQueTitulo: 'Навіщо',
          porQue: [
            'Для практики потрібен репозиторій щонайменше з одним комітом: це спільна відправна точка обох гілок.',
            'Гілка — окрема лінія роботи: зміни в ній не зачіпають main до злиття.',
            'Тим часом main теж рухається вперед і змінює ТОЙ САМИЙ рядок: так готується зіткнення.',
            'git merge намагається об’єднати обидві історії. Оскільки обидві змінили той самий рядок, він не може вирішити сам і зупиняється.',
            'Розв’язати конфлікт — це відредагувати файл і залишити підсумковий текст, прибравши мітки <<<<<<<, ======= і >>>>>>>.',
            'git add позначає конфлікт як розв’язаний, а коміт завершує злиття: історія показує об’єднані гілки.',
          ],
          ordenes: 'Команди цього кроку',
          escribe: (archivo, texto) => `Записує в ${archivo}: «${texto}»`,
          reinicia: 'Скидає лабораторію (видаляє лише навчальну папку)',
          eligeAntes: 'Спершу виберіть варіант рядка.',
          resultado: 'Що відповів git',
          sinResultado:
            'Натисніть «Виконати цей крок», і тут, поруч із кроком, з’явиться відповідь git.',
          fallo:
            'Команда несподівано завершилася з помилкою: прочитайте вивід і спробуйте «Почати знову».',
          anterior: 'Назад',
          siguiente: 'Далі',
        },
        modos: 'Режим лабораторії',
        modoGuiado: 'Покрокова вправа',
        modoLibre: 'Вільна практика',
      },
    },
    exportar: {
      boton: 'Експорт',
      pdf: 'PDF',
      word: 'Word (.docx)',
      preparando: 'Підготовка документа…',
      hecho: 'Посібник експортовано',
      tituloHttp: 'Посібник із кодів стану та методів HTTP',
      tituloGit: 'Посібник із Git і GitHub',
    },
  },
  editorCodigo: {
    intro: (mb: number) =>
      `Легкий редактор з підсвічуванням для текстових файлів до ${mb} МБ. Виберіть файл у системному діалозі; збереження завжди запитує підтвердження й спочатку залишає копію в папці даних WolfCore Dev.`,
    abrir: 'Відкрити файл…',
    abriendo: 'Відкриття…',
    guardar: 'Зберегти',
    guardando: 'Збереження…',
    recargar: 'Перезавантажити з диска',
    vacio: 'Відкрийте файл, щоб почати редагування.',
    sinCambios: 'Немає змін',
    conCambios: 'Є незбережені зміни',
    posicion: (linea: number, columna: number) => `Рядок ${linea}, стовпець ${columna}`,
    areaTexto: (nombre: string) => `Редактор коду: ${nombre}`,
    salirTeclado: 'Щоб вийти з редактора за допомогою клавіатури, натисніть Esc, а потім Tab.',
    guardado: 'Файл збережено.',
    copiaPrevia: (ruta: string) => `Резервна копія: ${ruta}`,
    cancelar: 'Скасувати',
    enlaceDuro:
      "У цього файлу на диску більше однієї назви (жорстке посилання). Збереження розриває цей зв'язок: інші назви збережуть попередній вміст.",
    saltosMixtos: {
      aviso:
        'У цьому файлі змішані різні закінчення рядків. Під час збереження всі вони будуть приведені до LF.',
      aceptar: 'Привести закінчення рядків до єдиного вигляду',
    },
    envGestor: {
      aviso:
        'Файли .env редагуються у змінних проєкту, з їхнім потоком роботи із секретами. Кнопка відкриває .env у корені проєкту, який може не збігатися з файлом, який ви намагалися відкрити.',
      boton: 'Відкрити .env у корені проєкту',
    },
    huellaPerdida: 'Збережено, але не вдалося прочитати новий відбиток: файл було перезавантажено.',
    confirmarGuardar: {
      titulo: 'Зберегти зміни',
      texto: (nombre: string) =>
        `Зараз буде записано файл ${nombre}. Спочатку копію того, що зараз на диску, зберігають у папці даних WolfCore Dev.`,
      boton: 'Зберегти з резервною копією',
    },
    refuerzo: {
      abrirTitulo: 'Конфіденційний файл',
      guardarTitulo: 'Збереження конфіденційного файлу',
      secreto:
        'Схоже, цей файл містить секрети (приватні ключі, токени чи облікові дані). Його вміст буде показано на екрані.',
      datosReales:
        'Цей файл належить сайту, позначеному як такий, що містить справжні дані. Помилкова зміна може зачепити справжню інформацію.',
      instruccion: (nombre: string) => `Щоб продовжити, введіть назву файлу: ${nombre}`,
      etiqueta: 'Назва файлу',
      abrirBoton: 'Усе одно відкрити',
      guardarBoton: 'Усе одно зберегти',
    },
    cambioExterno: {
      titulo: 'Файл змінено поза редактором',
      texto:
        'Інша програма змінила його після того, як ви його відкрили, тому нічого не збережено. Ви можете перезавантажити його (ваші зміни буде втрачено) або перезаписати тим, що у вас тут.',
      recargar: 'Перезавантажити й відкинути мої зміни',
      sobrescribir: 'Перезаписати…',
      sobrescribirTitulo: 'Перезапис файлу',
      sobrescribirTexto:
        'Зміни, зроблені іншою програмою, буде втрачено. Його поточний вміст залишиться в резервній копії.',
      sobrescribirBoton: 'Так, перезаписати',
      volver: 'Назад',
    },
    descartar: {
      titulo: 'Незбережені зміни',
      texto: 'У редакторі є незбережені зміни. Якщо продовжити, їх буде втрачено.',
      confirmar: 'Відкинути зміни',
      seguir: 'Продовжити редагування',
    },
    cm: {
      'Control character': 'Керівний символ',
      'Selection deleted': 'Виділення видалено',
      'Go to line': 'Перейти до рядка',
      go: 'перейти',
      Find: 'Знайти',
      Replace: 'Замінити',
      next: 'далі',
      previous: 'назад',
      all: 'усі',
      'match case': 'враховувати регістр',
      regexp: 'regexp',
      'by word': 'за словом',
      replace: 'замінити',
      'replace all': 'замінити всі',
      close: 'закрити',
      'current match': 'поточний збіг',
      'on line': 'у рядку',
      'replaced match on line $': 'замінено збіг у рядку $',
      'replaced $ matches': 'замінено збігів: $',
      'folded code': 'згорнутий код',
      unfold: 'розгорнути',
      to: 'до',
    },
  },
  limpiezaDisco: {
    analizandoLargo:
      'Триває аналіз диска: це може зайняти пів хвилини. Ви можете скасувати будь-коли.',
    nadaQueLiberar: 'Позначене не звільнить місця (0 Б): там нічого чистити.',
    intro:
      'Спочатку виконується аналіз, і показується, скільки займає кожен пункт. Нічого не видаляється, доки ви не підтвердите, і це ніколи не запускається саме чи у фоновому режимі.',
    analizar: 'Аналізувати',
    analizando: 'Аналіз…',
    cancelarAnalisis: 'Скасувати',
    analisisCancelado: 'Аналіз скасовано: показано лише завершені категорії.',
    ilegibles: (n: number) =>
      `Пропущено елементів, які не вдалося прочитати (немає дозволу або використовуються): ${n}.`,
    vacio: 'Нічого очищати.',
    categorias: {
      temp: {
        nombre: 'Тимчасові файли',
        ayuda:
          'Файли у вашій папці TEMP, старші за 24 години. Видаляються безповоротно; створюються знову самі.',
      },
      'cache-chrome': {
        nombre: 'Кеш Google Chrome',
        ayuda: 'Лише папки кешу кожного профілю; ніколи cookie, паролі чи історія.',
      },
      'cache-edge': {
        nombre: 'Кеш Microsoft Edge',
        ayuda: 'Лише папки кешу кожного профілю; ніколи cookie, паролі чи історія.',
      },
      'cache-brave': {
        nombre: 'Кеш Brave',
        ayuda: 'Лише папки кешу кожного профілю; ніколи cookie, паролі чи історія.',
      },
      'cache-firefox': {
        nombre: 'Кеш Firefox',
        ayuda: 'Лише папка cache2 кожного профілю; ніколи cookie, паролі чи історія.',
      },
      'wolfcore-descargas': {
        nombre: 'Кешовані завантаження WolfCore Dev',
        ayuda: 'Окремі архіви, що більше не використовуються. Переміщуються до кошика.',
      },
      'wolfcore-registros': {
        nombre: 'Журнали WolfCore Dev',
        ayuda: 'Журнали старші за 30 днів. Переміщуються до кошика.',
      },
      prefetch: {
        nombre: 'Windows Prefetch',
        ayuda:
          "Необов'язково. Windows створює його знову, але для цього WolfCore Dev має працювати від імені адміністратора.",
      },
      papelera: {
        nombre: 'Кошик',
        ayuda: 'Очищає Кошик на всіх дисках. Це не можна скасувати.',
      },
    },
    bloqueos: {
      'navegador-abierto':
        'Браузер відкритий або працює у фоні: повністю закрийте його, щоб очистити кеш (в Edge також вимкніть пришвидшений запуск і фонові розширення)',
      'requiere-admin': 'Потрібен запуск WolfCore Dev від імені адміністратора',
      'ruta-vetada': 'Захищений шлях: не очищується',
      'temp-no-seguro':
        'Змінна TEMP вказує на папку, що не є тимчасовою папкою користувача (Документи, увесь диск, мережевий шлях…): не очищується',
    },
    borradoDefinitivo: 'Видаляються безповоротно (створюються знову самі)',
    borradoPapeleraVaciar: 'Видаляються назавжди: відновити не можна',
    borradoPapelera: 'Переміщуються до системного кошика',
    archivos: (n: number) => plural(n, 'файл', 'файли', 'файлів'),
    carpetas: 'За папками',
    truncado:
      'Аналіз зупинився на обмеженні (файли, переглянуті папки або час), щоб не тривати надто довго: насправді більше, ніж показано.',
    marcadas: (n: number, t: number) => `Вибрано категорій: ${n} із ${t}`,
    total: (b: string) => `Буде звільнено приблизно ${b}`,
    limpiando: 'Триває очищення…',
    progresoArchivos: (a, b) => `Оброблено файлів: ${a} із ${b}`,
    progresoBytes: (a, b) => `Звільнено ${a} із приблизно ${b}`,
    limpiar: 'Очистити вибране',
    confirmarTitulo: 'Очистити ці категорії?',
    confirmarTexto: (n: number) => `Буде очищено категорій: ${n}.`,
    vaciarPapeleraAviso: 'Очищення Кошика не можна скасувати.',
    confirmarDefinitivo: 'TEMP і кеші видаляються безповоротно (створюються знову самі).',
    confirmarPapelera: 'Журнали й завантаження WolfCore Dev потрапляють до кошика.',
    confirmarPrefetch:
      'Prefetch: Windows створює його знову, але перші запуски програм можуть бути трохи повільнішими.',
    confirmar: 'Так, очистити',
    cancelar: 'Скасувати',
    detener: 'Зупинити очищення',
    resultadoTitulo: 'Результат',
    liberado: (b: string) => `Звільнено: ${b}`,
    enPapelera: (b: string) =>
      `З них ${b} перебуває в кошику (місце повернеться, коли ви його очистите).`,
    saltados: (n: number) => `Пропущено файлів: ${n}`,
    cancelado: 'Очищення скасовано: те, що вже видалено, залишається видаленим.',
    topeEjecucion:
      'Досягнуто обмеження цього запуску (файли або час): виконайте аналіз і очищення ще раз, щоб продовжити.',
    registroFallido:
      'Не вдалося більше записувати журнал очищення, тому очищення зупинено: те, що було видалено, записано в журнал до цього моменту.',
    motivos: {
      'en-uso': 'Використовується',
      enlace: 'Посилання або точка повторного аналізу (не відстежується)',
      protegido: 'Захищено (.env, FlyEnv чи подібне)',
      cambio: 'Змінилося після аналізу',
      'sin-papelera': 'Кошик недоступний',
      ilegible: 'Не вдалося прочитати',
      error: 'Помилка під час видалення',
    },
    verRegistros: 'Переглянути журнали',
    registroEn: (r: string) => `Журнал цього очищення: ${r}`,
    otraVez: 'Почати знову',
    protegidas:
      'Ніколи не зачіпаються: дані, резервні копії, проєкти, бази даних і файли .env. Посилання не відстежуються, і нічого поза шляхами з цього списку не чіпається.',
    analizandoProgreso: (hechas: number, total: number) =>
      `Проаналізовано категорій: ${hechas} з ${total}. Кожна з'являється нижче одразу після завершення.`,
  },
  temasUi: {
    modo: 'Як вибирається тема',
    modoFijo: 'Вибрати тему',
    modoSistema: 'Як у системі',
    modoSistemaAyuda:
      'Тема змінюється разом зі світлим або темним режимом системи. Натисніть світлу тему для світлого режиму і темну — для темного.',
    paraClaro: 'Світлий режим',
    paraOscuro: 'Темний режим',
    buscar: 'Шукати тему',
    sinResultados: 'Жодна тема не відповідає пошуку.',
    grupos: { claro: 'Світлі', oscuro: 'Темні', degradado: 'З градієнтом' },
    grupoDegradadoAyuda:
      'М’який градієнт на тлі й суцільні картки зверху, щоб текст залишався чітким.',
    nombres: {
      claro: 'WolfCore світла',
      oscuro: 'WolfCore темна',
      aurora: 'Сяйво',
      atardecer: 'Захід сонця',
      oceano: 'Океан',
      bosque: 'Ліс',
      lavanda: 'Лаванда',
      medianoche: 'Північ',
    },
    elegir: (nombre: string) => `Використати тему ${nombre}`,
    activo: 'Використовується',
    origen: (nombre: string, licencia: string) => `Палітра ${nombre} · ${licencia}`,
    propio: 'Тема WolfCore',
    acentoDelTema: 'З теми',
    cristalSoloWolfcore: 'Доступно лише в темах WolfCore світла й темна.',
    masTemas: 'Більше тем…',
    personalizar: 'Налаштувати список',
    personalizarAyuda:
      'Позначте теми, які хочете бачити. Приховані теми зникають із галереї та меню; їх можна знову показати будь-коли.',
    listo: 'Готово',
    conteo: (visibles: number, total: number) => `Видно ${visibles} з ${total}`,
    mostrarTodos: 'Показати всі',
    enLista: (nombre: string) => `Показувати тему ${nombre} у списку`,
    oculto: 'Приховано',
    fijo: 'Закріплена',
    fijoBase: 'Базові теми WolfCore показуються завжди.',
    fijoActivo: 'Ця тема використовується, її не можна приховати.',
    fijoSistema: 'Вона використовується в режимі «Стежити за системою», її не можна приховати.',
  },
  grabacionExtra: {
    resolucion: 'Роздільна здатність запису',
    resoluciones: {
      original: 'Початкова',
      '2160': '4K (2160p)',
      '1440': '1440p',
      '1080': '1080p',
      '720': '720p',
      '480': '480p',
    },
    esquinas: {
      'inf-der': 'Унизу праворуч',
      'inf-izq': 'Унизу ліворуч',
      'sup-der': 'Угорі праворуч',
      'sup-izq': 'Угорі ліворуч',
    },
    tamanos: { pequena: 'Мала', mediana: 'Середня', grande: 'Велика' },
    agrandar: 'Збільшувати, якщо джерело менше',
    agrandarAyuda:
      'Без цього джерело, менше за вибрану роздільну здатність, записується у своєму розмірі (збільшення не додає деталей).',
    estimacionSinOrigen: 'Виберіть, що записувати, щоб побачити орієнтовний розмір на хвилину.',
    formato: 'Формат',
    mp4NoDisponible: 'MP4 недоступний на цьому комп’ютері: запис іде у WebM.',
    formatoAyuda:
      'WebM (VP9 з Opus) працює завжди. MP4 (H.264 з AAC) кодує сам застосунок, без зовнішніх програм; він відкривається майже в будь-якому плеєрі.',
    camara: 'Вебкамера поверх запису',
    camaraAyuda:
      'Використовується типова камера; система може запитати дозвіл. Вона ввімкнена лише під час запису.',
    camaraEsquina: 'Кут камери',
    camaraTamano: 'Розмір камери',
    soloWindows: 'Лише Windows',
    windowsMac: 'Windows і macOS',
    clicsNota:
      'Підсвічування клацань і показ клавіш недоступні: поза застосунком система не дає надійно їх зчитувати без окремої програми.',
    formatoNota:
      'Зберігається у WebM або, якщо комп’ютер підтримує, у MP4. У попередньому перегляді можна обрізати початок і кінець та експортувати короткий GIF. Усе відбувається на цьому комп’ютері: нічого не вивантажується.',
    alternativaNota: 'За бажання у системі є й власна програма запису:',
    editar: 'Обрізання й експорт',
    inicio: 'Початок (с)',
    fin: 'Кінець (с)',
    marcarInicio: 'Початок тут',
    marcarFin: 'Кінець тут',
    rangoInvalido: 'Початок має бути раніше за кінець, щонайменше на пів секунди.',
    recortar: 'Обрізати',
    recortarAyuda:
      'Вибраний відрізок записується знову (стільки, скільки триває) і замінює незбережений запис.',
    recortada: 'Готово: запис обрізано.',
    cancelar: 'Скасувати',
    gif: 'GIF',
    gifFps: 'Кадрів за секунду',
    gifAncho: 'Ширина',
    gifExportar: 'Експорт у GIF…',
    gifGuardado: 'GIF збережено в',
    errorEdicion: 'Не вдалося завершити. Спробуйте коротший відрізок.',
    vistaFormatoNota: 'WebM відкривається в браузерах і VLC, MP4 — майже в будь-якому плеєрі.',
    estimacion: (ancho: number, alto: number, fps: number, tamano: string) =>
      `На виході ${ancho}×${alto}, ${fps} кадр/с: близько ${tamano} на хвилину.`,
    recortando: (pct: number) => `Обрізання… ${pct} %`,
    gifAyuda: (max: number) => `З вибраного відрізка, не більше ${max} с і без звуку.`,
    gifProgreso: (n: number, total: number) => `Кадр ${n} з ${total}…`,
    gifRecortado: (max: number) =>
      `Відрізок довший за ${max} с: у GIF потраплять лише перші ${max} с.`,
  },
  preferencias: {
    efectoCristal: 'Ефект скла',
    efectoCristalAyuda:
      'Тло з м’яким градієнтом і трохи напівпрозорі поверхні без розмиття, щоб текст лишався чітким. Вимикається саме, якщо комп’ютер просить менше прозорості.',
    traduccionParcial: 'Частковий переклад',
    idiomas: {
      vi: 'Tiếng Việt',
      th: 'ไทย',
      sv: 'Svenska',
      cs: 'Čeština',
      ro: 'Română',
      el: 'Ελληνικά',
    },
    asistente: 'Вітальний тур',
    asistenteAyuda:
      'Перегляньте тур основними екранами ще раз: служби, проєкти, бази даних, інструменти та Doctor.',
    asistenteAbrir: 'Переглянути тур',
    avanzadas: 'Показувати розширені розділи',
    avanzadasAyuda:
      'Додає на бічну панель рідко використовувані екрани, наприклад «Контейнери». Вони також доступні за Ctrl+K.',
    animacionInicio: 'Анімація запуску',
    animacionInicioAyuda:
      'Під час відкриття застосунку логотип малюється світною лінією. Її можна пропустити клацанням. Якщо Windows просить зменшити рух, показується лише коротке згасання.',
  },
  paleta: {
    irAServicio: (nombre: string) => `Перейти до служби ${nombre}`,
    irAProyecto: (nombre: string) => `Перейти до проєкту ${nombre}`,
    versionesDe: (nombre: string) => `Версії ${nombre}`,
    asistente: 'Переглянути вітальний тур',
  },
  env: {
    bloques: {
      meilisearch: 'Meilisearch (з ключем)',
    },
  },
  estadosVacios: {
    basesSinMotor: {
      titulo: 'Поки немає жодного рушія баз даних',
      texto:
        'Встановіть MySQL, MariaDB, PostgreSQL або MongoDB у розділі «Служби», щоб створювати бази даних своїх проєктів і керувати ними.',
      accion: 'Перейти до «Служб»',
      externos: (n: string) =>
        `На комп’ютері вже є ${n} з іншої програми, але WolfCore Dev не керує зовнішніми рушіями. Встановіть власний у розділі Служби, щоб створювати, зберігати й відновлювати бази тут.`,
    },
    serviciosVacio: {
      titulo: 'Служби поки не встановлено',
      texto:
        'Служби (Nginx, PHP, бази даних…) — це те, що змушує ваші сайти працювати. Почніть з Nginx і PHP або з бази даних.',
      accion: 'Встановити службу',
    },
    registrosSinFuentes: {
      titulo: 'Журналів поки немає',
      texto:
        "Журнали з'являються, щойно служба, сайт чи процес запише перший рядок. Увімкніть службу та поверніться.",
      accion: 'Перейти до «Служб»',
    },
    registrosElegir: {
      titulo: 'Виберіть журнал',
      texto: 'Виберіть джерело у списку вище, щоб стежити за його рядками в реальному часі.',
      accion: '',
    },
    depuracionVacio: {
      titulo: 'Дампів поки немає',
      texto:
        "Коли сайт виконує dump(), dd() або wd(), дамп миттєво з'являється тут. Відкрийте свій сайт і запустіть цей код.",
      accion: '',
    },
    depuracionApagado: {
      titulo: 'Перехоплення вимкнено',
      texto:
        'Коли перехоплення ввімкнено, виклики dump() і dd() ваших сайтів надходять сюди, не зачіпаючи браузер. Увімкніть його та запустіть сайт.',
      accion: 'Увімкнути перехоплення',
    },
    depuracionElegir: {
      titulo: 'Виберіть дамп',
      texto: 'Виберіть дамп у списку, щоб побачити його вміст, файл і вихідний URL.',
      accion: '',
    },
    erroresVacio: {
      titulo: 'Помилок у журналах немає',
      texto:
        "Помилки PHP, Nginx і проєктів з'являються тут згрупованими одразу після запису. Порожній список — гарна новина.",
      accion: '',
    },
    erroresElegir: {
      titulo: 'Виберіть помилку',
      texto: 'Виберіть помилку у списку, щоб побачити її трасування й відкрити файл у редакторі.',
      accion: '',
    },
    doctorSinRevision: {
      titulo: 'Перевірка ще не запускалася',
      texto:
        'Doctor перевіряє порти, hosts, сертифікати та версії й підказує, як виправити те, що не працює. Запустіть першу перевірку.',
      accion: 'Перевірити зараз',
    },
    doctorSinHallazgos: {
      titulo: 'Усе гаразд',
      texto:
        'Остання перевірка не виявила проблем. Перевірте знову, якщо щось перестане відповідати.',
      accion: 'Перевірити знову',
    },
    contenedoresVacio: {
      titulo: 'Контейнерів немає',
      texto:
        "Тут з'являються контейнери Docker або Podman на цьому комп'ютері. Створіть контейнер командою docker run або docker compose і натисніть «Оновити».",
      accion: 'Оновити',
    },
    avisos: {
      titulo: 'Сповіщень немає',
      texto: "Тут з'являтимуться збої служб, зайняті порти й сертифікати, що спливають.",
      accion: '',
    },
    instantaneas: {
      titulo: 'Знімків поки немає',
      texto:
        'Знімок зберігає стан цієї бази даних, щоб можна було повернутися, якщо щось піде не так. Створіть перший кнопкою вище.',
      accion: '',
    },
    basesSinBases: {
      titulo: 'На цьому сервері немає власних баз даних',
      texto: 'Створіть базу даних для проєкту або імпортуйте наявний дамп.',
      accion: 'Створити базу даних',
    },
    iaNube: {
      titulo: 'Постачальників ШІ поки немає',
      texto:
        "Постачальник (OpenAI, Anthropic, OpenRouter та інші) дає змогу вашим агентам використовувати хмарні моделі. Ключ зберігається в зашифрованому вигляді на цьому комп'ютері.",
      accion: 'Додати власного провайдера',
    },
    iaSinModelos: {
      titulo: 'Локальних моделей поки немає',
      texto: 'Завантажте модель зі списку нижче, щоб використовувати її без інтернету.',
      accion: '',
    },
    versiones: {
      titulo: 'Немає версій для показу',
      texto:
        'Список завантажується з офіційного каталогу. Перевірте підключення та оновіть список.',
      accion: 'Оновити список',
    },
    buscar: {
      titulo: 'Збігів немає',
      texto:
        'У папці немає нічого, що відповідає вашому пошуку. Спробуйте інші слова, зніміть позначку «Враховувати регістр» або перевірте фільтри файлів.',
      accion: '',
    },
  },
  asistenteInicio: {
    animacionNota:
      'Якщо ви не хочете бачити анімацію логотипа під час запуску, вимкніть її в «Налаштування › Вигляд».',
    titulo: 'Вітальний тур',
    saltar: 'Пропуск',
    terminar: 'Почати роботу',
    cerrar: 'Закрити тур',
    reabrir:
      'Натисніть Esc, щоб вийти. Ви можете переглянути його знову в «Налаштування › Вигляд».',
    ir: (destino: string) => `Перейти: ${destino}`,
    pasos: {
      bienvenida: {
        titulo: 'Ласкаво просимо до WolfCore Dev',
        texto:
          "Ваше локальне середовище розробки в одному вікні: служби, сайти .test з HTTPS, бази даних, пошта та інструменти. Тур займе хвилину й нічого не змінює на вашому комп'ютері.",
      },
      servicios: {
        titulo: 'Служби',
        texto:
          'Тут перемикачем вмикаються Nginx, PHP і бази даних. Якщо їх ще не встановлено, вкладка «Версії» завантажить їх із перевіреною контрольною сумою.',
      },
      proyectos: {
        titulo: 'Проєкти',
        texto:
          'Створіть новий проєкт або імпортуйте папку чи репозиторій. Кожен сайт має власну адресу .test з HTTPS.',
      },
      bases: {
        titulo: 'Бази даних',
        texto:
          'Створюйте бази даних, імпортуйте й експортуйте дампи, робіть резервні копії та відновлюйте їх, не виходячи із застосунку.',
      },
      herramientas: {
        titulo: 'Інструменти та Ctrl+K',
        texto:
          'Редактор, пошук, порівняння, паролі, зображення й не лише, згруповані за розділами. Натисніть Ctrl+K на будь-якому екрані, щоб перейти до потрібного.',
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          'Перевіряє порти, hosts, сертифікати та версії й підказує, як виправити те, що не працює. Відкривайте його, коли щось не відповідає.',
      },
      listo: {
        titulo: 'Усе готово',
        texto:
          'Почніть із ввімкнення служби або створення першого проєкту. Ви можете переглянути цей тур знову в «Налаштування › Вигляд».',
      },
    },
  },
  perfiles: {
    avisos: { instancia_no_incluida: p11cUk.ui.respaldo.instanciaNoIncluida },
    asistente: {
      versiones: {
        sustituida: (v: string) => `Її більше немає в каталозі: замість неї буде встановлено ${v}.`,
      },
      resultado: {
        sustituida: (v: string) => `Замість версії з профілю встановлено ${v}.`,
      },
    },
    motivos: {
      version_sustituida:
        'Цієї версії більше немає в каталозі: встановлено найновішу з тієї самої мінорної версії (наприклад, 8.3).',
    },
  },
  inspectorHttp: {
    intro:
      'Отримуйте вебхуки й тестові запити на адресу цього комп’ютера та переглядайте їх миттєво. Усе зберігається в пам’яті: на диск нічого не записується, доки ви не виконаєте експорт.',
    control: 'Керування інспектором',
    escuchando: 'Прослуховування лише на цьому комп’ютері (127.0.0.1)',
    detenido: 'Зупинено',
    puerto: 'Порт',
    puertoAuto: 'Автоматично',
    iniciar: 'Запустити',
    detener: 'Зупинити',
    urlCubo: 'Надсилайте на',
    copiarUrl: 'Копіювати адресу',
    tunelActivo: 'Доступний з інтернету:',
    tunel: 'Відкрити через тунель',
    respuestaBoton: (codigo: number) => `Відповідь: ${codigo}`,
    exportar: 'Експорт',
    exportarJson: 'JSON',
    exportarHar: 'HAR (інструменти браузера)',
    exportado: 'Файл збережено. Конфіденційні заголовки приховано.',
    limpiar: 'Очистити',
    recuento: (n: number, tam: string) => `Запитів: ${n} · ${tam}`,
    tope: 'Зберігається не більше 200 запитів або 20 МБ (найстаріші видаляються першими) і 1 МБ тіла на запит. Зупиняється під час закриття інструмента або застосунку.',
    vacioTitulo: 'Поки нічого не надійшло',
    vacioTextoActivo: 'Надішліть запит на адресу вище: він одразу з’явиться тут.',
    vacioTextoApagado: 'Натисніть «Запустити», щоб отримувати запити на локальній адресі.',
    ejemplo: 'Спробуйте з термінала',
    lista: 'Отримані запити',
    detalle: 'Відомості про запит',
    seleccione: 'Виберіть запит, щоб переглянути відомості.',
    desde: (ip: string, hora: string) => `з ${ip} · ${hora}`,
    copiarCurl: 'Копіювати як cURL',
    curlCopiado: 'cURL скопійовано; конфіденційні значення замінено на <secreto>.',
    curlConSecretos: 'cURL скопійовано з конфіденційними значеннями, які ви показали.',
    pestanas: {
      cuerpo: 'Тіло',
      cabeceras: 'Заголовки',
      consulta: 'Параметри',
      firma: 'Підпис',
      reenviar: 'Переслати',
    },
    sinCuerpo: 'Запит не має тіла.',
    sinConsulta: 'Запит не має параметрів рядка запиту.',
    verComo: 'Показати як',
    vistas: { json: 'JSON', form: 'Форма', texto: 'Текст', hex: 'Hex' },
    tamanoCuerpo: (tam: string, tipo: string) => `${tam} · ${tipo}`,
    truncado: (tam: string) => `Тіло обрізано: збережено перший МБ із ${tam}.`,
    hexRecortado: (tam: string) => `Показано перші ${tam}.`,
    oculta: 'Приховано як конфіденційне',
    mostrar: 'Показати',
    ocultar: 'Приховати',
    firma: {
      esquema: 'Постачальник підпису',
      github: 'GitHub',
      stripe: 'Stripe',
      generica: 'HMAC-SHA256',
      cabecera: 'Заголовок із підписом',
      secreto: 'Секрет вебхука',
      verificar: 'Перевірити',
      ayuda:
        'GitHub підписує в X-Hub-Signature-256, а Stripe — у Stripe-Signature. Секрет використовується лише для цієї перевірки: він не зберігається й не записується в журнал.',
      ok: 'Підпис дійсний: тіло не змінювали, і його надіслав той, хто знає секрет.',
      noCoincide: 'Підпис не відповідає цьому секрету.',
      sinCabecera: (c: string) => `У запиті немає заголовка ${c}.`,
      truncado: 'Перевірити неможливо: тіло обрізано.',
      formato: 'Заголовок підпису має неочікуваний формат.',
      antigua: (s: number) =>
        `Підписаній мітці часу ${s} с: Stripe відхиляє мітки, старші за 300 с.`,
    },
    reenviarAyuda:
      'Запит надсилається з тим самим методом, заголовками й тілом на вказаний URL (лише http і https; не більше 10 с).',
    incluirSensibles: (n: number) => `Додати чутливі заголовки (${n})`,
    incluirSensiblesAviso:
      'Authorization, Cookie і підписи буде надіслано як є на цільовий URL: робіть це, лише якщо він ваш.',
    cabeceraNoValida: (n: string) =>
      `Недійсний заголовок: ${n}. Значення приймає лише латинські символи (без «€», «✓» та емодзі).`,
    noReenviable: 'Цей запит не можна переслати: його тіло обрізано або воно двійкове.',
    urlDestino: 'URL призначення',
    urlDestinoEj: 'Напр.: http://localhost:8000/webhook',
    reenviar: 'Переслати',
    respuestaTitulo: 'Відповідь відправнику',
    respuestaAyuda: 'Що отримує відправник запиту: код стану, заголовки й тіло (до 64 КБ).',
    codigo: 'Код стану',
    cabeceras: 'Заголовки',
    cuerpo: 'Тіло',
    guardarRespuesta: 'Зберегти відповідь',
    respuestaGuardada: 'Відповідь збережено.',
    tuneles: {
      titulo: 'Інспектор вебхуків',
      inactivo:
        'Інспектор не запущено. Запустіть його в розділі Інструменти › HTTP-клієнт › Інспектор вебхуків і знову натисніть «Відкрити через тунель».',
      texto: (p: number) =>
        `Прослуховує порт ${p} цього комп’ютера. Тунель надає йому публічну адресу для отримання справжніх вебхуків від GitHub, Stripe та інших сервісів.`,
      puerto: 'Локальний порт',
      publica: 'Публічна адреса',
      proveedor: 'Постачальник',
      abrir: 'Відкрити тунель',
      abriendo: 'Відкриття…',
      cerrar: 'Закрити тунель',
      volver: 'Повернутися до інспектора',
      detener: 'Зупинити інспектор',
      nota: 'Тунель закривається, коли ви зупиняєте інспектор або закриваєте застосунок.',
      confirmarTitulo: 'Відкрити інспектор в інтернет?',
      confirmarTexto: (p: number) =>
        `Будь-хто, хто має адресу, зможе надсилати запити на порт ${p} цього комп’ютера й отримає налаштовану відповідь. Більше нічого на комп’ютері не відкривається.`,
    },
  },
  registroSql: {
    boton: 'Журнал запитів',
    titulo: (nombre: string) => `Журнал запитів · ${nombre}`,
    descripcion:
      'Записує всі запити, які отримує сервер, щоб ви бачили в реальному часі, що робить ваш застосунок. Це зміна для всього сервера, і вона доступна лише на серверах, якими керує WolfCore Dev.',
    cargando: 'Читання стану журналу…',
    estadoTitulo: 'Стан журналу',
    estadoActivo: 'Записуються всі запити',
    estadoApagado: 'Журнал вимкнено',
    apagaEn: (min: number) => `Вимкнеться автоматично через ${min} min.`,
    fines: {
      usuario: 'Ви його вимкнули.',
      plazo: 'Вимкнувся автоматично після закінчення часу.',
      tope: 'Вимкнувся автоматично після досягнення граничного розміру.',
      arranque: 'Вимкнено автоматично: він лишився ввімкненим після попереднього сеансу.',
      cierre: 'Вимкнено під час закриття застосунку.',
    },
    noGestionada:
      'Цим сервером керує не WolfCore Dev: увімкнення його журналу змінило б налаштування іншої програми, тому тут ця функція недоступна.',
    avisoSensible:
      'Журнал зберігає кожен запит з його значеннями (адреси ел. пошти, хеші паролів, персональні дані) і швидко зростає: використовуйте його лише доки він потрібен. Він вимикається автоматично, має граничний розмір і зберігається в папці журналів WolfCore Dev.',
    avisoSinValores:
      'На цьому сервері є бази з реальними даними: запити показуються без значень. Журнал вимикається автоматично і має граничний розмір.',
    minutos: 'Вимкнути через (min)',
    activar: 'Увімкнути журнал',
    desactivar: 'Вимкнути журнал',
    borrar: 'Видалити журнал',
    tamano: (actual: string, tope: string) => `Файл: ${actual} (не більше ${tope})`,
    confirmarTitulo: 'Змінити журнал для всього сервера?',
    confirmarBorrarTitulo: 'Видалити файл журналу?',
    confirmarActivar: (nombre: string, min: number) =>
      `${nombre} записуватиме всі запити до всіх своїх баз протягом ${min} min, потім вимкнеться автоматично.`,
    confirmarDesactivar: (nombre: string) => `${nombre} припинить записувати запити.`,
    confirmarBorrar: 'Файл із записаними запитами буде видалено. Цю дію не можна скасувати.',
    confirmarBorrarPg:
      'У PostgreSQL запити пишуться у власний журнал служби: його буде повністю очищено, включно з повідомленнями про запуск. Цю дію не можна скасувати.',
    confirmarBoton: 'Так, змінити',
    activado: 'Журнал увімкнено.',
    desactivado: 'Журнал вимкнено.',
    borrado: 'Файл журналу видалено.',
    filtroTexto: 'Фільтр за текстом',
    filtroBase: 'База',
    filtroTipo: 'Тип оператора',
    umbral: 'Повільні від (ms)',
    pausar: 'Пауза',
    seguir: 'Продовжити',
    limpiarVista: 'Очистити вигляд',
    sinDuracion:
      'MySQL і MariaDB не записують тривалість у цей журнал: для повільних запитів використовуйте «Повільні запити».',
    sinCoincidencias: 'Жоден запит не відповідає фільтру',
    vacioTitulo: 'Запитів поки немає',
    vacioActivo: 'Користуйтеся застосунком: запити з’являться тут за кілька секунд.',
    vacioApagado: 'Увімкніть журнал, щоб бачити запити в реальному часі.',
    columnas: { hora: 'Час', base: 'База', tipo: 'Тип', duracion: 'Тривалість', sql: 'SQL' },
    tipos: {
      select: 'Читання',
      insert: 'Вставлення',
      update: 'Оновлення',
      delete: 'Видалення',
      ddl: 'Структура',
      transaccion: 'Транзакція',
      otra: 'Інше',
    },
    lenta: 'Повільний',
    sqlOculto: 'SQL приховано (не можна показати без значень)',
  },
  consultasLentas: {
    boton: 'Повільні запити',
    titulo: (motor: string) => `Повільні запити в ${motor}`,
    descripcion:
      'Запити, що виконуються довше за вибраний вами час, від найповільнішого до найшвидшого.',
    cargando: 'Завантаження повільних запитів…',
    estadoTitulo: 'Стан журналу',
    estadoActivo: (s: string) => `Журналювання ввімкнено: записуються запити довші за ${s} с.`,
    estadoApagado: 'Журналювання вимкнено.',
    noGestionada:
      'WolfCore Dev не керує цим сервером (наприклад, запущеним іншою програмою): тут його можна лише переглядати, але не змінювати.',
    umbral: 'Записувати запити довші за (секунд)',
    activar: 'Увімкнути журналювання',
    aplicarUmbral: 'Змінити час',
    desactivar: 'Вимкнути журналювання',
    actualizar: 'Прочитати журнал знову',
    confirmarTitulo: 'Зміна журналювання повільних запитів',
    confirmarActivar: (motor: string, s: string) =>
      `Журналювання буде ввімкнено для всього сервера ${motor} (запити довші за ${s} с) і збережено в його конфігурації. Це вплине на всі його бази даних.`,
    confirmarDesactivar: (motor: string) =>
      `Журналювання буде вимкнено для всього сервера ${motor} і збережено в його конфігурації. Уже записане зберігається.`,
    confirmarBoton: 'Підтвердити зміну',
    cancelar: 'Скасувати',
    activado: 'Журналювання повільних запитів увімкнено',
    desactivado: 'Журналювання повільних запитів вимкнено',
    privacidad:
      "SQL показується так, що його значення замінено на «?», оскільки він може містити справжні дані клієнтів. Ніщо з цього не залишає цей комп'ютер і не записується в журнали застосунку.",
    columnas: {
      duracion: 'Тривалість',
      filas: 'Переглянуто рядків',
      base: 'База даних',
      fecha: 'Дата',
      sql: 'Запит',
      acciones: 'Дії',
    },
    sinBase: 'Не визначено',
    verLiteral: 'Показати як є',
    ocultarLiteral: 'Приховати значення',
    literalAviso: 'SQL як є, зі значеннями',
    sqlOculto: 'SQL приховано',
    sqlOcultoAyuda:
      'Цей запит не можна показати без ризику для справжніх даних: на цьому сервері є бази даних зі справжніми даними або запит не можна надійно віднести до бази даних.',
    copiar: 'Копіювати',
    copiado: 'Запит скопійовано',
    truncado: (n: number) =>
      `Показано щонайбільше ${n} найповільніших запитів із кінця журналу (останні 5 МБ).`,
    vacioTitulo: 'Повільних запитів поки не записано',
    vacioTextoApagado:
      "Увімкніть журналювання й користуйтеся своїми сайтами: запити, що виконуються довше за вибраний час, з'являться тут.",
    vacioTextoActivo:
      'Поки жоден запит не перевищив вибраний час. Користуйтеся своїми сайтами й знову прочитайте журнал.',
  },
  esquemaBd: {
    boton: 'Перегляд схеми',
    titulo: (base: string) => `Схема ${base}`,
    descripcion:
      "Лише читання: таблиці, стовпці, ключі та зв'язки. Дані ваших таблиць не читаються.",
    cargando: 'Читання схеми…',
    error: 'Не вдалося прочитати схему бази даних.',
    reintentar: 'Повторити',
    buscar: 'Пошук таблиці',
    tablas: (n: number) => plural(n, 'таблиця', 'таблиці', 'таблиць'),
    vista: 'подання',
    truncado: (n: number) => `Список обрізано до ${n} таблиць: у базі даних їх більше.`,
    sinResultados: 'Жодна таблиця не відповідає пошуку.',
    elegir: "Виберіть таблицю у списку, щоб побачити її стовпці, ключі та зв'язки.",
    columnas: 'Стовпці',
    indices: 'Індекси',
    sinIndices: 'У цій таблиці немає індексів.',
    relaciones: "Зв'язки",
    sinRelaciones: "У цієї таблиці немає зв'язків з іншими.",
    salientes: 'Посилається на',
    entrantes: 'На неї посилаються',
    alBorrar: 'Під час видалення:',
    alActualizar: 'Під час оновлення:',
    irA: (tabla: string) => `Перейти до таблиці ${tabla}`,
    col: {
      nombre: 'Стовпець',
      tipo: 'Тип',
      nulo: 'Допускає NULL',
      defecto: 'Типове значення',
      clave: 'Ключ',
    },
    si: 'Так',
    no: 'Ні',
    pk: 'PK',
    unico: 'унікальний',
    vacioTitulo: 'У цій базі даних немає таблиць',
    vacioTexto:
      "Коли ви створите таблиці (наприклад, міграціями вашого проєкту), вони з'являться тут.",
    volverAlDiagrama: 'Повернутися до діаграми',
  },
  sitios: {
    tipos: {
      rails: 'Rails (локальний порт)',
      springboot: 'Spring Boot (локальний порт)',
      aspnet: 'ASP.NET Core (локальний порт)',
      go: 'Go (локальний порт)',
      rust: 'Rust (локальний порт)',
      bun: 'Bun (локальний порт)',
      deno: 'Deno (локальний порт)',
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
    soloConfiguracion: 'Налаштування знайдено; програму не виявлено',
    conectadoPuente: 'Підключено через міст wolf mcp: працює, поки відкрито WolfCore Dev',
    motivoSinCli:
      'Потрібна команда wolf: додайте її до PATH у налаштуваннях (розділ команди wolf) і виконайте виявлення знову.',
    notaPuente:
      'Підключення йде через міст «wolf mcp»: у файлі лише команда запуску, ніколи не токен, і все працює, навіть якщо програму відкрити окремо. WolfCore Dev має бути відкрито, а MCP-сервер увімкнено.',
    pestana: 'Підключення асистентів',
    explicacion:
      'Після підключення Ваш ШІ-асистент (Claude, Codex…) зможе переглядати служби WolfCore Dev і керувати ними; для всього важливого завжди запитується Ваше підтвердження.',
    alcance:
      'WolfCore Dev лише додає або видаляє власний запис «wolfcore» у налаштуваннях кожної програми, наперед зберігає копію з датою і ніколи не записує Ваш токен у ці файли.',
    notaVariable:
      'Щоб усе працювало, відкрийте асистента з WolfCore Dev (ШІ › Агенти › «Відкрити в проєкті»).',
    recargar: 'Визначити знову',
    conectado: 'Підключено: відкрийте його з WolfCore Dev (ШІ › Агенти)',
    conectadoAppGrafica: 'Відкрийте його з WolfCore Dev (ШІ › Агенти), щоб він міг підключитися',
    noSePudoLeer: 'Не вдалося прочитати',
    instalado: 'Встановлено, не підключено',
    noInstalado: 'Не встановлено',
    noCompatible: 'Поки що не підтримується',
    motivoLocales:
      'Для цього токен довелося б зберігати відкритим текстом; підключення з’явиться разом із безпечним мостом.',
    motivoAppGrafica:
      'Це графічна програма, і ШІ › Агенти поки що не вміє відкривати її з токеном: кнопка «Підключити» залишається вимкненою, доки це не стане можливим.',
    motivoIlegible: {
      invalido:
        'Його налаштування недійсні; WolfCore Dev їх не чіпає. Виправте їх або відновіть із копії.',
      demasiado_grande:
        'Файл перевищує 5 МБ і не схожий на файл налаштувань; WolfCore Dev його не чіпає.',
      sin_acceso: 'Не вдалося відкрити файл (немає прав, або це не звичайний файл).',
    },
    conectar: 'Підключити',
    quitar: 'Від’єднати',
    copiar: 'Копіювати налаштування',
    carpeta: 'Відкрити папку налаштувань',
    archivo: 'Файл налаштувань',
    cambios: 'Ось що зміниться у файлі:',
    omitidas: (n: number) => `… ${n} рядків без змін …`,
    titulo: (n: string) => `Підключити ${n}`,
    tituloQuitar: (n: string) => `Видалити підключення ${n}`,
    aceptarConectar: 'Підключити',
    aceptarQuitar: 'Видалити підключення',
    preparando: 'Підготовка попереднього перегляду…',
    archivoNuevo: 'Файлу ще немає: його буде створено.',
    sinCambios: 'Змінювати нічого: усе вже так.',
    copiaPrevia:
      'Перед записом поруч із файлом зберігається копія з датою (зберігаються останні 5).',
    comentarios:
      'Увага: коментарі всередині запису «wolfcore» буде втрачено. Решта файлу не зміниться.',
    finalesMezclados:
      'Увага: у файлі змішано закінчення рядків (CRLF і LF); оскільки файл переписується повністю, їх буде уніфіковано.',
    hConectado: (n: string) => `${n} підключено.`,
    hQuitado: (n: string) => `Підключення ${n} видалено.`,
    hSinCambios: 'Нічого не змінилося.',
    hCopia: (n: string) => `Копію збережено: ${n}`,
    hTokenEscrito:
      'У файлі токен було записано відкритим текстом: копія його приховує, а у файлі його вже немає.',
    hTokenSigue: (donde: string) =>
      `Токен досі записано відкритим текстом в іншому місці файлу («${donde}»), і його не чіпали: видаліть його вручну. Попередня копія зберігає його в прихованому вигляді (***).`,
    hCopiada: 'Налаштування скопійовано (без токена).',
  },
  avisoPlegable: {
    verDetalles: 'Показати подробиці',
    ocultarDetalles: 'Приховати подробиці',
    tunelesRapidos: 'Як працюють швидкі тунелі',
    seguridadBuzones: 'Нотатки про перехоплювачі пошти та безпеку',
    sinProveedores: 'Віддалених SMTP-провайдерів поки немає',
  },
  agentes: {
    conectado: 'Підключено',
    desconectar: 'Від’єднати',
    notaMcpTitulo: 'Як агенти автентифікуються в MCP',
  },
  actualizaciones: {
    titulo: 'Оновлення',
    dialogoTitulo: 'Доступна нова версія WolfCore Dev',
    versiones: (actual: string, nueva: string) =>
      `Встановлена версія: ${actual}. Нова версія: ${nueva}.`,
    notas: 'Що нового',
    smartscreen:
      'Windows може показати попередження SmartScreen, оскільки WolfCore Dev ще не підписано сертифікатом підпису коду. Перед встановленням завантаження перевіряється за контрольною сумою (sha512).',
    respaldoSinBases:
      'Перед встановленням зберігається резервна копія ваших налаштувань. До неї не входять бази даних і паролі: за потреби зробіть власну копію баз. Без вашого підтвердження нічого не встановлюється.',
    masTarde: 'Пізніше',
    omitir: 'Пропустити цю версію',
    actualizarAhora: 'Оновити зараз',
    instalar: 'Встановити й перезапустити',
    descargando: (porcentaje: number) => `Завантаження… ${porcentaje}%`,
    lista:
      'Оновлення завантажено й перевірено. Під час встановлення WolfCore Dev закриється, встановиться без майстра (Windows може попросити права адміністратора) і знову відкриється сам.',
    ajustes: {
      sinClave:
        'Оновлення вимкнено: у цій версії не налаштовано ключ публікації, тому вона не може перевірити автентичність нової версії. Ви можете переглянути версії, опубліковані на GitHub, і встановити їх вручну.',
      abrirPagina: 'Відкрити сторінку версій',
      reportar: 'Повідомити про проблему або запропонувати функцію',
      descripcion:
        'WolfCore Dev шукає нові версії лише серед офіційно опублікованих на GitHub і ніколи не встановлює їх без вашого підтвердження.',
      buscarAlAbrir: 'Перевіряти оновлення під час запуску',
      buscarAhora: 'Перевірити зараз',
      alDia: 'WolfCore Dev оновлено до останньої версії.',
      ultima: (fecha: string) => `Остання перевірка: ${fecha}`,
      nunca: 'Перевірку ще не виконували.',
      omitida: (version: string) => `Пропущена версія: ${version}`,
      volverAvisar: 'Знову сповіщати',
    },
  },
  diagramaBd: {
    boton: 'Показати діаграму',
    titulo: (base: string) => `Діаграма бази ${base}`,
    descripcion:
      'Лише читання: малюються таблиці, ключі та зв’язки, з масштабуванням і перетягуванням. Дані ваших таблиць не читаються.',
    ayuda:
      'Перетягуйте тло, щоб переміщатися, і користуйтеся колесом миші для масштабування. Натисніть на таблицю, щоб виділити її зв’язки.',
    calculando: 'Обчислення діаграми…',
    error: 'Не вдалося намалювати діаграму бази.',
    recortado: (mostradas: number, total: number) =>
      `Показано таблиць: ${mostradas} з ${total} — найближчі до вибраної. Виберіть іншу таблицю, щоб побачити її зі зв’язками.`,
    fueraDeVista: (n: number) => `Зв’язки з таблицями поза полем зору: ${n}`,
    enfocar: 'Таблиця в центрі',
    buscar: 'Знайти таблицю…',
    acercar: 'Збільшити',
    alejar: 'Зменшити',
    ajustar: 'Вмістити у вікно',
    lienzo: 'Діаграма таблиць бази даних та їхніх зв’язків',
    tabla: (nombre: string, columnas: number) => `Таблиця ${nombre} (стовпців: ${columnas})`,
    otrasColumnas: (n: number) => `Інші стовпці: ${n}`,
    fk: 'FK',
    leyenda:
      "PK: первинний ключ. FK: зовнішній ключ. Кожна лінія з'єднує поле з полем, на яке воно посилається; 1:N означає, що один рядок цільової таблиці може мати багато пов'язаних рядків, а 1:1 — лише один.",
    esquema: 'Схема',
    todosEsquemas: 'Усі схеми',
    exportarSvg: 'Експорт у SVG',
    exportarPng: 'Експорт у PNG',
    exportado: 'Діаграму збережено.',
    errorExportar: 'Не вдалося експортувати діаграму.',
    topeAlcanzado: (n: number) =>
      `Досягнуто ліміту в ${n} прочитаних таблиць: у базі їх більше, і на діаграмі їх не показано.`,
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    abrirEnChat: 'Відкрити в чаті',
    abrirEnChatAyuda:
      'Zen-Pas відповідає лише про WolfCore Dev. Це запитання можна поставити в чаті, який не бачить ні програму, ні ваші проєкти.',
    fijas: {
      saludo:
        'Вітаю! Я Лобо, помічник WolfCore Dev. Можу пояснити, як користуватися застосунком, що означає помилка чи попередження, і запропонувати покращення. Чим можу допомогти?',
      gracias: 'Будь ласка! Якщо знадобиться ще щось щодо WolfCore Dev, я поруч.',
      despedida: 'До зустрічі! Коли я знадоблюся, відкрийте мене за значком вовка.',
      ayuda:
        'Я Zen-Pas, асистент WolfCore Dev. Зі мною можна говорити про що завгодно: про застосунок, програмування чи будь-яке питання. У мене немає інструментів: я нічого не змінюю й не запускаю сам, лише пояснюю, як це зробити.',
      sinModelo:
        'Щоб відповісти, мені потрібна модель ШІ, а зараз жодної немає. Варіант 1 (локально й приватно): увімкніть Ollama в розділі «Служби» та встановіть модель у ШІ › Локальні моделі (наприклад, llama3.2). Варіант 2: оберіть хмарного провайдера у списку нижче.',
    },
    titulo: 'Асистент Zen-Pas',
    abrir: 'Відкрити Zen-Pas, асистента',
    cerrar: 'Закрити Zen-Pas',
    ayudaMover: 'Перетягніть його або скористайтеся стрілками; Esc закриває панель',
    soloLectura:
      'Лише читання: Zen-Pas переглядає посібник і стан застосунку, але нічого не змінює й не запускає.',
    conversacion: 'Розмова з Zen-Pas',
    vacio:
      'Питайте що завгодно: як користуватися WolfCore Dev, що означає помилка, питання з програмування чи щось інше.',
    rechazo: 'Я можу допомогти лише з WolfCore Dev. Поставте запитання про застосунок.',
    irA: (pantalla: string) => `Перейти: ${pantalla}`,
    fuentes: 'Джерела з посібника',
    viaLocal: (modelo: string) => `${modelo} відповів на цьому комп’ютері`,
    viaNube: (nombre: string) => `${nombre} відповів (запитання залишило комп’ютер)`,
    nuevaConversacion: 'Нова розмова',
    ocultar: {
      boton: 'Сховати помічника',
      ayuda:
        'Сховати Zen-Pas. Він повернеться, коли ви натиснете «Попросити допомоги в Zen-Pas» або з Налаштувань.',
      mostrar: 'Показувати помічника Zen-Pas',
      descripcion:
        'Плавучий вовк, що пояснює застосунок і його помилки. Якщо не хочете його бачити, можете сховати; він повернеться, коли ви попросите допомоги в Zen-Pas або ввімкнете його тут.',
    },
    pensando: 'Думаю…',
    dondeSeProcesa: 'Де відбувається обробка',
    local: 'На цьому комп’ютері (Ollama)',
    saleDelEquipo: 'залишає комп’ютер',
    sinModeloLocal:
      'В Ollama не встановлено жодної моделі: встановіть її в розділі ШІ › Локальні моделі або виберіть хмарного провайдера.',
    avisoNube: (nombre: string) =>
      `Ваше запитання, кілька фрагментів посібника та зведення стану без назв залишать цей комп’ютер і підуть до: ${nombre}. Zen-Pas ніколи не надсилає ключі та файли .env.`,
    aceptoNube: 'Я розумію, що моє запитання залишає цей комп’ютер',
    pregunta: 'Ваше запитання',
    ejemplo: 'Наприклад: як створити базу даних?',
    cancelar: 'Скасувати',
    preguntar: 'Запитати',
    enmascarado: 'Частину відповіді приховано, бо вона виглядала як секрет.',
  },
  copias: {
    titulo: 'Резервні копії',
    integra:
      'Копія ціла: кожен файл збігається зі своїм відбитком SHA-256. Вона не зашифрована, тож її походження перевірити не можна.',
    sinCifrarTitulo: 'Незашифрована копія',
    sinCifrarTexto:
      'Без шифрування: походження перевірити не можна. Її міг залишити будь-хто, хто може писати в місце зберігання. Відкривайте, лише якщо впевнені, що вона ваша.',
    sinCifrarAbrir: 'Однаково відкрити',
    soloNube: (n: number) =>
      n === 1
        ? '1 файл лише в хмарі не скопійовано (він в OneDrive, але не завантажений).'
        : `Файлів лише в хмарі не скопійовано: ${n} (вони в OneDrive, але не завантажені).`,
    configuracion: 'Налаштування',
    descripcion:
      'Копії ваших проєктів, баз WolfCore Dev і налаштувань у синхронізованій теці (OneDrive, Google Drive, Dropbox) або в S3-сумісному сховищі. У них ніколи немає .env, ключів і node_modules.',
    sinConfigurar:
      'Резервні копії ще не налаштовано. Виберіть, де їх зберігати, що включати й коли робити.',
    configurar: 'Налаштувати копії',
    estados: {
      ok: 'Актуально',
      error: 'Остання не вдалася',
      sin: 'Не налаштовано',
      curso: 'Копіювання…',
      nunca: 'Копій поки немає',
    },
    estado: 'Стан',
    ultima: 'Остання копія',
    proxima: 'Наступна копія',
    nunca: 'Поки немає',
    soloManual: 'Лише на ваш запит',
    correcta: 'Успішно',
    fallida: (motivo: string) => `Помилка: ${motivo}`,
    hacerAhora: 'Зробити копію зараз',
    copiando: 'Створюється копія…',
    hecha: (n: number) => `Копію збережено. Зберігається копій: ${n}.`,
    omitidos: (n: number) => `Не ввійшло елементів: ${n} (наприклад, база, служба якої зупинена).`,
    destino: 'Місце зберігання',
    incluir: 'Що включати',
    cuando: 'Коли',
    cifrado: 'Шифрування',
    cambiar: 'Змінити',
    probar: 'Перевірити з’єднання',
    probarOk: 'З’єднання в порядку: запис у місце зберігання можливий.',
    servicios: {
      onedrive: 'OneDrive',
      'google-drive': 'Google Drive',
      mega: 'MEGA',
      pcloud: 'pCloud',
      box: 'Box',
      dropbox: 'Dropbox',
      otra: 'Інша тека',
      s3: 'Сумісне з S3',
    },
    opciones: {
      proyectos: 'Проєкти',
      git: 'Тека .git кожного проєкту',
      bases: 'Бази даних WolfCore Dev',
      config: 'Налаштування WolfCore Dev',
    },
    ayudas: {
      proyectos: 'Без node_modules і vendor. Ніколи .env і файли ключів.',
      git: 'Історія Git кожного проєкту (займає більше місця).',
      bases:
        'Дампи запущених екземплярів WolfCore Dev. MySQL або PostgreSQL іншої програми ніколи не зачіпаються.',
      config: 'Сайти, версії та налаштування без ключів і секретів.',
    },
    nadaIncluido: 'Нічого не вибрано',
    frecuencias: { manual: 'Вручну', diaria: 'Щодня', semanal: 'Щотижня' },
    frecuencia: 'Частота',
    hora: 'Час',
    dia: 'День',
    dias: ['Неділя', 'Понеділок', 'Вівторок', 'Середа', 'Четвер', 'П’ятниця', 'Субота'],
    conservar: 'Скільки копій зберігати',
    conservarAyuda: 'Найстаріші копії цього комп’ютера видаляються автоматично (від 1 до 100).',
    resumenCuando: (frecuencia: string, hora: string, conservar: number) =>
      `${frecuencia} о ${hora} · зберігається ${conservar}`,
    resumenManual: (conservar: number) => `Вручну · зберігається ${conservar}`,
    programaAyuda:
      'Копія робиться, поки WolfCore Dev відкритий; якщо в цей час він був закритий, копія робиться під час запуску.',
    cifrar: 'Шифрувати паролем',
    cifrarAyuda:
      'AES-256-GCM із ключем, отриманим із вашого пароля. Без пароля нічого не відновити: зберігайте його в надійному місці.',
    sinCifrar: 'Без шифрування',
    cifradaRecordada: 'Зашифровані · пароль запам’ятано на цьому комп’ютері',
    cifradaSinRecordar: 'Зашифровані · пароль запитується для кожної копії',
    contrasena: 'Пароль',
    contrasenaRepetir: 'Повторіть пароль',
    recordar: 'Запам’ятати на цьому комп’ютері (зашифровано системою)',
    recordarAyuda: 'Копії за розкладом можливі лише із запам’ятаним паролем.',
    contrasenaGuardada: 'Пароль запам’ятано ✓',
    olvidar: 'Забути',
    problemaCorta: (n: number) => `Пароль має містити щонайменше ${n} символів.`,
    problemaDistinta: 'Паролі не збігаються.',
    pedirTitulo: 'Пароль копій',
    pedirTexto: 'Введіть пароль, яким шифруються копії. Він використовується лише цього разу.',
    continuar: 'Продовжити',
    lista: 'Збережені копії',
    listaVacia: 'У цьому місці зберігання копій поки немає.',
    actualizar: 'Оновити',
    alcances: { completa: 'Повна', proyecto: 'Проєкт', base: 'База даних' },
    cifradaEtiqueta: 'Зашифрована',
    deOtroEquipo: 'З іншого комп’ютера',
    restaurar: 'Відновити…',
    asistente: {
      titulo: 'Налаштування резервних копій',
      pasos: ['Місце зберігання', 'Що включати', 'Коли й шифрування'],
      atras: 'Назад',
      siguiente: 'Далі',
      guardar: 'Зберегти',
      destinoAyuda:
        'WolfCore Dev записує по одному файлу на копію; у синхронізованій теці хмарна програма завантажує його.',
      detectadas: 'Синхронізовані теки цього комп’ютера',
      otraCarpeta: 'Інша тека…',
      carpetaElegida: 'Вибрана тека',
      s3: 'S3-сумісне сховище',
      s3Ayuda: 'AWS S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO… Лише HTTPS.',
      endpoint: 'Endpoint',
      region: 'Регіон',
      bucket: 'Бакет',
      prefijo: 'Префікс (необов’язково)',
      estiloRuta: 'Адреси у стилі шляху',
      estiloRutaAyuda:
        'Залиште увімкненим для MinIO та більшості сумісних сервісів; вимкніть, якщо провайдер вимагає bucket.домен.',
      clave: 'Ключ доступу',
      secreta: 'Секретний ключ',
      guardada: 'Збережено ✓',
      clavesAyuda: 'Ключі зберігаються зашифрованими системою й більше не показуються.',
      ...r21Uk.nube.asistente,
      elegirDestino: 'Виберіть місце зберігання, щоб продовжити.',
      faltanClaves: 'Введіть ключ доступу та секретний ключ.',
      incluirAyuda:
        'Ніколи не включається: .env, закриті ключі, облікові дані інструментів, node_modules і vendor.',
      guardado: 'Резервні копії налаштовано.',
    },
    restaurarTitulo: (fecha: string) => `Відновити копію від ${fecha}`,
    abrir: 'Відкрити копію',
    abriendo: 'Завантаження й перевірка копії…',
    contrasenaCopia: 'Ця копія зашифрована: введіть її пароль.',
    verificada: 'Копію перевірено: кожен файл збігається зі своїм відбитком SHA-256.',
    proyectos: 'Проєкти',
    archivos: (n: number, tamano: string) => `Файлів: ${n} · ${tamano}`,
    bases: 'Бази даних',
    baseReemplaza: 'Уже існує: буде замінена (спершу зберігається знімок).',
    baseNueva: 'Буде створена у своєму екземплярі WolfCore Dev.',
    baseApagada: 'Запустіть її екземпляр WolfCore Dev, щоб відновити.',
    config: 'Налаштування WolfCore Dev',
    configAyuda:
      'Зберігається як профіль .wolfperfil: імпортуйте його в розділі «Профілі», щоб побачити зміни до застосування.',
    carpeta: 'Тека для відновлення',
    elegirCarpeta: 'Вибрати теку…',
    sinCarpeta: 'Теку не вибрано',
    carpetaAyuda: 'Кожен проєкт потрапляє в нову підтеку: нічого не перезаписується.',
    nadaElegido: 'Виберіть, що відновити.',
    confirmarTitulo: 'Відновити зараз?',
    confirmarProyectos: (n: number) => `Проєктів у нові теки: ${n}.`,
    confirmarBases: (n: number) =>
      `Баз в екземпляри WolfCore Dev: ${n}; для наявних спершу зберігається знімок.`,
    confirmarConfig: 'Налаштування зберігаються як профіль для подальшого імпорту.',
    confirmar: 'Відновити',
    restaurado: 'Відновлення завершено.',
    restauradoProyecto: (nombre: string, carpeta: string) => `${nombre} → ${carpeta}`,
    restauradoBase: (base: string) => `Базу ${base} відновлено.`,
    restauradoConfig: (archivo: string) => `Профіль налаштувань: ${archivo}`,
    inicio: {
      ok: (hace: string) => `Копії: остання ${hace}`,
      error: (hace: string) => `Копії: остання не вдалася (${hace})`,
      nunca: 'Копії: поки немає',
      curso: 'Копії: створюється копія…',
      sin: 'Резервні копії не налаштовано',
    },
    menuProyecto: 'Копія в хмару зараз',
    menuSinConfigurar: 'Спершу налаштуйте резервні копії в налаштуваннях.',
    menuHecha: (nombre: string) => `Копію ${nombre} збережено в хмарі.`,
    respaldarNube: 'Також зберегти в хмарі',
    respaldarNubeAyuda: (destino: string) => `Додатково копія цієї бази в: ${destino}`,
    respaldarNubeHecha: 'Копію в хмарі збережено.',
    respaldarNubeFallo: 'Локальну копію зроблено, але копія в хмару не вдалася.',
  },
  respaldoNube: {
    titulo: 'Зашифрована резервна копія в хмарі',
    descripcion:
      'WolfCore Dev зберігає зашифрований файл у папці, яку синхронізує Google Drive, OneDrive або Dropbox. Програма не входить в жодну хмару й не зберігає вашу парольну фразу: без неї ніхто не зможе відкрити копію.',
    aviso:
      'Зберігайте парольну фразу в надійному місці. Якщо ви її втратите, відновити копію буде неможливо.',
    carpeta: 'Синхронізована папка',
    sinCarpeta: 'Ви ще не вибрали папку.',
    elegir: 'Вибрати папку…',
    sugeridas: 'Знайдені папки',
    copias: 'Скільки копій зберігати',
    incluirBases: 'Додати бази даних',
    incluirCa: 'Додати центр сертифікації та сертифікати',
    frase: 'Парольна фраза для шифрування',
    fraseRepetida: 'Повторіть парольну фразу',
    problemas: {
      frase_corta: (min: number) => `Парольна фраза має містити щонайменше ${min} символів.`,
      distinta: 'Парольні фрази не збігаються.',
    },
    respaldar: 'Створити копію зараз',
    hecho: (copias: number) => `Копію збережено й перевірено. Копій у папці: ${copias}.`,
    listaTitulo: 'Копії в папці',
    vacia: 'У цій папці немає резервних копій.',
    verificar: 'Перевірити',
    restaurar: 'Відновити…',
    verificado: 'Копія відкривається цією парольною фразою й не пошкоджена.',
    pideFrase: 'Введіть парольну фразу, щоб перевірити або відновити копію.',
  },
  nav: {
    ayuda: 'Довідка',
    confianza: 'Сертифікати',
  },
  barra: {
    contraerBuscador: 'Згорнути пошук до лупи',
    expandirBuscador: 'Показати пошук повністю',
    plegarMenu: 'Згорнути меню',
    desplegarMenu: 'Розгорнути меню',
    memoriaAyuda: 'Виберіть обсяг: легкий, помірний або глибокий',
    discoEtiqueta: 'Звільнити місце на диску',
    discoAyuda:
      'Знаходить тимчасові файли та кеші, які можна видалити, і показує список до видалення',
    atras: 'Назад (Alt+←)',
    adelante: 'Вперед (Alt+→)',
    volverA: (pantalla: string) => `Повернутися до: ${pantalla}`,
  },
  ayuda: {
    descripcion:
      'Посібник WolfCore Dev із пошуком. Натисніть F1 на будь-якому екрані, щоб відкрити його розділ.',
    buscar: 'Пошук у посібнику… (наприклад, «змінити порт», «створити базу»)',
    capitulos: 'Розділи',
    resultados: (n: number) => `Знайдено: ${n}`,
    sinResultados: (q: string) =>
      `У посібнику не знайдено «${q}». Спробуйте інші слова або запитайте Zen-Pas.`,
    preguntarLobo: 'Запитати Zen-Pas',
    soloEspanol: 'Наразі посібник доступний лише іспанською.',
    exportar: {
      boton: 'Експорт',
      capituloPdf: 'Цей розділ у PDF',
      capituloWord: 'Цей розділ у Word (.docx)',
      completoPdf: 'Весь посібник у PDF',
      completoWord: 'Весь посібник у Word (.docx)',
      preparando: 'Підготовка документа…',
      hecho: 'Документ збережено',
    },
    masEnManual: 'Більше в посібнику →',
    capituloNoExiste: 'Такого розділу немає. Виберіть один зі списку.',
    grupoManual: 'Посібник',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `Вибрати PHP для ${dominio} →`,
  },
  selectorModelo: {
    vision: 'зір',
    grupoCombos: 'Комбо (кілька провайдерів із резервом)',
    comboEtiqueta: 'Комбо',
    etiqueta: 'Модель',
    automatico: 'Автоматично (перша доступна локальна модель)',
    grupoLocal: "На цьому комп'ютері",
    grupoNube: "Хмара (запитання залишає комп'ютер)",
    nubeEtiqueta: 'Хмара',
    local: 'локально',
    nube: 'хмара',
    usando: 'Використовується: {modelo} ({donde})',
    ollamaApagado: 'Ollama не запущено.',
    encender: 'Увімкнути? (ШІ › Локально)',
    sinModelos: 'Локальних моделей не встановлено.',
    instalar: 'Встановити? (ШІ › Локально)',
    buscar: 'Шукати знову',
  },
  acercaDe: {
    queEs:
      'WolfCore Dev керує вашим локальним середовищем розробки у Windows: служби, сайти .test з HTTPS, бази даних, тунелі, інструменти та ШІ — усе в одному застосунку.',
    licenciaPrograma: 'WolfCore Dev розповсюджується за ліцензією MIT.',
    notasTitulo: (v: string) => `Що нового у версії ${v}`,
    sinNotas: 'Для цієї версії немає приміток.',
    anteriores: 'Попередні версії',
    creditosTitulo: 'Подяки та ліцензії сторонніх компонентів',
    creditosTexto:
      'WolfCore Dev спирається на вільне ПЗ. Цей список створено із залежностей, що входять до застосунку, з ліцензією кожної.',
    verLicencias: (n: number) => `Показати всі залежності (${n})`,
    ocultarLicencias: 'Сховати список',
    buscarLicencia: 'Знайти залежність…',
    sinCoincidencias: 'Збігів немає.',
    abrirManual: 'Відкрити посібник',
    abrirRepositorio: 'Репозиторій і релізи',
  },
  plantillas: {
    renombrar: {
      titulo: 'Перейменувати шаблон',
      hecha: (nombre: string) => `Шаблон перейменовано на «${nombre}».`,
      error: 'Не вдалося перейменувати шаблон',
    },
    carpeta: {
      titulo: 'Шаблон із папки',
      intro:
        'Виберіть папку проєкту: копія його файлів зберігається як шаблон для нових проєктів. Ніколи не включаються .env, vendor, node_modules, .git, ключі та файли, що схожі на ті, що містять секрет.',
      elegir: 'Вибрати папку',
      cambiar: 'Змінити папку',
      sinElegir: 'Папку ще не вибрано.',
    },
    lista: {
      desdeCarpeta: 'Створити з папки',
      editarEtiqueta: (nombre: string) => `Перейменувати шаблон ${nombre}`,
    },
  },
  capacidadesModelo: {
    aria: 'Можливості моделі',
    detalle: 'Сімейство, розмір, квантування й контекст за даними Ollama',
    segunOllama: 'За даними Ollama.',
    estimada: 'Оцінка за назвою моделі: Ollama цього не підтверджує.',
    contexto: (n: string) => `контекст ${n}`,
    ayuda: (nombre: string, descripcion: string, origen: string) =>
      `${nombre}: ${descripcion}. ${origen}`,
    nombres: {
      vision: 'Зір',
      audio: 'Аудіо',
      herramientas: 'Інструменти',
      codigo: 'Код',
      razonamiento: 'Міркування',
      embeddings: 'Ембедінги',
      contextoLargo: 'Довгий контекст',
    },
    descripciones: {
      vision: 'розуміє зображення',
      audio: 'розуміє аудіо',
      herramientas: 'може викликати інструменти (функції) вашого застосунку',
      codigo: 'створена для програмування й доповнення коду',
      razonamiento: 'міркує крок за кроком перед відповіддю',
      embeddings: 'перетворює текст на вектори для пошуку; не для спілкування',
      contextoLargo: 'приймає довгі тексти за один раз',
    },
  },
  graficoUso: {
    titulo: (tokens: boolean) =>
      tokens ? 'Токени за днями й провайдерами' : 'Орієнтовна вартість за днями й провайдерами',
    metrica: 'Показати',
    tokens: 'Токени',
    coste: 'Вартість',
    unidadTokens: 'токенів',
    dias90: '90 днів',
    totalPeriodo: (tokens: string, coste: string) => `За період: ${tokens} · орієнтовно ${coste}`,
    otros: 'Інші',
    sinUso: 'Цього дня запитів не було',
    solicitudes: (n: number) => `Запитів: ${n}`,
    vacioTitulo: 'За цей період використання немає',
    cargando: 'Завантаження історії використання…',
  },
  panelDisco: {
    limpiezaCompleta: 'Інші параметри очищення',
    buscando: 'Шукаємо, що можна очистити…',
    nada: 'Наразі немає нічого, що безпечно очистити.',
    recientes: 'Тимчасові файли молодші за 24 години й усе, що використовується, не чіпаються.',
    limpiarX: (x: string) => `Очистити ${x}`,
    todoEnUso: 'Нічого не звільнено: файли використовуються. Закрийте ці програми й повторіть.',
    soloPapelera: 'Усе переміщено до кошика: місце звільниться після його очищення.',
    ahoraLibres: (x: string) => `Тепер вільно ${x}.`,
    usados: (u: string, t: string) => `Зайнято ${u} із ${t}`,
  },
  nuevoProyecto: {
    campos: {
      nombreNormalizado: (nombre: string): string =>
        `Буде створено як «${nombre}» (без діакритики, малими літерами й з дефісами).`,
      irAVersiones: 'Перейти до версій',
    },
    terminal: {
      abrir: 'Після завершення відкрити термінал у теці',
      cual: 'Термінал',
    },
    faltaRuntime: (n: string) =>
      `Немає ${n}: встановіть його в розділі «Служби» перед створенням проєкту.`,
    categorias: {
      frontend: 'Фронтенд',
      backend: 'Бекенд',
      estatico: 'Статичний',
    },
    tipos: {
      php: { nombre: 'Сторінка PHP', descripcion: 'Готовий index.php, без завантажень.' },
      node: {
        nombre: 'Мінімальний Node.js',
        descripcion: 'server.js без пакетів для завантаження.',
      },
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
    lista: 'Розмови',
    nueva: 'Нова розмова',
    listaVacia: 'Розмов поки немає. Напишіть перше повідомлення.',
    sinTitulo: 'Розмова без назви',
    renombrar: 'Перейменувати',
    renombrarTitulo: 'Назва розмови',
    borrar: 'Видалити',
    borrarTitulo: 'Видалити цю розмову?',
    borrarTexto: '«{titulo}» буде видалено з цього комп’ютера. Цю дію не можна скасувати.',
    borrarTodo: 'Видалити все',
    borrarTodoTitulo: 'Видалити всю історію чату?',
    borrarTodoTexto: 'Усі розмови буде видалено з цього комп’ютера. Цю дію не можна скасувати.',
    cancelar: 'Скасувати',
    cerrar: 'Закрити',
    exportar: 'Експортувати в .md',
    exportado: 'Розмову експортовано.',
    exportadoEl: 'Експортовано з WolfCore Dev:',
    con: 'через',
    usted: 'Ви',
    modelo: 'Модель',
    sinAcceso:
      'Цей чат не бачить ні програму, ні проєкти, ні файли: лише те, що ви вводите, вставляєте або додаєте тут. Він може створювати файли й документи та готувати нагадування чи нотатки, які ви підтверджуєте.',
    vacioTitulo: 'Розмовляйте про що завгодно',
    vacioTexto:
      'Виберіть модель угорі та напишіть повідомлення. Можна вставити текст або додати документ (PDF, Word, Excel, текст чи код) і, з моделлю із зором, зображення.',
    sug1: 'Поясни поняття на простому прикладі',
    sug2: 'Допоможи скласти офіційного листа',
    sug3: 'Перевір і покращ цей текст:',
    sug4: 'Дай ідеї для невеликого проєкту',
    escribir: 'Напишіть повідомлення…',
    enviar: 'Надіслати',
    detener: 'Зупинити',
    reintentar: 'Повторити',
    copiar: 'Копіювати',
    copiado: 'Скопійовано',
    copiarCodigo: 'Копіювати код',
    codigo: 'код',
    atajo: 'Enter надсилає · Shift+Enter — новий рядок',
    pensando: 'Думаю…',
    razonamiento: 'Міркування моделі',
    incompleta: 'Відповідь зупинено до завершення.',
    cortada: 'Відповідь обрізано через обмеження довжини провайдера.',
    respondioRespaldo: 'Відповів резервний провайдер комбо.',
    enEsteEquipo: 'На цьому комп’ютері',
    saleDelEquipo: 'Хмара: текст залишає комп’ютер',
    adjuntar: 'Додати зображення',
    sinVision:
      'Ця модель не підтримує зображення. Щоб додавати їх, виберіть модель із позначкою «зір».',
    imagenTipo: 'Приймаються лише зображення PNG, JPEG, WebP або GIF.',
    imagenTamano: 'Зображення більше за {mb} МБ.',
    imagenMaximo: 'В одному повідомленні можна додати не більше {n} зображень.',
    imagenesMax: 'До {n} зображень по {mb} (PNG, JPEG, WebP або GIF).',
    imagenesEnviadas: 'Надіслано зображень: {n} (в історії не зберігаються).',
    quitarImagen: 'Прибрати зображення',
    secretosTitulo: 'У вашому повідомленні, схоже, є ключі або секрети',
    secretosTexto:
      'Те, що залишило комп’ютер, повернути не можна. Ви можете прибрати це з повідомлення перед надсиланням або свідомо надіслати як є.',
    secretosNota:
      'Це може бути хибне спрацювання (наприклад, довгий ідентифікатор). Історія ніколи не зберігає ключі: під час збереження їх приховують.',
    secretoClave: 'Ключ або токен',
    secretoRotulado: 'Пароль або секретне значення',
    secretoPrivada: 'Приватний ключ',
    secretoOpaca: 'Підозрілий довгий рядок',
    secretoLargo: '{n} симв.',
    quitarYEnviar: 'Прибрати й надіслати',
    enviarAsi: 'Надіслати як є',
    nubeTitulo: 'Це повідомлення залишить ваш комп’ютер',
    nubeTexto:
      'Усе, що ви напишете в цьому чаті (і зображення), буде надіслано через інтернет до {proveedores}. Провайдер може це зберігати, а використання може бути платним залежно від вашого тарифу. Якщо ви цього не хочете, виберіть локальну модель.',
    nubeNota:
      'Питання задається лише раз для кожного провайдера. Згоду можна відкликати будь-коли.',
    nubeAceptar: 'Зрозуміло, продовжити',
    nubeRevocar: 'Відкликати згоду на хмару',
  },
  grabadora: {
    vista: {
      titulo: 'Запис завершено',
      recuperada: 'Цей запис залишився від попереднього сеансу, закритого до завершення.',
      topeDuracion: 'Зупинено на межі тривалості.',
      topeTamano: 'Зупинено на межі розміру.',
      cortadaPorError: 'Перервано через помилку; записане до цього моменту збережено.',
      reproductor: 'Програвач запису',
      sinVideo: 'Не вдалося завантажити відео.',
      duracion: 'Тривалість',
      tamano: 'Розмір',
      formato: 'Формат',
      guardadaEn: 'Збережено в',
      rutaCopiada: 'Шлях скопійовано.',
      errorAccion:
        'Не вдалося виконати. Якщо це було збереження, виберіть іншу назву чи папку й перевірте вільне місце.',
      confirmarDescartar: 'Видалити запис? Його буде стерто без можливості відновлення.',
      descartarSi: 'Так, видалити',
      no: 'Ні',
      guardar: 'Зберегти як…',
      copiarRuta: 'Копіювати шлях',
      abrirCarpeta: 'Відкрити папку',
      descartar: 'Видалити',
      cerrar: 'Закрити',
      formatoNota:
        'WebM відкривається в браузерах і у VLC. Для перетворення на MP4 потрібен ffmpeg, якого ще немає в каталозі WolfCore Dev.',
    },
    titulo: 'Запис екрана',
    empiezaEn: 'Старт через',
    enPausa: 'Пауза',
    grabando: 'Запис',
    guardando: 'Збереження…',
    preparando: 'Підготовка…',
    pausar: 'Пауза',
    reanudar: 'Продовжити',
    detener: 'Зупинити',
    cancelar: 'Скасувати',
    atajo: 'Скорочення для зупинки',
    atajoOcupado: 'Скорочення зайняте: скористайтеся «Зупинити»',
    cercaDuracion: 'Близько до межі тривалості',
    cercaTamano: 'Близько до межі розміру',
    audioSistema: 'Звук системи',
    microfono: 'Мікрофон',
    pantalla: 'Екран',
    ventana: 'Вікно',
    area: 'Область',
  },
  iaUso: {
    titulo: 'Історія використання ШІ',
    descripcion:
      'Кожен запит WolfCore Dev до моделі: Zen-Pas, чат, Telegram, перевірки та повідомлення комітів.',
    privacidad:
      'Зберігається лише на цьому комп’ютері й ніколи не містить тексту ваших запитань і відповідей, а також ключів. Звідси нічого не виходить.',
    periodo: 'Період',
    dias7: '7 днів',
    dias30: '30 днів',
    origen: 'Джерело',
    origenTodos: 'Усі джерела',
    origenZenpas: 'Zen-Pas',
    origenChat: 'Чат',
    origenTelegram: 'Telegram',
    origenCombo: 'Перевірка комбо',
    origenPrueba: 'Перевірка постачальника',
    origenCommit: 'Повідомлення коміту',
    actualizar: 'Оновити',
    exportar: 'Експорт у CSV',
    borrar: 'Видалити історію',
    solicitudes: 'Запити',
    conError: 'З помилкою: {n}',
    tokens: 'Токени',
    tokensEntrada: 'Вхідні',
    tokensSalida: 'Вихідні',
    tokensEstimados: 'Оцінка (≈ 4 символи на токен) для запитів: {n}',
    coste: 'Вартість',
    costeEstimado: 'оцінка',
    sinPrecioN: 'Немає в таблиці цін: {n} (не враховано)',
    duracion: 'Середня тривалість',
    vacio: 'За цей період запитів ще немає.',
    graficaTitulo: 'Токени за днями',
    graficaAria: 'Графік вхідних і вихідних токенів за днями',
    graficaDia: '{dia}: запитів {solicitudes}, вхідних {entrada}, вихідних {salida}',
    tablaTitulo: 'За постачальниками та моделями',
    colProveedor: 'Постачальник',
    colModelo: 'Модель',
    colSolicitudes: 'Запити',
    colErrores: 'Помилки',
    colEntrada: 'Вхідні',
    colSalida: 'Вихідні',
    colCoste: 'Оцінка вартості',
    local: 'локально',
    sinPrecio: 'немає ціни',
    notaPrecios:
      'Вартість — це оцінка за таблицею цін, вбудованою в застосунок (дата: {fecha}), у доларах США за мільйон токенів. Ціни можуть змінюватися, а ваш обліковий запис може мати інші тарифи: це не рахунок. Локальні моделі коштують 0.',
    retencion: 'Зберігається {dias} дн.; старіше видаляється автоматично.',
    borrarTitulo: 'Видалити історію використання ШІ?',
    borrarTexto: 'Усі збережені запити буде видалено. Це не можна скасувати.',
    borrarConfirmar: 'Видалити історію',
    borrado: 'Історію видалено',
    exportado: 'Файл CSV збережено',
    errorLeer: 'Не вдалося прочитати історію використання ШІ',
  },
  contenedores: {
    errorDetectar: 'Не вдалося перевірити наявність Docker або Podman',
    compose: {
      avisoMontajeFuera:
        'Файл підключає папку вашого комп’ютера за межами папки проєкту: контейнер зможе читати й змінювати ці файли.',
      avisoCapAdd:
        'Файл додає системні можливості (cap_add): контейнер матиме додаткові права на вашому комп’ютері.',
      avisoDispositivos: 'Файл дає доступ до пристроїв вашого комп’ютера (devices).',
      avisoSecurityOpt:
        'Файл вимикає захист контейнера (security_opt: unconfined, AppArmor або seccomp).',
      avisoIpcHost: 'Файл ділить міжпроцесну пам’ять вашого комп’ютера (ipc: host).',
      avisoUsernsHost:
        'Файл використовує користувачів вашого комп’ютера (userns_mode: host): контейнер не ізольований від них.',
      avisoBuildSsh:
        'Збірка використовує ваш SSH-агент (build.ssh): вона може скористатися вашими ключами.',
      avisoBuildFuera:
        'Збірка використовує файли за межами папки проєкту (build.context або додаткові контексти).',
      avisoArchivoFuera: 'Файл читає env_file, секрети або конфігурації за межами папки проєкту.',
      bloqueadoProveedor:
        'У цьому файлі оголошено провайдера (provider): Compose запустив би на вашому комп’ютері програму з папки проєкту. З міркувань безпеки звідси його не можна ні запустити, ні зупинити.',
      explicacion:
        'Docker Compose запускає одразу кілька контейнерів за файлом compose.yaml або docker-compose.yml у теці проєкту. «Вимкнути» зупиняє й видаляє ці контейнери, але ніколи не видаляє томи (їхні дані).',
      vacioTitulo: 'Жоден проєкт не використовує Compose',
      vacioTexto:
        "Тут з'являються проєкти WolfCore Dev, у теці яких є файл compose.yaml або docker-compose.yml.",
      servicios: 'Сервіси',
      estadoCorriendo: 'Працює',
      estadoDetenido: 'Зупинено',
      estadoSinCrear: 'Не створено',
      resumen: (en: number, total: number) => `Працює ${en} із ${total}`,
      levantar: 'Підняти',
      bajar: 'Вимкнути',
      registros: 'Журнали',
      archivo: (a: string) => `Файл: ${a}`,
      sinCompose: (m: string) =>
        `Для ${m} недоступний Compose. Встановіть плагін Compose для рушія (у Docker Desktop він уже є).`,
      errorArchivo: 'Compose не зміг прочитати файл:',
      confirmarLevantarTitulo: 'Підняти проєкт?',
      confirmarLevantar: (n: string, a: string) =>
        `Буде виконано «docker compose up -d» з файлом ${a} проєкту «${n}». Буде зроблено все, що вказано в цьому файлі: можливе завантаження образів з Інтернету та створення контейнерів. Перевірте файл, якщо писали його не ви.`,
      confirmarBajarTitulo: 'Вимкнути проєкт?',
      confirmarBajar: (n: string) =>
        `Контейнери проєкту «${n}» буде зупинено й видалено («docker compose down»). Томи й образи не видаляються: дані зберігаються.`,
      avisoSocket:
        'Файл підключає сокет Docker або Podman: цей контейнер зможе керувати всіма іншими.',
      avisoPrivilegiado:
        "Файл вимагає привілейований контейнер (privileged): він матиме майже такі самі права, як ваш комп'ютер.",
      avisoRedHost:
        "Файл використовує мережу вашого комп'ютера (network_mode: host): контейнер не ізольований від мережі.",
      avisoPidHost:
        "Файл ділить процеси вашого комп'ютера (pid: host): контейнер бачить інші процеси.",
      hechoLevantar: (n: string) => `Проєкт «${n}» піднято.`,
      hechoBajar: (n: string) => `Проєкт «${n}» вимкнено.`,
    },
    volumenes: {
      aviso:
        'Томи зберігають дані контейнерів (наприклад, базу даних). Тут їх лише перелічено: WolfCore Dev ніколи їх не видаляє, щоб ви не втратили дані випадково.',
      vacio: 'Томів немає.',
      columnaNombre: 'Назва',
      columnaDriver: 'Драйвер',
    },
    imagenes: {
      vacioTitulo: 'Образів немає',
      vacioTexto:
        "Образи — це шаблони, з яких створюються контейнери. Вони з'являться тут, коли Docker або Podman завантажить чи збере образ.",
      columnaNombre: 'Назва',
      columnaEtiqueta: 'Тег',
      columnaTamano: 'Розмір',
      columnaEstado: 'Використання',
      enUso: 'Використовується',
      sinUso: 'Не використовується',
      sinNombre: '(без назви)',
      quitar: 'Видалити',
      quitarEnUso: 'Її використовує контейнер: видалити не можна',
      confirmarTitulo: 'Видалити образ?',
      confirmar: (n: string) =>
        `Образ «${n}» буде видалено з цього комп'ютера. Якщо він знову знадобиться, його доведеться завантажити заново. Контейнери й томи не зачіпаються.`,
      hecho: (n: string) => `Образ «${n}» видалено.`,
    },
    queSon:
      "Контейнер — це запакована програма, що працює ізольовано на вашому комп'ютері (база даних, тестовий сервер…). Для них потрібен Docker або Podman.",
    pestanaContenedores: 'Контейнери',
    pestanaImagenes: 'Образи',
    pestanaVolumenes: 'Томи',
    pestanaCompose: 'Compose',
    abrir: 'Відкрити',
    abrirEn: (u: string) => `Відкрити ${u} у браузері`,
    columnaUso: "ЦП і пам'ять",
    usoCelda: (cpu: string, mem: string) => `ЦП ${cpu} · ${mem}`,
    borrar: 'Видалити',
    borrarSoloDetenido: 'Видалити можна лише зупинений контейнер',
    confirmarBorrarTitulo: 'Видалити контейнер?',
    confirmarBorrar: (n: string) =>
      `Контейнер «${n}» буде видалено. Томи (збережені дані) не зачіпаються. Це не можна скасувати.`,
    hechoBorrado: (n: string) => `«${n}» видалено.`,
    registroPausar: 'Пауза',
    registroSeguir: 'Стежити',
    registroCopiar: 'Копіювати',
    registroCopiado: 'Журнал скопійовано.',
    registroPausado: (n: number) => `Пауза: нових рядків очікує — ${n}.`,
    registroTope: (n: number) => `Показується щонайбільше останні ${n} рядків.`,
  },
  multimedia: {
    pestana: 'Голос',
    adjuntar: 'Прикріпити зображення',
    sinVision: 'Ця модель не приймає зображення: виберіть модель із зором (мітка «зір»).',
    imagenesSinVision:
      'Вибрана модель не приймає зображення: виберіть модель із зором або приберіть їх, щоб запитати.',
    imagenTipo: 'Цей файл не є зображенням PNG, JPEG, WebP чи GIF.',
    imagenTamano: 'Зображення більше за {mb} МБ.',
    imagenMaximo: 'Не більше {n} зображень у повідомленні.',
    imagenPixeles: 'У зображенні забагато пікселів (понад {mp} мегапікселів).',
    quitarImagen: 'Прибрати зображення',
    imagenAdjunta: 'Прикріплене зображення',
    preguntaImagen: 'Що показує це зображення і що воно означає у WolfCore Dev?',
    dictar: 'Диктувати в мікрофон',
    dictadoParar: 'Зупинити й розпізнати',
    dictadoCancelar: 'Скасувати диктування',
    grabando: 'Запис',
    transcribiendo: 'Розпізнавання…',
    muyCorto: 'Запис надто короткий.',
    sinMicrofono:
      'Не вдалося використати мікрофон. Перевірте, що його під’єднано і Windows дозволяє класичним застосункам доступ до нього.',
    configurarVoz: 'Налаштувати в ШІ › Голос',
    motivos: {
      desactivado: 'Диктування вимкнено в ШІ › Голос.',
      sinMotor:
        'Немає локальної програми розпізнавання: установіть її в Інструменти › Мовлення в текст або виберіть провайдера в ШІ › Голос.',
      sinModeloLocal: 'Немає моделі розпізнавання: установіть її в Інструменти › Мовлення в текст.',
      sinProveedor: 'Виберіть у ШІ › Голос провайдера для розпізнавання.',
      proveedorSinAudio: 'Вибраний провайдер не розпізнає аудіо.',
      sinModelo: 'Укажіть у ШІ › Голос модель розпізнавання провайдера.',
      sinClave: 'Для вибраного провайдера немає збереженого ключа: додайте його в ШІ › Хмара.',
      nubeSinAceptar:
        'Підтвердьте в ШІ › Голос, що аудіо залишає комп’ютер і йде цьому провайдеру.',
      desconocido: 'Не вдалося перевірити диктування.',
    },
    leer: 'Прочитати вголос',
    pausar: 'Пауза',
    seguir: 'Продовжити',
    parar: 'Стоп',
    bloqueCodigo: 'Блок коду',
    /** Lo que se dice con la voz de un proveedor en lugar de una ruta o una clave. */
    marcadoresLectura: { ruta: 'шлях', clave: 'ключ' },
    ajustes: {
      titulo: 'Голос',
      intro:
        'Диктуйте запитання Zen-Pas і Чату та слухайте відповіді. Аудіо ніколи не зберігається.',
      dictadoTitulo: 'Голосове диктування',
      dictadoIntro: 'Як сказане в мікрофон стає текстом (і голосові повідомлення бота Telegram).',
      viaLocal: 'На цьому комп’ютері',
      viaProveedor: 'Через провайдера',
      viaNinguna: 'Вимкнено',
      localExplica: 'whisper.cpp розпізнає мовлення на вашому комп’ютері: аудіо його не залишає.',
      faltaMotor:
        'Немає програми розпізнавання (whisper.cpp). Вона встановлюється з офіційною контрольною сумою в Інструменти › Мовлення в текст.',
      faltaModelo: 'Немає моделі розпізнавання. Установіть її в Інструменти › Мовлення в текст.',
      abrirVozATexto: 'Відкрити «Мовлення в текст»',
      modeloLocal: 'Модель',
      automatico: 'Автоматично (найкраща з установлених)',
      proveedorExplica:
        'Провайдер із ШІ › Хмара, що розпізнає аудіо (OpenAI, Groq або інший сумісний). Якщо його адреса не на цьому комп’ютері, аудіо залишає комп’ютер.',
      sinProveedores:
        'Жоден провайдер не розпізнає аудіо. Додайте провайдера типу OpenAI або сумісного (наприклад, Groq) у ШІ › Хмара.',
      proveedor: 'Провайдер',
      modelo: 'Модель розпізнавання',
      modeloEjemplo: 'напр., whisper-1',
      nube: 'хмара',
      enEsteEquipo: 'на цьому комп’ютері',
      avisoNube:
        'З {proveedor} надиктоване аудіо та голосові повідомлення бота Telegram залишають комп’ютер і йдуть у цей сервіс.',
      aceptoNube: 'Я розумію, що аудіо залишає мій комп’ютер',
      coste:
        'Якщо провайдер бере плату за розпізнавання, кожне диктування з’являється в ШІ › Використання як «немає ціни»: у таблиці застосунку немає цін за хвилину аудіо.',
      idioma: 'Мова диктування',
      idiomaApp: 'Мова застосунку ({idioma})',
      idiomaAuto: 'Визначати',
      listo: 'Можна диктувати: {quien}.',
      guardar: 'Зберегти',
      guardado: 'Налаштування голосу збережено',
      sinGuardar: 'Є незбережені зміни.',
      lecturaTitulo: 'Читання вголос',
      lecturaIntroNatural:
        'Відповіді читаються природними або системними голосами, без мережі. Блоки коду не читаються.',
      lecturaIntro: 'Відповіді читаються голосами Windows, без інтернету. Блоки коду не читаються.',
      lecturaAuto: 'Читати відповіді автоматично (Zen-Pas і Чат)',
      voz: 'Голос',
      vocesNaturales: 'Природні голоси',
      vocesSistema: 'Системні голоси',
      descargarNaturales: 'Завантажити природні голоси',
      naturalesAyuda:
        'Природні голоси створюються на цьому комп’ютері й звучать набагато краще за системні. Якщо жоден не встановлено, використовується системний голос.',
      vozAutomatica: 'Автоматично (мова застосунку)',
      probar: 'Перевірити голос',
      muestra: 'Вітаю, я Zen-Pas. Так звучатимуть відповіді.',
      sinVoces:
        'У Windows немає голосів для цієї мови: буде використано голос за замовчуванням. Голоси можна додати в Параметри › Час і мова › Мовлення.',
      sinSintesis: 'На цьому комп’ютері немає синтезу мовлення.',
      comoTranscribe: 'Як розпізнається мовлення',
      agregarProveedor: 'Додати провайдера',
      guardarSinProveedor: 'Додайте провайдера, щоб зберегти налаштування.',
      guardarSinModelo: 'Введіть назву моделі, щоб зберегти налаштування.',
      guardarSinAviso:
        'Позначте, що ви розумієте: аудіо залишає ваш комп’ютер, — інакше зберегти не можна.',
      agregarAyudaDictado:
        'OpenAI і Groq розпізнають мовлення за допомогою Whisper: у «Додати провайдера» виберіть OpenAI або «Сумісний» із шаблоном Groq.',
      sinAudioEtiqueta: 'не розпізнає аудіо',
      sinAudioNota: 'Не розпізнають аудіо: {nombres}.',
      nubeLecturaTitulo: 'Голос провайдера (необов’язково)',
      modeloVoz: 'Модель голосу',
      modeloVozEjemplo: 'напр., gpt-4o-mini-tts',
      vozNube: 'Голос провайдера',
      vozNubeEjemplo: 'напр., alloy',
      sinVozEtiqueta: 'без голосів',
      sinVozNota: 'Не пропонують голосів: {nombres}.',
      avisoNubeLectura:
        'З {proveedor} текст відповідей, що читаються вголос, залишає ваш комп’ютер і надходить до цього сервісу: відповіді Zen-Pas і чату, навіть коли їх пише локальна модель, зокрема текст із вкладених документів. Шляхи й усе, що схоже на ключ, не надсилаються.',
      aceptoNubeLectura: 'Я розумію, що текст залишає мій комп’ютер',
      costeLectura:
        'Якщо провайдер бере плату за голоси, кожне читання записується в ШІ › Використання.',
      guardarVozNube: 'Зберегти голос провайдера',
      quitarVozNube: 'Прибрати голос провайдера',
      vozNubeGuardada: 'Голос провайдера збережено',
      vozNubeQuitada: 'Голос провайдера прибрано: відповіді зачитуються на цьому комп’ютері.',
      vocesNube: 'Голос провайдера',
      listoLectura: 'Готово до читання: {quien}.',
      motivosLectura: {
        sinConfigurar: 'Голос провайдера не вибрано: відповіді зачитуються на цьому комп’ютері.',
        sinProveedor: 'Вибраного провайдера більше немає.',
        proveedorSinVoz: 'Вибраний провайдер не пропонує голосів.',
        sinModelo: 'Вкажіть модель голосу провайдера.',
        sinVoz: 'Вкажіть голос провайдера.',
        sinClave: 'Для вибраного провайдера не збережено ключ: додайте його в ШІ › Хмара.',
        nubeSinAceptar: 'Підтвердьте, що текст залишає ваш комп’ютер і надходить цьому провайдеру.',
      },
    },
  },
  panelDiagrama: {
    ayuda:
      'Перетягуйте тло, щоб переміщатися, і масштабуйте коліщатком миші. Натисніть таблицю (або знайдіть її), щоб відцентрувати її, виділити зв’язки й побачити подробиці праворуч.',
    cerrar: 'Закрити панель',
    clavePrimaria: 'Первинний ключ',
    claveForanea: (destino: string) => `Зовнішній ключ на ${destino}`,
    admiteNulo: 'допускає NULL',
    noNulo: 'NOT NULL',
    porDefecto: (valor: string) => `типово ${valor}`,
    referenciaA: 'Посилається на…',
    laReferencian: 'На неї посилаються…',
    ninguna: 'Немає.',
    verEnEsquema: 'Відкрити у схемі',
  },
  maquinaPodman: {
    sinMaquinaTitulo: 'Podman не має машини',
    sinMaquina:
      'У Windows Podman запускає контейнери всередині легкої віртуальної машини (WSL 2). На цьому комп’ютері її ще немає, тому Podman не відповідає.',
    avisoCrear:
      'Завантажується офіційний образ машини Podman (близько 1 ГБ), і вона створюється у WSL 2. Якщо WSL не встановлено, Podman спробує його встановити, і Windows може попросити права адміністратора або перезавантаження.',
    crear: 'Створити й запустити машину Podman',
    confirmarCrearTitulo: 'Створити машину Podman?',
    confirmarCrear:
      'Буде виконано «podman machine init --now» з типовими налаштуваннями Podman. Це може тривати кілька хвилин; операцію можна скасувати.',
    apagadaTitulo: (nombre: string) => `Машину Podman «${nombre}» зупинено`,
    apagada: 'Поки її зупинено, Podman не може показувати й запускати контейнери.',
    encender: 'Запустити машину',
    encendida: 'Машину запущено',
    apagar: 'Зупинити машину',
    confirmarApagarTitulo: 'Зупинити машину Podman?',
    confirmarApagar: (nombre: string) =>
      `Машину «${nombre}» буде зупинено разом з усіма контейнерами, що в ній працюють.`,
    encendidaSinRespuesta:
      'Машину запущено, але Podman ще не відповідає. Зачекайте кілька секунд і натисніть «Оновити».',
    desconocidoTitulo: 'Не вдалося прочитати стан машини Podman',
    desconocido:
      'Podman не відповів на «podman machine list». Перевірте встановлення й спробуйте ще раз.',
    reintentar: 'Повторити',
    cancelar: 'Скасувати',
    paciencia: 'Першого разу завантажується близько 1 ГБ: це може тривати кілька хвилин.',
    operacion: {
      crear: 'Створення машини Podman…',
      encender: 'Запуск машини Podman…',
      apagar: 'Зупинка машини Podman…',
    },
    hecho: {
      crear: 'Машину Podman створено й запущено.',
      encender: 'Машину Podman запущено.',
      apagar: 'Машину Podman зупинено.',
    },
    cpus: (n: number) => `${n} ЦП`,
    memoria: (gb: number) => `${gb} ГБ пам’яті`,
    disco: (gb: number) => `${gb} ГБ диска`,
  },
  versionesAntiguas: {
    compilacion: {
      ts: 'TS',
      nts: 'NTS',
      ayuda: {
        ts: 'Thread Safe: для завантаження PHP як модуля Apache. WolfCore Dev запускає PHP через FastCGI (php-cgi): якщо не впевнені, встановіть NTS. Обидві збірки ставляться в одну теку: встановлення однієї замінює іншу.',
        nts: 'Non Thread Safe: збірка, яку використовує WolfCore Dev (FastCGI з php-cgi). Обидві збірки ставляться в одну теку: встановлення однієї замінює іншу.',
      },
    },
    notas: {
      php74:
        'PHP 7.4 не отримує виправлень безпеки з 28.11.2022. Потрібен 64-бітний Visual C++ 2015–2022 (VC15) у Windows. Використовуйте його лише для підтримки старого проєкту на цьому комп’ютері.',
    },
    mostrar: 'Показувати старі версії',
    aviso:
      'Показуються й версії без підтримки: вони більше не отримують виправлень безпеки. Використовуйте їх лише для тестів або підтримки проєкту, якому вони потрібні, і ніколи — для чогось відкритого.',
  },
  servidorWebSitio: {
    puertoOcupado: (nombre: string, pid: number, puerto: number) =>
      `Порт ${puerto} зайнято ${nombre} (PID ${pid}): Apache не запуститься, доки порт не звільниться.`,
    etiqueta: 'Вебсервер',
    nginx: 'Nginx',
    apache: 'Apache',
    resumenNginx: 'Nginx',
    resumenApache: 'Apache (з .htaccess, за Nginx)',
    mostrar: 'Налаштувати',
    ocultar: 'Сховати',
    elegir: 'Вебсервер сайту',
    explicacionNginx: 'Nginx обслуговує сайт напряму: це найшвидше й рекомендовано.',
    explicacionApache:
      'Apache читає файли .htaccess проєкту. Nginx лишається попереду: домен, HTTPS, піддомени й порти не змінюються. Apache слухає лише на цьому комп’ютері (127.0.0.1).',
    noInstalado:
      'Apache не встановлено. Установіть його в розділі «Служби › Установити» (Apache Lounge, перевірено офіційною сумою SHA-256; потрібен Visual C++ Redistributable від Microsoft).',
    irAServicios: 'До служб',
    estadoApache: (version: string, puerto: number) => `Apache ${version} · 127.0.0.1:${puerto}`,
    encendido: 'запущено',
    apagado: 'зупинено',
    verVista: 'Показати конфігурацію Apache',
    ocultarVista: 'Сховати конфігурацію',
    vistaAyuda: (ruta: string) =>
      `Записується в ${ruta}, лише якщо «httpd -t» її приймає; попередня зберігається як копія.`,
    copiar: 'Копіювати',
    copiado: 'Конфігурацію скопійовано',
    aplicar: 'Застосувати',
    confirmarTitulo: 'Змінити вебсервер',
    confirmarApache: (dominio: string) =>
      `${dominio} обслуговуватиме Apache, і його файли .htaccess почнуть діяти. Якщо Nginx запущено, буде запущено й Apache.`,
    confirmarNginx: (dominio: string) =>
      `${dominio} знову обслуговуватиме лише Nginx, і його файли .htaccess перестануть діяти.`,
    confirmar: 'Змінити',
    cambiado: 'Вебсервер змінено.',
    falloApache: 'Apache не прийняв конфігурацію',
    errorCargar: 'Не вдалося прочитати вебсервер сайту',
  },
  pruebasSitio: {
    scripts: 'Що виконується (package.json)',
    codigoRepo: 'Виконується код із репозиторію: тести й усе, що вони завантажують.',
    corepack: 'Першого разу corepack може завантажити менеджер пакетів проєкту.',
    noConfiado: p12Uk.confianza.pruebas,
    etiqueta: 'Тести',
    sinEjecutar: 'Не запускалися',
    sinPruebas: 'Не знайдено',
    enCurso: 'Виконуються…',
    mostrar: 'Показати',
    ocultar: 'Сховати',
    ejecutor: 'Засіб запуску',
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
      'Запускається в теці проєкту з його PHP, Node або Python. Нічого не запускається, доки ви не натиснете кнопку.',
    vacio:
      'Тестів не знайдено. Шукаються Pest і PHPUnit (vendor/bin), php artisan test, скрипт «test» у package.json і pytest.',
    ejecutar: 'Запустити тести',
    cancelar: 'Скасувати',
    salida: 'Вивід тестів',
    sinSalida: 'Виводу ще немає.',
    enmascarado: 'Паролі й токени приховуються у виводі.',
    pasadas: (n: number) => `Пройдено: ${n}`,
    fallidas: (n: number) => `З помилкою: ${n}`,
    duracion: (d: string) => `Тривалість: ${d}`,
    ultimo: (fecha: string) => `Останній: ${fecha}`,
    estado: {
      ok: 'Пройдено',
      fallo: 'Є помилки',
      cancelada: 'Скасовано',
      error: 'Не вдалося запустити',
    },
    errorCargar: 'Не вдалося прочитати стан тестів',
  },
  insigniaCalidad: {
    baja: 'Низька якість',
    media: 'Середня якість',
    alta: 'Висока якість',
  },
  vocesTts: {
    licencias: {
      'public-domain': 'Суспільне надбання',
      'no-card': 'картку не опубліковано',
      'see-card': 'див. картку голосу',
      'all-rights-reserved': 'Усі права захищено',
    },
    retirada: 'вилучено з каталогу',
    noComercial: 'лише некомерційне використання',
    niveles: {
      natural: 'Природна',
      alta: 'Висока',
      media: 'Середня',
      basica: 'Базова',
    },
    generos: {
      f: 'Жіночий голос',
      m: 'Чоловічий голос',
    },
    licencia: 'Ліцензія: {licencia}',
    kokoroTitulo: 'Голоси Kokoro',
    masNatural: 'Найприродніші',
    kokoroNombre: 'Пакет голосів Kokoro',
    kokoroDetalle: 'Голосів: {n}, мови: {idiomas}. Одне завантаження для всіх.',
    vocesIncluidas: 'Голоси в пакеті',
    piperTitulo: 'Голоси Piper',
    piperAyuda:
      'Кожен голос завантажується окремо. Кольорова мітка показує якість: зелена — висока, помаранчева — середня, червона — низька.',
    filtroIdioma: 'Мова голосів',
    todos: 'Усі мови',
  },
  exploradorIa: {
    nube: {
      gratis: 'Безкоштовно',
      creditos: 'З кредитами',
      pago: 'Платно',
      urlBase: 'Адреса',
      modelo: 'Модель',
      crearClave: 'Створити ключ',
      cuenta:
        'Замініть ID_DE_CUENTA в адресі на ідентифікатор вашого облікового запису Cloudflare.',
      verificado: (fecha: string) => `Адресу перевірено в офіційній документації ${fecha}.`,
      limites: {
        gemini:
          'Безкоштовний рівень в AI Studio, без картки, з лімітами на хвилину й на день, що залежать від моделі.',
        groq: 'Безкоштовний план з лімітами на хвилину й на день для кожної моделі; актуальні ліміти дивіться в консолі.',
        openrouter:
          'Безкоштовні моделі («openrouter/free» обирає одну за вас): 20 запитів на хвилину та 50 на день (1000 на день, якщо придбати щонайменше 10 кредитів).',
        mistral:
          'API більше не має безкоштовного використання: ключ працює лише з передплаченими кредитами або з планом Pro чи Team.',
        cerebras:
          '5 USD пробних кредитів, які згоряють через 30 днів; спершу треба додати підтверджений спосіб оплати.',
        huggingface:
          'Оплата за використання: безкоштовні облікові записи купують кредити; PRO й командні містять 2 USD на місяць.',
        cloudflare:
          '10 000 безкоштовних нейронів на день (скидання о 00:00 UTC); для деяких моделей потрібен спосіб оплати.',
        nvidia:
          'Безкоштовний доступ для тестів і прототипів за програмою NVIDIA Developer Program; актуальні ліміти дивіться на build.nvidia.com.',
      },
    },
    explorador: {
      equipo: 'Ваш комп’ютер',
      libre: 'Вільно для моделей',
      discoModelos: 'Диск моделей',
      discoLibre: 'вільно {libre}',
      queSignifica: 'Що означає кожна мітка',
      significados: {
        conversar:
          'Моделі, з якими можна розмовляти: ставити запитання, писати, стискати текст і перекладати.',
        codigo: 'Навчені програмувати: пишуть, пояснюють і виправляють код.',
        vision: 'Окрім тексту розуміють зображення: фото, знімки екрана та відскановані документи.',
        herramientas:
          'Можуть викликати функції та програми (шукати, читати файли…); це потрібно агентам.',
        razonamiento:
          'Думають крок за кроком перед відповіддю: повільніше, але точніше у складних задачах.',
        embeddings:
          'Не розмовляють: перетворюють текст на числа для пошуку за змістом (семантичний пошук, RAG).',
      },
      recomendados: 'Рекомендовано для вашого комп’ютера',
      recomendadosAyuda:
        'Вільно вміщуються в пам’ять вашого комп’ютера й працюватимуть плавно. По одній кожного типу.',
      campoOllama: 'Назва моделі',
      placeholderOllama: 'Введіть назву, наприклад llama3.2:3b',
      campoLmStudio: 'Пошук на Hugging Face',
      placeholderLmStudio: 'Наприклад qwen3 або gemma',
      autores: 'Автори (через кому)',
      ordenar: 'Сортувати за',
      orden: {
        popularidad: 'Популярністю',
        tamano: 'Розміром',
      },
      filtrar: 'Фільтр моделей',
      filtros: {
        conversar: 'Для спілкування',
        codigo: 'Код',
        vision: 'Зір',
        herramientas: 'Інструменти',
        razonamiento: 'Міркування',
        embeddings: 'Embeddings',
        cabe: 'Підходить моєму комп’ютеру',
      },
      veredicto: {
        fluido: 'Працює плавно',
        lento: 'Працює, але повільно',
        no: 'Не рекомендовано',
        desconocido: 'Немає даних',
      },
      descripcionOriginal: 'Оригінальний опис (англійською)',
      tamanos: (n: number) =>
        n % 10 === 1 && n % 100 !== 11
          ? `${n} розмір`
          : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)
            ? `${n} розміри`
            : `${n} розмірів`,
      sinTamano: 'Розмір невідомий',
      aprox: '≈',
      cuantizacion: 'Квантування',
      descargar: 'Завантажити',
      confirmarGrande: (tam: string) => `Розмір ${tam}: завантажити?`,
      confirmarDisco: (tam: string, libre: string) =>
        `Розмір ${tam}, після завантаження залишиться лише ${libre}: завантажити?`,
      mostrando: (n: number, total: number) => `Показано ${n} із ${total}`,
      sinResultadosTitulo: 'Нічого не знайдено',
      sinResultados: 'Жодна модель не відповідає фільтрам.',
      mostrarMas: 'Показати більше',
      cargando: 'Підготовка каталогу…',
      errorBusqueda:
        'Не вдалося виконати пошук на Hugging Face. Перевірте з’єднання та повторіть спробу.',
      reintentar: 'Повторити',
      catalogoIncluido: (fecha: string, dias: number) =>
        `Каталог із застосунку, отриманий ${fecha} (${dias} дн. тому).`,
      catalogoActualizado: (fecha: string, dias: number) =>
        `Каталог оновлено ${fecha} (${dias} дн. тому).`,
      actualizarCatalogo: 'Оновити каталог',
      catalogoListo: 'Каталог оновлено.',
      catalogoFallo: 'Не вдалося оновити каталог.',
      archivoDescartado: 'Збережений каталог був недійсним і його відкинуто.',
    },
  },
  sugerenciasIa: {
    titulo: 'Рекомендації',
    capacidades: 'Можливості',
    categorias: {
      general: 'Для спілкування',
      codigo: 'Для програмування',
      vision: 'Розуміє зображення',
      razonamiento: 'Міркує крок за кроком',
      embeddings: 'Ембединги: пошук і RAG (не для чату)',
    },
    datos: (tam: string, ram: string) => `Завантаження ≈ ${tam} · Рекомендована ОЗП ≈ ${ram}`,
    instalado: 'Встановлено',
    descargando: 'Завантаження…',
    elegir: 'Вибрати',
    elegirDe: (n: string) => `Вибрати ${n} для завантаження`,
    fueraDeLista:
      'Цієї моделі немає серед рекомендацій: її можливості стануть відомі після завантаження.',
  },
  lmStudio: {
    titulo: 'LM Studio',
    encendido: 'Виявлено',
    apagado: 'Не виявлено',
    local: 'На цьому комп’ютері',
    comprobar: 'Перевірити знову',
    descripcionEncendido:
      'Локальний сервер LM Studio відповідає на 127.0.0.1:1234. Його моделі вже можна використовувати в Чаті та Zen-Pas; щоб використовувати їх у комбо, додайте його як локального постачальника.',
    descripcionApagado: 'Локальний сервер LM Studio не відповідає на 127.0.0.1:1234.',
    sinModelos: 'У LM Studio немає доступних моделей: завантажте їх або підвантажте в LM Studio.',
    modelos: (n: number) => `Моделей LM Studio: ${n}`,
    embedding: 'Ембединги',
    usarEnCombos: 'Використати в комбо',
    anadido: 'LM Studio додано як локального постачальника: тепер його можна вибрати в Комбо.',
    yaEstaba: 'LM Studio вже є серед ваших постачальників.',
    irACombos: 'Перейти до Комбо',
    soloLectura:
      'Моделі завантажуються звідси через CLI LM Studio (lms); щоб завантажити їх у пам’ять або видалити, скористайтеся LM Studio.',
  },
  reglasIa: {
    explicacion:
      'WolfCore додає у ваш проєкт блок інструкцій для ШІ-асистентів, як-от Claude чи Cursor; ваш власний текст не змінюється.',
    estado: 'Стан',
    estados: {
      sin: 'Правил немає',
      alDia: 'Правила актуальні',
      nueva: 'Є нова версія',
      rotas: 'Позначки пошкоджено',
    },
    anadir: 'Додати правила WolfCore',
    actualizar: 'Оновити правила',
    quitar: 'Вилучити правила WolfCore',
    abrirEditor: 'Відкрити файл у редакторі',
    cerrarEditor: 'Закрити редактор',
    ayudaAlDia: 'Правила в цьому файлі вже відповідають цій версії WolfCore Dev.',
    ayudaRotas:
      'Позначки блоку WolfCore Dev неповні або повторюються: виправте їх у редакторі, перш ніж додавати чи вилучати правила.',
  },
  terminalRemota: terminalRemotaUk.ui,
  agenda: agendaUk.ui.agenda,
  reloj: agendaUk.ui.reloj,
  editorPdf: editoresUk.pdf,
  editorCodigoExt: editoresUk.codigo,
  instalaciones: instalacionesUk.ui,
  exportarProyecto: exportarProyectoUk.ui,
  piezasTerminal: {
    ui: piezasTerminalUk.ui,
    piezas: piezasTerminalUk.piezas,
    integraciones: piezasTerminalUk.integraciones,
  },
  p6: {
    grabacion: {
      nombrePantalla: (nombre: string, ancho: number, alto: number, principal: boolean) =>
        `${nombre} · ${ancho}×${alto}${principal ? ' · основний' : ''}`,
      pantallaAyuda:
        'Записується весь монітор з усім, що на ньому показано. Якщо моніторів кілька, виберіть потрібний за мініатюрою.',
      ventanaAyuda:
        'Записується лише вибране вікно, без решти робочого столу. Щоб записати весь монітор, виберіть варіант «повний екран».',
      sinMiniatura: 'Немає попереднього перегляду',
    },
    captura: {
      seleccionar: 'Вибрати',
      seleccionarAyuda:
        'Вибрати: оберіть примітку, щоб перемістити її, змінити розмір або видалити',
      pincel: 'Пензель',
      pincelAyuda: 'Пензель: малюйте від руки',
      resaltarZona: 'Виділити ділянку',
      eliminar: 'Видалити вибрану примітку (Del)',
      ayudaSeleccion: 'Перетягніть, щоб перемістити · маркери змінюють розмір · Del — видалити',
    },
    wsl: {
      reqHyperV: 'Hyper-V (для WSL 2 не потрібен)',
      reqHipervisor: 'Платформа низькорівневого гіпервізора Windows (для WSL 2 не потрібна)',
      guiaTitulo: 'Перше встановлення WSL крок за кроком',
      guiaPaso1:
        'Позначте «Підсистема Windows для Linux» і «Платформа віртуальної машини»: WSL 2 потрібні обидві.',
      guiaPaso2:
        'Hyper-V і «Платформа гіпервізора Windows» для WSL 2 не потрібні: вони потрібні лише для Docker з Hyper-V або для віртуальних машин, а у Windows Home Hyper-V немає.',
      guiaPaso3: 'Натисніть «OK» і перезавантажте комп’ютер, коли Windows попросить.',
      guiaUac:
        'Під час відкриття цього вікна Windows запитає дозвіл адміністратора: це нормально, запит показує Windows, а не WolfCore Dev.',
    },
    apariencia: {
      forzarTitulo: 'Показувати анімації, навіть якщо Windows їх вимкнула',
      forzarAyuda:
        'За замовчуванням налаштування Windows дотримуються: якщо «Ефекти анімації» вимкнено (Спеціальні можливості › Візуальні ефекти), анімація запуску — лише коротке з’явлення. Так часто буває на нових комп’ютерах і через віддалений робочий стіл або AnyDesk. Увімкніть, щоб побачити повну анімацію запуску.',
    },
  },
  topologia: topologiaUk,
  q5b: q5bUk,
  q10: q10Uk,
  q8: q8Uk,
  q11: q11Uk,
  qa022: { ...qa022Uk, palabrasClave: { ...qa022Uk.palabrasClave, ...p8Uk.palabrasClave } },
  r11: r11Uk,
  p8: p8Uk,
  r17: r17Uk,
  r18: r18Uk,
  r19: r19Uk,
  traslado: trasladoUk,
  p10: p10Uk,
  p4voz: p4vozUk,
  p4: p4Uk,
  p5: p5Uk,
  p11a: p11aUk,
  p11d: p11dUk,
  r20: r20Uk,
  r21: r21Uk,
  p11c: p11cUk.ui,
  p2: p2Uk,
  p3: p3Uk,
  prepararIa: p6Uk,
  p7: p7Uk.ui,
  p11b: p11bUk,
  p11e: p11eUk,
  reporte: reporteUk,
  telegramPantalla: telegramPantallaUk,
  github: githubUk.ui,
  primerosPasos: {
    titulo: 'Майстер перших кроків',
    pasoDe: (n: number, total: number) => `Крок ${n} з ${total}`,
    etiquetas: {
      bienvenida: 'Вітання',
      empezar: 'Старт',
      servidor: 'Вебсервер',
      stack: 'Технологія',
      https: 'HTTPS',
      sitio: 'Перший сайт',
    },
    hecho: 'Готово',
    atras: 'Назад',
    omitir: 'Пропустити крок',
    luego: 'Зроблю пізніше',
    continuar: 'Продовжити',
    cerrar: 'Закрити майстер',
    recomendado: 'Рекомендовано',
    tardaMas: 'Триватиме довше',
    yaHecho: 'Уже зроблено',
    salir: {
      titulo: 'Вийти з майстра?',
      texto: 'Усе встановлене залишиться. Відкрити майстер знову можна в Налаштування › Загальні.',
      seguir: 'Залишитися',
      salir: 'Вийти',
    },
    bienvenida: {
      titulo: 'Ласкаво просимо до WolfCore Dev',
      texto:
        'За кілька хвилин у вас буде вебсервер, потрібна мова і, якщо хочете, база даних, а також перший сайт за адресою https://my-site.test. Будь-який крок можна пропустити.',
      idioma: 'Мова',
      tema: 'Тема',
      nota: 'Нічого не встановлюється і не змінюється, доки ви не натиснете кнопку потрібного кроку.',
      empezar: 'Почати',
    },
    empezar: {
      titulo: 'З чого почнемо?',
      texto:
        'Виберіть, як почати перший проєкт: з нуля, імпортувати з іншої програми або відновити з профілю.',
      cero: 'З нуля',
      ceroTexto: 'Встановимо лише те, що ви оберете.',
      importar: 'Перенести мої проєкти',
      importarTexto:
        'З Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay або EnvKit. Перед імпортом ви побачите список.',
      encontrado: (programa: string, n: number) =>
        `Знайдено: ${programa} · ${n} ${n % 10 === 1 && n % 100 !== 11 ? 'проєкт' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'проєкти' : 'проєктів'}`,
      ninguno:
        'На цьому комп’ютері не знайдено Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay і EnvKit.',
      abrirImportador: 'Відкрити імпорт',
      perfil: 'Відновити профіль',
      perfilTexto: 'Файл .wolfperfil, експортований на іншому комп’ютері.',
      abrirPerfil: 'Обрати профіль',
      otraPila: (programa: string) =>
        `${programa} може використовувати порти 80 і 3306. WolfCore Dev не зупинятиме його: закрийте його самі або оберіть інший порт на наступному кроці.`,
    },
    servidor: {
      titulo: 'Вебсервер',
      texto: 'Він віддає ваші сайти .test і слухає лише цей комп’ютер (127.0.0.1).',
      nginx: 'Швидкий і легкий. Підходить для більшості проєктів.',
      apache: 'Для сайтів з .htaccess. Працює за Nginx.',
      puertoOcupado: (puerto: number, programa: string) =>
        `Порт ${puerto} зайнятий програмою ${programa}. WolfCore Dev не зупинятиме її.`,
      usarOtroPuerto: 'Використати інший порт',
      sinArreglo: 'Автоматичного рішення немає: закрийте цю програму або перевірте її в Doctor.',
      puertoCambiado: 'Готово: WolfCore Dev використовуватиме інший порт.',
      carpeta: 'Папка проєктів',
      cambiar: 'Змінити…',
      vigilar: 'Автоматично додавати нові проєкти з цієї папки',
      instalar: (nombre: string) => `Встановити ${nombre}`,
    },
    stack: {
      titulo: 'Оберіть технологію',
      texto: 'Профіль позначає звичайний вибір. Будь-який прапорець можна змінити.',
      perfiles: {
        php: 'PHP / Laravel',
        wordpress: 'WordPress',
        node: 'Node / JS',
        python: 'Python',
        go: 'Go',
        rust: 'Rust',
        personalizado: 'Власний',
      },
      lenguajes: 'Мови та інструменти',
      base: 'База даних',
      ninguna: 'Немає',
      componentes: {
        php: 'Laravel, WordPress і PHP',
        composer: 'Пакети PHP',
        node: 'JavaScript і TypeScript',
        python: 'Скрипти, Django і FastAPI',
        go: 'Сервери й утиліти на Go',
        rust: 'Швидкі й надійні сервери на Rust',
        mailpit: 'Тестова пошта',
        redis: 'Кеш і черги',
      },
      bases: {
        mysql: 'Найсумісніша (8.4 LTS)',
        mariadb: 'Сумісна з MySQL',
        postgresql: 'Для складних даних',
      },
      sinVersion: 'Немає версії з офіційною контрольною сумою: не пропонується.',
      total: (tamano: string) =>
        `З офіційних джерел буде завантажено приблизно ${tamano}. Кожен файл перевіряється за контрольною сумою SHA-256.`,
      totalSinTamano:
        'Завантаження з офіційних джерел. Кожен файл перевіряється за контрольною сумою SHA-256.',
      nada: 'Усе позначене вже встановлено.',
      instalar: (n: number) => `Встановити (${n})`,
    },
    plan: {
      listo: 'Готово',
      seInstalara: 'Буде встановлено',
      cargando: 'Читання каталогу…',
    },
    progreso: {
      fases: {
        esperando: 'Очікування',
        descargando: 'Завантаження',
        verificando: 'Перевірка суми',
        extrayendo: 'Розпакування',
        compilando: 'Збирання',
        listo: 'Готово',
        error: 'Помилка',
        cancelado: 'Скасовано',
      },
      cancelar: 'Скасувати',
      reintentar: 'Повторити',
      reintentarFallidos: 'Повторити невдале',
      anuncio: (nombre: string, fase: string) => `${nombre}: ${fase}`,
    },
    https: {
      titulo: 'Домени .test і HTTPS',
      texto:
        'WolfCore Dev створює центр сертифікації лише для цього комп’ютера, обмежений іменами .test.',
      instalada: 'Довірений на цьому комп’ютері',
      noInstalada: 'Поки не довірений',
      instalar: 'Встановити локальний центр',
      confirmarTitulo: 'Встановлення локального центру сертифікації',
      confirmarTexto:
        'Windows покаже попередження безпеки: підтвердьте, що довіряєте «WolfCore Dev». Він діє лише для імен .test.',
      firefox: 'Також у Firefox (спочатку закрийте його)',
      node: 'Також у Node.js (у кожному терміналі)',
      hosts:
        'Кожен сайт додає до файлу hosts рядок «127.0.0.1 ім’я.test». Під час зміни Windows запитує права адміністратора.',
      omitido:
        'Без цього сайти відкриваються з попередженням браузера. Це можна зробити пізніше в Налаштування › HTTPS.',
    },
    sitio: {
      titulo: 'Ваш перший сайт',
      texto: 'Створимо його зараз і відкриємо в браузері.',
      opciones: {
        php: {
          titulo: 'Стартова сторінка PHP',
          texto: 'Файл index.php, що показує версію PHP.',
          coste: 'Без завантажень · секунди',
        },
        laravel: {
          titulo: 'Laravel',
          texto: 'Новий застосунок Laravel.',
          coste: 'Завантаження пакетів · кілька хвилин',
        },
        node: {
          titulo: 'Node.js',
          texto: 'Крихітний сервер у server.js.',
          coste: 'Без завантажень · секунди',
        },
        react: {
          titulo: 'Vite + React',
          texto: 'Проєкт React на Vite.',
          coste: 'Завантаження пакетів · кілька хвилин',
        },
      },
      existente: 'У мене вже є проєкт',
      existenteTexto:
        'Оберіть його папку в Проєкти: сайт працює просто з неї, нічого не копіюється.',
      elegirCarpeta: 'Обрати мою папку',
      nombre: 'Назва',
      url: (url: string) => `Відкриється за адресою ${url}`,
      nombreInvalido: 'Малі літери, цифри та дефіси (до 40).',
      nombreUsado: 'Сайт з такою назвою вже є.',
      antes: 'Перед створенням',
      sinCarpeta: 'Спочатку оберіть папку проєктів на кроці «Вебсервер».',
      crear: (dominio: string) => `Створити ${dominio}`,
      creando: 'Створення сайту…',
      fallo: 'Не вдалося створити сайт.',
      deshacer: 'Скасувати створене',
      deshacerTitulo: 'Скасувати створене',
      deshacerTexto:
        'Сайт і його рядок у файлі hosts буде видалено. Якщо в папці лише те, що створив майстер, вона потрапить у Кошик.',
      deshecho: 'Сайт видалено.',
      deshechoCarpeta: 'Сайт видалено, його папка в Кошику.',
    },
    final: {
      titulo: 'Усе готово',
      comprobando: 'Перевірка сайту…',
      ok: (url: string) => `${url} відповідає.`,
      abrir: 'Відкрити в браузері',
      irProyectos: 'Перейти до Проєктів',
      bloqueado: 'Щось заважає відкрити сайт:',
      bloqueos: {
        servicio: (nombre: string) => `${nombre} вимкнено.`,
        puerto: (puerto: number, programa: string) =>
          `Порт ${puerto} зайнятий програмою ${programa}.`,
        ca: 'Браузер поки не довіряє локальному центру.',
        noResponde: (puerto: number) => `На порту ${puerto} ніхто не відповідає.`,
      },
      encender: 'Увімкнути',
      encenderTitulo: (nombre: string) => `Увімкнути ${nombre}`,
      encenderTexto: 'Працює лише на цьому комп’ютері (127.0.0.1).',
      comprobar: 'Перевірити знову',
      sinSitio: 'Ви не створили сайт: це можна зробити будь-коли в Проєкти.',
      cambios: 'Що змінилося на вашому комп’ютері',
      sinCambios: 'На вашому комп’ютері нічого не змінилося.',
      cambio: {
        instalado: (nombre: string, version: string) =>
          `${nombre} ${version}, у папці даних WolfCore Dev`,
        phpDefecto: (rama: string) => `PHP ${rama} — це PHP термінала`,
        carpeta: (ruta: string) => `Папка проєктів: ${ruta}`,
        ca: 'Локальний центр у сертифікатах вашого користувача',
        firefox: 'Firefox довіряє локальному центру',
        node: 'Змінна NODE_EXTRA_CA_CERTS вашого користувача',
        sitio: (dominio: string) => `Сайт ${dominio} і його рядок у файлі hosts`,
        puerto: 'Порт WolfCore Dev змінено, щоб не заважати іншій програмі',
      },
      recorrido: 'Показати, що де розташовано?',
      verRecorrido: 'Дивитися тур (1 хв)',
      terminar: 'Завершити',
    },
    reabrir: {
      ajustes: 'Майстер перших кроків',
      ajustesAyuda: 'Налаштовує вебсервер, мови, HTTPS і перший сайт. Позначає вже зроблене.',
      abrir: 'Відкрити',
      paleta: 'Відкрити майстер перших кроків',
      vacio: 'Уперше тут? Налаштуйте середовище за кілька хвилин.',
      vacioBoton: 'Налаштувати середовище',
    },
  },
  adjuntos: {
    adjuntar: 'Додати зображення або документи',
    adjuntarDocumentos: 'Додати документи (ця модель не приймає зображень)',
    leyendo: 'Читання документа…',
    quitar: 'Прибрати',
    paginasUsadas: 'Використано перші {n} з {total} сторінок',
    caracteresUsados: 'Використано перші {n} символів',
    maximo: 'Можна додати до {n} документів до повідомлення.',
    tipoNoAdmitido: '«{nombre}» не можна додати: використовуйте PDF, DOCX, XLSX, текст або код.',
    grande: '«{nombre}» завеликий: не більше {tamano}.',
    ayuda: 'Документи: PDF, DOCX, XLSX, текст або код (до {n}), читаються на цьому комп’ютері.',
    soltar: 'Перетягніть сюди зображення або документи',
    enviados: 'Додані документи',
    nubeTitulo: 'Надіслати документи в хмару',
    nubeUno: 'Вміст «{nombre}» буде надіслано до {proveedor}.',
    nubeVarios: 'Вміст цих документів буде надіслано до {proveedor}:',
    nubeNota:
      'Текст видобуто на цьому комп’ютері. Постачальник отримає його та оброблятиме за власними умовами.',
    recordar: 'Запам’ятати мій вибір у цій розмові',
    enviar: 'Надіслати',
    cancelar: 'Скасувати',
    preguntaDocumento: 'Стисло перекажіть цей документ.',
  },

  p12: p12Uk,
};
