import { mkdtemp, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Rutas } from '../src/rutas';
import {
  AlmacenAcme,
  DIAS_RENOVAR,
  comandoProteccionWindows,
  idDeDominios,
} from '../src/tls/almacen';
import {
  type EjecutarPrograma,
  comandoSidWindows,
  protegerCarpetaPrivada,
  sidDesdeCsv,
} from '../src/plataforma/protegerCarpeta';
import type { CertificadoAcme } from '../src/tls/acme';

/** Almacén en disco de los certificados de Let's Encrypt: clave de cuenta, guardar/leer, renovación. */

// En las pruebas no se ajusta la ACL real del sistema: se inyecta un «proteger» que no hace nada.
const proteger = async (): Promise<void> => {};

const cert = (caducidad: Date): CertificadoAcme => ({
  certPem: '-----BEGIN CERTIFICATE-----\nfalso\n-----END CERTIFICATE-----\n',
  keyPem: '-----BEGIN RSA PRIVATE KEY-----\nfalso\n-----END RSA PRIVATE KEY-----\n',
  caducidad,
});

describe('almacén ACME', () => {
  let base: string;
  let rutas: Rutas;

  beforeEach(async () => {
    base = await mkdtemp(path.join(tmpdir(), 'wc-acme-'));
    rutas = new Rutas(base);
  });
  afterEach(async () => {
    await rm(base, { recursive: true, force: true });
  });

  it('guarda y reutiliza la clave de la cuenta', async () => {
    const a = new AlmacenAcme({ rutas, proteger });
    expect(await a.cargarCuenta()).toBeNull();
    await a.guardarCuenta('CLAVE-CUENTA-PEM');
    expect(await a.cargarCuenta()).toBe('CLAVE-CUENTA-PEM');
  });

  it('guarda el certificado con sus metadatos y lo vuelve a leer', async () => {
    const ahora = () => new Date('2027-01-01T00:00:00Z');
    const a = new AlmacenAcme({ rutas, ahora, proteger });
    const caducidad = new Date('2027-04-01T00:00:00Z');
    const id = await a.guardar(['*.midominio.com', 'midominio.com'], cert(caducidad));
    expect(id).toBe('midominio.com');

    const leido = await a.leer(id);
    expect(leido?.certPem).toContain('BEGIN CERTIFICATE');
    expect(leido?.keyPem).toContain('BEGIN RSA PRIVATE KEY');
    expect(a.existe(['*.midominio.com'])).toBe(true);

    const lista = await a.listar();
    expect(lista).toHaveLength(1);
    expect(lista[0]).toMatchObject({
      id: 'midominio.com',
      dominios: ['*.midominio.com', 'midominio.com'],
    });
    expect(lista[0]!.caducidad.getTime()).toBe(caducidad.getTime());
  });

  it('la clave privada del certificado no es legible por otros (modo 0600)', async () => {
    const a = new AlmacenAcme({ rutas, proteger });
    const id = await a.guardar(['*.midominio.com'], cert(new Date('2027-04-01T00:00:00Z')));
    const modo = (await stat(rutas.acmeKey(id))).mode & 0o777;
    // En Windows los permisos POSIX no aplican; al menos el dueño puede leer y escribir.
    if (process.platform !== 'win32') expect(modo).toBe(0o600);
    else expect(modo & 0o600).toBe(0o600);
  });

  it('marca para renovar los que caducan dentro de la ventana o ya caducaron', async () => {
    const ahora = () => new Date('2027-01-01T00:00:00Z');
    const a = new AlmacenAcme({ rutas, ahora, proteger });
    await a.guardar(['a.com'], cert(new Date('2027-06-01T00:00:00Z'))); // lejos
    await a.guardar(['b.org'], cert(new Date('2027-01-10T00:00:00Z'))); // dentro de 30 días
    await a.guardar(['c.net'], cert(new Date('2026-12-20T00:00:00Z'))); // ya caducó

    const porRenovar = (await a.porRenovar()).map((c) => c.id).sort();
    expect(porRenovar).toEqual(['b.org', 'c.net']);
    const lejano = (await a.listar()).find((c) => c.id === 'a.com')!;
    expect(lejano.renovar).toBe(false);
    expect(lejano.diasRestantes).toBeGreaterThan(DIAS_RENOVAR);
  });

  it('borra un certificado sin tocar la clave de la cuenta', async () => {
    const a = new AlmacenAcme({ rutas, proteger });
    await a.guardarCuenta('CUENTA');
    const id = await a.guardar(['x.dev'], cert(new Date('2027-04-01T00:00:00Z')));
    await a.borrar(id);
    expect(await a.leer(id)).toBeNull();
    expect(a.existe(['x.dev'])).toBe(false);
    expect(await a.cargarCuenta()).toBe('CUENTA');
  });

  it('lista vacía cuando no hay nada', async () => {
    expect(await new AlmacenAcme({ rutas, proteger }).listar()).toEqual([]);
  });

  it('restringe la carpeta del almacén al guardar (ACL del sistema)', async () => {
    const espia = vi.fn(async () => undefined);
    const a = new AlmacenAcme({ rutas, proteger: espia });
    await a.guardar(['midominio.com'], cert(new Date('2027-04-01T00:00:00Z')));
    expect(espia).toHaveBeenCalledWith(rutas.acmeDir());
  });

  describe('comandoProteccionWindows', () => {
    it('usa icacls de System32 por ruta absoluta y concede solo al usuario (por SID) y a SYSTEM', () => {
      const sid = 'S-1-5-21-1111111111-2222222222-3333333333-1001';
      const { exe, args } = comandoProteccionWindows('C:\\datos\\tls\\acme', sid);
      const raiz = process.env['SystemRoot'] ?? 'C:\\Windows';
      expect(exe).toBe(path.join(raiz, 'System32', 'icacls.exe'));
      expect(exe.toLowerCase().endsWith('icacls.exe')).toBe(true);
      expect(args[0]).toBe('C:\\datos\\tls\\acme');
      expect(args).toContain('/inheritance:r');
      expect(args).toContain(`*${sid}:(OI)(CI)F`); // el usuario por su SID, con prefijo *
      expect(args).toContain('*S-1-5-18:(OI)(CI)F'); // SYSTEM
      // No concede a ningún grupo amplio (Usuarios/Everyone/Authenticated Users).
      expect(args.join(' ')).not.toMatch(/Everyone|Todos|\bBU\b|\bAU\b|Users/i);
    });
  });

  describe('comandoSidWindows', () => {
    it('pide el SID con whoami de System32 por ruta absoluta, en CSV sin cabecera', () => {
      const { exe, args } = comandoSidWindows();
      const raiz = process.env['SystemRoot'] ?? 'C:\\Windows';
      expect(exe).toBe(path.join(raiz, 'System32', 'whoami.exe'));
      expect(args).toEqual(['/user', '/fo', 'csv', '/nh']);
    });
  });

  describe('sidDesdeCsv', () => {
    it('extrae el SID de la línea CSV de whoami /user', () => {
      const linea = '"contoso\\ana","S-1-5-21-1111111111-2222222222-3333333333-1001"\r\n';
      expect(sidDesdeCsv(linea)).toBe('S-1-5-21-1111111111-2222222222-3333333333-1001');
    });
    it('devuelve null si no hay SID', () => {
      expect(sidDesdeCsv('"contoso\\ana",""')).toBeNull();
      expect(sidDesdeCsv('')).toBeNull();
    });
  });

  describe('protegerCarpetaPrivada (con fakes, sin tocar ACLs reales)', () => {
    const SID = 'S-1-5-21-9-8-7-1001';
    const sidCsv = `"dominio\\ana","${SID}"\r\n`;

    it('fuera de Windows no ejecuta nada', async () => {
      const ejecutar = vi.fn(async () => ({ stdout: '' }));
      await protegerCarpetaPrivada('C:\\datos\\acme', { plataforma: 'linux', ejecutar });
      expect(ejecutar).not.toHaveBeenCalled();
    });

    it('en Windows obtiene el SID con whoami y luego restringe con icacls', async () => {
      const ejecutar = vi.fn<EjecutarPrograma>(async (exe) => ({
        stdout: exe.toLowerCase().endsWith('whoami.exe') ? sidCsv : '',
      }));
      const avisar = vi.fn();
      await protegerCarpetaPrivada('C:\\datos\\acme', { plataforma: 'win32', ejecutar, avisar });
      expect(ejecutar).toHaveBeenCalledTimes(2);
      const [exeWhoami] = ejecutar.mock.calls[0]!;
      const [exeIcacls, argsIcacls] = ejecutar.mock.calls[1]!;
      expect(exeWhoami.toLowerCase().endsWith('whoami.exe')).toBe(true);
      expect(exeIcacls.toLowerCase().endsWith('icacls.exe')).toBe(true);
      expect(argsIcacls).toContain(`*${SID}:(OI)(CI)F`);
      expect(argsIcacls).toContain('C:\\datos\\acme');
      expect(avisar).not.toHaveBeenCalled();
    });

    it('si no se obtiene el SID, avisa sin rutas y no llama a icacls', async () => {
      const ejecutar = vi.fn(async () => ({ stdout: '"dominio\\ana",""' }));
      const avisar = vi.fn();
      await protegerCarpetaPrivada('C:\\datos\\acme', { plataforma: 'win32', ejecutar, avisar });
      expect(ejecutar).toHaveBeenCalledTimes(1); // solo whoami, no icacls
      expect(avisar).toHaveBeenCalledTimes(1);
      expect(avisar.mock.calls[0]![0]).not.toContain('C:\\datos\\acme');
    });

    it('si icacls falla, avisa sin rutas y no interrumpe', async () => {
      const ejecutar = vi.fn(async (exe: string) => {
        if (exe.toLowerCase().endsWith('whoami.exe')) return { stdout: sidCsv };
        throw new Error('icacls: Acceso denegado');
      });
      const avisar = vi.fn();
      await expect(
        protegerCarpetaPrivada('C:\\datos\\acme', { plataforma: 'win32', ejecutar, avisar }),
      ).resolves.toBeUndefined();
      expect(avisar).toHaveBeenCalledTimes(1);
      expect(avisar.mock.calls[0]![0]).not.toContain('C:\\datos\\acme');
    });
  });

  describe('idDeDominios', () => {
    it('quita el comodín y normaliza', () => {
      expect(idDeDominios(['*.Midominio.COM'])).toBe('midominio.com');
      expect(idDeDominios(['sub.ejemplo.dev', 'otro.dev'])).toBe('sub.ejemplo.dev');
    });
    it('rechaza intentos de salirse de la carpeta', () => {
      expect(() => idDeDominios(['../fuera'])).toThrow();
      expect(() => idDeDominios([''])).toThrow();
    });
  });
});
