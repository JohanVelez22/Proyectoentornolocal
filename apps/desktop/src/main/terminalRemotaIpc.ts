/**
 * IPC de la terminal remota (SSH y Telnet). Cada ruta valida sus argumentos; los secretos (la
 * contraseña, la frase de paso, el install-id de asciinema) nunca vuelven al renderer:
 *  - la contraseña recordada solo se guarda si la persona lo pide (`recordar`), cifrada en
 *    `AlmacenSecretos` (`ssh:<id del host>`), y se lee aquí para conectar;
 *  - la frase de paso se usa en esta llamada y se olvida;
 *  - el install-id de asciinema se genera aquí la primera vez y solo sale en la cabecera de la
 *    subida o en la URL de vinculación que se abre en el navegador del sistema.
 * Las rutas de archivos salen de diálogos (`RutasElegidas`) o, la clave, de un host guardado.
 */
import { randomUUID } from 'node:crypto';
import {
  AGENTES_SSH,
  ID_HOST,
  ID_SESION,
  LIMITES_TERMINAL,
  METODOS_AUTH_SSH,
  PROTOCOLOS_TERMINAL,
  urlVincularAsciinema,
  type HostGuardado,
  type Nucleo,
  type OpcionesConexionTerminal,
} from '@pel/core';
import type { AlmacenSecretos } from './secretos';
import type { RutasElegidas } from './validacion';

/** Lo que usan estas rutas del contexto del IPC. */
export interface ContextoTerminalRemota {
  elegidas: RutasElegidas;
  secretos: Pick<AlmacenSecretos, 'guardar' | 'leer' | 'borrar' | 'hay' | 'disponible'>;
  elegirArchivo(extensiones?: string[]): Promise<string | null>;
  guardarArchivo(nombreSugerido?: string, extensiones?: string[]): Promise<string | null>;
  abrirUrl(url: string): Promise<void>;
  version(): Promise<string>;
}

type Manejador = (n: Nucleo, s: ContextoTerminalRemota, ...args: unknown[]) => unknown;

const invalido = (nombre: string): Error => new Error(`Argumento no válido: ${nombre}`);

function idSesion(v: unknown): string {
  if (typeof v !== 'string' || !ID_SESION.test(v)) throw invalido('sesión');
  return v;
}

function idHost(v: unknown): string {
  if (typeof v !== 'string' || !ID_HOST.test(v)) throw invalido('host guardado');
  return v;
}

function texto(v: unknown, max: number, nombre: string): string {
  if (typeof v !== 'string' || v.length > max) throw invalido(nombre);
  return v;
}

function textoOpcional(v: unknown, max: number, nombre: string): string | null {
  return v === undefined || v === null || v === '' ? null : texto(v, max, nombre);
}

function entero(v: unknown, min: number, max: number, nombre: string): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) throw invalido(nombre);
  return v;
}

function de<T extends string>(v: unknown, lista: readonly T[], nombre: string): T {
  if (!(lista as readonly unknown[]).includes(v)) throw invalido(nombre);
  return v as T;
}

function confirmado(v: unknown): true {
  if (v !== true) throw invalido('confirmación');
  return true;
}

function objeto(v: unknown, nombre: string): Record<string, unknown> {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) throw invalido(nombre);
  return v as Record<string, unknown>;
}

/** Ruta de un archivo elegido en un diálogo de esta sesión (para abrir o el que se guardó). */
function rutaElegida(s: ContextoTerminalRemota, v: unknown): string {
  return s.elegidas.exigirAlguno(v, 'archivo', ['abrir', 'guardar']);
}

/** Host guardado de la configuración (sin secretos), sin su id. */
function entradaHost(v: unknown): Omit<HostGuardado, 'id'> & { id: string | null } {
  const o = objeto(v, 'host');
  const protocolo = de(o['protocolo'], PROTOCOLOS_TERMINAL, 'protocolo');
  return {
    id: o['id'] === undefined || o['id'] === null ? null : idHost(o['id']),
    nombre: texto(o['nombre'], 64, 'nombre'),
    protocolo,
    host: texto(o['host'], 255, 'servidor'),
    puerto: entero(o['puerto'], 1, 65535, 'puerto'),
    usuario: textoOpcional(o['usuario'], 64, 'usuario'),
    auth: de(o['auth'] ?? 'contrasena', METODOS_AUTH_SSH, 'autenticación'),
    rutaClave: textoOpcional(o['rutaClave'], 1024, 'clave'),
    agente: de(o['agente'] ?? 'openssh', AGENTES_SSH, 'agente'),
    recordarContrasena: o['recordarContrasena'] === true,
    keepalive: o['keepalive'] !== false,
  };
}

/** Lo que manda la ventana para conectar; la clave privada solo de un diálogo o del host. */
async function opcionesConexion(
  n: Nucleo,
  s: ContextoTerminalRemota,
  v: unknown,
): Promise<OpcionesConexionTerminal> {
  const o = objeto(v, 'conexión');
  const hostId = o['hostId'] === undefined || o['hostId'] === null ? null : idHost(o['hostId']);
  const rutaClave = textoOpcional(o['rutaClave'], 1024, 'clave');
  if (rutaClave && !s.elegidas.tiene(rutaClave, 'abrir')) {
    const h = hostId ? await n.terminalRemota.host(hostId) : null;
    if (!h || h.rutaClave !== rutaClave) throw new Error('Elija el archivo desde el diálogo');
  }
  return {
    protocolo: de(o['protocolo'], PROTOCOLOS_TERMINAL, 'protocolo'),
    host: texto(o['host'], 255, 'servidor'),
    puerto: entero(o['puerto'], 1, 65535, 'puerto'),
    usuario: textoOpcional(o['usuario'], 64, 'usuario'),
    auth: de(o['auth'] ?? 'contrasena', METODOS_AUTH_SSH, 'autenticación'),
    rutaClave,
    agente: de(o['agente'] ?? 'openssh', AGENTES_SSH, 'agente'),
    keepalive: o['keepalive'] !== false,
    columnas: entero(
      o['columnas'],
      LIMITES_TERMINAL.columnas.min,
      LIMITES_TERMINAL.columnas.max,
      'columnas',
    ),
    filas: entero(o['filas'], LIMITES_TERMINAL.filas.min, LIMITES_TERMINAL.filas.max, 'filas'),
    hostId,
  };
}

/** install-id de asciinema: se genera una sola vez y vive cifrado en el almacén de secretos. */
async function idInstalacion(s: ContextoTerminalRemota): Promise<string> {
  const previo = await s.secretos.leer('asciinema');
  if (previo) return previo;
  const nuevo = randomUUID();
  await s.secretos.guardar('asciinema', nuevo);
  return nuevo;
}

export const MANEJADORES_TERMINAL_REMOTA = {
  'terminalRemota.hosts': (n) => n.terminalRemota.hosts(),
  'terminalRemota.guardarHost': (n, _s, h) => n.terminalRemota.guardarHost(entradaHost(h)),
  'terminalRemota.borrarHost': async (n, s, id, conf) => {
    const host = idHost(id);
    await n.terminalRemota.borrarHost(host, confirmado(conf));
    // La contraseña recordada (si la había) se va con el host.
    if (s.secretos.hay(`ssh:${host}`)) await s.secretos.borrar(`ssh:${host}`);
  },
  'terminalRemota.sesionesPutty': (n) => n.terminalRemota.sesionesPutty(),
  'terminalRemota.elegirClave': async (_n, s) => s.elegidas.registrar(await s.elegirArchivo()),
  'terminalRemota.conectar': async (n, s, o, sec) => {
    const op = await opcionesConexion(n, s, o);
    const se = sec === undefined ? {} : objeto(sec, 'secretos');
    let contrasena = textoOpcional(se['contrasena'], 4096, 'contraseña');
    const frase = textoOpcional(se['frase'], 1024, 'frase');
    if (!contrasena && se['usarGuardada'] === true && op.hostId) {
      contrasena = s.secretos.hay(`ssh:${op.hostId}`)
        ? await s.secretos.leer(`ssh:${op.hostId}`)
        : null;
    }
    const r = await n.terminalRemota.conectar(op, { contrasena, frase });
    // Solo si la persona lo pidió, y sin tocar config.json: la contraseña va cifrada al almacén.
    if (se['recordar'] === true && op.hostId && contrasena && s.secretos.disponible()) {
      await s.secretos.guardar(`ssh:${op.hostId}`, contrasena);
      const h = await n.terminalRemota.host(op.hostId);
      if (!h.recordarContrasena) {
        await n.terminalRemota.guardarHost({ ...h, recordarContrasena: true });
      }
    }
    return r;
  },
  'terminalRemota.hayContrasena': (_n, s, id) => s.secretos.hay(`ssh:${idHost(id)}`),
  'terminalRemota.olvidarContrasena': async (n, s, id) => {
    const host = idHost(id);
    await s.secretos.borrar(`ssh:${host}`);
    const h = (await n.terminalRemota.hosts()).find((x) => x.id === host);
    if (h?.recordarContrasena) {
      await n.terminalRemota.guardarHost({ ...h, recordarContrasena: false });
    }
  },
  'terminalRemota.escribir': (n, _s, id, datos) =>
    n.terminalRemota.escribir(idSesion(id), texto(datos, LIMITES_TERMINAL.bytesEscritura, 'datos')),
  'terminalRemota.redimensionar': (n, _s, id, c, f) =>
    n.terminalRemota.redimensionar(idSesion(id), c, f),
  'terminalRemota.cerrar': (n, _s, id) => n.terminalRemota.cerrar(idSesion(id)),
  'terminalRemota.confirmarHuella': (n, _s, id, aceptar) =>
    n.terminalRemota.confirmarHuella(idSesion(id), aceptar === true),
  'terminalRemota.huellas': (n) => n.terminalRemota.listarHuellas(),
  'terminalRemota.olvidarHuella': (n, _s, host, puerto, conf) =>
    n.terminalRemota.olvidarHuella(
      texto(host, 255, 'servidor'),
      entero(puerto, 1, 65535, 'puerto'),
      confirmado(conf),
    ),
  'terminalRemota.iniciarGrabacion': (n, _s, id, entrada) =>
    n.terminalRemota.iniciarGrabacion(idSesion(id), { entrada: entrada === true }),
  'terminalRemota.detenerGrabacion': (n, _s, id) => n.terminalRemota.detenerGrabacion(idSesion(id)),
  'terminalRemota.guardarGrabacion': async (n, s, id, nombre) => {
    const sesion = idSesion(id);
    const sugerido = textoOpcional(nombre, 120, 'nombre') ?? 'sesion.cast';
    const destino = s.elegidas.registrar(
      await s.guardarArchivo(sugerido.replace(/[\\/:*?"<>|]/g, '_'), ['cast']),
      'guardar',
    );
    if (!destino) return null;
    const r = await n.terminalRemota.guardarGrabacion(sesion, destino);
    // La ruta final (puede ser «nombre (1).cast») sirve luego para reproducirla o subirla.
    s.elegidas.registrar(r.ruta, 'guardar');
    return r;
  },
  'terminalRemota.descartarGrabacion': (n, _s, id) =>
    n.terminalRemota.descartarGrabacion(idSesion(id)),
  'terminalRemota.elegirCast': async (_n, s) =>
    s.elegidas.registrar(await s.elegirArchivo(['cast'])),
  'terminalRemota.abrirCast': (n, s, ruta) => n.terminalRemota.abrirCast(rutaElegida(s, ruta)),
  'terminalRemota.revisarCast': (n, s, ruta) => n.terminalRemota.revisarCast(rutaElegida(s, ruta)),
  'terminalRemota.servidorAsciinema': (n) => n.terminalRemota.servidorAsciinema(),
  'terminalRemota.guardarServidorAsciinema': (n, _s, v) =>
    n.terminalRemota.guardarServidorAsciinema(texto(v, 200, 'servidor')),
  'terminalRemota.subirAsciinema': async (n, s, ruta, o, conf) => {
    confirmado(conf);
    const archivo = rutaElegida(s, ruta);
    const op = objeto(o, 'opciones');
    if (!s.secretos.disponible()) throw new Error('El cifrado del sistema no está disponible.');
    return n.terminalRemota.subirAsciinema(
      archivo,
      {
        titulo: textoOpcional(op['titulo'], 200, 'título'),
        visibilidad: op['visibilidad'],
        servidor: textoOpcional(op['servidor'], 200, 'servidor') ?? undefined,
      },
      await idInstalacion(s),
      true,
      await s.version(),
    );
  },
  /** Abre `{servidor}/connect/{install-id}` en el navegador del sistema (solo al pedirlo). */
  'terminalRemota.vincularAsciinema': async (n, s, servidor, conf) => {
    confirmado(conf);
    const srv =
      textoOpcional(servidor, 200, 'servidor') ?? (await n.terminalRemota.servidorAsciinema());
    if (!s.secretos.disponible()) throw new Error('El cifrado del sistema no está disponible.');
    await s.abrirUrl(urlVincularAsciinema(srv, await idInstalacion(s)));
  },
} satisfies Record<string, Manejador>;
