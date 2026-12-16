import { existsSync, readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import forge from 'node-forge';
import { afterEach, describe, expect, it } from 'vitest';
import { GestorHttps } from '../src/https/certificados';
import { generarVhost } from '../src/nginx/plantillas';
import { Nucleo } from '../src/nucleo';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { Rutas } from '../src/rutas';
import {
  dominiosHostsDe,
  nombresServidor,
  previaSubdominios,
  validarSubdominios,
} from '../src/sitios/subdominios';
import { ConfigSchema, SitioSchema, type Sitio } from '../src/tipos';
import { carpetaTemporal } from './temporales';

const sitio = (extra: Partial<Sitio> = {}): Sitio =>
  SitioSchema.parse({
    id: 'tienda',
    nombre: 'Tienda',
    dominio: 'tienda.test',
    carpeta: 'C:/no-existe',
    tipo: 'estatico',
    ...extra,
  });

describe('subdominios de un sitio', () => {
  const s = sitio();
  const otro = sitio({ id: 'api', dominio: 'api.blog.test', alias: ['admin.tienda.test'] });

  it('valida, pasa a minúsculas y acepta el nombre completo', () => {
    expect(
      validarSubdominios({ comodin: true, lista: [' API ', 'panel.tienda.test'] }, s, [s]),
    ).toEqual({
      comodin: true,
      lista: ['api', 'panel'],
    });
  });

  it('rechaza etiquetas con puntos, comodines, guiones al borde, repetidas o de más', () => {
    for (const lista of [['a.b'], ['*'], ['-a'], ['a-'], ['a', 'A'], ['ñu'], Array(51).fill('x')]) {
      expect(() => validarSubdominios({ comodin: true, lista }, s, [s])).toThrowError(
        expect.objectContaining({ codigo: 'sitios.subdominio_invalido' }),
      );
    }
    for (const malo of [
      null,
      [],
      { comodin: 'si', lista: [] },
      { comodin: true },
      { comodin: true, lista: [], x: 1 },
    ]) {
      expect(() => validarSubdominios(malo, s, [s])).toThrow();
    }
  });

  it('un subdominio que ya es dominio o alias de otro sitio se rechaza', () => {
    expect(() =>
      validarSubdominios({ comodin: true, lista: ['admin'] }, s, [s, otro]),
    ).toThrowError(expect.objectContaining({ codigo: 'sitios.subdominio_ocupado' }));
  });

  it('Nginx responde a dominio y comodín; hosts solo lleva los concretos (no admite comodines)', () => {
    const con = {
      ...s,
      alias: ['www.tienda.test'],
      subdominios: { comodin: true, lista: ['api'] },
    };
    expect(nombresServidor(con)).toEqual(['tienda.test', 'www.tienda.test', '*.tienda.test']);
    expect(dominiosHostsDe([con])).toEqual(['tienda.test', 'www.tienda.test', 'api.tienda.test']);
    // Sin comodín la lista no cuenta (Nginx no respondería a esos nombres).
    expect(dominiosHostsDe([{ ...con, subdominios: { comodin: false, lista: ['api'] } }])).toEqual([
      'tienda.test',
      'www.tienda.test',
    ]);
    const vhost = generarVhost(con, {
      puertoNginx: 80,
      rutasLogs: { acceso: 'C:/l/a.log', error: 'C:/l/e.log' },
    });
    expect(vhost).toContain('server_name tienda.test www.tienda.test *.tienda.test;');
    expect(vhost).toContain('listen 127.0.0.1:80;');
  });

  it('la vista previa muestra las líneas exactas de hosts y el SAN (solo con HTTPS)', () => {
    const p = previaSubdominios({ ...s, https: true }, { comodin: true, lista: ['api'] }, [s]);
    expect(p.hostsAgregar).toEqual(['127.0.0.1  api.tienda.test', '::1  api.tienda.test']);
    expect(p.hostsQuitar).toEqual([]);
    expect(p.serverName).toBe('server_name tienda.test *.tienda.test;');
    expect(p.certificado).toEqual(['tienda.test', '*.tienda.test']);
    expect(p.tocaHosts).toBe(true);
    // Solo el comodín, sin concretos: no hay que tocar hosts.
    expect(previaSubdominios(s, { comodin: true, lista: [] }, [s]).tocaHosts).toBe(false);
    const quitar = previaSubdominios(
      { ...s, subdominios: { comodin: true, lista: ['api'] } },
      { comodin: false, lista: ['api'] },
      [s],
    );
    expect(quitar.hostsQuitar).toEqual(['127.0.0.1  api.tienda.test', '::1  api.tienda.test']);
  });
});

describe('certificado con comodín', () => {
  it('el SAN lleva dominio y *.dominio, y se renueva al cambiar los subdominios', async () => {
    const dir = await carpetaTemporal('pel-sub-https-');
    const rutas = new Rutas(dir);
    // Plataforma de mentira: nunca toca el almacén de certificados real.
    const https = new GestorHttps({ rutas, plataforma: {} as never });
    const san = (pem: string) =>
      (
        forge.pki.certificateFromPem(pem).getExtension('subjectAltName') as {
          altNames: { value: string }[];
        }
      ).altNames.map((a) => a.value);
    const { crt } = await https.asegurarCertificado({
      id: 'tienda',
      dominio: 'tienda.test',
      alias: [],
    });
    expect(san(readFileSync(crt, 'utf8'))).toEqual(['tienda.test']);
    await https.asegurarCertificado({
      id: 'tienda',
      dominio: 'tienda.test',
      alias: [],
      subdominios: { comodin: true, lista: ['api'] },
    });
    expect(san(readFileSync(crt, 'utf8'))).toEqual(['tienda.test', '*.tienda.test']);
  });
});

let nucleo: Nucleo | null = null;
afterEach(async () => {
  await nucleo?.cerrar({ detenerServicios: false }).catch(() => undefined);
  nucleo = null;
});

describe('Nucleo.subdominiosSitio', () => {
  async function crear() {
    const dir = await carpetaTemporal('pel-sub-nuc-');
    const base = path.join(dir, 'datos');
    const carpeta = path.join(dir, 'tienda');
    await mkdir(base, { recursive: true });
    await mkdir(carpeta, { recursive: true });
    const cfg = ConfigSchema.parse({
      sitios: [
        SitioSchema.parse({
          id: 'tienda',
          nombre: 'Tienda',
          dominio: 'tienda.test',
          carpeta,
          tipo: 'estatico',
        }),
      ],
    });
    await writeFile(path.join(base, 'config.json'), JSON.stringify(cfg, null, 2));
    // Hosts de mentira dentro de la carpeta temporal: nunca el real.
    const hosts = path.join(dir, 'hosts-falso');
    nucleo = await Nucleo.crear({
      barrerHuerfanos: false,
      base,
      plataforma: new PlataformaFalsa({ carpetaDatos: dir, carpetaInicio: dir, rutaHosts: hosts }),
      sonda: async () => false,
      fetch: (async () => new Response('{}')) as typeof fetch,
      retrasoNovedadesMs: 60_000,
    });
    return { n: nucleo, hosts };
  }

  it('sin confirmación no guarda nada si cambia hosts; con ella escribe las líneas concretas', async () => {
    const { n, hosts } = await crear();
    const datos = { comodin: true, lista: ['api'] };
    const previa = await n.previaSubdominiosSitio('tienda', datos);
    expect(previa.hostsAgregar).toContain('127.0.0.1  api.tienda.test');

    await expect(n.subdominiosSitio('tienda', datos, 'true', previa.huella)).rejects.toMatchObject({
      codigo: 'sitios.subdominios_sin_confirmar',
    });
    expect((await n.config.leer()).sitios[0]!.subdominios).toBeUndefined();
    // B1: otros datos (o lo mismo con otra huella) que los de la vista previa no se guardan.
    await expect(
      n.subdominiosSitio('tienda', { comodin: true, lista: ['otro'] }, true, previa.huella),
    ).rejects.toMatchObject({ codigo: 'sitios.subdominios_cambiaron' });
    await expect(n.subdominiosSitio('tienda', datos, true, 'f'.repeat(64))).rejects.toMatchObject({
      codigo: 'sitios.subdominios_cambiaron',
    });
    expect((await n.config.leer()).sitios[0]!.subdominios).toBeUndefined();
    const r = await n.subdominiosSitio('tienda', datos, true, previa.huella);
    expect(r.sitio.subdominios).toEqual(datos);
    expect(existsSync(hosts)).toBe(true);
    const texto = readFileSync(hosts, 'utf8');
    expect(texto).toContain('127.0.0.1  api.tienda.test');
    expect(texto).not.toContain('*.tienda.test');
  });

  it('solo el comodín (sin concretos) no pide confirmación; guardar el sitio no lo borra', async () => {
    const { n } = await crear();
    const solo = { comodin: true, lista: [] };
    const p = await n.previaSubdominiosSitio('tienda', solo);
    await n.subdominiosSitio('tienda', solo, false, p.huella);
    const { id: _id, ...resto } = (await n.config.leer()).sitios[0]!;
    void _id;
    await n.guardarSitio(
      { ...resto, nota: 'x', subdominios: { comodin: false, lista: [] } },
      'tienda',
    );
    expect((await n.config.leer()).sitios[0]!.subdominios).toEqual({ comodin: true, lista: [] });
  });
});
