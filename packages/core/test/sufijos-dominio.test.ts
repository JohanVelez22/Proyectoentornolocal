import { readFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import tls from 'node:tls';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  dentroDeRestriccionesCa,
  dominiosExtraDeCa,
  emitirCertificado,
  generarCA,
  huellaSha1,
  normalizarDominiosExtraCa,
  restriccionesDeCa,
  type ParCertificado,
} from '../src/https/ca';
import { GestorHttps } from '../src/https/certificados';
import { dominioDestino } from '../src/importar/importar';
import { Rutas } from '../src/rutas';
import {
  claseSufijo,
  conSufijo,
  normalizarSufijo,
  problemaDominio,
  sinSufijo,
  sufijoDe,
  sufijoPideConfirmacion,
  sufijoValido,
} from '../src/sitios/sufijos';
import { ConfigSchema } from '../src/tipos';
import { carpetaTemporal } from './temporales';

/** Handshake TLS real: la cadena se verifica con las restricciones de nombre de la CA. */
async function conecta(ca: ParCertificado, hoja: ParCertificado): Promise<string | null> {
  const servidor = tls.createServer({ cert: hoja.certPem, key: hoja.keyPem }, (s) => s.end());
  await new Promise<void>((r) => servidor.listen(0, '127.0.0.1', r));
  const { port } = servidor.address() as AddressInfo;
  try {
    return await new Promise<string | null>((resolve) => {
      const c = tls.connect({
        host: '127.0.0.1',
        port,
        ca: [ca.certPem],
        checkServerIdentity: () => undefined,
      });
      c.once('secureConnect', () => {
        c.end();
        resolve(null);
      });
      c.once('error', (e: NodeJS.ErrnoException) => resolve(e.code ?? e.message));
    });
  } finally {
    await new Promise<void>((r) => servidor.close(() => r()));
  }
}

describe('extensiones de dominio', () => {
  it('clasifica las extensiones: reservadas, loopback, mDNS, HSTS y públicas', () => {
    expect(claseSufijo('test')).toBe('reservado');
    expect(claseSufijo('.Example')).toBe('reservado');
    expect(claseSufijo('internal')).toBe('reservado');
    expect(claseSufijo('localhost')).toBe('loopback');
    expect(claseSufijo('local')).toBe('mdns');
    expect(claseSufijo('dev')).toBe('hsts');
    expect(claseSufijo('app')).toBe('hsts');
    expect(claseSufijo('com')).toBe('publico');
    expect(claseSufijo('co')).toBe('publico');
    expect(sufijoPideConfirmacion('local')).toBe(false);
    expect(sufijoPideConfirmacion('dev')).toBe(true);
    expect(sufijoPideConfirmacion('net')).toBe(true);
  });

  it('valida extensiones y dominios con RFC 1123', () => {
    expect(sufijoValido('.local')).toBe(true);
    expect(sufijoValido('mi.local')).toBe(true);
    expect(sufijoValido('123')).toBe(false);
    expect(sufijoValido('-x')).toBe(false);
    expect(sufijoValido('')).toBe(false);
    expect(normalizarSufijo(' .Local. ')).toBe('local');
    expect(problemaDominio('tienda.test')).toBeNull();
    expect(problemaDominio('api.tienda.local')).toBeNull();
    expect(problemaDominio('tienda.localhost')).toBeNull();
    expect(problemaDominio('tienda.com')).toBe('confirmar_publico');
    expect(problemaDominio('tienda.com', { publicoConfirmado: true })).toBeNull();
    expect(problemaDominio('tienda.dev')).toBe('confirmar_publico');
    expect(problemaDominio('localhost')).toBe('reservado_app');
    expect(problemaDominio('tienda')).toBe('sin_sufijo');
    expect(problemaDominio('tienda.123')).toBe('sufijo_numerico');
    expect(problemaDominio('tíenda.test')).toBe('etiqueta');
    expect(problemaDominio('a_b.test')).toBe('etiqueta');
    expect(problemaDominio(`${'a'.repeat(63)}.test`)).toBeNull();
    expect(problemaDominio(`${'a'.repeat(64)}.test`)).toBe('etiqueta');
    expect(problemaDominio(`${'abc.'.repeat(63)}test`)).toBe('largo');
  });

  it('cambia y quita la extensión sin tocar el nombre', () => {
    expect(conSufijo('tienda.test', 'local')).toBe('tienda.local');
    expect(conSufijo('api.tienda.test', '.dev')).toBe('api.tienda.dev');
    expect(conSufijo('tienda.mi.local', 'test', 'mi.local')).toBe('tienda.test');
    expect(sufijoDe('Tienda.LOCAL')).toBe('local');
    expect(sinSufijo('mi-tienda.local')).toBe('mi-tienda');
  });

  it('la extensión por defecto de Ajustes nunca es pública ni inválida', () => {
    expect(ConfigSchema.parse({}).dominios.sufijo).toBe('test');
    expect(ConfigSchema.parse({ dominios: { sufijo: 'local' } }).dominios.sufijo).toBe('local');
    expect(ConfigSchema.parse({ dominios: { sufijo: 'com' } }).dominios.sufijo).toBe('test');
    expect(ConfigSchema.parse({ dominios: { sufijo: 'dev' } }).dominios.sufijo).toBe('test');
    expect(ConfigSchema.parse({ dominios: { sufijo: '../x' } }).dominios.sufijo).toBe('test');
  });
});

describe('CA ampliada a dominios concretos', () => {
  it('solo admite dominios completos, nunca una extensión entera', () => {
    expect(
      normalizarDominiosExtraCa([
        'dev',
        'com',
        'Tienda.Local',
        'api.tienda.local',
        'a.test',
        'x.dev',
      ]),
    ).toEqual(['tienda.local', 'x.dev']);
  });

  it('firma los dominios aprobados y el navegador rechaza los demás', async () => {
    const ca = generarCA(new Date(), ['tienda.local', 'mi-app.dev']);
    expect(restriccionesDeCa(ca.certPem)).toBe('nuestras');
    expect(dominiosExtraDeCa(ca.certPem)).toEqual(['mi-app.dev', 'tienda.local']);
    expect(dentroDeRestriccionesCa('api.tienda.local', ['tienda.local'])).toBe(true);
    expect(dentroDeRestriccionesCa('otra.local', ['tienda.local'])).toBe(false);
    expect(await conecta(ca, emitirCertificado(ca, ['tienda.local', '*.tienda.local']))).toBeNull();
    expect(await conecta(ca, emitirCertificado(ca, ['mi-app.dev']))).toBeNull();
    expect(await conecta(ca, emitirCertificado(ca, ['a.test']))).toBeNull();
    // Un .dev real (o cualquier otro) sigue fuera aunque la CA esté ampliada.
    expect(await conecta(ca, emitirCertificado(ca, ['web.dev']))).not.toBeNull();
    expect(await conecta(ca, emitirCertificado(ca, ['otra.local']))).not.toBeNull();
  });

  it('una CA sin extras sigue siendo «nuestras» y sin dominios extra', () => {
    const ca = generarCA();
    expect(restriccionesDeCa(ca.certPem)).toBe('nuestras');
    expect(dominiosExtraDeCa(ca.certPem)).toEqual([]);
  });

  describe('GestorHttps', () => {
    let rutas: Rutas;
    let instalados: string[];
    const gestor = (): GestorHttps =>
      new GestorHttps({
        rutas,
        plataforma: {
          instalarCertificadoUsuario: async (r) => {
            instalados.push(huellaSha1(readFileSync(r, 'utf8')));
            return { ok: true };
          },
          quitarCertificadoUsuario: async () => ({ ok: true }),
          certificadoInstalado: async () => true,
          duenosDePuertos: async () => new Map(),
          descendientes: async () => new Map(),
        },
      });
    beforeEach(async () => {
      rutas = new Rutas(await carpetaTemporal('pel-sufijos-'));
      instalados = [];
    });

    it('cubre .test siempre y tienda.local solo tras ampliar; la ampliación conserva los extras', async () => {
      const g = gestor();
      await g.instalarCA();
      expect(await g.cubre(['a.test', '*.a.test'])).toBe(true);
      expect(await g.cubre(['tienda.local'])).toBe(false);
      const respaldo = path.join(path.dirname(path.dirname(rutas.caCrt())), 'respaldos');
      let aplicado = 0;
      const r = await g.regenerarCA(respaldo, async () => ++aplicado > 0, ['tienda.local']);
      expect(r).toMatchObject({ ok: true });
      expect(aplicado).toBe(1);
      expect(await g.cubre(['tienda.local', 'api.tienda.local'])).toBe(true);
      expect(await g.dominiosExtraCa()).toEqual(['tienda.local']);
      // Una regeneración sin lista (la del Doctor) no pierde los dominios aprobados.
      expect(await g.regenerarCA(respaldo, async () => true)).toMatchObject({ ok: true });
      expect(await g.dominiosExtraCa()).toEqual(['tienda.local']);
    });
  });
});

describe('dominio de un sitio importado', () => {
  it('uno local se conserva; uno público pasa a la extensión por defecto; uno ocupado a -2', () => {
    const libres = new Set<string>();
    expect(dominioDestino({ dominio: 'tienda.local', carpeta: 'C:/w/tienda' }, libres)).toEqual({
      dominio: 'tienda.local',
      enUso: false,
      cambiado: false,
    });
    expect(dominioDestino({ dominio: 'tienda.com', carpeta: 'C:/w/tienda' }, libres)).toEqual({
      dominio: 'tienda.test',
      enUso: false,
      cambiado: true,
    });
    expect(
      dominioDestino({ dominio: 'tienda.dev', carpeta: 'C:/w/tienda' }, libres, 'localhost'),
    ).toMatchObject({ dominio: 'tienda.localhost', cambiado: true });
    expect(
      dominioDestino({ dominio: 'app.test', carpeta: 'C:/w/app' }, new Set(['app.test'])),
    ).toEqual({ dominio: 'app-2.test', enUso: true, cambiado: true });
    expect(dominioDestino({ dominio: null, carpeta: 'C:/w/Mi Tienda' }, libres, 'local')).toEqual({
      dominio: 'mi-tienda.local',
      enUso: false,
      cambiado: false,
    });
  });
});
