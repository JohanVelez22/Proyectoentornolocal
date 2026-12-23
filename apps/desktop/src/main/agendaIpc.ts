/**
 * IPC de la Agenda y del Reloj (P10). Cada ruta valida sus argumentos antes de llegar al núcleo
 * (que los valida otra vez con su esquema):
 *  - los ids son 16 caracteres hexadecimales, los textos y números tienen límite;
 *  - el `.ics` que se importa sale de un diálogo de este proceso (la ventana no elige rutas) y su
 *    tamaño se mira ANTES de leerlo; el que se exporta se escribe donde la persona eligió;
 *  - la dirección secreta de Google Calendar viaja una sola vez hacia dentro y nunca vuelve: la
 *    guarda cifrada el núcleo (almacén de secretos) y la ventana solo ve sus últimos 4 caracteres.
 */
import { existsSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import {
  APLAZAR_MAX_MS,
  AVISOS_POSPONER_MIN,
  AVISOS_PREVIOS_MIN,
  ErrorWolf,
  LIMITES_AGENDA,
  LIMITES_RELOJ,
  type Nucleo,
} from '@pel/core';
import { escribirDiagrama } from './diagramaExportar';

/** Lo que usan estas rutas del contexto del IPC. */
export interface ContextoAgenda {
  guardarArchivo(nombreSugerido?: string, extensiones?: string[]): Promise<string | null>;
  elegirArchivo(extensiones?: string[]): Promise<string | null>;
}

type Manejador = (n: Nucleo, s: ContextoAgenda, ...args: unknown[]) => unknown;

const invalido = (nombre: string): Error => new Error(`Argumento no válido: ${nombre}`);

const ID = /^[a-f0-9]{16}$/;

function id(v: unknown, nombre = 'id'): string {
  if (typeof v !== 'string' || !ID.test(v)) throw invalido(nombre);
  return v;
}

function objeto(v: unknown, nombre: string): Record<string, unknown> {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) throw invalido(nombre);
  return v as Record<string, unknown>;
}

function texto(v: unknown, max: number, nombre: string): string {
  if (typeof v !== 'string' || v.length > max) throw invalido(nombre);
  return v;
}

function entero(v: unknown, min: number, max: number, nombre: string): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) throw invalido(nombre);
  return v;
}

function textoOnulo(v: unknown, max: number, nombre: string): string | null {
  return v === null || v === undefined ? null : texto(v, max, nombre);
}

const INSTANTE_MAX = 8_640_000_000_000_000;

/** El proyecto vinculado es el id de un sitio: un texto corto o nada. */
const proyecto = (v: unknown): string | null => {
  const t = textoOnulo(v, 128, 'proyecto');
  return t === '' ? null : t;
};

function entradaEvento(v: unknown): unknown {
  const o = objeto(v, 'evento');
  return {
    titulo: texto(o['titulo'], LIMITES_AGENDA.titulo, 'título'),
    inicio: entero(o['inicio'], 0, INSTANTE_MAX, 'inicio'),
    duracionMin: entero(o['duracionMin'], 0, LIMITES_AGENDA.duracionMin, 'duración'),
    todoElDia: o['todoElDia'] === true,
    notas: texto(o['notas'] ?? '', LIMITES_AGENDA.notasEvento, 'notas'),
    proyectoId: proyecto(o['proyectoId']),
    avisar: o['avisar'] !== false,
  };
}

function avisosPrevios(v: unknown): number[] {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length > AVISOS_PREVIOS_MIN.length) throw invalido('avisos previos');
  return v.map((m) => {
    if (typeof m !== 'number' || !(AVISOS_PREVIOS_MIN as readonly number[]).includes(m))
      throw invalido('avisos previos');
    return m;
  });
}

function entradaRecordatorio(v: unknown): unknown {
  const o = objeto(v, 'recordatorio');
  return {
    titulo: texto(o['titulo'], LIMITES_AGENDA.titulo, 'título'),
    cuando: entero(o['cuando'], 0, INSTANTE_MAX, 'fecha'),
    repetir: texto(o['repetir'], 10, 'repetición'),
    proyectoId: proyecto(o['proyectoId']),
    // P4b: el motivo, los avisos previos (de la lista cerrada) y el tono.
    motivo: texto(o['motivo'] ?? '', LIMITES_AGENDA.motivo, 'motivo'),
    avisosPrevios: avisosPrevios(o['avisosPrevios']),
    sonido: texto(o['sonido'] ?? 'suave', 20, 'sonido'),
    insistir: o['insistir'] !== false,
  };
}

function entradaNota(v: unknown): unknown {
  const o = objeto(v, 'nota');
  const etiquetas = o['etiquetas'] ?? [];
  if (!Array.isArray(etiquetas) || etiquetas.length > LIMITES_AGENDA.etiquetas)
    throw invalido('etiquetas');
  return {
    titulo: texto(o['titulo'] ?? '', LIMITES_AGENDA.titulo, 'título'),
    cuerpo: texto(o['cuerpo'] ?? '', LIMITES_AGENDA.cuerpoNota, 'texto'),
    etiquetas: etiquetas.map((e) => texto(e, LIMITES_AGENDA.etiqueta, 'etiqueta')),
    fijada: o['fijada'] === true,
    proyectoId: proyecto(o['proyectoId']),
  };
}

function entradaAlarma(v: unknown): unknown {
  const o = objeto(v, 'alarma');
  const dias = o['dias'] ?? [];
  if (!Array.isArray(dias) || dias.length > 7) throw invalido('días');
  return {
    etiqueta: texto(o['etiqueta'] ?? '', LIMITES_RELOJ.etiqueta, 'etiqueta'),
    hora: texto(o['hora'], 5, 'hora'),
    dias: dias.map((d) => entero(d, 0, 6, 'día')),
    activa: o['activa'] !== false,
    sonido: texto(o['sonido'], 20, 'sonido'),
    posponerMin: entero(o['posponerMin'], 1, LIMITES_RELOJ.posponerMin, 'aplazamiento'),
  };
}

function entradaTemporizador(v: unknown): unknown {
  const o = objeto(v, 'temporizador');
  return {
    etiqueta: texto(o['etiqueta'] ?? '', LIMITES_RELOJ.etiqueta, 'etiqueta'),
    duracionMs: entero(
      o['duracionMs'],
      LIMITES_RELOJ.temporizadorMinMs,
      LIMITES_RELOJ.temporizadorMaxMs,
      'duración',
    ),
    sonido: texto(o['sonido'], 20, 'sonido'),
  };
}

/** Archivo `.ics` elegido: se mira el tamaño antes de leerlo. */
async function leerIcs(ruta: string): Promise<string> {
  const { size } = await stat(ruta);
  if (size > LIMITES_AGENDA.icsBytes) {
    throw new ErrorWolf('agenda.ics_grande', 'El archivo es demasiado grande.', {
      maximo: Math.round(LIMITES_AGENDA.icsBytes / 1024 / 1024),
    });
  }
  return readFile(ruta, 'utf8');
}

export const MANEJADORES_AGENDA = {
  'agenda.estado': (n) => n.agenda.estado(),
  'agenda.crearEvento': (n, _s, e) => n.agenda.crearEvento(entradaEvento(e)),
  'agenda.editarEvento': (n, _s, i, e) => n.agenda.editarEvento(id(i), entradaEvento(e)),
  'agenda.borrarEvento': (n, _s, i) => n.agenda.borrarEvento(id(i)),
  'agenda.crearRecordatorio': (n, _s, r) => n.agenda.crearRecordatorio(entradaRecordatorio(r)),
  'agenda.editarRecordatorio': (n, _s, i, r) =>
    n.agenda.editarRecordatorio(id(i), entradaRecordatorio(r)),
  'agenda.borrarRecordatorio': (n, _s, i) => n.agenda.borrarRecordatorio(id(i)),
  'agenda.posponer': (n, _s, i, minutos) => {
    const m = entero(minutos, 1, LIMITES_RELOJ.posponerMin, 'minutos');
    if (!(AVISOS_POSPONER_MIN as readonly number[]).includes(m)) throw invalido('minutos');
    return n.agenda.posponer(id(i), m);
  },
  // «Otra hora» de la ventana de la alarma (P4b): un instante futuro, como mucho a un año.
  'agenda.aplazar': (n, _s, i, hasta) => {
    const ahora = Date.now();
    return n.agenda.aplazar(id(i), entero(hasta, ahora + 1, ahora + APLAZAR_MAX_MS, 'hora'));
  },
  'agenda.callar': (n, _s, i, modo) => {
    if (modo !== 'tarde' && modo !== 'hora') throw invalido('modo');
    return n.agenda.callar(id(i), modo);
  },
  'agenda.descartar': (n, _s, i) => n.agenda.descartar(i === undefined ? undefined : id(i)),
  'agenda.crearNota': (n, _s, x) => n.agenda.crearNota(entradaNota(x)),
  'agenda.editarNota': (n, _s, i, x) => n.agenda.editarNota(id(i), entradaNota(x)),
  'agenda.borrarNota': (n, _s, i) => n.agenda.borrarNota(id(i)),
  // El destino sale del diálogo «Guardar como»; con la extensión añadida nadie confirmó pisar otro.
  'agenda.exportarIcs': async (n, s) => {
    const contenido = await n.agenda.exportarIcs();
    const ruta = await s.guardarArchivo('agenda.ics', ['ics']);
    if (!ruta) return { guardado: false };
    const anadida = !ruta.toLowerCase().endsWith('.ics');
    const destino = anadida ? `${ruta}.ics` : ruta;
    if (anadida && existsSync(destino)) {
      throw new ErrorWolf('ia.uso_destino_existe', 'Ya existe un archivo con ese nombre.');
    }
    // Escritura por un temporal y un rename: el diálogo ya preguntó por pisar el archivo.
    await escribirDiagrama(destino, Buffer.from(contenido, 'utf8'));
    return { guardado: true, ruta: destino };
  },
  'agenda.importarIcs': async (n, s) => {
    const ruta = await s.elegirArchivo(['ics']);
    if (!ruta) return null;
    return n.agenda.importarIcs(await leerIcs(ruta));
  },
  'agenda.googleConfigurar': async (n, _s, direccion) =>
    n.agenda.configurarGoogle(texto(direccion, 2048, 'dirección')),
  'agenda.googleQuitar': (n) => n.agenda.quitarGoogle(),
  'agenda.googleRefrescar': async (n) => {
    await n.agenda.refrescarGoogle();
    return (await n.agenda.estado()).google;
  },
  'agenda.googleEventos': (n) => n.agenda.eventosGoogle(),
  // Sin argumentos: copia todos los que ya se bajaron (no hay ids que validar).
  'agenda.googleCopiar': (n) => n.agenda.copiarGoogle(),
  // ---- Reloj ----
  'reloj.estado': (n) => n.reloj.estado(),
  'reloj.crearAlarma': (n, _s, a) => n.reloj.crearAlarma(entradaAlarma(a)),
  'reloj.editarAlarma': (n, _s, i, a) => n.reloj.editarAlarma(id(i), entradaAlarma(a)),
  'reloj.borrarAlarma': (n, _s, i) => n.reloj.borrarAlarma(id(i)),
  'reloj.posponerAlarma': (n, _s, i) => n.reloj.posponerAlarma(id(i)),
  'reloj.guardarZonas': (n, _s, zonas) => {
    if (!Array.isArray(zonas) || zonas.length > LIMITES_RELOJ.zonas) throw invalido('zonas');
    return n.reloj.guardarZonas(zonas.map((z) => texto(z, 64, 'zona')));
  },
  'reloj.crearTemporizador': (n, _s, t) => n.reloj.crearTemporizador(entradaTemporizador(t)),
  'reloj.pausarTemporizador': (n, _s, i) => n.reloj.pausarTemporizador(id(i)),
  'reloj.reanudarTemporizador': (n, _s, i) => n.reloj.reanudarTemporizador(id(i)),
  'reloj.reiniciarTemporizador': (n, _s, i) => n.reloj.reiniciarTemporizador(id(i)),
  'reloj.borrarTemporizador': (n, _s, i) => n.reloj.borrarTemporizador(id(i)),
} satisfies Record<string, Manejador>;
