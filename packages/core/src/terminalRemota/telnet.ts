/**
 * Cliente Telnet sencillo. Telnet NO cifra nada (ni la contraseña): la interfaz lo avisa siempre.
 * Uso típico: probar si un puerto responde o hablar con un equipo antiguo en una red de confianza.
 *
 * Negociación mínima de opciones (RFC 854/855): se acepta que el servidor haga ECHO y SGA, se
 * ofrece SGA y el tamaño de la ventana (NAWS, RFC 1073) y se rechaza todo lo demás. Cada opción
 * se contesta una sola vez por estado para no entrar en bucles de negociación.
 *
 * Eco (RFC 857): por omisión ningún lado hace eco por la red, así que lo que se escribe lo muestra
 * la propia terminal (eco local). Si el servidor anuncia WILL ECHO, el eco pasa a ser suyo y el
 * local se apaga: es como un servidor oculta una contraseña (asume el eco y no la devuelve). Con
 * WONT ECHO vuelve el eco local. Nunca se ofrece hacer eco hacia el servidor (DO ECHO → WONT).
 */
import { connect, type Socket } from 'node:net';

export const IAC = 255;
export const DONT = 254;
export const DO = 253;
export const WONT = 252;
export const WILL = 251;
export const SB = 250;
export const SE = 240;
export const OPC_ECHO = 1;
export const OPC_SGA = 3;
export const OPC_NAWS = 31;

/** Tope de una subnegociación (las que se reciben se descartan). */
const MAX_SB = 1024;

/**
 * Máquina de estados del protocolo: separa los datos de los comandos IAC y prepara las
 * respuestas. Pura (sin sockets): la prueban las pruebas byte a byte.
 */
export class NegociadorTelnet {
  private estado: 'datos' | 'iac' | 'opcion' | 'sb' | 'sb-iac' = 'datos';
  private verbo = 0;
  private sb = 0;
  /** Opciones que el servidor hace (WILL aceptado) y las que hacemos nosotros (DO aceptado). */
  private readonly remotas = new Set<number>();
  private readonly locales = new Set<number>();
  /**
   * Opciones ya rechazadas (DONT o WONT enviado): no se vuelve a contestar lo mismo aunque el
   * servidor insista (RFC 1143), así no hay bucles de negociación.
   */
  private readonly rechazadasRemotas = new Set<number>();
  private readonly rechazadasLocales = new Set<number>();
  private columnas: number;
  private filas: number;

  constructor(columnas: number, filas: number) {
    this.columnas = columnas;
    this.filas = filas;
  }

  /** ¿El servidor hace eco? (si no, el que escribe no ve lo que teclea). */
  get ecoRemoto(): boolean {
    return this.remotas.has(OPC_ECHO);
  }

  get nawsActivo(): boolean {
    return this.locales.has(OPC_NAWS);
  }

  /** Separa los datos de los comandos y devuelve lo que hay que contestar. */
  recibir(trozo: Uint8Array): { datos: Buffer; respuesta: Buffer } {
    const datos: number[] = [];
    const respuesta: number[] = [];
    for (const b of trozo) {
      switch (this.estado) {
        case 'datos':
          if (b === IAC) this.estado = 'iac';
          else datos.push(b);
          break;
        case 'iac':
          if (b === IAC) {
            datos.push(IAC);
            this.estado = 'datos';
          } else if (b === WILL || b === WONT || b === DO || b === DONT) {
            this.verbo = b;
            this.estado = 'opcion';
          } else if (b === SB) {
            this.sb = 0;
            this.estado = 'sb';
          } else this.estado = 'datos'; // NOP, GA, AYT…: se ignoran.
          break;
        case 'opcion':
          respuesta.push(...this.opcion(this.verbo, b));
          this.estado = 'datos';
          break;
        case 'sb':
          if (b === IAC) this.estado = 'sb-iac';
          else if (++this.sb > MAX_SB) this.estado = 'datos';
          break;
        case 'sb-iac':
          this.estado = b === SE ? 'datos' : 'sb';
          break;
      }
    }
    return { datos: Buffer.from(datos), respuesta: Buffer.from(respuesta) };
  }

  private opcion(verbo: number, op: number): number[] {
    if (verbo === WILL) {
      if (op === OPC_ECHO || op === OPC_SGA) {
        if (this.remotas.has(op)) return [];
        this.remotas.add(op);
        return [IAC, DO, op];
      }
      if (this.rechazadasRemotas.has(op)) return [];
      this.rechazadasRemotas.add(op);
      return [IAC, DONT, op];
    }
    if (verbo === WONT) {
      if (!this.remotas.has(op)) return [];
      this.remotas.delete(op);
      this.rechazadasRemotas.add(op);
      return [IAC, DONT, op];
    }
    if (verbo === DO) {
      if (op === OPC_SGA || op === OPC_NAWS) {
        const ya = this.locales.has(op);
        this.locales.add(op);
        const r = ya ? [] : [IAC, WILL, op];
        return op === OPC_NAWS ? [...r, ...this.naws()] : r;
      }
      if (this.rechazadasLocales.has(op)) return [];
      this.rechazadasLocales.add(op);
      return [IAC, WONT, op];
    }
    // DONT
    if (!this.locales.has(op)) return [];
    this.locales.delete(op);
    this.rechazadasLocales.add(op);
    return [IAC, WONT, op];
  }

  /** Subnegociación NAWS con el tamaño actual (los 0xFF van duplicados). */
  private naws(): number[] {
    const b = [
      (this.columnas >> 8) & 0xff,
      this.columnas & 0xff,
      (this.filas >> 8) & 0xff,
      this.filas & 0xff,
    ].flatMap((x) => (x === IAC ? [IAC, IAC] : [x]));
    return [IAC, SB, OPC_NAWS, ...b, IAC, SE];
  }

  /** Nuevo tamaño: lo que hay que mandar (vacío si el servidor no pidió NAWS). */
  redimensionar(columnas: number, filas: number): Buffer {
    this.columnas = columnas;
    this.filas = filas;
    return Buffer.from(this.nawsActivo ? this.naws() : []);
  }
}

const ESC = 27;
const DEL = 127;
const BS = 8;
const CR = 13;
const LF = 10;

/**
 * Eco local: qué hay que pintar de lo que la persona escribe cuando el servidor no hace eco.
 * Texto tal cual; Intro baja de línea; Retroceso borra solo lo que este eco pintó en la línea
 * (nunca texto del servidor); las teclas de control y las secuencias de escape (flechas, F1…,
 * pegado entre corchetes) no se pintan. Pura: no sabe de sockets.
 */
export class EcoLocalTelnet {
  /** Caracteres que el eco lleva pintados en la línea actual (lo que Retroceso puede borrar). */
  private pintados = 0;
  private escape: 'no' | 'inicio' | 'csi' | 'ss3' = 'no';
  private trasCr = false;

  /** El servidor escribió algo: lo que haya en la línea ya no es (solo) del eco. */
  reiniciar(): void {
    this.pintados = 0;
  }

  de(texto: string): string {
    let salida = '';
    for (const ch of texto) {
      const c = ch.codePointAt(0)!;
      const eraCr = this.trasCr;
      this.trasCr = false;
      if (this.escape === 'inicio') {
        this.escape = ch === '[' ? 'csi' : ch === 'O' ? 'ss3' : 'no';
      } else if (this.escape === 'csi') {
        // Parámetros e intermedios (0x20–0x3F) hasta el byte final (0x40–0x7E).
        if (c < 0x20 || c > 0x3f) this.escape = 'no';
      } else if (this.escape === 'ss3') {
        this.escape = 'no';
      } else if (c === ESC) {
        this.escape = 'inicio';
      } else if (c === CR || c === LF) {
        // CR LF es un solo Intro.
        if (!(c === LF && eraCr)) salida += '\r\n';
        this.trasCr = c === CR;
        this.pintados = 0;
      } else if (c === DEL || c === BS) {
        if (this.pintados > 0) {
          this.pintados--;
          salida += '\b \b';
        }
      } else if (c >= 0x20 && !(c >= 0x80 && c <= 0x9f)) {
        salida += ch;
        this.pintados++;
      }
    }
    return salida;
  }
}

/**
 * Prepara lo que escribe la persona: los 0xFF van duplicados (IAC IAC) y un Intro suelto (CR)
 * viaja como CR LF, el fin de línea de Telnet.
 */
export function escaparSalida(texto: string): Buffer {
  const bytes = Buffer.from(texto.replace(/\r(?!\n)/g, '\r\n'), 'utf8');
  const res: number[] = [];
  for (const b of bytes) {
    res.push(b);
    if (b === IAC) res.push(IAC);
  }
  return Buffer.from(res);
}

export interface ConexionTelnet {
  escribir(texto: string): void;
  redimensionar(columnas: number, filas: number): void;
  cerrar(): void;
  pausar(): void;
  reanudar(): void;
}

export interface OpcionesTelnet {
  host: string;
  puerto: number;
  columnas: number;
  filas: number;
  plazoMs: number;
  alConectar(): void;
  alDatos(b: Buffer): void;
  /**
   * Eco local (RFC 857): texto que hay que pintar porque el servidor no hace eco. No viene del
   * servidor: quien lo recibe decide si lo guarda (una grabación no debe llevarlo sin permiso).
   */
  alEco?(texto: string): void;
  /** El eco cambió de lado: `true` si ahora lo hace la terminal, `false` si lo asumió el servidor. */
  alCambiarEco?(local: boolean): void;
  /** Se llama una sola vez: sin error al cerrarse normal, con el error si falló. */
  alCerrar(error?: Error): void;
}

export function conectarTelnet(o: OpcionesTelnet): ConexionTelnet {
  const neg = new NegociadorTelnet(o.columnas, o.filas);
  const eco = new EcoLocalTelnet();
  let ecoLocal = true;
  let cerrado = false;
  let conectado = false;
  const socket: Socket = connect({ host: o.host, port: o.puerto });
  const plazo = setTimeout(() => {
    const e = Object.assign(new Error('plazo de conexión'), { code: 'ETIMEDOUT' });
    terminar(e);
  }, o.plazoMs);

  const terminar = (error?: Error): void => {
    if (cerrado) return;
    cerrado = true;
    clearTimeout(plazo);
    socket.destroy();
    o.alCerrar(error);
  };

  socket.setNoDelay(true);
  socket.on('connect', () => {
    clearTimeout(plazo);
    conectado = true;
    o.alConectar();
  });
  socket.on('data', (trozo: Buffer) => {
    const { datos, respuesta } = neg.recibir(trozo);
    if (respuesta.length) socket.write(respuesta);
    if (datos.length) {
      eco.reiniciar();
      o.alDatos(datos);
    }
    if (ecoLocal === neg.ecoRemoto) {
      ecoLocal = !neg.ecoRemoto;
      eco.reiniciar();
      o.alCambiarEco?.(ecoLocal);
    }
  });
  socket.on('error', (e) => terminar(e));
  socket.on('close', () => terminar());

  return {
    escribir(texto) {
      if (cerrado || !conectado) return;
      // Solo si el servidor NO asumió el eco: con WILL ECHO vigente no se pinta nada de lo escrito.
      if (!neg.ecoRemoto) {
        const visible = eco.de(texto);
        if (visible) o.alEco?.(visible);
      }
      socket.write(escaparSalida(texto));
    },
    redimensionar(columnas, filas) {
      const b = neg.redimensionar(columnas, filas);
      if (!cerrado && conectado && b.length) socket.write(b);
    },
    pausar() {
      if (!cerrado) socket.pause();
    },
    reanudar() {
      if (!cerrado) socket.resume();
    },
    cerrar() {
      if (cerrado) return;
      socket.end();
      // Si el otro lado no cierra, se corta a los 2 s.
      setTimeout(() => terminar(), 2000).unref();
    },
  };
}
