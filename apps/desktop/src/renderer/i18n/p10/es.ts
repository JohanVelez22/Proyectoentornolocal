/**
 * Textos de P10 (es, forma de referencia): extensión del dominio configurable (`.test`, `.local`,
 * `.localhost`, `.dev`, `.com`…), con sus avisos y la ampliación de la autoridad de certificados.
 * Cada idioma tiene su archivo hermano con la misma forma; el diccionario lo incorpora en `p10`.
 */
export const p10Es = {
  dominio: {
    etiqueta: 'Extensión del dominio',
    etiquetas: {
      reservado: 'recomendada, nunca existe en internet',
      loopback: 'siempre abre en este equipo',
      mdns: 'red local (puede tardar)',
      hsts: 'solo con HTTPS, tapa el dominio real',
      publico: 'dominio real, tapa el sitio de internet',
    },
    avisos: {
      loopback:
        'Los navegadores mandan .localhost siempre a este equipo: funciona aunque falle el archivo hosts.',
      mdns: 'Windows y macOS preguntan .local primero a la red (mDNS/Bonjour): la primera carga puede tardar unos segundos o chocar con otro equipo que se llame igual. Si nota lentitud, use .test.',
      hsts: (dominio: string) =>
        `Los navegadores solo abren esta extensión con HTTPS (lista HSTS precargada). Además existe en internet: mientras el sitio exista, ${dominio} abrirá su copia local en este equipo.`,
      publico: (dominio: string) =>
        `Es un dominio real de internet: mientras este sitio exista, ${dominio} abrirá su copia local en este equipo y no el sitio real. Úselo solo si es lo que quiere.`,
      https:
        'Para HTTPS, WolfCore Dev añade este dominio concreto (nunca la extensión entera) a su autoridad de certificados; Windows le pedirá confirmarlo una vez.',
    },
    confirmarPublico: (dominio: string) =>
      `Entiendo que ${dominio} tapará el sitio real en este equipo mientras exista.`,
    ampliarTitulo: (dominio: string) => `Falta preparar HTTPS para ${dominio}`,
    ampliarTexto:
      'Por seguridad, la autoridad de certificados de WolfCore Dev solo firma .test, .localhost y los dominios que usted aprueba uno a uno. Mientras tanto el sitio funciona en HTTP. Al pulsar, se crea una autoridad nueva que incluye este dominio, Windows le pide confirmarla, se vuelven a emitir los certificados y se quita la anterior.',
    ampliar: 'Preparar HTTPS para este dominio',
    caAmpliada: (dominio: string) => `HTTPS listo para ${dominio}.`,
    problemas: {
      vacio: 'Escriba un dominio para el sitio.',
      largo: 'El dominio es demasiado largo (máximo 253 caracteres).',
      etiqueta:
        'Use solo letras, números, guiones y puntos (sin tildes ni espacios); cada parte entre puntos de 1 a 63 caracteres y sin guion al principio ni al final.',
      sinSufijo: (dominio: string) => `Falta la extensión, por ejemplo ${dominio}.test.`,
      sufijoNumerico: 'La extensión no puede ser solo números.',
      reservado: (dominio: string) => `${dominio} lo usa el propio equipo: elija otro nombre.`,
      confirmarPublico: (dominio: string) =>
        `${dominio} existe en internet: marque la confirmación debajo de la extensión para usarlo.`,
    },
    ajustes: {
      titulo: 'Extensión de los sitios nuevos',
      ayuda:
        'La que se propone al crear o importar un proyecto. Cada sitio puede usar otra al editarlo. Las extensiones públicas (.com, .dev…) solo se eligen sitio por sitio, con confirmación.',
      guardado: (sufijo: string) => `Los sitios nuevos usarán .${sufijo}.`,
    },
  },
  /** Qué base usa cada proyecto: sección del proyecto y etiqueta en Bases de datos. */
  base: {
    titulo: 'Base de datos',
    origen: (archivo: string) => `Según ${archivo} del proyecto (la contraseña no se muestra).`,
    servidor: (servidor: string, puerto: string) => `${servidor}, puerto ${puerto}`,
    tamano: (tamano: string) => `Ocupa ${tamano}`,
    estados: {
      existe: 'Existe',
      noExiste: 'No existe',
      apagado: 'Servidor apagado',
      externa: 'En otro equipo',
      sinServidor: 'Sin servidor',
    },
    explicaciones: {
      sinBase: 'Este proyecto no usa base de datos: ni su .env ni un wp-config.php declaran una.',
      noExiste: (base: string) =>
        `El proyecto apunta a la base ${base}, pero no existe en el servidor. Créela para que el proyecto pueda conectarse.`,
      apagado:
        'El servidor de esta base está apagado: enciéndalo para comprobarla y usar el proyecto.',
      externa: (host: string) =>
        `La base está en otro equipo (${host}): WolfCore Dev no la administra.`,
      sinServidor: (motor: string) =>
        `No hay un servidor ${motor} de WolfCore Dev donde el proyecto la busca. Instálelo en Servicios o revise el puerto del .env.`,
    },
    acciones: {
      abrir: 'Abrir en el gestor',
      respaldar: 'Respaldar',
      encender: 'Encender el servidor',
      crear: 'Crear la base',
      verEnBases: 'Ver en Bases de datos',
    },
    creada: (base: string) => `Se creó la base ${base}.`,
    columnaProyecto: 'Proyecto',
    sinProyecto: 'Sin proyecto',
    irAlProyecto: (proyecto: string) => `Ir al proyecto ${proyecto}`,
    ayudaColumna: 'Proyecto cuyo .env o wp-config.php usa esta base.',
  },
};

export type TextosP10 = typeof p10Es;
