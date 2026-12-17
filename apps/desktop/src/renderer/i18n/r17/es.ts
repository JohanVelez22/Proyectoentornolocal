/**
 * Textos de la ronda del 17 de diciembre, en español (la forma de referencia: los demás idiomas
 * tienen exactamente las mismas claves).
 */
export const r17Es = {
  zenpas: {
    ayuda:
      'Soy Zen-Pas, el asistente de WolfCore Dev. Puede conversar conmigo de lo que quiera y pedirme cosas: «recuérdame llamar a Ana mañana a las 5», «pon un temporizador de 10 minutos», «apunta comprar café». Yo lo preparo y usted lo confirma con un botón.',
    nota: 'Prepara recordatorios, alarmas, notas y servicios; nada se hace sin que usted lo confirme.',
    listo: 'Lo dejo preparado. Revíselo y confírmelo:',
    grupo: 'Acción propuesta por Zen-Pas',
    tipos: {
      recordatorio: 'Recordatorio',
      evento: 'Evento del calendario',
      alarma: 'Alarma',
      temporizador: 'Temporizador',
      nota: 'Nota',
      herramienta: 'Abrir herramienta',
      servicio: 'Servicio',
    },
    hacer: {
      recordatorio: 'Crear recordatorio',
      evento: 'Crear evento',
      alarma: 'Crear alarma',
      temporizador: 'Iniciar temporizador',
      nota: 'Guardar nota',
      herramienta: 'Abrir',
    },
    operaciones: { iniciar: 'Iniciar', detener: 'Detener', reiniciar: 'Reiniciar' },
    repite: { diaria: 'Cada día', semanal: 'Cada semana', mensual: 'Cada mes' },
    proximaVez: 'Suena una vez, la próxima vez que sea esa hora',
    duracion: (minutos: number) => `${minutos} min`,
    haciendo: 'Un momento…',
    hecho: 'Hecho',
    estaEn: 'Está en',
    ver: 'Ver',
    descartar: 'Descartar',
    descartada: 'Descartado: no se hizo nada.',
    paso: 'Esa hora ya pasó. Pídamelo otra vez con una hora futura.',
    servicioAusente: 'Ese servicio no está instalado.',
    instalar: 'Ver qué falta instalar',
  },
  sandbox: {
    windowsTexto:
      'Si prefiere activarlo usted mismo, abra la ventana de Características de Windows y marque esta opción:',
    guiaTitulo: 'Qué marcar, paso a paso',
    guiaMarque:
      'Busque «Espacio aislado de Windows» (en inglés, «Windows Sandbox») y marque su casilla. No hace falta marcar nada más.',
    guiaSiGris:
      'Si la casilla sale en gris, falta activar la virtualización en la BIOS o UEFI del equipo.',
  },
  ia: {
    configurarPasos: 'Configurar paso a paso',
    ocultarPasos: 'Ocultar los pasos',
    pasosOmni: 'Configurar OmniRoute, paso a paso',
    segunLmStudio: 'Según LM Studio.',
    estimadoNombre: 'Estimado por el nombre del modelo.',
  },
  motores: {
    titulo: 'Motores de contenedores',
    descripcion: {
      docker: 'El más usado y con más documentación. Docker Desktop trae Compose incluido.',
      podman: 'Libre y ligero. No necesita una cuenta ni un servicio siempre abierto.',
    },
    enUso: 'Es el que está usando',
    usar: (motor: string) => `Usar ${motor}`,
    instalar: (motor: string) => `Instalar ${motor} paso a paso`,
    ponerEnMarcha: 'Poner en marcha',
  },
  inicio: {
    pasos: {
      servidor: 'El programa que muestra sus páginas en este equipo.',
      stack: 'El lenguaje y la base de datos que usan sus proyectos.',
      https: 'El candado de los navegadores, también en local.',
      sitio: 'Una página propia para comprobar que todo funciona.',
    },
    siguiente: 'Siguiente paso',
    pendiente: 'Pendiente',
  },
  edicion: {
    titulo: 'De Windows Home a Windows Pro',
    actual: 'La que tiene ahora',
    paraCasa: 'Para el uso en casa',
    paraTrabajar: 'Para trabajar y programar',
    queGana: 'Qué añade Windows Pro',
    yaTiene: 'Lo que ya puede usar con Windows Pro',
    ventajas: {
      bitlocker: 'Cifra el disco: si roban el equipo, sus archivos no se leen.',
      hyperv: 'Máquinas virtuales incluidas en Windows.',
      sandbox: 'Un Windows desechable para probar programas sin riesgo.',
      remoto: 'Entrar a este equipo desde otro.',
    },
    pasoCambiar: 'Cambiar la edición',
    pasoActivar: 'Activar Windows Pro',
  },
  telegramAgenda: 'Recordatorios, notas y alarmas: crear, cambiar y borrar',
};
export type TextosR17 = typeof r17Es;
