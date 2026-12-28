import { realpathSync } from 'node:fs';
import { mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { RAMA_VALIDA, claveValida } from './catalogo/comun';
import { ErrorWolf } from './errores';

import { NOMBRE_CARPETA_ANTERIOR } from './plataforma/carpetas';
export { NOMBRE_CARPETA, NOMBRE_CARPETA_ANTERIOR, rutaBasePorDefecto } from './plataforma/carpetas';

/** "8.4.13" → "8.4"; si no tiene esa forma, la versión tal cual. */
export function claveMayorMenor(version: string): string {
  const m = /^(\d+)\.(\d+)/.exec(version);
  return m ? `${m[1]}.${m[2]}` : version;
}

/** "17.12" → "17"; si no empieza por un número, la versión tal cual. */
export function claveMayor(version: string): string {
  const m = /^(\d+)/.exec(version);
  return m ? m[1]! : version;
}

/** Variable de entorno para arrancar con otra carpeta de datos (D26). */
export const VARIABLE_DATOS = 'WOLFCORE_DATOS';

const normalizarRuta = (r: string): string =>
  r.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();

/** ¿`hija` es `padre` o está dentro (sin distinguir mayúsculas ni separadores)? */
function dentroDe(padre: string, hija: string): boolean {
  const p = normalizarRuta(padre);
  const h = normalizarRuta(hija);
  return h === p || h.startsWith(`${p}/`);
}

/**
 * Carpeta del sistema donde nunca pueden vivir los datos: la raíz de una unidad, Windows, Program
 * Files, ProgramData, `Users` o el perfil entero (sí una carpeta dentro de él, como AppData), y
 * las del sistema en Linux y macOS.
 */
export function esCarpetaDeSistema(ruta: string): boolean {
  const n = normalizarRuta(ruta);
  if (n === '' || /^[a-z]:$/.test(n)) return true;
  if (
    /^[a-z]:\/(?:windows|program files(?: \(x86\))?|programdata|system volume information|\$recycle\.bin|recovery|boot)(?:\/|$)/.test(
      n,
    )
  ) {
    return true;
  }
  if (/^[a-z]:\/users(?:\/[^/]+)?$/.test(n)) return true;
  // POSIX: cualquier carpeta de primer nivel y los árboles del sistema; el perfil entero.
  if (/^\/[^/]+$/.test(n)) return true;
  if (
    /^\/(?:etc|usr|bin|sbin|lib|lib64|dev|proc|sys|boot|root|system|library|applications)\//.test(
      `${n}/`,
    )
  ) {
    return true;
  }
  return /^\/(?:home|users)\/[^/]+$/.test(n);
}

/**
 * Valida la carpeta de `WOLFCORE_DATOS`: absoluta y local (nunca relativa, UNC ni con `:` de más),
 * no del sistema, y nunca la carpeta de datos real (`real`) ni una que la contenga o esté dentro:
 * con la variable, la carpeta real no se lee ni se escribe. Devuelve la ruta sin barra final.
 */
export function validarCarpetaDatos(ruta: string, real: string): string {
  const invalida = (motivo: string): ErrorWolf =>
    new ErrorWolf(
      'perfiles.carpeta_datos_invalida',
      `${VARIABLE_DATOS} no es una carpeta de datos válida: ${motivo}.`,
    );
  const r = typeof ruta === 'string' ? ruta.trim() : '';
  const absoluta =
    r !== '' &&
    r.length <= 400 &&
    ![...r].some((c) => c.charCodeAt(0) < 0x20) &&
    !/^[\\/]{2}/.test(r) &&
    (/^[A-Za-z]:[\\/]/.test(r) ? !r.slice(2).includes(':') : r.startsWith('/') && !r.includes(':'));
  if (!absoluta) throw invalida('debe ser una ruta absoluta y local');
  if (r.split(/[\\/]+/).some((t) => t === '..' || t === '.')) {
    throw invalida('no puede llevar "." ni ".."');
  }
  if (esCarpetaDeSistema(r)) throw invalida('es una carpeta del sistema');
  // La real y la de antes del cambio de nombre, comparadas también por su ruta real (un enlace o
  // una unión que apunte a ellas tampoco vale).
  const reales = [real, path.join(path.dirname(real), NOMBRE_CARPETA_ANTERIOR)];
  const candidatas = [r, rutaReal(r)];
  for (const x of reales.flatMap((y) => [y, rutaReal(y)])) {
    for (const c of candidatas) {
      if (dentroDe(x, c) || dentroDe(c, x)) {
        throw invalida('no puede ser la carpeta de datos real ni contenerla');
      }
    }
  }
  if (esCarpetaDeSistema(rutaReal(r))) throw invalida('es una carpeta del sistema');
  return r.replace(/[\\/]+$/, '');
}

/**
 * Ruta real (sin enlaces ni uniones) de `ruta`: la de su parte que existe más el resto. Si no se
 * puede resolver, la misma.
 */
function rutaReal(ruta: string): string {
  let actual = path.resolve(ruta);
  const resto: string[] = [];
  for (let i = 0; i < 64; i++) {
    try {
      return path.join(realpathSync.native(actual), ...resto.reverse());
    } catch {
      const padre = path.dirname(actual);
      if (padre === actual) return ruta;
      resto.push(path.basename(actual));
      actual = padre;
    }
  }
  return ruta;
}

export class Rutas {
  constructor(readonly base: string) {}

  bin(servicio: string, version: string): string {
    return path.join(this.base, 'bin', servicio, version);
  }
  /**
   * Parches de PHP instalados al lado (`bin/php-parches/<rama>`), fuera de `bin/php/`: ninguna
   * lista de versiones los lee, así que no se pueden elegir ni usar hasta que se cambia a ellos.
   */
  parchesPhp(rama: string): string {
    if (!RAMA_VALIDA.test(rama)) throw new Error(`Versión 8.x de PHP no válida: ${String(rama)}`);
    return path.join(this.base, 'bin', 'php-parches', rama);
  }
  parchePhp(rama: string, parche: string): string {
    if (!claveValida(parche)) throw new Error(`Parche de PHP no válido: ${String(parche)}`);
    return path.join(this.parchesPhp(rama), parche);
  }
  /**
   * Datos de un servicio: data/<servicio>/<clave>. La clave sale de `claveDatos(version)` (la
   * del DefServicio) o, por defecto, es "mayor.menor" de la versión instalada.
   */
  datos(servicio: string, version: string, claveDatos?: (version: string) => string): string {
    const clave = claveDatos ? claveDatos(version) : claveMayorMenor(version);
    if (!clave || clave === '.' || clave === '..' || /[\\/:]/.test(clave)) {
      throw new Error(`Clave de datos no válida: ${clave}`);
    }
    return path.join(this.base, 'data', servicio, clave);
  }
  /**
   * Puerto y token del servidor de órdenes de la CLI `wolf` (D31): `run/cli.json`, restringido al
   * usuario, regenerado en cada arranque y borrado al cerrar. Cada carpeta de datos tiene el suyo.
   */
  cliJson(): string {
    return path.join(this.base, 'run', 'cli.json');
  }
  /**
   * `run/app.pid`: el PID de la app abierta (sin secretos). `wolf --abrir` lo usa para distinguir
   * "app cerrada" de "app abierta con la CLI apagada" y no lanzar una segunda instancia.
   */
  cliApp(): string {
    return path.join(this.base, 'run', 'app.pid');
  }
  /**
   * Carpeta del cliente `wolf` (D32): `bin/cli/wolf.cmd` y `wolf.cjs`. Es la entrada que se agrega
   * al PATH del usuario (aparte de `tools/bin`, la de PHP y Composer).
   */
  cliCliente(): string {
    return path.join(this.base, 'bin', 'cli');
  }
  /** Credenciales de los servicios propios (fuera de config.json). */
  credenciales(): string {
    return path.join(this.base, 'etc', 'credenciales.json');
  }
  /** Token de GitHub cifrado con safeStorage (lo escribe y lee solo el proceso principal). */
  tokenGithub(): string {
    return path.join(this.base, 'etc', 'github.token');
  }
  /** Colecciones, entornos e historial del cliente HTTP (D48); sin valores secretos. */
  clienteHttp(): string {
    return path.join(this.base, 'etc', 'clientehttp');
  }

  /** Telegram (G3t): configuración sin el token (el token vive cifrado en `secretos/`). */
  telegram(): string {
    return path.join(this.base, 'etc', 'telegram.json');
  }

  /** Configuración de los avisos por WhatsApp (P11), sin el token: etc/whatsapp.json. */
  whatsapp(): string {
    return path.join(this.base, 'etc', 'whatsapp.json');
  }

  /**
   * Fichero de entorno de pgAdmin (`--env-file`) con sus credenciales iniciales. En `run/` (se
   * reescribe en cada arranque desde el almacén de secretos) y lo crea el proceso principal con
   * permisos restringidos; nunca lleva la contraseña a la línea de órdenes.
   */
  pgadminEnv(): string {
    return path.join(this.base, 'run', 'pgadmin.env');
  }

  /** Conversar por WhatsApp: vía, número y contenedor (sin claves): etc/whatsapp-conversacion.json. */
  whatsappConversacion(): string {
    return path.join(this.base, 'etc', 'whatsapp-conversacion.json');
  }
  /** El chat de WhatsApp (mismo formato que `telegram.json`): etc/whatsapp-chat.json. */
  whatsappChat(): string {
    return path.join(this.base, 'etc', 'whatsapp-chat.json');
  }
  whatsappRegistro(): string {
    return path.join(this.base, 'run', 'whatsapp-registro.json');
  }
  whatsappEventos(): string {
    return path.join(this.base, 'run', 'whatsapp-eventos.json');
  }

  /** Registro local de lo recibido y enviado por Telegram (sin el token): run/telegram-registro.json. */
  telegramRegistro(): string {
    return path.join(this.base, 'run', 'telegram-registro.json');
  }

  /** P9a: eventos de Telegram con id (sin el token): run/telegram-eventos.json. */
  telegramEventos(): string {
    return path.join(this.base, 'run', 'telegram-eventos.json');
  }

  /**
   * P9b: seguridad de Telegram (hash del PIN con su sal, bloqueo, acciones permitidas y correo de
   * recuperación): etc/telegram-seguridad.json. Nunca el PIN en claro ni las credenciales SMTP.
   */
  telegramSeguridad(): string {
    return path.join(this.base, 'etc', 'telegram-seguridad.json');
  }

  /** P9a: registro de texto de los eventos de Telegram, para el visor de Registros: logs/telegram.log. */
  telegramLog(): string {
    return this.logs('telegram.log');
  }

  /**
   * Historial del Chat (G3c): conversaciones locales y proveedores con el aviso de la nube aceptado.
   * Sin claves ni imágenes: etc/chat.json.
   */
  /** Sesiones del agente que edita proyectos (lo propuesto y lo aceptado, para poder deshacer). */
  agenteCodigo(): string {
    return path.join(this.base, 'etc', 'agente');
  }

  chat(): string {
    return path.join(this.base, 'etc', 'chat.json');
  }

  /** P4b: historial de las conversaciones con Zen-Pas (mismas reglas que el del Chat): etc/zenpas.json. */
  zenpas(): string {
    return path.join(this.base, 'etc', 'zenpas.json');
  }

  /** Habilidades propias de la IA y contexto compartido. */
  habilidadesIa(): string {
    return path.join(this.base, 'etc', 'habilidades-ia.json');
  }

  /** Hooks y plugins de la IA: qué hay y qué se aprobó (etc/extensiones-ia.json). */
  extensionesIa(): string {
    return path.join(this.base, 'etc', 'extensiones-ia.json');
  }

  /** Copias de los plugins de la IA instalados, una carpeta por cada uno. */
  complementosIa(): string {
    return path.join(this.base, 'complementos-ia');
  }

  /** P4b: lo último visto de los remotos de cada repositorio (sin secretos): run/remotos-git.json. */
  remotosGit(): string {
    return path.join(this.base, 'run', 'remotos-git.json');
  }

  /** Retos guiados del Área de juego (P7): puntos, rachas e insignias: etc/juego-progreso.json. */
  juegoProgreso(): string {
    return path.join(this.base, 'etc', 'juego-progreso.json');
  }

  /**
   * Caché de compilación del Área de juego (Go): cache/juego. Aparte de la de los proyectos
   * (cache/go) para que un fragmento de prueba no toque lo que usan ellos; tiene tope de tamaño.
   */
  juegoCache(): string {
    return path.join(this.base, 'cache', 'juego');
  }

  /** P11: novedades de GitHub de cada repositorio (sin secretos): run/novedades-github.json. */
  novedadesGithub(): string {
    return path.join(this.base, 'run', 'novedades-github.json');
  }

  /** Repositorios de GitHub que se siguen (solo nombres públicos): etc/github-seguidos.json. */
  githubSeguidos(): string {
    return path.join(this.base, 'etc', 'github-seguidos.json');
  }

  /** Agenda (P10): eventos, recordatorios y notas, sin secretos: etc/agenda.json. */
  agenda(): string {
    return path.join(this.base, 'etc', 'agenda.json');
  }

  /** Reloj (P10): alarmas y zonas horarias elegidas: etc/reloj.json. */
  reloj(): string {
    return path.join(this.base, 'etc', 'reloj.json');
  }

  /** Historial de uso de IA (G2i): solo cifras, sin textos ni claves: etc/uso-ia.json. */
  usoIa(): string {
    return path.join(this.base, 'etc', 'uso-ia.json');
  }

  /** known_hosts propio de la terminal remota (huellas SHA256 confirmadas): etc/ssh-huellas.json. */
  huellasSsh(): string {
    return path.join(this.base, 'etc', 'ssh-huellas.json');
  }

  /** «Mis grabaciones» de la terminal (`.cast` y su índice): data/grabaciones-terminal/. */
  grabacionesTerminal(): string {
    return path.join(this.base, 'data', 'grabaciones-terminal');
  }

  /** Secretos cifrados con safeStorage (token de GitHub, claves de IA): etc/secretos/. */
  secretos(): string {
    return path.join(this.base, 'etc', 'secretos');
  }
  /** Túneles de Cloudflare con nombre: `cert.pem` y un `<sitio>.yml` por sitio (sin secretos). */
  cloudflaredEtc(): string {
    return path.join(this.base, 'etc', 'cloudflared');
  }
  /** Credenciales temporales de un túnel con nombre (se borran al conectar y al cerrar). */
  cloudflaredRun(): string {
    return path.join(this.base, 'run', 'cloudflared');
  }
  /**
   * Carpeta de inicio temporal de `cloudflared tunnel login` (que siempre escribe en
   * `<inicio>/.cloudflared/cert.pem`): así nunca toca el `~/.cloudflared` real del usuario.
   */
  cloudflaredLogin(): string {
    return path.join(this.base, 'run', 'cloudflared-login');
  }
  /** ngrok: configuración mínima y política de tráfico por sitio (sin secretos; se borran al cerrar). */
  ngrokRun(): string {
    return path.join(this.base, 'run', 'ngrok');
  }
  /** Expose: archivo de configuración con el token por sitio y su inicio propio (se borran al cerrar). */
  exposeRun(): string {
    return path.join(this.base, 'run', 'expose');
  }
  /** Donde el usuario deja su `expose.phar` (WolfCore Dev no lo descarga: no hay huella oficial). */
  exposeBin(): string {
    return path.join(this.base, 'bin', 'expose');
  }
  /** Secreto de proceso y puerto del canje de tokens de Adminer y phpMyAdmin (solo este usuario). */
  accesoBd(): string {
    return path.join(this.base, 'etc', 'acceso-bd');
  }
  /** Sesiones de entrada de phpMyAdmin (guardan la clave de la base mientras dura la sesión). */
  sesionesPma(): string {
    return path.join(this.base, 'tmp', 'phpmyadmin', 'sesiones');
  }
  /**
   * Instantáneas de una base (D19): instantaneas/<instancia>/<base>/. Propias de WolfCore Dev y
   * fuera de data/<servicio>/ (ninguna operación borra los datos de los servicios).
   */
  instantaneas(instancia: string, base: string): string {
    if (!/^[A-Za-z0-9_$.-]{1,64}$/.test(base) || /^\.+$/.test(base)) {
      throw new Error(`Base no válida: ${base}`);
    }
    // Windows no admite como nombre de carpeta CON, NUL, COM1… ni nombres que acaben en punto:
    // se les antepone "%", que un nombre de base no puede llevar (no hay dos bases en una carpeta).
    const reservado = /^(con|prn|aux|nul|com\d|lpt\d)(\..*)?$/i.test(base) || base.endsWith('.');
    return path.join(this.instantaneasDeInstancia(instancia), reservado ? `%${base}` : base);
  }
  /** instantaneas/<instancia>/ (todas las bases de esa instancia, existan o no). */
  instantaneasDeInstancia(instancia: string): string {
    if (!/^[a-z][a-z0-9-]{0,39}(@[A-Za-z0-9._-]{1,40})?$/.test(instancia)) {
      throw new Error(`Instancia no válida: ${instancia}`);
    }
    return path.join(this.base, 'instantaneas', instancia);
  }
  /** Huellas SHA-256 de las instantáneas, fuera de su carpeta: etc/instantaneas-huellas.json. */
  huellasInstantaneas(): string {
    return path.join(this.base, 'etc', 'instantaneas-huellas.json');
  }
  /** Lo que el usuario borró desde WolfCore Dev y aún se puede recuperar (7 días). */
  papelera(): string {
    return path.join(this.base, 'papelera');
  }
  /** Respaldo del entorno que se hace antes de instalar una actualización de la app (F3). */
  respaldosActualizacion(): string {
    return path.join(this.base, 'respaldos', 'actualizacion');
  }

  /** Copia de la fila de usuario que cambia al restablecer una contraseña (D20): respaldos/auditoria/. */
  respaldosAuditoria(): string {
    return path.join(this.base, 'respaldos', 'auditoria');
  }
  /** Copias con fecha de los .env y .gitignore de proyectos antes de escribirlos. */
  respaldosEnv(): string {
    return path.join(this.base, 'etc', 'respaldos', 'env');
  }
  nginxConf(): string {
    return path.join(this.base, 'etc', 'nginx', 'nginx.conf');
  }
  /** Configuración del Apache interno (G5b): etc/apache/httpd.conf. */
  apacheConf(): string {
    return path.join(this.base, 'etc', 'apache', 'httpd.conf');
  }
  /** Último resultado de las pruebas de un sitio: run/pruebas/<id>.json (id validado). */
  resultadoPruebas(sitioId: string): string {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(sitioId)) {
      throw new Error(`Id de sitio no válido: ${sitioId}`);
    }
    return path.join(this.base, 'run', 'pruebas', `${sitioId}.json`);
  }
  /** Última revisión de un sitio («Revisar mi proyecto»): run/revision/<id>.json (id validado). */
  resultadoRevision(sitioId: string): string {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(sitioId)) {
      throw new Error(`Id de sitio no válido: ${sitioId}`);
    }
    return path.join(this.base, 'run', 'revision', `${sitioId}.json`);
  }
  /** Carpeta de las capturas de evidencia de una revisión funcional: run/revision/<id>/ (id validado). */
  capturasRevision(sitioId: string): string {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(sitioId)) {
      throw new Error(`Id de sitio no válido: ${sitioId}`);
    }
    return path.join(this.base, 'run', 'revision', sitioId);
  }
  /** Última auditoría de seguridad de un sitio: run/auditoria/<id>.json (id validado). */
  resultadoAuditoria(sitioId: string): string {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(sitioId)) {
      throw new Error(`Id de sitio no válido: ${sitioId}`);
    }
    return path.join(this.base, 'run', 'auditoria', `${sitioId}.json`);
  }
  /** Carpeta de las capturas de evidencia de una auditoría: run/auditoria/<id>/ (id validado). */
  capturasAuditoria(sitioId: string): string {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(sitioId)) {
      throw new Error(`Id de sitio no válido: ${sitioId}`);
    }
    return path.join(this.base, 'run', 'auditoria', sitioId);
  }
  /** Último resultado de los recorridos de un sitio: run/recorridos/<id>.json (id validado). */
  resultadoRecorridos(sitioId: string): string {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(sitioId)) {
      throw new Error(`Id de sitio no válido: ${sitioId}`);
    }
    return path.join(this.base, 'run', 'recorridos', `${sitioId}.json`);
  }
  /** Carpeta de las capturas de los recorridos de un sitio: run/recorridos/<id>/ (id validado). */
  capturasRecorridos(sitioId: string): string {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(sitioId)) {
      throw new Error(`Id de sitio no válido: ${sitioId}`);
    }
    return path.join(this.base, 'run', 'recorridos', sitioId);
  }
  /** `.wsb` de Windows Sandbox de un sitio (G5c): run/sandbox/<id>.wsb (id validado). */
  sandboxWsb(sitioId: string): string {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(sitioId)) {
      throw new Error(`Id de sitio no válido: ${sitioId}`);
    }
    return path.join(this.base, 'run', 'sandbox', `${sitioId}.wsb`);
  }
  /** Plantillas propias de «Crear scripts» (las que crea o importa la persona). */
  plantillasScripts(): string {
    return path.join(this.base, 'etc', 'plantillas-scripts.json');
  }
  /** Carpeta de trabajo de «Crear scripts» (compilar un .exe); se vacía al terminar cada vez. */
  crearScripts(): string {
    return path.join(this.base, 'run', 'crear-scripts');
  }
  /** `.wsb` de la herramienta Windows Sandbox (P1): aparte de los de los sitios. */
  sandboxWsbHerramienta(): string {
    return path.join(this.base, 'run', 'sandbox-herramienta', 'windows-sandbox.wsb');
  }
  vhost(id: string): string {
    return path.join(this.base, 'etc', 'nginx', 'sites', `${id}.conf`);
  }
  /** Páginas propias de error de Nginx («el proyecto no responde» en vez del 502 seco). */
  paginasErrorNginx(): string {
    return path.join(this.base, 'etc', 'nginx', 'paginas');
  }
  /** Vhosts auxiliares (túneles, red local): incluidos por nginx.conf aparte de los de los sitios. */
  vhostAux(id: string): string {
    return path.join(this.base, 'etc', 'nginx', 'extras', `${id}.conf`);
  }
  caCrt(): string {
    return path.join(this.base, 'ca', 'wolfcore-dev-ca.crt');
  }
  caKey(): string {
    return path.join(this.base, 'ca', 'wolfcore-dev-ca.key');
  }
  certCrt(id: string): string {
    return path.join(this.base, 'certs', id + '.crt');
  }
  certKey(id: string): string {
    return path.join(this.base, 'certs', id + '.key');
  }
  /** Carpeta de los certificados reales de Let's Encrypt (ACME), separada de la CA local. */
  acmeDir(): string {
    return path.join(this.base, 'tls', 'acme');
  }
  /** Clave de la cuenta ACME (se reutiliza entre emisiones). Nunca sale del equipo. */
  acmeCuenta(): string {
    return path.join(this.acmeDir(), 'cuenta.key');
  }
  acmeCert(id: string): string {
    return path.join(this.acmeDir(), id, 'cert.crt');
  }
  acmeKey(id: string): string {
    return path.join(this.acmeDir(), id, 'cert.key');
  }
  acmeMeta(id: string): string {
    return path.join(this.acmeDir(), id, 'meta.json');
  }
  /**
   * Carpeta de los túneles de WireGuard. Cada túnel es un `<nombre>.conf` con la clave privada, por
   * lo que esta carpeta se restringe por ACL (igual que el almacén ACME). Nunca sale del equipo.
   */
  wireguardDir(): string {
    return path.join(this.base, 'wireguard');
  }
  wireguardConf(nombre: string): string {
    return path.join(this.wireguardDir(), `${nombre}.conf`);
  }
  /** Carpeta del instalador verificado de WireGuard (MSI temporal + registro de msiexec). */
  wireguardInstaladorDir(): string {
    return path.join(this.wireguardDir(), 'instalador');
  }
  wireguardInstaladorMsi(archivo: string): string {
    return path.join(this.wireguardInstaladorDir(), archivo);
  }
  wireguardInstaladorLog(): string {
    return path.join(this.wireguardInstaladorDir(), 'instalar.log');
  }
  /** Carpeta de «Optimizar Windows» (estado previo para «Deshacer»); se restringe por ACL. */
  optimizacionDir(): string {
    return path.join(this.base, 'optimizacion');
  }
  /** Archivo con el estado previo del último «Aplicar» (DATO; se revalida al restaurar). */
  optimizacionEstado(): string {
    return path.join(this.optimizacionDir(), 'estado.json');
  }
  /** Estado previo del gestor de programas de inicio (DATO; binario previo por entrada). */
  inicioEstado(): string {
    return path.join(this.optimizacionDir(), 'inicio.json');
  }
  /** Estado previo de los servidores DNS por interfaz, para «Deshacer» (DATO; se revalida). */
  dnsEstado(): string {
    return path.join(this.optimizacionDir(), 'dns.json');
  }
  phpIni(version: string): string {
    return path.join(this.base, 'etc', 'php', version, 'php.ini');
  }
  /**
   * Copias previas del editor de código (D43): `editor-copias/<huella de la ruta>/<marca>-<nombre>`.
   * Viven en la carpeta de datos, nunca junto al archivo del usuario.
   */
  editorCopias(): string {
    return path.join(this.base, 'editor-copias');
  }
  /** Archivos recientes del editor de código (P7): una lista corta de rutas, solo en este equipo. */
  editorRecientes(): string {
    return path.join(this.base, 'editor-recientes.json');
  }
  /** Copias previas del Editor de PDF (P7) al sobrescribir un archivo: `pdf-copias/<huella>/<marca>-<nombre>`. */
  pdfCopias(): string {
    return path.join(this.base, 'pdf-copias');
  }
  /** Firmas guardadas del Editor de PDF (P7): una imagen PNG por firma, guardada solo en este equipo. */
  firmasPdf(): string {
    return path.join(this.base, 'firmas-pdf.json');
  }
  logs(...p: string[]): string {
    return path.join(this.base, 'logs', ...p);
  }
  estado(): string {
    return path.join(this.base, 'run', 'estado.json');
  }
  /**
   * Procesos de una sesión anterior que no se readoptaron por correr elevados o con otra cuenta
   * (P6b): run/procesos-anteriores.json, con el mismo formato que estado.json.
   */
  procesosAnteriores(): string {
    return path.join(this.base, 'run', 'procesos-anteriores.json');
  }
  /** Índice ya interpretado del catálogo en vivo de un servicio: run/catalogo/<servicio>.json. */
  cacheCatalogo(servicio: string): string {
    if (!/^[a-z][a-z0-9-]{0,39}$/.test(servicio)) {
      throw new Error(`Servicio no válido: ${servicio}`);
    }
    return path.join(this.base, 'run', 'catalogo', `${servicio}.json`);
  }
  /** Historial de las tareas programadas (50 ejecuciones por tarea): run/tareas-historial.json. */
  historialTareas(): string {
    return path.join(this.base, 'run', 'tareas-historial.json');
  }
  /** Registro de una tarea programada: logs/tareas/<sitio>-<tarea>.log (con ids validados). */
  logTarea(sitioId: string, tareaId: string): string {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(sitioId)) {
      throw new Error(`Id de sitio no válido: ${sitioId}`);
    }
    if (!/^[A-Za-z0-9][A-Za-z0-9_]{0,39}$/.test(tareaId)) {
      throw new Error(`Id de tarea no válido: ${tareaId}`);
    }
    return path.join(this.base, 'logs', 'tareas', `${sitioId}-${tareaId}.log`);
  }
  /** Estado persistido de la receta de un sitio: run/receta-<id>.json. */
  receta(sitioId: string): string {
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(sitioId) || sitioId.includes('..')) {
      throw new Error(`Id de sitio no válido: ${sitioId}`);
    }
    return path.join(this.base, 'run', `receta-${sitioId}.json`);
  }
  config(): string {
    return path.join(this.base, 'config.json');
  }
  /** Herramientas propias: tools/<...>. Los shims viven en tools/bin. */
  herramientas(...p: string[]): string {
    return path.join(this.base, 'tools', ...p);
  }
  tmp(): string {
    return path.join(this.base, 'tmp');
  }
  /**
   * Registro de las plantillas que guardó este equipo (id → huella de su plantilla.json). Está
   * fuera de `plantillas/`: una plantilla que llega copiada de otro lado no trae su entrada y es
   * "importada".
   */
  plantillasPropias(): string {
    return path.join(this.base, 'etc', 'plantillas-propias.json');
  }
  /** Plantillas de proyecto: plantillas/<id>/ (receta, esquema sin datos y archivos). */
  plantillas(): string {
    return path.join(this.base, 'plantillas');
  }

  /**
   * Borra de tmp/ lo que dejó una ejecución anterior interrumpida (cierre forzado, apagón):
   * carpetas importar-* y restaurar-* (pueden ser volcados de GB) y archivos lanzar-*.pid. Solo al
   * arrancar: la app es de instancia única, así que nada de eso está en uso.
   */
  async purgarTemporales(): Promise<void> {
    let nombres: string[];
    try {
      nombres = await readdir(this.tmp());
    } catch {
      return;
    }
    for (const n of nombres) {
      if (
        !/^(importar|restaurar|esquema|plantilla|respaldo-nube)-/.test(n) &&
        !/^lanzar-.*\.pid$/.test(n)
      )
        continue;
      await rm(path.join(this.tmp(), n), {
        recursive: true,
        force: true,
        maxRetries: 3,
        retryDelay: 200,
      }).catch(() => undefined);
    }
  }

  async asegurar(): Promise<void> {
    const dirs = [
      'bin',
      path.join('etc', 'nginx', 'sites'),
      path.join('etc', 'php'),
      path.join('logs', 'sitios'),
      path.join('logs', 'tuneles'),
      'run',
      'tmp',
    ];
    for (const d of dirs) await mkdir(path.join(this.base, d), { recursive: true });
  }
}
