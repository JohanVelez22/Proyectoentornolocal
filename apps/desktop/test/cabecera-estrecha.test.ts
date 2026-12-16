import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const leer = (n: string): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'componentes', n), 'utf8');
const marco = leer('Marco.vue');
const memoria = leer('BotonMemoria.vue');

describe('barra superior con ventana estrecha o escala de Windows alta (D54b)', () => {
  it('el menú lateral empieza plegado y se pliega al cruzar los 900 px, para que los controles de la derecha (tema incluido) no se corten', () => {
    expect(marco).toMatch(/ANCHO_PLEGAR = 900/);
    expect(marco).toMatch(/window\.innerWidth < ANCHO_PLEGAR/);
    expect(marco).toContain('matchMedia(`(max-width: ${ANCHO_PLEGAR - 1}px)`)');
    expect(marco).toContain("removeEventListener('change', alCambiarAncho)");
  });

  it('con el menú plegado los títulos de grupo no se leen pero conservan su alto (los iconos no saltan)', () => {
    expect(marco).not.toContain('.n-menu.n-menu--collapsed .n-menu-item-group-title');
    expect(marco).toMatch(/\.plegado :deep\(\.grupo-texto\),[^{]*\{\s*opacity: 0;/);
  });

  it('el botón de memoria es solo un icono (G1): sin texto en la barra y con la etiqueta accesible', () => {
    expect(memoria).not.toContain('memoria-texto');
    expect(memoria).toContain(':aria-label="t.tituloEtiqueta"');
    expect(memoria).toContain('IconoRam.vue');
    expect(memoria).not.toContain('HardwareChip');
  });
});
