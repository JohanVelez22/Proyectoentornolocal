import { describe, expect, it } from 'vitest';
import { evaluarDisco } from '../src/discos/veredicto';
import { saludPorcentaje } from '../src/discos/puntuacion';
import {
  cuerpoSaludDiscosAdmin,
  ESQUEMA_LECTURA_ADMIN,
  interpretarSaludDiscos,
  IOCTL_STORAGE_QUERY_PROPERTY,
  SCRIPT_SALUD_DISCOS,
} from '../src/plataforma/saludDiscosWin';
import { FIRMAS } from '../src/plataforma/pinvokeWin';

// G1 (f): registro de salud NVMe (log 0x02). Con un 40 % de repuesto usado NO puede salir 100.
const NVME = {
  n: 0,
  modelo: 'Disco NVMe de prueba',
  medio: 'SSD',
  bus: 'NVMe',
  tam: 512110190592,
  salud: 'Healthy',
  oper: ['OK'],
  cs: 'admin',
  c: null,
  nv: { cw: 0, t: 38, sp: 60, st: 10, pu: 5, dr: 1000000, dw: 2000000, poh: 4321, us: 12, me: 0 },
  pf: null,
  letras: ['C'],
};
const leer = (d: unknown) => interpretarSaludDiscos(JSON.stringify({ p: 'ok', discos: [d] }))!;

describe('lectura NVMe', () => {
  it('convierte los valores y completa los contadores que Windows no dio', () => {
    const d = leer(NVME).discos[0]!;
    expect(d.nvme).toMatchObject({
      repuestoPct: 60,
      repuestoUmbralPct: 10,
      usoPct: 5,
      horasEncendido: 4321,
      temperaturaC: 38,
      erroresMedio: 0,
      apagadosInseguros: 12,
      datosEscritosBytes: 2000000 * 512000,
      datosLeidosBytes: 1000000 * 512000,
    });
    expect(d.contadores).toMatchObject({ desgastePct: 5, horasEncendido: 4321, temperaturaC: 38 });
  });

  it('el caso del usuario: 40 % de repuesto usado no sale 100, sale 60 y «Atención»', () => {
    const d = leer(NVME).discos[0]!;
    const ev = evaluarDisco(d);
    expect(ev.veredicto).toBe('atencion');
    expect(ev.motivos).toContain('repuesto_bajo');
    expect(saludPorcentaje({ ...d, ...ev })).toBe(60);
  });

  it('repuesto por debajo del umbral del fabricante: crítico', () => {
    const d = leer({ ...NVME, nv: { ...NVME.nv, sp: 8, st: 10 } }).discos[0]!;
    expect(evaluarDisco(d).veredicto).toBe('critico');
  });

  it('aviso crítico: los bits 0, 2 y 3 son críticos; 1 (temperatura) y 4 (memoria volátil), solo atención', () => {
    const con = (cw: number) =>
      evaluarDisco(leer({ ...NVME, nv: { ...NVME.nv, sp: 100, cw } }).discos[0]!);
    for (const cw of [1, 4, 8, 4 | 2, 8 | 16]) {
      expect(con(cw), String(cw)).toMatchObject({ veredicto: 'critico' });
      expect(con(cw).motivos).toContain('aviso_nvme');
    }
    for (const cw of [2, 16, 2 | 16]) {
      expect(con(cw), String(cw)).toMatchObject({ veredicto: 'atencion' });
      expect(con(cw).motivos).toContain('aviso_nvme');
    }
    expect(con(0).motivos).not.toContain('aviso_nvme');
  });

  it('aviso crítico propio y errores de medio se señalan', () => {
    const a = leer({ ...NVME, nv: { ...NVME.nv, sp: 100, cw: 4 } }).discos[0]!;
    expect(evaluarDisco(a).motivos).toContain('aviso_nvme');
    const b = leer({ ...NVME, nv: { ...NVME.nv, sp: 100, me: 3 } }).discos[0]!;
    expect(evaluarDisco(b)).toMatchObject({ veredicto: 'atencion', motivos: ['errores_medio'] });
  });

  it('con repuesto sano y poco uso sigue «Bien» (100 menos el desgaste)', () => {
    const d = leer({ ...NVME, nv: { ...NVME.nv, sp: 100 } }).discos[0]!;
    const ev = evaluarDisco(d);
    expect(ev.veredicto).toBe('bien');
    expect(saludPorcentaje({ ...d, ...ev })).toBeGreaterThanOrEqual(70);
  });

  it('sin el registro (sin administrador) no se inventa nada', () => {
    const d = leer({ ...NVME, nv: null }).discos[0]!;
    expect(d.nvme).toBeUndefined();
    expect(d.contadores).toBeNull();
  });

  it('el esquema del cuerpo elevado acepta nv y rechaza campos de más', () => {
    const ok = { p: 'ok', discos: [NVME] };
    expect(ESQUEMA_LECTURA_ADMIN.safeParse(ok).success).toBe(true);
    const mal = { p: 'ok', discos: [{ ...NVME, nv: { ...NVME.nv, serie: 'X' } }] };
    expect(ESQUEMA_LECTURA_ADMIN.safeParse(mal).success).toBe(false);
  });
});

describe('el script NVMe es solo consulta y no abre un camino nuevo de administrador', () => {
  it('usa la consulta de propiedad con el log 0x02, sin escribir en el disco ni compilar', () => {
    expect(IOCTL_STORAGE_QUERY_PROPERTY).toBe(0x2d1400);
    for (const s of [SCRIPT_SALUD_DISCOS, cuerpoSaludDiscosAdmin('1-1-abc')]) {
      expect(s).toContain('DeviceIoControl');
      expect(s).toContain('PhysicalDrive');
      expect(s).not.toMatch(/Add-Type|WriteFile|IOCTL_STORAGE_SET|Start-Process|-Verb RunAs/i);
    }
  });
  it('abre la unidad sin pedir acceso de lectura ni escritura (acceso 0)', () => {
    expect(SCRIPT_SALUD_DISCOS).toMatch(/CreateFileW\('\\\\\.\\PhysicalDrive' \+ \$n, 0, 3,/);
  });
  it('las firmas son las de la lista cerrada', () => {
    expect(FIRMAS.nvme.map((f) => f.nombre)).toEqual([
      'CreateFileW',
      'DeviceIoControl',
      'CloseHandle',
    ]);
  });
});
