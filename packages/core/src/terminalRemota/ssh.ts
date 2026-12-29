/**
 * Conexión SSH (con `ssh2`, en el proceso principal; el renderer nunca la ve). Lo que importa:
 *  - la huella del servidor se verifica SIEMPRE antes de autenticarse (`verificarHuella` decide:
 *    conocida e igual, nueva y confirmada por la persona, o cambiada → se rechaza);
 *  - las credenciales (contraseña, clave descifrada, frase) viven solo en esta conexión;
 *  - los errores salen como `ErrorWolf` con código del catálogo y sin la causa en bruto.
 */
import ssh2, { type ClientChannel, type ConnectConfig, type SFTPWrapper } from 'ssh2';
import { ErrorWolf } from '../errores';
import { huellaSha256 } from './huellas';
import { LIMITES_TERMINAL, type HuellaServidor } from './tipos';

const { Client, utils } = ssh2;

export type AuthSsh =
  | { tipo: 'contrasena'; contrasena: string }
  | { tipo: 'clave'; clave: Buffer; frase?: string | null }
  | { tipo: 'agente'; agente: string };

/** Resultado de la verificación: aceptar, o rechazar con el error que la explica. */
export type VeredictoHuella = { aceptar: true } | { aceptar: false; error: ErrorWolf };

export interface OpcionesSsh {
  host: string;
  puerto: number;
  usuario: string;
  auth: AuthSsh;
  columnas: number;
  filas: number;
  keepalive: boolean;
  plazoConexionMs?: number;
  plazoAutenticacionMs?: number;
  verificarHuella(h: HuellaServidor): Promise<VeredictoHuella>;
  alAutenticando(): void;
  alConectar(): void;
  alDatos(b: Buffer): void;
  alCerrar(error?: ErrorWolf): void;
}

export interface ConexionSsh {
  escribir(texto: string): void;
  redimensionar(columnas: number, filas: number): void;
  cerrar(): void;
  pausar(): void;
  reanudar(): void;
  /** Archivos del servidor por esta misma conexión (se abre una vez). */
  sftp(): Promise<SFTPWrapper>;
}

/** Algoritmo de una clave pública en formato SSH (`ssh-ed25519`, `rsa-sha2-512`…). */
export function algoritmoDeClave(clave: Buffer): string {
  if (clave.length < 8) return 'desconocido';
  const n = clave.readUInt32BE(0);
  if (n < 1 || n > 64 || 4 + n > clave.length) return 'desconocido';
  const t = clave.toString('latin1', 4, 4 + n);
  return /^[a-z0-9@._-]+$/i.test(t) ? t : 'desconocido';
}

/**
 * Comprueba la clave privada antes de conectar: si está cifrada y no hay frase, pide la frase
 * (`ssh.frase_requerida`); si la frase no sirve, `ssh.frase_incorrecta`; si no es una clave,
 * `ssh.clave_ilegible`. Nunca repite la clave ni la frase en el error.
 */
export function comprobarClavePrivada(clave: Buffer, frase?: string | null): void {
  let r: unknown;
  try {
    r = utils.parseKey(clave, frase ?? undefined);
  } catch {
    r = new Error('ilegible');
  }
  const e = Array.isArray(r) ? null : r instanceof Error ? r : null;
  if (!e) {
    const k = (Array.isArray(r) ? r[0] : r) as { isPrivateKey?: () => boolean } | undefined;
    if (!k || (typeof k.isPrivateKey === 'function' && !k.isPrivateKey())) {
      throw new ErrorWolf('ssh.clave_ilegible', 'El archivo no es una clave privada válida.');
    }
    return;
  }
  const m = e.message;
  if (!frase && /passphrase|encrypted/i.test(m)) {
    throw new ErrorWolf(
      'ssh.frase_requerida',
      'La clave privada está protegida con una frase de paso.',
    );
  }
  if (frase && /passphrase|decrypt|bad|integrity|unable/i.test(m)) {
    throw new ErrorWolf('ssh.frase_incorrecta', 'La frase de paso no es correcta.');
  }
  throw new ErrorWolf('ssh.clave_ilegible', 'El archivo no es una clave privada válida.');
}

/** Traduce un error de red o de ssh2 a uno del catálogo (sin la causa en el mensaje). */
export function errorDeConexion(e: unknown): ErrorWolf {
  if (e instanceof ErrorWolf) return e;
  const err = e as { code?: unknown; level?: unknown; message?: unknown };
  const code = typeof err.code === 'string' ? err.code : '';
  const nivel = typeof err.level === 'string' ? err.level : '';
  const msg = typeof err.message === 'string' ? err.message : '';
  if (code === 'ECONNREFUSED')
    return new ErrorWolf('terminal.conexion_rechazada', 'El servidor rechazó la conexión.');
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN')
    return new ErrorWolf('terminal.host_desconocido', 'No se encontró ese servidor (DNS).');
  if (code === 'ETIMEDOUT' || nivel === 'client-timeout' || /timed out/i.test(msg))
    return new ErrorWolf('terminal.plazo', 'El servidor no respondió a tiempo.');
  if (nivel === 'client-authentication')
    return new ErrorWolf('ssh.autenticacion_fallo', 'El servidor no aceptó las credenciales.');
  if (nivel === 'agent' || /agent/i.test(msg))
    return new ErrorWolf('ssh.agente_no_disponible', 'No se pudo usar el agente SSH.');
  if (code === 'ECONNRESET' || code === 'EPIPE')
    return new ErrorWolf('terminal.conexion_cortada', 'La conexión se cortó.');
  return new ErrorWolf('terminal.red', 'No se pudo conectar con el servidor.');
}

export function conectarSsh(o: OpcionesSsh): ConexionSsh {
  const cliente = new Client();
  let canal: ClientChannel | null = null;
  let archivos: Promise<SFTPWrapper> | null = null;
  let cerrado = false;
  /** Motivo propio del cierre (huella, plazo…): manda sobre el error genérico de ssh2. */
  let motivo: ErrorWolf | null = null;
  const plazoConexion = o.plazoConexionMs ?? LIMITES_TERMINAL.plazoConexionMs;
  const plazoAuth = o.plazoAutenticacionMs ?? LIMITES_TERMINAL.plazoAutenticacionMs;

  let temporizador: NodeJS.Timeout | null = setTimeout(() => {
    motivo = new ErrorWolf('terminal.plazo', 'El servidor no respondió a tiempo.');
    terminar(motivo);
  }, plazoConexion);
  const plazo = (ms: number | null): void => {
    if (temporizador) clearTimeout(temporizador);
    temporizador = null;
    if (ms === null) return;
    temporizador = setTimeout(() => {
      motivo = new ErrorWolf('terminal.plazo', 'El servidor no respondió a tiempo.');
      terminar(motivo);
    }, ms);
  };

  const terminar = (error?: ErrorWolf): void => {
    if (cerrado) return;
    cerrado = true;
    plazo(null);
    try {
      // Con un error se corta el socket ya (un servidor mudo no contestaría al cierre ordenado).
      if (error) cliente.destroy();
      else cliente.end();
    } catch {
      // ya cerrado
    }
    o.alCerrar(error);
  };

  const config: ConnectConfig = {
    host: o.host,
    port: o.puerto,
    username: o.usuario,
    // El plazo lo llevan los temporizadores propios (la confirmación de la huella espera a la
    // persona); este es solo un respaldo.
    readyTimeout: plazoConexion + LIMITES_TERMINAL.plazoHuellaMs + plazoAuth,
    keepaliveInterval: o.keepalive ? LIMITES_TERMINAL.keepaliveMs : 0,
    keepaliveCountMax: LIMITES_TERMINAL.keepaliveFallos,
    hostVerifier: (clave: Buffer, verificar: (ok: boolean) => void) => {
      // Mientras la persona decide no corre el plazo de conexión.
      plazo(null);
      const h: HuellaServidor = {
        host: o.host,
        puerto: o.puerto,
        algoritmo: algoritmoDeClave(clave),
        huella: huellaSha256(clave),
      };
      o.verificarHuella(h).then(
        (v) => {
          if (cerrado) return verificar(false);
          if (!v.aceptar) {
            motivo = v.error;
            return verificar(false);
          }
          plazo(plazoAuth);
          o.alAutenticando();
          verificar(true);
        },
        () => {
          motivo = new ErrorWolf('ssh.huella_rechazada', 'No se aceptó la huella del servidor.');
          verificar(false);
        },
      );
    },
  };
  if (o.auth.tipo === 'contrasena') {
    config.password = o.auth.contrasena;
    config.tryKeyboard = true;
  } else if (o.auth.tipo === 'clave') {
    config.privateKey = o.auth.clave;
    if (o.auth.frase) config.passphrase = o.auth.frase;
  } else {
    config.agent = o.auth.agente;
  }

  // La credencial vive solo hasta autenticarse: después se borran todas las referencias.
  let auth: AuthSsh | null = o.auth;
  const olvidarCredenciales = (): void => {
    auth = null;
    for (const c of [config, (cliente as unknown as { config?: Record<string, unknown> }).config]) {
      if (!c) continue;
      for (const k of ['password', 'privateKey', 'passphrase']) {
        if (k in c) (c as Record<string, unknown>)[k] = undefined;
      }
    }
  };

  let respuestasTeclado = 0;
  cliente.on('keyboard-interactive', (_n, _i, _l, preguntas, terminarTeclado) => {
    // Solo una vez, solo con la contraseña y solo si es exactamente UNA pregunta sin eco (la de
    // la contraseña): nunca se contesta con ella a otra cosa (un código, un «¿seguro?»…).
    const a = auth;
    if (
      a?.tipo === 'contrasena' &&
      respuestasTeclado++ === 0 &&
      preguntas.length === 1 &&
      preguntas[0]?.echo !== true
    ) {
      terminarTeclado([a.contrasena]);
    } else terminarTeclado([]);
  });

  cliente.on('ready', () => {
    olvidarCredenciales();
    plazo(plazoConexion);
    cliente.shell({ term: 'xterm-256color', cols: o.columnas, rows: o.filas }, (err, stream) => {
      plazo(null);
      if (err || cerrado) {
        terminar(new ErrorWolf('ssh.shell_fallo', 'El servidor no abrió una sesión de terminal.'));
        return;
      }
      canal = stream;
      stream.on('data', (b: Buffer) => o.alDatos(b));
      stream.stderr.on('data', (b: Buffer) => o.alDatos(b));
      stream.on('close', () => terminar());
      o.alConectar();
    });
  });
  cliente.on('error', (e) => {
    olvidarCredenciales();
    terminar(motivo ?? errorDeConexion(e));
  });
  cliente.on('close', () => {
    olvidarCredenciales();
    terminar(motivo ?? undefined);
  });

  try {
    cliente.connect(config);
  } catch (e) {
    queueMicrotask(() => terminar(errorDeConexion(e)));
  }

  return {
    escribir(texto) {
      if (!cerrado && canal) canal.write(texto);
    },
    redimensionar(columnas, filas) {
      if (!cerrado && canal) canal.setWindow(filas, columnas, 0, 0);
    },
    pausar() {
      if (!cerrado && canal) canal.pause();
    },
    reanudar() {
      if (!cerrado && canal) canal.resume();
    },
    sftp() {
      if (cerrado || !canal) {
        return Promise.reject(new ErrorWolf('terminal.conexion_cortada', 'La conexión se cortó.'));
      }
      archivos ??= new Promise<SFTPWrapper>((ok, no) => {
        cliente.sftp((err, s) => {
          if (err) {
            archivos = null;
            no(new ErrorWolf('sftp.no_disponible', 'El servidor no permite ver sus archivos.'));
            return;
          }
          s.on('error', () => undefined);
          s.on('close', () => (archivos = null));
          ok(s);
        });
      });
      return archivos;
    },
    cerrar() {
      if (cerrado) return;
      if (canal) canal.end();
      cliente.end();
      setTimeout(() => terminar(), 2000).unref();
    },
  };
}
