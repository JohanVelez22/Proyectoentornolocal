/**
 * Textos y filas de «Salud de los discos» y «Eventos del disco» (D57). Funciones puras: el núcleo
 * da los datos (`DiscoSalud`, `EventoDisco`) y aquí se vuelven frases en el idioma de la interfaz.
 * Lo que falta nunca se rellena con un 0: sale «No disponible» con su motivo. Nada de lo que se
 * muestra o se copia lleva números de serie ni identificadores únicos (el núcleo no los lee).
 */
import {
  aniosEncendido,
  nivelDeSalud,
  rendimientoPorcentaje,
  saludPorcentaje,
  vidaRestanteEstimada,
  type NivelSalud,
  DIAS_EVENTOS_DISCO,
  MAX_EVENTOS_DISCO,
  limiteTemperatura,
  UMBRALES_DISCO,
  type DiscoSalud,
  type EstadoPrediccion,
  type EventoDisco,
  type FormatoUnidad,
  type MotivoVeredicto,
  type Veredicto,
} from '@pel/core';
import { formatearNumero, type Textos } from '../i18n';
import { formatearTamano } from './bd';
import { rellenar } from './equipo';
import { unidadesConFormato } from './formatoDisco';

export type TextosDiscos = Textos['herramientas']['entorno']['discos'];
export type TextosEventosDisco = Textos['herramientas']['entorno']['eventosDisco'];

export type TonoVeredicto = 'success' | 'warning' | 'error' | 'default';

export const TONO_VEREDICTO: Record<Veredicto, TonoVeredicto> = {
  bien: 'success',
  atencion: 'warning',
  critico: 'error',
  no_disponible: 'default',
};

const NOMBRE_BUS: Record<string, string> = {
  nvme: 'NVMe',
  sata: 'SATA',
  ata: 'ATA',
  sas: 'SAS',
  scsi: 'SCSI',
  usb: 'USB',
  raid: 'RAID',
};

/** Tipo y conexión del disco como etiquetas cortas (SSD, NVMe…). */
export function etiquetasDisco(d: DiscoSalud, t: TextosDiscos): string[] {
  const r: string[] = [];
  if (d.medio === 'ssd') r.push('SSD');
  else if (d.medio === 'hdd') r.push('HDD');
  if (d.bus && NOMBRE_BUS[d.bus]) r.push(NOMBRE_BUS[d.bus]!);
  if (r.length === 0) r.push(t.tipoDesconocido);
  if (d.tamanoBytes !== null) r.push(formatearTamano(d.tamanoBytes));
  return r;
}

export const nombreDisco = (d: DiscoSalud, t: TextosDiscos): string =>
  d.modelo ?? rellenar(t.numeroDisco, { n: d.numero });

export const textoUnidades = (
  d: DiscoSalud,
  t: TextosDiscos,
  formatos: readonly FormatoUnidad[] = [],
): string =>
  d.unidades.length > 0
    ? rellenar(t.unidades, { u: unidadesConFormato(formatos, d.unidades) })
    : t.sinUnidades;

/** El desgaste de un NVMe puede pasar de 100: de ahí en adelante se muestra «≥ 100 %». */
export const textoDesgaste = (n: number): string => (n >= 100 ? '≥ 100 %' : `${n} %`);

/**
 * Frase de un motivo del veredicto, con los números que lo explican. Si falta un dato NO se
 * rellena con un 0: sale «No disponible» (nunca un número inventado).
 */
export function textoMotivo(d: DiscoSalud, m: MotivoVeredicto, t: TextosDiscos): string {
  // Un veredicto conservado de una lectura anterior usa los números de aquella lectura.
  const c = d.contadores ?? d.datoConservado?.contadores ?? null;
  const dato = (v: number | null | undefined, formato: (n: number) => string = String): string =>
    v === null || v === undefined ? t.noDisponible : formato(v);
  return rellenar(t.motivos[m], {
    estado: d.operacional.length > 0 ? d.operacional.join(', ') : t.noDisponible,
    lectura: dato(c?.erroresLecturaNoCorregidos),
    escritura: dato(c?.erroresEscrituraNoCorregidos),
    // La plantilla trae «{desgaste} %»: con el tope («≥ 100») el signo va aquí y no se repite.
    desgaste: dato(c?.desgastePct, (n) => (n >= 100 ? '≥ 100' : String(n))),
    umbral: UMBRALES_DISCO.desgasteAtencion,
    temperatura: dato(c?.temperaturaC),
    limite:
      limiteTemperatura({ medio: d.medio, bus: d.bus, contadores: c })?.valor ?? t.noDisponible,
    cantidad: dato(c?.erroresLecturaCorregidos),
    repuesto: dato(d.nvme?.repuestoPct),
    umbralRepuesto: dato(d.nvme?.repuestoUmbralPct),
    medio: dato(d.nvme?.erroresMedio),
  });
}

/** Texto de la etiqueta del veredicto: «Bien» sin contadores se matiza. */
export function textoVeredicto(d: DiscoSalud, t: TextosDiscos): string {
  return d.veredicto === 'bien' && d.contadores === null
    ? t.bienSoloEstado
    : t.veredictos[d.veredicto];
}

/** «Último dato con permisos de administrador: <fecha>» si el veredicto viene de una lectura anterior. */
export function textoDatoConservado(
  d: DiscoSalud,
  t: TextosDiscos,
  fecha: (iso: string) => string,
): string | null {
  const c = d.datoConservado;
  if (!c) return null;
  return rellenar(c.origen === 'admin' ? t.ultimoDatoAdmin : t.ultimoDatoContadores, {
    fecha: fecha(c.en),
  });
}

/** ¿Merece la acción «Hacer respaldo ahora»? Solo Atención y Crítico. */
export const pideRespaldo = (d: Pick<DiscoSalud, 'veredicto'>): boolean =>
  d.veredicto === 'atencion' || d.veredicto === 'critico';

export interface FilaContador {
  clave: string;
  etiqueta: string;
  valor: string;
  /** Sin dato: se muestra «No disponible» con su motivo, nunca un 0. */
  disponible: boolean;
}

/** Las filas de contadores de un disco; lo que falta, «No disponible» con el motivo. */
export function filasContadores(
  d: DiscoSalud,
  prediccion: EstadoPrediccion,
  t: TextosDiscos,
): FilaContador[] {
  const c = d.contadores;
  const sin = (motivo: string | null): { valor: string; disponible: false } => ({
    valor: motivo ? rellenar(t.noDisponibleMotivo, { motivo }) : t.noDisponible,
    disponible: false,
  });
  const motivoContadores = d.motivoSinContadores ? t.motivoSin[d.motivoSinContadores] : null;
  const num = (
    clave: string,
    etiqueta: string,
    v: number | null | undefined,
    formato: (n: number) => string = String,
  ): FilaContador =>
    v === null || v === undefined
      ? { clave, etiqueta, ...sin(motivoContadores) }
      : { clave, etiqueta, valor: formato(v), disponible: true };
  const c2 = t.contadores;
  const filas: FilaContador[] = [
    num('temperatura', c2.temperatura, c?.temperaturaC, (n) => `${n} °C`),
    // En un HDD no hay desgaste que medir: no es «No disponible», es que no aplica.
    d.medio === 'hdd' && (c?.desgastePct ?? null) === null
      ? { clave: 'desgaste', etiqueta: c2.desgaste, valor: t.noAplicaHdd, disponible: false }
      : num('desgaste', c2.desgaste, c?.desgastePct, textoDesgaste),
    ...(
      [
        ['lecturaCorregidos', c2.lecturaCorregidos, c?.erroresLecturaCorregidos],
        ['lecturaNoCorregidos', c2.lecturaNoCorregidos, c?.erroresLecturaNoCorregidos],
        ['escrituraCorregidos', c2.escrituraCorregidos, c?.erroresEscrituraCorregidos],
        ['escrituraNoCorregidos', c2.escrituraNoCorregidos, c?.erroresEscrituraNoCorregidos],
      ] as const
    )
      // Un NVMe no tiene estos contadores (son de SATA): sus errores van en «Errores de medio e
      // integridad», más abajo. Mostrarlos como «No disponible» parecía una falla de lectura.
      .filter(([, , v]) => !(d.nvme && (v === null || v === undefined)))
      .map(([clave, etiqueta, v]) => num(clave, etiqueta, v)),
    num('horas', c2.horas, c?.horasEncendido, (n) => rellenar(t.horasValor, { n })),
  ];
  // En NVMe la predicción de fallo es el «aviso crítico» del propio disco (repuesto bajo,
  // fiabilidad degradada o solo lectura), que se lee siempre aunque Windows no dé la de SATA.
  const falloNvme = d.nvme ? (d.nvme.avisoCritico & 0b1101) !== 0 : null;
  filas.push(
    d.prediccionFallo === null && falloNvme !== null
      ? {
          clave: 'prediccion',
          etiqueta: c2.prediccion,
          valor: falloNvme ? t.prediccionFallo : t.prediccionSinFallo,
          disponible: true,
        }
      : d.prediccionFallo === null
        ? {
            clave: 'prediccion',
            etiqueta: c2.prediccion,
            ...sin(t.prediccionSin[prediccion === 'sin_acceso' ? 'sin_acceso' : 'no_disponible']),
          }
        : {
            clave: 'prediccion',
            etiqueta: c2.prediccion,
            valor: d.prediccionFallo ? t.prediccionFallo : t.prediccionSinFallo,
            disponible: true,
          },
  );
  // Valores en bruto del registro de salud NVMe (lo que declara el propio disco).
  const nv = d.nvme;
  if (nv) {
    const fila = (clave: string, etiqueta: string, valor: string | null): FilaContador =>
      valor === null
        ? { clave, etiqueta, ...sin(null) }
        : { clave, etiqueta, valor, disponible: true };
    filas.push(
      fila(
        'repuesto',
        c2.repuesto,
        nv.repuestoPct === null
          ? null
          : nv.repuestoUmbralPct === null
            ? `${nv.repuestoPct} %`
            : rellenar(t.repuestoValor, { n: nv.repuestoPct, u: nv.repuestoUmbralPct }),
      ),
      fila('usoVida', c2.usoVida, nv.usoPct === null ? null : textoDesgaste(nv.usoPct)),
      fila(
        'erroresMedio',
        c2.erroresMedio,
        nv.erroresMedio === null ? null : String(nv.erroresMedio),
      ),
      fila(
        'datosLeidos',
        c2.datosLeidos,
        nv.datosLeidosBytes === null ? null : formatearTamano(nv.datosLeidosBytes),
      ),
      fila(
        'apagados',
        c2.apagados,
        nv.apagadosInseguros === null ? null : String(nv.apagadosInseguros),
      ),
    );
  }
  return filas;
}

/** ¿Algún disco tiene datos que solo da el administrador? (para ofrecer el botón). */
export const hayDatosDeAdministrador = (discos: readonly DiscoSalud[]): boolean =>
  discos.some((d) => d.motivoSinContadores === 'admin');

/** Explicación sencilla del evento (de `e.explicaciones.disco_<id>`), o el identificador. */
export function explicacionEvento(e: EventoDisco, t: TextosEventosDisco): string {
  return (t.explicaciones as Record<string, string>)[e.codigo] ?? `ID ${e.id}`;
}

export function textoDiscoEvento(e: EventoDisco, t: TextosEventosDisco): string {
  if (!e.disco) return t.sinDisco;
  return e.disco.tipo === 'disco'
    ? rellenar(t.disco, { n: e.disco.valor })
    : rellenar(t.unidad, { u: e.disco.valor });
}

/**
 * Texto plano de los eventos para pegar en un informe: fecha, disco, explicación y el texto del
 * sistema ya saneado por el núcleo (sin rutas de usuario completas ni identificadores).
 */
export function textoCopiaEventos(
  eventos: readonly EventoDisco[],
  t: TextosEventosDisco,
  fecha: (iso: string) => string,
): string {
  const cab = rellenar(t.cabeceraCopia, { dias: DIAS_EVENTOS_DISCO });
  const filas = eventos.map(
    (e) =>
      `${fecha(e.fecha)} · ${textoDiscoEvento(e, t)} · ${e.proveedor} ${e.id} · ${t.gravedad[e.gravedad]} · ${explicacionEvento(e, t)}` +
      (e.detalle ? `\n  ${e.detalle}` : ''),
  );
  return [cab, ...filas].join('\n');
}

export const TOPE_EVENTOS = MAX_EVENTOS_DISCO;
export const DIAS_EVENTOS = DIAS_EVENTOS_DISCO;

// ---- Ficha al estilo HD Sentinel / CrystalDiskInfo (G1b) ----
export type TextosFicha = TextosDiscos['ficha'];
export type EstadoAtributo = 'ok' | 'atencion' | 'critico' | 'sinDato';

export interface DatoFicha {
  clave: string;
  etiqueta: string;
  valor: string;
  disponible: boolean;
  /** Por qué no hay dato, o una aclaración corta. */
  nota?: string;
}

export interface AtributoFicha {
  clave: string;
  etiqueta: string;
  valor: string;
  estado: EstadoAtributo;
  estadoTexto: string;
}

export interface FichaDisco {
  saludPct: number | null;
  nivel: NivelSalud;
  nivelTexto: string;
  rendimientoPct: number | null;
  /** Por qué no hay rendimiento (cuando es null). */
  rendimientoNota: string | null;
  explicacion: string;
  recomendacion: string;
  datos: DatoFicha[];
  atributos: AtributoFicha[];
}

/** Estado de un atributo según los mismos umbrales del veredicto. */
function estadoAtributo(d: DiscoSalud, f: FilaContador): EstadoAtributo {
  if (!f.disponible) return 'sinDato';
  const c = d.contadores;
  switch (f.clave) {
    case 'lecturaNoCorregidos':
      return (c?.erroresLecturaNoCorregidos ?? 0) > 0 ? 'critico' : 'ok';
    case 'escrituraNoCorregidos':
      return (c?.erroresEscrituraNoCorregidos ?? 0) > 0 ? 'critico' : 'ok';
    case 'prediccion':
      return d.prediccionFallo === true ||
        (d.prediccionFallo === null && d.nvme && (d.nvme.avisoCritico & 0b1101) !== 0)
        ? 'critico'
        : 'ok';
    case 'desgaste':
      return (c?.desgastePct ?? 0) >= UMBRALES_DISCO.desgasteAtencion ? 'atencion' : 'ok';
    case 'temperatura': {
      const limite = limiteTemperatura({ medio: d.medio, bus: d.bus, contadores: c });
      const temp = c?.temperaturaC ?? null;
      if (temp === null || limite === null) return 'ok';
      return (limite.estricto ? temp > limite.valor : temp >= limite.valor) ? 'atencion' : 'ok';
    }
    default:
      return 'ok';
  }
}

/** Todo lo que pinta la tarjeta de un disco: barras, datos, explicación y atributos. */
export function fichaDeDisco(
  d: DiscoSalud,
  prediccion: EstadoPrediccion,
  t: TextosDiscos,
): FichaDisco {
  const f = t.ficha;
  const c = d.contadores ?? d.datoConservado?.contadores ?? null;
  const saludPct = saludPorcentaje(d);
  const nivel = nivelDeSalud(saludPct);
  const rendimientoPct = rendimientoPorcentaje(d);
  const sin = (nota: string): { valor: string; disponible: false; nota: string } => ({
    valor: t.noDisponible,
    disponible: false,
    nota,
  });
  const motivoContadores = d.motivoSinContadores ? t.motivoSin[d.motivoSinContadores] : undefined;

  const datos: DatoFicha[] = [];
  datos.push(
    c?.temperaturaC != null
      ? {
          clave: 'temperatura',
          etiqueta: t.contadores.temperatura,
          valor: `${c.temperaturaC} °C`,
          disponible: true,
        }
      : {
          clave: 'temperatura',
          etiqueta: t.contadores.temperatura,
          ...sin(motivoContadores ?? t.noDisponible),
        },
  );
  datos.push(
    c?.horasEncendido != null
      ? {
          clave: 'encendido',
          etiqueta: f.tiempoEncendido,
          valor: `${aniosEncendido(c.horasEncendido).dias} · ${rellenar(t.horasValor, { n: c.horasEncendido })}`,
          disponible: true,
        }
      : {
          clave: 'encendido',
          etiqueta: f.tiempoEncendido,
          ...sin(motivoContadores ?? t.noDisponible),
        },
  );
  datos.push(
    d.nvme?.datosEscritosBytes != null
      ? {
          clave: 'escrito',
          etiqueta: f.escrito,
          valor: formatearTamano(d.nvme.datosEscritosBytes),
          disponible: true,
        }
      : { clave: 'escrito', etiqueta: f.escrito, ...sin(f.escritoMotivo) },
  );
  // Vida útil gastada (SSD): lo que Windows llama desgaste; en un HDD no aplica.
  if (d.medio === 'hdd' && (c?.desgastePct ?? null) === null) {
    datos.push({
      clave: 'vidaUsada',
      etiqueta: f.vidaUsada,
      valor: t.noAplicaHdd,
      disponible: false,
    });
  } else if (c?.desgastePct != null) {
    datos.push({
      clave: 'vidaUsada',
      etiqueta: f.vidaUsada,
      valor: textoDesgaste(c.desgastePct),
      disponible: true,
    });
  } else {
    datos.push({
      clave: 'vidaUsada',
      etiqueta: f.vidaUsada,
      ...sin(motivoContadores ?? t.noDisponible),
    });
  }
  const vida = vidaRestanteEstimada(c?.desgastePct, c?.horasEncendido);
  if (d.medio === 'hdd' && (c?.desgastePct ?? null) === null) {
    datos.push({ clave: 'vida', etiqueta: f.vidaRestante, ...sin(f.vidaHdd) });
  } else if (vida === null) {
    datos.push({ clave: 'vida', etiqueta: f.vidaRestante, ...sin(f.vidaSinBase) });
  } else {
    datos.push({
      clave: 'vida',
      etiqueta: f.vidaRestante,
      valor:
        vida.tipo === 'agotada'
          ? f.vidaAgotada
          : vida.tipo === 'mas'
            ? `> ${formatearNumero(vida.anios)}`
            : formatearNumero(vida.anios),
      disponible: true,
    });
  }

  const atributos = filasContadores(d, prediccion, t).map((fila) => {
    const estado = estadoAtributo(d, fila);
    return {
      clave: fila.clave,
      etiqueta: fila.etiqueta,
      valor: fila.valor,
      estado,
      estadoTexto: f.estados[estado],
    };
  });

  const clave = nivel === 'no_disponible' ? 'noDisponible' : nivel;
  return {
    saludPct,
    nivel,
    nivelTexto: f.niveles[clave],
    rendimientoPct,
    rendimientoNota: rendimientoPct === null ? f.rendimientoSin : null,
    explicacion: f.explicacion[clave],
    recomendacion: f.recomendacion[clave],
    datos,
    atributos,
  };
}

/**
 * Junta los eventos que dicen lo mismo (mismo código, disco, gravedad y origen): doce líneas
 * idénticas de «Unidad D: Crítico» enterraban los avisos distintos (F39). Conserva el orden de la
 * primera aparición y deja el más reciente de cada grupo como el que se muestra.
 */
export function agruparEventosIguales<T extends EventoDisco>(
  eventos: readonly T[],
): { evento: T; veces: number; masAntiguo: string }[] {
  const grupos = new Map<string, { evento: T; veces: number; masAntiguo: string }>();
  for (const e of eventos) {
    const clave = `${e.codigo}|${e.gravedad}|${e.proveedor}|${e.disco?.tipo ?? ''}${e.disco?.valor ?? ''}`;
    const g = grupos.get(clave);
    if (!g) {
      grupos.set(clave, { evento: e, veces: 1, masAntiguo: e.fecha });
      continue;
    }
    g.veces++;
    if (e.fecha > g.evento.fecha) g.evento = e;
    if (e.fecha < g.masAntiguo) g.masAntiguo = e.fecha;
  }
  return [...grupos.values()];
}
