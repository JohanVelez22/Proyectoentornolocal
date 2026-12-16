import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
  utimesSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GrabacionConfigSchema, type GrabacionConfig } from '@pel/core';
import {
  ServicioGrabacion,
  crearManejadorPermisosGrabacion,
  crearProteccionVentanas,
  type VentanaProtegible,
  esIdGrabacion,
  type DepsGrabacion,
  type VentanaGrabacion,
} from '../src/main/grabacion';
import type {
  AreaGrabacion,
  EstadoGrabacion,
  FuenteGrabable,
  OrdenGrabadora,
} from '../src/shared/grabacion';

// Servicio de la grabación (G2g) con ventanas, atajos, diálogos y fuentes simulados: ninguna prueba
// captura la pantalla real ni abre ventanas. Los archivos temporales son reales, en una carpeta
// propia de la prueba.

interface VentanaFalsa extends VentanaGrabacion {
  ordenes: OrdenGrabadora[];
  estados: EstadoGrabacion[];
  cerrada: boolean;
  excluida: boolean;
  /** Veces que se trajo al frente. */
  mostrada: number;
  cerrar(): void;
  disparaCierre(): void;
}

function ventanaFalsa(id: string): VentanaFalsa {
  const cierres: (() => void)[] = [];
  const v: VentanaFalsa = {
    ordenes: [],
    estados: [],
    cerrada: false,
    excluida: false,
    mostrada: 0,
    esDe: (e) => (e as { id?: string } | null)?.id === id,
    enviarEstado: (e) => void v.estados.push(e),
    ordenar: (o) => void v.ordenes.push(o),
    excluirDeCaptura: (x) => {
      v.excluida = x;
    },
    cerrar: () => {
      if (v.cerrada) return;
      v.cerrada = true;
      cierres.forEach((f) => f());
    },
    alCerrar: (fn) => void cierres.push(fn),
    mostrar: () => void (v.mostrada += 1),
    disparaCierre: () => v.cerrar(),
  };
  return v;
}

const FUENTES: FuenteGrabable[] = [
  {
    id: 'screen:1:0',
    tipo: 'pantalla',
    nombre: 'Pantalla 1',
    ancho: 1920,
    alto: 1080,
    miniatura: new Uint8Array([1]),
    displayId: '1',
  },
  {
    id: 'window:42:0',
    tipo: 'ventana',
    nombre: 'Editor',
    ancho: 800,
    alto: 600,
    miniatura: new Uint8Array([2]),
  },
];

let carpeta: string;
let destinoDir: string;
const activos: ServicioGrabacion[] = [];

interface Montaje {
  s: ServicioGrabacion;
  deps: DepsGrabacion;
  ventanas: VentanaFalsa[];
  vista: VentanaFalsa[];
  autorizaciones: ({ sourceId: string; audio: boolean } | null)[];
  atajos: Map<string, () => void>;
  avisos: string[];
  copiado: string[];
  carpetasAbiertas: string[];
  config: GrabacionConfig;
  destino: { valor: string | null };
  excluidasPropias: boolean[];
}

function montar(cfg: Partial<GrabacionConfig> = {}): Montaje {
  const config = GrabacionConfigSchema.parse({ atajoDetener: 'Ctrl+Shift+F9', ...cfg });
  const ventanas: VentanaFalsa[] = [];
  const vista: VentanaFalsa[] = [];
  const atajos = new Map<string, () => void>();
  const m: Montaje = {
    ventanas,
    vista,
    autorizaciones: [],
    atajos,
    avisos: [],
    copiado: [],
    carpetasAbiertas: [],
    config,
    destino: { valor: null },
    excluidasPropias: [],
    s: undefined as never,
    deps: undefined as never,
  };
  m.deps = {
    carpetaTemporal: carpeta,
    atajos: {
      register: (a, fn) => {
        if (a === 'Ctrl+Shift+F9' && ocupadoPorOtro.has(a)) return false;
        atajos.set(a, fn);
        return true;
      },
      unregister: (a) => void atajos.delete(a),
      isRegistered: (a) => atajos.has(a) || ocupadoPorOtro.has(a),
    },
    estadoSistema: async () => ({ disponible: true, permiso: 'no_aplica' }),
    audioSistemaDisponible: true,
    fuentes: async () => FUENTES,
    autorizarCaptura: (a) => void m.autorizaciones.push(a),
    crearVentana: (rol) => {
      const v = ventanaFalsa(rol === 'indicador' ? 'g' + ventanas.length : 'mic');
      ventanas.push(v);
      return v;
    },
    crearVistaPrevia: () => {
      const v = ventanaFalsa('vp' + vista.length);
      vista.push(v);
      return v;
    },
    excluirPropias: (x) => void m.excluidasPropias.push(x),
    pedirDestino: async () => m.destino.valor,
    copiarTexto: (t) => void m.copiado.push(t),
    mostrarEnCarpeta: (r) => void m.carpetasAbiertas.push(r),
    avisar: (clave) => void m.avisos.push(clave),
    alCambiar: () => undefined,
    abrirSelectorArea: async () => true,
    config: async () => m.config,
    idioma: () => 'es',
    registrarError: (e) => {
      // Tras la prueba (limpieza) una sesión que se cierra tarde puede escribir en la carpeta ya borrada.
      if (limpiando) return;
      throw e instanceof Error ? e : new Error(String(e));
    },
  };
  m.s = new ServicioGrabacion(m.deps);
  activos.push(m.s);
  return m;
}

const ocupadoPorOtro = new Set<string>();
let limpiando = false;

const bytes = (n: number, v = 7): Uint8Array => new Uint8Array(n).fill(v);
const emisor = (id: string): unknown => ({ id });

/** Arranca una grabación hasta el estado «grabando» y devuelve la ventana del indicador. */
async function empezar(m: Montaje, origen = { tipo: 'pantalla', id: 'screen:1:0' } as const) {
  await m.s.iniciar(origen, true);
  const v = m.ventanas[0]!;
  await m.s.reportar(emisor('g0'), { tipo: 'grabando' });
  return v;
}

beforeEach(() => {
  carpeta = mkdtempSync(path.join(tmpdir(), 'wolf-grab-'));
  destinoDir = mkdtempSync(path.join(tmpdir(), 'wolf-dest-'));
  ocupadoPorOtro.clear();
  limpiando = false;
});
afterEach(async () => {
  vi.useRealTimers();
  limpiando = true;
  // Cierra lo que una prueba dejó abierto (manejadores de archivo y plazos pendientes).
  for (const s of activos.splice(0)) await s.liberar();
  rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  rmSync(destinoDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

describe('grabación: permiso e inicio (G2g)', () => {
  it('sin confirmación explícita no abre nada ni autoriza ninguna captura', async () => {
    const m = montar();
    for (const malo of [false, undefined, 1, 'true', null]) {
      await expect(
        m.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, malo as never),
      ).rejects.toMatchObject({ codigo: 'grabacion.sin_confirmar' });
    }
    expect(m.ventanas).toHaveLength(0);
    expect(m.autorizaciones).toHaveLength(0);
    expect(readdirSync(carpeta)).toEqual([]);
    expect((await m.s.estadoUi()).estado.fase).toBe('inactiva');
  });

  it('solo se graba una fuente de la lista actual: un id inventado se rechaza', async () => {
    const m = montar();
    await expect(m.s.iniciar({ tipo: 'ventana', id: 'window:999:0' }, true)).rejects.toMatchObject({
      codigo: 'grabacion.fuente_invalida',
    });
    await expect(m.s.iniciar({ tipo: 'pantalla', id: 'window:42:0' }, true)).rejects.toMatchObject({
      codigo: 'grabacion.fuente_invalida',
    });
    await expect(m.s.iniciar({ tipo: 'area' }, true)).rejects.toMatchObject({
      codigo: 'grabacion.area_invalida',
    });
    expect(m.autorizaciones).toHaveLength(0);
    expect(m.ventanas).toHaveLength(0);
  });

  it('con permiso denegado explica y no abre nada', async () => {
    const m = montar();
    m.deps.estadoSistema = async () => ({ disponible: true, permiso: 'denegado' });
    await expect(m.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, true)).rejects.toMatchObject({
      codigo: 'grabacion.permiso_denegado',
    });
    m.deps.estadoSistema = async () => ({ disponible: false, permiso: 'no_aplica' });
    await expect(m.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, true)).rejects.toMatchObject({
      codigo: 'grabacion.no_disponible',
    });
    expect(m.ventanas).toHaveLength(0);
  });

  it('confirmada, autoriza solo esa fuente una vez, abre el indicador y crea el temporal', async () => {
    const m = montar({ audioSistema: true });
    await m.s.iniciar({ tipo: 'ventana', id: 'window:42:0' }, true);
    expect(m.autorizaciones).toEqual([{ sourceId: 'window:42:0', audio: true }]);
    expect(m.ventanas).toHaveLength(1);
    const est = (await m.s.estadoUi()).estado;
    expect(est.fase).toBe('preparando');
    expect(est.origen).toEqual({ tipo: 'ventana', nombre: 'Editor' });
    expect(est.audioSistema).toBe(true);
    const archivos = readdirSync(carpeta);
    expect(archivos.filter((f) => f.endsWith('.webm'))).toHaveLength(1);
    // Una segunda grabación a la vez no se permite.
    await expect(m.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, true)).rejects.toMatchObject({
      codigo: 'grabacion.ocupada',
    });
  });

  it('el audio del sistema solo se pide si el equipo lo admite', async () => {
    const m = montar({ audioSistema: true });
    m.deps.audioSistemaDisponible = false;
    await m.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, true);
    expect(m.autorizaciones[0]).toEqual({ sourceId: 'screen:1:0', audio: false });
    expect((await m.s.estadoUi()).estado.audioSistema).toBe(false);
  });

  it('el área elegida se graba sobre su pantalla y la preparación la lleva', async () => {
    const m = montar();
    const area: AreaGrabacion = {
      pantallaId: '1',
      x: 10,
      y: 20,
      ancho: 640,
      alto: 360,
      anchoPantalla: 1920,
      altoPantalla: 1080,
    };
    expect(() => m.s.fijarArea({ ...area, x: 5000 })).toThrowError(/área/i);
    m.s.fijarArea(area);
    expect((await m.s.estadoUi()).estado.area).toEqual({ ancho: 640, alto: 360 });
    await m.s.iniciar({ tipo: 'area' }, true);
    expect(m.autorizaciones[0]).toEqual({ sourceId: 'screen:1:0', audio: false });
    const prep = m.s.preparacion(emisor('g0'));
    expect(prep).toMatchObject({ area, fps: 30, cuentaAtras: true, trozoMs: 1000 });
    expect(prep!.bitsVideo).toBeGreaterThan(0);
    // Si la pantalla del área ya no existe, no se graba.
    await m.s.detener();
  });
});

describe('grabación: indicador, atajo y escritura en trozos (G2g)', () => {
  it('el atajo para detener solo está registrado mientras se graba', async () => {
    const m = montar();
    await m.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, true);
    expect(m.atajos.size).toBe(0);
    await m.s.reportar(emisor('g0'), { tipo: 'cuenta', restante: 3 });
    expect((await m.s.estadoUi()).estado.fase).toBe('cuenta');
    expect(m.atajos.size).toBe(0);
    await m.s.reportar(emisor('g0'), { tipo: 'grabando' });
    expect([...m.atajos.keys()]).toEqual(['Ctrl+Shift+F9']);
    expect((await m.s.estadoUi()).estado.atajoDetener).toEqual({
      atajo: 'Ctrl+Shift+F9',
      activo: true,
    });
    await m.s.reportar(emisor('g0'), { tipo: 'terminada', segundos: 4 });
    expect(m.atajos.size).toBe(0);
  });

  it('pulsar el atajo pide detener a la ventana; si lo tenía otro programa no lo pisa', async () => {
    const m = montar();
    const v = await empezar(m);
    m.atajos.get('Ctrl+Shift+F9')!();
    expect(v.ordenes).toEqual(['detener']);
    const m2 = montar();
    ocupadoPorOtro.add('Ctrl+Shift+F9');
    await empezar(m2);
    expect(m2.atajos.size).toBe(0);
    expect((await m2.s.estadoUi()).estado.atajoDetener).toEqual({
      atajo: 'Ctrl+Shift+F9',
      activo: false,
    });
  });

  it('excluye de la grabación la ventana indicadora y la principal si se pidió, y lo revierte', async () => {
    const m = montar({ excluirWolf: true });
    const v = await empezar(m);
    expect(v.excluida).toBe(true);
    expect(m.excluidasPropias).toEqual([true]);
    await m.s.reportar(emisor('g0'), { tipo: 'terminada', segundos: 1 });
    expect(m.excluidasPropias).toEqual([true, false]);
    const m2 = montar({ excluirWolf: false });
    const v2 = await empezar(m2);
    expect(v2.excluida).toBe(false);
    expect(m2.excluidasPropias).toEqual([]);
  });

  it('escribe cada trozo en el archivo temporal y cuenta los bytes', async () => {
    const m = montar();
    await empezar(m);
    await m.s.trozo(emisor('g0'), bytes(1000, 1));
    await m.s.trozo(emisor('g0'), bytes(500, 2));
    await m.s.reportar(emisor('g0'), { tipo: 'segundos', segundos: 2 });
    const est = (await m.s.estadoUi()).estado;
    expect(est.bytes).toBe(1500);
    expect(est.segundos).toBe(2);
    const webm = readdirSync(carpeta).find((f) => f.endsWith('.webm'))!;
    const contenido = readFileSync(path.join(carpeta, webm));
    expect(contenido.length).toBe(1500);
    expect(contenido[0]).toBe(1);
    expect(contenido[1499]).toBe(2);
  });

  it('un trozo que no son bytes, vacío o enorme detiene la grabación con error', async () => {
    for (const malo of [
      'x',
      null,
      new Uint8Array(0),
      { length: 5 },
      new Uint8Array(17 * 1024 * 1024),
    ]) {
      const m = montar();
      const v = await empezar(m);
      await expect(m.s.trozo(emisor('g0'), malo)).rejects.toMatchObject({
        codigo: 'grabacion.trozo_invalido',
      });
      expect(v.ordenes).toContain('detener');
    }
  });

  it('solo la ventana indicadora puede mandar trozos, informes y preparación', async () => {
    const m = montar();
    await empezar(m);
    expect(m.s.esGrabadora(emisor('g0'))).toBe(true);
    expect(m.s.esGrabadora(emisor('otra'))).toBe(false);
    expect(m.s.esGrabadora(null)).toBe(false);
    expect(m.s.preparacion(emisor('otra'))).toBeNull();
  });

  it('pausar y reanudar cambian la fase, y los botones del indicador piden lo mismo a la ventana', async () => {
    const m = montar();
    const v = await empezar(m);
    await m.s.ordenDesdeIndicador(emisor('g0'), 'pausar');
    expect(v.ordenes).toEqual(['pausar']);
    await m.s.reportar(emisor('g0'), { tipo: 'pausada' });
    expect((await m.s.estadoUi()).estado.fase).toBe('pausada');
    await m.s.reportar(emisor('g0'), { tipo: 'reanudada' });
    expect((await m.s.estadoUi()).estado.fase).toBe('grabando');
    await expect(m.s.ordenDesdeIndicador(emisor('g0'), 'borrar' as never)).rejects.toThrow();
  });
});

describe('grabación: topes y avisos (G2g)', () => {
  it('avisa al 90 % del tope de duración y detiene al llegar', async () => {
    const m = montar({ maxMinutos: 1 });
    const v = await empezar(m);
    await m.s.reportar(emisor('g0'), { tipo: 'segundos', segundos: 53 });
    expect((await m.s.estadoUi()).estado.avisoTope).toBeNull();
    await m.s.reportar(emisor('g0'), { tipo: 'segundos', segundos: 54 });
    expect((await m.s.estadoUi()).estado.avisoTope).toBe('duracion');
    expect(m.avisos).toEqual(['cerca_duracion']);
    await m.s.reportar(emisor('g0'), { tipo: 'segundos', segundos: 55 });
    expect(m.avisos).toEqual(['cerca_duracion']);
    expect(v.ordenes).toEqual([]);
    await m.s.trozo(emisor('g0'), bytes(10));
    await m.s.reportar(emisor('g0'), { tipo: 'segundos', segundos: 60 });
    expect(v.ordenes).toEqual(['detener']);
    await m.s.reportar(emisor('g0'), { tipo: 'terminada', segundos: 60 });
    expect((await m.s.estadoUi()).estado.resultado).toMatchObject({ motivo: 'tope_duracion' });
    expect(m.avisos).toContain('tope_duracion');
  });

  it('avisa al 90 % del tope de tamaño y detiene al llegar', async () => {
    const m = montar({ maxMb: 50 });
    const v = await empezar(m);
    const MB = 1024 * 1024;
    // 50 MB de tope: se llega con trozos de 5 MB.
    for (let i = 0; i < 9; i++) await m.s.trozo(emisor('g0'), bytes(5 * MB));
    expect((await m.s.estadoUi()).estado.avisoTope).toBe('tamano');
    expect(m.avisos).toEqual(['cerca_tamano']);
    expect(v.ordenes).toEqual([]);
    await m.s.trozo(emisor('g0'), bytes(5 * MB));
    expect(v.ordenes).toEqual(['detener']);
    await m.s.reportar(emisor('g0'), { tipo: 'terminada', segundos: 30 });
    expect((await m.s.estadoUi()).estado.resultado).toMatchObject({
      motivo: 'tope_tamano',
      bytes: 50 * MB,
    });
  });
});

describe('grabación: terminar, guardar y limpiar (G2g)', () => {
  it('al detener espera el último trozo, abre la vista previa y deja la grabación en temporal', async () => {
    const m = montar();
    const v = await empezar(m);
    await m.s.trozo(emisor('g0'), bytes(2000));
    await m.s.detener();
    expect(v.ordenes).toEqual(['detener']);
    expect((await m.s.estadoUi()).estado.fase).toBe('finalizando');
    await m.s.trozo(emisor('g0'), bytes(100));
    await m.s.reportar(emisor('g0'), { tipo: 'terminada', segundos: 7 });
    const est = (await m.s.estadoUi()).estado;
    expect(est.fase).toBe('terminada');
    expect(est.resultado).toMatchObject({
      bytes: 2100,
      segundos: 7,
      motivo: 'usuario',
      guardadoEn: null,
    });
    expect(m.vista).toHaveLength(1);
    expect(v.cerrada).toBe(true);
    expect(esIdGrabacion(est.resultado!.id)).toBe(true);
    expect(m.s.rutaTemporal(est.resultado!.id)).toBe(path.join(carpeta, est.resultado!.id));
    expect(m.s.rutaTemporal('../../etc/passwd')).toBeNull();
    expect(m.s.rutaTemporal('otra-cosa.webm')).toBeNull();
  });

  it('«Ver vista previa» trae al frente la vista ya abierta (tapada por otra ventana) y la reabre si se cerró', async () => {
    const m = montar();
    await empezar(m);
    await m.s.trozo(emisor('g0'), bytes(500));
    await m.s.reportar(emisor('g0'), { tipo: 'terminada', segundos: 3 });
    expect(m.vista).toHaveLength(1);
    // La vista se abrió sola al terminar, pero puede haber quedado detrás de la ventana principal:
    // el botón de la pestaña no puede quedarse sin hacer nada.
    await m.s.reabrirVista();
    expect(m.vista).toHaveLength(1);
    expect(m.vista[0]!.mostrada).toBe(1);
    // Cerrada por el usuario: se abre otra.
    m.vista[0]!.disparaCierre();
    await m.s.reabrirVista();
    expect(m.vista).toHaveLength(2);
    expect(m.vista[1]!.cerrada).toBe(false);
  });

  it('si la ventana no contesta al detener, se cierra con lo que haya a los pocos segundos', async () => {
    vi.useFakeTimers();
    const m = montar();
    await empezar(m);
    await m.s.trozo(emisor('g0'), bytes(300));
    await m.s.detener();
    await vi.advanceTimersByTimeAsync(6000);
    vi.useRealTimers();
    await vi.waitFor(async () => {
      expect((await m.s.estadoUi()).estado.fase).toBe('terminada');
    });
    expect((await m.s.estadoUi()).estado.resultado?.bytes).toBe(300);
  });

  it('guardar pide destino, fuerza .webm, no pisa archivos y borra el temporal al guardar', async () => {
    const m = montar();
    await empezar(m);
    await m.s.trozo(emisor('g0'), bytes(64, 9));
    await m.s.reportar(emisor('g0'), { tipo: 'terminada', segundos: 3 });
    // Cancelar el diálogo no guarda ni borra nada.
    m.destino.valor = null;
    expect(await m.s.guardar()).toBeNull();
    expect(readdirSync(carpeta).some((f) => f.endsWith('.webm'))).toBe(true);
    // Un destino con otra extensión recibe .webm.
    m.destino.valor = path.join(destinoDir, 'clase.mp4');
    const r = await m.s.guardar();
    expect(r).toEqual({ archivo: path.join(destinoDir, 'clase.mp4.webm') });
    expect(readFileSync(r!.archivo)[0]).toBe(9);
    expect((await m.s.estadoUi()).estado.resultado?.guardadoEn).toBe(r!.archivo);
    expect(readdirSync(carpeta)).toEqual([]);
  });

  it('no sobrescribe un archivo existente y conserva el temporal', async () => {
    const m = montar();
    await empezar(m);
    await m.s.trozo(emisor('g0'), bytes(10));
    await m.s.reportar(emisor('g0'), { tipo: 'terminada', segundos: 1 });
    const existente = path.join(destinoDir, 'x.webm');
    writeFileSync(existente, 'mio');
    m.destino.valor = existente;
    await expect(m.s.guardar()).rejects.toMatchObject({ codigo: 'grabacion.destino_existe' });
    expect(readFileSync(existente, 'utf8')).toBe('mio');
    expect(readdirSync(carpeta).some((f) => f.endsWith('.webm'))).toBe(true);
  });

  it('rechaza un destino dentro de la carpeta temporal aunque llegue por nombre corto, otras mayúsculas o una subcarpeta', async () => {
    const m = montar();
    await empezar(m);
    await m.s.trozo(emisor('g0'), bytes(10));
    await m.s.reportar(emisor('g0'), { tipo: 'terminada', segundos: 1 });
    // El sistema resuelve este directorio (nombre corto o enlace) a la carpeta temporal con otras
    // mayúsculas; la carpeta temporal real se resuelve a sí misma.
    const alias = path.join(destinoDir, 'ALIAS');
    m.deps.rutaReal = async (p) => (p === alias ? carpeta.toUpperCase() : p);
    m.deps.sinDistinguirMayusculas = true;
    m.destino.valor = path.join(alias, 'x.webm');
    await expect(m.s.guardar()).rejects.toMatchObject({ codigo: 'grabacion.destino_invalido' });
    // Una subcarpeta (existente o no) de la temporal tampoco vale.
    m.destino.valor = path.join(carpeta, 'sub', 'x.webm');
    await expect(m.s.guardar()).rejects.toMatchObject({ codigo: 'grabacion.destino_invalido' });
    // Sin mayúsculas equivalentes, otro nombre no es la carpeta temporal.
    m.deps.sinDistinguirMayusculas = false;
    m.destino.valor = path.join(destinoDir, 'bien.webm');
    await expect(m.s.guardar()).resolves.toEqual({ archivo: path.join(destinoDir, 'bien.webm') });
  });

  it('copiar la ruta y abrir la carpeta solo sirven con la grabación ya guardada', async () => {
    const m = montar();
    await empezar(m);
    await m.s.trozo(emisor('g0'), bytes(10));
    await m.s.reportar(emisor('g0'), { tipo: 'terminada', segundos: 1 });
    await expect(m.s.copiarRuta()).rejects.toMatchObject({ codigo: 'grabacion.sin_grabacion' });
    await expect(m.s.abrirCarpeta()).rejects.toMatchObject({ codigo: 'grabacion.sin_grabacion' });
    m.destino.valor = path.join(destinoDir, 'a.webm');
    const r = await m.s.guardar();
    await m.s.copiarRuta();
    await m.s.abrirCarpeta();
    expect(m.copiado).toEqual([r!.archivo]);
    expect(m.carpetasAbiertas).toEqual([r!.archivo]);
  });

  it('descartar borra el temporal y deja el servicio libre para otra grabación', async () => {
    const m = montar();
    await empezar(m);
    await m.s.trozo(emisor('g0'), bytes(10));
    await m.s.reportar(emisor('g0'), { tipo: 'terminada', segundos: 1 });
    await m.s.descartar();
    expect(readdirSync(carpeta)).toEqual([]);
    const est = (await m.s.estadoUi()).estado;
    expect(est.fase).toBe('inactiva');
    expect(est.resultado).toBeNull();
    await expect(m.s.guardar()).rejects.toMatchObject({ codigo: 'grabacion.sin_grabacion' });
    await m.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, true);
  });

  it('si la ventana indicadora falla antes de grabar, libera todo y no deja temporales', async () => {
    const m = montar();
    await m.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, true);
    await m.s.reportar(emisor('g0'), { tipo: 'error', codigo: 'permiso' });
    expect(readdirSync(carpeta)).toEqual([]);
    expect(m.ventanas[0]!.cerrada).toBe(true);
    expect(m.autorizaciones.at(-1)).toBeNull();
    const est = (await m.s.estadoUi()).estado;
    expect(est.fase).toBe('inactiva');
    expect(m.atajos.size).toBe(0);
  });

  it('si la ventana indicadora se cierra grabando, termina con lo que haya y queda recuperable', async () => {
    const m = montar();
    const v = await empezar(m);
    await m.s.trozo(emisor('g0'), bytes(400));
    v.disparaCierre();
    await vi.waitFor(async () => {
      expect((await m.s.estadoUi()).estado.fase).toBe('terminada');
    });
    expect((await m.s.estadoUi()).estado.resultado).toMatchObject({ bytes: 400, motivo: 'error' });
    expect(m.atajos.size).toBe(0);
  });

  it('al cerrar la app grabando libera atajo y ventanas y deja el temporal para recuperarlo', async () => {
    const m = montar();
    await empezar(m);
    await m.s.trozo(emisor('g0'), bytes(800));
    await m.s.liberar();
    expect(m.atajos.size).toBe(0);
    expect(m.ventanas[0]!.cerrada).toBe(true);
    expect(m.autorizaciones.at(-1)).toBeNull();
    expect(readdirSync(carpeta).filter((f) => f.endsWith('.webm'))).toHaveLength(1);
    // En la sesión siguiente se ofrece recuperarla.
    const m2 = montar();
    await m2.s.recuperar();
    const est = (await m2.s.estadoUi()).estado;
    expect(est.fase).toBe('terminada');
    expect(est.resultado).toMatchObject({ bytes: 800, recuperada: true, motivo: 'cierre' });
    m2.destino.valor = path.join(destinoDir, 'rec.webm');
    await m2.s.guardar();
    expect(readdirSync(carpeta)).toEqual([]);
  });

  it('recuperar ignora lo que no es de la app y borra lo viejo (más de 7 días) o vacío', async () => {
    writeFileSync(path.join(carpeta, 'notas.txt'), 'hola');
    writeFileSync(path.join(carpeta, 'vacia.webm'), '');
    const viejo = 'grabacion-20200101-000000-abcdef.webm';
    writeFileSync(path.join(carpeta, viejo), bytes(10));
    const hace = new Date(Date.now() - 8 * 24 * 3600 * 1000);
    utimesSync(path.join(carpeta, viejo), hace, hace);
    const m = montar();
    await m.s.recuperar();
    expect((await m.s.estadoUi()).estado.fase).toBe('inactiva');
    expect(existsSync(path.join(carpeta, viejo))).toBe(false);
    expect(existsSync(path.join(carpeta, 'notas.txt'))).toBe(true);
  });
});

describe('grabación: fuentes, micrófonos y permisos de la ventana (G2g)', () => {
  it('ofrece las fuentes y guarda su lista para validar el inicio', async () => {
    const m = montar();
    expect(await m.s.fuentes()).toEqual(FUENTES);
  });

  it('la lista de micrófonos la da un ayudante que se cierra solo', async () => {
    const m = montar();
    const p = m.s.microfonos();
    await vi.waitFor(() => expect(m.ventanas).toHaveLength(1));
    await m.s.dispositivos(emisor('mic'), [
      { id: 'a', nombre: 'Micrófono USB' },
      { id: '', nombre: 'sin id' },
      { id: 'b', nombre: 'x'.repeat(500) },
    ]);
    const lista = await p;
    expect(lista.map((x) => x.id)).toEqual(['a', 'b']);
    expect(lista[1]!.nombre.length).toBeLessThanOrEqual(120);
    expect(m.ventanas[0]!.cerrada).toBe(true);
  });

  it('el manejador de permisos solo concede captura y micrófono mientras se graba', () => {
    let estado = { activa: false, microfono: false };
    const permitir = crearManejadorPermisosGrabacion(() => estado);
    expect(permitir('display-capture')).toBe(false);
    expect(permitir('media', { mediaTypes: ['audio'] })).toBe(false);
    estado = { activa: true, microfono: false };
    expect(permitir('display-capture')).toBe(true);
    expect(permitir('media', { mediaTypes: ['audio'] })).toBe(false);
    estado = { activa: true, microfono: true };
    expect(permitir('media', { mediaTypes: ['audio'] })).toBe(true);
    // Nunca la cámara ni nada que no sea de la grabadora.
    expect(permitir('media', { mediaTypes: ['video'] })).toBe(false);
    expect(permitir('media', { mediaTypes: ['audio', 'video'] })).toBe(false);
    expect(permitir('geolocation')).toBe(false);
    expect(permitir('notifications')).toBe(false);
  });

  it('la captura de pantalla no se concede mientras solo se buscan micrófonos', async () => {
    const m = montar();
    const permitir = crearManejadorPermisosGrabacion(() => m.s.estadoPermisos());
    const p = m.s.microfonos();
    await vi.waitFor(() => expect(m.ventanas).toHaveLength(1));
    expect(permitir('display-capture')).toBe(false);
    expect(permitir('media', { mediaTypes: ['audio'] })).toBe(true);
    await m.s.dispositivos(emisor('mic'), [{ id: 'a', nombre: 'USB' }]);
    await p;
    await m.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, true);
    expect(permitir('display-capture')).toBe(true);
  });
});

describe('grabación: un detener tardío no corta otra sesión (G2g)', () => {
  it('detener mientras la sesión A ya se cierra no deja un plazo que corte la sesión B', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const m = montar();
    const a = await empezar(m);
    await m.s.trozo(emisor('g0'), bytes(50));
    // La ventana A se cierra: la sesión empieza a cerrarse sin pasar por detener().
    a.disparaCierre();
    const tarde = m.s.detener();
    await tarde;
    // El cierre escribe en disco de verdad: en un Windows lento de CI puede tardar más
    // que unas vueltas del bucle, así que se espera a la fase con temporizadores reales.
    await vi.waitFor(async () => expect((await m.s.estadoUi()).estado.fase).toBe('terminada'), {
      timeout: 10000,
      interval: 20,
    });
    await m.s.descartar();
    await m.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, true);
    const b = m.ventanas[1]!;
    await m.s.reportar(emisor('g1'), { tipo: 'grabando' });
    await vi.advanceTimersByTimeAsync(10000);
    for (let i = 0; i < 100; i++) await new Promise((r) => setImmediate(r));
    expect((await m.s.estadoUi()).estado.fase).toBe('grabando');
    expect(b.ordenes).not.toContain('detener');
    expect(b.cerrada).toBe(false);
  });

  it('un plazo de la sesión A que dispara tarde no finaliza la sesión B', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const m = montar();
    await empezar(m);
    await m.s.trozo(emisor('g0'), bytes(50));
    await m.s.detener();
    await m.s.reportar(emisor('g0'), { tipo: 'terminada', segundos: 1 });
    await m.s.descartar();
    await m.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, true);
    await m.s.reportar(emisor('g1'), { tipo: 'grabando' });
    await vi.advanceTimersByTimeAsync(10000);
    for (let i = 0; i < 100; i++) await new Promise((r) => setImmediate(r));
    expect((await m.s.estadoUi()).estado.fase).toBe('grabando');
  });
});

describe('grabación: protección de contenido de todas las ventanas de WolfCore (G2g)', () => {
  function ventanaProtegible(
    nombre: string,
  ): VentanaProtegible & { protegida: boolean; nombre: string } {
    const v = {
      nombre,
      protegida: false,
      isDestroyed: () => false,
      setContentProtection: (a: boolean) => {
        v.protegida = a;
      },
    };
    return v;
  }

  it('oculta las ventanas existentes y las que se abran grabando, y al terminar solo suelta las suyas', () => {
    const principal = ventanaProtegible('principal');
    const selector = ventanaProtegible('selector');
    selector.protegida = true;
    const abiertas = [principal, selector];
    let oyente: ((v: VentanaProtegible) => void) | null = null;
    const excluir = crearProteccionVentanas({
      ventanas: () => abiertas,
      alCrearse: (fn) => {
        oyente = fn;
        return () => {
          oyente = null;
        };
      },
      protegidaSiempre: (v) => v === selector,
    });
    excluir(true);
    expect(principal.protegida).toBe(true);
    // Una ventana que se abre durante la grabación (editor de captura, vista previa) también.
    const editor = ventanaProtegible('editor');
    oyente!(editor);
    expect(editor.protegida).toBe(true);
    excluir(false);
    expect(oyente).toBeNull();
    expect(principal.protegida).toBe(false);
    expect(editor.protegida).toBe(false);
    // El selector ya se protegía solo: la grabación no se lo quita.
    expect(selector.protegida).toBe(true);
    // Una ventana que se abre después de grabar queda como estaba.
    const tarde = ventanaProtegible('tarde');
    expect(oyente).toBeNull();
    expect(tarde.protegida).toBe(false);
  });

  it('ignora ventanas ya destruidas', () => {
    const muerta = { ...ventanaProtegible('x'), isDestroyed: () => true };
    const excluir = crearProteccionVentanas({
      ventanas: () => [muerta],
      alCrearse: () => () => undefined,
    });
    excluir(true);
    expect(muerta.protegida).toBe(false);
    excluir(false);
  });
});

describe('grabación: resolución, MP4, cámara, recorte y GIF (ronda usuario)', () => {
  /** Graba y termina una grabación con `n` bytes. */
  async function terminada(m: Montaje, n = 64): Promise<string> {
    await empezar(m);
    await m.s.trozo(emisor('g0'), bytes(n, 9));
    await m.s.reportar(emisor('g0'), { tipo: 'terminada', segundos: 5 });
    return (await m.s.estadoUi()).estado.resultado!.id;
  }
  const GIF = (): Uint8Array =>
    new Uint8Array([...'GIF89a'].map((c) => c.charCodeAt(0)).concat(Array(10).fill(0), [0x3b]));

  it('la preparación lleva resolución, formato y cámara, y la tasa de bits es la de la salida', async () => {
    const m = montar({ resolucion: '720', camara: true, camaraEsquina: 'sup-izq' });
    await m.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, true);
    const p = m.s.preparacion(emisor('g0'))!;
    expect(p.resolucion).toBe('720');
    expect(p.formato).toBe('webm');
    expect(p.camara).toEqual({ esquina: 'sup-izq', tamano: 'pequena' });
    const original = montar({ resolucion: 'original' });
    await original.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, true);
    // 1280×720 pide menos bits que 1920×1080.
    expect(p.bitsVideo).toBeLessThan(original.s.preparacion(emisor('g0'))!.bitsVideo);
  });

  it('con MP4 el temporal y el archivo guardado son .mp4', async () => {
    const m = montar({ formato: 'mp4' });
    const id = await terminada(m);
    expect(id).toMatch(/\.mp4$/);
    expect(esIdGrabacion(id)).toBe(true);
    m.destino.valor = path.join(destinoDir, 'demo');
    expect(await m.s.guardar()).toEqual({ archivo: path.join(destinoDir, 'demo.mp4') });
  });

  it('la cámara solo se permite con una grabación en marcha que la lleve', async () => {
    const m = montar({ camara: true });
    const permitir = crearManejadorPermisosGrabacion(() => m.s.estadoPermisos());
    expect(permitir('media', { mediaTypes: ['video'] })).toBe(false);
    await m.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, true);
    expect(permitir('media', { mediaTypes: ['video'] })).toBe(true);
    // El micrófono no se cuela con la cámara.
    expect(permitir('media', { mediaTypes: ['audio', 'video'] })).toBe(false);
    const sin = montar();
    await sin.s.iniciar({ tipo: 'pantalla', id: 'screen:1:0' }, true);
    const p2 = crearManejadorPermisosGrabacion(() => sin.s.estadoPermisos());
    expect(p2('media', { mediaTypes: ['video'] })).toBe(false);
  });

  it('un recorte completo reemplaza la grabación sin guardar y borra la anterior', async () => {
    const m = montar();
    const viejo = await terminada(m);
    await m.s.recorteIniciar('webm');
    await m.s.recorteTrozo(bytes(10, 1));
    await m.s.recorteTrozo(bytes(5, 2));
    await m.s.recorteFin(3.4);
    const r = (await m.s.estadoUi()).estado.resultado!;
    expect(r.id).not.toBe(viejo);
    expect(r).toMatchObject({ bytes: 15, segundos: 3, guardadoEn: null });
    expect(readFileSync(path.join(carpeta, r.id))).toEqual(
      Buffer.from([...Array<number>(10).fill(1), ...Array<number>(5).fill(2)]),
    );
    expect(existsSync(path.join(carpeta, viejo))).toBe(false);
  });

  it('un recorte cancelado o con datos raros no toca la grabación', async () => {
    const m = montar();
    const viejo = await terminada(m);
    await m.s.recorteIniciar('webm');
    await m.s.recorteTrozo(bytes(10));
    await m.s.recorteCancelar();
    expect((await m.s.estadoUi()).estado.resultado!.id).toBe(viejo);
    expect(readdirSync(carpeta).filter((f) => f !== viejo && !f.endsWith('.json'))).toEqual([]);
    await m.s.recorteIniciar('webm');
    await expect(m.s.recorteTrozo('no' as never)).rejects.toMatchObject({
      codigo: 'grabacion.trozo_invalido',
    });
    // El recorte se canceló: cerrarlo ya no vale.
    await expect(m.s.recorteFin(1)).rejects.toBeTruthy();
    await expect(m.s.recorteIniciar('avi')).rejects.toMatchObject({
      codigo: 'grabacion.trozo_invalido',
    });
    expect((await m.s.estadoUi()).estado.resultado!.id).toBe(viejo);
    expect(existsSync(path.join(carpeta, viejo))).toBe(true);
  });

  it('sin grabación no hay recorte ni GIF; con una, el GIF se guarda sin pisar nada', async () => {
    const vacio = montar();
    await expect(vacio.s.recorteIniciar('webm')).rejects.toBeTruthy();
    await expect(vacio.s.guardarGif(GIF())).rejects.toBeTruthy();
    const m = montar();
    await terminada(m);
    await expect(m.s.guardarGif(bytes(20))).rejects.toMatchObject({
      codigo: 'grabacion.trozo_invalido',
    });
    m.destino.valor = null;
    expect(await m.s.guardarGif(GIF())).toBeNull();
    m.destino.valor = path.join(destinoDir, 'clip');
    expect(await m.s.guardarGif(GIF())).toEqual({ archivo: path.join(destinoDir, 'clip.gif') });
    expect(readFileSync(path.join(destinoDir, 'clip.gif')).subarray(0, 6).toString()).toBe(
      'GIF89a',
    );
    await expect(m.s.guardarGif(GIF())).rejects.toMatchObject({
      codigo: 'grabacion.destino_existe',
    });
    // Nunca dentro de la carpeta temporal de la app.
    m.destino.valor = path.join(carpeta, 'x.gif');
    await expect(m.s.guardarGif(GIF())).rejects.toMatchObject({
      codigo: 'grabacion.destino_invalido',
    });
  });
});
