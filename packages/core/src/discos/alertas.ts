import {
  GRAVEDAD_VEREDICTO,
  temperaturaCreible,
  tieneContadores,
  UMBRALES_DISCO,
  type ResultadoVeredicto,
} from './veredicto';
import type {
  ContadoresDisco,
  DatoConservado,
  DiscoSalud,
  MotivoVeredicto,
  Veredicto,
} from './tipos';

/** Mínimo entre dos avisos del mismo disco, salvo que empeore a un nivel más grave que el último avisado. */
export const INTERVALO_MIN_AVISO_MS = 6 * 60 * 60 * 1000;

/**
 * Los errores corregidos «suben» respecto de la lectura guardada hace como mucho esta ventana: la
 * referencia se renueva una vez al día, así un aumento no se «consume» con la primera lectura.
 */
export const VENTANA_REFERENCIA_CORREGIDOS_MS = 24 * 60 * 60 * 1000;

/** Motivos que dependen de los contadores de fiabilidad (los que casi siempre piden administrador). */
export const MOTIVOS_DE_CONTADORES: readonly MotivoVeredicto[] = [
  'desgaste',
  'temperatura',
  'errores_sin_corregir',
  'errores_corregidos_suben',
];

/** Último resultado que dieron los contadores de un disco, con su fecha y de dónde vino. */
export interface UltimoContadores {
  /** Lo que decían SOLO los contadores (nunca `no_disponible`). */
  veredicto: Exclude<Veredicto, 'no_disponible'>;
  motivos: MotivoVeredicto[];
  /** Cuándo se leyeron (ms desde 1970). */
  en: number;
  /** `admin`: lectura con permisos de administrador; `sondeo`: la normal, sin ellos. */
  origen: 'admin' | 'sondeo';
  /** Los contadores de esa lectura (para mostrar los números de sus motivos). */
  contadores: ContadoresDisco;
}

/** Lo que se recuerda de cada disco entre revisiones (clave sin número de serie). */
export interface EstadoDiscoGuardado {
  /** Último veredicto conocido (nunca `no_disponible`: una lectura sin datos no lo cambia). */
  veredicto: Exclude<Veredicto, 'no_disponible'>;
  /** Último contador de errores de lectura corregidos visto; null si nunca se leyó. */
  corregidos: number | null;
  /** Cuándo se guardó esa referencia (ms desde 1970). */
  corregidosEn: number | null;
  /** Gravedad del último aviso publicado (0 = ninguno) y cuándo (ms desde 1970). */
  avisoNivel: number;
  avisoEn: number | null;
  /** Último resultado de los contadores (null si nunca se leyeron). */
  ultimo: UltimoContadores | null;
  /** Se avisó de temperatura alta y todavía no bajó del umbral menos la histéresis. */
  caliente?: boolean;
  /** Cuándo se publicó el último aviso de temperatura (ms desde 1970). */
  avisoTempEn?: number | null;
}

export interface EstadoSaludGuardado {
  version: 1;
  discos: Record<string, EstadoDiscoGuardado>;
}

export const estadoSaludVacio = (): EstadoSaludGuardado => ({ version: 1, discos: {} });

/** Lo que decían los contadores de una lectura (solo si los trajo). */
export function resultadoDeContadores(
  d: Pick<DiscoSalud, 'contadores' | 'motivos'>,
  ahora: number,
  origen: 'admin' | 'sondeo',
): UltimoContadores | null {
  if (!d.contadores || !tieneContadores(d.contadores)) return null;
  const motivos = d.motivos.filter((m) => MOTIVOS_DE_CONTADORES.includes(m));
  const veredicto = motivos.includes('errores_sin_corregir')
    ? 'critico'
    : motivos.length > 0
      ? 'atencion'
      : 'bien';
  return { veredicto, motivos, en: ahora, origen, contadores: d.contadores };
}

/**
 * Cuánto vale un dato TRANSITORIO conservado de una lectura con contadores: una temperatura alta o
 * una subida de errores corregidos describen un momento, no un estado. Pasado este plazo dejan de
 * aplicarse aunque no haya habido una lectura nueva con administrador.
 */
export const CADUCIDAD_TRANSITORIOS_MS = 24 * 60 * 60 * 1000;

/**
 * Motivos que se conservan hasta una nueva lectura con contadores, sin caducar: el desgaste y los
 * errores sin corregir no se arreglan solos (un disco no se «desgasta menos»).
 */
export const MOTIVOS_PERSISTENTES: readonly MotivoVeredicto[] = [
  'desgaste',
  'errores_sin_corregir',
];

/**
 * Una lectura que trae MENOS información (sin contadores) no rebaja un veredicto que dependía de
 * los contadores de la última lectura: se conserva el peor de los dos, con la fecha y el origen
 * de ese dato. Los motivos persistentes (desgaste y errores sin corregir) se conservan mientras no
 * haya una lectura con contadores; los transitorios (temperatura, subida de errores corregidos)
 * caducan a las 24 h de haberse leído (`CADUCIDAD_TRANSITORIOS_MS`). Si no queda ninguno, manda lo nuevo.
 */
export function conservarVeredicto(
  nuevo: ResultadoVeredicto,
  traeContadores: boolean,
  ultimo: UltimoContadores | null,
  ahora: number,
): ResultadoVeredicto & { conservado: DatoConservado | null } {
  if (traeContadores || ultimo === null) return { ...nuevo, conservado: null };
  const vigente = ultimo.motivos.filter(
    (m) => MOTIVOS_PERSISTENTES.includes(m) || ahora - ultimo.en <= CADUCIDAD_TRANSITORIOS_MS,
  );
  // Lo que dirían hoy esos motivos solos (igual que en `resultadoDeContadores`).
  const veredicto: Exclude<Veredicto, 'no_disponible'> = vigente.includes('errores_sin_corregir')
    ? 'critico'
    : vigente.length > 0
      ? 'atencion'
      : 'bien';
  if (
    vigente.length === 0 ||
    GRAVEDAD_VEREDICTO[veredicto] <= GRAVEDAD_VEREDICTO[nuevo.veredicto]
  ) {
    return { ...nuevo, conservado: null };
  }
  const motivos = [...nuevo.motivos];
  for (const m of vigente) if (!motivos.includes(m)) motivos.push(m);
  return {
    veredicto,
    motivos,
    conservado: {
      en: new Date(ultimo.en).toISOString(),
      origen: ultimo.origen,
      contadores: ultimo.contadores,
    },
  };
}

export interface AvisoDiscoPorPublicar {
  clave: string;
  numero: number;
  modelo: string | null;
  veredicto: 'atencion' | 'critico';
}

export interface DecisionAlertas {
  avisos: AvisoDiscoPorPublicar[];
  /** Discos que pasaron a estar demasiado calientes (aviso aparte, ronda de usuario). */
  avisosTemperatura: AvisoTemperaturaPorPublicar[];
  estado: EstadoSaludGuardado;
}

/**
 * Aviso de temperatura (ronda de usuario): se avisa cuando un disco supera el umbral crítico que
 * declara el fabricante (`TemperatureMax`) o, sin él, 70 °C en SSD/NVMe y 55 °C en HDD. Son más altos
 * que los de «Atención» del veredicto (60 y 50): este aviso es para cuando el calor ya es serio.
 * Una vez avisado, no se repite hasta que la temperatura baja `histeresis` grados por debajo del
 * umbral (el disco se enfrió) y han pasado `INTERVALO_MIN_AVISO_MS`.
 */
export const UMBRALES_AVISO_TEMPERATURA = { ssd: 70, hdd: 55, histeresis: 5 } as const;

export interface AvisoTemperaturaPorPublicar {
  clave: string;
  numero: number;
  modelo: string | null;
  temperatura: number;
  limite: number;
}

/** Umbral del aviso de temperatura de un disco; null si no se sabe su tipo ni su máximo. */
export function limiteAvisoTemperatura(
  d: Pick<DiscoSalud, 'medio' | 'bus' | 'contadores'>,
): number | null {
  const declarado = temperaturaCreible(d.contadores?.temperaturaMaxC ?? null);
  if (declarado !== null && declarado >= UMBRALES_DISCO.temperaturaMaxFabricanteMin) {
    return declarado;
  }
  if (d.medio === 'ssd' || d.bus === 'nvme') return UMBRALES_AVISO_TEMPERATURA.ssd;
  if (d.medio === 'hdd') return UMBRALES_AVISO_TEMPERATURA.hdd;
  return null;
}

/**
 * Decide qué avisar tras una lectura. Solo avisa cuando un disco PASA a un estado peor que el
 * guardado (un disco nuevo cuenta como «Bien» antes de verse), y no más de una vez cada
 * `INTERVALO_MIN_AVISO_MS` por disco, salvo que el nuevo nivel sea más grave que el último
 * avisado. Una lectura sin datos (`no_disponible`) no cambia nada. Función pura: no escribe.
 */
export function decidirAlertas(
  actuales: readonly DiscoSalud[],
  previo: EstadoSaludGuardado,
  ahora: number,
  intervaloMs: number = INTERVALO_MIN_AVISO_MS,
  origen: 'admin' | 'sondeo' = 'sondeo',
  /**
   * ¿Están activados los avisos? Si no, la temperatura no se marca como avisada ni «caliente»: al
   * activarlos con el disco ya caliente, la siguiente revisión avisa.
   */
  avisosActivados = true,
): DecisionAlertas {
  const discos: Record<string, EstadoDiscoGuardado> = {};
  const avisos: AvisoDiscoPorPublicar[] = [];
  const avisosTemperatura: AvisoTemperaturaPorPublicar[] = [];
  for (const d of actuales) {
    const antes = previo.discos[d.clave];
    // Temperatura: aviso aparte, una vez por subida (con histéresis) y como mucho cada intervalo.
    let caliente = avisosActivados ? (antes?.caliente ?? false) : false;
    let avisoTempEn = antes?.avisoTempEn ?? null;
    const temp = temperaturaCreible(d.contadores?.temperaturaC ?? null);
    const limite = limiteAvisoTemperatura(d);
    if (avisosActivados && temp !== null && limite !== null) {
      if (temp >= limite) {
        const reciente = avisoTempEn !== null && ahora - avisoTempEn < intervaloMs;
        if (!caliente && !reciente) {
          avisosTemperatura.push({
            clave: d.clave,
            numero: d.numero,
            modelo: d.modelo,
            temperatura: temp,
            limite,
          });
          avisoTempEn = ahora;
        }
        caliente = true;
      } else if (temp <= limite - UMBRALES_AVISO_TEMPERATURA.histeresis) {
        caliente = false;
      }
    }
    const calor = { caliente, avisoTempEn };
    // Referencia de errores corregidos: se renueva si no había, si bajó o si pasó la ventana.
    const actual = d.contadores?.erroresLecturaCorregidos ?? null;
    let corregidos = antes?.corregidos ?? null;
    let corregidosEn = antes?.corregidosEn ?? null;
    if (
      actual !== null &&
      (corregidos === null ||
        actual < corregidos ||
        corregidosEn === null ||
        ahora - corregidosEn >= VENTANA_REFERENCIA_CORREGIDOS_MS)
    ) {
      corregidos = actual;
      corregidosEn = ahora;
    }
    const ultimo = resultadoDeContadores(d, ahora, origen) ?? antes?.ultimo ?? null;
    if (d.veredicto === 'no_disponible') {
      if (antes) discos[d.clave] = { ...antes, corregidos, corregidosEn, ultimo, ...calor };
      continue;
    }
    const nivel = GRAVEDAD_VEREDICTO[d.veredicto];
    const nivelAntes = antes ? GRAVEDAD_VEREDICTO[antes.veredicto] : 0;
    let avisoNivel = antes?.avisoNivel ?? 0;
    let avisoEn = antes?.avisoEn ?? null;
    // Recuperarse no borra el último aviso: un vaivén bien/atención no avisa antes del intervalo.
    if (nivel > nivelAntes) {
      const dentroDelIntervalo = avisoEn !== null && ahora - avisoEn < intervaloMs;
      if (!dentroDelIntervalo || nivel > avisoNivel) {
        avisos.push({
          clave: d.clave,
          numero: d.numero,
          modelo: d.modelo,
          veredicto: d.veredicto as 'atencion' | 'critico',
        });
        avisoNivel = nivel;
        avisoEn = ahora;
      }
    }
    discos[d.clave] = {
      veredicto: d.veredicto,
      corregidos,
      corregidosEn,
      avisoNivel,
      avisoEn,
      ultimo,
      ...calor,
    };
  }
  // Los discos que no se vieron esta vez (desconectados) se conservan: si vuelven, sigue su historia.
  for (const [k, v] of Object.entries(previo.discos)) if (!(k in discos)) discos[k] = v;
  return { avisos, avisosTemperatura, estado: { version: 1, discos } };
}

const esNumero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function ultimoGuardado(v: unknown, ahora: number): UltimoContadores | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  if (o['veredicto'] !== 'bien' && o['veredicto'] !== 'atencion' && o['veredicto'] !== 'critico') {
    return null;
  }
  if (o['origen'] !== 'admin' && o['origen'] !== 'sondeo') return null;
  if (!esNumero(o['en']) || o['en'] > ahora) return null;
  const motivos = Array.isArray(o['motivos'])
    ? o['motivos'].filter((m): m is MotivoVeredicto =>
        MOTIVOS_DE_CONTADORES.includes(m as MotivoVeredicto),
      )
    : [];
  const contadores = contadoresGuardados(o['contadores']);
  if (contadores === null) return null;
  return { veredicto: o['veredicto'], motivos, en: o['en'], origen: o['origen'], contadores };
}

const CLAVES_CONTADORES = [
  'temperaturaC',
  'temperaturaMaxC',
  'desgastePct',
  'erroresLecturaCorregidos',
  'erroresLecturaNoCorregidos',
  'erroresEscrituraCorregidos',
  'erroresEscrituraNoCorregidos',
  'horasEncendido',
] as const;

/** Contadores guardados: solo números o null en sus claves conocidas; otra cosa, no se acepta. */
function contadoresGuardados(v: unknown): ContadoresDisco | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  const r = {} as Record<string, number | null>;
  for (const k of CLAVES_CONTADORES) {
    const x = o[k];
    if (x === null || x === undefined) r[k] = null;
    else if (esNumero(x) && x >= 0) r[k] = x;
    else return null;
  }
  return r as unknown as ContadoresDisco;
}

/**
 * Lee el estado guardado; algo editado a mano o dañado vuelve al estado vacío, sin lanzar. Una
 * fecha del futuro (reloj cambiado, archivo editado) no se acepta: sería una referencia que
 * nunca caduca y taparía los avisos.
 */
export function leerEstadoGuardado(
  crudo: unknown,
  ahora: number = Date.now(),
): EstadoSaludGuardado {
  const res = estadoSaludVacio();
  if (typeof crudo !== 'object' || crudo === null) return res;
  const discos = (crudo as { discos?: unknown }).discos;
  if (typeof discos !== 'object' || discos === null || Array.isArray(discos)) return res;
  for (const [k, v] of Object.entries(discos)) {
    if (k.length > 200 || typeof v !== 'object' || v === null) continue;
    const o = v as Record<string, unknown>;
    if (
      o['veredicto'] !== 'bien' &&
      o['veredicto'] !== 'atencion' &&
      o['veredicto'] !== 'critico'
    ) {
      continue;
    }
    const pasado = (v: unknown): v is number => esNumero(v) && v <= ahora;
    const corregidosEn = pasado(o['corregidosEn']) ? o['corregidosEn'] : null;
    res.discos[k] = {
      veredicto: o['veredicto'],
      corregidos:
        corregidosEn !== null && esNumero(o['corregidos']) && o['corregidos'] >= 0
          ? o['corregidos']
          : null,
      corregidosEn,
      avisoNivel: o['avisoNivel'] === 1 || o['avisoNivel'] === 2 ? o['avisoNivel'] : 0,
      avisoEn: pasado(o['avisoEn']) ? o['avisoEn'] : null,
      ultimo: ultimoGuardado(o['ultimo'], ahora),
      caliente: o['caliente'] === true,
      avisoTempEn: pasado(o['avisoTempEn']) ? o['avisoTempEn'] : null,
    };
  }
  return res;
}
