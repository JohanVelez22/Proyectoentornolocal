/**
 * Proveedores de voz en la nube (P4a), opcionales: Azure AI Speech (las voces neuronales de Edge,
 * p. ej. `es-CO-GonzaloNeural` y `es-CO-SalomeNeural`) y ElevenLabs. Solo sus API OFICIALES:
 *  - Azure: `https://<región>.tts.speech.microsoft.com/cognitiveservices/v1` con SSML y la lista de
 *    `/cognitiveservices/voices/list`, con la clave del recurso en `Ocp-Apim-Subscription-Key`;
 *  - ElevenLabs: `https://api.elevenlabs.io/v1/text-to-speech/<voz>` y `/v1/voices`, con la clave en
 *    `xi-api-key`.
 * NO se usa edge-tts ni su punto de acceso no oficial (imita al navegador y no está autorizado para
 * un producto que se distribuye).
 *
 * Las mismas reglas que `lecturaNube.ts`:
 *  - por omisión no hay ninguno configurado: se lee en este equipo;
 *  - el TEXTO sale del equipo: hay que aceptarlo al guardar (`confirmadoNube === true`) y el aviso
 *    queda ligado al proveedor y a su host (si cambia la región, se vuelve a pedir);
 *  - antes de salir, el texto pasa por el filtro de rutas y de cosas con forma de clave;
 *  - la clave vive cifrada en el almacén del proceso principal: aquí llega como argumento de cada
 *    llamada, solo viaja en su cabecera (nunca en la URL), no se guarda en `config.json` y no
 *    aparece en ningún error ni registro. Sin redirecciones, con plazo y con el cuerpo acotado.
 */
import { IDIOMAS_SIN_VOZ_LOCAL } from '../catalogo/fuentes/sherpa';
import { ErrorWolf } from '../errores';
import { leerCabeceraWav, pcmAWav, wavCanonico } from '../herramientas/audioWav';
import { errorIa } from '../ia/errores';
import { errorHttpIa, leerAcotado, type FetchIa } from '../ia/http';
import { leerBytesAcotado } from '../ia/sintesisIa';
import { estimarTokens, nombreParaUsoIa, type OrigenUsoIa, type RegistroUsoIa } from '../ia/usoIa';
import {
  ConfigVocesNubeSchema,
  PROVEEDORES_VOZ_NUBE,
  REGION_AZURE,
  type ConfigVocesNube,
  type ProveedorVozNube,
} from './config';
import { marcadorLectura, textoLecturaNube } from './lecturaNube';

export const NOMBRES_PROVEEDOR_VOZ: Readonly<Record<ProveedorVozNube, string>> = {
  azure: 'Azure AI Speech',
  elevenlabs: 'ElevenLabs',
};

const HOST_ELEVENLABS = 'api.elevenlabs.io';
/** Modelo multilingüe de ElevenLabs: una misma voz habla los idiomas de la app. */
export const MODELO_ELEVENLABS = 'eleven_multilingual_v2';
const HZ_ELEVENLABS = 24_000;

/** `es-CO-GonzaloNeural`, `zh-CN-liaoning-XiaobeiNeural`, `en-US-Ava:DragonHDLatestNeural`… */
export const VOZ_AZURE = /^[a-z]{2,3}-[A-Za-z0-9:-]{2,70}$/;
/** Id de una voz de ElevenLabs. */
export const VOZ_ELEVENLABS = /^[A-Za-z0-9]{10,40}$/;

export const PLAZO_VOZ_NUBE_MS = 60_000;
export const MAX_TEXTO_VOZ_NUBE = 4096;
const MAX_AUDIO = 16 * 1024 * 1024;
const MAX_LISTA = 16 * 1024 * 1024;
const MAX_ERROR = 64 * 1024;
const MAX_VOCES = 3000;
const VIGENCIA_VOCES_MS = 10 * 60 * 1000;
const CLAVE_VALIDA = /^[\x21-\x7e]{1,4096}$/;

export interface VozNube {
  /** Azure: su `ShortName`; ElevenLabs: su `voice_id`. */
  id: string;
  nombre: string;
  /** `es-CO`, `en-US`…; `*` = multilingüe (ElevenLabs). */
  idioma: string;
  genero: 'f' | 'm' | null;
  /** La voz recomendada de un idioma que no tiene voz local. */
  recomendada: boolean;
}

/**
 * Voces de Azure que se enseñan ANTES de configurar la clave (para decir qué desbloquea): la de cada
 * idioma de la app más las dos de Colombia. Con la clave puesta, la lista sale del servicio.
 */
export const VOCES_AZURE_DESTACADAS: readonly Omit<VozNube, 'recomendada'>[] = [
  { id: 'es-CO-GonzaloNeural', nombre: 'Gonzalo', idioma: 'es-CO', genero: 'm' },
  { id: 'es-CO-SalomeNeural', nombre: 'Salome', idioma: 'es-CO', genero: 'f' },
  { id: 'es-ES-ElviraNeural', nombre: 'Elvira', idioma: 'es-ES', genero: 'f' },
  { id: 'es-MX-DaliaNeural', nombre: 'Dalia', idioma: 'es-MX', genero: 'f' },
  { id: 'en-US-AvaNeural', nombre: 'Ava', idioma: 'en-US', genero: 'f' },
  { id: 'pt-BR-FranciscaNeural', nombre: 'Francisca', idioma: 'pt-BR', genero: 'f' },
  { id: 'fr-FR-DeniseNeural', nombre: 'Denise', idioma: 'fr-FR', genero: 'f' },
  { id: 'de-DE-KatjaNeural', nombre: 'Katja', idioma: 'de-DE', genero: 'f' },
  { id: 'it-IT-ElsaNeural', nombre: 'Elsa', idioma: 'it-IT', genero: 'f' },
  { id: 'nl-NL-FennaNeural', nombre: 'Fenna', idioma: 'nl-NL', genero: 'f' },
  { id: 'pl-PL-ZofiaNeural', nombre: 'Zofia', idioma: 'pl-PL', genero: 'f' },
  { id: 'ru-RU-SvetlanaNeural', nombre: 'Svetlana', idioma: 'ru-RU', genero: 'f' },
  { id: 'uk-UA-PolinaNeural', nombre: 'Polina', idioma: 'uk-UA', genero: 'f' },
  { id: 'tr-TR-EmelNeural', nombre: 'Emel', idioma: 'tr-TR', genero: 'f' },
  { id: 'ja-JP-NanamiNeural', nombre: 'Nanami', idioma: 'ja-JP', genero: 'f' },
  { id: 'ko-KR-SunHiNeural', nombre: 'SunHi', idioma: 'ko-KR', genero: 'f' },
  { id: 'zh-CN-XiaoxiaoNeural', nombre: 'Xiaoxiao', idioma: 'zh-CN', genero: 'f' },
  { id: 'hi-IN-SwaraNeural', nombre: 'Swara', idioma: 'hi-IN', genero: 'f' },
  { id: 'id-ID-GadisNeural', nombre: 'Gadis', idioma: 'id-ID', genero: 'f' },
];

/** La voz de Azure recomendada de cada idioma SIN voz local (turco, japonés, coreano, indonesio). */
const RECOMENDADAS_AZURE: ReadonlySet<string> = new Set(
  VOCES_AZURE_DESTACADAS.filter((v) =>
    Object.hasOwn(IDIOMAS_SIN_VOZ_LOCAL, v.idioma.split('-')[0]!),
  ).map((v) => v.id),
);

export type MotivoVozNube = 'sinRegion' | 'sinClave' | 'sinAceptar';

export interface EstadoProveedorVoz {
  id: ProveedorVozNube;
  nombre: string;
  /** Solo Azure: la región del recurso (`eastus`, `westeurope`…). */
  region: string | null;
  /** Host oficial al que saldría el texto (null si falta la región). */
  host: string | null;
  conClave: boolean;
  /** El aviso de que el texto sale del equipo está aceptado para este host. */
  aceptado: boolean;
  /** Se puede usar ahora mismo. */
  listo: boolean;
  motivo: MotivoVozNube | null;
  /** Voces que se enseñan antes de configurarlo (vacío en ElevenLabs: son las de cada cuenta). */
  destacadas: VozNube[];
}

export interface EstadoVocesNube {
  proveedores: EstadoProveedorVoz[];
}

export interface DepsVocesNube {
  leerConfig(): Promise<{ vocesNube: ConfigVocesNube }>;
  modificarConfig(fn: (c: { vocesNube: ConfigVocesNube }) => void): Promise<void>;
  uso?: RegistroUsoIa;
  fetch?: FetchIa;
  plazoMs?: number;
  ahora?: () => number;
}

export interface OpcionesSintesisNube {
  origen: OrigenUsoIa;
  /** La clave del proveedor (la lee el proceso principal del almacén; nunca se devuelve). */
  clave: string | null;
  senal?: AbortSignal;
  marcadores?: { ruta?: string; clave?: string };
}

function argumento(campo: string): ErrorWolf {
  return new ErrorWolf('voz.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
}

export function esProveedorVozNube(v: unknown): v is ProveedorVozNube {
  return typeof v === 'string' && (PROVEEDORES_VOZ_NUBE as readonly string[]).includes(v);
}

/** Host oficial de un proveedor (null si a Azure le falta la región). */
export function hostVozNube(proveedor: ProveedorVozNube, region: string | null): string | null {
  if (proveedor === 'elevenlabs') return HOST_ELEVENLABS;
  return region !== null && REGION_AZURE.test(region) ? `${region}.tts.speech.microsoft.com` : null;
}

/** Huella del aviso aceptado: el proveedor y su host. */
export const huellaVozNube = (proveedor: ProveedorVozNube, host: string): string =>
  `${proveedor}|${host}`;

const escaparXml = (t: string): string =>
  t
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

/** SSML de una petición a Azure: todo lo variable va escapado; el idioma sale del nombre de la voz. */
export function ssmlAzure(voz: string, texto: string, velocidad = 1): string {
  const idioma = voz.split('-').slice(0, 2).join('-');
  const pct = Math.round((Math.max(0.5, Math.min(2, velocidad)) - 1) * 100);
  const ritmo = `${pct >= 0 ? '+' : ''}${pct}%`;
  return (
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${escaparXml(idioma)}">` +
    `<voice name="${escaparXml(voz)}"><prosody rate="${ritmo}">${escaparXml(texto)}</prosody></voice>` +
    '</speak>'
  );
}

const generoDe = (g: unknown): 'f' | 'm' | null => {
  const t = typeof g === 'string' ? g.toLowerCase() : '';
  return t === 'female' ? 'f' : t === 'male' ? 'm' : null;
};

/** Interpreta `/cognitiveservices/voices/list` (solo voces neuronales con buena forma). */
export function interpretarVocesAzure(json: unknown): VozNube[] {
  if (!Array.isArray(json)) return [];
  const voces: VozNube[] = [];
  const vistos = new Set<string>();
  for (const x of json) {
    if (!x || typeof x !== 'object') continue;
    const o = x as Record<string, unknown>;
    const id = o['ShortName'];
    const idioma = o['Locale'];
    if (typeof id !== 'string' || !VOZ_AZURE.test(id) || vistos.has(id)) continue;
    if (typeof idioma !== 'string' || !/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8}){1,3}$/.test(idioma)) {
      continue;
    }
    if (o['Status'] === 'Deprecated') continue;
    const nombre =
      typeof o['DisplayName'] === 'string' && o['DisplayName'].trim() !== ''
        ? o['DisplayName'].trim().slice(0, 80)
        : id;
    vistos.add(id);
    voces.push({
      id,
      nombre,
      idioma,
      genero: generoDe(o['Gender']),
      recomendada: RECOMENDADAS_AZURE.has(id),
    });
    if (voces.length >= MAX_VOCES) break;
  }
  return voces;
}

/** Interpreta `/v1/voices` de ElevenLabs (las voces de la cuenta). */
export function interpretarVocesElevenLabs(json: unknown): VozNube[] {
  const lista = (json as { voices?: unknown } | null)?.voices;
  if (!Array.isArray(lista)) return [];
  const voces: VozNube[] = [];
  const vistos = new Set<string>();
  for (const x of lista) {
    if (!x || typeof x !== 'object') continue;
    const o = x as Record<string, unknown>;
    const id = o['voice_id'];
    if (typeof id !== 'string' || !VOZ_ELEVENLABS.test(id) || vistos.has(id)) continue;
    const nombre =
      typeof o['name'] === 'string' && o['name'].trim() !== '' ? o['name'].trim().slice(0, 80) : id;
    const etiquetas = (o['labels'] ?? null) as Record<string, unknown> | null;
    vistos.add(id);
    voces.push({
      id,
      nombre,
      idioma: '*',
      genero: generoDe(etiquetas?.['gender']),
      recomendada: false,
    });
    if (voces.length >= MAX_VOCES) break;
  }
  return voces;
}

export class ServicioVocesNube {
  private readonly cache = new Map<string, { voces: VozNube[]; cuando: number }>();

  constructor(private readonly d: DepsVocesNube) {}

  async config(): Promise<ConfigVocesNube> {
    return ConfigVocesNubeSchema.parse((await this.d.leerConfig()).vocesNube ?? {});
  }

  private estadoDe(
    c: ConfigVocesNube,
    id: ProveedorVozNube,
    conClave: boolean,
  ): EstadoProveedorVoz {
    const region = id === 'azure' ? c.azure.region : null;
    const host = hostVozNube(id, region);
    const aceptado = host !== null && c[id].aceptada === huellaVozNube(id, host);
    const motivo: MotivoVozNube | null =
      host === null ? 'sinRegion' : !conClave ? 'sinClave' : !aceptado ? 'sinAceptar' : null;
    return {
      id,
      nombre: NOMBRES_PROVEEDOR_VOZ[id],
      region,
      host,
      conClave,
      aceptado,
      listo: motivo === null,
      motivo,
      destacadas:
        id === 'azure'
          ? VOCES_AZURE_DESTACADAS.map((v) => ({
              ...v,
              recomendada: RECOMENDADAS_AZURE.has(v.id),
            }))
          : [],
    };
  }

  /** Qué proveedores de voz hay y si se pueden usar (`hayClave` lo responde el almacén). */
  async estado(hayClave: (proveedor: ProveedorVozNube) => boolean): Promise<EstadoVocesNube> {
    const c = await this.config();
    return {
      proveedores: PROVEEDORES_VOZ_NUBE.map((id) => this.estadoDe(c, id, hayClave(id))),
    };
  }

  /**
   * Guarda un proveedor de voz (Azure: su región) y acepta su aviso. `entrada: null` lo quita (la
   * clave la borra el proceso principal). Como el texto sale del equipo, exige
   * `confirmadoNube === true` mientras el aviso de ese host no esté aceptado.
   */
  async guardar(
    proveedor: unknown,
    entrada: unknown,
    o: { confirmadoNube?: boolean } = {},
  ): Promise<ConfigVocesNube> {
    if (!esProveedorVozNube(proveedor)) throw argumento('proveedor');
    const previa = await this.config();
    const nueva: ConfigVocesNube = structuredClone(previa);
    if (entrada === null) {
      if (proveedor === 'azure') nueva.azure = { region: null, aceptada: null };
      else nueva.elevenlabs = { aceptada: null };
    } else {
      const e = entrada as Record<string, unknown> | null;
      if (!e || typeof e !== 'object' || Array.isArray(e)) throw argumento('config');
      for (const k of Object.keys(e)) if (k !== 'region') throw argumento(k);
      let region: string | null = null;
      if (proveedor === 'azure') {
        const r = typeof e['region'] === 'string' ? e['region'].trim().toLowerCase() : '';
        if (!REGION_AZURE.test(r)) throw argumento('region');
        region = r;
      } else if (e['region'] !== undefined && e['region'] !== null) {
        throw argumento('region');
      }
      const host = hostVozNube(proveedor, region)!;
      const huella = huellaVozNube(proveedor, host);
      if (previa[proveedor].aceptada !== huella && o.confirmadoNube !== true) {
        throw new ErrorWolf(
          'voz.lectura_nube_sin_confirmar',
          'Acepte antes el aviso: el texto que se lee sale de su equipo.',
        );
      }
      if (proveedor === 'azure') nueva.azure = { region, aceptada: huella };
      else nueva.elevenlabs = { aceptada: huella };
    }
    await this.d.modificarConfig((c) => {
      c.vocesNube = nueva;
    });
    this.cache.clear();
    return nueva;
  }

  private exigirClave(clave: string | null): string {
    if (clave === null || clave === '') throw errorIa('ia.sin_clave');
    if (!CLAVE_VALIDA.test(clave)) throw errorIa('ia.clave_mal_formada');
    return clave;
  }

  /** Una petición al host oficial: sin redirecciones, con plazo y cancelable. */
  private async pedir<T>(
    url: string,
    init: RequestInit,
    clave: string,
    senal: AbortSignal | undefined,
    leer: (r: Response) => Promise<T | null>,
  ): Promise<T> {
    const fetchImpl = this.d.fetch ?? ((u, i) => fetch(u, i));
    const plazoMs = this.d.plazoMs ?? PLAZO_VOZ_NUBE_MS;
    const ctl = new AbortController();
    let porPlazo = false;
    const reloj = setTimeout(() => {
      porPlazo = true;
      ctl.abort();
    }, plazoMs);
    const cancelar = (): void => ctl.abort();
    if (senal?.aborted) ctl.abort();
    senal?.addEventListener('abort', cancelar, { once: true });
    const abortado = (): ErrorWolf =>
      porPlazo
        ? errorIa('ia.plazo', { segundos: Math.max(1, Math.round(plazoMs / 1000)) })
        : errorIa('ia.cancelado');
    try {
      let r: Response;
      try {
        r = await fetchImpl(url, { ...init, redirect: 'manual', signal: ctl.signal });
      } catch {
        if (ctl.signal.aborted) throw abortado();
        throw errorIa('ia.sin_red');
      }
      if (r.status >= 300 && r.status < 400) {
        await r.body?.cancel().catch(() => undefined);
        throw errorIa('ia.respuesta_rara', { estado: r.status });
      }
      if (!r.ok) {
        let error: string | null;
        try {
          error = await leerAcotado(r, MAX_ERROR);
        } catch {
          if (ctl.signal.aborted) throw abortado();
          throw errorIa('ia.sin_red');
        }
        throw errorHttpIa(r.status, error ?? '', 'compatible', clave);
      }
      let cuerpo: T | null;
      try {
        cuerpo = await leer(r);
      } catch (e) {
        if (e instanceof ErrorWolf) throw e;
        if (ctl.signal.aborted) throw abortado();
        throw errorIa('ia.sin_red');
      }
      if (cuerpo === null) {
        throw errorIa(
          'ia.respuesta_rara',
          { estado: r.status },
          'La respuesta es demasiado grande.',
        );
      }
      return cuerpo;
    } finally {
      clearTimeout(reloj);
      senal?.removeEventListener('abort', cancelar);
    }
  }

  /**
   * Las voces del proveedor (Azure: las neuronales de su región; ElevenLabs: las de la cuenta). No
   * manda ningún texto: solo la clave, en su cabecera, al host oficial. Se recuerdan diez minutos.
   */
  async voces(
    proveedor: unknown,
    o: { clave: string | null; senal?: AbortSignal; forzar?: boolean },
  ): Promise<VozNube[]> {
    if (!esProveedorVozNube(proveedor)) throw argumento('proveedor');
    const c = await this.config();
    const host = hostVozNube(proveedor, proveedor === 'azure' ? c.azure.region : null);
    if (host === null) throw argumento('region');
    const clave = this.exigirClave(o.clave);
    const ahora = (this.d.ahora ?? Date.now)();
    const previa = this.cache.get(`${proveedor}|${host}`);
    if (!o.forzar && previa && ahora - previa.cuando < VIGENCIA_VOCES_MS) return previa.voces;
    const json = await this.pedir<unknown>(
      proveedor === 'azure'
        ? `https://${host}/cognitiveservices/voices/list`
        : `https://${host}/v1/voices`,
      {
        method: 'GET',
        headers: {
          accept: 'application/json',
          ...(proveedor === 'azure'
            ? { 'ocp-apim-subscription-key': clave }
            : { 'xi-api-key': clave }),
        },
      },
      clave,
      o.senal,
      async (r) => {
        const t = await leerAcotado(r, MAX_LISTA);
        if (t === null) return null;
        try {
          return JSON.parse(t) as unknown;
        } catch {
          throw errorIa('ia.respuesta_rara', { estado: r.status });
        }
      },
    );
    const voces =
      proveedor === 'azure' ? interpretarVocesAzure(json) : interpretarVocesElevenLabs(json);
    this.cache.set(`${proveedor}|${host}`, { voces, cuando: ahora });
    return voces;
  }

  /** Lee un trozo de texto con una voz del proveedor y devuelve un WAV de 16 bits. */
  async sintetizar(
    p: { proveedor: unknown; voz: unknown; texto: unknown; velocidad?: unknown },
    o: OpcionesSintesisNube,
  ): Promise<Uint8Array> {
    if (!esProveedorVozNube(p.proveedor)) throw argumento('proveedor');
    const proveedor = p.proveedor;
    if (
      typeof p.voz !== 'string' ||
      !(proveedor === 'azure' ? VOZ_AZURE : VOZ_ELEVENLABS).test(p.voz)
    ) {
      throw argumento('voz');
    }
    const voz = p.voz;
    const velocidad = p.velocidad === undefined ? 1 : p.velocidad;
    if (
      typeof velocidad !== 'number' ||
      !Number.isFinite(velocidad) ||
      velocidad < 0.5 ||
      velocidad > 2
    ) {
      throw argumento('velocidad');
    }
    const c = await this.config();
    const host = hostVozNube(proveedor, proveedor === 'azure' ? c.azure.region : null);
    if (host === null) throw argumento('region');
    // Sin el aviso aceptado para ESTE host no se lee la clave ni sale nada.
    if (c[proveedor].aceptada !== huellaVozNube(proveedor, host)) {
      throw new ErrorWolf(
        'voz.lectura_nube_sin_aceptar',
        'Acepte antes el aviso: el texto que se lee sale de su equipo.',
      );
    }
    const clave = this.exigirClave(o.clave);
    // Aquí, y no en quien llama, para que ninguna vía lo salte: sin rutas ni nada con forma de clave.
    const texto = textoLecturaNube(typeof p.texto === 'string' ? p.texto : '', {
      ruta: marcadorLectura(o.marcadores?.ruta),
      clave: marcadorLectura(o.marcadores?.clave),
      claveProveedor: clave,
    })
      .replaceAll('\0', '')
      .trim();
    if (texto === '' || texto.length > MAX_TEXTO_VOZ_NUBE) {
      throw new ErrorWolf('voz.texto_invalido', 'El texto para leer no es válido.');
    }
    const t0 = performance.now();
    const anotar = (ok: boolean, codigo?: string): void => {
      if (!this.d.uso) return;
      try {
        void this.d.uso
          .registrar({
            origen: o.origen,
            proveedor: nombreParaUsoIa(NOMBRES_PROVEEDOR_VOZ[proveedor]),
            modelo: nombreParaUsoIa(voz),
            local: false,
            // Solo cifras: ni el texto ni el audio.
            entrada: estimarTokens(texto.length),
            salida: 0,
            estimado: true,
            ms: Math.max(0, Math.round(performance.now() - t0)),
            ok,
            ...(codigo ? { codigo } : {}),
          })
          .catch(() => undefined);
      } catch {
        /* el historial nunca rompe una solicitud */
      }
    };
    try {
      let wav: Uint8Array | null;
      if (proveedor === 'azure') {
        const cuerpo = await this.pedir(
          `https://${host}/cognitiveservices/v1`,
          {
            method: 'POST',
            headers: {
              'content-type': 'application/ssml+xml',
              'x-microsoft-outputformat': 'riff-24khz-16bit-mono-pcm',
              'user-agent': 'WolfCoreDev',
              'ocp-apim-subscription-key': clave,
            },
            body: ssmlAzure(voz, texto, velocidad),
          },
          clave,
          o.senal,
          (r) => leerBytesAcotado(r, MAX_AUDIO),
        );
        wav = wavCanonico(cuerpo);
      } else {
        // El id de la voz va en la ruta: es alfanumérico (validado arriba); la clave, en su cabecera.
        const cuerpo = await this.pedir(
          `https://${host}/v1/text-to-speech/${voz}?output_format=pcm_${HZ_ELEVENLABS}`,
          {
            method: 'POST',
            headers: {
              accept: 'audio/pcm',
              'content-type': 'application/json',
              'xi-api-key': clave,
            },
            body: JSON.stringify({
              text: texto,
              model_id: MODELO_ELEVENLABS,
              ...(velocidad !== 1
                ? { voice_settings: { speed: Math.max(0.7, Math.min(1.2, velocidad)) } }
                : {}),
            }),
          },
          clave,
          o.senal,
          (r) => leerBytesAcotado(r, MAX_AUDIO),
        );
        // PCM de 16 bits a 24 kHz, sin cabecera: se le pone la de un WAV.
        wav = cuerpo.byteLength >= 2 ? pcmAWav(cuerpo, HZ_ELEVENLABS, 1) : null;
      }
      if (!wav || !leerCabeceraWav(wav)) {
        throw errorIa('ia.respuesta_rara', undefined, 'La respuesta no es audio válido.');
      }
      anotar(true);
      return wav;
    } catch (e) {
      const cod = (e as { codigo?: unknown } | null)?.codigo;
      anotar(
        false,
        o.senal?.aborted === true
          ? 'cancelada'
          : typeof cod === 'string' && /^[a-z0-9_.]{1,60}$/.test(cod)
            ? cod
            : 'desconocido',
      );
      throw e;
    }
  }
}
