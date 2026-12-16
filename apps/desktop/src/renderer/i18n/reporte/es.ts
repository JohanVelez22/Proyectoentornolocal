/**
 * Textos de «Reportar un problema» y de los accesos a la guía para principiantes (es, forma de
 * referencia). Cada idioma tiene su archivo hermano con la misma forma; el diccionario lo incorpora
 * en `reporte`. Las marcas `{x}` se rellenan con `rellenar`. `[ruta]` y `[correo]` son las marcas
 * que pone el núcleo (`MARCA` en `reporte/resumen.ts`): no se traducen.
 */
export const reporteEs = {
  boton: 'Reportar un problema',
  esteError: 'Reportar este problema',
  titulo: 'Reportar un problema',
  intro:
    'Cuéntenos qué pasó con sus palabras. Desde aquí no se envía nada: usted copia el texto y lo pega en la página de reportes de GitHub.',
  publico:
    'Los reportes son públicos: cualquier persona puede leerlos. No escriba contraseñas, claves ni datos de sus clientes.',
  cuenta: 'Para publicar el reporte necesita una cuenta de GitHub (es gratis).',
  hacia: '¿Qué estaba haciendo?',
  haciaEjemplo: 'Por ejemplo: encendía MySQL desde Servicios.',
  esperaba: '¿Qué esperaba que pasara?',
  esperabaEjemplo: 'Por ejemplo: que MySQL quedara encendido.',
  paso: '¿Qué pasó en realidad?',
  pasoEjemplo: 'Por ejemplo: apareció un aviso de error y siguió apagado.',
  incluir: 'Incluir el resumen técnico (recomendado)',
  incluirAyuda:
    'Lleva la versión de WolfCore Dev, la de su sistema, sus servicios y los últimos errores. No lleva su nombre de usuario, rutas, proyectos, dominios, direcciones IP ni correos.',
  vista: 'Esto es todo lo que se copiará',
  vistaAyuda:
    'Léalo antes de copiar. Lo que parecía privado ya se cambió por marcas como [ruta] o [correo].',
  preparando: 'Preparando el resumen técnico…',
  sinResumen: 'No se pudo preparar el resumen técnico. Puede copiar el reporte sin él.',
  copiarAbrir: 'Copiar y abrir GitHub',
  soloCopiar: 'Solo copiar',
  copiado: 'Texto copiado',
  copiadoPegar: 'Péguelo en la página que se abrió (Ctrl+V) y publíquelo allí.',
  faltaTexto: 'Escriba al menos qué pasó.',
  encabezados: {
    hacia: 'Qué estaba haciendo',
    esperaba: 'Qué esperaba',
    paso: 'Qué pasó',
    sinRespuesta: '(sin respuesta)',
  },
  resumen: {
    titulo: 'Resumen técnico',
    sistema: 'Sistema',
    servicios: 'Servicios',
    sinVersion: 'sin versión',
    encendido: 'encendido',
    apagado: 'apagado',
    iniciando: 'iniciando',
    error: 'con error',
    externo: 'externo',
    errores: 'Últimos errores de esta sesión',
    sinErrores: 'ninguno',
    sinCodigo: 'sin código',
  },
  errorEn: 'En {herramienta}: {error}',
  guia: {
    boton: 'Guía para principiantes',
    inicio: '¿Prefiere leerlo paso a paso?',
    inicioEnlace: 'Abrir la guía para principiantes',
  },
};
