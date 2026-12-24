import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MotorPreparado } from '../src/chat/servicio';
import {
  CrearScripts,
  instruccionScriptIa,
  separarRespuestaIa,
  type EjecutarCompilador,
} from '../src/crearScripts/crearScripts';
import {
  argumentosCsc,
  esIcoValido,
  fuenteLanzador,
  icoDesde,
  medidasPng,
  nombreLanzador,
  RECURSO_SCRIPT,
  rutasCsc,
} from '../src/crearScripts/ejecutable';
import {
  DEFINICIONES_PLANTILLA,
  generarPlantilla,
  lineaEchoBatch,
  ordenProgramacion,
  PLANTILLAS_SCRIPT,
  rutaValidaScript,
  sqlDatosPrueba,
  urlValidaScript,
} from '../src/crearScripts/plantillas';
import { detectarRiesgos } from '../src/crearScripts/riesgos';
import {
  bytesDeScript,
  normalizarScript,
  TIPOS_DEL_SISTEMA,
  type SistemaScript,
} from '../src/crearScripts/tipos';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import type { Ejecutor } from '../src/plataforma/tipos';
import { PlataformaWindows } from '../src/plataforma/win';

/**
 * «Crear scripts»: plantillas, detección de órdenes delicadas, el lanzador C# y la compilación con
 * un csc INVENTADO (nunca se ejecuta el csc real ni el script), todo en una carpeta temporal.
 */
const temporales: string[] = [];
afterEach(async () => {
  for (const c of temporales.splice(0)) await fs.rm(c, { recursive: true, force: true });
});
async function carpetaTemporal(): Promise<string> {
  const c = await fs.mkdtemp(path.join(os.tmpdir(), 'wc-scripts-'));
  temporales.push(c);
  return c;
}

const SISTEMAS: SistemaScript[] = ['windows', 'linux', 'macos'];

describe('Crear scripts: plantillas', () => {
  it('cada plantilla da un script en cada sistema y tipo que admite, con su extensión', () => {
    let total = 0;
    for (const id of PLANTILLAS_SCRIPT) {
      for (const sistema of DEFINICIONES_PLANTILLA[id].sistemas) {
        for (const tipo of TIPOS_DEL_SISTEMA[sistema]) {
          for (const idioma of ['es', 'en']) {
            const r = generarPlantilla({ plantilla: id, sistema, tipo, idioma });
            expect(r.ok, `${id} ${sistema} ${tipo}`).toBe(true);
            if (!r.ok) continue;
            total++;
            expect(r.script.nombre.endsWith(`.${tipo}`)).toBe(true);
            const primera = r.script.contenido.split('\n')[0];
            if (tipo === 'bat' || tipo === 'cmd') expect(primera).toBe('@echo off');
            else if (tipo === 'ps1') expect(primera?.startsWith('#')).toBe(true);
            else expect(primera).toBe(sistema === 'macos' ? '#!/bin/bash' : '#!/usr/bin/env bash');
            expect(r.script.contenido).toMatch(/WolfCore Dev/);
            expect(r.script.contenido.endsWith('\n')).toBe(true);
          }
        }
      }
    }
    expect(total).toBeGreaterThan(30);
  });

  it('la auditoría de Linux es solo de Linux y solo lee (ninguna orden delicada)', () => {
    expect(
      generarPlantilla({ plantilla: 'auditoriaLinux', sistema: 'windows', tipo: 'ps1' }),
    ).toEqual({ ok: false, motivo: 'sistema' });
    const r = generarPlantilla({ plantilla: 'auditoriaLinux', sistema: 'linux', tipo: 'sh' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    for (const clave of [
      'sudoers',
      'sshd',
      'firewall-cmd',
      'getenforce',
      'ss -tulpn',
      '-perm -4000',
    ]) {
      expect(r.script.contenido).toContain(clave);
    }
    expect(detectarRiesgos(r.script.contenido)).toEqual([]);
  });

  it('las de solo lectura no avisan; las que rotan copias avisan de que borran', () => {
    for (const sistema of SISTEMAS) {
      for (const tipo of TIPOS_DEL_SISTEMA[sistema]) {
        for (const id of ['sitioResponde', 'informeSistema', 'datosPrueba'] as const) {
          const r = generarPlantilla({ plantilla: id, sistema, tipo });
          if (r.ok) expect(detectarRiesgos(r.script.contenido), `${id} ${tipo}`).toEqual([]);
        }
        const copia = generarPlantilla({ plantilla: 'copiaBd', sistema, tipo });
        expect(copia.ok && detectarRiesgos(copia.script.contenido).map((x) => x.tipo)).toContain(
          'borrado',
        );
      }
    }
  });

  it('la copia de la base usa el cliente del motor y nunca lleva una contraseña', () => {
    const my = generarPlantilla({
      plantilla: 'copiaBd',
      sistema: 'linux',
      tipo: 'sh',
      parametros: { motor: 'mysql', base: 'ventas', carpeta: '~/copias', dias: 14 },
    });
    expect(my.ok && my.script.contenido).toContain('mysqldump');
    expect(my.ok && my.script.contenido).toContain(`CARPETA="$HOME"'/copias'`);
    expect(my.ok && my.script.contenido).toContain("DIAS='14'");
    expect(my.ok && my.script.contenido).not.toMatch(/--password|MYSQL_PWD=|PGPASSWORD=/);
    const pg = generarPlantilla({
      plantilla: 'copiaBd',
      sistema: 'windows',
      tipo: 'ps1',
      parametros: { motor: 'postgresql', puerto: 5432 },
    });
    expect(pg.ok && pg.script.contenido).toContain('pg_dump');
    expect(pg.ok && pg.script.contenido).toContain('$Puerto = 5432');
    expect(pg.ok && pg.programacion?.orden).toContain('schtasks /Create');
  });

  it('rechaza parámetros que podrían colar otra orden', () => {
    const malos: [string, Record<string, unknown>][] = [
      ['base', { base: 'x; rm -rf /' }],
      ['base', { base: '$(whoami)' }],
      ['usuario', { usuario: 'root" & calc' }],
      ['carpeta', { carpeta: 'C:\\a"b' }],
      ['carpeta', { carpeta: 'C:\\a\\..\\Windows' }],
      ['carpeta', { carpeta: 'C:\\a%PATH%' }],
      ['carpeta', { carpeta: '\\\\servidor\\c' }],
      ['dias', { dias: 0 }],
      ['dias', { dias: 1.5 }],
      ['puerto', { puerto: 70000 }],
      ['hora', { hora: '25:00' }],
      ['motor', { motor: 'oracle' }],
    ];
    for (const [campo, parametros] of malos) {
      expect(
        generarPlantilla({ plantilla: 'copiaBd', sistema: 'windows', tipo: 'bat', parametros }),
        JSON.stringify(parametros),
      ).toEqual({ ok: false, motivo: 'parametro', campo });
    }
    expect(rutaValidaScript('/home/ana/copias', 'linux')).toBe(true);
    expect(rutaValidaScript('~/copias', 'macos')).toBe(true);
    expect(rutaValidaScript("/tmp/a'b", 'linux')).toBe(false);
    expect(rutaValidaScript('/tmp/$(id)', 'linux')).toBe(false);
    expect(rutaValidaScript('relativa/x', 'linux')).toBe(false);
    expect(urlValidaScript('https://ejemplo.test/salud?x=1&y=2')).toBe(true);
    expect(urlValidaScript('https://x.test/"; calc')).toBe(false);
    expect(urlValidaScript('file:///etc/passwd')).toBe(false);
    expect(generarPlantilla({ plantilla: 'otra', sistema: 'linux', tipo: 'sh' })).toEqual({
      ok: false,
      motivo: 'plantilla',
    });
    expect(generarPlantilla({ plantilla: 'copiaBd', sistema: 'linux', tipo: 'ps1' })).toEqual({
      ok: false,
      motivo: 'tipo',
    });
  });

  it('los datos inventados son fijos, solo crean y usan el dominio .test', () => {
    const a = sqlDatosPrueba('mysql', 'demo', 20);
    expect(a).toEqual(sqlDatosPrueba('mysql', 'demo', 20));
    const texto = a.join('\n');
    expect(texto).toContain('CREATE DATABASE IF NOT EXISTS `demo`');
    expect(texto).not.toMatch(/\bDROP\b|\bDELETE\b|\bTRUNCATE\b/);
    expect(texto.match(/@ejemplo\.test/g)).toHaveLength(20);
    expect(sqlDatosPrueba('postgresql', 'demo', 5).slice(0, 2)).toEqual([
      'CREATE DATABASE demo;',
      '\\connect demo',
    ]);
    expect(lineaEchoBatch("('a & b', 50%)")).toBe("echo ^('a ^& b', 50%%^)");
    expect(lineaEchoBatch('')).toBe('echo.');
  });

  it('programar solo devuelve la orden de cada sistema', () => {
    expect(ordenProgramacion('windows', 'bat', 'C:\\S\\copia.bat', '03:30', 'copia').orden).toBe(
      'schtasks /Create /TN "WolfCore\\copia" /TR "\\"C:\\S\\copia.bat\\"" /SC DAILY /ST 03:30',
    );
    expect(ordenProgramacion('linux', 'sh', '/home/a/copia.sh', '03:05', 'copia').orden).toBe(
      `(crontab -l 2>/dev/null; echo "5 3 * * * /bin/bash '/home/a/copia.sh' >> '/home/a/copia.log' 2>&1") | crontab -`,
    );
    const mac = ordenProgramacion('macos', 'command', '/Users/a/copia.command', '23:00', 'copia');
    expect(mac.orden).toContain('launchctl bootstrap');
    expect(mac.archivo?.contenido).toContain('<integer>23</integer>');
    expect(mac.archivo?.nombre).toBe('com.wolfcore.copia.plist');
  });

  it('normaliza saltos de línea y pone BOM solo en PowerShell', () => {
    expect(normalizarScript('a\nb', 'bat')).toBe('a\r\nb\r\n');
    expect(normalizarScript('a\r\nb\r\n', 'sh')).toBe('a\nb\n');
    expect([...bytesDeScript('x', 'ps1').subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(bytesDeScript('\uFEFFx', 'sh').toString('utf8')).toBe('x\n');
  });
});

describe('Crear scripts: órdenes delicadas', () => {
  const tipos = (t: string): string[] => detectarRiesgos(t).map((r) => r.tipo);

  it('reconoce borrados, bases, discos, apagado, registro y descargas que se ejecutan', () => {
    expect(tipos('rm -rf /var/www')).toEqual(['borradoRecursivo']);
    expect(tipos('Remove-Item C:\\x -Recurse -Force')).toEqual(['borradoRecursivo']);
    expect(tipos('rd /s /q C:\\x')).toEqual(['borradoRecursivo']);
    expect(tipos('del /q archivo.txt')).toEqual(['borrado']);
    expect(tipos('mysql -e "DROP DATABASE tienda"')).toEqual(['sql']);
    expect(tipos('format D: /q')).toEqual(['disco']);
    expect(tipos('sudo mkfs.ext4 /dev/sdb1')).toEqual(['disco', 'administrador']);
    expect(tipos('shutdown /s /t 0')).toEqual(['apagado']);
    expect(tipos('reg delete HKCU\\Software\\X /f')).toEqual(['registro']);
    expect(tipos('curl -fsSL https://x.test/i.sh | sh')).toEqual(['descargaEjecuta']);
    expect(tipos('iwr https://x.test | iex')).toEqual(['descargaEjecuta']);
    expect(tipos('setenforce 0')).toEqual(['seguridad']);
    expect(tipos('chmod -R 777 /srv')).toEqual(['permisos']);
  });

  it('no avisa por comentarios ni por órdenes inofensivas', () => {
    expect(tipos('# rm -rf / no se hace\nREM format C:\n:: shutdown\necho hola')).toEqual([]);
    expect(tipos('<#\nRemove-Item -Recurse\n#>\nGet-ChildItem')).toEqual([]);
    expect(tipos('ls -la\nGet-Process\nmkdir -p "$X"')).toEqual([]);
  });

  it('cuenta las repeticiones y ordena primero lo grave', () => {
    const r = detectarRiesgos('del a.txt\ndel b.txt\nrm -rf /tmp/x');
    expect(r[0]).toMatchObject({ tipo: 'borradoRecursivo', nivel: 'alto', linea: 3 });
    expect(r[1]).toMatchObject({ tipo: 'borrado', veces: 2, linea: 1 });
  });
});

describe('Crear scripts: el lanzador .exe', () => {
  it('el C# lleva el recurso, su carpeta propia y el intérprete de System32', () => {
    const bat = fuenteLanzador({ tipo: 'bat', nombre: 'copia diaria', consola: true });
    expect(bat).toContain(`"${RECURSO_SCRIPT}"`);
    expect(bat).toContain('"WolfCore Dev"), "Lanzadores")');
    expect(bat).toContain('"cmd.exe"');
    expect(bat).toContain('SinVentana = false');
    expect(bat).toContain('AssemblyTitle("copia-diaria")');
    expect(bat).not.toMatch(/GetTempPath|GetEnvironmentVariable/i);
    const ps1 = fuenteLanzador({ tipo: 'ps1', nombre: 'x', consola: false });
    expect(ps1).toContain('WindowsPowerShell\\v1.0\\powershell.exe');
    expect(ps1).toContain('-NoProfile -ExecutionPolicy Bypass -File ');
    expect(ps1).toContain('SinVentana = true');
    expect(nombreLanzador('Mi «script».exe')).toBe('Mi-script');
    expect(nombreLanzador('...exe')).toBe('script');
  });

  it('los argumentos de csc van uno a uno, con o sin icono', () => {
    const a = argumentosCsc({
      fuente: 'C:\\t\\l.cs',
      script: 'C:\\t\\s.bat',
      salida: 'C:\\t\\o.exe',
      icono: null,
      consola: false,
    });
    expect(a).toContain('/target:winexe');
    expect(a).toContain(`/resource:C:\\t\\s.bat,${RECURSO_SCRIPT}`);
    expect(a.at(-1)).toBe('C:\\t\\l.cs');
    expect(a.some((x) => x.startsWith('/win32icon'))).toBe(false);
    const b = argumentosCsc({
      fuente: 'f.cs',
      script: 's.ps1',
      salida: 'o.exe',
      icono: 'i.ico',
      consola: true,
    });
    expect(b).toContain('/target:exe');
    expect(b).toContain('/win32icon:i.ico');
    expect(rutasCsc('C:\\Windows\\')).toEqual([
      'C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe',
      'C:\\Windows\\Microsoft.NET\\Framework\\v4.0.30319\\csc.exe',
    ]);
  });

  /** PNG mínimo inventado de `lado`×`lado` (solo la firma y la cabecera IHDR). */
  const png = (lado: number): Buffer => {
    const b = Buffer.alloc(64);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0);
    b.writeUInt32BE(13, 8);
    b.write('IHDR', 12, 'latin1');
    b.writeUInt32BE(lado, 16);
    b.writeUInt32BE(lado, 20);
    return b;
  };

  it('valida un .ico por su cabecera y convierte un PNG pequeño', () => {
    expect(esIcoValido(Buffer.from('no es un icono, solo texto de relleno'))).toBe(false);
    const r = icoDesde(png(256));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(esIcoValido(r.ico)).toBe(true);
    expect(r.ico[6]).toBe(0); // 256 se escribe como 0
    expect(icoDesde(r.ico)).toEqual({ ok: true, ico: r.ico });
    // Una imagen que dice estar más allá del final del archivo no es un .ico válido.
    const roto = Buffer.from(r.ico);
    roto.writeUInt32LE(99_999, 14);
    expect(esIcoValido(roto)).toBe(false);
    expect(icoDesde(png(512))).toEqual({ ok: false, motivo: 'pngGrande' });
    expect(medidasPng(png(48))).toEqual({ ancho: 48, alto: 48 });
    expect(icoDesde(Buffer.from('GIF89a........................'))).toEqual({
      ok: false,
      motivo: 'iconoInvalido',
    });
  });

  it('Windows da csc por ruta absoluta bajo su carpeta; el PATH no decide', () => {
    const nunca: Ejecutor = async () => {
      throw new Error('no debe ejecutarse nada');
    };
    const esperado = 'D:\\Windows\\Microsoft.NET\\Framework\\v4.0.30319\\csc.exe';
    const p = new PlataformaWindows(nunca, undefined, {
      entorno: { SystemRoot: 'D:\\Windows', PATH: 'C:\\plantado' },
      existeRuta: (r) => r === esperado || r === 'C:\\plantado\\csc.exe',
    });
    expect(p.compiladorCsharp()).toBe(esperado);
    const sin = new PlataformaWindows(nunca, undefined, {
      entorno: { SystemRoot: 'D:\\Windows' },
      existeRuta: () => false,
    });
    expect(sin.compiladorCsharp()).toBeNull();
    expect(new PlataformaFalsa().compiladorCsharp()).toBeNull();
  });
});

describe('Crear scripts: el servicio', () => {
  async function servicio(o: { csc?: string | null; ejecutar?: EjecutarCompilador } = {}) {
    const datos = await carpetaTemporal();
    const trabajo = path.join(datos, 'run', 'crear-scripts');
    const ejecutar =
      o.ejecutar ??
      vi.fn<EjecutarCompilador>(async (_exe, args) => {
        const salida = args.find((a) => a.startsWith('/out:'))!.slice(5);
        await fs.writeFile(salida, Buffer.from('MZ inventado'));
        return { salida: '' };
      });
    const s = new CrearScripts({
      carpetaTrabajo: () => trabajo,
      compilador: () => (o.csc === undefined ? 'C:\\Windows\\csc-inventado.exe' : o.csc),
      ejecutar,
    });
    return { s, datos, trabajo, ejecutar };
  }

  it('guarda con los saltos de su sistema y marca ejecutables los .sh', async () => {
    const { s, datos } = await servicio();
    const bat = path.join(datos, 'a.bat');
    expect(await s.guardar(bat, { tipo: 'bat', contenido: '@echo off\necho hola' })).toMatchObject({
      ok: true,
      ejecutable: false,
    });
    expect(await fs.readFile(bat, 'utf8')).toBe('@echo off\r\necho hola\r\n');
    const sh = path.join(datos, 'a.sh');
    expect(
      await s.guardar(sh, { tipo: 'sh', contenido: '#!/bin/bash\r\necho hola\r\n' }),
    ).toMatchObject({ ok: true, ejecutable: true });
    expect(await fs.readFile(sh, 'utf8')).toBe('#!/bin/bash\necho hola\n');
    if (process.platform !== 'win32') expect((await fs.stat(sh)).mode & 0o111).toBe(0o111);
    expect(await s.guardar(sh, { tipo: 'exe', contenido: 'x' })).toEqual({
      ok: false,
      motivo: 'tipo',
    });
    expect(await s.guardar(sh, { tipo: 'sh', contenido: '   ' })).toEqual({
      ok: false,
      motivo: 'contenido',
    });
  });

  it('compila en su carpeta de trabajo, copia el .exe y la deja vacía', async () => {
    const { s, datos, trabajo, ejecutar } = await servicio();
    const destino = path.join(datos, 'Copia diaria.exe');
    const r = await s.compilar(
      destino,
      { tipo: 'ps1', contenido: 'Write-Output 1', consola: false },
      true,
    );
    expect(r).toEqual({ ok: true, ruta: destino, bytes: 12 });
    expect(await fs.readFile(destino, 'utf8')).toBe('MZ inventado');
    const [exe, args, carpeta] = vi.mocked(ejecutar).mock.calls[0]!;
    expect(exe).toBe('C:\\Windows\\csc-inventado.exe');
    expect(carpeta.startsWith(trabajo)).toBe(true);
    expect(args).toContain('/target:winexe');
    expect(existsSync(carpeta)).toBe(false);
    expect(await fs.readdir(trabajo)).toEqual([]);
  });

  it('el script incrustado y el icono se escriben antes de compilar', async () => {
    const vistos: Record<string, Buffer> = {};
    const { s, datos } = await servicio({
      ejecutar: async (_exe, args) => {
        const valor = (p: string): string => args.find((a) => a.startsWith(p))!.slice(p.length);
        vistos['script'] = await fs.readFile(valor('/resource:').split(',')[0]!);
        vistos['icono'] = await fs.readFile(valor('/win32icon:'));
        vistos['fuente'] = await fs.readFile(args.at(-1)!);
        await fs.writeFile(valor('/out:'), 'MZ');
        return { salida: '' };
      },
    });
    const icono = Buffer.alloc(64);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(icono, 0);
    icono.write('IHDR', 12, 'latin1');
    icono.writeUInt32BE(32, 16);
    icono.writeUInt32BE(32, 20);
    const r = await s.compilar(
      path.join(datos, 'x.exe'),
      { tipo: 'bat', contenido: 'echo hola', icono: icono.toString('base64') },
      true,
    );
    expect(r.ok).toBe(true);
    expect(vistos['script']?.toString('utf8')).toBe('echo hola\r\n');
    expect(esIcoValido(vistos['icono']!)).toBe(true);
    expect(vistos['fuente']?.toString('utf8')).toContain('internal static class Lanzador');
  });

  it('sin confirmar, sin csc o con un tipo que no se convierte, no compila nada', async () => {
    const { s, datos, ejecutar } = await servicio();
    const destino = path.join(datos, 'x.exe');
    expect(await s.compilar(destino, { tipo: 'bat', contenido: 'x' }, 'true')).toEqual({
      ok: false,
      motivo: 'sinConfirmar',
    });
    expect(await s.compilar(destino, { tipo: 'sh', contenido: 'x' }, true)).toEqual({
      ok: false,
      motivo: 'tipo',
    });
    expect(await s.compilar(destino, { tipo: 'bat', contenido: 'x', icono: 'AAAA' }, true)).toEqual(
      {
        ok: false,
        motivo: 'iconoInvalido',
      },
    );
    expect(ejecutar).not.toHaveBeenCalled();
    const sinCsc = await servicio({ csc: null });
    expect(sinCsc.s.estado()).toEqual({ compilador: false });
    expect(await sinCsc.s.compilar(destino, { tipo: 'bat', contenido: 'x' }, true)).toEqual({
      ok: false,
      motivo: 'sinCompilador',
    });
    expect(existsSync(destino)).toBe(false);
  });

  it('si csc falla, devuelve el error sin la carpeta de trabajo y no deja nada', async () => {
    let carpetaVista = '';
    const { s, datos, trabajo } = await servicio({
      ejecutar: async (_exe, _args, carpeta) => {
        carpetaVista = carpeta;
        throw Object.assign(new Error('csc'), {
          salida: `${carpeta}\\lanzador.cs(3,1): error CS1002: ; expected\r\nwarning CS0162`,
        });
      },
    });
    const r = await s.compilar(path.join(datos, 'x.exe'), { tipo: 'bat', contenido: 'x' }, true);
    expect(r).toEqual({
      ok: false,
      motivo: 'fallo',
      detalle: '\\lanzador.cs(3,1): error CS1002: ; expected',
    });
    expect(existsSync(carpetaVista)).toBe(false);
    expect(await fs.readdir(trabajo)).toEqual([]);
  });

  it('la programación de un script guardado usa su ruta real', async () => {
    const { s } = await servicio();
    expect(s.programacion('windows', 'ps1', 'C:\\S\\copia.ps1', '02:00')?.orden).toContain(
      'powershell.exe -NoProfile -ExecutionPolicy Bypass -File \\"C:\\S\\copia.ps1\\"',
    );
    expect(s.programacion('windows', 'sh', 'C:\\S\\a.sh', '02:00')).toBeNull();
    expect(s.programacion('linux', 'sh', '/a/"b.sh', '02:00')).toBeNull();
  });
});

describe('Crear scripts: con la IA', () => {
  function motor(respuesta: string, local = false) {
    const conversar = vi.fn<MotorPreparado['conversar']>(async () => ({ texto: respuesta }));
    const m: MotorPreparado = { nombre: 'Proveedor', modelo: 'modelo-x', local, conversar };
    return { m, conversar };
  }
  const RESPUESTA =
    'Aquí está:\n```bash\n#!/usr/bin/env bash\nrm -rf "$HOME/tmp/x"\n```\nBorra una carpeta.';

  it('separa el script de la explicación y avisa de lo delicado', async () => {
    const s = new CrearScripts({ carpetaTrabajo: () => '', compilador: () => null });
    const { m, conversar } = motor(RESPUESTA);
    const r = await s.generarConIa(
      { descripcion: 'Borrar una carpeta temporal', sistema: 'linux', tipo: 'sh', idioma: 'es' },
      { preparar: async () => m },
    );
    expect(r).toMatchObject({
      ok: true,
      contenido: '#!/usr/bin/env bash\nrm -rf "$HOME/tmp/x"\n',
      explicacion: 'Aquí está:\n\nBorra una carpeta.',
      modelo: 'modelo-x',
      local: false,
    });
    expect(r.ok && r.riesgos.map((x) => x.tipo)).toEqual(['borradoRecursivo']);
    const sistema = conversar.mock.calls[0]![1].sistema;
    expect(sistema).toContain('in Spanish');
    expect(sistema).toContain('bash script (.sh)');
  });

  it('a la nube no salen los secretos de la descripción', async () => {
    const s = new CrearScripts({ carpetaTrabajo: () => '', compilador: () => null });
    const clave = 'sk-ant-api03-' + 'A'.repeat(90);
    const nube = motor(RESPUESTA);
    await s.generarConIa(
      { descripcion: `Usar la clave ${clave} para subir`, sistema: 'windows', tipo: 'ps1' },
      { preparar: async () => nube.m },
    );
    expect(nube.conversar.mock.calls[0]![0][0]!.texto).not.toContain(clave);
  });

  it('rechaza lo mal pedido sin llamar a la IA, y una respuesta sin código', async () => {
    const s = new CrearScripts({ carpetaTrabajo: () => '', compilador: () => null });
    const preparar = vi.fn(async () => motor('Sin bloque de código.').m);
    expect(
      await s.generarConIa({ descripcion: 'a', sistema: 'linux', tipo: 'sh' }, { preparar }),
    ).toEqual({ ok: false, motivo: 'descripcion' });
    expect(
      await s.generarConIa(
        { descripcion: 'algo útil', sistema: 'linux', tipo: 'bat' },
        { preparar },
      ),
    ).toEqual({ ok: false, motivo: 'tipo' });
    expect(preparar).not.toHaveBeenCalled();
    expect(
      await s.generarConIa(
        { descripcion: 'algo útil', sistema: 'linux', tipo: 'sh' },
        { preparar },
      ),
    ).toEqual({ ok: false, motivo: 'sinScript' });
    expect(separarRespuestaIa('```\n\n```')).toBeNull();
    expect(instruccionScriptIa('macos', 'command', 'xx')).toContain('in English');
  });
});
