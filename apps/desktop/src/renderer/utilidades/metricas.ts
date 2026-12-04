import type { EstadoServicio, MuestraSistema, PuertoEnUso } from '../../shared/api';
import { formatearNumero, textos } from '../i18n';

/** Muestras en 5 minutos a una cada 3 s. */
export const MUESTRAS_VENTANA = 100;
/** RAM usada (fracción) a partir de la cual se avisa. */
export const UMBRAL_RAM_ALTA = 0.9;

/** Lo mínimo de `document` que necesita el muestreo (en las pruebas, uno falso). */
export interface DocumentoVisible {
  readonly hidden: boolean;
  addEventListener(tipo: 'visibilitychange', fn: () => void): void;
  removeEventListener(tipo: 'visibilitychange', fn: () => void): void;
}

export interface ControlMuestreo {
  /** Al entrar en la pantalla: muestrea si la ventana está visible. */
  entrar(): void;
  /** Al salir de la pantalla: pausa y deja de mirar la visibilidad. */
  salir(): void;
  readonly activo: boolean;
}

/**
 * Pide muestras solo mientras la pantalla está abierta y la ventana visible: al ocultarse pausa
 * y al volver reanuda. Las llamadas repetidas no se reenvían (solo los cambios).
 */
export function crearMuestreo(d: {
  iniciar: () => Promise<void>;
  pausar: () => Promise<void>;
  documento: DocumentoVisible;
  alError?: (e: unknown) => void;
}): ControlMuestreo {
  let enPantalla = false;
  let corriendo = false;
  const fallo = (e: unknown): void => d.alError?.(e);

  const aplicar = (): void => {
    const debe = enPantalla && !d.documento.hidden;
    if (debe === corriendo) return;
    corriendo = debe;
    void (debe ? d.iniciar() : d.pausar()).catch(fallo);
  };

  return {
    entrar() {
      if (enPantalla) return;
      enPantalla = true;
      d.documento.addEventListener('visibilitychange', aplicar);
      aplicar();
    },
    salir() {
      if (!enPantalla) return;
      enPantalla = false;
      d.documento.removeEventListener('visibilitychange', aplicar);
      aplicar();
    },
    get activo() {
      return corriendo;
    },
  };
}

/** Agrega una muestra a la serie y deja solo las de la ventana de 5 minutos. */
export function agregarMuestra(
  serie: readonly MuestraSistema[],
  m: MuestraSistema,
  max = MUESTRAS_VENTANA,
): MuestraSistema[] {
  if (serie.length && serie[serie.length - 1]!.marca >= m.marca) return [...serie];
  const nueva = [...serie, m];
  return nueva.length > max ? nueva.slice(nueva.length - max) : nueva;
}

/** Unidades con contadores de actividad en la última muestra (D2b); vacío si no hay. */
export function unidadesConActividad(m: MuestraSistema | null): string[] {
  return (m?.discos ?? []).map((d) => d.unidad);
}

/**
 * Unidad que muestra la tarjeta «Disco» (D2b): la elegida si sigue existiendo; si no, la de la
 * carpeta de datos de WolfCore, luego C: y por último la primera. null si no hay ninguna.
 */
export function unidadDiscoElegida(
  disponibles: readonly string[],
  preferida: string | null,
  carpetaDatos: string | null,
): string | null {
  const norma = (u: string | null | undefined): string => (u ?? '').slice(0, 2).toUpperCase();
  const hay = (u: string): boolean => disponibles.includes(u);
  if (preferida && hay(norma(preferida))) return norma(preferida);
  const deDatos = norma(carpetaDatos);
  if (/^[A-Z]:$/.test(deDatos) && hay(deDatos)) return deDatos;
  if (hay('C:')) return 'C:';
  return disponibles[0] ?? null;
}

/**
 * Serie de una unidad a lo largo de las muestras: actividad (%), lectura y escritura (B/s). Una
 * muestra sin esa unidad (o sin contadores) aporta 0, así las tres series miden lo mismo.
 */
export function serieDisco(
  serie: readonly MuestraSistema[],
  unidad: string | null,
): { actividad: number[]; lectura: number[]; escritura: number[] } {
  const res = { actividad: [] as number[], lectura: [] as number[], escritura: [] as number[] };
  for (const m of serie) {
    const d = unidad ? m.discos?.find((x) => x.unidad === unidad) : undefined;
    res.actividad.push(d?.actividad ?? 0);
    res.lectura.push(d?.lecturaBps ?? 0);
    res.escritura.push(d?.escrituraBps ?? 0);
  }
  return res;
}

/**
 * Trazo SVG de una serie en un lienzo `ancho`×`alto`. La serie se alinea a la derecha sobre
 * `ranuras` posiciones (las que faltan quedan vacías a la izquierda). Devuelve la línea y el área.
 */
export function trazoSerie(
  valores: readonly number[],
  opciones: { ancho: number; alto: number; max: number; ranuras?: number },
): { linea: string; area: string } {
  const { ancho, alto } = opciones;
  const ranuras = Math.max(2, opciones.ranuras ?? MUESTRAS_VENTANA);
  const max = opciones.max > 0 ? opciones.max : 1;
  const vals = valores.slice(-ranuras);
  if (!vals.length) return { linea: '', area: '' };
  const paso = ancho / (ranuras - 1);
  const desde = ranuras - vals.length;
  const r = (n: number): number => Math.round(n * 100) / 100;
  const puntos = vals.map((v, i) => {
    const x = r((desde + i) * paso);
    const acotado = Math.min(max, Math.max(0, Number.isFinite(v) ? v : 0));
    const y = r(alto - (acotado / max) * alto);
    return [x, y] as const;
  });
  if (puntos.length === 1) puntos.unshift([r(Math.max(0, puntos[0]![0] - paso)), puntos[0]![1]]);
  const linea = puntos.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const area = `${linea} L${puntos[puntos.length - 1]![0]} ${alto} L${puntos[0]![0]} ${alto} Z`;
  return { linea, area };
}

export function formatoBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '—';
  const unidades = textos.unidades.bytes;
  let v = n;
  let u = 0;
  while (v >= 1024 && u < unidades.length - 1) {
    v /= 1024;
    u++;
  }
  const dec = u === 0 || v >= 100 ? 0 : v >= 10 ? 1 : 2;
  return `${formatearNumero(v, { maximumFractionDigits: dec, minimumFractionDigits: 0 })} ${unidades[u]}`;
}

export function formatoBps(n: number): string {
  return `${formatoBytes(n)}${textos.unidades.porSegundo}`;
}

export function formatoPorcentaje(n: number): string {
  if (!Number.isFinite(n)) return '—';
  // Intl con `style: 'percent'` pone el signo y el espacio como los usa cada idioma
  // («41%» en inglés, «41 %» en español y alemán, «%41» en turco).
  return formatearNumero(n / 100, {
    style: 'percent',
    maximumFractionDigits: n < 10 ? 1 : 0,
  });
}

/** Tiempo encendido: "45 s", "12 min", "3 h 5 min", "2 d 4 h". */
export function formatoDuracion(segundos: number): string {
  if (!Number.isFinite(segundos) || segundos < 0) return '—';
  const s = Math.floor(segundos);
  const u = textos.unidades;
  if (s < 60) return `${s} ${u.segundos}`;
  const min = Math.floor(s / 60);
  if (min < 60) return `${min} ${u.minutos}`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} ${u.horas} ${min % 60} ${u.minutos}`;
  return `${Math.floor(h / 24)} ${u.dias} ${h % 24} ${u.horas}`;
}

/** Servicio al que pertenece un proceso del supervisor ('php-8.4-0' → 'php-8.4'). */
export function servicioDeProceso(idSupervisor: string): string {
  const php = /^(php-\d+\.\d+)-\d+$/.exec(idSupervisor);
  return php ? php[1]! : idSupervisor;
}

export type TipoAlerta = 'conflicto' | 'externo' | 'ramAlta' | 'huerfano';

export interface AlertaPanel {
  clave: string;
  tipo: TipoAlerta;
  texto: string;
  /** Proceso ajeno que se puede finalizar (con confirmación). */
  proceso?: { pid: number; nombre: string; creado: string | null };
}

const ta = textos.panel.alertas;
const esPhpCgi = (nombre: string): boolean => /^php-cgi(\.exe)?$/i.test(nombre);
/** Programas sueltos: si el dueño del puerto es ese mismo programa, está abierto fuera de la app. */
const PROGRAMAS_SUELTOS: readonly string[] = ['ollama', 'mailpit', 'meilisearch'];
const esElMismoPrograma = (proceso: string, servicio: string): boolean =>
  PROGRAMAS_SUELTOS.includes(servicio) && proceso.replace(/\.exe$/i, '').toLowerCase() === servicio;

/**
 * De quién es un proceso que escucha en `puertos`, según el `origen` que da el núcleo (P6b): de
 * una sesión anterior de WolfCore Dev (y si quedó abierto con permisos de administrador o desde
 * otra cuenta), de otro programa o, si no se pudo saber, sin afirmar nada.
 */
export function textoOrigen(p: PuertoEnUso, puertos: number[]): string {
  const o = p.origen;
  if (!o || o.deWolfcore === null) return ta.huerfanoSinOrigen(p.pid, puertos);
  if (!o.deWolfcore) return ta.huerfanoAjeno(p.nombre, p.pid, puertos);
  if (o.privilegio === 'elevado') return ta.huerfanoAdmin(p.nombre, p.pid, puertos);
  if (o.privilegio !== 'usuario') return ta.huerfanoOtraCuenta(p.nombre, p.pid, puertos);
  return ta.huerfanoAnterior(p.nombre, p.pid, puertos);
}

/**
 * Alertas del panel:
 * - un puerto de un servicio que no está encendido lo usa un programa ajeno (o un servidor que
 *   dejó una sesión anterior de WolfCore Dev, y entonces se dice así);
 * - la RAM del equipo pasa del umbral;
 * - un php-cgi que no es de esta sesión escucha en un puerto (`textoOrigen` dice de quién es).
 */
export function calcularAlertas(d: {
  muestra: MuestraSistema | null;
  puertos: readonly PuertoEnUso[];
  servicios: readonly Pick<EstadoServicio, 'id' | 'nombre' | 'estado' | 'puertos'>[];
}): AlertaPanel[] {
  const alertas: AlertaPanel[] = [];
  const vistos = new Set<number>();
  const ajenoEn = new Map<number, PuertoEnUso>();
  for (const p of d.puertos) if (!p.propio && !ajenoEn.has(p.puerto)) ajenoEn.set(p.puerto, p);

  for (const s of d.servicios) {
    if (s.estado === 'encendido' || s.estado === 'externo') continue;
    for (const puerto of s.puertos) {
      const ajeno = ajenoEn.get(puerto);
      if (!ajeno || esPhpCgi(ajeno.nombre)) continue;
      vistos.add(ajeno.pid);
      const mismo = esElMismoPrograma(ajeno.nombre, s.id);
      alertas.push({
        clave: `conflicto-${s.id}-${puerto}`,
        tipo: mismo ? 'externo' : 'conflicto',
        texto: mismo
          ? ta.externo(s.nombre, ajeno.nombre)
          : ajeno.origen?.deWolfcore
            ? `${ta.ocupado(s.nombre, puerto)} ${textoOrigen(ajeno, [puerto])}`
            : ta.conflicto(s.nombre, puerto, ajeno.nombre, ajeno.pid),
        proceso: { pid: ajeno.pid, nombre: ajeno.nombre, creado: ajeno.creado },
      });
    }
  }

  const m = d.muestra;
  if (m && m.ramTotal > 0 && m.ramUsada / m.ramTotal >= UMBRAL_RAM_ALTA) {
    alertas.push({
      clave: 'ram-alta',
      tipo: 'ramAlta',
      texto: ta.ramAlta(Math.round((m.ramUsada / m.ramTotal) * 100)),
    });
  }

  const huerfanos = new Map<number, PuertoEnUso[]>();
  for (const p of d.puertos) {
    if (p.propio || !esPhpCgi(p.nombre) || vistos.has(p.pid)) continue;
    huerfanos.set(p.pid, [...(huerfanos.get(p.pid) ?? []), p]);
  }
  for (const [pid, ps] of huerfanos) {
    const p = ps[0]!;
    alertas.push({
      clave: `huerfano-${pid}`,
      tipo: 'huerfano',
      texto: textoOrigen(
        p,
        ps.map((x) => x.puerto),
      ),
      proceso: { pid, nombre: p.nombre, creado: p.creado },
    });
  }
  return alertas;
}

/** Siglas del bus de un disco tal como se escriben en cualquier idioma (sin traducir). */
const SIGLAS_BUS: Record<string, string | null> = {
  nvme: 'NVMe',
  sata: 'SATA',
  ata: 'ATA',
  sas: 'SAS',
  scsi: 'SCSI',
  usb: 'USB',
  raid: 'RAID',
  otro: null,
};

/**
 * Tipo de una unidad para la tarjeta «Disco»: «SSD NVMe», «SSD SATA», «HDD», «SSD USB»… Windows
 * no dice la forma (M.2 o 2,5"), solo el medio y el bus. Un NVMe siempre es de estado sólido.
 * `null` si no se sabe ni el medio ni el bus.
 */
export function textoTipoUnidad(
  medio: string | null | undefined,
  bus: string | null | undefined,
): string | null {
  const siglaBus = bus ? (SIGLAS_BUS[bus] ?? null) : null;
  const m = medio === 'ssd' || bus === 'nvme' ? 'SSD' : medio === 'hdd' ? 'HDD' : null;
  const partes = [m, siglaBus].filter((x): x is string => !!x);
  return partes.length > 0 ? partes.join(' ') : null;
}
