import { mkdtemp, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Rutas } from '../src/rutas';
import { AlmacenAcme, DIAS_RENOVAR, idDeDominios } from '../src/tls/almacen';
import type { CertificadoAcme } from '../src/tls/acme';

/** Almacén en disco de los certificados de Let's Encrypt: clave de cuenta, guardar/leer, renovación. */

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
    const a = new AlmacenAcme({ rutas });
    expect(await a.cargarCuenta()).toBeNull();
    await a.guardarCuenta('CLAVE-CUENTA-PEM');
    expect(await a.cargarCuenta()).toBe('CLAVE-CUENTA-PEM');
  });

  it('guarda el certificado con sus metadatos y lo vuelve a leer', async () => {
    const ahora = () => new Date('2027-01-01T00:00:00Z');
    const a = new AlmacenAcme({ rutas, ahora });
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
    const a = new AlmacenAcme({ rutas });
    const id = await a.guardar(['*.midominio.com'], cert(new Date('2027-04-01T00:00:00Z')));
    const modo = (await stat(rutas.acmeKey(id))).mode & 0o777;
    // En Windows los permisos POSIX no aplican; al menos el dueño puede leer y escribir.
    if (process.platform !== 'win32') expect(modo).toBe(0o600);
    else expect(modo & 0o600).toBe(0o600);
  });

  it('marca para renovar los que caducan dentro de la ventana o ya caducaron', async () => {
    const ahora = () => new Date('2027-01-01T00:00:00Z');
    const a = new AlmacenAcme({ rutas, ahora });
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
    const a = new AlmacenAcme({ rutas });
    await a.guardarCuenta('CUENTA');
    const id = await a.guardar(['x.dev'], cert(new Date('2027-04-01T00:00:00Z')));
    await a.borrar(id);
    expect(await a.leer(id)).toBeNull();
    expect(a.existe(['x.dev'])).toBe(false);
    expect(await a.cargarCuenta()).toBe('CUENTA');
  });

  it('lista vacía cuando no hay nada', async () => {
    expect(await new AlmacenAcme({ rutas }).listar()).toEqual([]);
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
