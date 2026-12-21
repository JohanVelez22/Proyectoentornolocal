import { describe, expect, it } from 'vitest';
import type { EstadoServicio, Sitio } from '../src/shared/api';
import {
  apagadosDe,
  derivarBloques,
  derivarTopologia,
  estadoArista,
  fuenteRegistro,
  puertoFastCgi,
  sitiosDeResaltado,
  type ServicioTopologia,
} from '../src/renderer/utilidades/topologia';

/** Derivación del grafo de la vista «Diagrama» (pura: sin almacenes ni textos). */

type SitioTopo = Parameters<typeof derivarTopologia>[0]['sitios'][number];
function sitio(id: string, extra: Partial<Sitio> = {}): SitioTopo {
  return {
    id,
    nombre: id,
    dominio: `${id}.test`,
    alias: [],
    tipo: 'laravel',
    php: '8.3',
    https: false,
    puertoProxy: null,
    runtimes: {},
    servidorWeb: undefined,
    procesos: [],
    ...extra,
  };
}
function servicio(
  id: string,
  estado: EstadoServicio['estado'],
  puertos: number[],
  version: string | null = null,
): ServicioTopologia {
  return { id, nombre: id === 'nginx' ? 'Nginx' : id, estado, puertos, version };
}
const base = {
  nginx: servicio('nginx', 'encendido', [80], '1.27.3'),
  'php-8.3': servicio('php-8.3', 'encendido', [9830], '8.3.14'),
  'php-8.4': servicio('php-8.4', 'apagado', [9840], '8.4.2'),
  mysql: servicio('mysql', 'encendido', [3306], '8.4.3'),
  mariadb: servicio('mariadb', 'error', [3307], '11.4.4'),
  redis: servicio('redis', 'apagado', [6379], '7.4'),
};

describe('derivarTopologia', () => {
  it('sin proyectos: columnas vacías, sin aristas ni atención', () => {
    const t = derivarTopologia({ sitios: [], servicios: base, usados: {} });
    expect(t).toMatchObject({ grupos: [], web: [], runtimes: [], datos: [], aristas: [] });
    expect(t.atencion).toEqual([]);
    expect(t.puertoHttps).toBeNull();
  });

  it('un sitio Laravel con HTTPS: sitio → Nginx (80 y 443) → PHP 8.3 (:9830) → MySQL', () => {
    const t = derivarTopologia({
      sitios: [sitio('tienda', { https: true })],
      servicios: base,
      usados: { tienda: ['mysql'] },
      puertoHttps: 443,
    });
    expect(t.grupos).toHaveLength(1);
    expect(t.grupos[0]).toMatchObject({ tipo: 'laravel' });
    expect(t.grupos[0]!.sitios[0]).toMatchObject({
      nombre: 'tienda.test',
      https: true,
      estado: 'encendido',
    });
    expect(t.web[0]).toMatchObject({ id: 'web:nginx', puertos: [80, 443], estado: 'encendido' });
    expect(t.runtimes[0]).toMatchObject({
      id: 'php:8.3',
      version: '8.3.14',
      puertos: [9830],
      servicioId: 'php-8.3',
    });
    expect(t.datos[0]).toMatchObject({ id: 'dato:mysql', puertos: [3306], estado: 'encendido' });
    expect(t.cadenas.tienda).toEqual(['sitio:tienda', 'web:nginx', 'php:8.3', 'dato:mysql']);
    expect(t.aristas.map((a) => [a.id, a.estado])).toEqual([
      ['sitio:tienda>web:nginx', 'ok'],
      ['web:nginx>php:8.3', 'ok'],
      ['php:8.3>dato:mysql', 'ok'],
    ]);
  });

  it('varios PHP: un nodo por rama, el más nuevo primero, cada sitio a su rama; los sitios se agrupan por tipo', () => {
    const t = derivarTopologia({
      sitios: [
        sitio('a'),
        sitio('b', { php: '8.4' }),
        sitio('c', { tipo: 'wordpress' }),
        sitio('d', { tipo: 'node', php: null, puertoProxy: 3000, runtimes: { node: '22' } }),
        sitio('e', { tipo: 'estatico', php: null }),
      ],
      servicios: base,
      usados: {},
    });
    expect(t.runtimes.map((n) => n.id)).toEqual(['php:8.4', 'php:8.3', 'rt:node:22']);
    expect(t.runtimes.find((n) => n.id === 'php:8.3')!.sitios.sort()).toEqual(['a', 'c']);
    expect(t.runtimes.find((n) => n.id === 'rt:node:22')).toMatchObject({
      puertos: [3000],
      estado: 'sinEstado',
      runtime: 'node',
    });
    // El estático va de Nginx a ninguna parte; el PHP apagado pone en ámbar su conector.
    expect(t.cadenas.e).toEqual(['sitio:e', 'web:nginx']);
    expect(t.aristas.find((a) => a.id === 'web:nginx>php:8.4')!.estado).toBe('aviso');
    expect(t.grupos.map((g) => [g.tipo, g.sitios.length])).toEqual([
      ['laravel', 2],
      ['estatico', 1],
      ['node', 1],
      ['wordpress', 1],
    ]);
  });

  it('servicio con error: conector rojo y en «Requiere atención»; un conflicto de puerto da aviso', () => {
    const t = derivarTopologia({
      sitios: [sitio('a'), sitio('b')],
      servicios: base,
      usados: { a: ['mariadb'], b: ['mysql', 'redis'] },
      problemas: [{ clave: 'conflicto-mysql-3306' }, { clave: 'puertos' }],
    });
    expect(t.aristas.find((a) => a.hasta === 'dato:mariadb')!.estado).toBe('error');
    expect(t.aristas.find((a) => a.hasta === 'dato:redis')!.estado).toBe('aviso');
    expect(t.atencion.map((n) => [n.id, n.atencion])).toEqual([
      ['dato:mariadb', 'error'],
      ['dato:mysql', 'aviso'],
    ]);
    expect(t.datos.map((n) => n.id)).toEqual(['dato:mysql', 'dato:mariadb', 'dato:redis']);
  });

  it('proyecto sin base: su camino termina en el runtime; un servicio sin instalar sale como tal', () => {
    const t = derivarTopologia({
      sitios: [sitio('a'), sitio('b')],
      servicios: { nginx: base.nginx, 'php-8.3': base['php-8.3'] },
      usados: { b: ['postgresql', 'mailpit'] },
    });
    expect(t.cadenas.a).toEqual(['sitio:a', 'web:nginx', 'php:8.3']);
    expect(t.datos.map((n) => [n.id, n.estado, n.puertos])).toEqual([
      ['dato:postgresql', 'noInstalado', [5432]],
      ['dato:mailpit', 'noInstalado', [1025]],
    ]);
  });

  it('soloSitio: solo la cadena de ese proyecto; Apache va detrás de Nginx', () => {
    const t = derivarTopologia({
      sitios: [sitio('a', { servidorWeb: 'apache' }), sitio('b')],
      servicios: { ...base, apache: servicio('apache', 'encendido', [8081]) },
      usados: { a: ['mysql'], b: ['mariadb'] },
      soloSitio: 'a',
    });
    expect(t.cadenas).toEqual({
      a: ['sitio:a', 'web:nginx', 'web:apache', 'php:8.3', 'dato:mysql'],
    });
    expect(t.atencion).toEqual([]);
  });

  it('Nginx con error y un dominio que falta en hosts', () => {
    const t = derivarTopologia({
      sitios: [sitio('a')],
      servicios: { ...base, nginx: servicio('nginx', 'error', [80]) },
      usados: {},
    });
    expect(t.grupos[0]!.sitios[0]!.estado).toBe('error');
    expect(t.atencion.map((n) => n.id)).toEqual(['web:nginx']);
    const h = derivarTopologia({
      sitios: [sitio('a')],
      servicios: base,
      usados: {},
      hostsPendientes: ['a.test'],
    });
    expect(h.grupos[0]!.sitios[0]!.estado).toBe('aviso');
  });

  it('resaltado: un sitio resalta solo su camino; un nodo, todos los sitios que pasan por él', () => {
    const t = derivarTopologia({
      sitios: [sitio('a'), sitio('b', { php: '8.4' })],
      servicios: base,
      usados: {},
    });
    expect([...sitiosDeResaltado(t, 'sitio:a')]).toEqual(['a']);
    expect([...sitiosDeResaltado(t, 'web:nginx')].sort()).toEqual(['a', 'b']);
    expect([...sitiosDeResaltado(t, null)]).toEqual([]);
  });
});

describe('estado real del camino', () => {
  const de = (nginx: EstadoServicio['estado'], php: EstadoServicio['estado'] = 'encendido') =>
    derivarBloques({
      sitios: [sitio('a')],
      servicios: {
        ...base,
        nginx: servicio('nginx', nginx, [80]),
        'php-8.3': servicio('php-8.3', php, [9830]),
      },
      usados: { a: ['mysql'] },
    })[0]!;

  it('con Nginx apagado ninguna línea sigue viva, aunque PHP y MySQL estén encendidos', () => {
    expect(de('encendido').aristas.map((x) => x.estado)).toEqual(['ok', 'ok']);
    expect(de('apagado').aristas.map((x) => x.estado)).toEqual(['aviso', 'aviso']);
    expect(apagadosDe(de('apagado')).map((n) => n.servicioId)).toEqual(['nginx']);
    // PHP apagado corta desde ahí.
    expect(de('encendido', 'apagado').aristas.map((x) => x.estado)).toEqual(['aviso', 'aviso']);
  });

  it('los procesos del proyecto salen con su estado, y el del proxy es el del runtime', () => {
    const procesos = [
      { id: 'web', nombre: 'Web', comando: ['npm', 'run', 'dev'], puerto: 3000, proxy: true },
      { id: 'cola', nombre: '', comando: ['node', 'cola.js'], puerto: null, proxy: false },
    ] as unknown as Sitio['procesos'];
    const [b] = derivarBloques({
      sitios: [sitio('api', { tipo: 'node', php: null, runtimes: { node: '22' }, procesos })],
      servicios: { ...base, 'proy-api-web': servicio('proy-api-web', 'encendido', [3000]) },
      usados: {},
    });
    expect(b!.runtime).toMatchObject({ estado: 'encendido', servicioId: 'proy-api-web' });
    expect(b!.datos).toMatchObject([
      { nombre: 'node cola.js', logo: 'node', estado: 'apagado', servicioId: 'proy-api-cola' },
    ]);
  });
});

describe('piezas de la topología', () => {
  it('estadoArista, puertoFastCgi y fuenteRegistro', () => {
    expect(estadoArista('error')).toBe('error');
    expect(estadoArista('apagado')).toBe('aviso');
    expect(estadoArista('noInstalado')).toBe('aviso');
    expect(estadoArista('sinEstado')).toBe('ok');
    expect(puertoFastCgi('8.3')).toBe(9830);
    expect(puertoFastCgi('x')).toBeNull();
    expect(fuenteRegistro('nginx')).toBe('nginx');
    expect(fuenteRegistro('php-8.4')).toBe('php:8.4');
    expect(fuenteRegistro('mysql')).toBe('servicio:mysql');
  });
});

describe('derivarBloques (un bloque por sitio)', () => {
  const entrada = (extra: Partial<Parameters<typeof derivarBloques>[0]> = {}) => ({
    sitios: [
      sitio('tienda', { https: true }),
      sitio('blog', { tipo: 'wordpress' }),
      sitio('api', { tipo: 'node', php: null, runtimes: { node: '22' }, puertoProxy: 3000 }),
    ],
    servicios: base,
    usados: { tienda: ['mysql', 'redis'], blog: ['mysql'] } as Record<
      string,
      ('mysql' | 'redis')[]
    >,
    ...extra,
  });

  it('un bloque por sitio, en orden alfabético, cada uno con su propio camino', () => {
    const bloques = derivarBloques(entrada());
    expect(bloques.map((b) => b.id)).toEqual(['api', 'blog', 'tienda']);
    const tienda = bloques.find((b) => b.id === 'tienda')!;
    expect(tienda.sitio.nombre).toBe('tienda.test');
    expect(tienda.web.map((n) => n.id)).toEqual(['web:nginx']);
    expect(tienda.runtime?.id).toBe('php:8.3');
    // Solo los servicios que declara su .env, ni uno más.
    expect(tienda.datos.map((n) => n.servicioId)).toEqual(['mysql', 'redis']);
    expect(tienda.aristas.map((a) => a.id)).toEqual([
      'web:nginx>php:8.3',
      'php:8.3>dato:mysql',
      'php:8.3>dato:redis',
    ]);
    // El puerto HTTPS es solo de los sitios que lo usan.
    expect(tienda.puertoHttps).toBe(443);
    expect(tienda.web[0]!.puertos).toEqual([80, 443]);
    expect(bloques.find((b) => b.id === 'blog')!.web[0]!.puertos).toEqual([80]);
  });

  it('un sitio con MySQL y Redis tiene exactamente esos nodos; uno sin .env, ninguno de datos', () => {
    const bloques = derivarBloques(entrada());
    const api = bloques.find((b) => b.id === 'api')!;
    expect(api.datos).toEqual([]);
    expect(api.runtime).toMatchObject({ logo: 'node', version: '22' });
    expect(api.aristas.map((a) => a.hasta)).toEqual([api.runtime!.id]);
  });

  it('dos sitios que comparten MySQL lo muestran cada uno, marcado como compartido', () => {
    const bloques = derivarBloques(entrada());
    const tienda = bloques.find((b) => b.id === 'tienda')!;
    const blog = bloques.find((b) => b.id === 'blog')!;
    expect(tienda.datos.some((n) => n.id === 'dato:mysql')).toBe(true);
    expect(blog.datos.map((n) => n.id)).toEqual(['dato:mysql']);
    expect(tienda.compartidos).toEqual(['dato:mysql']);
    expect(blog.compartidos).toEqual(['dato:mysql']);
    // Redis es solo de la tienda.
    expect(tienda.compartidos).not.toContain('dato:redis');
  });

  it('el estado de cada conector sale del destino (en marcha, apagado, error)', () => {
    const [tienda] = derivarBloques(
      entrada({ sitios: [sitio('tienda')], usados: { tienda: ['mysql', 'redis', 'mariadb'] } }),
    );
    const estado = (hasta: string) => tienda!.aristas.find((a) => a.hasta === hasta)!.estado;
    expect(estado('dato:mysql')).toBe('ok');
    expect(estado('dato:redis')).toBe('aviso');
    expect(estado('dato:mariadb')).toBe('error');
  });

  it('con soloSitio devuelve solo ese bloque, y lo compartido se cuenta con todos los sitios', () => {
    const bloques = derivarBloques(entrada({ soloSitio: 'blog' }));
    expect(bloques.map((b) => b.id)).toEqual(['blog']);
    expect(bloques[0]!.compartidos).toEqual(['dato:mysql']);
  });

  it('con Apache el camino lleva los dos servidores web', () => {
    const [b] = derivarBloques({
      sitios: [sitio('viejo', { servidorWeb: 'apache' })],
      servicios: { ...base, apache: servicio('apache', 'encendido', [8080], '2.4') },
      usados: {},
    });
    expect(b!.web.map((n) => n.id)).toEqual(['web:nginx', 'web:apache']);
    expect(b!.aristas.map((a) => a.id)).toEqual(['web:nginx>web:apache', 'web:apache>php:8.3']);
  });

  it('sin sitios, sin bloques', () => {
    expect(derivarBloques({ sitios: [], servicios: base, usados: {} })).toEqual([]);
  });
});
