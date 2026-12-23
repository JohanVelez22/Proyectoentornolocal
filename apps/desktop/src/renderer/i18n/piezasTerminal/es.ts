/**
 * Textos de «Personalizar terminal» (autocompletado, iconos e historial) y de la herramienta
 * «Utilidades de terminal». Los nombres de los programas son marcas: no se traducen.
 */
export const piezasTerminalEs = {
  lista: {
    nombre: 'Utilidades de terminal',
    descripcion:
      'fzf, zoxide, bat, ripgrep, eza, delta y más, con su integración en la shell, y efectos divertidos para probar.',
  },
  codigos: {
    'herramientas.pieza_no_disponible': 'Esa pieza no se ofrece en este sistema o con ese gestor.',
    'herramientas.pieza_gestor_ausente':
      'No se encontró {gestor} en este equipo: instálelo o elija otro gestor.',
    'herramientas.pieza_requiere_terminal':
      'Esto pide permisos (sudo): ábralo en una terminal con el comando y ejecútelo usted.',
    'herramientas.pieza_instalacion_fallo': 'La instalación no terminó bien (código {codigo}).',
    'herramientas.pieza_no_instalada': 'Instálelo primero para poder probarlo.',
    'herramientas.pieza_ocupado': 'Ya hay una instalación en curso: espere a que termine.',
  },
  ui: {
    introPersonalizar:
      'Autocompletado, iconos al listar e historial para PowerShell, Zsh y Bash. Cada pieza se instala con un gestor oficial y se activa con un bloque marcado en su archivo de configuración, con vista previa y copia.',
    introUtilidades:
      'Herramientas de línea de comandos muy útiles y algunos efectos divertidos. Se instalan con gestores oficiales que verifican la integridad; lo que pide permisos se ejecuta usted en una terminal.',
    titulo: 'Autocompletado, iconos e historial',
    destino: 'Dónde',
    esteEquipo: 'Este equipo',
    wslDe: (distro: string) => `WSL: ${distro}`,
    sinWsl:
      'Zsh, Bash y los efectos funcionan en Windows dentro de WSL. Instale una distribución con la herramienta WSL para usarlos aquí.',
    usuarioWsl: (usuario: string) => `Usuario de la distribución: ${usuario}`,
    cargando: 'Comprobando qué hay instalado…',
    seccionInstalar: 'Instalar',
    seccionConfigurar: 'Activar en la shell',
    seccionUtilidades: 'Utilidades',
    seccionIntegracion: 'Integración en la shell (opcional)',
    seccionEfectos: 'Efectos divertidos',
    funcionaEn: 'Funciona en:',
    soloWslChip: 'Windows (solo WSL)',
    avisoSoloWsl:
      'En Windows solo funciona dentro de WSL: elija una distribución en «Dónde» para instalarlo.',
    noDisponible: 'No disponible en este sistema.',
    instalado: (version: string) => `Instalado (versión ${version})`,
    instaladoSinVersion: 'Instalado',
    noInstalado: 'Sin instalar',
    instalarCon: (gestor: string) => `Instalar con ${gestor}`,
    sinGestor: 'No hay un gestor oficial para instalarlo aquí: vea la página del proyecto.',
    paginaOficial: 'Página oficial',
    asiSeVe: 'Así se ve',
    probar: 'Probar',
    probarAyuda: 'Se abre en una terminal aparte. Para salir, pulse q o Ctrl+C.',
    probando: 'Se abrió una terminal con el efecto.',
    comandoApp: 'Se ejecutará exactamente este comando, sin permisos de administrador:',
    comandoTerminal:
      'Pide permisos (sudo): se abrirá una terminal con este comando y usted lo ejecutará allí.',
    comandoCopiar: 'Cópielo y ejecútelo usted en su terminal (la aplicación no lo ejecuta).',
    acuerdosWinget: (nombre: string, id: string) =>
      `Se aceptarán los acuerdos de licencia de ${nombre} (${id}) y del origen winget.`,
    comandoExacto: 'Comando exacto que se ejecutará:',
    instalarAhora: 'Instalar',
    instalando: 'Instalando…',
    abrirTerminal: 'Abrir terminal con el comando',
    terminalAbierta: 'Se abrió una terminal con el comando. Vuelva a comprobar cuando termine.',
    instaladoOk: 'Instalación terminada. Abra una terminal nueva para usarlo.',
    comprobar: 'Comprobar de nuevo',
    archivo: 'Archivo',
    activo: 'Activado',
    vistaPrevia: 'Vista previa',
    quitar: 'Quitar',
    aplicarPoner: 'Activar',
    aplicarQuitar: 'Quitar el bloque',
    sinCambios: 'Sin cambios: el archivo ya está así.',
    aplicado: 'Archivo actualizado. Abra una terminal nueva para verlo.',
    copia: (ruta: string) => `Copia del archivo anterior: ${ruta}`,
    modoNoRestaurado:
      'No se pudieron devolver los permisos del archivo dentro de WSL: revíselos con ls -l.',
    usa: (nombres: string) => `Necesita: ${nombres}`,
    nota: 'WolfCore Dev solo escribe un bloque entre marcas «# >>> WolfCore Dev» y lo demás queda igual. Quitarlo devuelve el archivo a como estaba.',
    esteEquipoWindows: 'Windows (este equipo)',
    destinoAyuda:
      'Elija dónde se instala: en este Windows o dentro de una distribución de Linux de WSL.',
    instalarEnWsl: (distro: string) => `Instalar en WSL (${distro})`,
    instalarWslPrimero: 'Instalar WSL primero',
    scriptOficial: 'Script oficial',
  },
  piezas: {
    psreadline: 'Predicciones del historial mientras escribe, menús con Tab y búsqueda.',
    terminalIcons: 'Iconos y colores por tipo de archivo al listar carpetas en PowerShell.',
    psfzf: 'Une fzf con PowerShell: Ctrl+R para el historial y Ctrl+T para archivos.',
    poshGit: 'Estado de Git en el prompt y autocompletado con Tab de las órdenes de git.',
    completionPredictor:
      'Predicciones del propio autocompletado de PowerShell, en la lista de PSReadLine (PowerShell 7.2 o posterior).',
    zsh: 'Shell moderna con autocompletado avanzado; la base de Oh My Zsh.',
    ohmyzsh: 'Marco de configuración para Zsh con temas y plugins.',
    zshAutosuggestions: 'Sugiere en gris el comando según su historial; acéptelo con la flecha →.',
    zshSyntaxHighlighting: 'Colorea los comandos mientras los escribe y marca los errores.',
    bashCompletion: 'Autocompletado con Tab para cientos de programas en Bash.',
    lsd: 'ls con iconos y colores (alternativa a eza).',
    fzf: 'Buscador difuso para archivos, historial y cualquier lista.',
    zoxide: 'cd inteligente: z proyecto salta a la carpeta que más usa.',
    bat: 'cat con resaltado de sintaxis y números de línea.',
    ripgrep: 'Búsqueda de texto en carpetas, muy rápida (rg).',
    fd: 'Buscar archivos por nombre, más simple y rápido que find.',
    eza: 'ls moderno con iconos, colores y estado de Git.',
    delta: 'Diferencias de Git legibles, con colores y resaltado.',
    lazygit: 'Interfaz de Git en la terminal, con teclado.',
    tealdeer: 'tldr: ejemplos prácticos y cortos de cada comando.',
    fastfetch: 'Resumen del sistema con el logo del sistema operativo.',
    btop: 'Monitor de CPU, memoria, disco, red y procesos (btop4win en Windows).',
    atuin: 'Historial con búsqueda completa en SQLite; aquí solo local, sin sincronizar.',
    pipes: 'Tuberías de colores que crecen por la pantalla.',
    cbonsai: 'Un bonsái que crece en la terminal.',
    asciiquarium: 'Un acuario animado en ASCII.',
    ttyClock: 'Reloj digital grande en la terminal.',
    cmatrix: 'La lluvia verde de Matrix.',
    lavat: 'Lámpara de lava animada.',
  },
  integraciones: {
    'ps-autocompletado':
      'Predicciones en lista mientras escribe y menú con Tab (PSReadLine 2.2 o posterior).',
    'ps-historial':
      'Historial sin duplicados que se guarda al momento; las flechas buscan por lo ya escrito.',
    'ps-iconos': 'Carga Terminal-Icons al abrir PowerShell.',
    'ps-git': 'Carga posh-git al abrir PowerShell (si usa Oh My Posh, manda su prompt).',
    'ps-predictor':
      'Carga CompletionPredictor y activa las predicciones de plugins (solo PowerShell 7).',
    autocompletado:
      'Zsh: menú de completado y zsh-autosuggestions. Bash: bash-completion y Tab sin distinguir mayúsculas.',
    resaltado: 'Carga zsh-syntax-highlighting (va al final del archivo).',
    historial:
      'Historial grande, compartido entre terminales y sin duplicados; las flechas buscan por lo ya escrito.',
    'iconos-ls': 'ls, ll y lt con iconos usando eza (o lsd si no hay eza).',
    fzf: 'Ctrl+R busca en el historial y Ctrl+T en los archivos.',
    zoxide: 'Activa el comando z para saltar entre carpetas.',
    bat: 'cat pasa a usar bat (en Debian y Ubuntu se llama batcat).',
    delta: 'Git usa delta para mostrar las diferencias (en .gitconfig).',
    atuin: 'Ctrl+R con atuin, solo local: no sincroniza nada salvo que usted cree una cuenta.',
  },
};

export type TextosPiezasTerminal = typeof piezasTerminalEs;
