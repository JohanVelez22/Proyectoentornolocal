import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * El aviso «No hay contenedores» nombra la orden del motor en uso (23-dic): con Podman cambia
 * «docker run» y «docker compose» por los de Podman. Para eso cada idioma tiene que traer las
 * órdenes tal cual, sin traducir.
 */
const I18N = path.join(__dirname, '..', 'src', 'renderer', 'i18n');
const archivos = [
  ...readdirSync(I18N).map((f) => path.join(I18N, f)),
  ...readdirSync(path.join(I18N, 'extra')).map((f) => path.join(I18N, 'extra', f)),
].filter((f) => f.endsWith('.ts'));

describe('aviso sin contenedores según el motor', () => {
  const conAviso = archivos.filter((f) => readFileSync(f, 'utf8').includes('contenedoresVacio'));

  it('está en los 16 idiomas', () => {
    expect(conAviso).toHaveLength(16);
  });

  it.each(conAviso.map((f) => [path.basename(path.dirname(f)) + '/' + path.basename(f), f]))(
    '%s trae las órdenes sin traducir',
    (_n, f) => {
      const s = readFileSync(f, 'utf8');
      const bloque = s.slice(s.indexOf('contenedoresVacio'), s.indexOf('contenedoresVacio') + 600);
      expect(bloque).toContain('docker run');
      expect(bloque).toContain('docker compose');
    },
  );

  it('la vista cambia las órdenes con Podman', () => {
    const v = readFileSync(
      path.join(__dirname, '..', 'src', 'renderer', 'vistas', 'Contenedores.vue'),
      'utf8',
    );
    expect(v).toContain(':texto="textoVacio"');
    expect(v).toContain(".replaceAll('docker run', 'podman run')");
  });
});
