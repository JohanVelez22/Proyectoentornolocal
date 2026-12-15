/**
 * Textos de «Preparar la IA local» (ronda del 11 de diciembre, P6; es, forma de referencia): la
 * guía que instala Ollama, recomienda modelos según el equipo, los descarga, los asigna a Zen-Pas,
 * al Chat y a la búsqueda en documentos, y los prueba. Lenguaje llano y de «usted». Cada idioma
 * tiene su archivo hermano con la misma forma; el diccionario lo incorpora en `p6`.
 */
export const p6Es = {
  titulo: 'Preparar la IA local',
  intro:
    'Zen-Pas y el Chat pueden responder desde su equipo, sin enviar nada a internet. Esta guía instala Ollama, descarga los modelos que le van bien a su equipo y los deja listos. No se descarga nada hasta que usted lo pida.',
  abrir: 'Preparar la IA local',
  abrirDetalle:
    'Una guía de seis pasos: instalar Ollama, elegir modelos según su equipo y probarlos.',
  ahoraNo: 'Ahora no',
  ahoraNoDetalle: 'Puede volver a esta guía cuando quiera en IA › Modelos locales.',
  terminar: 'Terminar',
  cargando: 'Leyendo su equipo…',
  errorLeer: 'No se pudo leer su equipo. Pulse «Comprobar de nuevo».',
  completo: 'La IA local está lista. Zen-Pas y el Chat ya pueden responder sin salir de su equipo.',
  instalar: {
    titulo: 'Instalar Ollama',
    explicacion:
      'Ollama es el programa gratuito que hace funcionar los modelos en su equipo. Se guarda en la carpeta de WolfCore Dev y no cambia nada más.',
    hecho: (version: string) => `Ollama ${version} instalado`,
    hechoSinVersion: 'Ollama instalado',
    hechoExterno: 'Se usa el Ollama que ya tiene en su equipo',
    accion: 'Instalar Ollama',
    huella: (version: string) =>
      `Se descarga Ollama ${version} de su página oficial y se comprueba su huella SHA-256 antes de usarlo.`,
    sinHuella:
      'Ahora no hay una versión de Ollama con huella SHA-256 publicada, así que no se instala desde esta guía. Puede revisarlo en Servicios.',
    irServicios: 'Abrir Servicios',
    fallo: 'No se pudo instalar Ollama. Compruebe su conexión a internet y vuelva a intentarlo.',
  },
  iniciar: {
    titulo: 'Iniciar Ollama',
    explicacion:
      'Ollama tiene que estar encendido para descargar y usar modelos. Solo escucha en este equipo (127.0.0.1).',
    hecho: 'Ollama está encendido',
    hechoExterno: 'Su Ollama ya está encendido',
    accion: 'Iniciar Ollama',
    fallo: 'Ollama no arrancó. Abra Servicios para ver qué pasó y vuelva a intentarlo.',
  },
  elegir: {
    titulo: 'Elegir los modelos',
    explicacion:
      'Se recomienda un nivel según la memoria de su equipo. Puede cambiar de nivel o desmarcar lo que no quiera.',
    hecho: (n: number, tam: string) =>
      n === 1 ? `1 modelo para descargar · ${tam}` : `${n} modelos para descargar · ${tam}`,
    hechoNada: 'Los modelos ya están descargados',
    niveles: {
      ligero: {
        nombre: 'Ligero',
        porQue: 'Para equipos con 8 GB de RAM: responde rápido a preguntas sencillas.',
      },
      equilibrado: {
        nombre: 'Equilibrado',
        porQue:
          'Para 16 GB de RAM o una tarjeta gráfica de 8 GB: buen equilibrio entre calidad y velocidad.',
      },
      potente: {
        nombre: 'Potente',
        porQue:
          'Para 32 GB de RAM o una tarjeta gráfica de 16 GB: las mejores respuestas, a cambio de más espacio.',
      },
    },
    nivelesGrupo: 'Nivel',
    ocupa: (tam: string) => `Ocupa ${tam}.`,
    yaTodo: 'Ya lo tiene descargado.',
    recomendado: 'Recomendado',
    noCabe: (ram: number, vram: number, tiene: string) =>
      `Necesita ${ram} GB de RAM o una tarjeta gráfica de ${vram} GB; su equipo tiene ${tiene}.`,
    noCabeSinTarjeta: (ram: number, tiene: string) =>
      `Necesita ${ram} GB de RAM; su equipo tiene ${tiene}.`,
    ramDe: (ram: string) => `${ram} de RAM`,
    ramYTarjeta: (ram: string, vram: string) => `${ram} de RAM y una tarjeta de ${vram}`,
    memoriaDesconocida: 'una memoria que no se pudo leer',
    motivo: {
      vram: (nivel: string, vram: string) =>
        `Se recomienda el nivel ${nivel} porque su tarjeta gráfica tiene ${vram} de memoria.`,
      ram: (nivel: string, ram: string) =>
        `Se recomienda el nivel ${nivel} porque su equipo tiene ${ram} de RAM.`,
      insuficiente:
        'Su equipo no tiene memoria suficiente para que un modelo local responda bien: hacen falta al menos 8 GB de RAM.',
      desconocido:
        'No se pudo leer la memoria de su equipo, así que no se recomienda ningún nivel. Puede elegir los modelos a mano.',
    },
    nube: 'Puede usar Zen-Pas y el Chat con un proveedor en la nube: solo hace falta una clave.',
    irNube: 'Abrir IA › Nube',
    modelos: 'Modelos de este nivel',
    usos: {
      chat: 'Conversar',
      codigo: 'Programar',
      incrustaciones: 'Buscar en documentos',
    },
    idiomas: { multilingue: 'Varios idiomas', ingles: 'Mejor en inglés' },
    alternativa: 'Otra opción',
    yaDescargado: 'Ya descargado',
    noCabeModelo: (ram: number) => `Pide ${ram} GB de RAM: irá lento o no cargará`,
    descarga: (tam: string, necesario: string) =>
      `Descarga: ${tam}. Espacio que debe haber libre: ${necesario}.`,
    libre: (libre: string) => `Libre en el disco de los modelos: ${libre}.`,
    libreDesconocido: 'No se pudo leer el espacio libre del disco de los modelos.',
    sinDisco: 'No hay espacio suficiente. Desmarque algún modelo o libere espacio en el disco.',
    sinChat: 'Marque al menos un modelo para conversar.',
    sinNivel: 'Elija primero un nivel.',
    confirmar: 'Usar esta selección',
    cambiar: 'Cambiar la selección',
    aMano: 'Elegir modelos a mano',
    externo:
      'El Ollama que responde no es el de WolfCore Dev y sus modelos los gestiona ese programa. Para descargar desde aquí, instale e inicie el Ollama de WolfCore Dev en Servicios.',
  },
  descargar: {
    titulo: 'Descargar los modelos',
    explicacion:
      'Se descargan uno a uno de la biblioteca oficial de Ollama. Puede seguir usando la aplicación mientras tanto.',
    hecho: (n: number) => (n === 1 ? '1 modelo listo' : `${n} modelos listos`),
    accion: (tam: string) => `Descargar ${tam}`,
    continuar: 'Continuar la descarga',
    cancelar: 'Cancelar la descarga',
    estados: {
      cola: 'En cola',
      descargando: 'Descargando',
      listo: 'Descargado',
      cancelado: 'Cancelado',
      error: 'No se pudo descargar',
    },
    avance: (hecho: string, total: string) => `${hecho} de ${total}`,
    progresoDe: (modelo: string) => `Descarga de ${modelo}`,
    fallo:
      'Alguna descarga no terminó. Lo que ya se descargó se conserva: vuelva a intentarlo para seguir donde quedó.',
  },
  asignar: {
    titulo: 'Asignar los modelos',
    explicacion:
      'Elija qué modelo usa cada parte de la aplicación. Podrá cambiarlo después en el selector de modelo de cada una.',
    zenpas: 'Zen-Pas (el asistente)',
    chat: 'Chat',
    incrustaciones: 'Búsqueda en documentos',
    ninguno: 'Ninguno',
    notaIncrustaciones:
      'Queda elegido para la búsqueda en sus documentos; no sirve para conversar.',
    accion: 'Usar estos modelos',
    sinModelo: 'Elija un modelo para Zen-Pas y otro para el Chat.',
    hecho: (zenpas: string, chat: string) => `Zen-Pas: ${zenpas} · Chat: ${chat}`,
  },
  probar: {
    titulo: 'Probar',
    explicacion:
      'Una pregunta corta para comprobar que el modelo responde en su equipo. La primera vez tarda más porque el modelo se carga en memoria.',
    pregunta: 'Responda en una sola frase: ¿qué es un servidor web?',
    laPregunta: 'Pregunta',
    accion: 'Hacer la prueba',
    repetir: 'Repetir la prueba',
    pensando: 'El modelo está respondiendo…',
    respuesta: 'Respuesta',
    hecho: (modelo: string, segundos: string) => `${modelo} respondió en ${segundos} s`,
    fallo: 'El modelo no respondió. Compruebe que Ollama sigue encendido y vuelva a intentarlo.',
  },
  auto: {
    opcion: 'Preparar la IA local',
    detalle: (modelo: string, tam: string) =>
      `Al terminar se instala Ollama y se descarga ${modelo} (${tam}). Zen-Pas y el Chat responderán desde su equipo, sin enviar nada a internet.`,
    detalleYa: (modelo: string) =>
      `Ya tiene ${modelo}: al terminar se asigna a Zen-Pas y al Chat, sin descargar nada.`,
    cambiar: 'Puede desmarcarla ahora, o cambiar el modelo después en IA › Modelos locales.',
    titulo: 'IA local',
    fases: {
      instalar: 'Instalando Ollama…',
      iniciar: 'Iniciando Ollama…',
      descargar: 'Descargando el modelo…',
      asignar: 'Asignando el modelo…',
    },
    lista: (modelo: string) => `La IA local está lista: Zen-Pas y el Chat usan ${modelo}.`,
    cancelar: 'Cancelar',
    cancelada: 'Se canceló la preparación de la IA local. Lo ya descargado se conserva.',
    reintentar: 'Reintentar',
    despues: 'También puede hacerlo después en IA › Modelos locales.',
    sigue:
      'Puede cerrar esta ventana: la preparación continúa y el avance se ve en IA › Modelos locales.',
  },
};

export type TextosP6 = typeof p6Es;
