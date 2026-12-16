import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { partesGuia } from '../src/renderer/utilidades/guias';
import {
  FORMATO_VIDEO,
  nombreVideoValido,
  revisarVideos,
  TOPE_TOTAL_VIDEOS_BYTES,
  TOPE_VIDEO_BYTES,
  urlVideoGuia,
  VIDEOS_DISPONIBLES,
} from '../src/renderer/utilidades/videosGuia';

// F6 (idea 30): infraestructura de vídeos locales cortos en la guía. Sin red, sin streaming, solo
// `.webm` de `docs/manual/videos/` con tope de peso. NO se graba ni se genera ninguna captura: los
// vídeos los graba la persona; aquí solo está el reproductor, el formato y los topes.
const RAIZ = path.join(__dirname, '..', '..', '..');
const CARPETA = path.join(RAIZ, 'docs', 'manual', 'videos');

describe('nombres de vídeo', () => {
  it('solo minúsculas, cifras y guiones, con extensión .webm', () => {
    expect(FORMATO_VIDEO).toBe('webm');
    for (const ok of ['primeros-pasos.webm', 'a.webm', 'tunel-ngrok-2.webm']) {
      expect(nombreVideoValido(ok), ok).toBe(true);
    }
    for (const malo of [
      '',
      'x.mp4',
      'X.webm',
      '../x.webm',
      '..\\x.webm',
      'a/b.webm',
      'http://evil/x.webm',
      'https://evil/x.webm',
      'file:///c:/x.webm',
      'x.webm?y=1',
      ' x.webm',
      '-x.webm',
      `${'a'.repeat(70)}.webm`,
    ]) {
      expect(nombreVideoValido(malo), malo).toBe(false);
    }
  });

  it('urlVideoGuia devuelve null para nombres inválidos o ausentes y nunca una dirección remota', () => {
    expect(urlVideoGuia('http://evil/x.webm')).toBeNull();
    expect(urlVideoGuia('no-existe.webm')).toBeNull();
    for (const n of VIDEOS_DISPONIBLES) expect(urlVideoGuia(n)).not.toMatch(/^[a-z]+:\/\//i);
  });
});

describe('tope de peso', () => {
  it('revisarVideos marca el que pasa su tope y la suma que pasa el tope total', () => {
    expect(revisarVideos([{ nombre: 'a.webm', bytes: TOPE_VIDEO_BYTES }])).toEqual([]);
    expect(revisarVideos([{ nombre: 'a.webm', bytes: TOPE_VIDEO_BYTES + 1 }])).toEqual([
      expect.stringContaining('a.webm'),
    ]);
    const cinco = Array.from({ length: 5 }, (_, i) => ({
      nombre: `v${i}.webm`,
      bytes: TOPE_VIDEO_BYTES,
    }));
    expect(TOPE_TOTAL_VIDEOS_BYTES).toBeLessThan(5 * TOPE_VIDEO_BYTES);
    expect(revisarVideos(cinco).some((p) => /total/i.test(p))).toBe(true);
    expect(revisarVideos([{ nombre: 'MAL.mp4', bytes: 10 }])).toEqual([
      expect.stringContaining('MAL.mp4'),
    ]);
  });

  it('los vídeos que hay en docs/manual/videos cumplen el formato y los topes', () => {
    const archivos = existsSync(CARPETA)
      ? readdirSync(CARPETA).filter((n) => n !== 'README.md')
      : [];
    const problemas = revisarVideos(
      archivos.map((nombre) => ({ nombre, bytes: statSync(path.join(CARPETA, nombre)).size })),
    );
    expect(problemas).toEqual([]);
  });

  it('el README de la carpeta dice dónde van, el formato y los topes', () => {
    const md = readFileSync(path.join(CARPETA, 'README.md'), 'utf8');
    expect(md).toContain('.webm');
    expect(md).toContain('2 MiB');
    expect(md).toContain('8 MiB');
    expect(md).toMatch(/\[\[video:/);
  });
});

describe('marca de vídeo en la guía', () => {
  it('[[video:nombre.webm]] en una línea propia es una parte «video»; lo demás sigue igual', () => {
    expect(partesGuia('Antes\n\n[[video:primeros-pasos.webm]]\n\nDespués\n')).toEqual([
      { tipo: 'texto', texto: 'Antes\n\n' },
      { tipo: 'video', texto: 'primeros-pasos.webm' },
      { tipo: 'texto', texto: '\n\nDespués\n' },
    ]);
  });

  it('un nombre inválido o en medio de una frase no es vídeo (queda como texto)', () => {
    for (const md of [
      '[[video:http://evil/x.webm]]\n',
      'mira [[video:a.webm]] aquí\n',
      '[[video:../x.webm]]\n',
    ]) {
      expect(
        partesGuia(md).every((p) => p.tipo === 'texto'),
        md,
      ).toBe(true);
    }
  });

  it('dentro de un bloque de código no se interpreta', () => {
    const p = partesGuia('```\n[[video:a.webm]]\n```\n');
    expect(p).toEqual([{ tipo: 'codigo', texto: '[[video:a.webm]]' }]);
  });
});

describe('reproductor', () => {
  const fuente = readFileSync(
    path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'VideoGuia.vue'),
    'utf8',
  );
  it('es un <video> local con controles: sin autoplay, sin red y sin origen cruzado', () => {
    expect(fuente).toContain('<video');
    expect(fuente).toContain('controls');
    expect(fuente).not.toMatch(/autoplay|crossorigin|<source|https?:\/\//i);
    expect(fuente).toContain('urlVideoGuia(');
  });
  it('si el vídeo falta o no carga, muestra el texto alternativo sin romper la guía', () => {
    expect(fuente).toContain('@error');
    expect(fuente).toContain('textos.guiaVideo.noDisponible');
  });
  it('la política de contenido solo permite medios del propio origen', () => {
    const html = readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'index.html'), 'utf8');
    expect(html).toContain("media-src 'self'");
  });
});
