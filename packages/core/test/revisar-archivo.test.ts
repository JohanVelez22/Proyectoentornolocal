import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  argsClamscan,
  argsDefender,
  ordenesInstalarClamav,
  rutaClamscan,
  rutaDefender,
} from '../src/plataforma/escanerLocal';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { PlataformaLinux } from '../src/plataforma/linux';
import { PlataformaMac } from '../src/plataforma/mac';
import { interpretarMarca } from '../src/plataforma/marcaOrigen';
import { PlataformaWindows } from '../src/plataforma/win';
import {
  BuscadorPatrones,
  afinarTipo,
  detectarSenales,
  extensionRevisada,
  tipoPorCabecera,
} from '../src/revisarArchivo/analisis';
import {
  categoriaVirusTotal,
  categoriasDe,
  categoriasDeNombre,
  interpretarClamav,
  interpretarDefender,
} from '../src/revisarArchivo/antivirus';
import { RevisarArchivo } from '../src/revisarArchivo/servicio';
import { combinarVeredicto } from '../src/revisarArchivo/veredicto';
import {
  interpretarArchivoVirusTotal,
  urlDeVirusTotal,
  type FetchVirusTotal,
} from '../src/revisarArchivo/virusTotal';
import type { ResultadoVirusTotal } from '../src/revisarArchivo/tipos';

/**
 * «Revisar archivo»: nada real se ejecuta. El antivirus es la plataforma falsa o un ejecutor
 * inyectado, y VirusTotal un `fetch` falso. Los archivos son inventados, en una carpeta temporal.
 */

const temporales: string[] = [];
afterEach(async () => {
  for (const t of temporales.splice(0)) await fs.rm(t, { recursive: true, force: true });
});

async function carpeta(): Promise<string> {
  const d = await fs.mkdtemp(path.join(os.tmpdir(), 'wolfcore-revisar-'));
  temporales.push(d);
  return d;
}

const HASH_A = 'a'.repeat(64);

function respuesta(estado: number, cuerpo: unknown): Response {
  return new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), {
    status: estado,
    headers: { 'content-type': 'application/json' },
  });
}

/** Respuesta de VirusTotal con forma real (recortada). */
function archivoVt(o: {
  malicioso: number;
  sospechoso?: number;
  categorias?: { value: string; count: number }[];
  firma?: Record<string, string>;
}): unknown {
  const resultados: Record<string, unknown> = {};
  for (let i = 0; i < o.malicioso; i++) {
    resultados[`Motor${i}`] = {
      category: 'malicious',
      engine_name: `Motor${i}`,
      result: i === 0 ? 'Trojan.GenericKD.123' : 'Win32/Agent.ABC',
    };
  }
  resultados['Limpio'] = { category: 'undetected', engine_name: 'Limpio', result: null };
  return {
    data: {
      id: HASH_A,
      type: 'file',
      attributes: {
        last_analysis_stats: {
          malicious: o.malicioso,
          suspicious: o.sospechoso ?? 0,
          harmless: 0,
          undetected: 60 - o.malicioso,
          'type-unsupported': 10,
          timeout: 0,
        },
        last_analysis_results: resultados,
        popular_threat_classification: o.categorias
          ? {
              suggested_threat_label: 'trojan.agent/generickd',
              popular_threat_category: o.categorias,
              popular_threat_name: [{ value: 'agent', count: 5 }],
            }
          : undefined,
        meaningful_name: 'factura.exe',
        type_description: 'Win32 EXE',
        first_submission_date: 1_700_000_000,
        last_analysis_date: 1_700_100_000,
        reputation: -12,
        signature_info: o.firma,
      },
    },
  };
}

describe('plataforma: dónde está el antivirus del equipo', () => {
  it('Defender: la versión más nueva de Platform, y si no la de Program Files', () => {
    const existe = (r: string): boolean =>
      [
        'D:\\PD\\Microsoft\\Windows Defender\\Platform\\4.18.24090.11-0\\MpCmdRun.exe',
        'D:\\PD\\Microsoft\\Windows Defender\\Platform\\4.18.23110.3-0\\MpCmdRun.exe',
        'D:\\PF\\Windows Defender\\MpCmdRun.exe',
      ].includes(r);
    const listar = (): string[] => ['4.18.23110.3-0', '4.18.24090.11-0', 'raro', '..'];
    expect(rutaDefender({ ProgramData: 'D:\\PD', ProgramFiles: 'D:\\PF' }, existe, listar)).toBe(
      'D:\\PD\\Microsoft\\Windows Defender\\Platform\\4.18.24090.11-0\\MpCmdRun.exe',
    );
    expect(rutaDefender({ ProgramData: 'D:\\PD', ProgramFiles: 'D:\\PF' }, existe, () => [])).toBe(
      'D:\\PF\\Windows Defender\\MpCmdRun.exe',
    );
    expect(
      rutaDefender(
        {},
        () => false,
        () => [],
      ),
    ).toBeNull();
  });

  it('Defender: una variable UNC o con «..» no elige el ejecutable', () => {
    const vistas: string[] = [];
    rutaDefender(
      { ProgramData: '\\\\servidor\\x', ProgramFiles: 'C:\\a\\..\\b' },
      (r) => {
        vistas.push(r);
        return false;
      },
      (c) => {
        vistas.push(c);
        return [];
      },
    );
    expect(vistas).toEqual([
      'C:\\ProgramData\\Microsoft\\Windows Defender\\Platform',
      'C:\\Program Files\\Windows Defender\\MpCmdRun.exe',
    ]);
  });

  it('argumentos fijos: un archivo, sin reparar; clamscan sin resumen', () => {
    expect(argsDefender('C:\\x\\a b.txt')).toEqual([
      '-Scan',
      '-ScanType',
      '3',
      '-File',
      'C:\\x\\a b.txt',
      '-DisableRemediation',
    ]);
    expect(argsClamscan('/home/u/a.txt')).toEqual(['--no-summary', '/home/u/a.txt']);
  });

  it('clamscan: carpetas del sistema o Homebrew; si no, cómo instalarlo', () => {
    expect(rutaClamscan((r) => r === '/opt/homebrew/bin/clamscan')).toBe(
      '/opt/homebrew/bin/clamscan',
    );
    expect(rutaClamscan(() => false)).toBeNull();
    expect(ordenesInstalarClamav('darwin')).toEqual(['brew install clamav']);
    expect(ordenesInstalarClamav('linux').join(' ')).toMatch(/apt.*dnf/);
  });

  it('Windows ejecuta Defender por ruta absoluta, sin shell y con plazo', async () => {
    const ejecutar = vi.fn(async () => ({ codigo: 0, stdout: 'found no threats.', stderr: '' }));
    const exe = 'C:\\Program Files\\Windows Defender\\MpCmdRun.exe';
    const p = new PlataformaWindows(ejecutar, undefined, {
      entorno: { ProgramFiles: 'C:\\Program Files', ProgramData: 'C:\\ProgramData' },
      existeRuta: (r) => r === exe,
      listarCarpeta: () => [],
    });
    expect(p.escanerLocal()).toEqual({ disponible: true, motor: 'defender', ejecutable: exe });
    const r = await p.escanearConAntivirus('C:\\t\\a.txt');
    expect(r).toMatchObject({ motor: 'defender', codigo: 0 });
    const [cmd, args, opts] = ejecutar.mock.calls[0] as unknown as [
      string,
      string[],
      { timeoutMs: number },
    ];
    expect(cmd).toBe(exe);
    expect(args).toEqual(argsDefender('C:\\t\\a.txt'));
    expect(opts.timeoutMs).toBeGreaterThan(0);
  });

  it('Windows sin Defender: no hay escáner ni se ejecuta nada', async () => {
    const ejecutar = vi.fn();
    const p = new PlataformaWindows(ejecutar, undefined, {
      entorno: {},
      existeRuta: () => false,
      listarCarpeta: () => [],
    });
    expect(p.escanerLocal()).toEqual({ disponible: false, motor: 'defender', instalar: [] });
    expect(await p.escanearConAntivirus('C:\\a.txt')).toBeNull();
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it('Linux y macOS: clamscan si está; si no, órdenes para instalarlo', async () => {
    const ejecutar = vi.fn<
      (
        c: string,
        a: string[],
      ) => Promise<{
        codigo: number;
        stdout: string;
        stderr: string;
      }>
    >(async () => ({ codigo: 1, stdout: '/t/a: X FOUND', stderr: '' }));
    const linux = new PlataformaLinux(ejecutar, { existe: (r) => r === '/usr/bin/clamscan' });
    expect(linux.escanerLocal()).toMatchObject({
      disponible: true,
      ejecutable: '/usr/bin/clamscan',
    });
    expect(await linux.escanearConAntivirus('/t/a')).toMatchObject({ motor: 'clamav', codigo: 1 });
    expect(ejecutar.mock.calls[0]![0]).toBe('/usr/bin/clamscan');
    const mac = new PlataformaMac(ejecutar, { existe: () => false });
    expect(mac.escanerLocal()).toEqual({
      disponible: false,
      motor: 'clamav',
      instalar: ['brew install clamav'],
    });
  });
});

describe('interpretar la salida del antivirus', () => {
  it('Defender limpio (código 0)', () => {
    const s = 'Scan starting...\nScan finished.\nScanning C:\\t\\a.txt found no threats.\n';
    expect(interpretarDefender(0, s)).toEqual({ estado: 'limpio', motor: 'defender' });
  });

  it('Defender con amenaza (código 2): nombre y tipo, nunca la ruta', () => {
    const s = [
      'Scanning C:\\t\\x.exe found 1 threats.',
      '<===========================LIST OF DETECTED THREATS==========================>',
      '----------------------------- Threat information ------------------------------',
      'Threat                  : Trojan:Win32/Wacatac.B!ml',
      'Resources               : 1 total',
      '    file                : C:\\t\\x.exe',
    ].join('\r\n');
    const r = interpretarDefender(2, s);
    expect(r).toEqual({
      estado: 'amenaza',
      motor: 'defender',
      amenazas: ['Trojan:Win32/Wacatac.B!ml'],
      categorias: ['trojan'],
    });
    expect(JSON.stringify(r)).not.toContain('C:\\t');
  });

  it('Defender apagado o con fallo', () => {
    expect(
      interpretarDefender(2, 'CmdTool: Failed with hr = 0x800106BA. Check MpCmdRun.log'),
    ).toMatchObject({ estado: 'noDisponible', motivo: 'desactivado' });
    expect(interpretarDefender(2, 'CmdTool: Failed with hr = 0x80070005')).toEqual({
      estado: 'error',
      motor: 'defender',
      codigo: 2,
    });
  });

  it('ClamAV: limpio, amenaza y error', () => {
    expect(interpretarClamav(0, '/t/a.txt: OK')).toEqual({ estado: 'limpio', motor: 'clamav' });
    expect(interpretarClamav(1, '/t/a.exe: Win.Ransomware.Locky-123 FOUND\n')).toEqual({
      estado: 'amenaza',
      motor: 'clamav',
      amenazas: ['Win.Ransomware.Locky-123'],
      categorias: ['ransomware'],
    });
    expect(interpretarClamav(2, 'ERROR: Can not open file')).toEqual({
      estado: 'error',
      motor: 'clamav',
      codigo: 2,
    });
  });

  it('tipos de amenaza por el nombre', () => {
    expect(categoriasDeNombre('Virus:DOS/EICAR_Test_File')).toEqual(['test']);
    expect(categoriasDeNombre('PUA:Win32/Presenoker')).toEqual(['pua']);
    expect(categoriasDeNombre('HackTool:Win32/Mimikatz')).toContain('hacktool');
    expect(categoriasDeNombre('Trojan:Win32/CoinMiner')).toEqual(['miner', 'trojan']);
    expect(categoriasDeNombre('Adware.Generic')).toEqual(['adware']);
    expect(categoriasDeNombre('Worm:Win32/Ganelp')).toEqual(['worm']);
    expect(categoriasDe(['Algo.Raro'])).toEqual(['other']);
    expect(categoriasDe([])).toEqual([]);
    expect(categoriaVirusTotal('dropper')).toBe('downloader');
    expect(categoriaVirusTotal('ransomware')).toBe('ransomware');
    expect(categoriaVirusTotal('???')).toBe('other');
  });
});

describe('tipo real, señales y marca de descarga', () => {
  it('tipo por los primeros bytes', () => {
    expect(tipoPorCabecera(Buffer.from('MZ\x90\x00', 'latin1'))).toBe('pe');
    expect(tipoPorCabecera(Buffer.from([0x7f, 0x45, 0x4c, 0x46, 2]))).toBe('elf');
    expect(tipoPorCabecera(Buffer.from([0xcf, 0xfa, 0xed, 0xfe]))).toBe('macho');
    expect(tipoPorCabecera(Buffer.from('PK\x03\x04', 'latin1'))).toBe('zip');
    expect(tipoPorCabecera(Buffer.from('%PDF-1.7'))).toBe('pdf');
    expect(tipoPorCabecera(Buffer.from('#!/bin/sh\necho'))).toBe('script');
    expect(tipoPorCabecera(Buffer.from('hola, esto es texto\n'))).toBe('texto');
    expect(tipoPorCabecera(Buffer.from([0x89, 0x50, 0x4e, 0x47]))).toBe('imagen');
    expect(tipoPorCabecera(Buffer.from([1, 2, 0, 3]))).toBe('desconocido');
    expect(afinarTipo('zip', new Set(['contenidoOffice']))).toBe('office');
  });

  it('busca patrones aunque queden partidos entre dos trozos', () => {
    const b = new BuscadorPatrones();
    b.agregar(Buffer.from('xxxxvbaPro', 'latin1'));
    b.agregar(Buffer.from('ject.binyyy', 'latin1'));
    expect(b.hallados.has('vbaZip')).toBe(true);
    expect(b.hallados.has('pdfJs')).toBe(false);
  });

  it('doble extensión, nombre invertido y ejecutable disfrazado', () => {
    const vacio = new Set<never>();
    const s1 = detectarSenales({
      nombre: 'factura.pdf.exe',
      tipo: 'pe',
      hallados: vacio,
      origen: null,
    });
    expect(s1).toContainEqual({ codigo: 'dobleExtension', nivel: 'alta', dato: 'pdf.exe' });
    const rtl = 'foto\u202Egpj.exe';
    const s2 = detectarSenales({ nombre: rtl, tipo: 'pe', hallados: vacio, origen: null });
    expect(s2.map((s) => s.codigo)).toContain('caracterRtl');
    expect(extensionRevisada(rtl)).toBe('exe');
    const s3 = detectarSenales({
      nombre: 'informe.pdf',
      tipo: 'pe',
      hallados: vacio,
      origen: null,
    });
    expect(s3).toContainEqual({ codigo: 'ejecutableDisfrazado', nivel: 'alta', dato: 'pdf' });
    expect(
      detectarSenales({ nombre: 'informe.pdf', tipo: 'pdf', hallados: vacio, origen: null }),
    ).toEqual([]);
  });

  it('script descargado de internet, macros y PDF que ejecuta algo', () => {
    const origen = { zona: 3 as const, sitio: 'descargas.ejemplo.com' };
    expect(
      detectarSenales({ nombre: 'leer.vbs', tipo: 'texto', hallados: new Set(), origen }),
    ).toEqual([{ codigo: 'scriptDescargado', nivel: 'media', dato: 'descargas.ejemplo.com' }]);
    expect(detectarSenales({ nombre: 'a.exe', tipo: 'pe', hallados: new Set(), origen })).toEqual([
      { codigo: 'ejecutableDescargado', nivel: 'info', dato: 'descargas.ejemplo.com' },
    ]);
    expect(
      detectarSenales({
        nombre: 'pedido.docx',
        tipo: 'office',
        hallados: new Set(['vbaZip']),
        origen: null,
      }).map((s) => s.codigo),
    ).toEqual(['macrosOffice']);
    expect(
      detectarSenales({ nombre: 'a.pdf', tipo: 'pdf', hallados: new Set(['pdfJs']), origen: null }),
    ).toEqual([{ codigo: 'pdfActivo', nivel: 'media', dato: '/JavaScript' }]);
    expect(
      detectarSenales({ nombre: 'acceso.lnk', tipo: 'lnk', hallados: new Set(), origen: null }),
    ).toEqual([{ codigo: 'extensionRiesgo', nivel: 'info', dato: 'lnk' }]);
  });

  it('de la marca de descarga solo sale la zona y el nombre del servidor', () => {
    expect(
      interpretarMarca(
        '[ZoneTransfer]\r\nZoneId=3\r\nReferrerUrl=https://x.com/?t=secreto\r\nHostUrl=https://u:p@Descargas.Ejemplo.com/f.exe?token=1\r\n',
      ),
    ).toEqual({ zona: 3, sitio: 'descargas.ejemplo.com' });
    expect(interpretarMarca('[ZoneTransfer]\r\nZoneId=2\r\n')).toEqual({ zona: null, sitio: null });
    expect(interpretarMarca('[ZoneTransfer]\r\nZoneId=3\r\nHostUrl=about:internet\r\n')).toEqual({
      zona: 3,
      sitio: null,
    });
  });
});

describe('VirusTotal: respuestas', () => {
  it('interpreta un archivo malicioso con categorías, familias y firma', () => {
    const d = interpretarArchivoVirusTotal(
      archivoVt({
        malicioso: 12,
        categorias: [
          { value: 'trojan', count: 10 },
          { value: 'dropper', count: 3 },
        ],
        firma: { verified: 'Signed', signers: 'Ejemplo S.A.; DigiCert', product: 'Programa' },
      }),
    )!;
    expect(d.estadisticas).toEqual({
      malicioso: 12,
      sospechoso: 0,
      inofensivo: 0,
      sinDetectar: 48,
      total: 70,
    });
    expect(d.detecciones).toHaveLength(12);
    expect(d.detecciones[0]).toEqual({
      motor: 'Motor0',
      categoria: 'malicious',
      resultado: 'Trojan.GenericKD.123',
    });
    expect(d.categorias).toEqual([
      { categoria: 'trojan', votos: 10 },
      { categoria: 'downloader', votos: 3 },
    ]);
    expect(d.familias).toEqual(['agent']);
    expect(d.etiqueta).toBe('trojan.agent/generickd');
    expect(d.primeraVez).toBe(1_700_000_000_000);
    expect(d.firma).toMatchObject({ verificado: 'Signed', producto: 'Programa' });
    expect(interpretarArchivoVirusTotal({ data: {} })).toBeNull();
  });

  it('solo manda la clave a virustotal.com por https', () => {
    expect(urlDeVirusTotal('https://www.virustotal.com/api/v3/files')).not.toBeNull();
    expect(urlDeVirusTotal('https://bigupload.virustotal.com/_ah/upload/x')).not.toBeNull();
    expect(urlDeVirusTotal('http://www.virustotal.com/api')).toBeNull();
    expect(urlDeVirusTotal('https://virustotal.com.ejemplo.net/x')).toBeNull();
    expect(urlDeVirusTotal('https://u:p@www.virustotal.com/')).toBeNull();
    expect(urlDeVirusTotal(42)).toBeNull();
  });
});

describe('veredicto combinado', () => {
  const vt = (
    malicioso: number,
    extra: Partial<{ sospechoso: number; firma: Record<string, string> }> = {},
  ): ResultadoVirusTotal => ({
    ok: true,
    conocido: true,
    datos: interpretarArchivoVirusTotal(
      archivoVt({
        malicioso,
        categorias: malicioso ? [{ value: 'trojan', count: 3 }] : undefined,
        ...extra,
      }),
    )!,
  });

  it('el antivirus del equipo detecta: malicioso', () => {
    const r = combinarVeredicto({
      antivirus: {
        estado: 'amenaza',
        motor: 'defender',
        amenazas: ['Ransom:Win32/X'],
        categorias: ['ransomware'],
      },
      virusTotal: null,
      senales: [],
    });
    expect(r.veredicto).toBe('malicioso');
    expect(r.categorias).toEqual(['ransomware']);
    expect(r.motivos[0]).toEqual({
      codigo: 'antivirusAmenaza',
      motor: 'defender',
      nombre: 'Ransom:Win32/X',
    });
  });

  it('muchos motores: malicioso; pocos: sospechoso con posible falso positivo', () => {
    expect(combinarVeredicto({ antivirus: null, virusTotal: vt(20), senales: [] }).veredicto).toBe(
      'malicioso',
    );
    const pocos = combinarVeredicto({
      antivirus: { estado: 'limpio', motor: 'defender' },
      virusTotal: vt(2),
      senales: [],
    });
    expect(pocos.veredicto).toBe('sospechoso');
    expect(pocos.motivos.map((m) => m.codigo)).toEqual([
      'antivirusLimpio',
      'vtPocos',
      'posibleFalsoPositivo',
    ]);
    expect(pocos.motivos[1]).toMatchObject({ n: 2, total: 60 });
  });

  it('firmado con muchas detecciones: sigue malicioso pero avisa del posible falso positivo', () => {
    const r = combinarVeredicto({
      antivirus: null,
      virusTotal: vt(6, { firma: { verified: 'Signed', signers: 'Ejemplo S.A.' } }),
      senales: [],
    });
    expect(r.veredicto).toBe('malicioso');
    expect(r.motivos).toContainEqual({ codigo: 'firmado', nombre: 'Ejemplo S.A.' });
    expect(r.motivos.map((m) => m.codigo)).toContain('posibleFalsoPositivo');
  });

  it('limpio, desconocido y señales fuertes', () => {
    expect(combinarVeredicto({ antivirus: null, virusTotal: vt(0), senales: [] }).veredicto).toBe(
      'limpio',
    );
    expect(
      combinarVeredicto({
        antivirus: null,
        virusTotal: { ok: true, conocido: false },
        senales: [],
      }),
    ).toEqual({ veredicto: 'desconocido', motivos: [{ codigo: 'vtDesconocido' }], categorias: [] });
    expect(combinarVeredicto({ antivirus: null, virusTotal: null, senales: [] }).motivos).toEqual([
      { codigo: 'sinComprobar' },
    ]);
    const s = combinarVeredicto({
      antivirus: { estado: 'limpio', motor: 'clamav' },
      virusTotal: null,
      senales: [{ codigo: 'dobleExtension', nivel: 'alta', dato: 'pdf.exe' }],
    });
    expect(s.veredicto).toBe('sospechoso');
    expect(
      combinarVeredicto({
        antivirus: { estado: 'limpio', motor: 'clamav' },
        virusTotal: null,
        senales: [{ codigo: 'macrosOffice', nivel: 'media' }],
      }).veredicto,
    ).toBe('limpio');
  });
});

describe('servicio RevisarArchivo', () => {
  function servicio(o: { fetch?: FetchVirusTotal; plat?: PlataformaFalsa } = {}) {
    const plat = o.plat ?? new PlataformaFalsa();
    const papelera = vi.fn(async () => true);
    const s = new RevisarArchivo({
      escaner: () => plat.escanerLocal(),
      escanear: (a) => plat.escanearConAntivirus(a),
      papelera,
      origen: async () => null,
      fetchImpl: o.fetch ?? (async () => respuesta(404, { error: { code: 'NotFoundError' } })),
      abrirBlob: async () => new Blob(['contenido']),
    });
    return { s, plat, papelera };
  }

  it('prepara: huella, tipo y señales; rechaza carpetas, vacíos y rutas que no existen', async () => {
    const d = await carpeta();
    const f = path.join(d, 'informe.pdf.exe');
    await fs.writeFile(f, 'MZ inventado, no es un programa');
    const { s } = servicio();
    const r = await s.preparar(f);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.archivo.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(r.archivo.tipo).toBe('pe');
    expect(r.archivo.extension).toBe('exe');
    expect(r.archivo.senales.map((x) => x.codigo)).toContain('dobleExtension');
    // La ruta del archivo revisado SÍ va en el resultado a propósito (la persona eligió ese archivo
    // y la interfaz se la muestra con un botón para copiarla, feat d1247e60): es su ruta, no una
    // fuga. Debe ser exactamente la del archivo, sin añadir nada más del entorno.
    expect(r.archivo.ruta).toBe(f);
    expect(r.archivo.nombre).toBe('informe.pdf.exe');
    expect(await s.preparar(d)).toEqual({ ok: false, motivo: 'noEsArchivo' });
    const vacio = path.join(d, 'vacio.txt');
    await fs.writeFile(vacio, '');
    expect(await s.preparar(vacio)).toEqual({ ok: false, motivo: 'vacio' });
    expect(await s.preparar(path.join(d, 'no-existe'))).toEqual({ ok: false, motivo: 'ilegible' });
  });

  it('antivirus del equipo con la plataforma falsa; sin antivirus, cómo instalarlo', async () => {
    const d = await carpeta();
    const f = path.join(d, 'a.txt');
    await fs.writeFile(f, 'texto normal');
    const { s, plat } = servicio();
    const r = await s.preparar(f);
    if (!r.ok) throw new Error('no preparó');
    expect(await s.antivirus(r.archivo.id)).toEqual({
      estado: 'noDisponible',
      motor: 'clamav',
      motivo: 'noInstalado',
      instalar: ['sudo apt install clamav'],
    });
    plat.escanerLocalFalso = { disponible: true, motor: 'defender', ejecutable: 'C:\\falso' };
    plat.salidaEscanerFalsa = { motor: 'defender', codigo: 0, salida: 'found no threats.' };
    expect(await s.antivirus(r.archivo.id)).toEqual({ estado: 'limpio', motor: 'defender' });
    expect(plat.escaneados).toEqual([f]);
    expect(await s.antivirus('otro')).toEqual({ estado: 'caducado' });
    // Si el archivo cambia después de revisarlo, no se analiza otro distinto.
    await fs.writeFile(f, 'otro contenido más largo');
    expect(await s.antivirus(r.archivo.id)).toEqual({ estado: 'cambiado' });
  });

  it('VirusTotal: 200, 404, 401, 429 y sin red; la clave solo va en la cabecera', async () => {
    const d = await carpeta();
    const f = path.join(d, 'a.bin');
    await fs.writeFile(f, 'x');
    const pedidos: { url: string; init: RequestInit }[] = [];
    let estado = 200;
    const fetchImpl: FetchVirusTotal = async (url, init) => {
      pedidos.push({ url, init });
      if (estado === 0) throw new Error('sin red');
      return estado === 200
        ? respuesta(200, archivoVt({ malicioso: 3 }))
        : respuesta(estado, { error: {} });
    };
    const { s } = servicio({ fetch: fetchImpl });
    const r = await s.preparar(f);
    if (!r.ok) throw new Error('no preparó');
    const id = r.archivo.id;
    expect(await s.virusTotal(id, null)).toEqual({ ok: false, motivo: 'sinClave' });
    const ok = await s.virusTotal(id, 'clave-secreta-de-prueba');
    expect(ok).toMatchObject({ ok: true, conocido: true });
    expect(pedidos[0]!.url).toBe(`https://www.virustotal.com/api/v3/files/${r.archivo.sha256}`);
    expect((pedidos[0]!.init.headers as Record<string, string>)['x-apikey']).toBe(
      'clave-secreta-de-prueba',
    );
    expect(pedidos[0]!.init.redirect).toBe('manual');
    expect(JSON.stringify(ok)).not.toContain('clave-secreta');
    estado = 404;
    expect(await s.virusTotal(id, 'k')).toEqual({ ok: true, conocido: false });
    estado = 401;
    expect(await s.virusTotal(id, 'k')).toEqual({ ok: false, motivo: 'claveInvalida' });
    estado = 429;
    expect(await s.virusTotal(id, 'k')).toEqual({ ok: false, motivo: 'cuota' });
    estado = 302;
    expect(await s.virusTotal(id, 'k')).toEqual({ ok: false, motivo: 'respuestaRara' });
    estado = 0;
    expect(await s.virusTotal(id, 'k')).toEqual({ ok: false, motivo: 'sinRed' });
  });

  it('subir exige confirmado === true, usa un nombre genérico y luego consulta el análisis', async () => {
    const d = await carpeta();
    const f = path.join(d, 'nombre-privado.docx');
    await fs.writeFile(f, 'PK\x03\x04 inventado');
    const pedidos: { url: string; init: RequestInit }[] = [];
    const fetchImpl: FetchVirusTotal = async (url, init) => {
      pedidos.push({ url, init });
      if (url.endsWith('/files'))
        return respuesta(200, { data: { type: 'analysis', id: 'YWJjZGVmZ2g=' } });
      return respuesta(200, { data: { attributes: { status: 'completed' } } });
    };
    const { s } = servicio({ fetch: fetchImpl });
    const r = await s.preparar(f);
    if (!r.ok) throw new Error('no preparó');
    expect(await s.subir(r.archivo.id, 'k', 'true')).toEqual({ ok: false, motivo: 'sinConfirmar' });
    expect(await s.subir(r.archivo.id, 'k', 1)).toEqual({ ok: false, motivo: 'sinConfirmar' });
    expect(pedidos).toHaveLength(0);
    const sub = await s.subir(r.archivo.id, 'k', true);
    expect(sub).toEqual({ ok: true, analisis: 'YWJjZGVmZ2g=' });
    const cuerpo = pedidos[0]!.init.body as FormData;
    expect((cuerpo.get('file') as File).name).toBe('muestra.docx');
    expect(await s.analisis('YWJjZGVmZ2g=', 'k')).toEqual({ ok: true, estado: 'terminado' });
    expect(pedidos[1]!.url).toBe('https://www.virustotal.com/api/v3/analyses/YWJjZGVmZ2g%3D');
    expect(await s.analisis('../../x', 'k')).toEqual({ ok: false, motivo: 'argumento' });
  });

  it('papelera: solo con confirmación y nunca un archivo que cambió', async () => {
    const d = await carpeta();
    const f = path.join(d, 'a.txt');
    await fs.writeFile(f, 'x');
    const { s, papelera } = servicio();
    const r = await s.preparar(f);
    if (!r.ok) throw new Error('no preparó');
    expect(await s.aPapelera(r.archivo.id, 'si')).toEqual({ ok: false, motivo: 'sinConfirmar' });
    expect(papelera).not.toHaveBeenCalled();
    expect(await s.aPapelera(r.archivo.id, true)).toEqual({ ok: true });
    expect(papelera).toHaveBeenCalledWith(f);
    expect(await s.aPapelera(r.archivo.id, true)).toEqual({ ok: false, motivo: 'caducado' });
    expect(s.pagina('nada')).toBeNull();
  });
});
