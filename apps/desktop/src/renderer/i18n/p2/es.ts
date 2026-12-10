/**
 * Textos del sistema de diseño común (ronda del 11 de diciembre, P2; es, forma de referencia):
 * motivos de los botones apagados, estados de las tarjetas, bloques de comando, cargas, menús
 * y disco. Cada idioma tiene su archivo hermano con la misma forma; el diccionario lo incorpora
 * en `p2`.
 */
export const p2Es = {
  motivos: {
    sinCambios: 'No hay cambios que guardar.',
  },
  agentes: {
    quitarRegistro: 'Quitar registro',
    estados: {
      huerfano:
        'WolfCore Dev sigue registrado en su configuración de una instalación anterior. Instálelo para usarlo o quite el registro.',
      instalable: 'Se instala con npm, con el Node de WolfCore Dev.',
      winget: 'Se instala con winget, el instalador oficial de Windows.',
      manual: 'Se instala a mano: la guía explica cómo.',
      sinConectar: 'Conéctelo para que use las herramientas de WolfCore Dev.',
      conectado: 'Conectado: usa las herramientas de WolfCore Dev.',
    },
  },
  gestor: {
    compatibles:
      'Las bases SQL se abren con Adminer (MySQL, MariaDB y PostgreSQL). phpMyAdmin, en Servicios, solo abre MySQL y MariaDB.',
    sinGestor:
      'MongoDB no se abre con un gestor web: Adminer y phpMyAdmin solo manejan bases SQL. Use mongosh o MongoDB Compass.',
    instalarAdminer: 'Instalar Adminer',
    instalarPhp: 'Instalar PHP',
    encenderPhp: 'Encender PHP',
    encenderMotor: (m: string) => `Encender ${m}`,
    motivos: {
      faltaPhp:
        'Adminer funciona con PHP: instale una versión de PHP para abrir las bases desde aquí.',
      noInstalado:
        'Para abrir las bases desde aquí, instale Adminer: es un solo archivo y no hay que configurar nada.',
      phpApagado: 'Adminer funciona con PHP: enciéndalo para abrir las bases.',
    },
  },
  ftp: {
    redLocalSi:
      'Activado: otros equipos de su red podrán conectarse mientras el servidor FTP esté encendido.',
    redLocalNo: 'Desactivado: solo este equipo puede conectarse (127.0.0.1).',
    porProyecto: 'Cada proyecto activa su acceso en Proyectos.',
  },
  carga: {
    cargando: 'Cargando…',
    tarde: 'Está tardando más de lo normal. Puede esperar o cancelar.',
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} ocupados (${p} %)`,
  },
};

export type TextosP2 = typeof p2Es;
