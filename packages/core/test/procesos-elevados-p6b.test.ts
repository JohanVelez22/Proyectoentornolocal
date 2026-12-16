import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HerramientasPuertos } from '../src/herramientas/puertos';
import { aislarPlataforma } from '../src/plataforma/aislada';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import {
  interpretarInspeccion,
  scriptFinalizarElevado,
  scriptInspeccionProcesos,
  type InfoProceso,
  type ObjetivoFinalizarElevado,
  type ResultadoFinalizarElevado,
} from '../src/plataforma/inspeccionProcesosWin';
import type { Ejecutor } from '../src/plataforma/tipos';
import { Supervisor } from '../src/procesos/supervisor';
import { Rutas } from '../src/rutas';
import { Eventos, type EventosNucleo } from '../src/eventos';

/**
 * P6b: procesos que dejó una sesión anterior con otros permisos. TODO es simulado: ejecutores y
 * plataformas falsas. Nada se eleva ni se finaliza de verdad en este equipo.
 */

const BIN = 'C:\\Datos\\WolfCore\\bin';
const PHP = `${BIN}\\php\\8.4\\php-cgi.exe`;
const AJENO = 'C:\\laragon\\bin\\php\\php-8.3\\php-cgi.exe';

const info = (
  pid: number,
  ruta: string | null,
  privilegio: InfoProceso['privilegio'],
): InfoProceso => ({
  pid,
  ruta,
  creado: `13${pid}0`,
  creadoExacto: `13${pid}7`,
  privilegio,
});

describe('inspección de procesos (scripts de Windows, sin ejecutarlos elevados)', () => {
  it('el script de inspección solo acepta PIDs enteros válidos y no compila ni usa %TEMP%', () => {
    for (const malo of [[], [0], [4], [1.5], [Number.NaN], [-3]]) {
      expect(() => scriptInspeccionProcesos(malo as number[])).toThrow();
    }
    const s = scriptInspeccionProcesos([8276, 9080]);
    expect(s).toContain('foreach ($id in @(8276, 9080))');
    expect(s).toContain('QueryFullProcessImageNameW');
    expect(s).toContain('Get-DuenoWolf');
    expect(s).not.toMatch(/Add-Type|\$env:TEMP|GetTempPath|taskkill|Stop-Process/i);
  });

  it('interpreta solo los PIDs pedidos, aunque llegue un aviso CLIXML pegado delante', () => {
    const b64 = (t: string) => Buffer.from(t, 'utf8').toString('base64');
    const salida = [
      `#< CLIXML\r\n<Objs Version="1.1.0.1"></Objs>8276|1340|1347|elevado|${b64(PHP)}`,
      `9999|1|2|usuario|${b64(PHP)}`,
      `100|1000|1007|usuario|${b64('relativa\\php-cgi.exe')}`,
      `200||abc|raro|`,
      '8276|1|1|usuario|',
    ].join('\r\n');
    const m = interpretarInspeccion(salida, [8276, 100, 200]);
    expect(m.get(8276)).toEqual({
      pid: 8276,
      ruta: PHP,
      creado: '1340',
      creadoExacto: '1347',
      privilegio: 'elevado',
    });
    expect(m.has(9999)).toBe(false);
    expect(m.get(100)?.ruta).toBeNull();
    expect(m.get(200)).toMatchObject({
      creado: null,
      creadoExacto: null,
      privilegio: 'desconocido',
    });
  });

  it('el script elevado recibe solo PID, ruta y hora; vuelve a comprobarlas y mata por PID sin /T', () => {
    const s = scriptFinalizarElevado({ pid: 8276, ruta: PHP, creadoExacto: '134403994551408927' });
    expect(s).toContain('$id = [int]8276');
    expect(s).toContain(`$esperada = '${PHP}'`);
    expect(s).toContain('$inicio = [int64]134403994551408927');
    // Mantiene abierto el handle (el PID no se puede reutilizar) mientras compara y finaliza.
    expect(s.indexOf('OpenProcess(0x1000')).toBeLessThan(
      s.indexOf('QueryFullProcessImageNameW($h'),
    );
    expect(s.indexOf('GetProcessTimes($h')).toBeLessThan(s.indexOf('taskkill.exe'));
    expect(s.indexOf('taskkill.exe')).toBeLessThan(s.indexOf('CloseHandle($h)'));
    expect(s).toContain(
      "& ([IO.Path]::Combine([Environment]::SystemDirectory, 'taskkill.exe')) /PID 8276 /F",
    );
    expect(s).not.toMatch(/\/T\b|\/IM\b|Stop-Process\s+-Name|Add-Type|\$env:TEMP|GetTempPath/i);
  });

  it('el script elevado rechaza datos raros antes de pedir nada (sin texto libre)', () => {
    const ok = { pid: 8276, ruta: PHP, creadoExacto: '1' };
    const malos: ObjetivoFinalizarElevado[] = [
      { ...ok, pid: 4 },
      { ...ok, pid: 1.5 },
      { ...ok, pid: Number('8276; Remove-Item') },
      { ...ok, ruta: 'php-cgi.exe' },
      { ...ok, ruta: '\\\\servidor\\c$\\php-cgi.exe' },
      { ...ok, ruta: 'C:\\x\\php-cgi.exe"; calc; "' },
      { ...ok, ruta: 'C:\\x\\php-cgi.bat' },
      { ...ok, creadoExacto: '1; calc' },
      { ...ok, creadoExacto: '' },
    ];
    for (const m of malos) expect(() => scriptFinalizarElevado(m), JSON.stringify(m)).toThrow();
    // Una comilla tipográfica en la ruta queda dentro del literal (literalPowerShell).
    const s = scriptFinalizarElevado({ ...ok, ruta: 'C:\\Users\\O’Brien\\bin\\php-cgi.exe' });
    expect(s).toContain("'C:\\Users\\O’’Brien\\bin\\php-cgi.exe'");
  });
});

/* ───────────── Herramientas: origen, acceso denegado y finalizar elevado ───────────── */

const NETSTAT = [
  '  Proto  Dirección local          Dirección remota        Estado           PID',
  '  TCP    127.0.0.1:9080         0.0.0.0:0              ESCUCHANDO       8276',
  '  TCP    127.0.0.1:9081         0.0.0.0:0              ESCUCHANDO       8300',
  '  TCP    127.0.0.1:9082         0.0.0.0:0              ESCUCHANDO       8400',
  '  TCP    0.0.0.0:80             0.0.0.0:0              ESCUCHANDO       8500',
  '  TCP    127.0.0.1:3000         0.0.0.0:0              ESCUCHANDO       8600',
].join('\r\n');
const NOMBRES: Record<number, string> = {
  8276: 'php-cgi.exe',
  8300: 'php-cgi.exe',
  8400: 'php-cgi.exe',
  8500: 'nginx.exe',
  8600: 'node.exe',
};
const TABLA = Object.entries(NOMBRES)
  .map(([pid, n]) => `${pid}|1|13${pid}0|${n}`)
  .join('\r\n');

function crear(o: {
  infos?: InfoProceso[];
  taskkill?: { codigo: number; stderr?: string };
  respuesta?: ResultadoFinalizarElevado;
  anteriores?: { pid: number; ruta: string; creado: string }[];
  sinElevar?: boolean;
}) {
  const llamadas: string[] = [];
  const inspecciones: number[][] = [];
  const elevados: ObjetivoFinalizarElevado[] = [];
  const infos = new Map((o.infos ?? []).map((i) => [i.pid, i]));
  const ejecutar: Ejecutor = async (cmd, args) => {
    const exe = path.win32.basename(cmd).toLowerCase();
    llamadas.push(`${exe} ${args.join(' ')}`);
    if (exe.startsWith('netstat')) return { codigo: 0, stdout: NETSTAT, stderr: '' };
    if (exe.startsWith('powershell')) return { codigo: 0, stdout: TABLA, stderr: '' };
    if (exe.startsWith('tasklist')) {
      const pid = Number(args.find((a) => a.startsWith('PID eq '))?.slice(7));
      const n = NOMBRES[pid];
      return {
        codigo: 0,
        stdout: n ? `"${n}","${pid}","Console","1","10.000 K"` : 'INFORMACIÓN: sin tareas',
        stderr: '',
      };
    }
    if (exe.startsWith('taskkill')) {
      const t = o.taskkill ?? { codigo: 1, stderr: 'ERROR: Acceso denegado.' };
      return { codigo: t.codigo, stdout: '', stderr: t.stderr ?? '' };
    }
    return { codigo: 1, stdout: '', stderr: '?' };
  };
  const h = new HerramientasPuertos({
    ejecutar,
    pidApp: 50,
    pidPadre: 10,
    env: { SystemRoot: 'C:\\Windows' },
    inicioProceso: async (pid) => `13${pid}0`,
    inspeccionar: async (pids) => {
      inspecciones.push([...pids]);
      return new Map(pids.filter((p) => infos.has(p)).map((p) => [p, { ...infos.get(p)! }]));
    },
    carpetaBin: BIN,
    anteriores: () => o.anteriores ?? [],
    ...(o.sinElevar
      ? {}
      : {
          finalizarElevado: async (x: ObjetivoFinalizarElevado) => {
            elevados.push({ ...x });
            return o.respuesta ?? 'finalizado';
          },
        }),
  });
  const mato = () => llamadas.filter((l) => l.startsWith('taskkill')).length;
  return { h, llamadas, inspecciones, elevados, infos, mato };
}

/**
 * Rutas de Windows (`C:\…`): la inspección de procesos y el cierre elevado solo existen en Windows,
 * y en Linux y macOS el módulo `path` no entiende esas rutas. Estos grupos corren solo en Windows.
 */
const enWindows = process.platform === 'win32';

describe.runIf(enWindows)(
  'HerramientasPuertos: de quién es un servidor que ocupa un puerto (P6b)',
  () => {
    it('marca el origen: elevado de WolfCore, de esta cuenta, de otro programa y sin ruta', async () => {
      const { h, inspecciones } = crear({
        infos: [
          info(8276, PHP, 'elevado'),
          info(8300, PHP, 'usuario'),
          info(8400, AJENO, 'usuario'),
          info(8500, null, 'desconocido'),
        ],
        anteriores: [{ pid: 8276, ruta: PHP.toUpperCase(), creado: '1382760' }],
      });
      const lista = await h.puertosEnUso();
      const de = (pid: number) => lista.find((p) => p.pid === pid);
      expect(de(8276)?.origen).toEqual({
        deWolfcore: true,
        privilegio: 'elevado',
        deSesionAnterior: true,
      });
      expect(de(8300)?.origen).toEqual({
        deWolfcore: true,
        privilegio: 'usuario',
        deSesionAnterior: false,
      });
      expect(de(8400)?.origen).toMatchObject({ deWolfcore: false });
      expect(de(8500)?.origen).toMatchObject({ deWolfcore: null, privilegio: 'desconocido' });
      // node no es un servidor de WolfCore Dev: ni se inspecciona.
      expect(de(8600)?.origen).toBeUndefined();
      expect(inspecciones.flat()).not.toContain(8600);
      // Ninguna ruta sale hacia la interfaz.
      expect(JSON.stringify(lista)).not.toContain('php-cgi.exe\\');
      expect(JSON.stringify(lista)).not.toContain(BIN.replace(/\\/g, '\\\\'));
    });

    it('reutiliza la inspección mientras la hora de creación no cambie', async () => {
      const { h, inspecciones } = crear({ infos: [info(8276, PHP, 'elevado')] });
      await h.puertosEnUso();
      await h.puertosEnUso();
      expect(inspecciones.filter((l) => l.includes(8276))).toHaveLength(1);
    });

    it('acceso denegado de un php-cgi de WolfCore elevado: error claro y elevable', async () => {
      const { h } = crear({ infos: [info(8276, PHP, 'elevado')] });
      await expect(
        h.finalizarProceso(8276, 'php-cgi', { creado: '1382760' }),
      ).rejects.toMatchObject({
        codigo: 'procesos.acceso_denegado',
        datos: { pid: 8276, nombre: 'php-cgi.exe', elevable: 1 },
      });
    });

    it('acceso denegado sin ofrecer elevar: de otro programa, sin ruta o sin la acción', async () => {
      const ajeno = crear({ infos: [info(8400, AJENO, 'elevado')] });
      await expect(ajeno.h.finalizarProceso(8400, 'php-cgi')).rejects.toMatchObject({
        datos: { elevable: 0 },
      });
      const sinRuta = crear({ infos: [info(8500, null, 'desconocido')] });
      await expect(sinRuta.h.finalizarProceso(8500, 'nginx')).rejects.toMatchObject({
        codigo: 'procesos.acceso_denegado',
        datos: { elevable: 0 },
      });
      const sinAccion = crear({ infos: [info(8276, PHP, 'elevado')], sinElevar: true });
      await expect(sinAccion.h.finalizarProceso(8276, 'php-cgi')).rejects.toMatchObject({
        datos: { elevable: 0 },
      });
      // Un ejecutable con otro nombre dentro de bin/ no vale por ser «de WolfCore».
      const disfrazado = crear({ infos: [info(8276, `${BIN}\\nginx\\nginx.exe`, 'elevado')] });
      await expect(disfrazado.h.finalizarProceso(8276, 'php-cgi')).rejects.toMatchObject({
        datos: { elevable: 0 },
      });
    });

    it('el acceso denegado lo dice la inspección aunque taskkill hable otro idioma', async () => {
      const { h } = crear({
        infos: [info(8276, PHP, 'elevado')],
        taskkill: { codigo: 1, stderr: 'FEHLER: Der Vorgang ist nicht zulässig.' },
      });
      await expect(h.finalizarProceso(8276, 'php-cgi')).rejects.toMatchObject({
        codigo: 'procesos.acceso_denegado',
      });
    });
  },
);

describe.runIf(enWindows)('HerramientasPuertos.finalizarProcesoElevado (P6b)', () => {
  const ok = { creado: '1382760', confirmado: true };

  it('identifica por PID, ruta y hora antes del UAC y solo le pasa esos tres datos', async () => {
    const c = crear({ infos: [info(8276, PHP, 'elevado')] });
    await expect(c.h.finalizarProcesoElevado(8276, 'php-cgi.exe', ok)).resolves.toEqual({
      pid: 8276,
      nombre: 'php-cgi.exe',
    });
    expect(c.elevados).toEqual([{ pid: 8276, ruta: PHP, creadoExacto: '1382767' }]);
    // Nada sin elevar intentó matarlo, ni por nombre ni con su árbol.
    expect(c.mato()).toBe(0);
    expect(c.llamadas.join('\n')).not.toMatch(/\/IM\b|\/T\b/);
  });

  it('exige confirmado === true exacto', async () => {
    const c = crear({ infos: [info(8276, PHP, 'elevado')] });
    for (const confirmado of [false, 'true', 1, undefined]) {
      await expect(
        c.h.finalizarProcesoElevado(8276, 'php-cgi', {
          creado: '1382760',
          confirmado: confirmado as boolean,
        }),
      ).rejects.toMatchObject({ codigo: 'procesos.sin_confirmar' });
    }
    expect(c.elevados).toHaveLength(0);
  });

  it('no eleva si cambió la hora, si no es de bin/, si corre sin elevar o con otro nombre', async () => {
    const hora = crear({ infos: [info(8276, PHP, 'elevado')] });
    await expect(
      hora.h.finalizarProcesoElevado(8276, 'php-cgi', { ...ok, creado: '999' }),
    ).rejects.toMatchObject({ codigo: 'procesos.elevado_cambio' });
    await expect(
      hora.h.finalizarProcesoElevado(8276, 'php-cgi', { ...ok, creado: null }),
    ).rejects.toMatchObject({ codigo: 'procesos.elevado_cambio' });
    const ajeno = crear({ infos: [info(8400, AJENO, 'elevado')] });
    await expect(
      ajeno.h.finalizarProcesoElevado(8400, 'php-cgi', { ...ok, creado: '1384000' }),
    ).rejects.toMatchObject({ codigo: 'procesos.no_elevable' });
    const normal = crear({ infos: [info(8276, PHP, 'usuario')] });
    await expect(normal.h.finalizarProcesoElevado(8276, 'php-cgi', ok)).rejects.toMatchObject({
      codigo: 'procesos.no_elevable',
    });
    const node = crear({ infos: [info(8600, `${BIN}\\node\\node.exe`, 'elevado')] });
    await expect(
      node.h.finalizarProcesoElevado(8600, 'node', { ...ok, creado: '1386000' }),
    ).rejects.toMatchObject({ codigo: 'procesos.no_elevable' });
    const mal = crear({ infos: [info(8276, PHP, 'elevado')] });
    await expect(mal.h.finalizarProcesoElevado(8276, 'nginx', ok)).rejects.toThrow(
      /confirmación no coincide/,
    );
    for (const x of [hora, ajeno, normal, node, mal]) expect(x.elevados).toHaveLength(0);
  });

  it('rechaza PIDs del sistema y de la propia app sin consultar nada', async () => {
    const c = crear({});
    for (const pid of [0, 4, 1.5, 50, 10]) {
      await expect(c.h.finalizarProcesoElevado(pid, 'x', ok)).rejects.toBeTruthy();
    }
    expect(c.llamadas).toHaveLength(0);
    expect(c.inspecciones).toHaveLength(0);
  });

  it('informa cada resultado del UAC con su error del catálogo', async () => {
    const casos: [ResultadoFinalizarElevado, string][] = [
      ['cancelado', 'procesos.elevado_cancelado'],
      ['tiempo', 'procesos.elevado_tiempo'],
      ['cambio', 'procesos.elevado_cambio'],
      ['inexistente', 'herramientas.proceso_inexistente'],
      ['fallo', 'procesos.elevado_fallo'],
      ['error', 'procesos.elevado_fallo'],
      ['denegado', 'procesos.elevado_no_disponible'],
    ];
    for (const [respuesta, codigo] of casos) {
      const c = crear({ infos: [info(8276, PHP, 'elevado')], respuesta });
      await expect(
        c.h.finalizarProcesoElevado(8276, 'php-cgi', ok),
        respuesta,
      ).rejects.toMatchObject({ codigo });
    }
  });

  it('sin la acción en la plataforma no está disponible', async () => {
    const c = crear({ infos: [info(8276, PHP, 'elevado')], sinElevar: true });
    await expect(c.h.finalizarProcesoElevado(8276, 'php-cgi', ok)).rejects.toMatchObject({
      codigo: 'procesos.elevado_no_disponible',
    });
  });
});

describe('plataformas falsa y aislada (P6b)', () => {
  it('la falsa repite la comprobación del script elevado y nunca toca procesos reales', async () => {
    const p = new PlataformaFalsa();
    p.procesos.set(8276, 'php-cgi.exe');
    p.infoProcesos.set(8276, info(8276, PHP, 'elevado'));
    expect(await p.finalizarProcesoElevado({ pid: 8276, ruta: PHP, creadoExacto: '999' })).toBe(
      'cambio',
    );
    expect(p.procesos.has(8276)).toBe(true);
    expect(
      await p.finalizarProcesoElevado({
        pid: 8276,
        ruta: PHP.toLowerCase(),
        creadoExacto: '1382767',
      }),
    ).toBe('finalizado');
    expect(p.procesos.has(8276)).toBe(false);
    expect(p.matados).toEqual([]);
  });

  it('con WOLFCORE_DATOS no se pide ningún UAC para finalizar', async () => {
    const p = new PlataformaFalsa();
    p.procesos.set(8276, 'php-cgi.exe');
    p.infoProcesos.set(8276, info(8276, PHP, 'elevado'));
    const avisos: string[] = [];
    const a = aislarPlataforma(p, (q) => avisos.push(q));
    expect(
      await a.finalizarProcesoElevado!({ pid: 8276, ruta: PHP, creadoExacto: '1382767' }),
    ).toBe('denegado');
    expect(p.finalizadosElevados).toEqual([]);
    expect(avisos).toEqual(['finalizarProcesoElevado']);
  });
});

/* ───────────── Supervisor: registro de la sesión y limpieza al arrancar ───────────── */

describe('Supervisor.readoptar con procesos de la sesión anterior (P6b)', () => {
  let base: string;
  let rutas: Rutas;
  let bin: string;
  beforeEach(() => {
    base = mkdtempSync(path.join(os.tmpdir(), 'pel-p6b-'));
    rutas = new Rutas(base);
    bin = path.join(base, 'bin', 'php', '8.4', 'php-cgi.exe');
    mkdirSync(path.dirname(rutas.estado()), { recursive: true });
  });
  afterEach(() => rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

  const registro = (id: string, pid: number, creado: string | undefined, puerto = 9080) => ({
    id,
    pid,
    ejecutable: bin,
    args: ['-b', `127.0.0.1:${puerto}`],
    puerto,
    log: path.join(base, 'logs', `${id}.log`),
    reiniciar: true,
    exigirInicio: true,
    ...(creado === undefined ? {} : { creado }),
  });

  function plataforma(): PlataformaFalsa {
    const p = new PlataformaFalsa();
    // Si el supervisor intentara matar algo, la prueba falla.
    p.prohibirMatar = true;
    (p as unknown as { inicioProceso: (pid: number) => Promise<string | null> }).inicioProceso =
      async (pid) => p.infoProcesos.get(pid)?.creado ?? null;
    return p;
  }

  const supervisor = (p: PlataformaFalsa) =>
    new Supervisor(rutas, p, new Eventos<EventosNucleo>(), {
      spawn: (() => null) as never,
      lanzarOculto: null,
    });

  it('no readopta ni intenta cerrar uno elevado que coincide; lo recuerda y lo guarda', async () => {
    const p = plataforma();
    p.procesos.set(8276, 'php-cgi.exe');
    p.infoProcesos.set(8276, { ...info(8276, bin, 'elevado'), creado: '555' });
    p.rutasProceso.set(8276, bin);
    p.puertos.set(9080, { pid: 8276, nombre: 'php-cgi.exe' });
    writeFileSync(rutas.estado(), JSON.stringify([registro('php-8.4-0', 8276, '555')]));
    const s = supervisor(p);
    await s.readoptar();
    expect(s.ids()).toEqual([]);
    expect(s.procesosAnteriores()).toEqual([
      { id: 'php-8.4-0', pid: 8276, ruta: bin, creado: '555', privilegio: 'elevado' },
    ]);
    expect(p.matados).toEqual([]);
    // Se guarda aparte y vuelve a evaluarse en el siguiente arranque, aunque estado.json ya no lo tenga.
    expect(JSON.parse(readFileSync(rutas.estado(), 'utf8'))).toEqual([]);
    expect(existsSync(rutas.procesosAnteriores())).toBe(true);
    const s2 = supervisor(p);
    await s2.readoptar();
    expect(s2.procesosAnteriores().map((x) => x.pid)).toEqual([8276]);
    await s.cerrar();
    await s2.cerrar();
  });

  it('readopta el del mismo usuario sin elevar si PID, ruta y hora coinciden', async () => {
    const p = plataforma();
    p.procesos.set(8276, 'php-cgi.exe');
    p.infoProcesos.set(8276, { ...info(8276, bin, 'usuario'), creado: '555' });
    writeFileSync(rutas.estado(), JSON.stringify([registro('php-8.4-0', 8276, '555')]));
    const s = supervisor(p);
    await s.readoptar();
    expect(s.ids()).toEqual(['php-8.4-0']);
    expect(s.procesosAnteriores()).toEqual([]);
    await s.cerrar();
  });

  it('olvida sin tocar uno elevado cuya hora o ruta no coinciden (PID reutilizado)', async () => {
    const p = plataforma();
    p.procesos.set(8276, 'php-cgi.exe');
    p.infoProcesos.set(8276, { ...info(8276, bin, 'elevado'), creado: '777' });
    p.procesos.set(8300, 'php-cgi.exe');
    p.infoProcesos.set(8300, { ...info(8300, AJENO, 'elevado'), creado: '555' });
    writeFileSync(
      rutas.estado(),
      JSON.stringify([
        registro('php-8.4-0', 8276, '555'),
        registro('php-8.4-1', 8300, '555', 9081),
      ]),
    );
    const s = supervisor(p);
    await s.readoptar();
    expect(s.ids()).toEqual([]);
    expect(s.procesosAnteriores()).toEqual([]);
    expect(p.matados).toEqual([]);
    await s.cerrar();
  });

  it('un servicio sin exigirInicio con otra hora registrada no se readopta', async () => {
    const p = plataforma();
    const nginx = path.join(base, 'bin', 'nginx', '1.27', 'nginx.exe');
    p.procesos.set(8500, 'nginx.exe');
    p.infoProcesos.set(8500, { ...info(8500, nginx, 'usuario'), creado: '999' });
    writeFileSync(
      rutas.estado(),
      JSON.stringify([
        {
          id: 'nginx',
          pid: 8500,
          ejecutable: nginx,
          args: [],
          log: 'x',
          reiniciar: true,
          creado: '111',
        },
      ]),
    );
    const s = supervisor(p);
    await s.readoptar();
    expect(s.ids()).toEqual([]);
    expect(p.matados).toEqual([]);
    await s.cerrar();
  });

  it('sin inspección en la plataforma sigue como antes (readopta por PID y ejecutable)', async () => {
    const p = plataforma();
    (p as unknown as { inspeccionarProcesos?: unknown }).inspeccionarProcesos = undefined;
    p.procesos.set(8276, 'php-cgi.exe');
    p.infoProcesos.set(8276, { ...info(8276, bin, 'elevado'), creado: '555' });
    writeFileSync(rutas.estado(), JSON.stringify([registro('php-8.4-0', 8276, '555')]));
    const s = supervisor(p);
    await s.readoptar();
    expect(s.ids()).toEqual(['php-8.4-0']);
    await s.cerrar();
  });
});
