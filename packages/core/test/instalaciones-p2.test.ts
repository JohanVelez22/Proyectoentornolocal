import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { rutasConocidas } from '../src/git/git';
import { INTEGRACIONES, bloqueIntegracion } from '../src/herramientas/integracionesTerminal';
import { PIEZAS, comandoPieza } from '../src/herramientas/piezasTerminal';
import {
  ARGS_SERVIDOR_LMSTUDIO,
  LmStudioLocal,
  type DepsLmStudioLocal,
} from '../src/ia/lmStudioLocal';
import { GestorOmniRoute, type SupervisorOmniRoute } from '../src/ia/omniroute';
import { rutasLmStudio } from '../src/plataforma/lmStudioWin';
import type { DefProceso, EstadoProceso } from '../src/procesos/supervisor';

/**
 * P2: Git detectado sin reiniciar tras instalarlo para el usuario, LM Studio con servidor SOLO en
 * 127.0.0.1 y OmniRoute instalable con un botón. Todo con falsos: nada se instala ni se arranca.
 */
const temporales: string[] = [];
afterEach(() => {
  for (const d of temporales.splice(0)) rmSync(d, { recursive: true, force: true });
});

describe('Git instalado para el usuario', () => {
  it('se busca también en %LOCALAPPDATA%\\Programs\\Git\\cmd (winget --scope user)', () => {
    const r = rutasConocidas('git', { LOCALAPPDATA: 'C:\\Users\\ana\\AppData\\Local' });
    expect(r).toContain('C:\\Program Files\\Git\\cmd');
    expect(r).toContain('C:\\Users\\ana\\AppData\\Local\\Programs\\Git\\cmd');
    // Una variable rara (relativa) no añade nada.
    expect(rutasConocidas('git', { LOCALAPPDATA: 'relativa' })).toEqual([
      'C:\\Program Files\\Git\\cmd',
    ]);
    expect(rutasConocidas('gh', { LOCALAPPDATA: 'C:\\x' })).toEqual([
      'C:\\Program Files\\GitHub CLI',
    ]);
  });
});

describe('LM Studio local', () => {
  const lms = 'C:\\Users\\ana\\.lmstudio\\bin\\lms.exe';

  function crear(o: { encendido?: () => boolean; hayLms?: boolean; codigo?: number } = {}) {
    const ejecutar = vi.fn(async () => ({ codigo: o.codigo ?? 0, salida: '' }));
    const fetch = vi.fn(async (url: string) => {
      expect(url.startsWith('http://127.0.0.1:')).toBe(true);
      if (o.encendido?.()) return Response.json({ data: [{ id: 'qwen2.5-7b' }] });
      throw new Error('ECONNREFUSED');
    });
    const d: DepsLmStudioLocal = {
      rutas: () => ({
        apps: ['C:\\Users\\ana\\AppData\\Local\\Programs\\LM Studio\\LM Studio.exe'],
        lms,
      }),
      existe: async (r) => (r === lms ? o.hayLms !== false : false),
      ejecutar,
      fetch,
    };
    return { lm: new LmStudioLocal(d), ejecutar };
  }

  it('el servidor se arranca SOLO en 127.0.0.1:1234 con --bind', () => {
    expect(ARGS_SERVIDOR_LMSTUDIO).toEqual([
      'server',
      'start',
      '--port',
      '1234',
      '--bind',
      '127.0.0.1',
    ]);
  });

  it('rutas absolutas de la app y de lms', () => {
    const r = rutasLmStudio({ LOCALAPPDATA: 'C:\\L', ProgramFiles: 'C:\\PF' }, 'C:\\Users\\ana');
    expect(r.apps).toEqual([
      'C:\\L\\Programs\\LM Studio\\LM Studio.exe',
      'C:\\PF\\LM Studio\\LM Studio.exe',
    ]);
    expect(r.lms).toBe('C:\\Users\\ana\\.lmstudio\\bin\\lms.exe');
    expect(rutasLmStudio({}, 'relativa').lms).toBeNull();
  });

  it('estado: instalado por su CLI, apagado', async () => {
    const { lm } = crear();
    expect(await lm.estado()).toMatchObject({ instalado: true, cli: true, estado: 'apagado' });
  });

  it('sin confirmado === true no ejecuta nada', async () => {
    const { lm, ejecutar } = crear();
    await expect(lm.iniciarServidor(undefined)).rejects.toMatchObject({
      codigo: 'herramientas.config_sin_confirmar',
    });
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it('arranca lms por ruta absoluta, sin LMS_SERVER_HOST heredado', async () => {
    let encendido = false;
    const { lm, ejecutar } = crear({ encendido: () => encendido });
    ejecutar.mockImplementation(async () => {
      encendido = true;
      return { codigo: 0, salida: '' };
    });
    const e = await lm.iniciarServidor(true);
    expect(e.estado).toBe('encendido');
    expect(ejecutar).toHaveBeenCalledWith(lms, [...ARGS_SERVIDOR_LMSTUDIO], expect.any(Number), {
      LMS_SERVER_HOST: undefined,
    });
  });

  it('si ya responde no arranca otro; sin lms avisa; un fallo da el código', async () => {
    const ya = crear({ encendido: () => true });
    await ya.lm.iniciarServidor(true);
    expect(ya.ejecutar).not.toHaveBeenCalled();
    await expect(crear({ hayLms: false }).lm.iniciarServidor(true)).rejects.toMatchObject({
      codigo: 'ia.lmstudio_sin_cli',
    });
    await expect(crear({ codigo: 3 }).lm.iniciarServidor(true)).rejects.toMatchObject({
      codigo: 'ia.lmstudio_servidor_fallo',
      datos: { codigo: 3 },
    });
  });
});

describe('OmniRoute: instalar con un botón', () => {
  function prefijoCon(paquete: boolean): string {
    const d = mkdtempSync(path.join(os.tmpdir(), 'wolf-omni-'));
    temporales.push(d);
    if (paquete) {
      const dir = path.join(d, 'node_modules', 'omniroute');
      mkdirSync(path.join(dir, 'bin'), { recursive: true });
      writeFileSync(
        path.join(dir, 'package.json'),
        JSON.stringify({
          name: 'omniroute',
          version: '3.8.54',
          bin: { omniroute: 'bin/omniroute.mjs' },
        }),
      );
      writeFileSync(path.join(dir, 'bin', 'omniroute.mjs'), '');
    }
    return d;
  }

  function supervisor() {
    let estado: EstadoProceso = 'apagado';
    const iniciados: DefProceso[] = [];
    const sup: SupervisorOmniRoute = {
      iniciar: async (def) => {
        iniciados.push(def);
        estado = 'encendido';
      },
      detener: async () => {
        estado = 'apagado';
      },
      estado: () => estado,
      pid: () => (estado === 'encendido' ? 1 : null),
      sinAtar: () => false,
    };
    return { sup, iniciados };
  }

  it('exige confirmado, instala con npm y «Comprobar» lo ve instalado', async () => {
    const prefijo = prefijoCon(false);
    let lleno: string | null = null;
    // Simula que npm deja el paquete en el prefijo propio.
    const instalarNpm = vi.fn(async () => {
      lleno = prefijoCon(true);
    });
    const g = new GestorOmniRoute({
      carpetasNpmGlobal: () => [lleno ?? prefijo],
      sondear: async () => false,
      supervisor: supervisor().sup,
      node: async () => path.resolve('/node/node.exe'),
      log: path.join(prefijo, 'omni.log'),
      cola: async () => [],
      instalarNpm,
    });
    await expect(g.instalar({})).rejects.toMatchObject({ codigo: 'ia.omniroute_sin_confirmar' });
    expect(instalarNpm).not.toHaveBeenCalled();
    const e = await g.instalar({ confirmado: true });
    expect(instalarNpm).toHaveBeenCalledTimes(1);
    expect(e).toMatchObject({
      instalado: true,
      version: '3.8.54',
      comandoInstalar: 'npm install --global omniroute',
    });
  });

  it('el OmniRoute del prefijo propio se arranca con el Node propio, ligado a 127.0.0.1 y con clave', async () => {
    const propio = prefijoCon(true);
    const s = supervisor();
    const g = new GestorOmniRoute({
      carpetasNpmGlobal: () => [propio],
      sondear: async () => false,
      supervisor: s.sup,
      // Absolutas en cualquier sistema (la CI corre también en Linux y macOS).
      node: async () => path.resolve('/delPath/node.exe'),
      prefijoPropio: () => propio,
      nodePropio: async () => path.resolve('/propio/node.exe'),
      log: path.join(propio, 'omni.log'),
      cola: async () => [],
      clave: async () => 'sk-wolfcore-' + 'x'.repeat(40),
    });
    await g.iniciar({ confirmado: true });
    const def = s.iniciados[0]!;
    expect(def.comando).toBe(path.resolve('/propio/node.exe'));
    expect(def.env).toMatchObject({ OMNIROUTE_SERVER_HOST: '127.0.0.1', REQUIRE_API_KEY: 'true' });
  });
});

describe('Personalizar terminal: complementos nuevos', () => {
  it('posh-git y CompletionPredictor salen de la Galería, para el usuario actual', () => {
    expect(PIEZAS.poshGit.paquetes).toEqual({ psgallery: 'posh-git' });
    expect(PIEZAS.completionPredictor.paquetes).toEqual({ psgallery: 'CompletionPredictor' });
    expect(comandoPieza('poshGit', 'psgallery')?.texto).toContain('-Scope CurrentUser');
  });

  it('sus bloques son ASCII, se protegen si falta el módulo y el predictor solo va en PowerShell 7', () => {
    const git = bloqueIntegracion('ps-git', 'ps5');
    const pred = bloqueIntegracion('ps-predictor', 'pwsh7');
    for (const b of [git, pred]) {
      // eslint-disable-next-line no-control-regex
      expect(/^[\x00-\x7f]*$/.test(b)).toBe(true);
      expect(b).toContain('Get-Module -ListAvailable');
    }
    expect(pred).toContain("[version]'7.2'");
    expect(INTEGRACIONES['ps-predictor'].archivos).toEqual(['pwsh7']);
  });
});
