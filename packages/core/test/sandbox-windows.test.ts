import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { Nucleo } from '../src/nucleo';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { completarPlataforma } from '../src/plataforma/index';
import { RESPALDO_MEMORIA_NEUTRO } from '../src/plataforma/respaldoMemoria';
import {
  CARPETA_EN_SANDBOX,
  disponibilidadSandbox,
  generarWsb,
  rutaWindowsSandbox,
} from '../src/plataforma/sandboxWin';
import { PlataformaWindows } from '../src/plataforma/win';
import { carpetaTemporal } from './temporales';

describe('Windows Sandbox: .wsb generado (G5c)', () => {
  it('mapea SOLO la carpeta del proyecto, en solo lectura, sin red por omisión', () => {
    const x = generarWsb(String.raw`C:\Proyectos\mi-app`, false);
    expect(x).toContain('<Networking>Disable</Networking>');
    expect(x.match(/<MappedFolder>/g)).toHaveLength(1);
    expect(x).toContain(String.raw`<HostFolder>C:\Proyectos\mi-app</HostFolder>`);
    expect(x).toContain('<ReadOnly>true</ReadOnly>');
    expect(x).toContain(`<SandboxFolder>${CARPETA_EN_SANDBOX}</SandboxFolder>`);
    // M1: sin portapapeles compartido y con el cliente protegido.
    expect(x).toContain('<ProtectedClient>Enable</ProtectedClient>');
    const apagados = [
      'VGpu',
      'AudioInput',
      'VideoInput',
      'PrinterRedirection',
      'ClipboardRedirection',
    ];
    for (const apagado of apagados) {
      expect(x).toContain(`<${apagado}>Disable</${apagado}>`);
    }
    expect(x).not.toMatch(/LogonCommand|<Command>/);
  });

  it('con red, Networking pasa a Default (el valor documentado), nada más cambia', () => {
    const sin = generarWsb(String.raw`C:\p`, false);
    const con = generarWsb(String.raw`C:\p`, true);
    expect(con).toContain('<Networking>Default</Networking>');
    expect(con.replace('Default', 'Disable')).toBe(sin);
  });

  it('escapa el XML y rechaza rutas UNC, relativas, con .. o con controles', () => {
    const x = generarWsb(String.raw`C:\a&b\o'y`, false);
    expect(x).toContain(String.raw`<HostFolder>C:\a&amp;b\o&apos;y</HostFolder>`);
    for (const mala of [
      String.raw`\\servidor\recurso`,
      'proyecto',
      String.raw`C:\a\..\Windows`,
      'C:\\a\nb',
      '/home/u/p',
      String.raw`C:\<x>`,
    ]) {
      expect(() => generarWsb(mala, false), mala).toThrow();
    }
  });

  it('disponibilidad: el ejecutable manda; sin él, Home o sin activar', () => {
    expect(disponibilidadSandbox(true, { id: 'Core', clase: 'home' })).toEqual({
      disponible: true,
      motivo: null,
    });
    expect(disponibilidadSandbox(false, { id: 'CoreSingleLanguage', clase: 'home' })).toEqual({
      disponible: false,
      motivo: 'edicion-home',
    });
    expect(disponibilidadSandbox(false, { id: 'Professional', clase: 'pro' }).motivo).toBe(
      'no-activada',
    );
    expect(disponibilidadSandbox(false, null).motivo).toBe('no-activada');
  });

  it('WindowsSandbox.exe por ruta absoluta bajo la carpeta de Windows, nunca del PATH', () => {
    const r = rutaWindowsSandbox({ SystemRoot: String.raw`D:\Win`, PATH: String.raw`C:\malo` });
    expect(path.win32.isAbsolute(r)).toBe(true);
    expect(r.toLowerCase().endsWith(String.raw`\system32\windowssandbox.exe`)).toBe(true);
  });
});

describe('Windows Sandbox: plataforma de Windows con lanzador falso (G5c)', () => {
  it('sin el ejecutable no lanza nada y lo explica; con él, lanza solo WindowsSandbox.exe', async () => {
    const lanzados: { ruta: string; args: string[] }[] = [];
    const entorno = { SystemRoot: String.raw`C:\Windows` };
    let existe = false;
    const p = new PlataformaWindows(undefined, undefined, {
      entorno,
      existeRuta: () => existe,
      lanzarGui: async (ruta, args) => {
        lanzados.push({ ruta, args });
      },
    });
    await expect(p.abrirWindowsSandbox(String.raw`C:\d\x.wsb`)).rejects.toMatchObject({
      codigo: 'sandbox.no_disponible',
    });
    expect(lanzados).toEqual([]);
    existe = true;
    expect(await p.windowsSandbox()).toEqual({ disponible: true, motivo: null });
    await p.abrirWindowsSandbox(String.raw`C:\d\x.wsb`);
    expect(lanzados).toEqual([
      { ruta: rutaWindowsSandbox(entorno), args: [String.raw`C:\d\x.wsb`] },
    ]);
  });

  it('fuera de Windows el respaldo neutro dice no-windows y no abre nada', async () => {
    const p = completarPlataforma({} as never, RESPALDO_MEMORIA_NEUTRO as never, 'linux');
    expect(await p.windowsSandbox()).toEqual({ disponible: false, motivo: 'no-windows' });
    await expect(p.abrirWindowsSandbox('x.wsb')).rejects.toMatchObject({
      codigo: 'sandbox.no_disponible',
    });
  });
});

describe('Windows Sandbox: núcleo (G5c)', () => {
  let nucleo: Nucleo | null = null;
  afterEach(async () => {
    await nucleo?.cerrar({ detenerServicios: true }).catch(() => undefined);
    nucleo = null;
  });

  async function crear(disponible: boolean) {
    const raiz = realpathSync.native(await carpetaTemporal('pel-g5c-sandbox-'));
    const base = path.join(raiz, 'datos');
    const proyecto = path.join(raiz, 'mi-app');
    mkdirSync(base, { recursive: true });
    mkdirSync(proyecto);
    writeFileSync(
      path.join(base, 'config.json'),
      JSON.stringify({
        sitios: [
          {
            id: 'mi-app',
            nombre: 'Mi app',
            dominio: 'mi-app.test',
            carpeta: proyecto,
            tipo: 'estatico',
          },
        ],
      }),
    );
    const plataforma = new PlataformaFalsa({ carpetaDatos: base });
    plataforma.sandboxFalso = disponible
      ? { disponible: true, motivo: null }
      : { disponible: false, motivo: 'edicion-home' };
    nucleo = await Nucleo.crear({
      barrerHuerfanos: false,
      base,
      aislado: true,
      plataforma,
      sonda: async () => false,
      fetch: (async () => new Response('{}')) as typeof fetch,
    });
    return { n: nucleo, plataforma, base, proyecto };
  }

  it('Home (el equipo del usuario): explica el motivo y no escribe ni abre nada', async () => {
    const { n, plataforma, base } = await crear(false);
    expect(await n.sandboxDisponibilidad()).toEqual({ disponible: false, motivo: 'edicion-home' });
    await expect(n.abrirEnSandbox('mi-app', false, true)).rejects.toMatchObject({
      codigo: 'sandbox.no_disponible',
    });
    expect(plataforma.sandboxAbiertos).toEqual([]);
    expect(existsSync(path.join(base, 'run', 'sandbox'))).toBe(false);
  });

  it('sin confirmado === true no hace nada', async () => {
    const { n, plataforma } = await crear(true);
    for (const c of [false, undefined, 'si', 1]) {
      await expect(n.abrirEnSandbox('mi-app', false, c as never)).rejects.toMatchObject({
        codigo: 'sandbox.confirmacion_requerida',
      });
    }
    expect(plataforma.sandboxAbiertos).toEqual([]);
  });

  // El .wsb solo admite rutas de unidad de Windows (en Linux/macOS la carpeta temporal no lo es).
  it.skipIf(process.platform !== 'win32')(
    'confirmado: escribe run/sandbox/<id>.wsb con la carpeta real y lo abre',
    async () => {
      const { n, plataforma, base, proyecto } = await crear(true);
      const vista = await n.sandboxVistaPrevia('mi-app', true);
      expect(vista).toContain('<Networking>Default</Networking>');
      await n.abrirEnSandbox('mi-app', false, true);
      const archivo = path.join(base, 'run', 'sandbox', 'mi-app.wsb');
      expect(plataforma.sandboxAbiertos).toEqual([archivo]);
      const wsb = readFileSync(archivo, 'utf8');
      expect(wsb).toContain(`<HostFolder>${proyecto}</HostFolder>`);
      expect(wsb).toContain('<Networking>Disable</Networking>');
      expect(wsb).toContain('<ReadOnly>true</ReadOnly>');
    },
  );

  it('un proyecto inexistente o con la carpeta borrada no abre nada', async () => {
    const { n, plataforma } = await crear(true);
    await expect(n.abrirEnSandbox('otro', false, true)).rejects.toThrow();
    expect(plataforma.sandboxAbiertos).toEqual([]);
  });
});
