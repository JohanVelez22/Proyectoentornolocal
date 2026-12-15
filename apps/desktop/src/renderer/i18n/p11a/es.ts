/**
 * Textos de P11a (es, forma de referencia): las acciones de cada resultado de Buscar y las
 * herramientas Comprimir y Descomprimir. Cada idioma tiene su archivo hermano con la misma forma;
 * el diccionario lo incorpora en `p11a`. Las marcas `{x}` se rellenan con `rellenar`.
 */
export const p11aEs = {
  buscar: {
    abrirUbicacion: 'Abrir ubicación',
    mas: 'Más acciones',
    copiarRuta: 'Copiar ruta',
    rutaCopiada: 'Ruta copiada',
    abrirTerminal: 'Abrir terminal aquí',
    comprimir: 'Comprimir…',
    descomprimir: 'Descomprimir…',
    atajos:
      '↑ ↓ para moverse; Enter abre el archivo en el editor o muestra la carpeta en el explorador; Esc cancela o vuelve al texto.',
    filtrosActivos:
      'Hay filtros activos (solo archivos o saltar además): pueden estar dejando fuera lo que busca.',
    buscarSinFiltros: 'Buscar sin filtros',
  },
  comprimir: {
    titulo: 'Comprimir archivos y carpetas',
    ayuda:
      'El archivo comprimido siempre es nuevo: nunca se sobrescribe uno existente y no se siguen enlaces.',
    pasos: {
      origen: 'Qué comprimir',
      opciones: 'Opciones',
      crear: 'Crear',
    },
    zona: 'Suelte aquí archivos o carpetas',
    faltaOrigen: 'Agregue al menos un archivo o una carpeta.',
    formato: 'Formato',
    noDisponible: 'no disponible en este equipo',
    nivel: 'Nivel de compresión',
    niveles: {
      sin: 'Sin compresión (solo empaquetar)',
      rapido: 'Rápido',
      normal: 'Normal',
      maximo: 'Máximo (más lento)',
    },
    contrasena: 'Contraseña (opcional)',
    repetir: 'Repita la contraseña',
    noCoinciden: 'Las contraseñas no coinciden.',
    contrasenaAyuda:
      'Cifrado AES-256. La contraseña no se guarda en ningún sitio: si la olvida, no hay forma de recuperar el contenido. Los nombres de los archivos quedan visibles.',
    contrasenaSoloZip: 'La contraseña solo está disponible en ZIP.',
    partes: 'Dividir en partes',
    sinDividir: 'No dividir',
    personalizado: 'Otro tamaño…',
    tamParte: 'Tamaño de cada parte (MB)',
    partesAyuda:
      'Se crean archivos .001, .002… Para abrirlos, elija cualquiera de ellos en Descomprimir: se unen solos.',
    excluir: 'Excluir (opcional)',
    excluirAyuda: 'Nombres o patrones separados por comas. Ejemplo: node_modules, *.log',
    atras: 'Atrás',
    siguiente: 'Siguiente',
    crear: 'Comprimir…',
    comprimiendo: 'Comprimiendo…',
    cancelar: 'Cancelar',
    resumenElementos: 'Elementos',
    resumenContrasena: 'Contraseña',
    si: 'Sí (AES-256)',
    no: 'No',
    progreso: '{hechos} de {total} archivos · {bytes} de {totalBytes}',
    dividiendo: 'Dividiendo en partes…',
    listo: 'Archivo creado: {archivo}',
    listoPartes: 'Creado en {n} partes. La primera es {archivo}',
    excluidos: 'Excluidos por sus patrones: {n}.',
    cancelado: 'Cancelado. No se creó ningún archivo.',
    abrirCarpeta: 'Abrir carpeta',
    otro: 'Comprimir otra cosa',
  },
  ayuda: {
    errorTitulo: 'No se pudo completar',
    pedir: 'Pedir ayuda a Zen-Pas',
    pregunta:
      'Al usar «{herramienta}» en WolfCore Dev salió este error: «{error}». ¿Qué significa y cómo lo soluciono?',
  },
  descomprimir: {
    ayuda:
      'Elija un archivo comprimido o suéltelo aquí. Antes de extraer puede ver su contenido, marcar qué sacar y probar que no esté dañado. Nada se escribe fuera de la carpeta de destino.',
    formatos:
      'Se abren ZIP (también con contraseña), 7z, RAR, tar, tar.gz, tar.bz2, tar.xz y tar.zst, y los archivos en partes (.001, .002…). Los 7z y RAR con contraseña no se pueden abrir aquí.',
    pasos: {
      archivo: 'Archivo',
      contenido: 'Contenido y opciones',
      extraer: 'Extraer',
    },
    cifradas: 'Hay entradas protegidas con contraseña: escríbala para extraer o probar.',
    contrasena: 'Contraseña',
    faltaContrasena: 'Escriba la contraseña del archivo.',
    conCandado: 'con contraseña',
    soloMarcado: 'Extraer solo lo marcado',
    marcados: 'Marcados: {n}',
    marcarTodo: 'Marcar todo',
    desmarcarTodo: 'Desmarcar todo',
    faltaSeleccion: 'Marque al menos un elemento.',
    colMarca: 'Extraer',
    probar: 'Probar',
    probando: 'Probando…',
    pruebaOk: 'Sin errores: {archivos} comprobados ({bytes}).',
    pruebaMal: 'El archivo está dañado. Entradas con errores: {n}.',
    pruebaCancelada: 'Prueba cancelada.',
    conflictos: 'Si un archivo ya existe',
    politica: {
      preguntar: 'Preguntar antes de sobrescribir',
      sobrescribir: 'Sobrescribir',
      renombrar: 'Conservar ambos (renombrar el nuevo)',
      omitir: 'Omitir los que ya existen',
    },
    renombrados: 'Renombrados para no pisar nada: {n}.',
    saltados: 'Omitidos porque ya existían: {n}.',
    abrirCarpeta: 'Abrir carpeta',
    nombresTar:
      'En 7z, RAR y tar, las letras con tilde pueden verse mal en esta lista; al extraer, los nombres salen bien.',
  },
  origen: {
    sinMarca:
      'Este archivo venía marcado como descargado de internet, pero la carpeta de destino no admite esa marca (ocurre en unidades FAT, exFAT o de red): {n} archivos quedaron sin ella y Windows no avisará al abrirlos. Revíselos antes de abrirlos o ejecutarlos.',
  },
  errores: {
    'herramientas.descomprimir_contrasena': 'La contraseña no es correcta.',
    'herramientas.descomprimir_falta_contrasena':
      'El archivo está protegido con contraseña: escríbala para continuar.',
    'herramientas.descomprimir_partes': 'Falta una parte del archivo: {nombre}.',
    'herramientas.descomprimir_seleccion': 'No hay nada marcado para extraer.',
    'herramientas.comprimir_formato': 'Este equipo no puede crear archivos {formato}.',
    'herramientas.comprimir_sin_confirmar': 'Falta confirmar la compresión.',
    'herramientas.comprimir_invalido': 'Alguna opción de compresión no es válida.',
    'herramientas.comprimir_contrasena_formato': 'La contraseña solo se admite en ZIP.',
    'herramientas.comprimir_partes':
      'Saldrían más de {maximo} partes: elija un tamaño de parte mayor.',
    'herramientas.comprimir_fallo': 'No se pudo crear el archivo comprimido: {detalle}',
    'herramientas.comprimir_ocupado': 'Ya hay una compresión en curso.',
  },
};

export type TextosP11a = typeof p11aEs;
