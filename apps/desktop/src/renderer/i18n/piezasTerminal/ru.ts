import type { TextosPiezasTerminal } from './es';

export const piezasTerminalRu: TextosPiezasTerminal = {
  lista: {
    nombre: 'Утилиты терминала',
    descripcion:
      'fzf, zoxide, bat, ripgrep, eza, delta и другие, с интеграцией в оболочку, а также забавные эффекты.',
  },
  codigos: {
    'herramientas.pieza_no_disponible':
      'Этот компонент недоступен в этой системе или с этим менеджером.',
    'herramientas.pieza_gestor_ausente':
      '{gestor} не найден на этом компьютере: установите его или выберите другой менеджер.',
    'herramientas.pieza_requiere_terminal':
      'Нужны права (sudo): откройте терминал с командой и выполните её сами.',
    'herramientas.pieza_instalacion_fallo': 'Установка завершилась с ошибкой (код {codigo}).',
    'herramientas.pieza_no_instalada': 'Сначала установите, чтобы попробовать.',
    'herramientas.pieza_ocupado': 'Уже идёт установка: дождитесь её завершения.',
  },
  ui: {
    introPersonalizar:
      'Автодополнение, значки при выводе списка и история для PowerShell, Zsh и Bash. Каждый компонент устанавливается официальным менеджером и включается помеченным блоком в файле конфигурации, с предпросмотром и резервной копией.',
    introUtilidades:
      'Очень полезные инструменты командной строки и несколько забавных эффектов. Они устанавливаются официальными менеджерами с проверкой целостности; то, что требует прав, вы запускаете сами в терминале.',
    titulo: 'Автодополнение, значки и история',
    destino: 'Где',
    esteEquipo: 'Этот компьютер',
    wslDe: (distro: string) => `WSL: ${distro}`,
    sinWsl:
      'В Windows Zsh, Bash и эффекты работают внутри WSL. Установите дистрибутив с помощью инструмента WSL, чтобы использовать их здесь.',
    usuarioWsl: (usuario: string) => `Пользователь дистрибутива: ${usuario}`,
    cargando: 'Проверяем, что установлено…',
    seccionInstalar: 'Установка',
    seccionConfigurar: 'Включить в оболочке',
    seccionUtilidades: 'Утилиты',
    seccionIntegracion: 'Интеграция в оболочку (необязательно)',
    seccionEfectos: 'Забавные эффекты',
    funcionaEn: 'Работает в:',
    soloWslChip: 'Windows (только WSL)',
    avisoSoloWsl:
      'В Windows работает только внутри WSL: выберите дистрибутив в «Где», чтобы установить.',
    noDisponible: 'Недоступно в этой системе.',
    instalado: (version: string) => `Установлено (версия ${version})`,
    instaladoSinVersion: 'Установлено',
    noInstalado: 'Не установлено',
    instalarCon: (gestor: string) => `Установить через ${gestor}`,
    sinGestor: 'Нет официального менеджера для установки здесь: см. страницу проекта.',
    paginaOficial: 'Официальная страница',
    asiSeVe: 'Как это выглядит',
    probar: 'Попробовать',
    probarAyuda: 'Откроется в отдельном терминале. Для выхода нажмите q или Ctrl+C.',
    probando: 'Открыт терминал с эффектом.',
    comandoApp: 'Будет выполнена именно эта команда, без прав администратора:',
    comandoTerminal:
      'Нужны права (sudo): откроется терминал с этой командой, и вы выполните её там.',
    comandoCopiar: 'Скопируйте и выполните её сами в своём терминале (приложение её не запускает).',
    acuerdosWinget: (nombre: string, id: string) =>
      `Будут приняты лицензионные соглашения ${nombre} (${id}) и источника winget.`,
    comandoExacto: 'Точная команда, которая будет выполнена:',
    instalarAhora: 'Установить',
    instalando: 'Установка…',
    abrirTerminal: 'Открыть терминал с командой',
    terminalAbierta: 'Открыт терминал с командой. Проверьте снова, когда она завершится.',
    instaladoOk: 'Установка завершена. Откройте новый терминал, чтобы начать пользоваться.',
    comprobar: 'Проверить снова',
    archivo: 'Файл',
    activo: 'Включено',
    vistaPrevia: 'Предпросмотр',
    quitar: 'Убрать',
    aplicarPoner: 'Включить',
    aplicarQuitar: 'Убрать блок',
    sinCambios: 'Без изменений: файл уже в таком виде.',
    aplicado: 'Файл обновлён. Откройте новый терминал, чтобы увидеть изменения.',
    copia: (ruta: string) => `Копия прежнего файла: ${ruta}`,
    modoNoRestaurado:
      'Не удалось восстановить права файла внутри WSL: проверьте их с помощью ls -l.',
    usa: (nombres: string) => `Требуется: ${nombres}`,
    nota: 'WolfCore Dev записывает только блок между метками «# >>> WolfCore Dev», остальное не меняется. Удаление блока возвращает файл в прежний вид.',
    esteEquipoWindows: 'Windows (этот компьютер)',
    destinoAyuda:
      'Выберите, где выполнить установку: в этой системе Windows или внутри дистрибутива Linux в WSL.',
    instalarEnWsl: (distro: string) => `Установить в WSL (${distro})`,
    instalarWslPrimero: 'Сначала установить WSL',
    scriptOficial: 'Официальный скрипт',
  },
  piezas: {
    psreadline: 'Подсказки из истории при вводе, меню по Tab и поиск.',
    terminalIcons: 'Значки и цвета по типу файла при выводе папок в PowerShell.',
    psfzf: 'Связывает fzf с PowerShell: Ctrl+R для истории и Ctrl+T для файлов.',
    poshGit: 'Состояние Git в приглашении и дополнение команд git по Tab.',
    completionPredictor:
      'Подсказки из собственного автодополнения PowerShell в списке PSReadLine (PowerShell 7.2 или новее).',
    zsh: 'Современная оболочка с продвинутым автодополнением; основа для Oh My Zsh.',
    ohmyzsh: 'Фреймворк настройки Zsh с темами и плагинами.',
    zshAutosuggestions: 'Подсказывает серым команду из вашей истории; примите её стрелкой →.',
    zshSyntaxHighlighting: 'Подсвечивает команды при вводе и отмечает ошибки.',
    bashCompletion: 'Автодополнение по Tab для сотен программ в Bash.',
    lsd: 'ls со значками и цветами (альтернатива eza).',
    fzf: 'Нечёткий поиск по файлам, истории и любым спискам.',
    zoxide: 'Умный cd: z проект переходит в папку, которой вы пользуетесь чаще всего.',
    bat: 'cat с подсветкой синтаксиса и номерами строк.',
    ripgrep: 'Очень быстрый поиск текста в папках (rg).',
    fd: 'Поиск файлов по имени, проще и быстрее, чем find.',
    eza: 'Современный ls со значками, цветами и статусом Git.',
    delta: 'Читаемые различия Git с цветами и подсветкой.',
    lazygit: 'Интерфейс Git в терминале с управлением с клавиатуры.',
    tealdeer: 'tldr: короткие практические примеры для каждой команды.',
    fastfetch: 'Сводка о системе с логотипом операционной системы.',
    btop: 'Монитор процессора, памяти, диска, сети и процессов (btop4win в Windows).',
    atuin: 'История с полнотекстовым поиском в SQLite; здесь только локально, без синхронизации.',
    pipes: 'Цветные трубы, растущие по экрану.',
    cbonsai: 'Бонсай, растущий в терминале.',
    asciiquarium: 'Анимированный аквариум в ASCII.',
    ttyClock: 'Большие цифровые часы в терминале.',
    cmatrix: 'Зелёный дождь из «Матрицы».',
    lavat: 'Анимированная лавовая лампа.',
  },
  integraciones: {
    'ps-autocompletado': 'Подсказки списком при вводе и меню по Tab (PSReadLine 2.2 или новее).',
    'ps-historial': 'История без дубликатов, сохраняется сразу; стрелки ищут по уже введённому.',
    'ps-iconos': 'Загружает Terminal-Icons при запуске PowerShell.',
    'ps-git':
      'Загружает posh-git при открытии PowerShell (с Oh My Posh главным остаётся его приглашение).',
    'ps-predictor':
      'Загружает CompletionPredictor и включает подсказки плагинов (только PowerShell 7).',
    autocompletado:
      'Zsh: меню дополнения и zsh-autosuggestions. Bash: bash-completion и Tab без учёта регистра.',
    resaltado: 'Загружает zsh-syntax-highlighting (ставится в конец файла).',
    historial:
      'Большая история, общая для всех терминалов и без дубликатов; стрелки ищут по уже введённому.',
    'iconos-ls': 'ls, ll и lt со значками через eza (или lsd, если eza нет).',
    fzf: 'Ctrl+R ищет в истории, а Ctrl+T — в файлах.',
    zoxide: 'Включает команду z для перехода между папками.',
    bat: 'cat использует bat (в Debian и Ubuntu он называется batcat).',
    delta: 'Git использует delta для показа различий (в .gitconfig).',
    atuin:
      'Ctrl+R через atuin, только локально: ничего не синхронизируется, пока вы не создадите учётную запись.',
  },
};
