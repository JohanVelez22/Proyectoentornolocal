import { describe, expect, it } from 'vitest';
import catalogo from '../src/catalogo/catalogo.json';
import { urlIndice, urlOficial } from '../src/catalogo/comun';
import { pedirConSaltos } from '../src/catalogo/red';

/**
 * Los sitios oficiales cambian a veces el servidor que sirve sus descargas. La aplicación corta
 * cualquier salto a un host que no conoce, así que ese cambio deja un programa sin poder instalarse
 * (pasó con MariaDB y pgvector en diciembre de 2026).
 */

function urls(o: unknown): string[] {
  if (typeof o === 'string') return o.startsWith('https://') ? [o] : [];
  if (o === null || typeof o !== 'object') return [];
  return Object.values(o).flatMap(urls);
}

/** Servidor de mentira: `saltos` dice a dónde redirige cada dirección; lo demás responde bien. */
function servidor(saltos: Record<string, string>): typeof fetch {
  return (async (u: unknown) => {
    const destino = saltos[String(u)];
    return destino
      ? new Response(null, { status: 302, headers: { location: destino } })
      : new Response('bien');
  }) as typeof fetch;
}

describe('redirecciones de las descargas oficiales', () => {
  const zip = '/mariadb-11.4.14/winx64-packages/mariadb-11.4.14-winx64.zip';
  const sumas = '/mariadb-11.4.14/winx64-packages/sha256sums.txt';
  const archivo = 'https://archive.mariadb.org';
  const real = 'https://hasky.mariadb.org';

  it('MariaDB: el zip y sus sumas, desde el servidor al que redirige su archivo', async () => {
    for (const [ruta, permitido] of [
      [zip, urlOficial],
      [sumas, urlIndice],
    ] as const) {
      const f = servidor({ [archivo + ruta]: real + ruta });
      const r = await pedirConSaltos(f, archivo + ruta, {}, permitido);
      expect(await r.text()).toBe('bien');
    }
  });

  it('pgvector: el código por etiqueta, y nada más de ese host de GitHub', async () => {
    const origen = 'https://github.com/pgvector/pgvector/archive/refs/tags/v0.8.7.zip';
    const base = 'https://codeload.github.com';
    const ir = (destino: string) =>
      pedirConSaltos(servidor({ [origen]: destino }), origen, {}, urlOficial);
    const r = await ir(`${base}/pgvector/pgvector/zip/refs/tags/v0.8.7`);
    expect(await r.text()).toBe('bien');
    for (const ajeno of ['/otro/pgvector/zip/refs/tags/v0.8.7', '/pgvector/pgvector/zip/main']) {
      await expect(ir(base + ajeno)).rejects.toMatchObject({
        codigo: 'catalogo.redireccion_ajena',
      });
    }
  });

  it.skipIf(process.env.WOLFCORE_PRUEBA_DESCARGAS !== '1')(
    'ninguna descarga del catálogo redirige a un servidor sin autorizar (con red)',
    async () => {
      const ajenas: string[] = [];
      for (const u of new Set(urls(catalogo))) {
        try {
          const r = await pedirConSaltos(
            fetch,
            u,
            { method: 'HEAD', signal: AbortSignal.timeout(30_000) },
            urlOficial,
          );
          if (!r.ok) console.warn(`[descargas-oficiales] ${u}: HTTP ${r.status}`);
        } catch (e) {
          // Un servidor caído un rato no es un fallo nuestro; un salto a otro host, sí.
          if ((e as { codigo?: string }).codigo === 'catalogo.redireccion_ajena') {
            ajenas.push(`${u}: ${(e as Error).message}`);
          } else console.warn(`[descargas-oficiales] ${u}: ${String(e)}`);
        }
      }
      expect(ajenas).toEqual([]);
    },
    600_000,
  );
});
