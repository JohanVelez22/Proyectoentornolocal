import { describe, expect, it } from 'vitest';
import { equipoDesconocido, GIB, MANIFIESTO_IA, recomendarIa } from '@pel/core';
import { bloqueadoPor, indiceActual } from '../src/renderer/utilidades/asistentePasos';
import {
  asignacionSugerida,
  cargarIncrustaciones,
  CLAVE_ALMACEN_INCRUSTACIONES,
  discoNecesario,
  espacioDe,
  estadosIa,
  guardarIncrustaciones,
  marcadosIniciales,
  motivoSeleccion,
  nivelDe,
  nombreInstalado,
  ofrecerAlAbrir,
  PASOS_IA,
  porDescargar,
  versionConHuella,
  type EntradaPasosIa,
} from '../src/renderer/utilidades/primerArranqueIa';

/** «Preparar la IA local» (P6): estados de los pasos y selección. Sin Ollama ni red. */
const base: EntradaPasosIa = {
  instalado: false,
  externo: false,
  encendido: false,
  instalando: false,
  errorInstalar: false,
  iniciando: false,
  errorIniciar: false,
  seleccionConfirmada: false,
  pendientes: 3,
  descargando: false,
  errorDescarga: false,
  modelosChat: 0,
  asignado: false,
  probando: false,
  pruebaOk: false,
  pruebaFallo: false,
};
const pasos = (e: Partial<EntradaPasosIa>) => {
  const est = estadosIa({ ...base, ...e });
  return PASOS_IA.map((id) => ({ id, titulo: id, explicacion: '', estado: est[id] }));
};

function rec(ramGb: number, libreBytes: number | null = 200e9, instalados: string[] = []) {
  const e = equipoDesconocido();
  e.ram.totalBytes = ramGb * GIB;
  return recomendarIa(MANIFIESTO_IA, e, { libreBytes, instalados });
}

describe('estados de los pasos', () => {
  it('de cero: toca instalar y lo demás espera', () => {
    const p = pasos({});
    expect(p.map((x) => x.estado)).toEqual(Array(6).fill('pendiente'));
    expect(indiceActual(p)).toBe(0);
    expect(bloqueadoPor(p, 3)).toBe(0);
  });

  it('instalado y apagado: toca iniciar; instalando y con error se dicen', () => {
    expect(indiceActual(pasos({ instalado: true }))).toBe(1);
    expect(estadosIa({ ...base, instalando: true }).instalar).toBe('en-curso');
    expect(estadosIa({ ...base, errorInstalar: true }).instalar).toBe('error');
    expect(estadosIa({ ...base, instalado: true, errorIniciar: true }).iniciar).toBe('error');
  });

  it('un Ollama ajeno que responde da por hechos instalar e iniciar', () => {
    const e = estadosIa({ ...base, externo: true });
    expect([e.instalar, e.iniciar]).toEqual(['hecho', 'hecho']);
  });

  it('elegir se hace al confirmar; descargar, cuando no queda nada marcado sin bajar', () => {
    const listo = { instalado: true, encendido: true };
    expect(indiceActual(pasos(listo))).toBe(2);
    const conf = pasos({ ...listo, seleccionConfirmada: true });
    expect(conf[2]!.estado).toBe('hecho');
    expect(indiceActual(conf)).toBe(3);
    expect(
      estadosIa({ ...base, ...listo, seleccionConfirmada: true, descargando: true }).descargar,
    ).toBe('en-curso');
    expect(
      estadosIa({ ...base, ...listo, seleccionConfirmada: true, errorDescarga: true }).descargar,
    ).toBe('error');
    const bajado = pasos({ ...listo, seleccionConfirmada: true, pendientes: 0, modelosChat: 1 });
    expect(bajado[3]!.estado).toBe('hecho');
    expect(indiceActual(bajado)).toBe(4);
  });

  it('con todo ya descargado, al volver a abrir no hay que elegir ni bajar otra vez', () => {
    const p = pasos({ instalado: true, encendido: true, pendientes: 0, modelosChat: 2 });
    expect(p.slice(0, 4).map((x) => x.estado)).toEqual(Array(4).fill('hecho'));
    expect(indiceActual(p)).toBe(4);
  });

  it('asignar y probar; con todo hecho no queda paso', () => {
    const todo = {
      instalado: true,
      encendido: true,
      pendientes: 0,
      modelosChat: 1,
      asignado: true,
    };
    expect(indiceActual(pasos(todo))).toBe(5);
    expect(estadosIa({ ...base, ...todo, probando: true }).probar).toBe('en-curso');
    expect(estadosIa({ ...base, ...todo, pruebaFallo: true }).probar).toBe('error');
    expect(indiceActual(pasos({ ...todo, pruebaOk: true }))).toBe(-1);
  });
});

describe('selección y espacio', () => {
  it('lo marcado al elegir un nivel es lo que el núcleo preselecciona', () => {
    const r = rec(16);
    expect(marcadosIniciales(nivelDe(r, r.recomendado))).toEqual([
      'qwen3.5:9b',
      'qwen2.5-coder:7b',
      'bge-m3',
    ]);
    expect(marcadosIniciales(nivelDe(r, 'potente'))).toEqual([]);
    expect(marcadosIniciales(null)).toEqual([]);
  });

  it('espacio: lo que falta por bajar más el margen, frente al libre', () => {
    const r = rec(16, 20e9);
    const n = nivelDe(r, 'equilibrado');
    const todos = porDescargar(n, marcadosIniciales(n), []);
    expect(espacioDe(r, todos)).toMatchObject({ bytes: 12.5e9, cabe: true });
    const con = porDescargar(n, [...marcadosIniciales(n), 'gemma4:e4b'], []);
    expect(espacioDe(r, con)).toMatchObject({ bytes: 19.1e9, cabe: false });
    expect(espacioDe(r, con).necesarioBytes).toBe(discoNecesario(19.1e9, r.margenDisco));
    expect(espacioDe(rec(16, null), todos).cabe).toBeNull();
    expect(espacioDe(r, []).necesarioBytes).toBe(0);
  });

  it('lo ya descargado no se vuelve a bajar («nombre» y «nombre:latest»)', () => {
    const r = rec(16);
    const n = nivelDe(r, 'equilibrado');
    const faltan = porDescargar(n, ['qwen3.5:9b', 'bge-m3'], ['bge-m3:latest']);
    expect(faltan.map((m) => m.nombre)).toEqual(['qwen3.5:9b']);
    expect(nombreInstalado('bge-m3', ['bge-m3:latest'])).toBe('bge-m3:latest');
    expect(nombreInstalado('bge-m3', ['bge-large:latest'])).toBeNull();
  });

  it('no se confirma sin con qué conversar ni sin disco', () => {
    const r = rec(16, 5e9);
    const n = nivelDe(r, 'equilibrado');
    expect(motivoSeleccion(null, [], 0, null)).toBe('sinNivel');
    expect(motivoSeleccion(n, ['bge-m3'], 0, null)).toBe('sinChat');
    expect(motivoSeleccion(n, ['bge-m3'], 1, null)).toBeNull();
    const esp = espacioDe(r, porDescargar(n, ['qwen3.5:9b'], []));
    expect(motivoSeleccion(n, ['qwen3.5:9b'], 0, esp)).toBe('sinDisco');
    expect(motivoSeleccion(n, ['qwen3.5:9b'], 0, { ...esp, cabe: null })).toBeNull();
  });
});

describe('asignación', () => {
  it('propone los del nivel que estén descargados', () => {
    const inst = ['qwen3.5:9b', 'qwen2.5-coder:7b', 'bge-m3:latest'];
    const r = rec(16, 200e9, inst);
    expect(
      asignacionSugerida(nivelDe(r, 'equilibrado'), ['qwen3.5:9b', 'qwen2.5-coder:7b'], inst, r),
    ).toEqual({ zenpas: 'qwen3.5:9b', chat: 'qwen3.5:9b', incrustaciones: 'bge-m3:latest' });
  });

  it('si falta el del nivel usa lo que haya; sin nada, no propone', () => {
    const inst = ['llama3.2:latest', 'nomic-embed-text:latest'];
    const r = rec(16, 200e9, inst);
    expect(asignacionSugerida(nivelDe(r, 'equilibrado'), ['llama3.2:latest'], inst, r)).toEqual({
      zenpas: 'llama3.2:latest',
      chat: 'llama3.2:latest',
      incrustaciones: 'nomic-embed-text:latest',
    });
    expect(asignacionSugerida(null, [], [], null)).toEqual({
      zenpas: null,
      chat: null,
      incrustaciones: null,
    });
  });

  it('las incrustaciones se recuerdan en el almacén local, solo con un nombre válido', () => {
    const datos = new Map<string, string>();
    const almacen = {
      getItem: (k: string) => datos.get(k) ?? null,
      setItem: (k: string, v: string) => void datos.set(k, v),
      removeItem: (k: string) => void datos.delete(k),
    };
    guardarIncrustaciones(almacen, 'bge-m3:latest');
    expect(datos.get(CLAVE_ALMACEN_INCRUSTACIONES)).toBe('bge-m3:latest');
    expect(cargarIncrustaciones(almacen)).toBe('bge-m3:latest');
    guardarIncrustaciones(almacen, null);
    expect(cargarIncrustaciones(almacen)).toBeNull();
    datos.set(CLAVE_ALMACEN_INCRUSTACIONES, 'malo; rm');
    expect(cargarIncrustaciones(almacen)).toBeNull();
    expect(cargarIncrustaciones(null)).toBeNull();
  });
});

describe('instalar Ollama y ofrecer la guía', () => {
  it('solo se elige una versión con huella SHA-256 o SHA-512', () => {
    const md5 = { version: '9', sha256: null, huella: { algoritmo: 'md5' } };
    const sha = { version: '8', sha256: 'a'.repeat(64), huella: null };
    const sha512 = { version: '7', sha256: null, huella: { algoritmo: 'sha512' } };
    expect(versionConHuella([md5, sha, sha512])).toBe(sha);
    expect(versionConHuella([md5, sha512])).toBe(sha512);
    expect(versionConHuella([md5, { version: '6', sha256: null }])).toBeNull();
    expect(versionConHuella([])).toBeNull();
  });

  it('se ofrece sola una vez, y nunca a quien ya tiene modelos', () => {
    const e = { visto: false, otroAsistenteAbierto: false, modelosLocales: 0 };
    expect(ofrecerAlAbrir(e)).toBe('ofrecer');
    expect(ofrecerAlAbrir({ ...e, modelosLocales: 2 })).toBe('marcar-visto');
    expect(ofrecerAlAbrir({ ...e, visto: true })).toBe('nada');
    expect(ofrecerAlAbrir({ ...e, otroAsistenteAbierto: true })).toBe('nada');
    expect(ofrecerAlAbrir({ ...e, modelosLocales: null })).toBe('nada');
  });
});
