import JSZip from 'jszip';
import { describe, expect, it, vi } from 'vitest';
import {
  GUIAS_EXPORTABLES,
  MAX_MARKDOWN_GUIA,
  PIE_PDF_GUIA,
  exportarGuia,
  generarDocumentoGuia,
  nombreSugeridoGuia,
  type DepsExportarGuia,
} from '../src/main/guiasExportar';
import { diccionarios } from '../src/renderer/i18n';
import {
  bloqueCodigo,
  markdownGit,
  markdownHttp,
  markdownTuneles,
  sinVideos,
} from '../src/renderer/utilidades/guiasExportar';
import { aplicarPosiciones, recordarVista } from '../src/renderer/utilidades/vistaDiagrama';

/**
 * Exportar las guías de Herramientas (HTTP, túneles, Git) a PDF o Word: el Markdown se compone en la
 * ventana con el texto de la guía en su idioma y el proceso principal genera el documento. Se
 * genera de verdad (HTML del PDF y .docx); Electron (imprimir, «Guardar como») se sustituye.
 */
const es = diccionarios.es.guias;
const en = diccionarios.en.guias;
const textosHttp = (g: typeof es) => ({ ...g.http, titulo: g.exportar.tituloHttp });
const textosGit = (g: typeof es) => ({ ...g.git, titulo: g.exportar.tituloGit });

describe('Markdown de las guías (ventana)', () => {
  it('HTTP: todos los códigos y métodos con causas, solución y ejemplo, en el idioma pedido', () => {
    const md = markdownHttp('es', textosHttp(es));
    expect(md).toContain(`# ${es.exportar.tituloHttp}`);
    expect(md).toContain('#### 404 ');
    expect(md).toContain(`**${es.http.causas}**`);
    expect(md).toContain(`**${es.http.solucion}**`);
    expect(md).toContain('### GET');
    expect(md).toContain(es.http.familias['4xx']);
    // Sin traducción cae al inglés: el documento nunca queda vacío.
    expect(markdownHttp('tr', textosHttp(en)).length).toBeGreaterThan(5000);
  });

  it('Git: todos los grupos y sus temas, con la advertencia de GitHub', () => {
    const md = markdownGit('es', textosGit(es));
    expect(md).toContain(`# ${es.exportar.tituloGit}`);
    for (const g of Object.values(es.git.grupos)) expect(md).toContain(`## ${g}`);
    expect(md).toContain(`> ${es.git.avisoGithub}`);
    expect(md).toContain('```');
  });

  it('túneles: la guía sin vídeos y las órdenes de cada herramienta', () => {
    const md = markdownTuneles('es', es.tunelesManuales);
    expect(md).not.toContain('[[video:');
    expect(md).toContain(`## ${es.tunelesManuales.titulo}`);
    for (const h of ['cloudflared', 'ngrok', 'Expose', 'Tailscale']) {
      expect(md).toContain(`### ${h}`);
    }
    expect(md).toContain('ngrok tcp 127.0.0.1:2121');
    expect(md).toContain(es.tunelesManuales.carpetaAviso);
  });

  it('el bloque de código usa una valla más larga que las del propio texto', () => {
    expect(bloqueCodigo('ls\n')).toBe('```\nls\n```');
    const b = bloqueCodigo('x\n```\ny');
    expect(b.startsWith('````\n')).toBe(true);
    expect(b.endsWith('\n````')).toBe(true);
  });

  it('sinVideos quita solo las líneas de vídeo', () => {
    expect(sinVideos('a\n\n[[video:x.webm]]\n\nb')).toBe('a\n\nb');
    expect(sinVideos('texto [[video:x.webm]] en línea')).toContain('[[video:x.webm]]');
  });
});

function deps(extra: Partial<DepsExportarGuia> = {}): DepsExportarGuia & {
  escritos: { ruta: string; datos: Uint8Array }[];
} {
  const escritos: { ruta: string; datos: Uint8Array }[] = [];
  return {
    version: '1.2.3',
    ahora: () => new Date('2026-12-08T10:00:00Z'),
    imprimirPdf: vi.fn(async () => new Uint8Array([37, 80, 68, 70])),
    guardarArchivo: vi.fn(async (nombre: string) => `C:\\salida\\${nombre}`),
    escribir: async (ruta, datos) => {
      escritos.push({ ruta, datos });
    },
    escritos,
    ...extra,
  };
}

describe('exportarGuia (proceso principal)', () => {
  it('la lista de guías es cerrada y el nombre sugerido lleva la extensión', () => {
    expect([...GUIAS_EXPORTABLES]).toEqual(['http', 'tuneles', 'git']);
    expect(nombreSugeridoGuia('http', 'pdf')).toBe('WolfCore Dev - Guía HTTP.pdf');
    expect(nombreSugeridoGuia('git', 'docx')).toBe('WolfCore Dev - Guía de Git y GitHub.docx');
  });

  it('PDF: pide «Guardar como», imprime el HTML de la guía con su pie y escribe en la ruta elegida', async () => {
    const d = deps();
    const r = await exportarGuia(d, {
      guia: 'http',
      markdown: `# Guía HTTP\n\n## Códigos\n\nTexto <script>alert(1)</script> y [web](https://ejemplo.org).`,
      formato: 'pdf',
    });
    expect(r).toEqual({ ruta: 'C:\\salida\\WolfCore Dev - Guía HTTP.pdf' });
    expect(d.guardarArchivo).toHaveBeenCalledWith('WolfCore Dev - Guía HTTP.pdf', ['pdf']);
    const [html, pie] = vi.mocked(d.imprimirPdf).mock.calls[0]!;
    expect(pie).toBe(PIE_PDF_GUIA);
    expect(html).toContain('Guía de WolfCore Dev');
    expect(html).not.toContain('<script>');
    expect(html).toContain('https://ejemplo.org');
    expect(d.escritos).toHaveLength(1);
  });

  it('Word: genera un .docx válido con el rótulo de la guía', async () => {
    const d = deps();
    const r = await exportarGuia(d, {
      guia: 'git',
      markdown: '# Git\n\n## Ramas\n\n```\ngit switch -c nueva\n```\n\n- uno\n- dos',
      formato: 'docx',
    });
    expect(r?.ruta.endsWith('.docx')).toBe(true);
    const zip = await JSZip.loadAsync(d.escritos[0]!.datos);
    const doc = await zip.file('word/document.xml')!.async('string');
    expect(doc).toContain('git switch -c nueva');
    expect(doc).toContain('Guía de WolfCore Dev');
    expect(doc).not.toContain('Manual de usuario');
  });

  it('añade la extensión si el usuario la quitó y no escribe nada si cancela', async () => {
    const sinExt = deps({ guardarArchivo: vi.fn(async () => 'C:\\salida\\mi guia') });
    const r = await exportarGuia(sinExt, {
      guia: 'tuneles',
      markdown: '# T\n\ntexto',
      formato: 'pdf',
    });
    expect(r?.ruta).toBe('C:\\salida\\mi guia.pdf');
    const cancela = deps({ guardarArchivo: vi.fn(async () => null) });
    expect(
      await exportarGuia(cancela, { guia: 'http', markdown: '# T\n\ntexto', formato: 'pdf' }),
    ).toBeNull();
    expect(cancela.escritos).toHaveLength(0);
    expect(cancela.imprimirPdf).not.toHaveBeenCalled();
  });

  it('rechaza guía, formato, contenido vacío o demasiado largo antes de abrir el diálogo', async () => {
    const d = deps();
    const base = { guia: 'http', markdown: '# T\n\ntexto', formato: 'pdf' } as const;
    await expect(exportarGuia(d, { ...base, guia: 'otra' as never })).rejects.toThrow();
    await expect(exportarGuia(d, { ...base, formato: 'exe' as never })).rejects.toThrow();
    await expect(exportarGuia(d, { ...base, markdown: '   ' })).rejects.toThrow();
    await expect(
      exportarGuia(d, { ...base, markdown: 'x'.repeat(MAX_MARKDOWN_GUIA + 1) }),
    ).rejects.toThrow();
    expect(d.guardarArchivo).not.toHaveBeenCalled();
  });

  it('un fallo al escribir se propaga (no se da por exportado)', async () => {
    const d = deps({
      escribir: async () => {
        throw new Error('disco lleno');
      },
    });
    await expect(
      exportarGuia(d, { guia: 'http', markdown: '# T\n\ntexto', formato: 'docx' }),
    ).rejects.toThrow('disco lleno');
  });

  it('con el contenido real de cada guía el documento se genera (PDF y Word)', async () => {
    const d = deps();
    const casos = [
      ['http', markdownHttp('es', textosHttp(es))],
      ['git', markdownGit('es', textosGit(es))],
      ['tuneles', markdownTuneles('es', es.tunelesManuales)],
    ] as const;
    for (const [guia, markdown] of casos) {
      const docx = await generarDocumentoGuia(d, { guia, markdown, formato: 'docx' });
      expect(docx.byteLength, guia).toBeGreaterThan(5000);
      await generarDocumentoGuia(d, { guia, markdown, formato: 'pdf' });
    }
    expect(d.imprimirPdf).toHaveBeenCalledTimes(3);
  });
});

describe('vista del diagrama que se recuerda', () => {
  it('copia la vista y descarta un zoom o un desplazamiento no válidos', () => {
    const pos = { a: { x: 1, y: 2 } };
    const v = recordarVista('a', { x: 10, y: -5, zoom: 0.75 }, pos);
    expect(v).toEqual({ elegida: 'a', viewport: { x: 10, y: -5, zoom: 0.75 }, posiciones: pos });
    expect(v!.posiciones).not.toBe(pos);
    expect(recordarVista(null, { x: 0, y: 0, zoom: 0 }, {})).toBeNull();
    expect(recordarVista(null, { x: Number.NaN, y: 0, zoom: 1 }, {})).toBeNull();
  });

  it('pone cada tabla donde se dejó y respeta las demás', () => {
    const nodos = [
      { id: 'a', position: { x: 0, y: 0 } },
      { id: 'b', position: { x: 5, y: 5 } },
    ];
    const r = aplicarPosiciones(nodos, { a: { x: 40, y: 50 }, c: { x: 1, y: 1 } });
    expect(r[0]!.position).toEqual({ x: 40, y: 50 });
    expect(r[1]).toBe(nodos[1]);
    expect(nodos[0]!.position).toEqual({ x: 0, y: 0 });
  });
});
