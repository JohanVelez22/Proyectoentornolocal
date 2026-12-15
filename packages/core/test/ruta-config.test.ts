import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { Almacen } from '../src/almacen';
import { vhostApache } from '../src/apache/plantillas';
import { Eventos, type EventosNucleo } from '../src/eventos';
import { generarVhost } from '../src/nginx/plantillas';
import { validarCarpetaNueva } from '../src/proyectos/crear';
import {
  caracterNoAptoParaConfig,
  esRutaAptaParaConfig,
  exigirRutaAptaParaConfig,
} from '../src/rutaConfig';
import { Rutas } from '../src/rutas';
import { GestorSitios } from '../src/sitios/sitios';
import { SitioSchema, type Sitio } from '../src/tipos';
import { carpetaTemporal } from './temporales';

const NO_APTAS: [string, string][] = [
  ['C:\\dev\\$host\\app', '$'],
  ['C:\\dev\\${uri}', '$'],
  ['/srv/a"b', '"'],
  ['/srv/a;b', ';'],
  ['/srv/a{b', '{'],
  ['/srv/a}b', '}'],
  ['/srv/a\nroot /', 'control'],
  ['/srv/a\tb', 'control'],
];

describe('ruta apta para la configuración de un servidor web', () => {
  it('acepta rutas normales de Windows, Linux y macOS', () => {
    for (const r of [
      'C:\\Proyectos\\tienda',
      "C:\\Users\\María José\\Mis sitios (2026)\\l'app #1 & co",
      '/home/ana/sitios/tienda-2.0',
      '/Users/ana/Sites/tienda @home',
    ]) {
      expect(caracterNoAptoParaConfig(r), r).toBeNull();
      expect(esRutaAptaParaConfig(r), r).toBe(true);
    }
  });

  it.each(NO_APTAS)('rechaza %j y dice el carácter', (ruta, caracter) => {
    expect(caracterNoAptoParaConfig(ruta)).toBe(caracter);
    expect(() => exigirRutaAptaParaConfig(ruta)).toThrow(
      expect.objectContaining({ codigo: 'sitios.carpeta_no_apta', datos: { caracter } }),
    );
  });
});

const sitio = (o: Partial<Sitio> = {}): Sitio =>
  SitioSchema.parse({
    id: 'tienda',
    nombre: 'Tienda',
    dominio: 'tienda.test',
    carpeta: 'C:/Proyectos/tienda',
    tipo: 'estatico',
    ...o,
  });
const LOGS = { acceso: 'C:/l/a.log', error: 'C:/l/e.log' };
const noApta = expect.objectContaining({ codigo: 'sitios.carpeta_no_apta' });

describe('la carpeta de un sitio en las plantillas y al guardarlo', () => {
  it.each(NO_APTAS)('Nginx y Apache no generan un vhost con la carpeta %j', (carpeta) => {
    expect(() => generarVhost(sitio({ carpeta }), { puertoNginx: 80, rutasLogs: LOGS })).toThrow(
      noApta,
    );
    expect(() =>
      vhostApache(sitio({ carpeta, servidorWeb: 'apache' }), { puerto: 8581, upstreams: [] }),
    ).toThrow(noApta);
  });

  it('una carpeta normal sigue generando su root', () => {
    expect(generarVhost(sitio(), { puertoNginx: 80, rutasLogs: LOGS })).toContain(
      'root "C:/Proyectos/tienda";',
    );
  });

  it('un sitio no se crea ni se cambia a una carpeta no apta; con otra, sí', async () => {
    const base = await carpetaTemporal('pel-ruta-config-');
    const rutas = new Rutas(path.join(base, 'datos'));
    const buena = path.join(base, 'tienda');
    const mala = path.join(base, 'tienda$host');
    mkdirSync(buena);
    mkdirSync(mala);
    const g = new GestorSitios({
      almacen: new Almacen(rutas),
      rutas,
      nginx: { validar: async () => ({ ok: true, salida: '' }), recargar: async () => undefined },
      estadoNginx: () => 'apagado',
      hosts: { sincronizar: async () => ({ ok: true }) },
      instalador: { instalado: async () => true, instalados: async () => [] },
      eventos: new Eventos<EventosNucleo>(),
    });
    const datos = (carpeta: string): Omit<Sitio, 'id'> =>
      SitioSchema.omit({ id: true }).parse({ ...sitio({ carpeta }) });
    await expect(g.crear(datos(mala))).rejects.toMatchObject({
      codigo: 'sitios.carpeta_no_apta',
      datos: { caracter: '$' },
    });
    expect((await new Almacen(rutas).leer()).sitios).toEqual([]);
    const s = await g.crear(datos(buena));
    await expect(g.editar(s.id, { carpeta: mala })).rejects.toMatchObject({
      codigo: 'sitios.carpeta_no_apta',
    });
    expect((await new Almacen(rutas).leer()).sitios[0]!.carpeta).toBe(buena);
  });

  it('un proyecto nuevo no se crea en una carpeta no apta', async () => {
    const base = await carpetaTemporal('pel-ruta-config-');
    const datos = path.join(base, 'datos');
    await expect(validarCarpetaNueva(path.join(base, 'a$b'), 'a$b', datos)).rejects.toMatchObject({
      codigo: 'sitios.carpeta_no_apta',
    });
    expect(await validarCarpetaNueva(path.join(base, 'p'), 'p', datos)).toEqual({ crear: true });
  });
});
