import { describe, expect, it } from 'vitest';
import {
  ServicioInicio,
  type DepsInicio,
  type EstadoInicio,
} from '../src/herramientas/inicioOptimizar';
import { BIN_DESHABILITAR, BIN_HABILITAR, idInicio } from '../src/plataforma/inicioWin';
import type { EntradaInicio } from '../src/plataforma/tipos';

const entrada = (p: Partial<EntradaInicio> & { nombre: string }): EntradaInicio => ({
  id: idInicio(p.ubicacion ?? 'hkcu-run', p.nombre),
  nombre: p.nombre,
  comando: p.comando ?? 'C:\\x.exe',
  ubicacion: p.ubicacion ?? 'hkcu-run',
  habilitado: p.habilitado ?? true,
  necesitaAdmin: false,
  critico: p.critico ?? false,
  aviso: p.aviso ?? null,
});

function dobles(init?: {
  vivos?: EntradaInicio[];
  estadoApp?: Record<string, string>; // `${ubicacion}|${nombre}` -> hex en StartupApproved
  guardado?: EstadoInicio | null;
  aislado?: boolean;
}) {
  const app = new Map<string, string>(Object.entries(init?.estadoApp ?? {}));
  let guardado: EstadoInicio | null = init?.guardado ?? null;
  const fijados: { ubicacion: string; nombre: string; hex: string }[] = [];
  const borrados: { ubicacion: string; nombre: string }[] = [];
  const deps: DepsInicio = {
    async listarInicio() {
      return init?.vivos ?? [];
    },
    async leerEstadoInicio(ubicacion, nombre) {
      return app.get(`${ubicacion}|${nombre}`) ?? null;
    },
    async fijarEstadoInicio(ubicacion, nombre, hex) {
      fijados.push({ ubicacion, nombre, hex });
      app.set(`${ubicacion}|${nombre}`, hex);
      return { ok: true };
    },
    async borrarEstadoInicio(ubicacion, nombre) {
      borrados.push({ ubicacion, nombre });
      app.delete(`${ubicacion}|${nombre}`);
      return { ok: true };
    },
    async guardarEstadoInicio(e) {
      guardado = e;
    },
    async cargarEstadoInicio() {
      return guardado;
    },
    async borrarEstadoInicioGuardado() {
      guardado = null;
    },
    aislado: () => init?.aislado ?? false,
    ahora: () => 1_700_000_000_000,
  };
  return {
    deps,
    fijados,
    borrados,
    get estado() {
      return guardado;
    },
  };
}

describe('ServicioInicio.aplicar', () => {
  it('deshabilitar: escribe 03, guarda el binario previo y lo registra en hechos', async () => {
    const h = dobles({
      vivos: [entrada({ nombre: 'OneDrive', habilitado: true })],
      estadoApp: { 'hkcu-run|OneDrive': BIN_HABILITAR },
    });
    const s = new ServicioInicio(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.aplicar([idInicio('hkcu-run', 'OneDrive')], 'deshabilitar');
    expect(r.ok).toBe(true);
    expect(r.hechos).toEqual([idInicio('hkcu-run', 'OneDrive')]);
    expect(h.fijados).toEqual([
      { ubicacion: 'hkcu-run', nombre: 'OneDrive', hex: BIN_DESHABILITAR },
    ]);
    expect(h.estado?.entradas[idInicio('hkcu-run', 'OneDrive')]).toEqual({
      ubicacion: 'hkcu-run',
      nombre: 'OneDrive',
      previo: BIN_HABILITAR,
    });
  });

  it('modo aislado: solo-lectura, no escribe nada', async () => {
    const h = dobles({ vivos: [entrada({ nombre: 'OneDrive' })], aislado: true });
    const s = new ServicioInicio(h.deps);
    const r = await s.aplicar([idInicio('hkcu-run', 'OneDrive')], 'deshabilitar');
    expect(r.motivo).toBe('aislado');
    expect(h.fijados).toHaveLength(0);
  });

  it('una entrada de seguridad NO se puede deshabilitar', async () => {
    const h = dobles({ vivos: [entrada({ nombre: 'SecurityHealth', critico: true })] });
    const s = new ServicioInicio(h.deps);
    const r = await s.aplicar([idInicio('hkcu-run', 'SecurityHealth')], 'deshabilitar');
    expect(r.omitidos).toContain(idInicio('hkcu-run', 'SecurityHealth'));
    expect(h.fijados).toHaveLength(0);
  });

  it('un id que ya no está en la enumeración → «ya no existe» (omitido)', async () => {
    const h = dobles({ vivos: [] });
    const s = new ServicioInicio(h.deps);
    const r = await s.aplicar([idInicio('hkcu-run', 'Fantasma')], 'deshabilitar');
    expect(r.omitidos).toContain(idInicio('hkcu-run', 'Fantasma'));
    expect(h.fijados).toHaveLength(0);
  });

  it('si ya está en ese estado, se omite', async () => {
    const h = dobles({ vivos: [entrada({ nombre: 'OneDrive', habilitado: false })] });
    const s = new ServicioInicio(h.deps);
    const r = await s.aplicar([idInicio('hkcu-run', 'OneDrive')], 'deshabilitar');
    expect(r.omitidos).toContain(idInicio('hkcu-run', 'OneDrive'));
    expect(h.fijados).toHaveLength(0);
  });

  it('un 2.º lote no pisa el previo del 1.º (fusión)', async () => {
    const h = dobles({
      vivos: [
        entrada({ nombre: 'A', habilitado: true }),
        entrada({ nombre: 'B', habilitado: true }),
      ],
      estadoApp: { 'hkcu-run|A': BIN_HABILITAR, 'hkcu-run|B': '06' + '00'.repeat(11) },
    });
    const s = new ServicioInicio(h.deps);
    s.fijarConfirmador(async () => true);
    await s.aplicar([idInicio('hkcu-run', 'A')], 'deshabilitar');
    await s.aplicar([idInicio('hkcu-run', 'B')], 'deshabilitar');
    expect(h.estado?.entradas[idInicio('hkcu-run', 'A')]?.previo).toBe(BIN_HABILITAR);
    expect(h.estado?.entradas[idInicio('hkcu-run', 'B')]?.previo).toBe('06' + '00'.repeat(11));
  });
});

describe('ServicioInicio.deshacer', () => {
  const estadoCon = (previo: string | null): EstadoInicio => ({
    version: 1,
    fecha: 'x',
    entradas: {
      [idInicio('hkcu-run', 'OneDrive')]: { ubicacion: 'hkcu-run', nombre: 'OneDrive', previo },
    },
  });

  it('restaura el binario previo y borra el estado al terminar', async () => {
    const h = dobles({
      vivos: [entrada({ nombre: 'OneDrive', habilitado: false })],
      guardado: estadoCon(BIN_HABILITAR),
    });
    const s = new ServicioInicio(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.deshacer();
    expect(r.ok).toBe(true);
    expect(h.fijados).toEqual([{ ubicacion: 'hkcu-run', nombre: 'OneDrive', hex: BIN_HABILITAR }]);
    expect(await s.idsGuardados()).toEqual([]);
  });

  it('previo ausente (null) → borra el valor de StartupApproved', async () => {
    const h = dobles({
      vivos: [entrada({ nombre: 'OneDrive', habilitado: false })],
      guardado: estadoCon(null),
    });
    const s = new ServicioInicio(h.deps);
    s.fijarConfirmador(async () => true);
    const r = await s.deshacer();
    expect(r.ok).toBe(true);
    expect(h.borrados).toEqual([{ ubicacion: 'hkcu-run', nombre: 'OneDrive' }]);
    expect(h.fijados).toHaveLength(0);
  });

  it('previo manipulado (13 bytes, primer byte 05) se IGNORA y no se escribe', async () => {
    const malo = '05' + '00'.repeat(12); // 13 bytes y primer byte inválido
    const h = dobles({
      vivos: [entrada({ nombre: 'OneDrive', habilitado: false })],
      guardado: estadoCon(malo),
    });
    const s = new ServicioInicio(h.deps);
    const r = await s.deshacer();
    expect(r.ok).toBe(true);
    expect(r.ignorados).toContain(idInicio('hkcu-run', 'OneDrive'));
    expect(h.fijados).toHaveLength(0);
    expect(h.borrados).toHaveLength(0);
    // se conserva en el estado (no se pudo restaurar)
    expect(await s.idsGuardados()).toContain(idInicio('hkcu-run', 'OneDrive'));
  });

  it('una entrada que ya no se enumera se omite y sale del estado', async () => {
    const h = dobles({ vivos: [], guardado: estadoCon(BIN_HABILITAR) });
    const s = new ServicioInicio(h.deps);
    const r = await s.deshacer();
    expect(r.ok).toBe(true);
    expect(r.omitidos).toContain(idInicio('hkcu-run', 'OneDrive'));
    expect(h.fijados).toHaveLength(0);
    expect(await s.idsGuardados()).toEqual([]);
  });
});

describe('ServicioInicio: confirmación NATIVA (fail-closed)', () => {
  const unId = idInicio('hkcu-run', 'OneDrive');

  it('aplicar SIN confirmador NO escribe nada (denegado)', async () => {
    const h = dobles({
      vivos: [entrada({ nombre: 'OneDrive', habilitado: true })],
      estadoApp: { 'hkcu-run|OneDrive': BIN_HABILITAR },
    });
    const s = new ServicioInicio(h.deps);
    const r = await s.aplicar([unId], 'deshabilitar');
    expect(r.ok).toBe(false);
    expect(r.motivo).toBe('denegado');
    expect(h.fijados).toHaveLength(0);
    expect(h.estado).toBeNull(); // no se guardó estado
  });

  it('aplicar con confirmador que devuelve false NO escribe nada ni guarda estado', async () => {
    const h = dobles({
      vivos: [entrada({ nombre: 'OneDrive', habilitado: true })],
      estadoApp: { 'hkcu-run|OneDrive': BIN_HABILITAR },
    });
    const s = new ServicioInicio(h.deps);
    s.fijarConfirmador(async () => false);
    const r = await s.aplicar([unId], 'deshabilitar');
    expect(r.motivo).toBe('denegado');
    expect(h.fijados).toHaveLength(0);
    expect(h.estado).toBeNull();
  });

  it('el confirmador recibe los nombres resueltos y el aviso OEM', async () => {
    const h = dobles({
      vivos: [
        entrada({ nombre: 'Realtek HD Audio', habilitado: true, aviso: 'oem' }),
        entrada({ nombre: 'OneDrive', habilitado: true }),
      ],
    });
    const s = new ServicioInicio(h.deps);
    let visto: { nombres: string[]; accion: string; hayOem: boolean } | null = null;
    s.fijarConfirmador(async (d) => {
      visto = { nombres: [...d.nombres], accion: d.accion, hayOem: d.hayOem };
      return true;
    });
    await s.aplicar(
      [idInicio('hkcu-run', 'Realtek HD Audio'), idInicio('hkcu-run', 'OneDrive')],
      'deshabilitar',
    );
    expect(visto).not.toBeNull();
    expect(visto!.nombres).toEqual(['Realtek HD Audio', 'OneDrive']);
    expect(visto!.accion).toBe('deshabilitar');
    expect(visto!.hayOem).toBe(true);
  });

  it('si no hay nada aplicable, NO se pide confirmación', async () => {
    const h = dobles({ vivos: [entrada({ nombre: 'OneDrive', habilitado: false })] });
    const s = new ServicioInicio(h.deps);
    let llamado = false;
    s.fijarConfirmador(async () => {
      llamado = true;
      return true;
    });
    const r = await s.aplicar([unId], 'deshabilitar'); // ya está deshabilitada → omitida
    expect(r.ok).toBe(true);
    expect(llamado).toBe(false);
    expect(h.fijados).toHaveLength(0);
  });

  it('deshacer con confirmador que devuelve false NO escribe ni borra y conserva el estado', async () => {
    const h = dobles({
      vivos: [entrada({ nombre: 'OneDrive', habilitado: false })],
      guardado: {
        version: 1,
        fecha: 'x',
        entradas: { [unId]: { ubicacion: 'hkcu-run', nombre: 'OneDrive', previo: BIN_HABILITAR } },
      },
    });
    const s = new ServicioInicio(h.deps);
    s.fijarConfirmador(async () => false);
    const r = await s.deshacer();
    expect(r.motivo).toBe('denegado');
    expect(h.fijados).toHaveLength(0);
    expect(h.borrados).toHaveLength(0);
    expect(await s.idsGuardados()).toContain(unId); // el estado se conserva
  });

  it('deshacer SIN confirmador (con algo restaurable) NO escribe nada', async () => {
    const h = dobles({
      vivos: [entrada({ nombre: 'OneDrive', habilitado: false })],
      guardado: {
        version: 1,
        fecha: 'x',
        entradas: { [unId]: { ubicacion: 'hkcu-run', nombre: 'OneDrive', previo: BIN_HABILITAR } },
      },
    });
    const s = new ServicioInicio(h.deps);
    const r = await s.deshacer();
    expect(r.motivo).toBe('denegado');
    expect(h.fijados).toHaveLength(0);
    expect(h.borrados).toHaveLength(0);
  });
});
