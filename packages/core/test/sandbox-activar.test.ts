import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { claseDeEdicion, interpretarEdicion } from '../src/plataforma/edicionWin';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { scriptPasos, validarPaso } from '../src/plataforma/pasosElevadosWin';
import {
  CARPETA_ELEGIDA_EN_SANDBOX,
  disponibilidadSandbox,
  generarWsb,
  interpretarRequisitosSandbox,
  pasosActivarSandbox,
  SCRIPT_REQUISITOS_SANDBOX,
} from '../src/plataforma/sandboxWin';
import type { Ejecutor } from '../src/plataforma/tipos';
import { PlataformaWindows } from '../src/plataforma/win';
import { SandboxGuiado } from '../src/sandbox/guiado';
import { Nucleo } from '../src/nucleo';
import { carpetaTemporal } from './temporales';

// P1 (11-dic): el equipo pasó de Home a Pro y la tarjeta seguía diciendo «no disponible». NUNCA se
// ejecuta DISM, ni se pide un UAC, ni se reinicia: todo pasa por ejecutores y plataformas falsas.
const ENTORNO = { SystemRoot: 'C:\\Windows' } as NodeJS.ProcessEnv;
const POWERSHELL = 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';
const REG = 'C:\\Windows\\System32\\reg.exe';

const REG_PRO_WIN11 = [
  'HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion',
  '    ProductName    REG_SZ    Windows 10 Pro',
  '    EditionID    REG_SZ    Professional',
  '    DisplayVersion    REG_SZ    26H2',
  '    CurrentBuild    REG_SZ    26300',
  '',
].join('\r\n');

interface Llamada {
  cmd: string;
  args: string[];
}

function plataforma(salidas: { reg?: string; requisitos?: string; codigo?: number } = {}) {
  const llamadas: Llamada[] = [];
  const ejecutor: Ejecutor = async (cmd, args) => {
    llamadas.push({ cmd, args });
    const stdout = cmd === REG ? (salidas.reg ?? '') : (salidas.requisitos ?? '');
    return { codigo: salidas.codigo ?? 0, stdout, stderr: '' };
  };
  const p = new PlataformaWindows(ejecutor, undefined, {
    entorno: ENTORNO,
    existeRuta: () => false,
  });
  return { p, llamadas };
}

describe('Windows Sandbox: edición y característica (P1)', () => {
  it('la edición sale de EditionID (Professional), no de ProductName («Windows 10 Pro» en Win 11)', () => {
    const e = interpretarEdicion(REG_PRO_WIN11);
    expect(e).toEqual({ id: 'Professional', clase: 'pro' });
    for (const id of [
      'Professional',
      'ProfessionalWorkstation',
      'ProfessionalEducation',
      'Enterprise',
      'EnterpriseS',
      'Education',
    ]) {
      expect(claseDeEdicion(id), id).toBe('pro');
    }
    for (const id of ['Core', 'CoreN', 'CoreSingleLanguage', 'CoreCountrySpecific']) {
      expect(claseDeEdicion(id), id).toBe('home');
    }
  });

  it('Pro sin el ejecutable y con la característica apagada: «no-activada» y se puede activar', () => {
    const pro = { id: 'Professional', clase: 'pro' as const, producto: 'Windows 11 Pro' };
    expect(
      disponibilidadSandbox(false, pro, {
        caracteristica: 'no',
        virtualizacion: 'si',
        reinicioPendiente: 'no',
      }),
    ).toEqual({
      disponible: false,
      motivo: 'no-activada',
      activable: true,
      producto: 'Windows 11 Pro',
    });
  });

  it('la característica ya activada sin el ejecutable: falta reiniciar (no se ofrece activar)', () => {
    const pro = { id: 'Professional', clase: 'pro' as const };
    const r = disponibilidadSandbox(false, pro, {
      caracteristica: 'si',
      virtualizacion: 'si',
      reinicioPendiente: 'si',
    });
    expect(r).toMatchObject({ motivo: 'reinicio-pendiente', activable: false });
    expect(disponibilidadSandbox(false, pro, null, true).motivo).toBe('reinicio-pendiente');
  });

  it('la virtualización apagada en el firmware no ofrece activar; Home tampoco', () => {
    const pro = { id: 'Professional', clase: 'pro' as const };
    expect(
      disponibilidadSandbox(false, pro, {
        caracteristica: 'no',
        virtualizacion: 'no',
        reinicioPendiente: 'no',
      }),
    ).toMatchObject({ motivo: 'virtualizacion-apagada', activable: false });
    expect(disponibilidadSandbox(false, { id: 'Core', clase: 'home' })).toMatchObject({
      motivo: 'edicion-home',
      activable: false,
    });
  });

  it('sin edición legible, se ofrece solo si Windows lista la característica', () => {
    const lista = { caracteristica: 'no' as const, virtualizacion: 'desconocido' as const };
    expect(
      disponibilidadSandbox(false, null, { ...lista, reinicioPendiente: 'no' }).activable,
    ).toBe(true);
    expect(disponibilidadSandbox(false, null).activable).toBe(false);
  });

  it('interpreta la salida del script de requisitos (y lo que falte queda desconocido)', () => {
    expect(interpretarRequisitosSandbox('sandbox=no\nvirt=si\nreinicio=no\n')).toEqual({
      caracteristica: 'no',
      virtualizacion: 'si',
      reinicioPendiente: 'no',
    });
    expect(interpretarRequisitosSandbox('basura')).toEqual({
      caracteristica: 'desconocido',
      virtualizacion: 'desconocido',
      reinicioPendiente: 'desconocido',
    });
    expect(SCRIPT_REQUISITOS_SANDBOX).toContain("'Containers-DisposableClientVM'");
    expect(SCRIPT_REQUISITOS_SANDBOX).not.toMatch(/Enable-Feature|dism|Add-Type/i);
  });
});

describe('Windows Sandbox en la plataforma de Windows (ejecutor falso)', () => {
  it('Pro (Windows 11 con «Windows 10 Pro» en el registro): lee de nuevo cada vez y se puede activar', async () => {
    const { p, llamadas } = plataforma({
      reg: REG_PRO_WIN11,
      requisitos: 'sandbox=no\nvirt=si\nreinicio=no\n',
    });
    const d = await p.windowsSandbox();
    expect(d).toMatchObject({ disponible: false, motivo: 'no-activada', activable: true });
    expect(d.producto).toBe('Windows 11 Pro');
    // Solo lectura: reg.exe y PowerShell sin elevar.
    expect(llamadas.map((l) => l.cmd).sort()).toEqual([POWERSHELL, REG].sort());
    expect(llamadas.some((l) => l.args.join(' ').includes('runas'))).toBe(false);
    await p.windowsSandbox();
    expect(llamadas).toHaveLength(4);
  });

  it('activar pide UN UAC con dism.exe por SystemDirectory y después dice que falta reiniciar', async () => {
    const { p, llamadas } = plataforma({
      reg: REG_PRO_WIN11,
      requisitos: 'sandbox=no\nvirt=si\nreinicio=no\n',
    });
    const r = await p.activarWindowsSandbox();
    expect(r.resultado.ok).toBe(true);
    expect(llamadas).toHaveLength(1);
    const externo = llamadas[0]!.args[llamadas[0]!.args.indexOf('-Command') + 1] ?? '';
    const b64 = /FromBase64String\('([A-Za-z0-9+/=]+)'\)/.exec(externo)?.[1] ?? '';
    const interno = Buffer.from(b64, 'base64').toString('utf16le');
    expect(interno).toContain("'dism.exe'");
    expect(interno).toContain('/FeatureName:Containers-DisposableClientVM');
    expect(interno).toContain('/NoRestart');
    expect(interno).toContain('[Environment]::SystemDirectory');
    expect(interno).not.toMatch(/Add-Type|\$env:TEMP/i);
    expect((await p.windowsSandbox()).motivo).toBe('reinicio-pendiente');
  });

  it('los pasos de DISM son fijos, aceptan 3010 (falta reiniciar) y nunca reinician', () => {
    const pasos = pasosActivarSandbox();
    pasos.forEach(validarPaso);
    expect(pasos[0]!.ok).toEqual([0, 3010]);
    expect(pasos[0]!.args).toContain('/NoRestart');
    expect(scriptPasos(pasos, null)).toContain('@(0, 3010)');
  });
});

describe('SandboxGuiado (servicio)', () => {
  it('sin confirmado === true no activa nada', async () => {
    const f = new PlataformaFalsa();
    f.sandboxFalso = { disponible: false, motivo: 'no-activada', activable: true };
    const s = new SandboxGuiado({ plataforma: f });
    await expect(s.activar(undefined)).rejects.toMatchObject({ codigo: 'sandbox.sin_confirmar' });
    await expect(s.activar('true')).rejects.toMatchObject({ codigo: 'sandbox.sin_confirmar' });
    expect(f.activarSandboxLlamadas).toBe(0);
  });

  it('Home o ya disponible: no pide el UAC', async () => {
    const f = new PlataformaFalsa();
    const s = new SandboxGuiado({ plataforma: f });
    f.sandboxFalso = { disponible: false, motivo: 'edicion-home', activable: false };
    await expect(s.activar(true)).rejects.toMatchObject({ codigo: 'sandbox.no_activable' });
    f.sandboxFalso = { disponible: true, motivo: null };
    await expect(s.activar(true)).rejects.toMatchObject({ codigo: 'sandbox.no_activable' });
    expect(f.activarSandboxLlamadas).toBe(0);
  });

  it('activar → reinicio pendiente; UAC cancelado no es error', async () => {
    const f = new PlataformaFalsa();
    f.sandboxFalso = { disponible: false, motivo: 'no-activada', activable: true };
    const s = new SandboxGuiado({ plataforma: f });
    f.uacCancelado = true;
    expect((await s.activar(true)).estado).toBe('cancelado');
    f.uacCancelado = false;
    const r = await s.activar(true);
    expect(r).toMatchObject({ estado: 'activado', reinicioNecesario: true });
    expect(r.diagnostico.motivo).toBe('reinicio-pendiente');
    expect(r.pasos[0]!.comando).toContain('dism.exe /Online /Enable-Feature');
  });

  it('el reinicio es otra confirmación y se puede cancelar', async () => {
    let ahora = 1000;
    const f = new PlataformaFalsa();
    const s = new SandboxGuiado({ plataforma: f, ahora: () => ahora });
    await expect(s.reiniciar(false)).rejects.toMatchObject({ codigo: 'sandbox.sin_confirmar' });
    expect(f.reinicioPedidos).toBe(0);
    await s.reiniciar(true);
    expect((await s.estado()).reinicioProgramadoMs).toBe(61_000);
    await s.cancelarReinicio();
    expect((await s.estado()).reinicioProgramadoMs).toBeNull();
    expect(f.cancelarReinicioPedidos).toBe(1);
    ahora = 70_000;
    expect((await s.estado()).reinicioProgramadoMs).toBeNull();
  });
});

describe('Windows Sandbox desde Herramientas: vacío o con una carpeta (núcleo)', () => {
  let nucleo: Nucleo | null = null;
  afterEach(async () => {
    await nucleo?.cerrar({ detenerServicios: true }).catch(() => undefined);
    nucleo = null;
  });

  it('.wsb vacío: sin carpetas mapeadas; con carpeta, solo lectura salvo que se pida escritura', () => {
    const vacio = generarWsb(null, false);
    expect(vacio).not.toContain('<MappedFolders>');
    expect(vacio).toContain('<Networking>Disable</Networking>');
    const lectura = generarWsb('C:\\datos\\x', false, { destino: CARPETA_ELEGIDA_EN_SANDBOX });
    expect(lectura).toContain('<ReadOnly>true</ReadOnly>');
    expect(lectura).toContain(`<SandboxFolder>${CARPETA_ELEGIDA_EN_SANDBOX}</SandboxFolder>`);
    const escritura = generarWsb('C:\\datos\\x', false, { escritura: true });
    expect(escritura).toContain('<ReadOnly>false</ReadOnly>');
  });

  // La ruta de una carpeta para Windows Sandbox tiene que ser de Windows (letra de unidad): en Linux y macOS no aplica.
  it.skipIf(process.platform !== 'win32')(
    'abre una carpeta elegida con la misma huella y confirmación; vetadas, no',
    async () => {
      const dir = realpathSync.native(await carpetaTemporal('wolf-sbx-herr-'));
      const datos = path.join(dir, 'datos');
      const elegida = path.join(dir, 'elegida');
      mkdirSync(datos, { recursive: true });
      mkdirSync(elegida, { recursive: true });
      writeFileSync(path.join(elegida, 'a.txt'), 'x');
      const f = new PlataformaFalsa({ carpetaDatos: datos });
      f.sandboxFalso = { disponible: true, motivo: null };
      nucleo = await Nucleo.crear({
        barrerHuerfanos: false,
        base: datos,
        aislado: true,
        plataforma: f,
        sonda: async () => false,
        fetch: (async () => new Response('{}')) as typeof fetch,
      });
      const v = await nucleo.sandboxVistaPreviaCarpeta(elegida, false, false);
      expect(v.wsb).toContain('<ReadOnly>true</ReadOnly>');
      await expect(
        nucleo.abrirSandboxCarpeta(elegida, false, false, v.huella, false),
      ).rejects.toMatchObject({ codigo: 'sandbox.confirmacion_requerida' });
      await expect(
        nucleo.abrirSandboxCarpeta(elegida, true, false, v.huella, true),
      ).rejects.toMatchObject({ codigo: 'sandbox.cambio' });
      await nucleo.abrirSandboxCarpeta(elegida, false, false, v.huella, true);
      expect(f.sandboxAbiertos).toHaveLength(1);
      expect(readFileSync(f.sandboxAbiertos[0]!, 'utf8')).toBe(v.wsb);
      // La carpeta de datos de WolfCore Dev nunca se mapea.
      await expect(nucleo.sandboxVistaPreviaCarpeta(datos, false, false)).rejects.toMatchObject({
        codigo: 'sandbox.carpeta_protegida',
      });
      await expect(
        nucleo.sandboxVistaPreviaCarpeta(path.join(dir, 'no-existe'), false, false),
      ).rejects.toMatchObject({ codigo: 'sandbox.carpeta_no_existe' });
      const vacio = await nucleo.sandboxVistaPreviaCarpeta(null, false, false);
      expect(vacio.wsb).not.toContain('<MappedFolders>');
    },
  );
});
