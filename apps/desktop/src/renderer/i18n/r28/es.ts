/** Textos de «WireGuard asistido» (R28): crear/importar un túnel VPN y activarlo en Windows. */
export const r28Es = {
  wireguard: {
    titulo: 'WireGuard (VPN)',
    intro:
      'Cree o importe un túnel de WireGuard y actívelo como servicio de Windows. Sirve para conectarse de forma cifrada a su servidor o red privada.',
    privadaNunca:
      'La clave privada se genera en su equipo y nunca sale de él: no se muestra ni se envía a esta pantalla.',
    guiaTitulo: 'Cómo funciona WireGuard aquí',
    guia1:
      'WireGuard es una VPN moderna: conecta su equipo con otro extremo (un servidor o una red) por un túnel cifrado.',
    guia2:
      'Al CREAR un túnel, WolfCore Dev genera el par de claves en su equipo. La clave privada se guarda protegida y no se muestra; copie la clave PÚBLICA y désela al servidor.',
    guia3:
      'Al IMPORTAR un `.conf`, se guarda una copia limpia. Si el archivo trae órdenes del sistema (PostUp/PreUp/PostDown/PreDown) se le mostrarán, pero por seguridad NO se aplicarán.',
    guia4:
      'ACTIVAR un túnel lo instala como servicio de Windows y necesita permiso de administrador. Antes se le confirma el nombre y el destino (Endpoint).',
    guia5:
      'El programa WireGuard debe estar instalado en el equipo (desde el sitio oficial). WolfCore Dev comprueba su firma antes de usarlo.',
    necesitaInstalar: 'Para activar túneles necesita el programa WireGuard instalado en el equipo.',
    enlaceDescarga: 'Descargar WireGuard (sitio oficial)',
    instalarVerificado: 'Instalar WireGuard (verificado)',
    instaladoOk: 'WireGuard quedó instalado.',
    errorInstalar: 'No se pudo instalar WireGuard.',
    yaInstalado: 'WireGuard ya está instalado en el equipo.',
    instalarNota:
      'WolfCore Dev descarga la versión oficial fijada (1.1.1), comprueba su huella y su firma, y la instala con un permiso de administrador.',

    tusTuneles: 'Sus túneles',
    sinTuneles: 'Todavía no hay túneles. Cree uno o importe un archivo `.conf`.',
    estadoActivo: 'Activo',
    estadoInactivo: 'Inactivo',
    estadoAusente: 'Sin instalar',
    activar: 'Activar',
    desactivar: 'Desactivar',
    verDetalle: 'Ver detalle',

    crearTitulo: 'Crear un túnel',
    importarTitulo: 'Importar un .conf',

    nombre: 'Nombre del túnel',
    nombreEjemplo: 'casa, oficina…',
    nombreAyuda:
      'Letras, números y «-», «_», «.» (hasta 32). Será el nombre del servicio de Windows.',
    direcciones: 'Direcciones (Address)',
    direccionesAyuda: 'Su IP dentro de la VPN, p. ej. 10.0.0.2/32. Separe varias con comas.',
    dns: 'DNS (opcional)',
    dnsAyuda: 'Servidores DNS de la VPN, p. ej. 1.1.1.1. Separe varios con comas.',
    listenPort: 'Puerto de escucha (opcional)',
    peerTitulo: 'Extremo (Peer)',
    clavePublicaPeer: 'Clave pública del servidor',
    endpoint: 'Endpoint (host:puerto)',
    endpointAyuda: 'La dirección pública del servidor, p. ej. vpn.ejemplo.com:51820.',
    allowedIPs: 'IP permitidas (AllowedIPs)',
    allowedIpsAyuda: 'Qué tráfico va por la VPN. 0.0.0.0/0, ::/0 envía todo.',
    presharedKey: 'Clave precompartida (opcional)',
    crear: 'Crear túnel',
    creado: 'Túnel creado. Dé esta clave PÚBLICA al servidor para completar la conexión:',
    copiarPublica: 'Copiar la clave pública',
    privadaGuardada:
      'La clave privada quedó guardada y protegida en su equipo; no se muestra en ningún momento.',
    listo: 'Listo',

    pegar: 'Pegue aquí el contenido del archivo `.conf`',
    revisar: 'Revisar',
    revisionTitulo: 'Esto se importará:',
    comandosAviso:
      'El archivo trae órdenes del sistema (PostUp/PreUp/PostDown/PreDown). Por seguridad NO se aplicarán:',
    importarGuardar: 'Importar y guardar',
    importado: 'Túnel importado.',

    detalleTitulo: 'Detalle del túnel',
    clavePublica: 'Clave pública',
    clavePrivada: 'Clave privada (oculta)',

    borrarConfirma:
      'Se borrará el túnel guardado. Esto no desactiva un túnel que ya esté activo; desactívelo antes si hace falta.',

    activarTitulo: 'Activar el túnel',
    activarTexto: (nombre: string, endpoint: string): string =>
      `Se activará «${nombre}», conectándose a ${endpoint}. Windows le pedirá permiso de administrador.`,
    activarSinEndpoint: (nombre: string): string =>
      `Se activará «${nombre}». Windows le pedirá permiso de administrador.`,
    activarOk: 'Activar',
    activado: 'Túnel activado.',
    desactivado: 'Túnel desactivado.',
    errorActivar: 'No se pudo activar el túnel.',
    errorDesactivar: 'No se pudo desactivar el túnel.',
    noCopiado: 'No se pudo copiar.',
  },
  codigos: {
    'archivos.ruta_invalida': 'Esa ruta no vale.',
    'archivos.nombre_invalido':
      'Ese nombre no vale: no use separadores de carpeta ni caracteres especiales.',
    'archivos.no_existe': 'Eso ya no está aquí: vuelva a leer la carpeta.',
    'archivos.no_carpeta': 'Eso no es una carpeta.',
    'archivos.sin_permiso': 'No tiene permiso para eso.',
    'archivos.disco_lleno': 'No queda espacio en el disco.',
    'archivos.fallo': 'No se pudo completar la operación con los archivos.',
    'archivos.ya_existe': 'Ya hay algo con el nombre «{nombre}».',
    'archivos.sin_confirmar': 'Falta confirmar el borrado.',
    'archivos.no_borrado': 'No se pudo enviar a la papelera.',
    'red.ruta_invalida': 'Ese recurso de red no vale.',
    'red.nombre_invalido': 'Ese nombre no vale.',
    'red.sin_acceso':
      'Windows aún no tiene acceso a ese recurso. Use «Conectar con Windows» para entrar.',
    'red.no_encontrado': 'No se encontró ese recurso de red.',
    'red.no_carpeta': 'Eso no es una carpeta.',
    'red.fallo': 'No se pudo leer el recurso de red.',
    'red.ya_existe': 'Ya hay algo con el nombre «{nombre}».',
    'red.no_agregado': 'Ese recurso de red no está en la lista. Añádalo primero.',
    'wireguard.ya_existe': 'Ya hay un túnel con el nombre «{nombre}».',
    'wireguard.sin_confirmacion': 'Falta confirmar la acción.',
    'wireguard.no_borrado': 'No se pudo enviar el túnel a la papelera.',
    'wireguard.arch_no_soportada': 'No hay un instalador para la arquitectura de este equipo.',
    'wireguard.descarga_fallida': 'No se pudo descargar el instalador de WireGuard.',
    'wireguard.instalador_sha':
      'El instalador descargado no coincide con la huella fijada; no se instaló.',
    'wireguard.instalador_firma': 'La firma del instalador no es válida; no se instaló.',
    'optimizar.ajuste_desconocido': 'Ese ajuste de optimización no se reconoce.',
  },
  ficha: {
    nombre: 'WireGuard (VPN)',
    descripcion: 'Crear o importar túneles WireGuard y activarlos como servicio de Windows.',
  },
};

/** Forma de los textos de «WireGuard»; los demás idiomas la cumplen. */
export type TextosR28 = typeof r28Es;
