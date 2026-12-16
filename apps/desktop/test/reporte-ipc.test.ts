import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { ErroresRecientes } from '../src/main/reporteProblema';
import { RUTAS_IPC } from '../src/shared/api';

/**
 * «Reportar un problema»: los reportes son públicos. Estas pruebas montan un equipo TRAMPA (todo
 * inventado) y comprueban que nada de él llega al resumen técnico que la persona copia.
 */
const TRAMPAS = [
  'trampa.usuaria',
  'PC-TRAMPA-77',
  'DatosSecretosWolf',
  'ProyectosDeTrampa',
  'ClienteSecreto',
  'tienda-clandestina',
  'Tienda Clandestina',
  'clientesecreto',
  '192.168.50.23',
  'persona.real@correo-trampa.org',
  'correo-trampa',
  'S3cretoDeMentira',
  'no existe la base inventario_secreto',
];

function montar() {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const sistema = {
    abrirUrl: vi.fn(async () => undefined),
    copiar: vi.fn(async () => undefined),
    version: vi.fn(async () => '0.3.0'),
  };
  const fallo = Object.assign(
    new Error(
      'El puerto 80 lo usa C:\\Users\\trampa.usuaria\\x.exe: no existe la base inventario_secreto',
    ),
    { codigo: 'servicios.puerto_ocupado', datos: { puerto: 80, nombre: 'trampa.usuaria' } },
  );
  const nucleo = {
    eventos: { on: () => () => undefined },
    rutas: { base: 'D:\\DatosSecretosWolf' },
    servicios: {
      estados: vi.fn(async () => [
        {
          id: 'php',
          nombre: 'PHP',
          version: '8.4.11',
          estado: 'encendido',
          puertos: [9084],
          pid: 1,
        },
        {
          id: 'postgresql',
          nombre: 'PostgreSQL',
          version: null,
          estado: 'apagado',
          puertos: [],
          pid: null,
        },
        {
          id: 'nginx',
          nombre: 'Nginx',
          version: '1.27.3',
          estado: 'error',
          puertos: [80],
          pid: null,
          mensaje:
            'cannot load "E:\\ProyectosDeTrampa\\ClienteSecreto\\tienda-clandestina\\ssl\\tienda-clandestina.test.key" en 192.168.50.23 password=S3cretoDeMentira persona.real@correo-trampa.org',
        },
        {
          id: 'mysql',
          nombre: 'MySQL',
          version: '8.4.3',
          estado: 'encendido',
          puertos: [3306],
          pid: 2,
          instancias: [
            { id: 'mysql@8.4', version: '8.4.3', estado: 'encendido' },
            { id: 'mysql@5.7', version: '5.7.44', estado: 'apagado' },
          ],
        },
      ]),
      iniciar: vi.fn(async () => {
        throw fallo;
      }),
    },
    sitios: {
      listar: vi.fn(async () => [
        {
          id: 'tienda-clandestina',
          nombre: 'Tienda Clandestina',
          dominio: 'tienda-clandestina.test',
          alias: ['pagos.clientesecreto.dev'],
          carpeta: 'E:\\ProyectosDeTrampa\\ClienteSecreto\\tienda-clandestina',
        },
      ]),
    },
  } as unknown as NucleoIpc;
  registrarIpc(
    nucleo,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: vi.fn() } },
    sistema as never,
    undefined,
    undefined,
    {
      carpetaProyectosPorDefecto: 'E:\\ProyectosDeTrampa',
      entornoReporte: () => ({
        sistema: 'Windows 11 Pro 10.0.26300 x64',
        usuario: 'trampa.usuaria',
        equipo: 'PC-TRAMPA-77',
        carpetaPersonal: 'C:\\Users\\trampa.usuaria',
      }),
    },
  );
  const llamar = (canal: string, ...args: unknown[]) =>
    canales.get(`entorno:${canal}`)!({}, ...args) as Promise<{
      ok: boolean;
      valor?: unknown;
      error?: { codigo?: string };
    }>;
  return { sistema, llamar };
}

describe('IPC de «Reportar un problema»', () => {
  it('el canal está en la lista cerrada y en el preload, sin argumentos', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    expect(RUTAS_IPC).toContain('reporte.resumen');
    expect(preload).toContain("resumen: () => invocar('reporte.resumen')");
  });

  it('el resumen de un equipo trampa no lleva nada privado y conserva lo técnico', async () => {
    const { llamar } = montar();
    // Un error real de la sesión: debe quedar su canal y su código, nunca su mensaje ni sus datos.
    expect((await llamar('servicios.iniciar', 'nginx')).ok).toBe(false);
    const r = await llamar('reporte.resumen');
    expect(r.ok).toBe(true);
    const texto = JSON.stringify(r.valor);
    for (const t of TRAMPAS)
      expect(texto.toLowerCase(), `se filtró «${t}»`).not.toContain(t.toLowerCase());

    const v = r.valor as {
      app: string;
      sistema: string;
      servicios: { nombre: string; version: string | null; estado: string; mensaje?: string }[];
      errores: { canal: string; codigo: string | null; cuando: string }[];
    };
    expect(v.app).toBe('0.3.0');
    expect(v.sistema).toBe('Windows 11 Pro 10.0.26300 x64');
    expect(v.servicios.map((s) => `${s.nombre} ${s.version ?? '-'} ${s.estado}`)).toEqual([
      'PHP 8.4.11 encendido',
      'PostgreSQL - apagado',
      'Nginx 1.27.3 error',
      'MySQL 8.4.3 encendido',
      'MySQL 5.7.44 apagado',
    ]);
    expect(v.servicios[2]!.mensaje).toContain('[ruta]');
    expect(v.errores).toHaveLength(1);
    expect(v.errores[0]).toMatchObject({
      canal: 'servicios.iniciar',
      codigo: 'servicios.puerto_ocupado',
    });
    expect(Object.keys(v.errores[0]!).sort()).toEqual(['canal', 'codigo', 'cuando']);
  });

  it('el renderer no puede colar nada: los argumentos se ignoran y nada se abre ni se copia', async () => {
    const { sistema, llamar } = montar();
    const limpio = (await llamar('reporte.resumen')).valor;
    const con = await llamar('reporte.resumen', { sistema: 'x', url: 'https://evil.test' }, 'y');
    expect(con.valor).toEqual(limpio);
    expect(sistema.abrirUrl).not.toHaveBeenCalled();
    expect(sistema.copiar).not.toHaveBeenCalled();
  });

  it('solo guarda los últimos errores, con canal y código', () => {
    let n = 0;
    const e = new ErroresRecientes(3, () => new Date(Date.UTC(2026, 11, 16, 10, n++)));
    e.anotar('a', new Error('con C:\\Users\\trampa.usuaria'));
    e.anotar('b', Object.assign(new Error('x'), { codigo: 'git.plazo' }));
    e.anotar('c', 'texto suelto');
    e.anotar('d', { codigo: 7 });
    expect(e.todos()).toEqual([
      { canal: 'b', codigo: 'git.plazo', cuando: '2026-12-16T10:01:00.000Z' },
      { canal: 'c', codigo: null, cuando: '2026-12-16T10:02:00.000Z' },
      { canal: 'd', codigo: null, cuando: '2026-12-16T10:03:00.000Z' },
    ]);
  });
});
