/**
 * Textos de P5 (es, forma de referencia): perfiles de uso (Novato, Intermedio, Experto y
 * Personalizado). El perfil solo decide qué módulos del menú y qué tarjetas de Herramientas se
 * ven. Cada idioma tiene su archivo hermano con la misma forma; el diccionario lo incorpora en `p5`.
 */
export const p5Es = {
  titulo: 'Perfil de uso',
  descripcion:
    'Elija cuánto quiere tener a la vista. El perfil solo muestra u oculta módulos del menú y herramientas: nada se desinstala y la búsqueda (Ctrl+K) lo encuentra todo.',
  pregunta: '¿Cuánto quiere tener a la vista?',
  notaAsistente:
    'Puede cambiarlo cuando quiera en Ajustes › Perfil de uso. Nada se desinstala y Ctrl+K lo encuentra todo.',
  perfiles: {
    novato: {
      nombre: 'Novato',
      texto: 'Estoy empezando: solo lo necesario para crear y abrir mis sitios.',
    },
    intermedio: {
      nombre: 'Intermedio',
      texto: 'Ya hago proyectos: suma túneles, depuración, registros y más herramientas.',
    },
    experto: {
      nombre: 'Experto',
      texto: 'Lo quiero todo: todos los módulos y todas las herramientas.',
    },
    personalizado: {
      nombre: 'Personalizado',
      texto: 'Usted decide qué se ve, casilla por casilla.',
    },
  },
  personalizar: 'Elegir qué se ve',
  resumen: (modulos: number, herramientas: number) =>
    `${modulos} módulos y ${herramientas} herramientas a la vista`,
  modulos: 'Módulos del menú',
  herramientas: 'Herramientas',
  siempreVisible: 'Siempre visible',
  motivoEsencial: 'Es esencial para usar la aplicación: no se puede ocultar.',
  notaPersonalizar: 'Al marcar o desmarcar una casilla, su perfil pasa a Personalizado.',
  restablecer: 'Restablecer',
  restablecerAyuda: (perfil: string) => `Vuelve al perfil ${perfil} y descarta sus cambios.`,
  mostrarOcultar: 'Mostrar u ocultar herramientas',
  ocultasEnPerfil: (n: number) =>
    n === 1 ? '1 herramienta oculta en su perfil' : `${n} herramientas ocultas en su perfil`,
  ocultoEnPerfil: 'Oculto en su perfil',
  mostrarEnMenu: (nombre: string) => `Mostrar «${nombre}» en el menú`,
  mostrarEnHerramientas: (nombre: string) => `Mostrar «${nombre}» en Herramientas`,
  mostrar: 'Mostrar',
  errorGuardar: 'No se pudo guardar el perfil',
};

export type TextosP5 = typeof p5Es;
