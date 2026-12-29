/**
 * Agenda (P10): calendario, recordatorios y notas guardados en `etc/agenda.json` (escritura
 * atómica, una a la vez), `.ics` de entrada y salida, vista de solo lectura de Google Calendar y un
 * programador de recordatorios que vive en el proceso principal: suena con la ventana oculta en la
 * bandeja y, si la app estaba cerrada, lo que se perdió queda como pendiente para mostrarlo al
 * abrir.
 *
 * Todo el tiempo y la red llegan por parámetro (reloj, zona, `fetch`, temporizador): las pruebas no
 * esperan ni tocan la red.
 */
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { ErrorWolf, esErrorWolf } from '../errores';
import { escribirAtomico } from '../sitios/urlbase';
import { proximaOcurrencia, REPETICIONES, sinBom, zonaLocal, zonaValida } from './fechas';
import { CERCANO_TARDE_MS, cercanoDeEvento, tocaInsistir } from './cercanos';
import { bajarIcal, validarUrlGoogleIcal, type FetchIcal } from './google';
import { analizarIcs, generarIcs } from './ics';
import { SONIDOS_RELOJ } from '../reloj/constantes';
import {
  AGENDA_VACIA,
  APLAZAR_MAX_MS,
  ArchivoAgendaSchema,
  AVISOS_POSPONER_MIN,
  AVISOS_PREVIOS_MIN,
  GOOGLE_REFRESCO_MS,
  GOOGLE_REINTENTO_MS,
  LIMITES_AGENDA,
  PREVIOS_EVENTO_MIN,
  type ArchivoAgenda,
  type AvisoAgenda,
  type EstadoAgenda,
  type EstadoGoogle,
  type EventoSincronizable,
  type Evento,
  type EventoExterno,
  type Nota,
  type Pendiente,
  type ProximoAgenda,
  type Recordatorio,
} from './tipos';

const DIA_MS = 86_400_000;
/** Pasado este tiempo desde la hora programada, un aviso se considera «perdido». */
const TOLERANCIA_PERDIDO_MS = 90_000;
const TICK_MS = 10_000;

/** Lo que la Agenda usa del almacén cifrado de la app para la dirección de Google. */
export interface SecretoGoogle {
  disponible(): boolean;
  leer(): Promise<string | null>;
  guardar(valor: string): Promise<void>;
  borrar(): Promise<void>;
}

export interface DepsAgenda {
  ruta: string;
  ahora?: () => number;
  zona?: () => string;
  /** Un recordatorio sonó (o se perdió): la app muestra su aviso y el sistema su notificación. */
  alAviso: (a: AvisoAgenda) => void;
  /** Cambió algo de la agenda (la interfaz recarga). */
  alCambio: () => void;
  fetch?: FetchIcal;
  secreto?: () => SecretoGoogle | null;
  /** Llama a `fn` cada `ms`; devuelve cómo pararlo. Las pruebas no lo usan: llaman a `revisar`. */
  cada?: (fn: () => void, ms: number) => () => void;
}

// ---------------------------------------------------------------- entradas (lo que llega de fuera)

const idProyecto = z.string().min(1).max(128).nullable();
const instante = z.number().int().min(0).max(8_640_000_000_000_000);
const textoTitulo = z.string().trim().min(1).max(LIMITES_AGENDA.titulo);

const EntradaEvento = z.object({
  titulo: textoTitulo,
  inicio: instante,
  duracionMin: z.number().int().min(0).max(LIMITES_AGENDA.duracionMin),
  todoElDia: z.boolean(),
  notas: z.string().max(LIMITES_AGENDA.notasEvento),
  proyectoId: idProyecto,
  avisar: z.boolean().default(true),
});
export type EntradaEvento = z.infer<typeof EntradaEvento>;

const EntradaRecordatorio = z.object({
  titulo: textoTitulo,
  cuando: instante,
  repetir: z.enum(REPETICIONES),
  proyectoId: idProyecto,
  // P4b: opcionales (quien no los manda obtiene lo de siempre).
  motivo: z.string().trim().max(LIMITES_AGENDA.motivo).default(''),
  avisosPrevios: z
    .array(z.number().int())
    .max(AVISOS_PREVIOS_MIN.length * 2)
    .default([])
    .transform((l) => AVISOS_PREVIOS_MIN.filter((m) => l.includes(m))),
  sonido: z.enum(SONIDOS_RELOJ).default('suave'),
  insistir: z.boolean().default(true),
});
export type EntradaRecordatorio = z.infer<typeof EntradaRecordatorio>;

const EntradaNota = z.object({
  titulo: z.string().trim().max(LIMITES_AGENDA.titulo),
  cuerpo: z.string().max(LIMITES_AGENDA.cuerpoNota),
  etiquetas: z
    .array(z.string().trim().min(1).max(LIMITES_AGENDA.etiqueta))
    .max(LIMITES_AGENDA.etiquetas),
  fijada: z.boolean(),
  proyectoId: idProyecto,
});
export type EntradaNota = z.infer<typeof EntradaNota>;

function leerEntrada<T>(
  esquema: z.ZodType<T, unknown>,
  v: unknown,
  codigo: 'agenda.evento_invalido' | 'agenda.recordatorio_invalido' | 'agenda.nota_invalida',
): T {
  const r = esquema.safeParse(v);
  if (!r.success) throw new ErrorWolf(codigo, 'Los datos no son válidos.');
  return r.data;
}

/** Los avisos de un evento recién puesto: lo que ya pasó se da por dado. */
const avisosDeEvento = (
  inicio: number,
  ahora: number,
): Pick<Evento, 'previosDados' | 'ultimoInsistir' | 'callarHasta'> => ({
  previosDados: PREVIOS_EVENTO_MIN.filter((m) => inicio - m * 60_000 <= ahora),
  ultimoInsistir: ahora,
  callarHasta: null,
});

const idNuevo = (): string => randomBytes(8).toString('hex');

/**
 * P4b: el aviso previo que toca dar ahora (minutos de antelación), o null. Toca cuando ya se entró
 * en su ventana (`proximo - minutos`), el recordatorio aún no venció y ese aviso no se dio. De
 * varios pendientes vale el más cercano a la hora.
 */
export function previoQueToca(
  r: Pick<Recordatorio, 'proximo' | 'previosDados'> & {
    avisosPrevios: readonly number[];
    callarHasta?: number | null;
  },
  ahora: number,
): number | null {
  if (r.proximo === null || r.proximo <= ahora) return null;
  // «No mostrar hasta la hora» también calla los avisos previos.
  if ((r.callarHasta ?? 0) >= r.proximo) return null;
  const falta = r.proximo - ahora;
  const tocan = r.avisosPrevios.filter((m) => !r.previosDados.includes(m) && falta <= m * 60_000);
  return tocan.length === 0 ? null : Math.min(...tocan);
}

/** Los avisos previos de un evento, con la misma forma que los de un recordatorio. */
const previosDeEvento = (
  e: Evento,
): Parameters<typeof previoQueToca>[0] & { avisosPrevios: readonly number[] } => ({
  proximo: e.inicio,
  avisosPrevios: e.avisar && !e.todoElDia ? PREVIOS_EVENTO_MIN : [],
  previosDados: e.previosDados,
  callarHasta: e.callarHasta,
});

export interface ResultadoImportacion {
  importados: number;
  duplicados: number;
  omitidos: number;
  truncado: boolean;
}

export class Agenda {
  private datos: ArchivoAgenda | null = null;
  private cola: Promise<unknown> = Promise.resolve();
  private parar: (() => void) | null = null;
  private revisando = false;
  private googleEventos: EventoExterno[] = [];
  private google: {
    final: string | null;
    ultima: number | null;
    error: string | null;
    proximo: number;
    fallos: number;
    cortado: boolean;
  } = {
    final: null,
    ultima: null,
    error: null,
    proximo: 0,
    fallos: 0,
    cortado: false,
  };
  private refrescandoGoogle: Promise<void> | null = null;

  constructor(private readonly d: DepsAgenda) {}

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  private zona(): string {
    const z = (this.d.zona ?? zonaLocal)();
    return zonaValida(z) ? z : 'UTC';
  }

  // ------------------------------------------------------------ almacenamiento

  private async cargar(): Promise<ArchivoAgenda> {
    if (this.datos) return this.datos;
    let texto: string | null = null;
    try {
      texto = await readFile(this.d.ruta, 'utf8');
    } catch (e) {
      // «No existe» en cualquier sistema: Windows da ENOENT y Linux/macOS dan ENOTDIR si una parte
      // del camino es un archivo (fallaba en la CI de Linux y macOS).
      const codigo = (e as NodeJS.ErrnoException).code;
      if (codigo !== 'ENOENT' && codigo !== 'ENOTDIR') throw e;
    }
    if (texto === null) return (this.datos = AGENDA_VACIA());
    let crudo: unknown = null;
    try {
      crudo = JSON.parse(sinBom(texto));
    } catch {
      crudo = null;
    }
    const r = ArchivoAgendaSchema.safeParse(crudo);
    if (!r.success) {
      // Un archivo roto no se pisa: se aparta con su fecha y se empieza de cero.
      const fecha = new Date(this.ahora()).toISOString().replace(/[:.]/g, '-');
      await rename(this.d.ruta, `${this.d.ruta}.corrupto-${fecha}`).catch(() => undefined);
      return (this.datos = AGENDA_VACIA());
    }
    return (this.datos = r.data);
  }

  /**
   * Aplica un cambio sobre una copia, la guarda de forma atómica y solo entonces la adopta: si
   * escribir falla, la memoria sigue igual que el disco.
   */
  private mutar<T>(fn: (a: ArchivoAgenda) => T): Promise<T> {
    const paso = async (): Promise<T> => {
      const actual = await this.cargar();
      const borrador: ArchivoAgenda = {
        ...actual,
        eventos: [...actual.eventos],
        recordatorios: [...actual.recordatorios],
        notas: [...actual.notas],
        pendientes: [...actual.pendientes],
        google: { ...actual.google },
      };
      const salida = fn(borrador);
      await mkdir(path.dirname(this.d.ruta), { recursive: true });
      await escribirAtomico(
        this.d.ruta,
        Buffer.from(JSON.stringify(borrador, null, 2) + '\n', 'utf8'),
      );
      this.datos = borrador;
      return salida;
    };
    const r = this.cola.then(paso, paso);
    this.cola = r.catch(() => undefined);
    return r;
  }

  private cambio(): void {
    try {
      this.d.alCambio();
    } catch {
      // un oyente que falla no rompe la agenda
    }
  }

  // ------------------------------------------------------------ ciclo de vida

  /** Carga, atiende lo que venció con la app cerrada y arranca el programador. */
  async iniciar(): Promise<void> {
    const g = (await this.cargar()).google;
    if (g.activo) await this.leerFinalGoogle();
    await this.revisar(true);
    this.parar?.();
    const cada =
      this.d.cada ??
      ((fn, ms) => {
        const t = setInterval(fn, ms);
        t.unref();
        return () => clearInterval(t);
      });
    this.parar = cada(() => void this.revisar(false).catch(() => undefined), TICK_MS);
  }

  detener(): void {
    this.parar?.();
    this.parar = null;
  }

  // ------------------------------------------------------------ programador de recordatorios

  /**
   * Un paso del programador: dispara lo que venció y renueva la vista de Google si toca.
   * `alIniciar`: lo vencido pasó con la app cerrada (si fue hace más de un instante, es «perdido»).
   */
  async revisar(alIniciar = false): Promise<void> {
    if (this.revisando) return;
    this.revisando = true;
    try {
      const actual = await this.cargar();
      const ahora = this.ahora();
      const zona = this.zona();
      // Sin nada vencido no se escribe el archivo (el programador pasa cada pocos segundos).
      const vence =
        actual.recordatorios.some(
          (r) =>
            (r.proximo !== null && r.proximo <= ahora) ||
            (r.aplazadoHasta !== null && r.aplazadoHasta <= ahora) ||
            previoQueToca(r, ahora) !== null ||
            tocaInsistir(r, ahora),
        ) ||
        actual.eventos.some(
          (e) =>
            previoQueToca(previosDeEvento(e), ahora) !== null ||
            tocaInsistir(cercanoDeEvento(e, zona), ahora),
        );
      const avisos = vence ? await this.mutar((a) => this.dispararVencidos(a, alIniciar)) : [];
      for (const av of avisos) {
        try {
          this.d.alAviso(av);
        } catch {
          // idem
        }
      }
      if (avisos.length > 0) this.cambio();
      const g = (await this.cargar()).google;
      if (g.activo && this.ahora() >= this.google.proximo)
        void this.refrescarGoogle().catch(() => undefined);
    } finally {
      this.revisando = false;
    }
  }

  private dispararVencidos(a: ArchivoAgenda, alIniciar: boolean): AvisoAgenda[] {
    const ahora = this.ahora();
    const avisos: AvisoAgenda[] = [];
    const sonar = (r: Recordatorio, programado: number): void => {
      const perdido = alIniciar && ahora - programado > TOLERANCIA_PERDIDO_MS;
      const previo = a.pendientes.findIndex((p) => p.recordatorioId === r.id);
      const p: Pendiente = {
        id: idNuevo(),
        recordatorioId: r.id,
        titulo: r.titulo,
        programado,
        disparado: ahora,
        perdido,
        motivo: r.motivo,
        sonido: r.sonido,
      };
      // Un mismo recordatorio no acumula avisos: queda el más reciente.
      if (previo >= 0) a.pendientes.splice(previo, 1);
      a.pendientes.push(p);
      if (a.pendientes.length > LIMITES_AGENDA.pendientes) a.pendientes.shift();
      avisos.push({
        id: p.id,
        recordatorioId: r.id,
        titulo: r.titulo,
        programado,
        disparado: ahora,
        perdido,
        motivo: r.motivo,
        sonido: r.sonido,
      });
    };
    a.recordatorios = a.recordatorios.map((r) => {
      let nuevo = r;
      if (r.aplazadoHasta !== null && r.aplazadoHasta <= ahora) {
        sonar(r, r.aplazadoHasta);
        nuevo = { ...nuevo, aplazadoHasta: null };
      }
      if (r.proximo !== null && r.proximo <= ahora) {
        sonar(r, r.proximo);
        // El disparo siguiente empieza con sus avisos previos sin dar.
        nuevo = {
          ...nuevo,
          proximo: proximaOcurrencia(r.cuando, r.repetir, r.zona, ahora),
          previosDados: [],
          ultimoInsistir: null,
          callarHasta: null,
        };
      }
      // P4b: aviso previo. Si se juntaron varios (la app estuvo cerrada), se da uno solo, el más
      // cercano a la hora, y los anteriores quedan como dados.
      const previo = previoQueToca(nuevo, ahora);
      if (previo !== null && nuevo.proximo !== null) {
        avisos.push({
          id: idNuevo(),
          recordatorioId: r.id,
          titulo: r.titulo,
          programado: nuevo.proximo,
          disparado: ahora,
          perdido: false,
          motivo: r.motivo,
          sonido: r.sonido,
          previoMin: previo,
        });
        nuevo = {
          ...nuevo,
          previosDados: nuevo.avisosPrevios.filter(
            (m) => m >= previo || nuevo.previosDados.includes(m),
          ),
          ultimoInsistir: ahora,
        };
      } else if (tocaInsistir(nuevo, ahora) && nuevo.proximo !== null) {
        avisos.push({
          id: idNuevo(),
          recordatorioId: r.id,
          titulo: r.titulo,
          programado: nuevo.proximo,
          disparado: ahora,
          perdido: false,
          motivo: r.motivo,
          sonido: r.sonido,
          previoMin: Math.round((nuevo.proximo - ahora) / 60_000),
          insistente: true,
        });
        nuevo = { ...nuevo, ultimoInsistir: ahora };
      }
      return nuevo;
    });
    const zona = this.zona();
    a.eventos = a.eventos.map((e) => {
      const previo = previoQueToca(previosDeEvento(e), ahora);
      if (previo === null && !tocaInsistir(cercanoDeEvento(e, zona), ahora)) return e;
      avisos.push({
        id: idNuevo(),
        recordatorioId: e.id,
        titulo: e.titulo,
        programado: e.inicio,
        disparado: ahora,
        perdido: false,
        motivo: '',
        sonido: 'suave',
        previoMin: previo ?? Math.max(1, Math.round((e.inicio - ahora) / 60_000)),
        ...(previo === null ? { insistente: true as const } : {}),
        evento: true,
      });
      return {
        ...e,
        previosDados:
          previo === null ? e.previosDados : PREVIOS_EVENTO_MIN.filter((m) => m >= previo),
        ultimoInsistir: ahora,
      };
    });
    return avisos;
  }

  // ------------------------------------------------------------ estado

  async estado(): Promise<EstadoAgenda> {
    const a = await this.cargar();
    return {
      eventos: a.eventos,
      recordatorios: a.recordatorios,
      notas: a.notas,
      pendientes: a.pendientes,
      google: this.estadoGoogle(a),
    };
  }

  /**
   * Lo que viene, para otros canales (Telegram): eventos, recordatorios y, si hay, los de Google
   * dentro del horizonte (7 días por omisión), ordenados por hora. Sin notas ni proyectos.
   */
  async proximos(cantidad = 5, horizonteMs = 7 * DIA_MS): Promise<ProximoAgenda[]> {
    const a = await this.cargar();
    const ahora = this.ahora();
    const limite = ahora + horizonteMs;
    const lista: ProximoAgenda[] = [];
    for (const e of a.eventos)
      if (e.inicio >= ahora && e.inicio <= limite)
        lista.push({ tipo: 'evento', titulo: e.titulo, cuando: e.inicio });
    for (const r of a.recordatorios) {
      const t =
        r.aplazadoHasta !== null && (r.proximo === null || r.aplazadoHasta < r.proximo)
          ? r.aplazadoHasta
          : r.proximo;
      if (t !== null && t >= ahora && t <= limite)
        lista.push({ tipo: 'recordatorio', titulo: r.titulo, cuando: t });
    }
    for (const g of this.googleEventos)
      if (g.inicio >= ahora && g.inicio <= limite)
        lista.push({ tipo: 'google', titulo: g.titulo, cuando: g.inicio });
    return lista.sort((x, y) => x.cuando - y.cuando).slice(0, Math.max(0, Math.min(50, cantidad)));
  }

  /**
   * Eventos (propios y, aparte, los de Google) entre `desde` y `hasta`, para sincronizar con otro
   * calendario desde un asistente (MCP). Las notas van recortadas; sin proyectos ni ids internos.
   */
  async paraSincronizar(desde: number, hasta: number): Promise<EventoSincronizable[]> {
    const a = await this.cargar();
    const dentro = (x: { inicio: number }): boolean => x.inicio >= desde && x.inicio <= hasta;
    const corta = (n: string): string => (n.length > 500 ? `${n.slice(0, 500)}…` : n);
    const lista: EventoSincronizable[] = [
      ...a.eventos.filter(dentro).map((e) => ({
        origen: 'wolfcore' as const,
        titulo: e.titulo,
        inicio: e.inicio,
        duracionMin: e.duracionMin,
        todoElDia: e.todoElDia,
        notas: corta(e.notas),
      })),
      // Lo que se mandó desde aquí a Google vuelve con su UID: no se lista dos veces.
      ...this.googleEventos
        .filter((g) => dentro(g) && !esPropio(g.id.slice(0, g.id.lastIndexOf('|')), a.eventos))
        .map((g) => ({
          origen: 'google' as const,
          titulo: g.titulo,
          inicio: g.inicio,
          duracionMin: g.duracionMin,
          todoElDia: g.todoElDia,
          notas: corta(g.notas),
        })),
    ];
    return lista.sort((x, y) => x.inicio - y.inicio).slice(0, 500);
  }

  // ------------------------------------------------------------ eventos

  async crearEvento(entrada: unknown): Promise<Evento> {
    const e = leerEntrada(EntradaEvento, entrada, 'agenda.evento_invalido');
    const ahora = this.ahora();
    const nuevo: Evento = {
      id: idNuevo(),
      ...e,
      uidIcs: null,
      creado: ahora,
      modificado: ahora,
      ...avisosDeEvento(e.inicio, ahora),
    };
    await this.mutar((a) => {
      if (a.eventos.length >= LIMITES_AGENDA.eventos) throw limite(LIMITES_AGENDA.eventos);
      a.eventos.push(nuevo);
    });
    this.cambio();
    return nuevo;
  }

  async editarEvento(id: string, entrada: unknown): Promise<Evento> {
    const e = leerEntrada(EntradaEvento, entrada, 'agenda.evento_invalido');
    const r = await this.mutar((a) => {
      const i = a.eventos.findIndex((x) => x.id === id);
      const previo = a.eventos[i];
      if (!previo) throw noExiste();
      const ahora = this.ahora();
      const nuevo: Evento = {
        ...previo,
        ...e,
        modificado: ahora,
        // Con otra fecha, los avisos vuelven a empezar.
        ...(previo.inicio === e.inicio ? {} : avisosDeEvento(e.inicio, ahora)),
      };
      a.eventos[i] = nuevo;
      return nuevo;
    });
    this.cambio();
    return r;
  }

  async borrarEvento(id: string): Promise<void> {
    await this.mutar((a) => {
      const n = a.eventos.length;
      a.eventos = a.eventos.filter((x) => x.id !== id);
      if (a.eventos.length === n) throw noExiste();
    });
    this.cambio();
  }

  // ------------------------------------------------------------ recordatorios

  private armar(entrada: EntradaRecordatorio, previo?: Recordatorio): Recordatorio {
    const ahora = this.ahora();
    const zona = previo?.zona ?? this.zona();
    const proximo = proximaOcurrencia(entrada.cuando, entrada.repetir, zona, ahora);
    // Una sola vez y en el pasado no suena nunca: es un error de la persona, no una alarma muda.
    if (proximo === null) throw new ErrorWolf('agenda.recordatorio_invalido', 'La fecha ya pasó.');
    return {
      id: previo?.id ?? idNuevo(),
      titulo: entrada.titulo,
      cuando: entrada.cuando,
      repetir: entrada.repetir,
      zona,
      proximo,
      aplazadoHasta: null,
      proyectoId: entrada.proyectoId,
      creado: previo?.creado ?? ahora,
      motivo: entrada.motivo,
      avisosPrevios: [...entrada.avisosPrevios],
      // Un aviso previo cuya hora ya pasó al crear o editar no suena con retraso: se da por dado.
      previosDados: entrada.avisosPrevios.filter((m) => proximo - m * 60_000 <= ahora),
      sonido: entrada.sonido,
      insistir: entrada.insistir,
      // Acaba de escribirlo: el primer «lo tiene mañana» llega horas después, no al guardar.
      ultimoInsistir: ahora,
      callarHasta: null,
    };
  }

  async crearRecordatorio(entrada: unknown): Promise<Recordatorio> {
    const nuevo = this.armar(
      leerEntrada(EntradaRecordatorio, entrada, 'agenda.recordatorio_invalido'),
    );
    await this.mutar((a) => {
      if (a.recordatorios.length >= LIMITES_AGENDA.recordatorios)
        throw limite(LIMITES_AGENDA.recordatorios);
      a.recordatorios.push(nuevo);
    });
    this.cambio();
    return nuevo;
  }

  async editarRecordatorio(id: string, entrada: unknown): Promise<Recordatorio> {
    const e = leerEntrada(EntradaRecordatorio, entrada, 'agenda.recordatorio_invalido');
    const r = await this.mutar((a) => {
      const i = a.recordatorios.findIndex((x) => x.id === id);
      const previo = a.recordatorios[i];
      if (!previo) throw noExiste();
      const nuevo = this.armar(e, previo);
      a.recordatorios[i] = nuevo;
      return nuevo;
    });
    this.cambio();
    return r;
  }

  async borrarRecordatorio(id: string): Promise<void> {
    await this.mutar((a) => {
      const n = a.recordatorios.length;
      a.recordatorios = a.recordatorios.filter((x) => x.id !== id);
      if (a.recordatorios.length === n) throw noExiste();
      a.pendientes = a.pendientes.filter((p) => p.recordatorioId !== id);
    });
    this.cambio();
  }

  /** Pospone un aviso 5, 10 o 60 minutos: vuelve a sonar sin tocar la repetición. */
  async posponer(pendienteId: string, minutos: number): Promise<void> {
    if (!(AVISOS_POSPONER_MIN as readonly number[]).includes(minutos)) {
      throw new ErrorWolf('agenda.recordatorio_invalido', 'Tiempo de aplazamiento no válido.');
    }
    await this.mutar((a) => {
      const p = a.pendientes.find((x) => x.id === pendienteId);
      if (!p) throw noExiste();
      a.pendientes = a.pendientes.filter((x) => x.id !== pendienteId);
      const i = a.recordatorios.findIndex((x) => x.id === p.recordatorioId);
      const r = a.recordatorios[i];
      // Si el recordatorio ya se borró no hay nada que posponer: el aviso solo se cierra.
      if (r) a.recordatorios[i] = { ...r, aplazadoHasta: this.ahora() + minutos * 60_000 };
    });
    this.cambio();
  }

  /**
   * P4b: «Aplazar a otra hora»: el aviso vuelve a sonar en el instante dado (futuro y, como mucho,
   * a un año), sin tocar la repetición.
   */
  async aplazar(pendienteId: string, hasta: number): Promise<void> {
    const ahora = this.ahora();
    if (!Number.isInteger(hasta) || hasta <= ahora || hasta > ahora + APLAZAR_MAX_MS) {
      throw new ErrorWolf('agenda.recordatorio_invalido', 'La hora elegida no es válida.');
    }
    await this.mutar((a) => {
      const p = a.pendientes.find((x) => x.id === pendienteId);
      if (!p) throw noExiste();
      a.pendientes = a.pendientes.filter((x) => x.id !== pendienteId);
      const i = a.recordatorios.findIndex((x) => x.id === p.recordatorioId);
      const r = a.recordatorios[i];
      if (r) a.recordatorios[i] = { ...r, aplazadoHasta: hasta };
    });
    this.cambio();
  }

  /**
   * 17-dic: respuesta a «lo que viene», de un recordatorio o de un evento: `tarde` lo vuelve a
   * enseñar en 3 horas; `hora` no lo enseña más hasta que llegue su momento.
   */
  async callar(id: string, modo: 'tarde' | 'hora'): Promise<void> {
    const ahora = this.ahora();
    // Sin último aviso, al terminar el silencio se vuelve a enseñar sin esperar las 4 horas.
    const callado = (llega: number): { callarHasta: number; ultimoInsistir: null } => ({
      callarHasta: modo === 'hora' ? llega : Math.min(llega - 1, ahora + CERCANO_TARDE_MS),
      ultimoInsistir: null,
    });
    await this.mutar((a) => {
      const i = a.recordatorios.findIndex((x) => x.id === id);
      const r = a.recordatorios[i];
      if (r) {
        if (r.proximo !== null) a.recordatorios[i] = { ...r, ...callado(r.proximo) };
        return;
      }
      const j = a.eventos.findIndex((x) => x.id === id);
      const e = a.eventos[j];
      if (!e) throw noExiste();
      a.eventos[j] = { ...e, ...callado(cercanoDeEvento(e, this.zona()).proximo!) };
    });
    this.cambio();
  }

  /** Cierra un aviso (o todos, sin `id`) sin posponerlo. */
  async descartar(pendienteId?: string): Promise<void> {
    await this.mutar((a) => {
      a.pendientes =
        pendienteId === undefined ? [] : a.pendientes.filter((p) => p.id !== pendienteId);
    });
    this.cambio();
  }

  // ------------------------------------------------------------ notas

  async crearNota(entrada: unknown): Promise<Nota> {
    const n = leerEntrada(EntradaNota, entrada, 'agenda.nota_invalida');
    const ahora = this.ahora();
    const nueva: Nota = {
      id: idNuevo(),
      ...n,
      etiquetas: [...new Set(n.etiquetas)],
      creado: ahora,
      modificado: ahora,
    };
    await this.mutar((a) => {
      if (a.notas.length >= LIMITES_AGENDA.notas) throw limite(LIMITES_AGENDA.notas);
      a.notas.push(nueva);
    });
    this.cambio();
    return nueva;
  }

  async editarNota(id: string, entrada: unknown): Promise<Nota> {
    const n = leerEntrada(EntradaNota, entrada, 'agenda.nota_invalida');
    const r = await this.mutar((a) => {
      const i = a.notas.findIndex((x) => x.id === id);
      const previa = a.notas[i];
      if (!previa) throw noExiste();
      const nueva: Nota = {
        ...previa,
        ...n,
        etiquetas: [...new Set(n.etiquetas)],
        modificado: this.ahora(),
      };
      a.notas[i] = nueva;
      return nueva;
    });
    this.cambio();
    return r;
  }

  async borrarNota(id: string): Promise<void> {
    await this.mutar((a) => {
      const n = a.notas.length;
      a.notas = a.notas.filter((x) => x.id !== id);
      if (a.notas.length === n) throw noExiste();
    });
    this.cambio();
  }

  // ------------------------------------------------------------ .ics

  /** Todos los eventos propios como texto `.ics` (los de Google no se exportan: no son de la persona). */
  async exportarIcs(): Promise<string> {
    const a = await this.cargar();
    return generarIcs(a.eventos, { ahora: this.ahora(), zona: this.zona() });
  }

  /** Importa eventos de un `.ics`; los que ya están (mismo UID e inicio) no se duplican. */
  async importarIcs(texto: string): Promise<ResultadoImportacion> {
    const ahora = this.ahora();
    const leidos = analizarIcs(texto, {
      zona: this.zona(),
      ventana: { desde: ahora - 30 * DIA_MS, hasta: ahora + 366 * DIA_MS },
    });
    if (leidos.eventos.length === 0 && leidos.omitidos === 0) {
      throw new ErrorWolf('agenda.ics_vacio', 'El archivo no tiene eventos.');
    }
    const r = await this.mutar((a) => {
      const existentes = clavesPropias(a.eventos);
      let importados = 0;
      let duplicados = 0;
      let truncado = leidos.truncado;
      for (const e of leidos.eventos) {
        const clave = e.uid ? `${e.uid}|${e.inicio}` : null;
        if (clave && existentes.has(clave)) {
          duplicados++;
          continue;
        }
        if (a.eventos.length >= LIMITES_AGENDA.eventos) {
          truncado = true;
          break;
        }
        a.eventos.push({
          id: idNuevo(),
          titulo: e.titulo,
          inicio: e.inicio,
          duracionMin: e.duracionMin,
          todoElDia: e.todoElDia,
          notas: e.notas,
          proyectoId: null,
          uidIcs: e.uid,
          creado: ahora,
          modificado: ahora,
          avisar: true,
          ...avisosDeEvento(e.inicio, ahora),
        });
        if (clave) existentes.add(clave);
        importados++;
      }
      return { importados, duplicados, omitidos: leidos.omitidos, truncado };
    });
    if (r.importados > 0) this.cambio();
    return r;
  }

  // ------------------------------------------------------------ Google Calendar (solo lectura)

  private estadoGoogle(a: ArchivoAgenda): EstadoGoogle {
    return {
      configurado: a.google.activo,
      final: a.google.activo ? this.google.final : null,
      cifradoDisponible: this.d.secreto?.()?.disponible() ?? false,
      ultimaActualizacion: this.google.ultima,
      error: this.google.error,
      cantidad: this.googleEventos.length,
      cortado: this.google.cortado,
    };
  }

  private async leerFinalGoogle(): Promise<void> {
    try {
      const url = await this.d.secreto?.()?.leer();
      this.google.final = url ? finalDeDireccion(url) : null;
    } catch {
      this.google.final = null;
    }
  }

  /**
   * Guarda (cifrada) la dirección secreta y baja el calendario. La dirección nunca vuelve a la
   * ventana: solo sus últimos 4 caracteres.
   */
  async configurarGoogle(direccion: unknown): Promise<EstadoGoogle> {
    const url = validarUrlGoogleIcal(direccion);
    if (!url)
      throw new ErrorWolf('agenda.google_url_invalida', 'La dirección no es de Google Calendar.');
    const secreto = this.d.secreto?.() ?? null;
    if (!secreto || !secreto.disponible()) {
      throw new ErrorWolf(
        'agenda.google_sin_cifrado',
        'El cifrado del sistema no está disponible.',
      );
    }
    await secreto.guardar(url);
    this.google.final = finalDeDireccion(url);
    this.google.error = null;
    await this.mutar((a) => {
      a.google.activo = true;
    });
    await this.refrescarGoogle().catch(() => undefined);
    this.cambio();
    return this.estadoGoogle(await this.cargar());
  }

  async quitarGoogle(): Promise<void> {
    await this.d.secreto?.()?.borrar();
    await this.mutar((a) => {
      a.google.activo = false;
    });
    this.googleEventos = [];
    this.google = {
      final: null,
      ultima: null,
      error: null,
      proximo: 0,
      fallos: 0,
      cortado: false,
    };
    this.cambio();
  }

  eventosGoogle(): EventoExterno[] {
    return this.googleEventos;
  }

  /**
   * «Copiar a mi agenda»: los eventos de Google (todos o los de `ids`) pasan a ser propios, con
   * avisos y editables. Los que ya se copiaron (mismo UID e inicio) no se repiten, igual que al
   * importar un `.ics` con esos mismos eventos.
   */
  async copiarGoogle(ids?: readonly string[]): Promise<ResultadoImportacion> {
    const elegidos = ids ? new Set(ids) : null;
    const origen = this.googleEventos.filter((g) => !elegidos || elegidos.has(g.id));
    const ahora = this.ahora();
    const r = await this.mutar((a) => {
      const existentes = clavesPropias(a.eventos);
      let importados = 0;
      let duplicados = 0;
      let truncado = false;
      for (const g of origen) {
        // El id es «UID|inicio»; sin UID de Google, el título hace de UID (como al bajarlo).
        const uid = g.id.slice(0, g.id.lastIndexOf('|')) || g.titulo;
        const clave = `${uid}|${g.inicio}`;
        if (existentes.has(clave) || esPropio(uid, a.eventos)) {
          duplicados++;
          continue;
        }
        if (a.eventos.length >= LIMITES_AGENDA.eventos) {
          truncado = true;
          break;
        }
        a.eventos.push({
          id: idNuevo(),
          titulo: g.titulo,
          inicio: g.inicio,
          duracionMin: g.duracionMin,
          todoElDia: g.todoElDia,
          notas: g.notas,
          proyectoId: null,
          uidIcs: uid,
          creado: ahora,
          modificado: ahora,
          avisar: true,
          ...avisosDeEvento(g.inicio, ahora),
        });
        existentes.add(clave);
        importados++;
      }
      return { importados, duplicados, omitidos: 0, truncado };
    });
    if (r.importados > 0) this.cambio();
    return r;
  }

  /** Baja el calendario ahora. Un fallo se guarda en el estado (con su código) y se lanza. */
  refrescarGoogle(): Promise<void> {
    if (this.refrescandoGoogle) return this.refrescandoGoogle;
    const p = this.bajarGoogle().finally(() => {
      this.refrescandoGoogle = null;
    });
    this.refrescandoGoogle = p;
    return p;
  }

  private async bajarGoogle(): Promise<void> {
    const ahora = this.ahora();
    this.google.proximo = ahora + GOOGLE_REFRESCO_MS;
    try {
      const a = await this.cargar();
      const secreto = this.d.secreto?.() ?? null;
      const url = a.google.activo && secreto ? await secreto.leer() : null;
      if (!url)
        throw new ErrorWolf('agenda.google_sin_url', 'No hay dirección de Google Calendar.');
      // Se vuelve a validar al leer: un archivo cifrado alterado no se usa.
      const valida = validarUrlGoogleIcal(url);
      if (!valida)
        throw new ErrorWolf('agenda.google_url_invalida', 'La dirección no es de Google Calendar.');
      const buscar = this.d.fetch ?? (globalThis.fetch as unknown as FetchIcal);
      const texto = await bajarIcal(valida, buscar);
      const r = analizarIcs(texto, {
        zona: this.zona(),
        ventana: { desde: ahora - 90 * DIA_MS, hasta: ahora + 366 * DIA_MS },
        soloVentana: true,
        maxBytes: LIMITES_AGENDA.googleBytes,
      });
      this.googleEventos = r.eventos.map((e) => ({
        id: `${e.uid ?? e.titulo}|${e.inicio}`,
        titulo: e.titulo,
        inicio: e.inicio,
        duracionMin: e.duracionMin,
        todoElDia: e.todoElDia,
        notas: e.notas,
      }));
      this.google.ultima = ahora;
      this.google.error = null;
      this.google.fallos = 0;
      this.google.cortado = r.truncado;
      this.cambio();
    } catch (e) {
      // El error se guarda sin detalles: nada de la dirección sale a registros ni a la ventana.
      this.google.error = esErrorWolf(e) ? e.codigo : 'agenda.google_fallo';
      this.google.proximo =
        ahora + Math.min(GOOGLE_REFRESCO_MS, GOOGLE_REINTENTO_MS * 2 ** this.google.fallos++);
      this.cambio();
      throw e instanceof ErrorWolf
        ? e
        : new ErrorWolf('agenda.google_fallo', 'No se pudo leer el calendario de Google.');
    }
  }
}

/**
 * «UID|inicio» de los eventos propios, con el UID con que se exportan (`<id>@wolfcore.local` si no
 * vinieron de un `.ics`): así lo exportado que vuelve de Google no se importa ni se copia otra vez.
 */
function clavesPropias(eventos: readonly Evento[]): Set<string> {
  return new Set(eventos.map((e) => `${e.uidIcs ?? `${e.id}@wolfcore.local`}|${e.inicio}`));
}

/** ¿Ese UID es el de un evento propio exportado (aunque en Google le hayan cambiado la hora)? */
function esPropio(uid: string, eventos: readonly Evento[]): boolean {
  const m = /^(.+)@wolfcore\.local$/.exec(uid);
  return m !== null && eventos.some((e) => e.id === m[1]);
}

function limite(maximo: number): ErrorWolf {
  return new ErrorWolf('agenda.limite', 'Se alcanzó el máximo permitido.', { maximo });
}

function noExiste(): ErrorWolf {
  return new ErrorWolf('agenda.no_existe', 'Ese elemento ya no existe.');
}

/** Últimos 4 caracteres de la parte secreta (`private-…`) de la dirección. */
export function finalDeDireccion(url: string): string | null {
  const m = /\/private-([A-Za-z0-9]+)\//.exec(url);
  return m ? (m[1] as string).slice(-4) : null;
}
