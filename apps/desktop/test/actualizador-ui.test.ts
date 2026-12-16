import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoActualizador } from '@pel/core';
import type { ApiEntorno } from '../src/shared/api';
import { diccionarios } from '../src/renderer/i18n';
import { useActualizador } from '../src/renderer/stores/actualizador';

const base: EstadoActualizador = {
  fase: 'inactivo',
  actual: '0.1.0',
  nueva: null,
  notas: null,
  progreso: 0,
  error: null,
  omitida: null,
  buscarAlAbrir: true,
  ultimaComprobacion: null,
};
const disponible: EstadoActualizador = {
  ...base,
  fase: 'disponible',
  nueva: '0.2.0',
  notas: 'Hola',
};

function montar(inicial: EstadoActualizador = base) {
  let oyente: ((e: EstadoActualizador) => void) | null = null;
  const actualizador = {
    estado: vi.fn(async () => inicial),
    comprobar: vi.fn(async () => disponible),
    descargar: vi.fn(async () => ({ ...disponible, fase: 'lista' as const, progreso: 100 })),
    instalar: vi.fn(async () => undefined),
    omitir: vi.fn(async () => base),
    olvidarOmitida: vi.fn(async () => base),
    configurar: vi.fn(async () => ({ ...base, buscarAlAbrir: false })),
    abrirPagina: vi.fn(async () => undefined),
    reportarProblema: vi.fn(async () => undefined),
  };
  vi.stubGlobal('window', {
    entorno: {
      actualizador,
      on: (nombre: string, f: (e: EstadoActualizador) => void) => {
        if (nombre === 'actualizador:estado') oyente = f;
        return () => undefined;
      },
    } as unknown as ApiEntorno,
  });
  return { actualizador, emitir: (e: EstadoActualizador) => oyente?.(e) };
}

describe('store del actualizador', () => {
  beforeEach(() => setActivePinia(createPinia()));
  afterEach(() => vi.unstubAllGlobals());

  it('al iniciar no abre el diálogo si no hay nada, y lo abre si el aviso llegó antes', async () => {
    montar();
    const s = useActualizador();
    await s.iniciar();
    expect(s.dialogo).toBe(false);
    setActivePinia(createPinia());
    montar(disponible);
    const s2 = useActualizador();
    await s2.iniciar();
    expect(s2.dialogo).toBe(true);
  });

  it('un evento con una versión disponible abre el diálogo', async () => {
    const { emitir } = montar();
    const s = useActualizador();
    await s.iniciar();
    emitir(disponible);
    expect(s.dialogo).toBe(true);
    expect(s.estado?.nueva).toBe('0.2.0');
  });

  it('«Más tarde» cierra, no guarda nada y no vuelve a abrir esa versión en la sesión', async () => {
    const { actualizador, emitir } = montar();
    const s = useActualizador();
    await s.iniciar();
    emitir(disponible);
    s.masTarde();
    expect(s.dialogo).toBe(false);
    emitir(disponible);
    expect(s.dialogo).toBe(false);
    expect(actualizador.omitir).not.toHaveBeenCalled();
    // Una versión más nueva sí avisa.
    emitir({ ...disponible, nueva: '0.3.0' });
    expect(s.dialogo).toBe(true);
  });

  it('«Omitir esta versión» llama al IPC con esa versión y cierra', async () => {
    const { actualizador, emitir } = montar();
    const s = useActualizador();
    await s.iniciar();
    emitir(disponible);
    await s.omitir();
    expect(actualizador.omitir).toHaveBeenCalledWith('0.2.0');
    expect(s.dialogo).toBe(false);
  });

  it('«Actualizar ahora» descarga pero NO instala; instalar es un paso aparte con true', async () => {
    const { actualizador, emitir } = montar();
    const s = useActualizador();
    await s.iniciar();
    emitir(disponible);
    await s.actualizarAhora();
    expect(actualizador.descargar).toHaveBeenCalledTimes(1);
    expect(actualizador.instalar).not.toHaveBeenCalled();
    expect(s.estado?.fase).toBe('lista');
    await s.instalar();
    expect(actualizador.instalar).toHaveBeenCalledWith(true);
  });

  it('«Buscar ahora» vuelve a abrir el diálogo aunque se hubiera pospuesto', async () => {
    const { emitir } = montar();
    const s = useActualizador();
    await s.iniciar();
    emitir(disponible);
    s.masTarde();
    await s.comprobarAhora();
    expect(s.dialogo).toBe(true);
  });

  it('un error de la acción queda en `error` sin tumbar el store', async () => {
    const { actualizador } = montar();
    actualizador.comprobar.mockRejectedValueOnce(
      Object.assign(new Error('x'), { codigo: 'actualizador.sin_red' }),
    );
    const s = useActualizador();
    await s.iniciar();
    await s.comprobarAhora();
    expect(s.errorTexto).not.toBeNull();
  });

  it('sin clave de publicación: no abre diálogo y la página de versiones se abre por el IPC', async () => {
    const { actualizador, emitir } = montar({ ...base, fase: 'sin_clave' });
    const s = useActualizador();
    await s.iniciar();
    expect(s.estado?.fase).toBe('sin_clave');
    expect(s.dialogo).toBe(false);
    emitir({ ...base, fase: 'sin_clave' });
    expect(s.dialogo).toBe(false);
    await s.abrirPagina();
    expect(actualizador.abrirPagina).toHaveBeenCalledTimes(1);
  });

  it('reportarProblema usa el IPC sin parámetros', async () => {
    const { actualizador } = montar();
    const s = useActualizador();
    await s.reportarProblema();
    expect(actualizador.reportarProblema).toHaveBeenCalledWith();
  });

  it('configurar y olvidarOmitida usan el IPC y actualizan el estado', async () => {
    const { actualizador } = montar();
    const s = useActualizador();
    await s.iniciar();
    await s.configurar(false);
    expect(actualizador.configurar).toHaveBeenCalledWith({ buscarAlAbrir: false });
    expect(s.estado?.buscarAlAbrir).toBe(false);
    await s.olvidarOmitida();
    expect(actualizador.olvidarOmitida).toHaveBeenCalled();
  });
});

describe('componentes del actualizador (estructura)', () => {
  const leer = (r: string): string =>
    readFileSync(join(__dirname, '..', 'src', 'renderer', r), 'utf8');

  it('el diálogo se monta en el Marco y trae SmartScreen, Más tarde y Omitir esta versión', () => {
    expect(leer('componentes/Marco.vue')).toContain('DialogoActualizacion');
    const d = leer('componentes/DialogoActualizacion.vue');
    for (const clave of [
      't.smartscreen',
      't.masTarde',
      't.omitir',
      't.actualizarAhora',
      't.instalar',
    ]) {
      expect(d, clave).toContain(clave);
    }
    // Los datos del núcleo se pintan como texto, nunca como HTML.
    expect(d).not.toContain('v-html');
  });

  it('el diálogo dice que el respaldo no incluye las bases de datos', () => {
    expect(leer('componentes/DialogoActualizacion.vue')).toContain('t.respaldoSinBases');
    for (const [id, d] of Object.entries(diccionarios)) {
      const t = (d as unknown as { actualizaciones: { respaldoSinBases: string } }).actualizaciones;
      expect(t.respaldoSinBases, id).toBeTruthy();
    }
  });

  it('Ajustes ofrece solo la página de versiones cuando no hay clave', () => {
    const s = leer('componentes/SeccionActualizaciones.vue');
    expect(s).toContain("'sin_clave'");
    expect(s).toContain('act.abrirPagina()');
  });

  it('Ajustes ofrece reportar un problema también sin clave de publicación', () => {
    const s = leer('componentes/SeccionActualizaciones.vue');
    // Ya no abre GitHub directamente: abre el reporte guiado, que es quien copia y abre la página.
    expect(s).toContain("solicitudes.reporte = { paso: '' }");
    expect(s).not.toContain('act.reportarProblema()');
    expect(s).toContain('a.reportar');
  });

  it('Ajustes tiene la sección Actualizaciones en el índice', () => {
    expect(leer('vistas/Ajustes.vue')).toContain('SeccionActualizaciones');
    expect(leer('utilidades/indiceAjustes.ts')).toContain("'actualizaciones'");
  });
});
