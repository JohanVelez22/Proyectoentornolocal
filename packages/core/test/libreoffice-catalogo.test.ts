import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { ejecutableDe, type VersionDisponible } from '../src/catalogo/catalogo';
import { urlEspejoPermitida, urlOficial } from '../src/catalogo/comun';
import { direccionPublica, espejoSeguro } from '../src/catalogo/espejo';
import { extraerMsi, localizarRaiz, type EjecutarMsiexec } from '../src/catalogo/extraerMsi';
import {
  ARCHIVO_LIBREOFFICE_X64,
  fuenteLibreOffice,
  huellaOficialLibreOffice,
  SHA256_LIBREOFFICE_X64,
  VERSION_LIBREOFFICE,
} from '../src/catalogo/fuentes/libreoffice';
import { huellaFuerte } from '../src/catalogo/huellas';
import { Instalador } from '../src/catalogo/instalador';
import { validarIndice } from '../src/catalogo/vivo';
import { Eventos, type EventosNucleo } from '../src/eventos';
import { Rutas } from '../src/rutas';
import { fetchFalso, fixture } from './catalogo-falso';
import { carpetaTemporal } from './temporales';

const PUBLICO = async (): Promise<string[]> => ['93.184.216.34'];
const ctx = {
  f: (() => Promise.reject(new Error('sin red'))) as typeof fetch,
  idCatalogo: 'win-x64' as const,
};
const entrada = async (): Promise<VersionDisponible> => (await fuenteLibreOffice.listar(ctx))[0]!;

describe('catálogo de LibreOffice (G1d): motor opcional con huella oficial', () => {
  it('la huella fijada es la del .sha256 que publica The Document Foundation', () => {
    const oficial = huellaOficialLibreOffice(
      fixture('libreoffice-26.8.3.1.msi.sha256'),
      ARCHIVO_LIBREOFFICE_X64,
    );
    expect(oficial).toBe(SHA256_LIBREOFFICE_X64);
    expect(huellaOficialLibreOffice('', ARCHIVO_LIBREOFFICE_X64)).toBeNull();
    expect(
      huellaOficialLibreOffice(`${'a'.repeat(64)}  otro.msi`, ARCHIVO_LIBREOFFICE_X64),
    ).toBeNull();
  });

  it('una sola entrada: MSI del servidor oficial, SHA-256 fuerte, espejos y sin consultar la red', async () => {
    const v = await fuenteLibreOffice.listar(ctx);
    expect(v).toHaveLength(1);
    const x = v[0]!;
    expect(x.url).toBe(
      `https://downloadarchive.documentfoundation.org/libreoffice/old/${VERSION_LIBREOFFICE}/win/x86_64/${ARCHIVO_LIBREOFFICE_X64}`,
    );
    expect(urlOficial(x.url)).toBe(true);
    expect(x.formato).toBe('msi');
    expect(x.espejos).toBe(true);
    expect(huellaFuerte(x.huella ?? null)).toBe(true);
    expect(validarIndice('libreoffice', v)).toHaveLength(1);
    expect(ejecutableDe('libreoffice')).toBe('program/soffice.exe');
    expect(await fuenteLibreOffice.listar({ ...ctx, idCatalogo: 'linux-x64' as never })).toEqual(
      [],
    );
  });

  it('urlEspejoPermitida: solo https con nombre de host público, sin credenciales ni puerto', () => {
    for (const bien of [
      'https://mirror.ueb.edu.ec/tdf/libreoffice/x.msi',
      'https://espejito.fder.edu.uy/tdf/x.msi',
      'https://ftp.gwdg.de/pub/x.msi',
    ]) {
      expect(urlEspejoPermitida(bien), bien).toBe(true);
    }
    for (const mal of [
      'http://mirror.example.org/x.msi',
      'https://127.0.0.1/x.msi',
      'https://10.0.0.5/x.msi',
      'https://localhost/x.msi',
      'https://[::1]/x.msi',
      'https://servidor.local/x.msi',
      'https://intranet.internal/x.msi',
      'https://mirror.example.org:8443/x.msi',
      'https://usuario:clave@mirror.example.org/x.msi',
      'https://3232235777/x.msi',
      'ftp://mirror.example.org/x.msi',
      'no es una url',
    ]) {
      expect(urlEspejoPermitida(mal), mal).toBe(false);
    }
  });
});

describe('Instalador con el MSI de LibreOffice', () => {
  const MSI = Buffer.from('msi falso de prueba');
  const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex');
  const eventos = new Eventos<EventosNucleo>();
  let rutas: Rutas;
  let llamadas: { ejecutable: string; args: string[] }[];
  beforeEach(async () => {
    rutas = new Rutas(await carpetaTemporal('pel-lo-'));
    await rutas.asegurar();
    llamadas = [];
  });

  /** Doble de msiexec: deja una imagen administrativa falsa (PFiles\LibreOffice\program\soffice.exe). */
  const msiexecFalso: EjecutarMsiexec = async (ejecutable, args) => {
    llamadas.push({ ejecutable, args });
    const destino = /^TARGETDIR="(.+)"$/.exec(args[3]!)![1]!;
    const programa = path.join(destino, 'PFiles', 'LibreOffice', 'program');
    await mkdir(programa, { recursive: true });
    await writeFile(path.join(programa, 'soffice.exe'), 'ejecutable falso');
    await writeFile(path.join(destino, 'copia.msi'), MSI);
    return { codigo: 0, vencio: false };
  };
  const exe = (v: VersionDisponible): string =>
    path.join(rutas.bin('libreoffice', v.version), 'program', 'soffice.exe');
  const conMsi = async (): Promise<VersionDisponible> => ({
    ...(await entrada()),
    sha256: sha(MSI),
    huella: { algoritmo: 'sha256', valor: sha(MSI) },
  });

  it('sin huella: catalogo.sin_huella ANTES de pedir nada, ni con confirmarSinHuella', async () => {
    const v = { ...(await entrada()), sha256: null, huella: null };
    const ff = fetchFalso({ [v.url]: MSI });
    const inst = new Instalador(rutas, eventos, ff.f, { esperasReintentoMs: [] });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.sin_huella' });
    await expect(inst.instalar(v, { confirmarSinHuella: true })).rejects.toMatchObject({
      codigo: 'catalogo.sin_huella',
    });
    expect(ff.pedidas).toEqual([]);
  });

  it('con huella débil (MD5) tampoco: los espejos exigen una huella fuerte', async () => {
    const v = {
      ...(await entrada()),
      sha256: null,
      huella: { algoritmo: 'md5' as const, valor: 'a'.repeat(32) },
    };
    const ff = fetchFalso({ [v.url]: MSI });
    const inst = new Instalador(rutas, eventos, ff.f, { esperasReintentoMs: [] });
    await expect(inst.instalar(v, { confirmarSinHuella: true })).rejects.toBeDefined();
    expect(ff.pedidas).toEqual([]);
  });

  it('sigue la redirección al espejo, verifica la huella, extrae sin instalar y guarda solo el programa', async () => {
    const v = await conMsi();
    const espejo = 'https://mirror.ueb.edu.ec/tdf/libreoffice/lo.msi';
    const ff = fetchFalso({ [v.url]: { ir: espejo }, [espejo]: MSI });
    const msiexec = 'C:\\Windows\\System32\\msiexec.exe';
    const inst = new Instalador(rutas, eventos, ff.f, {
      esperasReintentoMs: [],
      resolverHost: PUBLICO,
      rutaMsiexec: msiexec,

      esAbsolutaMsi: () => true,
      ejecutarMsiexec: msiexecFalso,
    });
    await inst.instalar(v);
    expect(ff.pedidas).toEqual([v.url, espejo]);
    expect(existsSync(exe(v))).toBe(true);
    // La copia del MSI que deja la imagen administrativa no se guarda.
    expect(existsSync(path.join(rutas.bin('libreoffice', v.version), 'copia.msi'))).toBe(false);
    // Una sola llamada a msiexec: ruta absoluta, solo «/a» (extraer), sin interfaz y con rutas entre comillas.
    expect(llamadas).toHaveLength(1);
    expect(llamadas[0]!.ejecutable).toBe(msiexec);
    expect(llamadas[0]!.args.slice(0, 3)).toEqual([
      '/a',
      expect.stringMatching(/^".+\.msi"$/),
      '/qn',
    ]);
    expect(llamadas[0]!.args[3]).toMatch(/^TARGETDIR=".+"$/);
    expect(llamadas[0]!.args).toHaveLength(4);
    expect(await inst.integridadEjecutable('libreoffice', v.version)).toBe('ok');
    // Si alguien cambia soffice.exe después, se detecta antes de lanzarlo.
    await writeFile(exe(v), 'otro programa');
    expect(await inst.integridadEjecutable('libreoffice', v.version, { sinCache: true })).toBe(
      'alterado',
    );
  });

  it('una descarga que no coincide con la huella fijada no se extrae ni se instala', async () => {
    const v = await entrada();
    const espejo = 'https://mirror.ueb.edu.ec/tdf/lo.msi';
    const ff = fetchFalso({
      [v.url]: { ir: espejo },
      [espejo]: Buffer.from('un espejo malicioso'),
    });
    const inst = new Instalador(rutas, eventos, ff.f, {
      esperasReintentoMs: [],
      resolverHost: PUBLICO,

      esAbsolutaMsi: () => true,
      ejecutarMsiexec: msiexecFalso,
    });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.huella_no_coincide' });
    expect(llamadas).toEqual([]);
    expect(existsSync(rutas.bin('libreoffice', v.version))).toBe(false);
  });

  it('una redirección a una IP, a un host interno o por http se corta antes de pedirla', async () => {
    const v = await conMsi();
    for (const destino of [
      'https://127.0.0.1/lo.msi',
      'https://192.168.1.10/lo.msi',
      'https://servidor.local/lo.msi',
      'http://mirror.ueb.edu.ec/lo.msi',
    ]) {
      const ff = fetchFalso({ [v.url]: { ir: destino }, [destino]: MSI });
      const inst = new Instalador(rutas, eventos, ff.f, { esperasReintentoMs: [] });
      await expect(inst.instalar(v), destino).rejects.toMatchObject({
        codigo: 'catalogo.redireccion_ajena',
      });
      expect(ff.pedidas, destino).toEqual([v.url]);
    }
  });

  it('un nombre que resuelve a loopback o a una red privada (nip.io, rebinding) se corta antes de pedirlo', async () => {
    const v = await conMsi();
    const espejo = 'https://127.0.0.1.nip.io/lo.msi';
    for (const dirs of [['127.0.0.1'], ['93.184.216.34', '10.0.0.7'], ['::1'], []]) {
      const ff = fetchFalso({ [v.url]: { ir: espejo }, [espejo]: MSI });
      const inst = new Instalador(rutas, eventos, ff.f, {
        esperasReintentoMs: [],
        resolverHost: async () => dirs,
      });
      await expect(inst.instalar(v), dirs.join()).rejects.toMatchObject({
        codigo: 'catalogo.redireccion_ajena',
      });
      expect(ff.pedidas).toEqual([v.url]);
    }
    const falla = new Instalador(rutas, eventos, fetchFalso({ [v.url]: { ir: espejo } }).f, {
      esperasReintentoMs: [],
      resolverHost: async () => {
        throw new Error('ENOTFOUND');
      },
    });
    await expect(falla.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.redireccion_ajena' });
  });

  it('direccionPublica: rechaza loopback, privadas, link-local, CGNAT, multicast e IPv6 locales', () => {
    for (const mal of [
      '127.0.0.1',
      '10.1.2.3',
      '172.16.0.1',
      '172.31.255.1',
      '192.168.1.1',
      '169.254.1.1',
      '100.64.0.1',
      '100.127.1.1',
      '0.0.0.0',
      '224.0.0.1',
      '198.18.0.1',
      '::1',
      '::',
      'fe80::1',
      'fd00::1',
      'fc00::1',
      '::ffff:127.0.0.1',
      'ff02::1',
      'no-es-ip',
    ]) {
      expect(direccionPublica(mal), mal).toBe(false);
    }
    for (const bien of [
      '93.184.216.34',
      '8.8.8.8',
      '172.32.0.1',
      '100.128.0.1',
      '2606:2800:220:1:248:1893:25c8:1946',
    ]) {
      expect(direccionPublica(bien), bien).toBe(true);
    }
  });

  it('sin la marca de espejos, una redirección a otro host se corta (el resto del catálogo no cambia)', async () => {
    const v = { ...(await conMsi()), espejos: undefined } as VersionDisponible;
    delete (v as { espejos?: boolean }).espejos;
    const espejo = 'https://mirror.ueb.edu.ec/tdf/lo.msi';
    const ff = fetchFalso({ [v.url]: { ir: espejo }, [espejo]: MSI });
    const inst = new Instalador(rutas, eventos, ff.f, { esperasReintentoMs: [] });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.redireccion_ajena' });
    expect(ff.pedidas).toEqual([v.url]);
  });

  it('el tamaño oficial es un tope: lo anunciado o recibido de más aborta la descarga', async () => {
    const grande = Buffer.alloc(100, 1);
    const v = {
      ...(await entrada()),
      bytes: 40,
      sha256: sha(grande),
      huella: { algoritmo: 'sha256' as const, valor: sha(grande) },
    };
    expect((await entrada()).bytes).toBe(376_311_808);
    // Anuncia más de lo debido.
    const ff1 = fetchFalso({
      [v.url]: { cuerpo: grande, encabezados: { 'content-length': '100' } },
    });
    const i1 = new Instalador(rutas, eventos, ff1.f, {
      esperasReintentoMs: [],
      resolverHost: PUBLICO,

      esAbsolutaMsi: () => true,
      ejecutarMsiexec: msiexecFalso,
    });
    await expect(i1.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.respuesta_grande' });
    // No anuncia nada y manda de más.
    const ff2 = fetchFalso({
      [v.url]: () =>
        new Response(
          new ReadableStream({
            start(c) {
              c.enqueue(new Uint8Array(30));
              c.enqueue(new Uint8Array(30));
              c.close();
            },
          }),
        ),
    });
    const i2 = new Instalador(rutas, eventos, ff2.f, {
      esperasReintentoMs: [],
      resolverHost: PUBLICO,

      esAbsolutaMsi: () => true,
      ejecutarMsiexec: msiexecFalso,
    });
    await expect(i2.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.respuesta_grande' });
    expect(llamadas).toEqual([]);
    expect(existsSync(rutas.bin('libreoffice', v.version))).toBe(false);
  });

  it('la instalación se puede cancelar: corta la descarga, no reintenta y no deja nada', async () => {
    const v = await conMsi();
    const ctl = new AbortController();
    const ff = fetchFalso({
      [v.url]: () =>
        new Response(
          new ReadableStream({
            start(c) {
              c.enqueue(new Uint8Array(5));
              ctl.abort();
            },
            pull() {
              return new Promise(() => undefined);
            },
          }),
        ),
    });
    const inst = new Instalador(rutas, eventos, ff.f, {
      esperasReintentoMs: [1, 1, 1],
      resolverHost: PUBLICO,
      esAbsolutaMsi: () => true,
      ejecutarMsiexec: msiexecFalso,
    });
    await expect(inst.instalar(v, { senal: ctl.signal })).rejects.toMatchObject({
      codigo: 'conversor.cancelado',
    });
    expect(ff.pedidas).toHaveLength(1);
    expect(llamadas).toEqual([]);
    expect(existsSync(rutas.bin('libreoffice', v.version))).toBe(false);
  });

  it('si msiexec falla no queda nada instalado', async () => {
    const v = await conMsi();
    const espejo = 'https://mirror.ueb.edu.ec/tdf/lo.msi';
    const ff = fetchFalso({ [v.url]: { ir: espejo }, [espejo]: MSI });
    const inst = new Instalador(rutas, eventos, ff.f, {
      esperasReintentoMs: [],
      resolverHost: PUBLICO,

      esAbsolutaMsi: () => true,
      ejecutarMsiexec: async () => ({ codigo: 1603, vencio: false }),
    });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.extraccion_fallo' });
    expect(existsSync(rutas.bin('libreoffice', v.version))).toBe(false);
  });

  it('desinstalar quita solo su carpeta', async () => {
    const v = await conMsi();
    const espejo = 'https://mirror.ueb.edu.ec/tdf/lo.msi';
    const ff = fetchFalso({ [v.url]: { ir: espejo }, [espejo]: MSI });
    const inst = new Instalador(rutas, eventos, ff.f, {
      esperasReintentoMs: [],
      resolverHost: PUBLICO,

      esAbsolutaMsi: () => true,
      ejecutarMsiexec: msiexecFalso,
    });
    await inst.instalar(v);
    expect(await inst.instalados('libreoffice')).toEqual([v.version]);
    await inst.desinstalar('libreoffice', v.version);
    expect(await inst.instalados('libreoffice')).toEqual([]);
  });
});

describe('espejoSeguro', () => {
  it('exige nombre público y todas las direcciones públicas', async () => {
    expect(await espejoSeguro('https://mirror.ueb.edu.ec/x', PUBLICO)).toBe(true);
    expect(await espejoSeguro('https://127.0.0.1/x', PUBLICO)).toBe(false);
    expect(await espejoSeguro('https://127.0.0.1.nip.io/x', async () => ['127.0.0.1'])).toBe(false);
  });
});

describe('extraerMsi y localizarRaiz', () => {
  it('rechaza rutas con comillas, relativas o con caracteres de control', async () => {
    const ok = 'C:\\Windows\\System32\\msiexec.exe';
    const falso: EjecutarMsiexec = async () => ({ codigo: 0, vencio: false });
    for (const [msi, destino] of [
      ['C:\\a"b.msi', 'C:\\d'],
      ['a.msi', 'C:\\d'],
      ['C:\\a.msi', 'd'],
      ['C:\\a.msi', 'C:\\d&calc'],
      ['C:\\a.msi', 'C:\\d%TEMP%'],
    ]) {
      await expect(
        extraerMsi(ok, msi!, destino!, { ejecutar: falso, esAbsoluta: path.win32.isAbsolute }),
        `${msi} ${destino}`,
      ).rejects.toMatchObject({ codigo: 'catalogo.paquete_invalido' });
    }
  });

  it('el plazo vencido o un código distinto de 0 son errores del catálogo', async () => {
    const args = ['C:\\Windows\\System32\\msiexec.exe', 'C:\\a.msi', 'C:\\d'] as const;
    await expect(
      extraerMsi(...args, {
        ejecutar: async () => ({ codigo: null, vencio: true }),
        esAbsoluta: path.win32.isAbsolute,
      }),
    ).rejects.toMatchObject({ codigo: 'catalogo.extraccion_fallo' });
    await expect(
      extraerMsi(...args, {
        ejecutar: async () => ({ codigo: 1, vencio: false }),
        esAbsoluta: path.win32.isAbsolute,
      }),
    ).rejects.toMatchObject({ codigo: 'catalogo.extraccion_fallo' });
    await expect(
      extraerMsi(...args, {
        esAbsoluta: path.win32.isAbsolute,
        ejecutar: async () => {
          throw new Error('boom');
        },
      }),
    ).rejects.toMatchObject({ codigo: 'catalogo.extraccion_fallo' });
  });

  it('localizarRaiz encuentra la carpeta que tiene program/soffice.exe, sin importar mayúsculas', async () => {
    const dir = await carpetaTemporal('pel-lo-raiz-');
    await mkdir(path.join(dir, 'a', 'b', 'LibreOffice', 'PROGRAM'), { recursive: true });
    await writeFile(path.join(dir, 'a', 'b', 'LibreOffice', 'PROGRAM', 'Soffice.EXE'), 'x');
    await mkdir(path.join(dir, 'otra', 'program'), { recursive: true });
    expect(await localizarRaiz(dir, 'program/soffice.exe')).toBe(
      path.join(dir, 'a', 'b', 'LibreOffice'),
    );
    expect(await localizarRaiz(path.join(dir, 'otra'), 'program/soffice.exe')).toBeNull();
  });
});
