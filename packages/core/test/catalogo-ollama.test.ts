import { describe, expect, it, vi } from 'vitest';
import {
  CatalogoOllama,
  bytesEstimados,
  construirEntradas,
  fusionarFamilias,
  validarFamilias,
  type FamiliaIncluida,
} from '../src/ia/catalogoOllama';
import { FAMILIAS_INCLUIDAS, FECHA_CATALOGO_OLLAMA } from '../src/ia/catalogoOllamaDatos';
import {
  NOMBRE_OLLAMA,
  bytesDeTexto,
  interpretarBiblioteca,
  interpretarEtiquetas,
  textoPlano,
} from '../src/ia/catalogoOllamaWeb';
import { HOSTS_OLLAMA, pedirTextoCatalogo, urlPermitida } from '../src/ia/catalogoRed';

/**
 * Catálogo de Ollama: lectura de ollama.com/library (HTML de terceros), catálogo incluido, mezcla,
 * actualización y todas las barreras de seguridad. NINGUNA prueba toca la red: el `fetch` es falso.
 */
const li = (nombre: string, desc: string, spans: string[], pulls = '1.5M'): string => `
<li class="flex items-baseline border-b py-6">
  <a href="/library/${nombre}" class="group w-full">
    <div title="${nombre}"><h2><span>${nombre}</span></h2>
    <p class="max-w-lg break-words text-neutral-800 text-md">${desc}</p></div>
    <div class="flex flex-wrap space-x-2">
      ${spans.map((s) => `<span class="inline-flex items-center rounded-md px-2">${s}</span>`).join('\n')}
    </div>
    <p><span class="flex items-center"><span >${pulls}</span><span class="hidden sm:flex">&nbsp;Pulls</span></span></p>
  </a>
</li>`;

const HTML_BIBLIOTECA = `<ul>
${li('llama3.2', 'Meta&#39;s Llama 3.2 goes small with 1B and 3B models. ', ['tools', '1b', '3b'], '88.9M')}
${li('nomic-embed-text', 'A high-performing open embedding model.', ['embedding'], '100M')}
${li('qwen3-vl', 'Vision &amp; language.', ['vision', 'tools', 'thinking', '2b', '8b', '235b', 'cloud'], '2.1M')}
${li('gpt-oss-cloud', 'Solo en la nube.', ['cloud'], '1M')}
${li('a', 'a', [], '1K')}
${li('b', 'b', [], '1K')}
${li('c', 'c', [], '1K')}
</ul>`;

const FILA_ETIQUETA = (nombre: string, peso: string, ctx: string): string => `
<div class="group px-4 py-3">
  <span><a href="/library/${nombre}">${nombre}</a>
  <input class="command hidden" value="${nombre}" />
  <button><svg><path d="M1 1"/></svg></button></span>
  <p class="col-span-2">${peso}</p><p class="col-span-2">${ctx}</p><div>Text</div>
</div>`;

describe('interpretarBiblioteca', () => {
  const fam = interpretarBiblioteca(HTML_BIBLIOTECA);

  it('lee nombre, descripción, capacidades, tamaños y descargas', () => {
    const l = fam.find((f) => f.nombre === 'llama3.2')!;
    expect(l).toMatchObject({
      descripcion: "Meta's Llama 3.2 goes small with 1B and 3B models.",
      capacidades: ['tools'],
      tamanos: ['1b', '3b'],
      popularidad: 88_900_000,
      soloNube: false,
    });
    expect(fam.find((f) => f.nombre === 'nomic-embed-text')!.capacidades).toEqual(['embedding']);
    expect(fam.find((f) => f.nombre === 'nomic-embed-text')!.popularidad).toBe(100_000_000);
  });

  it('una familia con variantes en la nube y de tamaño no es «solo nube»; la que solo tiene nube, sí', () => {
    expect(fam.find((f) => f.nombre === 'qwen3-vl')!.soloNube).toBe(false);
    expect(fam.find((f) => f.nombre === 'qwen3-vl')!.tamanos).toEqual(['2b', '8b', '235b']);
    expect(fam.find((f) => f.nombre === 'gpt-oss-cloud')!.soloNube).toBe(true);
  });

  it('descarta nombres malos, HTML inyectado y entidades que forman marcado', () => {
    const malo = `<ul>
${li('..%2Fevil', 'x', ['tools'])}
${li('rm -rf', 'x', ['tools'])}
${li('ok-1', '<script>alert(1)</script><img src=x onerror=alert(2)>Texto &lt;b&gt;bueno&lt;/b&gt;', ['tools'])}
${li('ok-2', 'Con <a href="javascript:alert(3)">enlace</a> y\u0000control', [])}
</ul>`;
    const r = interpretarBiblioteca(malo);
    expect(r.map((f) => f.nombre)).toEqual(['ok-1', 'ok-2']);
    for (const f of r) {
      expect(f.descripcion).not.toMatch(/[<>]/);
      expect(f.descripcion.includes('\u0000')).toBe(false);
    }
    expect(r[0]!.descripcion).toBe('alert(1) Texto b bueno /b');
    expect(r[1]!.descripcion).toBe('Con enlace y control');
  });

  it('una descripción enorme se corta a 200 caracteres', () => {
    const r = interpretarBiblioteca(li('grande', 'x'.repeat(50_000), []));
    expect(r[0]!.descripcion.length).toBeLessThanOrEqual(200);
  });

  it('un nombre repetido solo cuenta una vez y los números raros no rompen nada', () => {
    const r = interpretarBiblioteca(
      li('dup', 'a', [], '9999999999999999999999M') + li('dup', 'b', []),
    );
    expect(r.filter((f) => f.nombre === 'dup')).toHaveLength(1);
  });
});

describe('textoPlano', () => {
  it('quita etiquetas, resuelve entidades y no deja marcado', () => {
    expect(textoPlano('<b>a</b> &amp; &lt;i&gt;b&lt;/i&gt; &#60;script&#62;')).toBe(
      'a & i b /i script',
    );
  });
});

describe('interpretarEtiquetas', () => {
  const html = [
    FILA_ETIQUETA('llama3.2:latest', '2.0GB', '128K'),
    FILA_ETIQUETA('llama3.2:1b', '1.3GB', '128K'),
    FILA_ETIQUETA('llama3.2:3b-instruct-q4_K_M', '2.0GB', '128K'),
    FILA_ETIQUETA('otra:1b', '1GB', '8K'),
    FILA_ETIQUETA('llama3.2:../x', '1GB', '8K'),
    FILA_ETIQUETA('llama3.2:nube', '-', '8K'),
    FILA_ETIQUETA('llama3.2:99b', '999999999TB', '8K'),
  ].join('\n');

  it('solo etiquetas válidas de ESA familia con un peso creíble', () => {
    const r = interpretarEtiquetas(html, 'llama3.2');
    expect(r.map((e) => e.nombre)).toEqual(['latest', '1b', '3b-instruct-q4_k_m']);
    expect(r[1]).toEqual({ nombre: '1b', bytes: 1_300_000_000, contexto: 128_000 });
  });

  it('bytesDeTexto', () => {
    expect(bytesDeTexto('274MB')).toBe(274_000_000);
    expect(bytesDeTexto('1.2 GB')).toBe(1_200_000_000);
    expect(bytesDeTexto('mucho')).toBeNull();
    expect(bytesDeTexto('0GB')).toBeNull();
  });
});

describe('catálogo incluido', () => {
  const entradas = construirEntradas(FAMILIAS_INCLUIDAS);

  it('es completo, tiene fecha y no se pierde nada al validarlo', () => {
    expect(FECHA_CATALOGO_OLLAMA).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(FAMILIAS_INCLUIDAS.length).toBeGreaterThan(150);
    expect(validarFamilias(FAMILIAS_INCLUIDAS)).toHaveLength(FAMILIAS_INCLUIDAS.length);
    expect(entradas.length).toBeGreaterThan(FAMILIAS_INCLUIDAS.length);
  });

  it('todos los nombres cumplen la regla, sin repetir, con peso y capacidades coherentes', () => {
    const vistos = new Set<string>();
    for (const e of entradas) {
      expect(e.nombre, e.nombre).toMatch(NOMBRE_OLLAMA);
      expect(vistos.has(e.nombre), `repetido ${e.nombre}`).toBe(false);
      vistos.add(e.nombre);
      expect(e.descripcion).not.toMatch(/[<>]/);
      if (e.bytes !== null) expect(e.bytes).toBeGreaterThan(0);
      if (e.capacidades.includes('embeddings')) expect(e.categoria).toBe('embeddings');
    }
  });

  it('incluye las familias de siempre con sus capacidades', () => {
    const por = (n: string) => entradas.find((e) => e.nombre === n)!;
    expect(por('nomic-embed-text').capacidades).toEqual(['embeddings']);
    expect(por('llama3.2:3b').capacidades).toContain('herramientas');
    expect(entradas.some((e) => e.nombre.startsWith('qwen3:'))).toBe(true);
    expect(entradas.some((e) => e.capacidades.includes('vision'))).toBe(true);
    expect(entradas.some((e) => e.categoria === 'codigo')).toBe(true);
    expect(entradas.some((e) => e.capacidades.includes('razonamiento'))).toBe(true);
  });
});

describe('fusionarFamilias y bytesEstimados', () => {
  const base: FamiliaIncluida[] = [
    {
      n: 'llama3.2',
      d: 'vieja',
      c: ['tools'],
      p: 1,
      t: [
        ['1b', 1_300_000_000],
        ['3b', 2_000_000_000],
      ],
    },
    { n: 'solo-base', d: 'x', c: [], p: 5, t: [['latest', 1e9]] },
  ];

  it('conserva el peso conocido, estima el nuevo y no pierde las familias que ya no salen', () => {
    const r = fusionarFamilias(base, [
      {
        nombre: 'llama3.2',
        descripcion: 'nueva',
        capacidades: ['tools', 'vision'],
        tamanos: ['1b', '3b', '8b'],
        popularidad: 9,
        soloNube: false,
      },
      {
        nombre: 'nueva',
        descripcion: 'n',
        capacidades: [],
        tamanos: ['7b'],
        popularidad: 3,
        soloNube: false,
      },
      {
        nombre: 'nube',
        descripcion: 'n',
        capacidades: [],
        tamanos: [],
        popularidad: 3,
        soloNube: true,
      },
    ]);
    const l = r.find((f) => f.n === 'llama3.2')!;
    expect(l.d).toBe('nueva');
    expect(l.t).toEqual([
      ['1b', 1_300_000_000],
      ['3b', 2_000_000_000],
      ['8b', 0],
    ]);
    expect(r.some((f) => f.n === 'solo-base')).toBe(true);
    expect(r.some((f) => f.n === 'nube')).toBe(false);
    const e = construirEntradas(r).find((x) => x.nombre === 'llama3.2:8b')!;
    expect(e.estimado).toBe(true);
    expect(e.bytes).toBe(bytesEstimados('8b'));
  });

  it('bytesEstimados entiende b, m, e y mezclas', () => {
    expect(bytesEstimados('8b')).toBe(Math.round(8 * 0.65e9));
    expect(bytesEstimados('270m')).toBe(Math.round(0.27 * 0.65e9));
    expect(bytesEstimados('8x7b')).toBe(Math.round(56 * 0.65e9));
    expect(bytesEstimados('e2b')).toBe(Math.round(2 * 0.65e9));
    expect(bytesEstimados('latest')).toBeNull();
  });
});

function respuesta(texto: string, estado = 200): Response {
  return new Response(texto, { status: estado });
}

function catalogo(
  fetchFalso: (u: string, i: RequestInit) => Promise<Response>,
  archivo: string | null = null,
) {
  const escritos: string[] = [];
  const c = new CatalogoOllama({
    fetch: fetchFalso,
    leerArchivo: async () => archivo,
    escribirArchivo: async (t) => {
      escritos.push(t);
    },
    ahora: () => new Date('2026-12-10T12:00:00Z'),
  });
  return { c, escritos };
}

describe('CatalogoOllama', () => {
  it('sin archivo usa el incluido y dice qué tan viejo es', async () => {
    const { c } = catalogo(vi.fn());
    const e = await c.estado();
    expect(e).toMatchObject({
      origen: 'incluido',
      fecha: FECHA_CATALOGO_OLLAMA,
      archivoDescartado: false,
    });
    expect(e.antiguedadDias).toBeGreaterThanOrEqual(0);
    expect(e.familias).toBe(FAMILIAS_INCLUIDAS.length);
  });

  it('un archivo guardado roto, enorme o con nombres malos se descarta sin romper nada', async () => {
    const f = vi.fn();
    for (const malo of [
      '{no es json',
      JSON.stringify({ version: 2, fecha: '2030-01-01', familias: [] }),
      JSON.stringify({ version: 1, fecha: 'ayer', familias: [] }),
      JSON.stringify({
        version: 1,
        fecha: '2030-01-01',
        familias: [{ n: 'rm -rf /', d: '', c: [], p: 1, t: [['x', 1]] }],
      }),
      'x'.repeat(4 * 1024 * 1024),
    ]) {
      const { c } = catalogo(f, malo);
      const e = await c.estado();
      expect(e.origen).toBe('incluido');
      expect(e.archivoDescartado).toBe(true);
      expect((await c.entradas()).length).toBeGreaterThan(100);
    }
    expect(f).not.toHaveBeenCalled();
  });

  it('un archivo guardado válido y más reciente se usa; uno más viejo que lo incluido, no', async () => {
    const guardado = (fecha: string): string =>
      JSON.stringify({
        version: 1,
        fecha,
        familias: [{ n: 'mia', d: 'x', c: [], p: 1, t: [['latest', 1e9]] }],
      });
    const nuevo = catalogo(vi.fn(), guardado('2030-01-01'));
    expect((await nuevo.c.entradas()).map((e) => e.nombre)).toEqual(['mia']);
    expect((await nuevo.c.estado()).origen).toBe('actualizado');
    const viejo = catalogo(vi.fn(), guardado('2020-01-01'));
    expect((await viejo.c.estado()).origen).toBe('incluido');
  });

  it('actualizar lee solo ollama.com por https, mezcla y guarda', async () => {
    const f = vi.fn(async () => respuesta(HTML_BIBLIOTECA));
    const { c, escritos } = catalogo(f);
    const e = await c.actualizar();
    expect(f).toHaveBeenCalledTimes(1);
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://ollama.com/library?sort=popular');
    expect(init.redirect).toBe('manual');
    expect(init.headers).not.toHaveProperty('authorization');
    expect(e).toMatchObject({ origen: 'actualizado', fecha: '2026-12-10', antiguedadDias: 0 });
    expect(escritos).toHaveLength(1);
    expect(JSON.parse(escritos[0]!).version).toBe(1);
    expect((await c.entradas()).some((x) => x.nombre === 'qwen3-vl:235b')).toBe(true);
  });

  it('si falla (sin red, error HTTP, redirección) lanza el error del catálogo y deja el incluido', async () => {
    for (const f of [
      vi.fn(async () => {
        throw new Error('sin red');
      }),
      vi.fn(async () => respuesta('x', 503)),
      vi.fn(async () => respuesta('', 302)),
    ]) {
      const { c, escritos } = catalogo(f);
      await expect(c.actualizar()).rejects.toMatchObject({ codigo: 'ia.catalogo_sin_red' });
      expect((await c.estado()).origen).toBe('incluido');
      expect(escritos).toHaveLength(0);
    }
  });

  it('una respuesta enorme o sin catálogo reconocible se descarta (ia.catalogo_invalido)', async () => {
    const enorme = catalogo(vi.fn(async () => respuesta('x'.repeat(5 * 1024 * 1024))));
    await expect(enorme.c.actualizar()).rejects.toMatchObject({ codigo: 'ia.catalogo_invalido' });
    const vacio = catalogo(vi.fn(async () => respuesta('<html>otra cosa</html>')));
    await expect(vacio.c.actualizar()).rejects.toMatchObject({ codigo: 'ia.catalogo_invalido' });
    expect((await vacio.c.estado()).origen).toBe('incluido');
    expect(vacio.escritos).toHaveLength(0);
  });

  it('una respuesta maliciosa no mete nombres ni marcado en el catálogo', async () => {
    const malo = `<ul>${li('x;calc', 'x', [])}${li('ok-1', '<script>1</script>Bueno', ['tools', '7b'])}${[
      'a',
      'b',
      'c',
      'd',
    ]
      .map((n) => li(n, n, []))
      .join('')}</ul>`;
    const { c } = catalogo(vi.fn(async () => respuesta(malo)));
    await c.actualizar();
    const e = await c.entradas();
    expect(e.every((x) => NOMBRE_OLLAMA.test(x.nombre))).toBe(true);
    expect(e.every((x) => !/[<>]/.test(x.descripcion))).toBe(true);
  });
});

describe('pedirTextoCatalogo y urlPermitida', () => {
  const o = { hosts: HOSTS_OLLAMA, plazoMs: 1000, maxBytes: 100, accept: 'text/html' };

  it('solo https hacia el host permitido, sin puerto ni credenciales', () => {
    expect(urlPermitida('https://ollama.com/library', HOSTS_OLLAMA)).toBe(true);
    for (const u of [
      'http://ollama.com/library',
      'https://ollama.com.evil.com/library',
      'https://evil.com/?https://ollama.com',
      'https://user:pw@ollama.com/library',
      'https://ollama.com:8443/library',
      'ftp://ollama.com/',
      'no es url',
    ]) {
      expect(urlPermitida(u, HOSTS_OLLAMA), u).toBe(false);
    }
  });

  it('una dirección no permitida no llega a la red', async () => {
    const f = vi.fn();
    await expect(pedirTextoCatalogo(f, 'http://ollama.com/', o)).rejects.toMatchObject({
      codigo: 'ia.catalogo_invalido',
    });
    expect(f).not.toHaveBeenCalled();
  });

  it('corta una respuesta que pasa del tope y respeta el plazo', async () => {
    await expect(
      pedirTextoCatalogo(async () => respuesta('x'.repeat(500)), 'https://ollama.com/a', o),
    ).rejects.toMatchObject({ codigo: 'ia.catalogo_invalido' });
    const colgado = (_u: string, i: RequestInit): Promise<Response> =>
      new Promise((_r, rej) => i.signal!.addEventListener('abort', () => rej(new Error('abort'))));
    await expect(
      pedirTextoCatalogo(colgado, 'https://ollama.com/a', { ...o, plazoMs: 20 }),
    ).rejects.toMatchObject({ codigo: 'ia.catalogo_sin_red' });
  });
});
