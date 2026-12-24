/* Textos de pgAdmin (R24). Generado; editar con cuidado. */
export const r24Es = {
  pgadmin: {
    abrir: 'Abrir pgAdmin',
    reparar: 'Reparar pgAdmin',
    repararTitulo: 'Reparar pgAdmin',
    repararAviso:
      'pgAdmin viene dentro de PostgreSQL. Para repararlo hay que reinstalar PostgreSQL {version}, que se descarga de nuevo (puede tardar). Sus bases y sus datos no se tocan.',
    reinstalar: 'Reinstalar PostgreSQL',
    reinstalando: 'Reinstalando…',
    reparadoOk: 'pgAdmin quedó reparado.',
    hintTitulo: 'pgAdmin',
    hintTexto:
      'En Linux y macOS pgAdmin no viene incluido. Instálelo desde pgadmin.org; mientras tanto, puede ver y consultar sus datos con el Explorador de datos.',
    irSitio: 'Ir a pgadmin.org',
    contTitulo: 'pgAdmin en un contenedor',
    contIntro:
      'No está el pgAdmin del sistema, pero sí {motor}. pgAdmin se abrirá en un contenedor local de este equipo, solo en 127.0.0.1.',
    contAbrir: 'Abrir pgAdmin (contenedor)',
    contResetTitulo: 'Restablecer pgAdmin',
    contResetAviso:
      'Se perdió la contraseña de pgAdmin y su configuración ya existe, así que una contraseña nueva no serviría. Restablecer borra la configuración de pgAdmin (no sus bases de datos) y empieza de cero con una contraseña nueva. ¿Restablecer?',
    contRestablecer: 'Restablecer pgAdmin',
    contListo:
      'pgAdmin está listo. Entre con estas credenciales (la primera vez puede tardar unos segundos):',
    contCorreo: 'Correo',
    contClave: 'Contraseña',
    contAbrirNavegador: 'Abrir en el navegador',
    contDetener: 'Detener',
    contDetenido: 'pgAdmin se detuvo.',
    copiar: 'Copiar',
    copiado: 'Copiado',
    cerrar: 'Cerrar',
    cancelar: 'Cancelar',
  },
};

/** Forma de los textos de pgAdmin; los demás idiomas la cumplen. */
export type TextosR24 = typeof r24Es;
