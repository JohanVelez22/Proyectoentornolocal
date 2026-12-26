/**
 * Terminal remota (Herramientas → Red): sesiones SSH y Telnet en el proceso principal, con un id
 * opaco por sesión. El renderer solo manda teclas y tamaños y recibe texto por eventos.
 *
 * Reglas: la huella de un servidor SSH se verifica siempre (TOFU con confirmación de la persona; si
 * cambia, se bloquea); los secretos no se guardan aquí ni salen en errores o eventos; hay topes de
 * sesiones, de escritura y de grabación; al cerrar la app se cierran todas las sesiones.
 */
import { randomBytes } from 'node:crypto';
import { lstat, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { TextDecoder } from 'node:util';
import type { SFTPWrapper } from 'ssh2';
import { ErrorWolf, datosPermitidos } from '../errores';
import { abrirNuevo } from '../herramientas/salidaNueva';
import type { Config } from '../tipos';
import { abrirPty, type ConsolaLocal } from '../plataforma/terminalLocal';
import type { EscritorioRemoto, ResultadoEscritorio } from '../plataforma/escritorioRemoto';
import { nombreLocalValido, rutaLocalValida } from '../archivosLocales/servicio';
import {
  bajarRemoto,
  borrarRemoto,
  crearCarpetaRemota,
  listarRemota,
  nombreRemotoValido,
  renombrarRemoto,
  subirRemoto,
} from './archivos';
import { GrabadorCast, leerCast, revisarCast } from './asciicast';
import { subirAsciinema, servidorAsciinemaValido } from './asciinema';
import { GrabacionesTerminal, tituloGrabacion } from './grabaciones';
import { HuellasConocidas } from './huellas';
import { sesionesDePutty } from './putty';
import { comprobarClavePrivada, conectarSsh, errorDeConexion, type AuthSsh } from './ssh';
import { conectarTelnet } from './telnet';
import {
  HostGuardadoSchema,
  ID_HOST,
  ID_SESION,
  LIMITES_TERMINAL,
  mismaIdentidad,
  normalizarHost,
  rutaClaveAdmisible,
  puertoValido,
  USUARIO_SSH,
  VISIBILIDADES_ASCIINEMA,
  type AgenteSsh,
  type CarpetaRemota,
  type CastLeido,
  type ConsolaDisponible,
  type DatosTerminal,
  type EstadoTerminal,
  type FaseTerminal,
  type Grabacion,
  type HostGuardado,
  type HuellaConocida,
  type HuellaServidor,
  type OpcionesConexionTerminal,
  type OpcionesConsolaLocal,
  type ProtocoloSesion,
  type ResultadoSubidaAsciinema,
  type ResumenGrabacion,
  type RevisionCast,
  type SecretosConexion,
  type SesionPutty,
  type TransferenciaRemota,
  type VisibilidadAsciinema,
} from './tipos';

export interface DepsTerminalRemota {
  /** Ruta del known_hosts propio (`etc/ssh-huellas.json`). */
  rutaHuellas: string;
  /** Carpeta de «Mis grabaciones». */
  rutaGrabaciones: string;
  /** Consolas de este equipo (capa de plataforma). */
  consolas?(): Promise<ConsolaLocal[]>;
  leerConfig(): Promise<Config>;
  modificarConfig(fn: (c: Config) => void): Promise<void>;
  alDatos(d: DatosTerminal): void;
  alEstado(e: EstadoTerminal): void;
  /** Avance de una subida o bajada de archivos. */
  alTransferir?(t: TransferenciaRemota): void;
  /** Cliente de Escritorio remoto del sistema (capa de plataforma). */
  escritorio?: Pick<EscritorioRemoto, 'abrir' | 'olvidar'>;
  /** Ruta del agente SSH del sistema (capa de plataforma); null si no hay. */
  agenteSsh(tipo: AgenteSsh): string | null;
  /** Salida de `reg query` de las sesiones de PuTTY (capa de plataforma); '' si no hay. */
  sesionesPutty?(): Promise<string>;
  /** Solo pruebas. */
  abrirPty?: typeof abrirPty;
  fetch?: typeof fetch;
  reloj?: () => number;
  plazoConexionMs?: number;
  plazoHuellaMs?: number;
}

/** Lo que ve el diálogo nativo que confirma una copia entre paneles. */
export interface DatosConfirmarCopia {
  /** `subir`: local → servidor; `bajar`: servidor → local. */
  sentido: 'subir' | 'bajar';
  /** Cuántos archivos tiene el lote (ya sin los enlaces omitidos). */
  cantidad: number;
  /** Carpeta de ORIGEN (local al subir, remota al bajar): el diálogo dice DESDE dónde sale. */
  origen: string;
  /** Carpeta de destino (remota al subir, local al bajar). */
  destino: string;
  /** Servidor al que/desde el que se copia (título de la conexión o host), para no engañar. */
  servidor: string;
  /** Los nombres exactos del lote (el diálogo muestra los primeros y «y N más»). */
  nombres: string[];
  /** Nombres que ya existen en el destino y se sobrescribirían (al bajar siempre va vacío). */
  sobrescribir: string[];
  /** Nombres con pinta de secreto (.env, *.key, *.pem, id_rsa…): el diálogo avisa. */
  sensibles: string[];
  /** Nombres omitidos por ser enlaces/junctions (nunca se siguen); vacío al bajar. */
  enlaces: string[];
}

/** Resultado de una copia por lotes entre paneles. */
export interface ResultadoCopiaArchivos {
  copiados: number;
  cancelado: boolean;
}

interface Conexion {
  escribir(texto: string): void;
  redimensionar(columnas: number, filas: number): void;
  cerrar(): void;
  /** Contrapresión: deja de leer del servidor un momento. */
  pausar(): void;
  reanudar(): void;
  /** Solo SSH. */
  sftp?(): Promise<SFTPWrapper>;
}

interface Sesion {
  id: string;
  protocolo: ProtocoloSesion;
  host: string;
  puerto: number;
  titulo: string;
  fase: FaseTerminal;
  columnas: number;
  filas: number;
  conexion: Conexion | null;
  decodificador: TextDecoder;
  /** Telnet: ¿el eco lo hace esta terminal? (null en SSH, donde siempre es del servidor). */
  ecoLocal: boolean | null;
  pendiente: string;
  temporizador: NodeJS.Timeout | null;
  grabador: GrabadorCast | null;
  /** Grabación detenida que espera a guardarse o descartarse. */
  grabada: GrabadorCast | null;
  huellaPendiente: { resolver: (ok: boolean) => void; temporizador: NodeJS.Timeout } | null;
  /** Quien espera a saber si la sesión llegó a `conectado` (true) o se cerró antes (false). */
  esperas: ((ok: boolean) => void)[];
  /** Subida o bajada en curso (una a la vez), para poder cancelarla. */
  transferencia: AbortController | null;
  /** Copia por lotes: cancelar corta también lo que quede del lote, no solo el archivo en curso. */
  loteCancelado: boolean;
  /** Fuente pausada por contrapresión hasta este temporizador. */
  pausa: NodeJS.Timeout | null;
  /** Cerrada: cuándo, y el temporizador que la saca del mapa (con su grabación). */
  cerradaEn: number;
  caducidad: NodeJS.Timeout | null;
}

const sinSesion = (): ErrorWolf =>
  new ErrorWolf('terminal.sesion_no_existe', 'Esa sesión ya no existe.');

const confirmacion = (v: unknown): void => {
  if (v !== true) {
    throw new ErrorWolf(
      'terminal.confirmacion_requerida',
      'Confirme la acción en la ventana de WolfCore Dev.',
    );
  }
};

function entero(v: unknown, min: number, max: number): number | null {
  return typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : null;
}

/**
 * Nombres con pinta de archivo sensible (claves, secretos, volcados). No bloquea la copia: solo
 * hace que el diálogo nativo avise, para que nadie suba por error una clave privada o un `.env` a
 * un servidor (p. ej. a una raíz web pública) creyendo que es lo que seleccionó.
 */
const PATRON_SENSIBLE =
  /^\.env|^id_rsa|^id_ed25519|^id_ecdsa|^\.git$|^wp-config\.php$|^\.htpasswd$|\.(key|pem|kdbx|ppk|sql|p12|pfx)$/i;
const esSensible = (n: string): boolean => PATRON_SENSIBLE.test(n);

export class TerminalRemota {
  private readonly sesiones = new Map<string, Sesion>();
  private readonly huellas: HuellasConocidas;
  private cerrandoTodo = false;
  /** «Mis grabaciones». */
  readonly grabaciones: GrabacionesTerminal;
  private readonly guardando = new Set<Promise<unknown>>();
  /**
   * Confirmador de la copia entre paneles (diálogo nativo del proceso principal). Sin él, la copia
   * FALLA CERRADA: nada se transfiere. Lo pone el proceso principal al arrancar.
   */
  private confirmarCopiaFn?: (d: DatosConfirmarCopia) => Promise<boolean>;

  constructor(private readonly d: DepsTerminalRemota) {
    this.huellas = new HuellasConocidas(d.rutaHuellas);
    this.grabaciones = new GrabacionesTerminal(d.rutaGrabaciones);
  }

  // ------------------------------------------------------------------ hosts guardados

  async hosts(): Promise<HostGuardado[]> {
    const c = (await this.d.leerConfig()).terminalRemota;
    return [...c.hosts, ...c.escritorios];
  }

  /** Crea (sin `id`) o reemplaza un host. Nunca lleva secretos. */
  async guardarHost(
    entrada: Omit<HostGuardado, 'id'> & { id?: string | null },
  ): Promise<HostGuardado> {
    const id = entrada.id && ID_HOST.test(entrada.id) ? entrada.id : randomBytes(8).toString('hex');
    const host = normalizarHost(entrada.host);
    if (!host)
      throw new ErrorWolf(
        'terminal.host_invalido',
        'El servidor no es un nombre o una IP válidos.',
      );
    if (!puertoValido(entrada.puerto)) {
      throw new ErrorWolf('terminal.puerto_invalido', 'El puerto va de 1 a 65535.');
    }
    if (entrada.usuario && !USUARIO_SSH.test(entrada.usuario)) {
      throw new ErrorWolf('terminal.usuario_invalido', 'El usuario no es válido.');
    }
    if (entrada.rutaClave != null && !rutaClaveAdmisible(entrada.rutaClave)) {
      throw new ErrorWolf('ssh.clave_no_elegida', 'Elija el archivo de la clave privada.');
    }
    const p = HostGuardadoSchema.safeParse({ ...entrada, id, host });
    if (!p.success)
      throw new ErrorWolf('terminal.host_invalido', 'Los datos del servidor no son válidos.');
    const nuevo = p.data;
    // Una contraseña recordada solo vale para el mismo servidor, puerto, usuario y método.
    const previo = (await this.hosts()).find((h) => h.id === id);
    if (!previo || !mismaIdentidad(previo, nuevo)) nuevo.recordarContrasena = false;
    await this.d.modificarConfig((c) => {
      const t = c.terminalRemota;
      const otros = [...t.hosts, ...t.escritorios].filter((h) => h.id !== id);
      if (otros.length >= LIMITES_TERMINAL.hosts) {
        throw new ErrorWolf('terminal.demasiados_hosts', 'Hay demasiados servidores guardados.', {
          maximo: LIMITES_TERMINAL.hosts,
        });
      }
      // Cambiar de terminal a escritorio (o al revés) lo pasa de una lista a la otra.
      const [suya, otra] =
        nuevo.protocolo === 'rdp'
          ? (['escritorios', 'hosts'] as const)
          : (['hosts', 'escritorios'] as const);
      t[otra] = t[otra].filter((h) => h.id !== id);
      const i = t[suya].findIndex((h) => h.id === id);
      if (i >= 0) t[suya][i] = nuevo;
      else t[suya].push(nuevo);
    });
    return nuevo;
  }

  async borrarHost(id: string, confirmado: unknown): Promise<void> {
    confirmacion(confirmado);
    if (!ID_HOST.test(id))
      throw new ErrorWolf('terminal.host_no_existe', 'Ese servidor no está guardado.');
    await this.d.modificarConfig((c) => {
      const t = c.terminalRemota;
      t.hosts = t.hosts.filter((h) => h.id !== id);
      t.escritorios = t.escritorios.filter((h) => h.id !== id);
    });
  }

  async host(id: string): Promise<HostGuardado> {
    const h = (await this.hosts()).find((x) => x.id === id);
    if (!h) throw new ErrorWolf('terminal.host_no_existe', 'Ese servidor no está guardado.');
    return h;
  }

  async servidorAsciinema(): Promise<string> {
    return (await this.d.leerConfig()).terminalRemota.servidorAsciinema;
  }

  async guardarServidorAsciinema(v: unknown): Promise<string> {
    const s = servidorAsciinemaValido(v);
    if (!s)
      throw new ErrorWolf('asciinema.servidor_invalido', 'El servidor de asciinema no es válido.');
    await this.d.modificarConfig((c) => {
      c.terminalRemota.servidorAsciinema = s;
    });
    return s;
  }

  /** Sesiones SSH y Telnet guardadas en PuTTY (solo lectura del registro). */
  async sesionesPutty(): Promise<SesionPutty[]> {
    if (!this.d.sesionesPutty) return [];
    const salida = await this.d.sesionesPutty().catch(() => '');
    return sesionesDePutty(salida);
  }

  // ------------------------------------------------------------------ escritorio remoto (RDP)

  /**
   * Abre el Escritorio remoto del sistema contra ese servidor. Antes comprueba que el puerto
   * responda, para explicar aquí el fallo. La contraseña se usa y se olvida.
   */
  async abrirEscritorio(
    o: Pick<HostGuardado, 'host' | 'puerto' | 'usuario' | 'pantalla' | 'administrar'>,
    contrasena: string | null,
  ): Promise<ResultadoEscritorio> {
    const host = normalizarHost(o.host);
    if (!host) {
      throw new ErrorWolf(
        'terminal.host_invalido',
        'El servidor no es un nombre o una IP válidos.',
      );
    }
    if (!puertoValido(o.puerto)) {
      throw new ErrorWolf('terminal.puerto_invalido', 'El puerto va de 1 a 65535.');
    }
    const usuario = (o.usuario ?? '').trim() || null;
    if (usuario && !USUARIO_SSH.test(usuario)) {
      throw new ErrorWolf('terminal.usuario_invalido', 'El usuario no es válido.');
    }
    if (!this.d.escritorio) {
      throw new ErrorWolf('escritorio.sin_cliente', 'No hay programa de Escritorio remoto.');
    }
    try {
      return await this.d.escritorio.abrir({ ...o, host, usuario }, contrasena);
    } catch (e) {
      throw errorDeConexion(e);
    }
  }

  // ------------------------------------------------------------------ archivos del servidor (SFTP)

  private async sftp(id: string): Promise<{ s: Sesion; a: SFTPWrapper }> {
    const s = this.sesion(id);
    if (s.fase !== 'conectado' || !s.conexion) {
      throw new ErrorWolf('terminal.conexion_cortada', 'La conexión se cortó.');
    }
    if (!s.conexion.sftp) {
      throw new ErrorWolf('sftp.no_disponible', 'El servidor no permite ver sus archivos.');
    }
    return { s, a: await s.conexion.sftp() };
  }

  async listarArchivos(id: string, ruta: string | null): Promise<CarpetaRemota> {
    return listarRemota((await this.sftp(id)).a, ruta);
  }

  async crearCarpeta(id: string, carpeta: string, nombre: string): Promise<void> {
    await crearCarpetaRemota((await this.sftp(id)).a, carpeta, nombre);
  }

  async renombrarArchivo(id: string, ruta: string, nombre: string): Promise<void> {
    await renombrarRemoto((await this.sftp(id)).a, ruta, nombre);
  }

  async borrarArchivo(id: string, ruta: string, confirmado: unknown): Promise<void> {
    confirmacion(confirmado);
    await borrarRemoto((await this.sftp(id)).a, ruta);
  }

  async bajarArchivo(id: string, ruta: string, destino: string): Promise<{ ruta: string }> {
    return this.transferir(id, 'bajar', (a, o) => bajarRemoto(a, ruta, destino, o));
  }

  async subirArchivo(
    id: string,
    local: string,
    carpeta: string,
    reemplazar: boolean,
  ): Promise<{ nombre: string }> {
    return this.transferir(id, 'subir', (a, o) => subirRemoto(a, local, carpeta, reemplazar, o));
  }

  cancelarTransferencia(id: string): void {
    const s = this.sesion(id);
    // Cortar también lo que quede del lote (entre archivos no hay nada que abortar).
    s.loteCancelado = true;
    s.transferencia?.abort();
  }

  /** Pone el confirmador de la copia entre paneles (diálogo nativo). Lo llama el proceso principal. */
  fijarConfirmadorCopia(fn: (d: DatosConfirmarCopia) => Promise<boolean>): void {
    this.confirmarCopiaFn = fn;
  }

  private async confirmarCopia(d: DatosConfirmarCopia): Promise<boolean> {
    // Falla cerrada: sin confirmador no se copia nada (un renderer comprometido no puede saltárselo).
    if (!this.confirmarCopiaFn) return false;
    return (await this.confirmarCopiaFn(d)) === true;
  }

  /** Lista de nombres a copiar (1..500), cada uno un texto. */
  private exigirNombres(v: unknown): string[] {
    if (!Array.isArray(v) || v.length === 0 || v.length > 500)
      throw new ErrorWolf('archivos.nombre_invalido', 'Ese nombre no vale.', {});
    return v.map((x) => {
      if (typeof x !== 'string')
        throw new ErrorWolf('archivos.nombre_invalido', 'Ese nombre no vale.', {});
      return x;
    });
  }

  /** Carpeta local base, absoluta y sin rutas de red ni dispositivo (lo valida `rutaLocalValida`). */
  private exigirBaseLocal(v: unknown): string {
    if (!rutaLocalValida(v)) throw new ErrorWolf('archivos.ruta_invalida', 'Esa ruta no vale.', {});
    return path.resolve(v);
  }

  /** Carpeta remota base (POSIX, absoluta). */
  private exigirBaseRemota(v: unknown): string {
    // eslint-disable-next-line no-control-regex -- se rechazan justamente los caracteres de control.
    if (typeof v !== 'string' || !v.startsWith('/') || v.length > 4096 || /[\u0000-\u001f]/.test(v))
      throw new ErrorWolf('sftp.nombre_invalido', 'Ese nombre o esa ruta no valen en el servidor.');
    return v;
  }

  /**
   * Copia archivos del panel LOCAL al panel REMOTO (subir). Los nombres se comprueban contra la raíz
   * de cada panel: ni separadores, ni `..`, ni nombres reservados (local), ni barras (remoto); la
   * ruta montada no puede salir de la carpeta mostrada. Un diálogo nativo confirma el lote (con la
   * lista de lo que se sobrescribiría); sin confirmación no se sube nada. Las que ya existían solo
   * se reemplazan si estaban en esa lista.
   */
  async copiarARemoto(
    id: string,
    carpetaLocal: unknown,
    nombres: unknown,
    carpetaRemota: unknown,
  ): Promise<ResultadoCopiaArchivos> {
    const base = this.exigirBaseLocal(carpetaLocal);
    const remota = this.exigirBaseRemota(carpetaRemota);
    const noms = this.exigirNombres(nombres);
    for (const n of noms) {
      if (!nombreLocalValido(n) || path.dirname(path.join(base, n)) !== base)
        throw new ErrorWolf('archivos.nombre_invalido', 'Ese nombre no vale.', {});
    }
    // Defensa en profundidad: nunca seguir un enlace/junction (apuntaría fuera de la carpeta, p. ej.
    // a ~/.ssh) y nunca intentar copiar una carpeta (no hay subida recursiva). Un enlace se OMITE y
    // se avisa; una carpeta se rechaza explícitamente.
    const aSubir: string[] = [];
    const enlaces: string[] = [];
    for (const n of noms) {
      let e;
      try {
        e = await lstat(path.join(base, n));
      } catch {
        continue; // desapareció entre listar y copiar: se omite sin ruido
      }
      if (e.isSymbolicLink()) {
        enlaces.push(n);
        continue;
      }
      if (e.isDirectory())
        throw new ErrorWolf('sftp.solo_archivos', 'Solo se copian archivos, no carpetas.', {});
      if (!e.isFile()) {
        enlaces.push(n);
        continue;
      }
      aSubir.push(n);
    }
    if (aSubir.length === 0) return { copiados: 0, cancelado: enlaces.length === 0 };
    const existentes = new Set(
      (await this.listarArchivos(id, remota)).entradas.map((e) => e.nombre),
    );
    const sobrescribir = aSubir.filter((n) => existentes.has(n));
    const s = this.sesion(id);
    if (
      !(await this.confirmarCopia({
        sentido: 'subir',
        cantidad: aSubir.length,
        origen: base,
        destino: remota,
        servidor: s.titulo || s.host,
        nombres: aSubir,
        sobrescribir,
        sensibles: aSubir.filter(esSensible),
        enlaces,
      }))
    )
      return { copiados: 0, cancelado: true };
    s.loteCancelado = false;
    let copiados = 0;
    for (const n of aSubir) {
      if (s.loteCancelado) return { copiados, cancelado: true };
      await this.subirArchivo(id, path.join(base, n), remota, sobrescribir.includes(n));
      copiados += 1;
    }
    return { copiados, cancelado: false };
  }

  /**
   * Copia archivos del panel REMOTO al panel LOCAL (bajar). Igual de estricto con los nombres. La
   * bajada NUNCA pisa un archivo local: si el nombre ya existe en destino se guarda como
   * «nombre (1).ext». Un diálogo nativo confirma el lote; sin confirmación no se baja nada.
   */
  async copiarALocal(
    id: string,
    carpetaRemota: unknown,
    nombres: unknown,
    carpetaLocal: unknown,
  ): Promise<ResultadoCopiaArchivos> {
    const remota = this.exigirBaseRemota(carpetaRemota);
    const base = this.exigirBaseLocal(carpetaLocal);
    const noms = this.exigirNombres(nombres);
    for (const n of noms) {
      if (!nombreRemotoValido(n))
        throw new ErrorWolf(
          'sftp.nombre_invalido',
          'Ese nombre o esa ruta no valen en el servidor.',
        );
    }
    const s = this.sesion(id);
    if (
      !(await this.confirmarCopia({
        sentido: 'bajar',
        cantidad: noms.length,
        origen: remota,
        destino: base,
        servidor: s.titulo || s.host,
        nombres: noms,
        sobrescribir: [],
        sensibles: noms.filter(esSensible),
        enlaces: [],
      }))
    )
      return { copiados: 0, cancelado: true };
    s.loteCancelado = false;
    let copiados = 0;
    for (const n of noms) {
      if (s.loteCancelado) return { copiados, cancelado: true };
      await this.bajarArchivo(id, path.posix.join(remota, n), path.join(base, n));
      copiados += 1;
    }
    return { copiados, cancelado: false };
  }

  private async transferir<T>(
    id: string,
    sentido: TransferenciaRemota['sentido'],
    hacer: (
      a: SFTPWrapper,
      o: {
        senal: AbortSignal;
        avisar(t: Pick<TransferenciaRemota, 'nombre' | 'hechos' | 'total'>): void;
      },
    ) => Promise<T>,
  ): Promise<T> {
    const { s, a } = await this.sftp(id);
    if (s.transferencia) {
      throw new ErrorWolf('sftp.ocupado', 'Ya hay una transferencia en curso.');
    }
    const c = new AbortController();
    s.transferencia = c;
    try {
      return await hacer(a, {
        senal: c.signal,
        avisar: (t) => this.d.alTransferir?.({ id, sentido, ...t }),
      });
    } finally {
      s.transferencia = null;
    }
  }

  // ------------------------------------------------------------------ huellas

  listarHuellas(): Promise<HuellaConocida[]> {
    return this.huellas.listar();
  }

  /** Borra la huella guardada de un servidor (paso explícito tras un cambio de huella). */
  async olvidarHuella(host: string, puerto: number, confirmado: unknown): Promise<boolean> {
    confirmacion(confirmado);
    const h = normalizarHost(host);
    if (!h || !puertoValido(puerto)) {
      throw new ErrorWolf(
        'terminal.host_invalido',
        'El servidor no es un nombre o una IP válidos.',
      );
    }
    return this.huellas.borrar(h, puerto);
  }

  /** Respuesta de la persona a «¿confía en esta huella?» de una sesión en fase `huella`. */
  confirmarHuella(id: string, aceptar: boolean): void {
    const s = this.sesion(id);
    const p = s.huellaPendiente;
    if (!p) return;
    s.huellaPendiente = null;
    clearTimeout(p.temporizador);
    p.resolver(aceptar === true);
  }

  // ------------------------------------------------------------------ sesiones

  private sesion(id: unknown): Sesion {
    if (typeof id !== 'string' || !ID_SESION.test(id)) throw sinSesion();
    const s = this.sesiones.get(id);
    if (!s) throw sinSesion();
    return s;
  }

  private emitir(s: Sesion, extra: Partial<EstadoTerminal> = {}): void {
    this.d.alEstado({
      id: s.id,
      fase: s.fase,
      protocolo: s.protocolo,
      grabando: s.grabador !== null,
      ...(s.ecoLocal === null ? {} : { ecoLocal: s.ecoLocal }),
      ...extra,
    });
  }

  private vaciar(s: Sesion): void {
    if (s.temporizador) clearTimeout(s.temporizador);
    s.temporizador = null;
    if (!s.pendiente) return;
    const datos = s.pendiente;
    s.pendiente = '';
    this.d.alDatos({ id: s.id, datos });
  }

  private recibir(s: Sesion, b: Buffer): void {
    const texto = s.decodificador.decode(b, { stream: true });
    if (!texto) return;
    this.mostrar(s, texto, true);
  }

  /**
   * Eco local de Telnet: se pinta como salida, pero es lo que la persona ESCRIBIÓ. Solo entra en
   * una grabación si pidió grabar también su entrada (una contraseña tecleada en un servidor que
   * no oculta el eco se vería en la pantalla, pero no queda guardada sin ese permiso).
   */
  private eco(s: Sesion, texto: string): void {
    this.mostrar(s, texto, s.grabador?.conEntrada === true);
  }

  private mostrar(s: Sesion, texto: string, grabar: boolean): void {
    if (grabar && s.grabador) {
      s.grabador.salida(texto);
      if (s.grabador.llena) this.detenerPorTope(s);
    }
    s.pendiente += texto;
    if (s.pendiente.length >= LIMITES_TERMINAL.bytesLote) {
      this.vaciar(s);
      // Contrapresión: con un lote lleno se deja de leer un momento para que la ventana lo pinte.
      if (s.conexion && !s.pausa) {
        s.conexion.pausar();
        s.pausa = setTimeout(() => {
          s.pausa = null;
          s.conexion?.reanudar();
        }, LIMITES_TERMINAL.pausaMs);
      }
    } else s.temporizador ??= setTimeout(() => this.vaciar(s), LIMITES_TERMINAL.loteMs);
  }

  private resolverEsperas(s: Sesion, ok: boolean): void {
    for (const r of s.esperas.splice(0)) r(ok);
  }

  /** Resuelve true cuando la sesión llega a `conectado` (autenticada) y false si se cierra antes. */
  esperarConexion(id: string): Promise<boolean> {
    const s = this.sesion(id);
    if (s.fase === 'conectado') return Promise.resolve(true);
    if (s.fase === 'cerrado') return Promise.resolve(false);
    return new Promise((r) => s.esperas.push(r));
  }

  /** Saca del mapa las cerradas que sobran (las más antiguas primero). */
  private podarCerradas(): void {
    const cerradas = [...this.sesiones.values()]
      .filter((x) => x.fase === 'cerrado')
      .sort((a, b) => a.cerradaEn - b.cerradaEn);
    while (cerradas.length > LIMITES_TERMINAL.sesionesCerradas) {
      const vieja = cerradas.shift()!;
      this.olvidar(vieja);
    }
  }

  private olvidar(s: Sesion): void {
    if (s.caducidad) clearTimeout(s.caducidad);
    if (s.pausa) clearTimeout(s.pausa);
    if (s.temporizador) clearTimeout(s.temporizador);
    s.caducidad = null;
    s.pausa = null;
    s.grabador = null;
    s.grabada = null;
    this.sesiones.delete(s.id);
  }

  private detenerPorTope(s: Sesion): void {
    s.grabada = s.grabador;
    s.grabador = null;
    this.emitir(s, { grabacionLlena: true });
    this.archivar(s);
  }

  /**
   * Consola de este equipo: lo grabado va solo a «Mis grabaciones» en cuanto se detiene, por la
   * razón que sea (Detener, `exit`, el tope, cerrar la pestaña o la app).
   */
  private archivar(s: Sesion): void {
    const g = s.grabada;
    if (s.protocolo !== 'local' || !g) return;
    s.grabada = null;
    if (g.eventos === 0) return;
    const p = this.grabaciones.guardar(g.texto(), s.titulo, 'local').then(
      (guardada) => this.emitir(s, { guardada }),
      (e: unknown) => {
        s.grabada ??= g;
        const codigo = e instanceof ErrorWolf ? e.codigo : 'cast.no_guardada';
        this.emitir(s, { noGuardada: { codigo } });
      },
    );
    this.guardando.add(p);
    void p.finally(() => this.guardando.delete(p));
  }

  private async leerClave(ruta: string | null | undefined): Promise<Buffer> {
    if (!ruta || !path.isAbsolute(ruta) || !rutaClaveAdmisible(ruta)) {
      throw new ErrorWolf('ssh.clave_no_elegida', 'Elija el archivo de la clave privada.');
    }
    try {
      const st = await stat(ruta);
      if (!st.isFile() || st.size > LIMITES_TERMINAL.bytesClave) throw new Error('tamaño');
      return await readFile(ruta);
    } catch {
      throw new ErrorWolf('ssh.clave_ilegible', 'El archivo no es una clave privada válida.');
    }
  }

  private comprobarTope(): void {
    if (this.abiertas < LIMITES_TERMINAL.sesiones) return;
    throw new ErrorWolf('terminal.demasiadas_sesiones', 'Hay demasiadas sesiones abiertas.', {
      maximo: LIMITES_TERMINAL.sesiones,
    });
  }

  private crearSesion(
    o: Pick<Sesion, 'protocolo' | 'host' | 'puerto' | 'titulo' | 'columnas' | 'filas'>,
  ): Sesion {
    const s: Sesion = {
      ...o,
      id: randomBytes(16).toString('hex'),
      fase: 'conectando',
      conexion: null,
      decodificador: new TextDecoder('utf-8'),
      ecoLocal: o.protocolo === 'telnet' ? true : null,
      pendiente: '',
      temporizador: null,
      grabador: null,
      grabada: null,
      huellaPendiente: null,
      esperas: [],
      transferencia: null,
      loteCancelado: false,
      pausa: null,
      cerradaEn: 0,
      caducidad: null,
    };
    this.sesiones.set(s.id, s);
    return s;
  }

  /** La conexión (o la consola) terminó: lo último que escribió, el aviso y su caducidad. */
  private terminada(s: Sesion, error?: ErrorWolf, extra: Partial<EstadoTerminal> = {}): void {
    // Una pestaña que la persona ya cerró no avisa de nada más.
    if (s.fase === 'cerrado' || !this.sesiones.has(s.id)) return;
    const resto = s.decodificador.decode();
    if (resto) this.mostrar(s, resto, true);
    this.vaciar(s);
    s.fase = 'cerrado';
    s.conexion = null;
    s.transferencia?.abort();
    s.cerradaEn = Date.now();
    if (s.pausa) clearTimeout(s.pausa);
    s.pausa = null;
    this.resolverEsperas(s, false);
    // Una sesión cerrada se conserva un tiempo (reconectar, guardar lo grabado) y luego se olvida.
    s.caducidad = setTimeout(() => this.olvidar(s), LIMITES_TERMINAL.caducidadCerradaMs);
    s.caducidad.unref?.();
    if (s.huellaPendiente) {
      clearTimeout(s.huellaPendiente.temporizador);
      s.huellaPendiente.resolver(false);
      s.huellaPendiente = null;
    }
    // Lo grabado no se pierde al caerse la conexión: queda para guardarlo.
    if (s.grabador) {
      s.grabada = s.grabador;
      s.grabador = null;
    }
    const datos = error ? datosDe(error) : undefined;
    const err = error ? { codigo: error.codigo, ...(datos ? { datos } : {}) } : undefined;
    this.emitir(s, { ...(err ? { error: err } : {}), ...extra });
    this.archivar(s);
    this.podarCerradas();
  }

  // ------------------------------------------------------------------ consola de este equipo

  /** Consolas de este equipo que se pueden abrir para grabar (la recomendada primero). */
  async consolas(): Promise<ConsolaDisponible[]> {
    return ((await this.d.consolas?.()) ?? []).map(({ id, nombre }) => ({ id, nombre }));
  }

  /**
   * Abre una consola de ESTE equipo, con los permisos de la persona, en la carpeta indicada. Solo
   * con `confirmado === true` (un clic en la ventana): ni la IA ni los chats llegan aquí.
   */
  async abrirLocal(o: OpcionesConsolaLocal, confirmado: unknown): Promise<{ id: string }> {
    confirmacion(confirmado);
    if (this.cerrandoTodo) throw sinSesion();
    const consola = ((await this.d.consolas?.()) ?? []).find((c) => c.id === o.consola);
    if (!consola) {
      throw new ErrorWolf('terminal.no_instalada', 'Esa terminal no está instalada.', {
        nombre: typeof o.consola === 'string' ? o.consola.slice(0, 40) : '?',
      });
    }
    const carpeta = await stat(o.carpeta).catch(() => null);
    if (!path.isAbsolute(o.carpeta) || !carpeta?.isDirectory()) {
      throw new ErrorWolf('herramientas.carpeta_sitio_inexistente', 'La carpeta no existe.');
    }
    this.comprobarTope();
    const { columnas: lc, filas: lf } = LIMITES_TERMINAL;
    const s = this.crearSesion({
      protocolo: 'local',
      host: '',
      puerto: 0,
      titulo: tituloGrabacion(o.titulo) || `${consola.nombre} · ${path.basename(o.carpeta)}`,
      columnas: entero(o.columnas, lc.min, lc.max) ?? 80,
      filas: entero(o.filas, lf.min, lf.max) ?? 24,
    });
    if (o.grabar === true) this.empezarGrabador(s, o.entrada === true);
    try {
      s.conexion = await (this.d.abrirPty ?? abrirPty)({
        programa: consola.programa,
        args: consola.args,
        cwd: o.carpeta,
        env: { ...o.env, ...consola.env },
        columnas: s.columnas,
        filas: s.filas,
        alDatos: (b) => {
          if (this.sesiones.has(s.id)) this.recibir(s, b);
        },
        alCerrar: () => this.terminada(s),
      });
    } catch (e) {
      this.olvidar(s);
      throw e;
    }
    // La app se cerró mientras se abría.
    if (!this.sesiones.has(s.id)) {
      s.conexion.cerrar();
      throw sinSesion();
    }
    s.fase = 'conectado';
    this.emitir(s);
    this.resolverEsperas(s, true);
    return { id: s.id };
  }

  /**
   * Abre una sesión. Valida todo antes de tocar la red (host, puerto, usuario, clave y su frase);
   * la conexión sigue por eventos (`terminal:estado`, `terminal:datos`). Devuelve el id opaco.
   */
  async conectar(
    o: OpcionesConexionTerminal,
    secretos: SecretosConexion = {},
  ): Promise<{ id: string }> {
    if (this.cerrandoTodo) throw sinSesion();
    const protocolo = o.protocolo;
    if (protocolo !== 'ssh' && protocolo !== 'telnet') {
      throw new ErrorWolf('terminal.host_invalido', 'Los datos del servidor no son válidos.');
    }
    const host = normalizarHost(o.host);
    if (!host)
      throw new ErrorWolf(
        'terminal.host_invalido',
        'El servidor no es un nombre o una IP válidos.',
      );
    if (!puertoValido(o.puerto))
      throw new ErrorWolf('terminal.puerto_invalido', 'El puerto va de 1 a 65535.');
    const columnas =
      entero(o.columnas, LIMITES_TERMINAL.columnas.min, LIMITES_TERMINAL.columnas.max) ?? 80;
    const filas = entero(o.filas, LIMITES_TERMINAL.filas.min, LIMITES_TERMINAL.filas.max) ?? 24;
    this.comprobarTope();

    let auth: AuthSsh | null = null;
    let usuario = '';
    if (protocolo === 'ssh') {
      usuario = (o.usuario ?? '').trim();
      if (!USUARIO_SSH.test(usuario)) {
        throw new ErrorWolf('terminal.usuario_invalido', 'El usuario no es válido.');
      }
      const metodo = o.auth ?? 'contrasena';
      if (metodo === 'contrasena') {
        const c = secretos.contrasena;
        if (typeof c !== 'string' || c.length === 0 || c.length > 4096) {
          throw new ErrorWolf('ssh.contrasena_requerida', 'Escriba la contraseña.');
        }
        auth = { tipo: 'contrasena', contrasena: c };
      } else if (metodo === 'clave') {
        const clave = await this.leerClave(o.rutaClave);
        const frase = typeof secretos.frase === 'string' && secretos.frase ? secretos.frase : null;
        comprobarClavePrivada(clave, frase);
        auth = { tipo: 'clave', clave, frase };
      } else {
        const agente = this.d.agenteSsh(o.agente === 'pageant' ? 'pageant' : 'openssh');
        if (!agente)
          throw new ErrorWolf('ssh.agente_no_disponible', 'No se pudo usar el agente SSH.');
        auth = { tipo: 'agente', agente };
      }
    }

    const s = this.crearSesion({
      protocolo,
      host,
      puerto: o.puerto,
      titulo: protocolo === 'ssh' ? `${usuario}@${host}` : host,
      columnas,
      filas,
    });
    const id = s.id;
    this.emitir(s);
    const alCerrar = (error?: ErrorWolf, extra: Partial<EstadoTerminal> = {}): void =>
      this.terminada(s, error, extra);

    if (protocolo === 'telnet') {
      s.conexion = conectarTelnet({
        host,
        puerto: o.puerto,
        columnas,
        filas,
        plazoMs: this.d.plazoConexionMs ?? LIMITES_TERMINAL.plazoConexionMs,
        alConectar: () => {
          s.fase = 'conectado';
          this.emitir(s);
          this.resolverEsperas(s, true);
        },
        alDatos: (b) => this.recibir(s, b),
        alEco: (texto) => this.eco(s, texto),
        alCambiarEco: (local) => {
          s.ecoLocal = local;
          if (s.fase !== 'cerrado') this.emitir(s);
        },
        alCerrar: (e) => alCerrar(e ? errorDeConexion(e) : undefined),
      });
      return { id };
    }

    let cambio: { anterior: string; huella: HuellaServidor } | null = null;
    s.conexion = conectarSsh({
      host,
      puerto: o.puerto,
      usuario,
      auth: auth!,
      columnas,
      filas,
      keepalive: o.keepalive !== false,
      ...(this.d.plazoConexionMs ? { plazoConexionMs: this.d.plazoConexionMs } : {}),
      verificarHuella: async (h) => {
        const conocida = await this.huellas.buscar(h.host, h.puerto);
        if (conocida) {
          if (conocida.huella === h.huella) return { aceptar: true };
          cambio = { anterior: conocida.huella, huella: h };
          return {
            aceptar: false,
            error: new ErrorWolf(
              'ssh.huella_cambiada',
              'La huella del servidor cambió: la conexión se bloqueó (posible ataque).',
            ),
          };
        }
        // Huella nueva: la persona la confirma (o no) en la ventana.
        s.fase = 'huella';
        const aceptada = await new Promise<boolean>((resolver) => {
          const temporizador = setTimeout(() => {
            s.huellaPendiente = null;
            resolver(false);
          }, this.d.plazoHuellaMs ?? LIMITES_TERMINAL.plazoHuellaMs);
          s.huellaPendiente = { resolver, temporizador };
          this.emitir(s, { huella: h });
        });
        if (!aceptada) {
          return {
            aceptar: false,
            error: new ErrorWolf('ssh.huella_rechazada', 'No se aceptó la huella del servidor.'),
          };
        }
        await this.huellas.guardar(h);
        return { aceptar: true };
      },
      alAutenticando: () => {
        s.fase = 'autenticando';
        this.emitir(s);
      },
      alConectar: () => {
        s.fase = 'conectado';
        this.emitir(s);
        this.resolverEsperas(s, true);
      },
      alDatos: (b) => this.recibir(s, b),
      alCerrar: (e) => {
        const c = cambio as { anterior: string; huella: HuellaServidor } | null;
        alCerrar(e, c ? { huella: c.huella, huellaAnterior: c.anterior } : {});
      },
    });
    return { id };
  }

  escribir(id: string, datos: unknown): void {
    const s = this.sesion(id);
    if (typeof datos !== 'string' || datos.length === 0) return;
    if (datos.length > LIMITES_TERMINAL.bytesEscritura) {
      throw new ErrorWolf('terminal.escritura_grande', 'Lo que se pega es demasiado grande.');
    }
    if (s.fase !== 'conectado' || !s.conexion) return;
    s.grabador?.entrada(datos);
    s.conexion.escribir(datos);
  }

  redimensionar(id: string, columnas: unknown, filas: unknown): void {
    const s = this.sesion(id);
    const c = entero(columnas, LIMITES_TERMINAL.columnas.min, LIMITES_TERMINAL.columnas.max);
    const f = entero(filas, LIMITES_TERMINAL.filas.min, LIMITES_TERMINAL.filas.max);
    if (c === null || f === null || (c === s.columnas && f === s.filas)) return;
    s.columnas = c;
    s.filas = f;
    s.grabador?.redimension(c, f);
    s.conexion?.redimensionar(c, f);
  }

  /** Cierra la conexión (si sigue) y olvida la sesión, con su grabación sin guardar. */
  cerrar(id: string): void {
    const s = this.sesion(id);
    s.transferencia?.abort();
    s.conexion?.cerrar();
    if (s.huellaPendiente) {
      clearTimeout(s.huellaPendiente.temporizador);
      s.huellaPendiente.resolver(false);
      s.huellaPendiente = null;
    }
    this.resolverEsperas(s, false);
    if (s.protocolo === 'local') {
      s.grabada = s.grabador ?? s.grabada;
      s.grabador = null;
      this.archivar(s);
    }
    this.olvidar(s);
  }

  /**
   * Corta y olvida todas las sesiones sin impedir abrir otras: la ventana se recargó o su proceso
   * cayó y ya nadie las ve.
   */
  cerrarSesiones(): void {
    for (const id of [...this.sesiones.keys()]) {
      try {
        this.cerrar(id);
      } catch {
        // sigue con las demás
      }
    }
  }

  /** Al cerrar la app: corta todas las sesiones, no deja abrir más y termina de guardar. */
  async cerrarTodo(): Promise<void> {
    this.cerrandoTodo = true;
    for (const id of [...this.sesiones.keys()]) {
      try {
        this.cerrar(id);
      } catch {
        // sigue con las demás
      }
    }
    await Promise.all([...this.guardando]);
    await this.d.escritorio?.olvidar().catch(() => undefined);
  }

  get abiertas(): number {
    return [...this.sesiones.values()].filter((s) => s.fase !== 'cerrado').length;
  }

  // ------------------------------------------------------------------ grabación

  iniciarGrabacion(id: string, o: { entrada?: unknown } = {}): void {
    const s = this.sesion(id);
    if (s.grabador) throw new ErrorWolf('cast.ya_grabando', 'Esta sesión ya se está grabando.');
    if (s.fase !== 'conectado') throw sinSesion();
    this.empezarGrabador(s, o.entrada === true);
    this.emitir(s);
  }

  private empezarGrabador(s: Sesion, entrada: boolean): void {
    s.grabada = null;
    s.grabador = new GrabadorCast({
      columnas: s.columnas,
      filas: s.filas,
      titulo: s.titulo,
      entrada,
      ...(this.d.reloj ? { reloj: this.d.reloj } : {}),
    });
  }

  private resumen(g: GrabadorCast): ResumenGrabacion {
    return {
      eventos: g.eventos,
      bytes: g.bytes,
      segundos: g.duracion,
      conEntrada: g.conEntrada,
      llena: g.llena,
    };
  }

  detenerGrabacion(id: string): ResumenGrabacion {
    const s = this.sesion(id);
    const g = s.grabador ?? s.grabada;
    if (!g) throw new ErrorWolf('cast.sin_grabacion', 'No hay ninguna grabación.');
    s.grabada = g;
    s.grabador = null;
    this.emitir(s);
    this.archivar(s);
    return this.resumen(g);
  }

  /** Guarda la grabación detenida en «Mis grabaciones». */
  async guardarEnGrabaciones(id: string): Promise<Grabacion> {
    const s = this.sesion(id);
    const g = s.grabada;
    if (!g) throw new ErrorWolf('cast.sin_grabacion', 'No hay ninguna grabación.');
    const origen = s.protocolo === 'local' ? 'local' : 'remota';
    const r = await this.grabaciones.guardar(g.texto(), s.titulo, origen);
    s.grabada = null;
    return r;
  }

  /** Guarda la grabación detenida en un archivo NUEVO (nunca pisa uno existente). */
  async guardarGrabacion(id: string, destino: string): Promise<{ ruta: string }> {
    const s = this.sesion(id);
    const g = s.grabada;
    if (!g) throw new ErrorWolf('cast.sin_grabacion', 'No hay ninguna grabación.');
    const { ruta, handle } = await abrirNuevo(destino);
    try {
      await handle.writeFile(g.texto(), 'utf8');
    } finally {
      await handle.close();
    }
    s.grabada = null;
    return { ruta };
  }

  descartarGrabacion(id: string): void {
    const s = this.sesion(id);
    s.grabada = null;
  }

  private async leerArchivoCast(ruta: string): Promise<string> {
    try {
      const st = await stat(ruta);
      if (!st.isFile()) throw new Error('no es archivo');
      if (st.size > LIMITES_TERMINAL.bytesCastLeido) {
        throw new ErrorWolf('cast.demasiado_grande', 'La grabación es demasiado grande.', {
          megas: Math.round(LIMITES_TERMINAL.bytesCastLeido / (1024 * 1024)),
        });
      }
      return await readFile(ruta, 'utf8');
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      throw new ErrorWolf('cast.invalido', 'El archivo no es una grabación asciicast válida.');
    }
  }

  /** Abre un .cast para el reproductor (v1, v2 o v3). */
  async abrirCast(ruta: string): Promise<CastLeido> {
    return leerCast(await this.leerArchivoCast(ruta));
  }

  /** Revisión previa a subir: posibles secretos y teclas grabadas. */
  async revisarCast(ruta: string): Promise<RevisionCast> {
    const texto = await this.leerArchivoCast(ruta);
    leerCast(texto);
    return revisarCast(texto);
  }

  /**
   * Sube un .cast al servidor de asciinema. Solo con `confirmado === true` (la persona vio el
   * título, la visibilidad, el servidor y el aviso de que se publica fuera del equipo).
   */
  async subirAsciinema(
    ruta: string,
    o: { titulo?: unknown; visibilidad?: unknown; servidor?: unknown },
    idInstalacion: string,
    confirmado: unknown,
    version = '0',
  ): Promise<ResultadoSubidaAsciinema> {
    confirmacion(confirmado);
    const servidor = servidorAsciinemaValido(o.servidor ?? (await this.servidorAsciinema()));
    if (!servidor)
      throw new ErrorWolf('asciinema.servidor_invalido', 'El servidor de asciinema no es válido.');
    const visibilidad = (VISIBILIDADES_ASCIINEMA as readonly unknown[]).includes(o.visibilidad)
      ? (o.visibilidad as VisibilidadAsciinema)
      : 'unlisted';
    const titulo =
      // eslint-disable-next-line no-control-regex -- se buscan o rechazan justamente los caracteres de control.
      typeof o.titulo === 'string' && !/[\u0000-\u001f\u007f]/.test(o.titulo)
        ? o.titulo.slice(0, 200)
        : null;
    const contenido = await this.leerArchivoCast(ruta);
    leerCast(contenido);
    const r = await subirAsciinema({
      servidor,
      idInstalacion,
      contenido,
      nombreArchivo: path.basename(ruta),
      titulo,
      visibilidad,
      version,
      ...(this.d.fetch ? { fetch: this.d.fetch } : {}),
    });
    // Si es una de «Mis grabaciones», su enlace queda a mano en la lista.
    await this.grabaciones.anotarEnlace(ruta, { url: r.url, visibilidad }).catch(() => undefined);
    return r;
  }
}

function datosDe(e: ErrorWolf): Record<string, string | number> | undefined {
  return datosPermitidos(e.codigo, e.datos);
}
