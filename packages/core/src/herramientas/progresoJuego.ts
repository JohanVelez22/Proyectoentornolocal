import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { escribirAtomico } from '../sitios/urlbase';
import { LENGUAJES_JUEGO, type EstadoJuego, type LenguajeJuego } from './areaJuego';
import type { CatalogoRetos, NivelRetoJuego, PruebaReto, RetoJuego, TextoReto } from './retosJuego';

/**
 * Progreso de los retos guiados (P7): puntos, racha de días, insignias y qué retos se superaron.
 * Vive en un JSON de esta instalación (sin secretos) que se escribe de forma atómica. Aquí no se
 * ejecuta nada: son reglas puras sobre el catálogo y lo que el usuario lleva hecho.
 *
 * Reglas:
 * - Un reto da puntos una sola vez, según su nivel. Cada pista vista antes de superarlo resta un
 *   20 %; superarlo al primer intento y sin pistas suma 5; si se vio la solución, da el 10 %.
 * - La racha cuenta días seguidos con al menos un reto NUEVO superado. No hay castigos: un día sin
 *   jugar solo la deja en cero, los puntos y las insignias no se pierden.
 * - Mapa por lenguaje: se ven todos los retos; están abiertos los superados y los dos siguientes.
 * - La solución se puede pedir tras `INTENTOS_PARA_SOLUCION` intentos (o si ya se superó).
 */
export const VERSION_PROGRESO = 1;
export const PUNTOS_NIVEL: Record<NivelRetoJuego, number> = { 1: 10, 2: 20, 3: 30 };
export const BONO_PRIMER_INTENTO = 5;
export const INTENTOS_PARA_SOLUCION = 2;
export const RETOS_ABIERTOS_POR_DELANTE = 2;
/** Puntos desde los que empieza cada rango (el nombre lo pone la ventana). */
export const UMBRALES_RANGO = [0, 50, 150, 350, 600] as const;

export const INSIGNIAS_JUEGO = [
  'primerReto',
  'sinPistas',
  'alPrimero',
  'dificil',
  'poliglota',
  'lenguajeCompleto',
  'racha3',
  'racha7',
  'puntos100',
  'puntos300',
] as const;
export type InsigniaJuego = (typeof INSIGNIAS_JUEGO)[number];

export interface RetoHecho {
  intentos: number;
  pistas: number;
  solucionVista: boolean;
  /** Fecha ISO de cuando se superó; null si aún no. */
  superado: string | null;
  puntos: number;
  alPrimero: boolean;
}

export interface ProgresoJuego {
  version: number;
  /** Sonido al superar un reto: apagado por omisión. */
  sonido: boolean;
  puntos: number;
  racha: { actual: number; mejor: number; ultimoDia: string | null };
  insignias: Partial<Record<InsigniaJuego, string>>;
  retos: Record<string, RetoHecho>;
}

export const progresoVacio = (): ProgresoJuego => ({
  version: VERSION_PROGRESO,
  sonido: false,
  puntos: 0,
  racha: { actual: 0, mejor: 0, ultimoDia: null },
  insignias: {},
  retos: {},
});

const hechoVacio = (): RetoHecho => ({
  intentos: 0,
  pistas: 0,
  solucionVista: false,
  superado: null,
  puntos: 0,
  alPrimero: false,
});

const entero = (v: unknown, max: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.trunc(v))) : 0;
const esDia = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const esFecha = (v: unknown): v is string =>
  typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v));
const esObjeto = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);

/** Lo leído del disco, saneado: lo que no se entiende se descarta sin fallar. */
export function sanearProgreso(v: unknown): ProgresoJuego {
  const p = progresoVacio();
  if (!esObjeto(v)) return p;
  p.sonido = v['sonido'] === true;
  p.puntos = entero(v['puntos'], 1_000_000);
  if (esObjeto(v['racha'])) {
    const r = v['racha'];
    p.racha = {
      actual: entero(r['actual'], 100_000),
      mejor: entero(r['mejor'], 100_000),
      ultimoDia: esDia(r['ultimoDia']) ? r['ultimoDia'] : null,
    };
    p.racha.mejor = Math.max(p.racha.mejor, p.racha.actual);
  }
  if (esObjeto(v['insignias'])) {
    for (const id of INSIGNIAS_JUEGO) {
      const f = v['insignias'][id];
      if (esFecha(f)) p.insignias[id] = f;
    }
  }
  if (esObjeto(v['retos'])) {
    for (const [id, h] of Object.entries(v['retos'])) {
      if (!/^[a-z]{2,10}-\d{2}$/.test(id) || !esObjeto(h)) continue;
      p.retos[id] = {
        intentos: entero(h['intentos'], 1_000_000),
        pistas: entero(h['pistas'], 3),
        solucionVista: h['solucionVista'] === true,
        superado: esFecha(h['superado']) ? h['superado'] : null,
        puntos: entero(h['puntos'], 1000),
        alPrimero: h['alPrimero'] === true,
      };
    }
  }
  return p;
}

/** Día local `AAAA-MM-DD` de un instante. */
export function diaLocal(ms: number): string {
  const d = new Date(ms);
  const dos = (n: number): string => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

/** El día anterior a `dia` (por calendario, no restando 24 h: hay días de 23 y de 25 horas). */
export function diaAnterior(dia: string): string {
  const [a, m, d] = dia.split('-').map(Number) as [number, number, number];
  const f = new Date(a, m - 1, d - 1, 12);
  return diaLocal(f.getTime());
}

/** Puntos que da un reto según cómo se superó. */
export function puntosDeReto(
  nivel: NivelRetoJuego,
  pistas: number,
  solucionVista: boolean,
  alPrimero: boolean,
): number {
  const base = PUNTOS_NIVEL[nivel];
  if (solucionVista) return Math.round(base * 0.1);
  const conPistas = Math.round(base * (1 - 0.2 * Math.min(3, Math.max(0, pistas))));
  return conPistas + (alPrimero && pistas === 0 ? BONO_PRIMER_INTENTO : 0);
}

export function rangoDe(puntos: number): { indice: number; desde: number; hasta: number | null } {
  let indice = 0;
  for (let i = 0; i < UMBRALES_RANGO.length; i++) if (puntos >= UMBRALES_RANGO[i]!) indice = i;
  return {
    indice,
    desde: UMBRALES_RANGO[indice]!,
    hasta: UMBRALES_RANGO[indice + 1] ?? null,
  };
}

/** La racha que se muestra hoy: si el último día no fue hoy ni ayer, ya no cuenta. */
export function rachaVigente(p: ProgresoJuego, hoy: string): number {
  const u = p.racha.ultimoDia;
  return u === hoy || u === diaAnterior(hoy) ? p.racha.actual : 0;
}

/** Insignias que el progreso merece (las ya ganadas no se quitan nunca). */
export function insigniasMerecidas(p: ProgresoJuego, c: CatalogoRetos): InsigniaJuego[] {
  const superados = c.retos.filter((r) => p.retos[r.id]?.superado);
  const hecho = (r: RetoJuego): RetoHecho => p.retos[r.id]!;
  const porLenguaje = new Map<LenguajeJuego, number>();
  for (const r of superados) porLenguaje.set(r.lenguaje, (porLenguaje.get(r.lenguaje) ?? 0) + 1);
  const completo = [...porLenguaje].some(
    ([l, n]) => n === c.retos.filter((r) => r.lenguaje === l).length,
  );
  const cumple: Record<InsigniaJuego, boolean> = {
    primerReto: superados.length >= 1,
    sinPistas:
      superados.filter((r) => hecho(r).pistas === 0 && !hecho(r).solucionVista).length >= 5,
    alPrimero: superados.filter((r) => hecho(r).alPrimero).length >= 3,
    dificil: superados.some((r) => r.nivel === 3 && !hecho(r).solucionVista),
    poliglota: porLenguaje.size >= 3,
    lenguajeCompleto: completo,
    racha3: p.racha.mejor >= 3,
    racha7: p.racha.mejor >= 7,
    puntos100: p.puntos >= 100,
    puntos300: p.puntos >= 300,
  };
  return INSIGNIAS_JUEGO.filter((id) => cumple[id]);
}

export interface Ganado {
  /** Puntos de este intento (0 si falló o si el reto ya estaba superado). */
  puntos: number;
  /** Insignias nuevas de este intento. */
  insignias: InsigniaJuego[];
  /** true si con estos puntos se subió de rango. */
  subeRango: boolean;
  /** true si es la primera vez que se supera este reto. */
  primeraVez: boolean;
}

/** Anota un intento (cambia `p`) y dice qué se ganó. */
export function anotarIntento(
  p: ProgresoJuego,
  c: CatalogoRetos,
  reto: RetoJuego,
  superado: boolean,
  ahoraMs: number,
): Ganado {
  const h = (p.retos[reto.id] ??= hechoVacio());
  h.intentos++;
  const nada: Ganado = { puntos: 0, insignias: [], subeRango: false, primeraVez: false };
  if (!superado || h.superado !== null) return nada;
  const iso = new Date(ahoraMs).toISOString();
  const antes = rangoDe(p.puntos).indice;
  h.alPrimero = h.intentos === 1 && !h.solucionVista;
  h.puntos = puntosDeReto(reto.nivel, h.pistas, h.solucionVista, h.alPrimero);
  h.superado = iso;
  p.puntos += h.puntos;
  const hoy = diaLocal(ahoraMs);
  if (p.racha.ultimoDia !== hoy) {
    p.racha.actual = p.racha.ultimoDia === diaAnterior(hoy) ? p.racha.actual + 1 : 1;
    p.racha.ultimoDia = hoy;
  }
  p.racha.mejor = Math.max(p.racha.mejor, p.racha.actual);
  const nuevas = insigniasMerecidas(p, c).filter((id) => p.insignias[id] === undefined);
  for (const id of nuevas) p.insignias[id] = iso;
  return {
    puntos: h.puntos,
    insignias: nuevas,
    subeRango: rangoDe(p.puntos).indice > antes,
    primeraVez: true,
  };
}

/** Anota que se vio una pista más (cambia `p`); devuelve cuál toca mostrar, o null si no quedan. */
export function anotarPista(p: ProgresoJuego, reto: RetoJuego): number | null {
  const h = (p.retos[reto.id] ??= hechoVacio());
  if (h.pistas >= reto.pistas.length) return null;
  h.pistas++;
  return h.pistas - 1;
}

export const solucionDisponible = (h: RetoHecho | undefined): boolean =>
  h !== undefined && (h.superado !== null || h.intentos >= INTENTOS_PARA_SOLUCION);

/** Anota que se vio la solución (cambia `p`); rechaza si aún no se intentó lo suficiente. */
export function anotarSolucion(p: ProgresoJuego, reto: RetoJuego): void {
  const h = p.retos[reto.id];
  if (!solucionDisponible(h)) {
    throw new ErrorWolf(
      'herramientas.juego_solucion_bloqueada',
      'La solución se muestra después de intentarlo.',
      { intentos: INTENTOS_PARA_SOLUCION },
    );
  }
  if (h!.superado === null) h!.solucionVista = true;
}

export type EstadoRetoTablero = 'bloqueado' | 'abierto' | 'superado';

/** Lo que la ventana recibe de un reto: sin la solución, sin las pruebas ocultas y solo con las pistas ya vistas. */
export interface RetoTablero {
  id: string;
  lenguaje: LenguajeJuego;
  nivel: NivelRetoJuego;
  /** Posición en el mapa de su lenguaje, desde 1. */
  orden: number;
  titulo: TextoReto;
  enunciado: TextoReto;
  inicial: string;
  ejemplos: Pick<PruebaReto, 'entrada' | 'esperado'>[];
  pruebas: number;
  pistasTotal: number;
  pistas: TextoReto[];
  estado: EstadoRetoTablero;
  intentos: number;
  /** Puntos ganados (0 si no se superó). */
  puntos: number;
  /** Puntos que daría superarlo ahora. */
  puntosPosibles: number;
  solucionDisponible: boolean;
  solucionVista: boolean;
}

export interface LenguajeTablero {
  lenguaje: LenguajeJuego;
  versiones: string[];
  predeterminada: string | null;
  superados: number;
  total: number;
  puntos: number;
  retos: RetoTablero[];
}

export interface TableroJuego {
  catalogo: number;
  sonido: boolean;
  puntos: number;
  rango: { indice: number; desde: number; hasta: number | null };
  racha: { actual: number; mejor: number };
  superados: number;
  total: number;
  insignias: { id: InsigniaJuego; obtenida: string | null }[];
  lenguajes: LenguajeTablero[];
  intentosParaSolucion: number;
}

export function construirTablero(
  c: CatalogoRetos,
  p: ProgresoJuego,
  estado: EstadoJuego,
  ahoraMs: number,
): TableroJuego {
  const lenguajes = LENGUAJES_JUEGO.map((lenguaje): LenguajeTablero => {
    const suyos = c.retos.filter((r) => r.lenguaje === lenguaje);
    const superados = suyos.filter((r) => p.retos[r.id]?.superado).length;
    const instalado = estado.lenguajes.find((l) => l.lenguaje === lenguaje);
    const retos = suyos.map((r, i): RetoTablero => {
      const h = p.retos[r.id] ?? hechoVacio();
      const superado = h.superado !== null;
      return {
        id: r.id,
        lenguaje,
        nivel: r.nivel,
        orden: i + 1,
        titulo: r.titulo,
        enunciado: r.enunciado,
        inicial: r.inicial,
        ejemplos: r.pruebas
          .filter((x) => !x.oculta)
          .map((x) => ({ entrada: x.entrada, esperado: x.esperado })),
        pruebas: r.pruebas.length,
        pistasTotal: r.pistas.length,
        pistas: r.pistas.slice(0, h.pistas),
        estado: superado
          ? 'superado'
          : i < superados + RETOS_ABIERTOS_POR_DELANTE
            ? 'abierto'
            : 'bloqueado',
        intentos: h.intentos,
        puntos: superado ? h.puntos : 0,
        puntosPosibles: superado
          ? h.puntos
          : puntosDeReto(r.nivel, h.pistas, h.solucionVista, h.intentos === 0),
        solucionDisponible: solucionDisponible(h),
        solucionVista: h.solucionVista,
      };
    });
    return {
      lenguaje,
      versiones: instalado?.versiones ?? [],
      predeterminada: instalado?.predeterminada ?? null,
      superados,
      total: suyos.length,
      puntos: retos.reduce((s, r) => s + r.puntos, 0),
      retos,
    };
  });
  return {
    catalogo: c.version,
    sonido: p.sonido,
    puntos: p.puntos,
    rango: rangoDe(p.puntos),
    racha: { actual: rachaVigente(p, diaLocal(ahoraMs)), mejor: p.racha.mejor },
    superados: lenguajes.reduce((s, l) => s + l.superados, 0),
    total: c.retos.length,
    insignias: INSIGNIAS_JUEGO.map((id) => ({ id, obtenida: p.insignias[id] ?? null })),
    lenguajes,
    intentosParaSolucion: INTENTOS_PARA_SOLUCION,
  };
}

export interface DepsProgresoJuego {
  ruta: string;
  ahora?: () => number;
  /** Solo para pruebas. */
  escribir?: (ruta: string, datos: Buffer) => Promise<void>;
}

/** El archivo del progreso: se lee una vez, y cada cambio se escribe entero, en orden y de forma atómica. */
export class AlmacenProgresoJuego {
  private dato: ProgresoJuego | null = null;
  private cola: Promise<unknown> = Promise.resolve();

  constructor(private readonly deps: DepsProgresoJuego) {}

  ahora(): number {
    return (this.deps.ahora ?? Date.now)();
  }

  async leer(): Promise<ProgresoJuego> {
    if (this.dato === null) {
      let crudo: unknown = null;
      try {
        crudo = JSON.parse(await readFile(this.deps.ruta, 'utf8'));
      } catch {
        // No existe todavía o está dañado: se empieza de cero (el archivo se reescribe entero).
      }
      this.dato ??= sanearProgreso(crudo);
    }
    return this.dato;
  }

  /** Aplica un cambio y lo guarda. Si guardar falla, el cambio no queda en memoria. */
  cambiar<T>(fn: (p: ProgresoJuego) => T): Promise<T> {
    const turno = this.cola.then(async () => {
      const actual = await this.leer();
      const copia = structuredClone(actual);
      const res = fn(copia);
      await mkdir(path.dirname(this.deps.ruta), { recursive: true });
      const datos = Buffer.from(`${JSON.stringify(copia, null, 2)}\n`, 'utf8');
      await (this.deps.escribir ?? escribirAtomico)(this.deps.ruta, datos);
      this.dato = copia;
      return res;
    });
    this.cola = turno.catch(() => undefined);
    return turno;
  }

  /** Borra todo el progreso; la preferencia de sonido se conserva. */
  reiniciar(): Promise<void> {
    return this.cambiar((p) => {
      const sonido = p.sonido;
      Object.assign(p, progresoVacio(), { sonido });
    });
  }
}
