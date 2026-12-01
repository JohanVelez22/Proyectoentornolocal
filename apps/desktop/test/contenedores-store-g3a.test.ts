import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  Contenedor,
  EstadoCompose,
  EstadoMotor,
  Imagen,
  LineasContenedor,
  ProyectoCompose,
} from '../src/shared/api';
import {
  INTERVALO_CONTENEDORES_MS,
  MAX_LINEAS_REGISTRO,
  REFRESCOS_POR_USO,
  useContenedores,
  type DocumentoVisible,
} from '../src/renderer/stores/contenedores';

const ID = 'a1b2c3d4e5f6'.padEnd(64, '0');
const DOCKER: EstadoMotor = {
  motor: 'docker',
  ruta: 'C:\\Docker\\docker.exe',
  origen: 'conocida',
  responde: true,
  version: '27.3.1',
  hostRemotoIgnorado: false,
};
const C1: Contenedor = {
  id: ID,
  nombre: 'web',
  imagen: 'nginx',
  estado: 'detenido',
  detalle: 'Exited',
  puertos: [],
  proyectoCompose: null,
  servicioCompose: null,
  carpetaCompose: null,
  enlaces: [],
  codigoSalida: 0,
};
const IMG: Imagen = {
  id: 'bbbbbbbbbbbb',
  repositorio: 'mysql',
  etiqueta: '8.4',
  referencia: 'mysql:8.4',
  tamano: 1000,
  enUso: false,
};
const PROY: ProyectoCompose = {
  id: 'tienda',
  nombre: 'Tienda',
  carpeta: 'C:\\sitios\\tienda',
  archivo: 'C:\\sitios\\tienda\\compose.yaml',
};
const ESTADO: EstadoCompose = {
  motor: 'docker',
  proyectoId: 'tienda',
  nombre: 'tienda',
  archivo: PROY.archivo,
  carpeta: PROY.carpeta,
  avisos: [],
  huella: 'cd34'.repeat(16),
  proveedor: false,
  composeDisponible: true,
  servicios: [{ nombre: 'web', estado: 'corriendo', enMarcha: 1, total: 1 }],
  error: null,
};

function documentoFalso(): DocumentoVisible {
  return {
    visibilityState: 'visible',
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  };
}

function apiFalsa() {
  const oyentes = new Map<string, (d: unknown) => void>();
  const contenedores = {
    motores: vi.fn(async () => [DOCKER]),
    lista: vi.fn(async () => [C1]),
    accion: vi.fn(async () => undefined),
    seguir: vi.fn(async () => undefined),
    dejar: vi.fn(async () => undefined),
    imagenes: vi.fn(async () => [IMG]),
    volumenes: vi.fn(async () => [{ nombre: 'datos', driver: 'local' }]),
    uso: vi.fn(async () => [{ id: ID, cpu: 1, memoria: 10, memoriaLimite: 100, memoriaPct: 10 }]),
    eliminar: vi.fn(async () => undefined),
    quitarImagen: vi.fn(async () => undefined),
    composeProyectos: vi.fn(async () => [PROY]),
    composeEstado: vi.fn(async () => ESTADO),
    composeAccion: vi.fn(async () => undefined),
    composeSeguir: vi.fn(async () => undefined),
    composeDejar: vi.fn(async () => undefined),
  };
  const api = {
    contenedores,
    on: vi.fn((nombre: string, fn: (d: unknown) => void) => {
      oyentes.set(nombre, fn);
      return () => oyentes.delete(nombre);
    }),
  };
  (globalThis as unknown as { window: { entorno: unknown } }).window = { entorno: api };
  const emitir = (d: LineasContenedor): void => oyentes.get('contenedor:lineas')!(d);
  return { contenedores, emitir };
}

describe('store de contenedores (G3a)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('borrar un contenedor pasa la confirmación y cierra su registro si estaba abierto', async () => {
    const { contenedores } = apiFalsa();
    const t = useContenedores();
    await t.entrar(documentoFalso());
    await t.abrirRegistro(C1);
    await t.eliminar(C1, true);
    expect(contenedores.dejar).toHaveBeenCalledWith('docker', ID);
    expect(contenedores.eliminar).toHaveBeenCalledWith('docker', ID, true);
    expect(t.registro).toBeNull();
    expect(contenedores.lista).toHaveBeenCalledTimes(2);
    await t.salir();
  });

  it('quitar una imagen usa su referencia (o su id) con la confirmación y recarga', async () => {
    const { contenedores } = apiFalsa();
    const t = useContenedores();
    await t.entrar(documentoFalso());
    await t.cargarImagenes();
    expect(t.imagenes).toEqual([IMG]);
    await t.quitarImagen(IMG, true);
    expect(contenedores.quitarImagen).toHaveBeenCalledWith('docker', 'mysql:8.4', true);
    await t.quitarImagen({ ...IMG, referencia: null }, true);
    expect(contenedores.quitarImagen).toHaveBeenLastCalledWith('docker', 'bbbbbbbbbbbb', true);
    expect(contenedores.imagenes).toHaveBeenCalledTimes(3);
    await t.salir();
  });

  it('el uso se pide al entrar y cada pocos refrescos; un fallo no rompe nada', async () => {
    const { contenedores } = apiFalsa();
    const t = useContenedores();
    await t.entrar(documentoFalso());
    expect(contenedores.uso).toHaveBeenCalledTimes(1);
    expect(t.uso[ID]?.cpu).toBe(1);
    contenedores.uso.mockRejectedValue(new Error('lento'));
    await vi.advanceTimersByTimeAsync(INTERVALO_CONTENEDORES_MS * REFRESCOS_POR_USO);
    expect(contenedores.uso).toHaveBeenCalledTimes(2);
    expect(t.lista).toEqual([C1]);
    await t.salir();
  });

  it('compose: carga proyectos y estados y refresca el estado tras levantar', async () => {
    const { contenedores } = apiFalsa();
    const t = useContenedores();
    await t.entrar(documentoFalso());
    await t.cargarCompose();
    expect(t.proyectosCompose).toEqual([PROY]);
    expect(t.estadosCompose['tienda']).toEqual(ESTADO);
    await t.accionCompose('tienda', 'levantar', true, ESTADO.huella);
    expect(contenedores.composeAccion).toHaveBeenCalledWith(
      'docker',
      'tienda',
      'levantar',
      true,
      ESTADO.huella,
    );
    expect(contenedores.composeEstado).toHaveBeenCalledTimes(2);
    await t.salir();
  });

  it('compose: refresca aunque la acción falle, y propaga el error', async () => {
    const { contenedores } = apiFalsa();
    contenedores.composeAccion.mockRejectedValue(new Error('puerto ocupado'));
    const t = useContenedores();
    await t.entrar(documentoFalso());
    await expect(t.accionCompose('tienda', 'levantar', true, ESTADO.huella)).rejects.toThrow(
      'puerto ocupado',
    );
    expect(contenedores.composeEstado).toHaveBeenCalledTimes(1);
    await t.salir();
  });

  it('el registro de compose y el de un contenedor se distinguen aunque compartan id', async () => {
    const { contenedores, emitir } = apiFalsa();
    const t = useContenedores();
    await t.entrar(documentoFalso());
    await t.abrirRegistroCompose({ ...PROY, id: ID });
    expect(contenedores.composeSeguir).toHaveBeenCalledWith('docker', ID);
    emitir({ motor: 'docker', id: ID, lineas: ['de un contenedor'] });
    emitir({ motor: 'docker', id: ID, compose: true, lineas: ['de compose'] });
    expect(t.registro?.lineas).toEqual(['de compose']);
    await t.abrirRegistro(C1);
    expect(contenedores.composeDejar).toHaveBeenCalledWith('docker', ID);
    expect(t.registro?.compose).toBe(false);
    await t.salir();
    expect(contenedores.dejar).toHaveBeenCalledWith('docker', ID);
  });

  it('pausar guarda las líneas nuevas aparte (con tope) y reanudar las suma en orden', async () => {
    const { emitir } = apiFalsa();
    const t = useContenedores();
    await t.entrar(documentoFalso());
    await t.abrirRegistro(C1);
    emitir({ motor: 'docker', id: ID, lineas: ['1'] });
    t.pausarRegistro();
    emitir({ motor: 'docker', id: ID, lineas: ['2', '3'] });
    expect(t.registro?.lineas).toEqual(['1']);
    expect(t.registro?.pendientes).toEqual(['2', '3']);
    t.reanudarRegistro();
    expect(t.registro?.lineas).toEqual(['1', '2', '3']);
    expect(t.registro?.pendientes).toEqual([]);

    t.pausarRegistro();
    emitir({
      motor: 'docker',
      id: ID,
      lineas: Array.from({ length: MAX_LINEAS_REGISTRO + 50 }, (_, i) => `p${i}`),
    });
    expect(t.registro?.pendientes).toHaveLength(MAX_LINEAS_REGISTRO);
    t.reanudarRegistro();
    expect(t.registro?.lineas).toHaveLength(MAX_LINEAS_REGISTRO);
    expect(t.registro?.lineas.at(-1)).toBe(`p${MAX_LINEAS_REGISTRO + 49}`);
    t.vaciarRegistro();
    expect(t.registro?.lineas).toEqual([]);
    await t.salir();
  });

  it('cambiar de motor suelta el registro y limpia imágenes, volúmenes y uso', async () => {
    const { contenedores } = apiFalsa();
    contenedores.motores.mockResolvedValue([DOCKER, { ...DOCKER, motor: 'podman' }]);
    const t = useContenedores();
    await t.entrar(documentoFalso());
    await t.cargarImagenes();
    await t.abrirRegistro(C1);
    await t.elegirMotor('podman');
    expect(contenedores.dejar).toHaveBeenCalledWith('docker', ID);
    expect(t.registro).toBeNull();
    expect(t.imagenes).toEqual([]);
    expect(t.uso).toEqual({});
    await t.salir();
  });
});
