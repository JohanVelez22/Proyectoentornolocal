import { describe, expect, it } from 'vitest';
import { ErrorWolf } from '../src/errores';
import { accionDeFrase, extraerAcciones } from '../src/lobo/acciones';
import { esEjecutablePropio } from '../src/doctor/revisiones/puertos';
import { generarVhost, HTML_NO_RESPONDE, PAGINA_NO_RESPONDE } from '../src/nginx/plantillas';
import { pendientesReparacion, repararProyecto, type DepsReparar } from '../src/proyectos/reparar';
import { SitioSchema } from '../src/tipos';

const LISTO = { url: 'http://tienda.test/', bloqueos: [] };

function deps(o: Partial<DepsReparar> = {}): DepsReparar & { llamadas: string[] } {
  const llamadas: string[] = [];
  return {
    llamadas,
    faltantes: async () => [],
    versionParaInstalar: async () => null,
    instalar: async (s, v) => void llamadas.push(`instalar ${s} ${v}`),
    regenerar: async () => void llamadas.push('regenerar'),
    parados: async () => [],
    iniciar: async (id) => void llamadas.push(`iniciar ${id}`),
    procesosParados: async () => [],
    iniciarProceso: async (id) => void llamadas.push(`proceso ${id}`),
    comprobar: async () => LISTO,
    ...o,
  };
}

describe('repararProyecto', () => {
  it('instala lo que falta, regenera, enciende, inicia y vuelve a comprobar, en ese orden', async () => {
    const d = deps({
      faltantes: async () => [{ servicio: 'python', pide: '3.12', nombre: 'Python' }],
      versionParaInstalar: async (_s, pide) => (pide === '3.12' ? '3.12.8' : null),
      parados: async () => [{ id: 'php-8.3', nombre: 'PHP 8.3' }],
      procesosParados: async () => [{ id: 'web', nombre: 'uvicorn' }],
    });
    const r = await repararProyecto(d);
    expect(d.llamadas).toEqual([
      'instalar python 3.12.8',
      'regenerar',
      'iniciar php-8.3',
      'proceso web',
    ]);
    expect(r.pasos.map((p) => [p.accion, p.nombre, p.ok])).toEqual([
      ['instalar', 'Python 3.12.8', true],
      ['configuracion', 'Nginx', true],
      ['encender', 'PHP 8.3', true],
      ['proceso', 'uvicorn', true],
    ]);
    expect(r.comprobacion).toEqual(LISTO);
  });

  it('sin versión con huella no descarga nada; un paso que falla no detiene los demás', async () => {
    const d = deps({
      faltantes: async () => [{ servicio: 'node', pide: '>=99', nombre: 'Node' }],
      parados: async () => [
        { id: 'mysql', nombre: 'MySQL' },
        { id: 'nginx', nombre: 'Nginx' },
      ],
      iniciar: async (id) => {
        if (id === 'mysql') throw new ErrorWolf('servicios.puerto_ocupado', 'ocupado');
      },
    });
    const r = await repararProyecto(d);
    expect(d.llamadas).toEqual(['regenerar']);
    expect(r.pasos[0]).toMatchObject({
      accion: 'instalar',
      ok: false,
      error: { codigo: 'catalogo.version_no_encontrada' },
    });
    expect(r.pasos.find((p) => p.nombre === 'MySQL')).toMatchObject({
      ok: false,
      error: { codigo: 'servicios.puerto_ocupado' },
    });
    expect(r.pasos.find((p) => p.nombre === 'Nginx')?.ok).toBe(true);
  });
});

describe('página propia del 502', () => {
  const o = {
    puertoNginx: 80,
    rutasLogs: { acceso: 'C:\\L\\a.log', error: 'C:\\L\\e.log' },
    paginasError: 'C:\\D\\etc\\nginx\\paginas',
  };
  const sitio = (x: Record<string, unknown>) =>
    SitioSchema.parse({ id: 'a', nombre: 'A', dominio: 'a.test', carpeta: 'C:\\P\\a', ...x });

  it('con PHP o un proxy detrás, el 502/504 enseña la página interna; un estático no la lleva', () => {
    const php = generarVhost(sitio({ tipo: 'laravel', php: '8.3' }), o);
    expect(php).toContain(`error_page 502 504 /${PAGINA_NO_RESPONDE};`);
    expect(php).toContain(
      `location = /${PAGINA_NO_RESPONDE} { internal; root "C:/D/etc/nginx/paginas"; }`,
    );
    const proxy = generarVhost(sitio({ tipo: 'proxy', puertoProxy: 8001 }), o);
    expect(proxy).toContain('error_page 502 504');
    expect(generarVhost(sitio({ tipo: 'estatico' }), o)).not.toContain('error_page 502');
  });

  it('la página se recarga sola y explica cómo reparar', () => {
    expect(HTML_NO_RESPONDE).toContain('http-equiv="refresh"');
    expect(HTML_NO_RESPONDE).toContain('Reparar todo');
  });
});

describe('Zen-Pas: reparar un proyecto', () => {
  const ahora = Date.UTC(2026, 11, 22, 12);
  it('lo entiende de la frase, sin modelo', () => {
    expect(accionDeFrase('Repara tienda.test', ahora, 'UTC')).toEqual({
      tipo: 'reparar',
      dominio: 'tienda.test',
    });
    expect(accionDeFrase('arregla el proyecto Mi-Sitio.test', ahora, 'UTC')).toEqual({
      tipo: 'reparar',
      dominio: 'mi-sitio.test',
    });
    expect(accionDeFrase('fix the site', ahora, 'UTC')).toBeNull();
  });
  it('del modelo solo pasa un dominio válido', () => {
    const ok = extraerAcciones(
      '[[accion:{"tipo":"reparar","dominio":"Tienda.TEST"}]]',
      ahora,
      'UTC',
    );
    expect(ok.acciones).toEqual([{ tipo: 'reparar', dominio: 'tienda.test' }]);
    const mal = extraerAcciones('[[accion:{"tipo":"reparar","dominio":"../etc"}]]', ahora, 'UTC');
    expect(mal.acciones).toEqual([]);
  });
});

describe('Doctor: proceso propio suelto', () => {
  it('reconoce un ejecutable de la carpeta de datos, sin distinguir mayúsculas ni barras', () => {
    expect(
      esEjecutablePropio('C:\\Datos\\WolfCore\\bin\\php\\8.4\\php-cgi.exe', 'c:/datos/wolfcore'),
    ).toBe(true);
    expect(esEjecutablePropio('C:\\Datos\\WolfCoreX\\php-cgi.exe', 'C:\\Datos\\WolfCore')).toBe(
      false,
    );
    expect(esEjecutablePropio('C:\\FlyEnv\\php\\php-cgi.exe', 'C:\\Datos\\WolfCore')).toBe(false);
    expect(esEjecutablePropio('', 'C:\\Datos')).toBe(false);
  });
});

describe('pendientesReparacion', () => {
  it('dice qué arreglaría sin instalar ni encender nada', async () => {
    const d = deps({
      faltantes: async () => [{ servicio: 'python', pide: '3.12', nombre: 'Python' }],
      parados: async () => [{ id: 'postgresql', nombre: 'PostgreSQL' }],
      procesosParados: async () => [{ id: 'web', nombre: 'uvicorn' }],
    });
    expect(await pendientesReparacion(d)).toEqual({
      instalar: ['Python 3.12'],
      encender: ['PostgreSQL'],
      procesos: ['uvicorn'],
    });
    expect(d.llamadas).toEqual([]);
  });

  it('si una consulta falla, las demás siguen y no se inventa nada', async () => {
    const d = deps({
      parados: async () => {
        throw new Error('sin acceso');
      },
      procesosParados: async () => [{ id: 'web', nombre: 'vite' }],
    });
    expect(await pendientesReparacion(d)).toEqual({
      instalar: [],
      encender: [],
      procesos: ['vite'],
    });
  });
});
