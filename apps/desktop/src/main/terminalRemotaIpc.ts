/**
 * IPC de la terminal remota (SSH y Telnet). Cada ruta valida sus argumentos; los secretos (la
 * contraseña, la frase de paso, el install-id de asciinema) nunca vuelven al renderer:
 *  - la contraseña recordada solo se guarda si la persona lo pide (`recordar`), cifrada en
 *    `AlmacenSecretos` (`ssh:<id del host>`), y se lee aquí para conectar;
 *  - la frase de paso se usa en esta llamada y se olvida;
 *  - el install-id de asciinema se genera aquí la primera vez y solo sale en la cabecera de la
 *    subida o en la URL de vinculación que se abre en el navegador del sistema.
 * Las rutas de archivos salen de diálogos (`RutasElegidas`) o, la clave, de un host guardado o de
 * la importación de PuTTY hecha aquí. La contraseña recordada de un host solo se usa (y solo se
 * guarda, tras autenticarse) contra ESE servidor, puerto, usuario y método.
 */
import { randomUUID } from 'node:crypto';
import {
  AGENTES_SSH,
  ErrorWolf,
  ID_HOST,
  ID_SESION,
  LIMITES_TERMINAL,
  METODOS_AUTH_SSH,
  PANTALLAS_ESCRITORIO,
  PROTOCOLOS_CONEXION,
  PROTOCOLOS_TERMINAL,
  idSecretoAsciinema,
  mismaIdentidad,
  rutaClaveAdmisible,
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
  elegirArchivos(): Promise<string[]>;
  guardarArchivo(nombreSugerido?: string, extensiones?: string[]): Promise<string | null>;
  abrirUrl(url: string): Promise<void>;
  version(): Promise<string>;
}

type Manejador = (n: Nucleo, s: ContextoTerminalRemota, ...args: unknown[]) => unknown;

/** Rutas de clave que vinieron de la importación de PuTTY (leídas aquí, no de la ventana). */
const rutasPutty = new Set<string>();

const claveNoElegida = (): ErrorWolf =>
  new ErrorWolf('ssh.clave_no_elegida', 'Elija el archivo de la clave privada.');
const sinCifrado = (): ErrorWolf =>
  new ErrorWolf('secretos.sin_cifrado', 'El cifrado del sistema no está disponible.');
const noCoincide = (): ErrorWolf =>
  new ErrorWolf(
    'ssh.contrasena_no_coincide',
    'La contraseña recordada es de otro servidor o usuario.',
  );

const invalido = (nombre: string): Error => new Error(`Argumento no válido: ${nombre}`);

export function idSesion(v: unknown): string {
  if (typeof v !== 'string' || !ID_SESION.test(v)) throw invalido('sesión');
  return v;
}

function idHost(v: unknown): string {
  if (typeof v !== 'string' || !ID_HOST.test(v)) throw invalido('host guardado');
  return v;
}

export function texto(v: unknown, max: number, nombre: string): string {
  if (typeof v !== 'string' || v.length > max) throw invalido(nombre);
  return v;
}

export function textoOpcional(v: unknown, max: number, nombre: string): string | null {
  return v === undefined || v === null || v === '' ? null : texto(v, max, nombre);
}

export function entero(v: unknown, min: number, max: number, nombre: string): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) throw invalido(nombre);
  return v;
}

function de<T extends string>(v: unknown, lista: readonly T[], nombre: string): T {
  if (!(lista as readonly unknown[]).includes(v)) throw invalido(nombre);
  return v as T;
}

export function confirmado(v: unknown): true {
  if (v !== true) throw invalido('confirmación');
  return true;
}

export function objeto(v: unknown, nombre: string): Record<string, unknown> {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) throw invalido(nombre);
  return v as Record<string, unknown>;
}

/**
 * Ruta de una grabación de esta sesión: la que se eligió para reproducir o la que se acaba de
 * guardar. Una ruta elegida para otra cosa (abrir o guardar otro archivo) no vale aquí.
 */
function rutaElegida(s: ContextoTerminalRemota, v: unknown): string {
  return s.elegidas.exigir(v, 'archivo', 'cast');
}

/** Host guardado de la configuración (sin secretos), sin su id. */
function entradaHost(v: unknown): Omit<HostGuardado, 'id'> & { id: string | null } {
  const o = objeto(v, 'host');
  const protocolo = de(o['protocolo'], PROTOCOLOS_CONEXION, 'protocolo');
  const grupo = textoOpcional(o['grupo'], 40, 'grupo')?.trim();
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
    ...(grupo ? { grupo } : {}),
    ...(protocolo === 'rdp'
      ? {
          pantalla: de(o['pantalla'] ?? 'completa', PANTALLAS_ESCRITORIO, 'pantalla'),
          administrar: o['administrar'] === true,
        }
      : {}),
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
  if (rutaClave && !rutaClaveAdmisible(rutaClave)) throw claveNoElegida();
  if (rutaClave && !s.elegidas.tiene(rutaClave, 'abrir')) {
    const h = hostId ? await n.terminalRemota.host(hostId) : null;
    if (!h || h.rutaClave !== rutaClave) throw claveNoElegida();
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

/**
 * install-id de asciinema: uno por servidor (un servidor no puede usar el de otro), generado la
 * primera vez y guardado cifrado en el almacén de secretos.
 */
async function idInstalacion(s: ContextoTerminalRemota, servidor: string): Promise<string> {
  if (!s.secretos.disponible()) throw sinCifrado();
  const id = idSecretoAsciinema(servidor) as `asciinema:${string}`;
  const previo = await s.secretos.leer(id);
  if (previo) return previo;
  const nuevo = randomUUID();
  await s.secretos.guardar(id, nuevo);
  return nuevo;
}

export const MANEJADORES_TERMINAL_REMOTA = {
  'terminalRemota.hosts': (n) => n.terminalRemota.hosts(),
  'terminalRemota.guardarHost': async (n, s, h) => {
    const e = entradaHost(h);
    const previo = e.id ? (await n.terminalRemota.hosts()).find((x) => x.id === e.id) : undefined;
    // La ruta de la clave nunca la inventa la ventana: diálogo, la que ya tenía o la de PuTTY.
    if (e.rutaClave) {
      const conocida =
        s.elegidas.tiene(e.rutaClave, 'abrir') ||
        previo?.rutaClave === e.rutaClave ||
        rutasPutty.has(e.rutaClave);
      if (!conocida || !rutaClaveAdmisible(e.rutaClave)) throw claveNoElegida();
    }
    // «Recordar» no lo decide la ventana: se conserva solo si el destino no cambió.
    const misma = previo !== undefined && mismaIdentidad(previo, e);
    e.recordarContrasena = misma && previo.recordarContrasena;
    const r = await n.terminalRemota.guardarHost(e);
    if (!misma && s.secretos.hay(`ssh:${r.id}`)) await s.secretos.borrar(`ssh:${r.id}`);
    return r;
  },
  'terminalRemota.borrarHost': async (n, s, id, conf) => {
    const host = idHost(id);
    await n.terminalRemota.borrarHost(host, confirmado(conf));
    // La contraseña recordada (si la había) se va con el host.
    if (s.secretos.hay(`ssh:${host}`)) await s.secretos.borrar(`ssh:${host}`);
  },
  'terminalRemota.sesionesPutty': async (n) => {
    const sesiones = await n.terminalRemota.sesionesPutty();
    for (const x of sesiones)
      if (x.rutaClave && rutaClaveAdmisible(x.rutaClave)) rutasPutty.add(x.rutaClave);
    return sesiones;
  },
  'terminalRemota.elegirClave': async (_n, s) => s.elegidas.registrar(await s.elegirArchivo()),
  'terminalRemota.conectar': async (n, s, o, sec) => {
    let op = await opcionesConexion(n, s, o);
    const se = sec === undefined ? {} : objeto(sec, 'secretos');
    let contrasena = textoOpcional(se['contrasena'], 4096, 'contraseña');
    const frase = textoOpcional(se['frase'], 1024, 'frase');
    const usar = se['usarGuardada'] === true;
    const recordar = se['recordar'] === true;
    const hostId = op.hostId ?? null;
    if (usar || recordar) {
      // La contraseña recordada es de UN host: el destino sale de ese host y lo enviado tiene
      // que coincidir (servidor, puerto, usuario, protocolo y método).
      if (!hostId) throw noCoincide();
      const h = await n.terminalRemota.host(hostId);
      const enviado = {
        protocolo: op.protocolo,
        host: op.host,
        puerto: op.puerto,
        usuario: op.usuario ?? null,
        auth: op.auth ?? 'contrasena',
      };
      if (h.protocolo !== 'ssh' || h.auth !== 'contrasena' || !mismaIdentidad(h, enviado)) {
        throw noCoincide();
      }
      op = { ...op, protocolo: h.protocolo, host: h.host, puerto: h.puerto, usuario: h.usuario };
      if (!contrasena && usar) {
        contrasena = s.secretos.hay(`ssh:${hostId}`)
          ? await s.secretos.leer(`ssh:${hostId}`)
          : null;
      }
    }
    const r = await n.terminalRemota.conectar(op, { contrasena, frase });
    // Solo si la persona lo pidió y solo cuando el servidor la ACEPTÓ (fase «conectado»).
    if (recordar && hostId && contrasena) {
      if (!s.secretos.disponible()) throw sinCifrado();
      const clave = contrasena;
      const destino = op;
      void n.terminalRemota
        .esperarConexion(r.id)
        .then(async (ok) => {
          if (!ok) return;
          const h = await n.terminalRemota.host(hostId);
          if (
            !mismaIdentidad(h, {
              protocolo: destino.protocolo,
              host: destino.host,
              puerto: destino.puerto,
              usuario: destino.usuario ?? null,
              auth: destino.auth ?? 'contrasena',
            })
          ) {
            return;
          }
          await s.secretos.guardar(`ssh:${hostId}`, clave);
          if (!h.recordarContrasena) {
            await n.terminalRemota.guardarHost({ ...h, recordarContrasena: true });
          }
        })
        .catch(() => undefined);
    }
    return r;
  },
  /**
   * Abre el Escritorio remoto del sistema. La contraseña recordada sale del almacén cifrado y solo
   * para el servidor, puerto y usuario con los que se guardó; nunca vuelve a la ventana.
   */
  'terminalRemota.abrirEscritorio': async (n, s, o, sec) => {
    const op = objeto(o, 'conexión');
    const se = sec === undefined ? {} : objeto(sec, 'secretos');
    const hostId = op['hostId'] == null ? null : idHost(op['hostId']);
    const datos = {
      protocolo: 'rdp' as const,
      auth: 'contrasena' as const,
      host: texto(op['host'], 255, 'servidor'),
      puerto: entero(op['puerto'], 1, 65535, 'puerto'),
      usuario: textoOpcional(op['usuario'], 64, 'usuario'),
      pantalla: de(op['pantalla'] ?? 'completa', PANTALLAS_ESCRITORIO, 'pantalla'),
      administrar: op['administrar'] === true,
    };
    let contrasena = textoOpcional(se['contrasena'], 1024, 'contraseña');
    const usar = se['usarGuardada'] === true;
    const recordar = se['recordar'] === true;
    let h: HostGuardado | null = null;
    if (usar || recordar) {
      if (!hostId) throw noCoincide();
      h = await n.terminalRemota.host(hostId);
      if (!mismaIdentidad(h, datos)) throw noCoincide();
      if (!contrasena && usar && s.secretos.hay(`ssh:${hostId}`)) {
        contrasena = await s.secretos.leer(`ssh:${hostId}`);
      }
    }
    if (recordar && contrasena && !s.secretos.disponible()) throw sinCifrado();
    const r = await n.terminalRemota.abrirEscritorio(datos, contrasena);
    if (recordar && h && contrasena) {
      await s.secretos.guardar(`ssh:${h.id}`, contrasena);
      if (!h.recordarContrasena) {
        await n.terminalRemota.guardarHost({ ...h, recordarContrasena: true });
      }
    }
    return r;
  },
  'terminalRemota.archivos': (n, _s, id, ruta) =>
    n.terminalRemota.listarArchivos(idSesion(id), textoOpcional(ruta, 4096, 'ruta')),
  'terminalRemota.crearCarpeta': (n, _s, id, carpeta, nombre) =>
    n.terminalRemota.crearCarpeta(
      idSesion(id),
      texto(carpeta, 4096, 'carpeta'),
      texto(nombre, 255, 'nombre'),
    ),
  'terminalRemota.renombrarArchivo': (n, _s, id, ruta, nombre) =>
    n.terminalRemota.renombrarArchivo(
      idSesion(id),
      texto(ruta, 4096, 'ruta'),
      texto(nombre, 255, 'nombre'),
    ),
  'terminalRemota.borrarArchivo': (n, _s, id, ruta, conf) =>
    n.terminalRemota.borrarArchivo(idSesion(id), texto(ruta, 4096, 'ruta'), confirmado(conf)),
  /** El destino sale de «Guardar como»; null si se cancela. */
  'terminalRemota.bajarArchivo': async (n, s, id, ruta) => {
    const sesion = idSesion(id);
    const origen = texto(ruta, 4096, 'ruta');
    const nombre = origen.split('/').pop() || 'archivo';
    // eslint-disable-next-line no-control-regex -- caracteres que Windows no admite en un nombre.
    const destino = await s.guardarArchivo(nombre.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_'));
    return destino ? n.terminalRemota.bajarArchivo(sesion, origen, destino) : null;
  },
  'terminalRemota.elegirSubida': async (_n, s) => {
    const rutas = await s.elegirArchivos();
    for (const r of rutas) s.elegidas.registrar(r, 'subir');
    return rutas;
  },
  'terminalRemota.subirArchivo': (n, s, id, local, carpeta, reemplazar) =>
    n.terminalRemota.subirArchivo(
      idSesion(id),
      s.elegidas.exigir(local, 'archivo', 'subir'),
      texto(carpeta, 4096, 'carpeta'),
      reemplazar === true,
    ),
  'terminalRemota.cancelarTransferencia': (n, _s, id) =>
    n.terminalRemota.cancelarTransferencia(idSesion(id)),
  /**
   * Copia directa entre paneles (estilo WinSCP). El núcleo valida los nombres contra la raíz de
   * cada panel y confirma el lote con un diálogo NATIVO (falla cerrado). No pasa por «Guardar como»
   * ni por la lista de archivos elegidos: la confirmación en el proceso principal es el control.
   */
  'terminalRemota.copiarARemoto': (n, _s, id, carpetaLocal, nombres, carpetaRemota) =>
    n.terminalRemota.copiarARemoto(idSesion(id), carpetaLocal, nombres, carpetaRemota),
  'terminalRemota.copiarALocal': (n, _s, id, carpetaRemota, nombres, carpetaLocal) =>
    n.terminalRemota.copiarALocal(idSesion(id), carpetaRemota, nombres, carpetaLocal),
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
    s.elegidas.registrar(r.ruta, 'cast');
    return r;
  },
  'terminalRemota.descartarGrabacion': (n, _s, id) =>
    n.terminalRemota.descartarGrabacion(idSesion(id)),
  'terminalRemota.elegirCast': async (_n, s) =>
    s.elegidas.registrar(await s.elegirArchivo(['cast']), 'cast'),
  'terminalRemota.abrirCast': (n, s, ruta) => n.terminalRemota.abrirCast(rutaElegida(s, ruta)),
  'terminalRemota.revisarCast': (n, s, ruta) => n.terminalRemota.revisarCast(rutaElegida(s, ruta)),
  'terminalRemota.servidorAsciinema': (n) => n.terminalRemota.servidorAsciinema(),
  'terminalRemota.guardarServidorAsciinema': (n, _s, v) =>
    n.terminalRemota.guardarServidorAsciinema(texto(v, 200, 'servidor')),
  'terminalRemota.subirAsciinema': async (n, s, ruta, o, conf) => {
    confirmado(conf);
    const archivo = rutaElegida(s, ruta);
    const op = objeto(o, 'opciones');
    const servidor =
      textoOpcional(op['servidor'], 200, 'servidor') ??
      (await n.terminalRemota.servidorAsciinema());
    return n.terminalRemota.subirAsciinema(
      archivo,
      {
        titulo: textoOpcional(op['titulo'], 200, 'título'),
        visibilidad: op['visibilidad'],
        servidor,
      },
      await idInstalacion(s, servidor),
      true,
      await s.version(),
    );
  },
  /** Abre `{servidor}/connect/{install-id}` en el navegador del sistema (solo al pedirlo). */
  'terminalRemota.vincularAsciinema': async (n, s, servidor, conf) => {
    confirmado(conf);
    const srv =
      textoOpcional(servidor, 200, 'servidor') ?? (await n.terminalRemota.servidorAsciinema());
    await s.abrirUrl(urlVincularAsciinema(srv, await idInstalacion(s, srv)));
  },
} satisfies Record<string, Manejador>;
