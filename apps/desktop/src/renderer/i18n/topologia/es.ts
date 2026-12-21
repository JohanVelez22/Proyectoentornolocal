/**
 * Textos de la vista «Diagrama» de Proyectos (topología de servicios) y de la sección «Topología»
 * de cada proyecto, en español (forma de referencia). Cada idioma tiene su archivo hermano con la
 * misma forma; el diccionario principal de cada idioma lo incorpora en `topologia`.
 */
export const topologiaEs = {
  vista: 'Vista de los proyectos',
  tarjetas: 'Tarjetas',
  diagrama: 'Diagrama de servicios',
  encenderFaltan: 'Encender lo que falta',
  titulo: 'Topología de servicios',
  columnas: {
    sitios: 'Sitios',
    web: 'Servidor web',
    runtimes: 'Runtimes',
    datos: 'Bases de datos y servicios',
  },
  totalSitios: (n: number) => `${n} ${n === 1 ? 'sitio' : 'sitios'}`,
  estados: {
    encendido: 'En marcha',
    iniciando: 'Iniciando',
    apagado: 'Línea quieta y tenue: ese paso está apagado, sin instalar o no le llega nada',
    error: 'Error',
    externo: 'Externo',
    noInstalado: 'Sin instalar',
    aviso: 'Falta en hosts',
    sinEstado: 'Proceso del proyecto',
  },
  atencion: 'Requiere atención:',
  abrirRegistro: 'Abrir registro',
  abrirServicio: (nombre: string) => `Abrir ${nombre}`,
  problemas: (n: number) =>
    `${n} ${n === 1 ? 'problema detectado' : 'problemas detectados'} en el equipo`,
  verProblemas: 'Ver en Inicio',
  phpPorDefecto: 'PHP por defecto',
  phpMasReciente: 'La más reciente',
  predeterminado: 'por defecto',
  phpGuardado: 'PHP por defecto guardado',
  sinServicios: 'Ningún proyecto declara bases de datos ni servicios en su .env.',
  sinDatosSitio: 'Este proyecto no declara bases de datos ni servicios en su .env.',
  cargando: 'Leyendo los servicios de los proyectos…',
  listaLector: 'Camino de cada sitio, del dominio a sus servicios',
  camino: (dominio: string, pasos: string) => `${dominio}: ${pasos}`,
  puerto: (p: number) => `puerto ${p}`,
  abrirProyecto: (dominio: string) => `Abrir la tarjeta de ${dominio}`,
  abrirVersiones: (nombre: string) => `Ver las versiones de ${nombre}`,
  seccion: 'Diagrama',
  mostrar: 'Ver diagrama',
  ocultar: 'Ocultar',
  seccionAyuda: 'El camino de este proyecto: servidor web, runtime y servicios que usa.',
  resumen: {
    todos: 'Todos los servicios encendidos',
    algunos: (n: number, m: number) => `${n} de ${m} servicios encendidos`,
    ninguno: 'Todo apagado',
  },
  servicios: 'Servicios',
  servidorActivo: 'Servidor web de los sitios',
  cambiarEnServicios: 'Cambiar en Servicios',
  proxyInverso: 'Proxy inverso',
  verSitiosDe: (x: string) => `Ver los sitios de ${x}`,
  tambien: 'También en este equipo',
  compartido: 'Compartido',
  compartidoAyuda: 'Lo usan varios sitios',
  leyenda: {
    titulo: 'Cómo leer el diagrama',
    enMarcha: 'Línea con trazo en movimiento: el destino está en marcha',
    apagado: 'Línea quieta y tenue: el destino está apagado o sin instalar',
    error: 'Línea roja: el destino tiene un error',
    env: 'Los enlaces a bases de datos y servicios salen de lo que declara el .env de cada proyecto (solo los nombres, nunca los valores). Si falta un enlace o sobra otro, corrija el .env del proyecto.',
  },
};

export type TextosTopologia = typeof topologiaEs;
