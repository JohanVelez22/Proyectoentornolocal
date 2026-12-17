import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import {
  ARCHIVOS_SUPERTONIC,
  VOCES_DISPONIBLES,
  type VozDisponible,
} from '../catalogo/fuentes/sherpa';
import { leerCabeceraWav } from './audioWav';
import { ejecutarProcesoLocal, ProcesoTerminado, type LanzarProceso } from './procesoLocal';
import { paginaAnsiDe, rutaRepresentableEnAnsi } from './rutaAnsi';

/**
 * Texto a voz con sherpa-onnx y voces neuronales de Piper, Kokoro o Supertonic, todo LOCAL: nada sale del equipo. El
 * programa y cada voz son paquetes opcionales del catálogo con huella oficial (el `digest` de
 * GitHub, ver `catalogo/fuentes/sherpa.ts`).
 *
 * Seguridad del proceso (como la mejora de imágenes):
 * - `sherpa-onnx-offline-tts.exe` se lanza por RUTA ABSOLUTA del catálogo, sin shell y con
 *   argumentos FIJOS validados: el modelo, los `tokens` y los datos de `espeak-ng` son los de la
 *   voz instalada, el WAV sale a un nombre fijo dentro de la carpeta temporal PROPIA (que es la
 *   carpeta de trabajo del proceso) y la velocidad es un número acotado;
 * - el TEXTO va como único argumento posicional: `sherpa-onnx-offline-tts` (v1.13.8 y la rama
 *   principal) no lee el texto de un archivo ni de la entrada estándar, y `--config` solo admite
 *   opciones. Va limpio: sin controles, de tamaño acotado y sin guion inicial (que se tomaría por
 *   una opción);
 * - UTF-8 de verdad: el programa recibe su línea de comandos en la página ANSI de Windows y, en
 *   Windows, comprueba si esos bytes son UTF-8 (`IsUtf8` de `offline-tts.cc`) antes de fonetizar.
 *   Así que se le pasan los BYTES UTF-8 del texto, cada uno escrito como la letra que la página
 *   ANSI convierte de vuelta en ese mismo byte (`argumentoUtf8`): el ruso, el ucraniano, el polaco
 *   o las tildes llegan intactos. Con una página de dos bytes por letra (japonés, chino, coreano)
 *   eso no es posible y el texto se limita, como antes, a lo que esa página conserva;
 * - se comprueba la integridad del programa y de la voz (toda su carpeta) antes de cada uso;
 * - tope de texto, de tiempo y de tamaño de lo que se escribe; una síntesis a la vez; cancelar mata
 *   solo ese proceso (su PID), nunca por nombre.
 */

export const LIMITES_VOZ = {
  /** Caracteres de texto por síntesis. */
  textoMax: 5000,
  velocidadMin: 0.5,
  velocidadMax: 2,
  /** Peso máximo del WAV que se devuelve. */
  wavMax: 100 * 1024 * 1024,
} as const;

/** Tope de tiempo de una síntesis. */
export const PLAZO_VOZ_MS = 3 * 60 * 1000;

const ID_VOZ_VALIDO = /^[A-Za-z0-9_-]{1,80}$/;

/** Frase de muestra de cada idioma de las voces. */
export const MUESTRAS_VOZ: Record<string, string> = {
  ru_RU:
    'Здравствуйте, я нейронный голос, который работает на вашем компьютере, ничего не отправляя в интернет.',
  uk_UA:
    'Вітаю, я нейронний голос, що працює на вашому комп’ютері, нічого не надсилаючи в інтернет.',
  pl_PL:
    'Dzień dobry, jestem głosem neuronowym, który działa na Twoim komputerze, nie wysyłając niczego do internetu.',
  es_ES: 'Hola, soy una voz neuronal que funciona en su equipo, sin enviar nada a internet.',
  es_MX: 'Hola, soy una voz neuronal que funciona en su computadora, sin enviar nada a internet.',
  es_AR: 'Hola, soy una voz neuronal que funciona en tu computadora, sin enviar nada a internet.',
  en_US: 'Hello, I am a neural voice running on your computer, without sending anything online.',
  en_GB: 'Hello, I am a neural voice running on your computer, without sending anything online.',
  pt_BR:
    'Olá, eu sou uma voz neural que funciona no seu computador, sem enviar nada para a internet.',
  pt_PT:
    'Olá, eu sou uma voz neural que funciona no seu computador, sem enviar nada para a internet.',
  fr_FR:
    'Bonjour, je suis une voix neuronale qui fonctionne sur votre ordinateur, sans rien envoyer en ligne.',
  de_DE:
    'Hallo, ich bin eine neuronale Stimme, die auf Ihrem Computer läuft, ohne etwas ins Internet zu senden.',
  it_IT:
    'Ciao, sono una voce neurale che funziona sul tuo computer, senza inviare nulla su internet.',
  nl_NL:
    'Hallo, ik ben een neurale stem die op uw computer draait, zonder iets naar internet te sturen.',
  hi_IN: 'नमस्ते, मैं एक न्यूरल आवाज़ हूँ जो आपके कंप्यूटर पर चलती है और इंटरनेट पर कुछ नहीं भेजती।',
  tr_TR: 'Merhaba, bilgisayarınızda çalışan ve internete hiçbir şey göndermeyen bir nöral sesim.',
  ja_JP:
    'こんにちは。お使いのパソコンで動くニューラル音声です。インターネットには何も送信しません。',
  ko_KR:
    '안녕하세요. 저는 이 컴퓨터에서 작동하는 신경망 음성이며 인터넷으로 아무것도 보내지 않습니다.',
  id_ID:
    'Halo, saya suara neural yang berjalan di komputer Anda, tanpa mengirim apa pun ke internet.',
  zh_CN: '您好，我是在您的电脑上运行的神经网络语音，不会向互联网发送任何内容。',
};

export interface ArchivosVoz {
  /** Ruta absoluta del `.onnx` del catálogo (`model.onnx` en Kokoro). */
  modelo: string;
  /** Solo Kokoro: ruta absoluta de `voices.bin` del mismo paquete. */
  voces?: string;
  /** Ruta absoluta de `tokens.txt` de la misma voz (Supertonic no lo usa). */
  tokens?: string;
  /** Solo Supertonic: opción del programa → ruta absoluta del archivo del paquete. */
  supertonic?: Readonly<Record<string, string>>;
  /** Ruta absoluta de la carpeta `espeak-ng-data` de la misma voz (las de Piper con léxico no la traen). */
  datosEspeak?: string;
  /** Rutas absolutas de los léxicos de la voz (chino: los ideogramas no pasan por espeak-ng). */
  lexico?: string[];
  /** Rutas absolutas de las reglas `.fst` de la voz (fechas, números). */
  reglas?: string[];
}

export interface DependenciasVoz {
  /** Ruta absoluta de `sherpa-onnx-offline-tts.exe` del catálogo, o null si no está instalado. */
  rutaSherpa: () => Promise<string | null>;
  integridadSherpa: () => Promise<'ok' | 'alterado' | 'ausente'>;
  /** Archivos de la voz instalada, o null si no lo está. */
  archivosVoz: (id: string) => Promise<ArchivosVoz | null>;
  integridadVoz: (id: string) => Promise<'ok' | 'alterado' | 'ausente'>;
  carpetaTemporal: () => Promise<string>;
  /** Hilos de cálculo (por omisión 2). */
  hilos?: () => number;
  /** Página de códigos ANSI del sistema (por omisión, 1252). */
  paginaAnsi?: (() => Promise<number>) | undefined;
  /** ¿La ruta cabe en la página de códigos ANSI? (por omisión, según `paginaAnsi`). */
  rutaAnsi?: ((ruta: string) => boolean) | undefined;
  lanzar?: LanzarProceso | undefined;
  plazoMs?: number;
  /** Lista de voces (solo pruebas). */
  voces?: readonly VozDisponible[];
}

export interface EntradaVoz {
  texto: string;
  voz: string;
  /** 0.5 a 2 (1 = normal). */
  velocidad: number;
  /** Usa la frase de muestra del idioma de la voz en vez de `texto`. */
  muestra?: boolean;
  senal?: AbortSignal | undefined;
}
export interface ResultadoVoz {
  /** WAV listo para reproducir o guardar. */
  wav: Uint8Array;
  segundos: number;
  frecuenciaHz: number;
}

const fallo = (): ErrorWolf =>
  new ErrorWolf('herramientas.voz_fallo', 'No se pudo convertir el texto en voz.');

/** Etiqueta del decodificador de cada página ANSI de un byte por letra. */
const PAGINAS_UN_BYTE: Readonly<Record<number, string>> = {
  874: 'windows-874',
  1250: 'windows-1250',
  1251: 'windows-1251',
  1252: 'windows-1252',
  1253: 'windows-1253',
  1254: 'windows-1254',
  1255: 'windows-1255',
  1256: 'windows-1256',
  1257: 'windows-1257',
  1258: 'windows-1258',
};
const tablas = new Map<number, (string | null)[] | null>();

/**
 * Para cada byte de 0x80 a 0xFF, la letra que la página ANSI convierte en ese byte (los huecos de
 * la página van y vuelven como el control C1 del mismo número, igual que en Windows); null en un
 * byte que la página no tiene. null si no es una página de un byte por letra.
 */
function tablaUnByte(pagina: number): (string | null)[] | null {
  if (tablas.has(pagina)) return tablas.get(pagina) ?? null;
  let r: (string | null)[] | null = null;
  const etiqueta = PAGINAS_UN_BYTE[pagina];
  if (etiqueta) {
    try {
      const dec = new TextDecoder(etiqueta);
      r = [];
      for (let b = 0x80; b <= 0xff; b++) {
        const c = dec.decode(Uint8Array.of(b));
        r.push(c.length === 1 && c !== '�' ? c : null);
      }
    } catch {
      r = null;
    }
  }
  tablas.set(pagina, r);
  return r;
}

/** ¿Se pueden pasar los bytes UTF-8 de CUALQUIER texto por la línea de comandos en esta página? */
export function utf8PorAnsi(pagina: number): boolean {
  if (pagina === 65001) return true;
  const t = tablaUnByte(pagina);
  return t !== null && t.every((c) => c !== null);
}

/**
 * El argumento que hace llegar al programa los bytes UTF-8 exactos de `texto`: cada byte se escribe
 * como la letra que la página ANSI convierte de vuelta en ese byte. Con la página 65001 (UTF-8 del
 * sistema) el texto va tal cual. null si la página no lo permite.
 */
export function argumentoUtf8(texto: string, pagina: number): string | null {
  if (pagina === 65001) return texto;
  const t = tablaUnByte(pagina);
  if (!t) return null;
  let r = '';
  for (const b of new TextEncoder().encode(texto)) {
    if (b < 0x80) r += String.fromCharCode(b);
    else {
      const c = t[b - 0x80];
      if (c === null || c === undefined) return null;
      r += c;
    }
  }
  return r;
}

/**
 * Prepara el texto para la línea de comandos: quita controles, unifica el espacio, cambia por un
 * espacio las comillas dobles, la barra invertida, el yen (U+00A5, que la página japonesa toma por
 * barra invertida), los sustitutos sueltos y los guiones iniciales (el programa los tomaría por una
 * opción). Si la página no deja pasar UTF-8 (las de dos bytes), también lo que ella no conserva.
 */
export function prepararTextoVoz(texto: string, paginaAnsi = 1252): string {
  const utf8 = utf8PorAnsi(paginaAnsi);
  let limpio = '';
  for (const c of texto) {
    const n = c.codePointAt(0)!;
    limpio +=
      n < 0x20 ||
      (n >= 0x7f && n <= 0x9f) ||
      n === 0x22 ||
      n === 0x5c ||
      n === 0xa5 ||
      (n >= 0xd800 && n <= 0xdfff) ||
      (!utf8 && !rutaRepresentableEnAnsi(c, paginaAnsi))
        ? ' '
        : c;
  }
  return limpio
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[-\s]+/, '');
}

/** Voz del catálogo por su id. */
export function vozDelCatalogo(
  id: string,
  voces: readonly VozDisponible[] = VOCES_DISPONIBLES,
): VozDisponible | null {
  return voces.find((v) => v.id === id) ?? null;
}

export class TextoAVoz {
  private ocupada = false;
  private control: AbortController | null = null;

  constructor(private readonly d: DependenciasVoz) {}

  async sintetizar(o: EntradaVoz): Promise<ResultadoVoz> {
    if (this.ocupada) {
      throw new ErrorWolf(
        'herramientas.voz_ocupada',
        'Ya hay una conversión en curso: espere a que termine.',
      );
    }
    this.ocupada = true;
    const control = new AbortController();
    // Con señal propia (p. ej. Telegram) solo su dueño la cancela; `cancelar()` es de la ventana.
    this.control = o.senal ? null : control;
    const alAbortarFuera = (): void => control.abort();
    if (o.senal?.aborted) control.abort();
    else o.senal?.addEventListener('abort', alAbortarFuera, { once: true });
    try {
      return await this.ejecutar(o, control.signal);
    } finally {
      o.senal?.removeEventListener('abort', alAbortarFuera);
      this.control = null;
      this.ocupada = false;
    }
  }

  /**
   * Cancela la síntesis en curso pedida SIN señal propia (la de la ventana): se mata solo ese
   * proceso. Una síntesis con señal (la de Telegram) no se toca: la cancela su dueño.
   */
  cancelar(): void {
    this.control?.abort();
  }

  private async ejecutar(o: EntradaVoz, senal: AbortSignal): Promise<ResultadoVoz> {
    const voz =
      typeof o.voz === 'string' && ID_VOZ_VALIDO.test(o.voz)
        ? vozDelCatalogo(o.voz, this.d.voces)
        : null;
    if (!voz) throw new ErrorWolf('herramientas.voz_no_instalada', 'Esa voz no existe.');
    if (
      typeof o.velocidad !== 'number' ||
      !Number.isFinite(o.velocidad) ||
      o.velocidad < LIMITES_VOZ.velocidadMin ||
      o.velocidad > LIMITES_VOZ.velocidadMax
    ) {
      throw fallo();
    }
    const pagina = await paginaAnsiDe(this.d.paginaAnsi);
    const texto = prepararTextoVoz(
      o.muestra === true ? (MUESTRAS_VOZ[voz.idioma] ?? '') : o.texto,
      pagina,
    );
    if (texto === '') {
      throw new ErrorWolf('herramientas.voz_texto_vacio', 'Escriba el texto que quiere escuchar.');
    }
    if (texto.length > LIMITES_VOZ.textoMax) {
      throw new ErrorWolf(
        'herramientas.voz_texto_largo',
        'El texto es demasiado largo para convertirlo de una vez.',
        { maximo: LIMITES_VOZ.textoMax },
      );
    }
    const exe = await this.d.rutaSherpa();
    if (!exe) {
      throw new ErrorWolf('herramientas.voz_sin_motor', 'El programa de voz no está instalado.');
    }
    if (!path.isAbsolute(exe) || (await this.d.integridadSherpa()) !== 'ok') throw fallo();
    const archivos = await this.d.archivosVoz(voz.id);
    if (!archivos) {
      throw new ErrorWolf('herramientas.voz_no_instalada', 'Esa voz no está instalada.');
    }
    const kokoro = voz.motor === 'kokoro';
    const supertonic = voz.motor === 'supertonic';
    // Con léxico (chino): los archivos que pide la voz del catálogo tienen que estar todos.
    const lexico = voz.lexico ? (archivos.lexico ?? []) : [];
    const reglas = voz.reglas ? (archivos.reglas ?? []) : [];
    if (
      lexico.length !== (voz.lexico?.length ?? 0) ||
      reglas.length !== (voz.reglas?.length ?? 0)
    ) {
      throw fallo();
    }
    if (
      kokoro &&
      (typeof archivos.voces !== 'string' ||
        typeof archivos.datosEspeak !== 'string' ||
        !Number.isInteger(voz.sid) ||
        voz.sid! < 0 ||
        voz.sid! > 1000 ||
        (voz.lang === undefined ? lexico.length === 0 : !/^[a-z]{2}(?:-[a-z]{2})?$/.test(voz.lang)))
    ) {
      throw fallo();
    }
    const deSupertonic = Object.keys(ARCHIVOS_SUPERTONIC).map((o) => archivos.supertonic?.[o]);
    if (
      supertonic &&
      (deSupertonic.some((r) => typeof r !== 'string') ||
        !Number.isInteger(voz.sid) ||
        voz.sid! < 0 ||
        voz.sid! > 9 ||
        !/^[a-z]{2}$/.test(voz.lang ?? ''))
    ) {
      throw fallo();
    }
    if (!supertonic && typeof archivos.tokens !== 'string') throw fallo();
    // Piper: o fonetiza con espeak-ng o trae su léxico.
    if (!kokoro && !supertonic && typeof archivos.datosEspeak !== 'string' && lexico.length === 0)
      throw fallo();
    const rutas = [
      archivos.modelo,
      ...(supertonic ? (deSupertonic as string[]) : [archivos.tokens!]),
      ...(typeof archivos.datosEspeak === 'string' ? [archivos.datosEspeak] : []),
      ...(kokoro ? [archivos.voces!] : []),
      ...lexico,
      ...reglas,
    ];
    if (!rutas.every((r) => path.isAbsolute(r)) || (await this.d.integridadVoz(voz.id)) !== 'ok') {
      throw fallo();
    }
    // El programa abre estas rutas con la página de códigos ANSI: una carpeta con letras que no
    // tiene no se encontraría. Se dice claro en vez de fallar sin explicación.
    const cabe = this.d.rutaAnsi ?? ((r: string) => rutaRepresentableEnAnsi(r, pagina));
    // Los léxicos y las reglas van en una lista separada por comas: una coma en la ruta la partiría.
    if (!rutas.every((r) => cabe(r)) || [...lexico, ...reglas].some((r) => r.includes(','))) {
      throw new ErrorWolf(
        'herramientas.voz_ruta_voz',
        'La carpeta de la voz tiene caracteres que el programa de voz no admite.',
      );
    }
    if (senal.aborted) throw cancelada();

    const dir = path.resolve(await this.d.carpetaTemporal());
    const plazoMs = this.d.plazoMs ?? PLAZO_VOZ_MS;
    const hilos = Math.max(1, Math.min(8, Math.floor(this.d.hilos?.() ?? 2)));
    try {
      const salida = 'salida.wav';
      // Mayor escala = más lento: la velocidad pedida es su inverso.
      const escala = (1 / o.velocidad).toFixed(3);
      const args = [
        ...(supertonic
          ? [
              ...Object.keys(ARCHIVOS_SUPERTONIC).map((o, i) => `--${o}=${deSupertonic[i]!}`),
              `--lang=${voz.lang!}`,
              `--sid=${voz.sid!}`,
              `--speed=${o.velocidad.toFixed(3)}`,
            ]
          : kokoro
            ? [
                `--kokoro-model=${archivos.modelo}`,
                `--kokoro-voices=${archivos.voces!}`,
                `--kokoro-tokens=${archivos.tokens}`,
                `--kokoro-data-dir=${archivos.datosEspeak!}`,
                ...(voz.lang ? [`--kokoro-lang=${voz.lang}`] : []),
                ...(lexico.length > 0 ? [`--kokoro-lexicon=${lexico.join(',')}`] : []),
                `--kokoro-length-scale=${escala}`,
                `--sid=${voz.sid!}`,
              ]
            : [
                `--vits-model=${archivos.modelo}`,
                `--vits-tokens=${archivos.tokens}`,
                ...(lexico.length > 0
                  ? [`--vits-lexicon=${lexico[0]!}`]
                  : [`--vits-data-dir=${archivos.datosEspeak!}`]),
                `--vits-length-scale=${escala}`,
              ]),
        ...(reglas.length > 0 ? [`--tts-rule-fsts=${reglas.join(',')}`] : []),
        `--num-threads=${hilos}`,
        `--output-filename=${salida}`,
        // Los bytes UTF-8 del texto (ver arriba); con una página de dos bytes, el texto ya filtrado.
        argumentoUtf8(texto, pagina) ?? texto,
      ];

      const r = await ejecutarProcesoLocal(exe, args, {
        cwd: dir,
        plazoMs,
        senal,
        lanzar: this.d.lanzar,
      });
      if (r.codigo !== 0) throw fallo();
      const ruta = path.join(dir, salida);
      const st = await stat(ruta).catch(() => null);
      if (!st?.isFile() || st.size > LIMITES_VOZ.wavMax) throw fallo();
      const wav = new Uint8Array(await readFile(ruta));
      const cab = leerCabeceraWav(wav);
      if (!cab) throw fallo();
      return {
        wav,
        segundos: cab.segundos,
        frecuenciaHz: cab.frecuenciaHz,
      };
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      if (e instanceof ProcesoTerminado) {
        if (e.motivo === 'cancelado') throw cancelada();
        if (e.motivo === 'plazo') {
          throw new ErrorWolf(
            'herramientas.voz_plazo',
            'La conversión tardó demasiado y se canceló.',
            { segundos: Math.round(plazoMs / 1000) },
          );
        }
      }
      throw fallo();
    } finally {
      await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }).catch(
        () => undefined,
      );
    }
  }
}

function cancelada(): ErrorWolf {
  return new ErrorWolf('herramientas.voz_cancelada', 'Conversión cancelada.');
}

/** Carpeta temporal propia, dentro de `base`. */
export const carpetaTemporalVoz = (base: string): Promise<string> =>
  mkdtemp(path.join(base, 'voz-'));
