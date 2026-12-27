import type { TextosR28 } from './es';

export const r28Ru: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard (VPN)',
    intro:
      'Создайте или импортируйте туннель WireGuard и включите его как службу Windows. Он нужен для шифрованного подключения к вашему серверу или частной сети.',
    privadaNunca:
      'Закрытый ключ создаётся на вашем компьютере и никогда его не покидает: он не показывается и не передаётся на этот экран.',
    guiaTitulo: 'Как здесь работает WireGuard',
    guia1:
      'WireGuard — это современный VPN: он соединяет ваш компьютер с другой стороной (сервером или сетью) через шифрованный туннель.',
    guia2:
      'При СОЗДАНИИ туннеля WolfCore Dev создаёт пару ключей на вашем компьютере. Закрытый ключ хранится защищённо и не показывается; скопируйте ОТКРЫТЫЙ ключ и передайте его серверу.',
    guia3:
      'При ИМПОРТЕ файла `.conf` сохраняется очищенная копия. Если в файле есть системные команды (PostUp/PreUp/PostDown/PreDown), они показываются, но в целях безопасности НЕ выполняются.',
    guia4:
      'ВКЛЮЧЕНИЕ туннеля устанавливает его как службу Windows и требует прав администратора. Сначала подтверждаются имя и назначение (Endpoint).',
    guia5:
      'Программа WireGuard должна быть установлена на компьютере (с официального сайта). WolfCore Dev заранее проверяет её подпись.',
    necesitaInstalar:
      'Чтобы включать туннели, на компьютере должна быть установлена программа WireGuard.',
    enlaceDescarga: 'Скачать WireGuard (официальный сайт)',
    instalarVerificado: 'Установить WireGuard (проверено)',
    instaladoOk: 'WireGuard установлен.',
    errorInstalar: 'Не удалось установить WireGuard.',
    yaInstalado: 'WireGuard уже установлен на этом компьютере.',
    instalarNota:
      'WolfCore Dev загружает закреплённую официальную версию (1.1.1), проверяет её хэш и подпись и устанавливает с одним разрешением администратора.',

    tusTuneles: 'Ваши туннели',
    sinTuneles: 'Туннелей пока нет. Создайте туннель или импортируйте файл `.conf`.',
    estadoActivo: 'Включён',
    estadoInactivo: 'Выключен',
    estadoAusente: 'Не установлено',
    activar: 'Включить',
    desactivar: 'Выключить',
    verDetalle: 'Подробности',

    crearTitulo: 'Создать туннель',
    importarTitulo: 'Импортировать .conf',

    nombre: 'Имя туннеля',
    nombreEjemplo: 'дом, офис…',
    nombreAyuda: 'Буквы, цифры и «-», «_», «.» (до 32). Это будет имя службы Windows.',
    direcciones: 'Адреса (Address)',
    direccionesAyuda: 'Ваш IP внутри VPN, напр. 10.0.0.2/32. Несколько разделяйте запятыми.',
    dns: 'DNS (необязательно)',
    dnsAyuda: 'DNS-серверы VPN, напр. 1.1.1.1. Несколько разделяйте запятыми.',
    listenPort: 'Порт прослушивания (необязательно)',
    peerTitulo: 'Узел (Peer)',
    clavePublicaPeer: 'Открытый ключ сервера',
    endpoint: 'Endpoint (хост:порт)',
    endpointAyuda: 'Публичный адрес сервера, напр. vpn.primer.com:51820.',
    allowedIPs: 'Разрешённые IP (AllowedIPs)',
    allowedIpsAyuda: 'Какой трафик идёт через VPN. 0.0.0.0/0, ::/0 отправляет всё.',
    presharedKey: 'Предварительный ключ (необязательно)',
    crear: 'Создать туннель',
    creado: 'Туннель создан. Передайте этот ОТКРЫТЫЙ ключ серверу, чтобы завершить подключение:',
    copiarPublica: 'Копировать открытый ключ',
    privadaGuardada:
      'Закрытый ключ сохранён и защищён на вашем компьютере; он никогда не показывается.',
    listo: 'Готово',

    pegar: 'Вставьте сюда содержимое файла `.conf`',
    revisar: 'Проверить',
    revisionTitulo: 'Будет импортировано следующее:',
    comandosAviso:
      'В файле есть системные команды (PostUp/PreUp/PostDown/PreDown). В целях безопасности они НЕ будут выполнены:',
    importarGuardar: 'Импортировать и сохранить',
    importado: 'Туннель импортирован.',

    detalleTitulo: 'Сведения о туннеле',
    clavePublica: 'Открытый ключ',
    clavePrivada: 'Закрытый ключ (скрыт)',

    borrarConfirma:
      'Сохранённый туннель будет удалён. Это не выключает уже включённый туннель; при необходимости сначала выключите его.',

    activarTitulo: 'Включить туннель',
    activarTexto: (nombre: string, endpoint: string): string =>
      `«${nombre}» будет включён с подключением к ${endpoint}. Windows запросит права администратора.`,
    activarSinEndpoint: (nombre: string): string =>
      `«${nombre}» будет включён. Windows запросит права администратора.`,
    activarOk: 'Включить',
    activado: 'Туннель включён.',
    desactivado: 'Туннель выключен.',
    errorActivar: 'Не удалось включить туннель.',
    errorDesactivar: 'Не удалось выключить туннель.',
    noCopiado: 'Не удалось скопировать.',
  },
  codigos: {
    'archivos.ruta_invalida': 'That path is not valid.',
    'archivos.nombre_invalido':
      'That name is not valid: do not use folder separators or special characters.',
    'archivos.no_existe': 'That is no longer here: read the folder again.',
    'archivos.no_carpeta': 'That is not a folder.',
    'archivos.sin_permiso': 'You do not have permission for that.',
    'archivos.disco_lleno': 'There is no space left on the disk.',
    'archivos.fallo': 'The file operation could not be completed.',
    'archivos.ya_existe': 'There is already something named «{nombre}».',
    'archivos.sin_confirmar': 'The deletion needs to be confirmed.',
    'archivos.no_borrado': 'It could not be sent to the Recycle Bin.',
    'red.ruta_invalida': 'That network path is not valid.',
    'red.nombre_invalido': 'That name is not valid.',
    'red.sin_acceso':
      'Windows does not have access to that share yet. Use «Connect with Windows» to sign in.',
    'red.no_encontrado': 'That network share was not found.',
    'red.no_carpeta': 'That is not a folder.',
    'red.fallo': 'The network share could not be read.',
    'red.ya_existe': 'There is already something named «{nombre}».',
    'red.no_agregado': 'That network share isn’t on the list. Add it first.',
    'wireguard.ya_existe': 'There is already a tunnel named «{nombre}».',
    'wireguard.sin_confirmacion': 'The action needs to be confirmed.',
    'wireguard.no_borrado': 'The tunnel could not be sent to the Recycle Bin.',
    'wireguard.arch_no_soportada': 'Нет установщика для архитектуры этого компьютера.',
    'wireguard.descarga_fallida': 'Не удалось загрузить установщик WireGuard.',
    'wireguard.instalador_sha':
      'Загруженный установщик не совпадает с закреплённым хэшем; не установлен.',
    'wireguard.instalador_firma': 'Подпись установщика недействительна; не установлен.',
    'optimizar.ajuste_desconocido': 'Эта настройка оптимизации не распознана.',
  },
  ficha: {
    nombre: 'WireGuard (VPN)',
    descripcion: 'Создание или импорт туннелей WireGuard и включение их как службы Windows.',
  },
};
