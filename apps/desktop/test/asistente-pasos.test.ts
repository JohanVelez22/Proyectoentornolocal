import type { EstadoOhMyPosh, EstadoWslGuiado } from '@pel/core';
import { describe, expect, it } from 'vitest';
import {
  avance,
  bloqueadoPor,
  indiceActual,
  pasoAbiertoPorDefecto,
  type EstadoPaso,
  type PasoAsistente,
} from '../src/renderer/utilidades/asistentePasos';
import {
  estadosContenedores,
  estadosOmp,
  estadosSandbox,
  estadosWsl,
  motorDetectado,
  motorRecomendado,
  type EntradaContenedores,
} from '../src/renderer/utilidades/pasosAsistentes';
import type { EstadoMaquinaPodman, EstadoMotor, EstadoSandboxGuiado } from '../src/shared/api';

/**
 * Asistentes paso a paso (ronda del 11 dic, P3): el estado de cada paso sale SOLO de lo que el
 * núcleo acaba de comprobar. Aquí se prueban las funciones puras; el componente solo las pinta.
 */
const pasos = (...estados: (EstadoPaso | [EstadoPaso, 'opcional'])[]): PasoAsistente[] =>
  estados.map((e, i) => ({
    id: `p${i + 1}`,
    titulo: `Paso ${i + 1}`,
    explicacion: '',
    estado: Array.isArray(e) ? e[0] : e,
    opcional: Array.isArray(e),
  }));

describe('asistentePasos: qué paso toca y cuáles se pueden pulsar', () => {
  it('toca el primero sin hacer; -1 con todo hecho', () => {
    expect(indiceActual(pasos('hecho', 'pendiente', 'pendiente'))).toBe(1);
    expect(indiceActual(pasos('hecho', 'reinicio', 'pendiente'))).toBe(1);
    expect(indiceActual(pasos('error', 'pendiente'))).toBe(0);
    expect(indiceActual(pasos('hecho', 'hecho'))).toBe(-1);
  });

  it('un paso opcional pendiente se salta, pero con error o en curso sí toca', () => {
    expect(indiceActual(pasos('hecho', ['pendiente', 'opcional'], 'pendiente'))).toBe(2);
    expect(indiceActual(pasos('hecho', ['pendiente', 'opcional'], 'hecho'))).toBe(-1);
    expect(indiceActual(pasos('hecho', ['error', 'opcional'], 'pendiente'))).toBe(1);
  });

  it('un paso futuro está bloqueado por el primer paso obligatorio sin hacer', () => {
    const p = pasos('hecho', 'pendiente', 'pendiente', 'pendiente');
    expect(bloqueadoPor(p, 0)).toBe(-1);
    expect(bloqueadoPor(p, 1)).toBe(-1);
    expect(bloqueadoPor(p, 2)).toBe(1);
    expect(bloqueadoPor(p, 3)).toBe(1);
  });

  it('un paso hecho nunca está bloqueado y uno opcional no bloquea', () => {
    expect(bloqueadoPor(pasos('pendiente', 'hecho'), 1)).toBe(-1);
    expect(bloqueadoPor(pasos('hecho', ['pendiente', 'opcional'], 'pendiente'), 2)).toBe(-1);
  });

  it('avance y paso abierto por defecto', () => {
    const p = pasos('hecho', 'hecho', 'pendiente');
    expect(avance(p)).toEqual({ hechos: 2, total: 3 });
    expect(pasoAbiertoPorDefecto(p)).toBe('p3');
    expect(pasoAbiertoPorDefecto(pasos('hecho', 'hecho'))).toBe('p2');
    expect(pasoAbiertoPorDefecto([])).toBeNull();
  });
});

const wsl = (x: Partial<EstadoWslGuiado>): EstadoWslGuiado =>
  ({
    etapa: 'sin-wsl',
    motor: 'no',
    virtualizacion: 'si',
    maquinaVirtual: 'no',
    subsistema: 'no',
    usuarioCreado: 'desconocido',
    distroPrincipal: null,
    ...x,
  }) as EstadoWslGuiado;
const quieto = { instalando: false, reinicioNecesario: false };

describe('estadosWsl', () => {
  it('sin diagnóstico, todo pendiente (nunca se marca nada por adelantado)', () => {
    expect(Object.values(estadosWsl(null, quieto))).toEqual(Array(5).fill('pendiente'));
  });

  it('equipo limpio: toca activar; al instalar, en curso', () => {
    expect(estadosWsl(wsl({}), quieto).activar).toBe('pendiente');
    expect(estadosWsl(wsl({}), { ...quieto, instalando: true }).activar).toBe('en-curso');
  });

  it('con la virtualización apagada, activar es un error y no se pide reiniciar', () => {
    const e = estadosWsl(wsl({ virtualizacion: 'no' }), quieto);
    expect(e.activar).toBe('error');
    expect(e.reiniciar).toBe('pendiente');
  });

  it('tras instalar: activar hecho y reiniciar «necesita reiniciar», también al volver a abrir', () => {
    const sesion = estadosWsl(wsl({}), { instalando: false, reinicioNecesario: true });
    expect(sesion.activar).toBe('hecho');
    expect(sesion.reiniciar).toBe('reinicio');
    const trasCerrar = estadosWsl(
      wsl({ etapa: 'reinicio-pendiente', maquinaVirtual: 'si', subsistema: 'si' }),
      quieto,
    );
    expect(trasCerrar.activar).toBe('hecho');
    expect(trasCerrar.reiniciar).toBe('reinicio');
  });

  it('un «reinicio pendiente» con las características sin activar no da el paso por hecho', () => {
    const e = estadosWsl(wsl({ etapa: 'reinicio-pendiente' }), quieto);
    expect(e.activar).toBe('pendiente');
    expect(e.reiniciar).toBe('pendiente');
  });

  it('tras reiniciar, con el motor y sin distro: toca instalar la distribución', () => {
    const e = estadosWsl(wsl({ etapa: 'sin-distribucion', motor: 'si' }), quieto);
    expect([e.activar, e.reiniciar, e.distro]).toEqual(['hecho', 'hecho', 'pendiente']);
    expect(
      estadosWsl(wsl({ etapa: 'sin-distribucion', motor: 'si' }), { ...quieto, instalando: true })
        .distro,
    ).toBe('en-curso');
  });

  it('el usuario solo se da por creado si el registro lo dice', () => {
    const base = { etapa: 'listo', motor: 'si' } as const;
    const root = estadosWsl(wsl({ ...base, usuarioCreado: 'no' }), quieto);
    expect([root.distro, root.usuario, root.comprobar]).toEqual([
      'hecho',
      'pendiente',
      'pendiente',
    ]);
    const creado = estadosWsl(wsl({ ...base, usuarioCreado: 'si' }), quieto);
    expect([creado.usuario, creado.comprobar]).toEqual(['hecho', 'hecho']);
    // Sin poder leerlo no se marca hecho, pero tampoco impide usar WSL.
    const duda = estadosWsl(wsl({ ...base, usuarioCreado: 'desconocido' }), quieto);
    expect([duda.usuario, duda.comprobar]).toEqual(['pendiente', 'hecho']);
  });
});

const sandbox = (x: Partial<EstadoSandboxGuiado>): EstadoSandboxGuiado =>
  ({ disponible: false, motivo: 'no-activada', activable: true, ...x }) as EstadoSandboxGuiado;

describe('estadosSandbox', () => {
  it('disponible: todo hecho; sin diagnóstico: todo pendiente', () => {
    expect(
      Object.values(estadosSandbox(sandbox({ disponible: true }), { activando: false })),
    ).toEqual(Array(4).fill('hecho'));
    expect(Object.values(estadosSandbox(null, { activando: false }))).toEqual(
      Array(4).fill('pendiente'),
    );
  });

  it('sin activar: requisitos hechos y toca activar; activando, en curso', () => {
    const e = estadosSandbox(sandbox({}), { activando: false });
    expect([e.requisitos, e.activar, e.reiniciar, e.abrir]).toEqual([
      'hecho',
      'pendiente',
      'pendiente',
      'pendiente',
    ]);
    expect(estadosSandbox(sandbox({}), { activando: true }).activar).toBe('en-curso');
  });

  it('sin poder confirmar la edición no se ofrece activar: es un error con qué hacer', () => {
    expect(estadosSandbox(sandbox({ activable: false }), { activando: false }).activar).toBe(
      'error',
    );
  });

  it('reinicio pendiente: activar hecho y reiniciar «necesita reiniciar»', () => {
    const e = estadosSandbox(sandbox({ motivo: 'reinicio-pendiente' }), { activando: false });
    expect([e.requisitos, e.activar, e.reiniciar, e.abrir]).toEqual([
      'hecho',
      'hecho',
      'reinicio',
      'pendiente',
    ]);
  });

  it('Home o virtualización apagada: el equipo no pasa la comprobación', () => {
    for (const motivo of ['edicion-home', 'virtualizacion-apagada'] as const) {
      const e = estadosSandbox(sandbox({ motivo } as Partial<EstadoSandboxGuiado>), {
        activando: false,
      });
      expect(e.requisitos).toBe('error');
      expect(e.activar).toBe('pendiente');
    }
  });
});

const omp = (x: Partial<EstadoOhMyPosh>): EstadoOhMyPosh =>
  ({
    instalado: false,
    integridad: 'ausente',
    perfiles: [],
    politica: { bloquea: true, porDirectiva: false },
    fuenteNerd: 'no-detectada',
    ...x,
  }) as unknown as EstadoOhMyPosh;
const sinHacer = { instalando: false, aplicando: false };

describe('estadosOmp', () => {
  it('equipo limpio: todo pendiente y toca la política', () => {
    expect(Object.values(estadosOmp(omp({}), sinHacer))).toEqual(Array(5).fill('pendiente'));
  });

  it('una política fijada por la organización es un error; sin leer, pendiente', () => {
    expect(
      estadosOmp(
        omp({ politica: { bloquea: true, porDirectiva: true } } as Partial<EstadoOhMyPosh>),
        sinHacer,
      ).politica,
    ).toBe('error');
    expect(estadosOmp(omp({ politica: null }), sinHacer).politica).toBe('pendiente');
  });

  it('el programa alterado es un error; instalando, en curso; íntegro, hecho', () => {
    expect(
      estadosOmp(
        omp({ instalado: true, integridad: 'alterado' } as Partial<EstadoOhMyPosh>),
        sinHacer,
      ).programa,
    ).toBe('error');
    expect(estadosOmp(omp({}), { instalando: true, aplicando: false }).programa).toBe('en-curso');
    expect(
      estadosOmp(omp({ instalado: true, integridad: 'ok' } as Partial<EstadoOhMyPosh>), sinHacer)
        .programa,
    ).toBe('hecho');
  });

  it('el resultado solo está hecho con programa, perfil y política en orden', () => {
    const lleno = {
      instalado: true,
      integridad: 'ok',
      fuenteNerd: 'detectada',
      perfiles: [{ instalado: true, hayBloque: true }],
    } as unknown as Partial<EstadoOhMyPosh>;
    const bloqueada = estadosOmp(omp(lleno), sinHacer);
    expect([bloqueada.perfil, bloqueada.fuente, bloqueada.resultado]).toEqual([
      'hecho',
      'hecho',
      'pendiente',
    ]);
    const libre = estadosOmp(
      omp({
        ...lleno,
        politica: { bloquea: false, porDirectiva: false },
      } as Partial<EstadoOhMyPosh>),
      sinHacer,
    );
    expect(Object.values(libre)).toEqual(Array(5).fill('hecho'));
  });
});

const motor = (m: 'docker' | 'podman', ruta: string | null, responde = false): EstadoMotor =>
  ({ motor: m, ruta, responde, version: ruta ? '1.0' : null }) as EstadoMotor;
const entrada = (x: Partial<EntradaContenedores>): EntradaContenedores => ({
  motores: [motor('docker', null), motor('podman', null)],
  elegido: null,
  maquina: null,
  pruebaHecha: false,
  instalando: false,
  probando: false,
  pruebaFallo: false,
  ...x,
});
const maquina = (x: Partial<EstadoMaquinaPodman>): EstadoMaquinaPodman =>
  ({ estado: 'sin-maquina', operacion: null, ...x }) as EstadoMaquinaPodman;

describe('estadosContenedores', () => {
  it('sin Docker Desktop se recomienda Podman; con Docker instalado, Docker', () => {
    expect(motorRecomendado([motor('docker', null), motor('podman', null)])).toBe('podman');
    expect(motorRecomendado(null)).toBe('podman');
    expect(motorRecomendado([motor('docker', 'C:/d'), motor('podman', 'C:/p')])).toBe('docker');
  });

  it('el motor instalado se detecta solo; con dos, el que responde', () => {
    expect(motorDetectado([motor('docker', null), motor('podman', null)])).toBeNull();
    expect(motorDetectado([motor('docker', null), motor('podman', 'C:/p')])).toBe('podman');
    expect(motorDetectado([motor('docker', 'C:/d'), motor('podman', 'C:/p', true)])).toBe('podman');
  });

  it('sin elegir motor, todo pendiente', () => {
    expect(Object.values(estadosContenedores(entrada({})))).toEqual(Array(4).fill('pendiente'));
  });

  it('elegido y sin instalar: toca instalar; instalando, en curso', () => {
    const e = estadosContenedores(entrada({ elegido: 'podman' }));
    expect([e.motor, e.instalar, e.maquina, e.prueba]).toEqual([
      'hecho',
      'pendiente',
      'pendiente',
      'pendiente',
    ]);
    expect(estadosContenedores(entrada({ elegido: 'podman', instalando: true })).instalar).toBe(
      'en-curso',
    );
  });

  it('Podman instalado: la máquina sigue lo que dice el núcleo', () => {
    const motores = [motor('docker', null), motor('podman', 'C:/p')];
    const con = (m: EstadoMaquinaPodman | null) =>
      estadosContenedores(entrada({ elegido: 'podman', motores, maquina: m })).maquina;
    expect(con(null)).toBe('pendiente');
    expect(con(maquina({}))).toBe('pendiente');
    expect(con(maquina({ estado: 'encendiendo' } as Partial<EstadoMaquinaPodman>))).toBe(
      'en-curso',
    );
    expect(con(maquina({ operacion: 'crear' } as Partial<EstadoMaquinaPodman>))).toBe('en-curso');
    expect(con(maquina({ estado: 'desconocido' } as Partial<EstadoMaquinaPodman>))).toBe('error');
  });

  it('la prueba solo está hecha si el motor responde Y la imagen de prueba está en él', () => {
    const motores = [motor('docker', null), motor('podman', 'C:/p', true)];
    const base = { elegido: 'podman', motores } as const;
    expect(estadosContenedores(entrada(base)).prueba).toBe('pendiente');
    expect(estadosContenedores(entrada({ ...base, probando: true })).prueba).toBe('en-curso');
    expect(estadosContenedores(entrada({ ...base, pruebaFallo: true })).prueba).toBe('error');
    const hecha = estadosContenedores(entrada({ ...base, pruebaHecha: true }));
    expect(Object.values(hecha)).toEqual(Array(4).fill('hecho'));
    // Con el motor apagado, una imagen de otro día no da la prueba por hecha.
    const apagado = [motor('docker', null), motor('podman', 'C:/p', false)];
    expect(
      estadosContenedores(entrada({ elegido: 'podman', motores: apagado, pruebaHecha: true }))
        .prueba,
    ).toBe('pendiente');
  });
});
