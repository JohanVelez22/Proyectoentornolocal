/**
 * Textos de la vista «Diagrama» de Proyectos (topología de servicios) y de la sección «Topología»
 * de cada proyecto, en español (forma de referencia). Cada idioma tiene su archivo hermano con la
 * misma forma; el diccionario principal de cada idioma lo incorpora en `topologia`.
 */
export const topologiaEs = {
  vista: 'Vista de los proyectos',
  tarjetas: 'Tarjetas',
  diagrama: 'Diagrama',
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
    apagado: 'Apagado',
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
  seccion: 'Topología',
  mostrar: 'Ver topología',
  ocultar: 'Ocultar',
  seccionAyuda: 'El camino de este proyecto: servidor web, runtime y servicios que usa.',
};

export type TextosTopologia = typeof topologiaEs;
