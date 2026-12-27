import type { TextosR28 } from './es';

export const r28Uk: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard (VPN)',
    intro:
      'Створіть або імпортуйте тунель WireGuard і увімкніть його як службу Windows. Він потрібен для шифрованого підключення до вашого сервера або приватної мережі.',
    privadaNunca:
      'Приватний ключ створюється на вашому комп’ютері й ніколи його не залишає: він не показується й не надсилається на цей екран.',
    guiaTitulo: 'Як тут працює WireGuard',
    guia1:
      'WireGuard — це сучасний VPN: він з’єднує ваш комп’ютер з іншою стороною (сервером або мережею) через шифрований тунель.',
    guia2:
      'Під час СТВОРЕННЯ тунелю WolfCore Dev створює пару ключів на вашому комп’ютері. Приватний ключ зберігається захищено й не показується; скопіюйте ВІДКРИТИЙ ключ і передайте його серверу.',
    guia3:
      'Під час ІМПОРТУ файлу `.conf` зберігається очищена копія. Якщо у файлі є системні команди (PostUp/PreUp/PostDown/PreDown), їх показують, але з міркувань безпеки вони НЕ виконуються.',
    guia4:
      'УВІМКНЕННЯ тунелю встановлює його як службу Windows і потребує прав адміністратора. Спочатку підтверджуються назва й призначення (Endpoint).',
    guia5:
      'Програма WireGuard має бути встановлена на комп’ютері (з офіційного сайту). WolfCore Dev заздалегідь перевіряє її підпис.',
    necesitaInstalar: 'Щоб вмикати тунелі, на комп’ютері має бути встановлена програма WireGuard.',
    enlaceDescarga: 'Завантажити WireGuard (офіційний сайт)',
    instalarVerificado: 'Встановити WireGuard (перевірено)',
    instaladoOk: 'WireGuard встановлено.',
    errorInstalar: 'Не вдалося встановити WireGuard.',
    yaInstalado: 'WireGuard уже встановлено на цьому комп’ютері.',
    instalarNota:
      'WolfCore Dev завантажує закріплену офіційну версію (1.1.1), перевіряє її хеш і підпис та встановлює з одним дозволом адміністратора.',

    tusTuneles: 'Ваші тунелі',
    sinTuneles: 'Тунелів ще немає. Створіть тунель або імпортуйте файл `.conf`.',
    estadoActivo: 'Увімкнено',
    estadoInactivo: 'Вимкнено',
    estadoAusente: 'Не встановлено',
    activar: 'Увімкнути',
    desactivar: 'Вимкнути',
    verDetalle: 'Детальніше',

    crearTitulo: 'Створити тунель',
    importarTitulo: 'Імпортувати .conf',

    nombre: 'Назва тунелю',
    nombreEjemplo: 'дім, офіс…',
    nombreAyuda: 'Літери, цифри та «-», «_», «.» (до 32). Це буде назва служби Windows.',
    direcciones: 'Адреси (Address)',
    direccionesAyuda: 'Ваш IP усередині VPN, напр. 10.0.0.2/32. Кілька розділяйте комами.',
    dns: 'DNS (необов’язково)',
    dnsAyuda: 'DNS-сервери VPN, напр. 1.1.1.1. Кілька розділяйте комами.',
    listenPort: 'Порт прослуховування (необов’язково)',
    peerTitulo: 'Вузол (Peer)',
    clavePublicaPeer: 'Відкритий ключ сервера',
    endpoint: 'Endpoint (хост:порт)',
    endpointAyuda: 'Публічна адреса сервера, напр. vpn.priklad.com:51820.',
    allowedIPs: 'Дозволені IP (AllowedIPs)',
    allowedIpsAyuda: 'Який трафік іде через VPN. 0.0.0.0/0, ::/0 надсилає все.',
    presharedKey: 'Попередньо спільний ключ (необов’язково)',
    crear: 'Створити тунель',
    creado: 'Тунель створено. Передайте цей ВІДКРИТИЙ ключ серверу, щоб завершити підключення:',
    copiarPublica: 'Копіювати відкритий ключ',
    privadaGuardada:
      'Приватний ключ збережено й захищено на вашому комп’ютері; він ніколи не показується.',
    listo: 'Готово',

    pegar: 'Вставте сюди вміст файлу `.conf`',
    revisar: 'Переглянути',
    revisionTitulo: 'Буде імпортовано таке:',
    comandosAviso:
      'Файл містить системні команди (PostUp/PreUp/PostDown/PreDown). З міркувань безпеки вони НЕ будуть виконані:',
    importarGuardar: 'Імпортувати й зберегти',
    importado: 'Тунель імпортовано.',

    detalleTitulo: 'Відомості про тунель',
    clavePublica: 'Відкритий ключ',
    clavePrivada: 'Приватний ключ (прихований)',

    borrarConfirma:
      'Збережений тунель буде видалено. Це не вимикає вже увімкнений тунель; за потреби спершу вимкніть його.',

    activarTitulo: 'Увімкнути тунель',
    activarTexto: (nombre: string, endpoint: string): string =>
      `«${nombre}» буде увімкнено з підключенням до ${endpoint}. Windows запитає права адміністратора.`,
    activarSinEndpoint: (nombre: string): string =>
      `«${nombre}» буде увімкнено. Windows запитає права адміністратора.`,
    activarOk: 'Увімкнути',
    activado: 'Тунель увімкнено.',
    desactivado: 'Тунель вимкнено.',
    errorActivar: 'Не вдалося увімкнути тунель.',
    errorDesactivar: 'Не вдалося вимкнути тунель.',
    noCopiado: 'Не вдалося скопіювати.',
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
    'wireguard.arch_no_soportada': 'Немає інсталятора для архітектури цього комп’ютера.',
    'wireguard.descarga_fallida': 'Не вдалося завантажити інсталятор WireGuard.',
    'wireguard.instalador_sha':
      'Завантажений інсталятор не збігається із закріпленим хешем; не встановлено.',
    'wireguard.instalador_firma': 'Підпис інсталятора недійсний; не встановлено.',
    'optimizar.ajuste_desconocido': 'Це налаштування оптимізації не розпізнано.',
  },
  ficha: {
    nombre: 'WireGuard (VPN)',
    descripcion: 'Створення або імпорт тунелів WireGuard і їх увімкнення як служби Windows.',
  },
};
