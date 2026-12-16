import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Paquete Q1 (diseño): convención de botones, estado vacío con marco, lista de modelos y FTP plegable. */
const R = resolve(__dirname, '../src/renderer');
const leer = (r: string): string => readFileSync(resolve(R, r), 'utf8');

describe('Q1: convención de color de los botones', () => {
  it('exportar, descargar e instalar son verdes sin relleno o la acción principal (P2)', () => {
    for (const [archivo, texto] of [
      ['componentes/HistorialUsoIa.vue', 't.exportar'],
      ['componentes/herramientas/Qr.vue', 't.descargar'],
      ['componentes/TarjetaModelo.vue', 't.descargar'],
      ['componentes/herramientas/Wsl.vue', 't.instalar'],
    ] as const) {
      const s = leer(archivo);
      const i = s.indexOf(`{{ ${texto} }}`);
      expect(i, `${archivo} usa ${texto}`).toBeGreaterThan(0);
      const apertura = s.slice(s.lastIndexOf('<NButton', i), i);
      expect(apertura, archivo).toMatch(/type="(success"[\s\S]*\bghost\b|primary")/);
    }
  });
});

describe('Q1: estado vacío con marco', () => {
  it('usa la superficie de tarjeta con tema y no la caja hundida', () => {
    const s = leer('componentes/EstadoVacio.vue');
    const css = s.slice(s.indexOf('.estado-vacio.marco {'), s.indexOf('.titulo {'));
    expect(css).toContain('--wc-superficie-tarjeta');
    expect(css).toContain('--acento-rgb');
    expect(css).not.toContain('--wc-superficie-hundida');
  });
});

describe('Q1: lista de modelos instalados', () => {
  it('la rejilla es de cada fila, no de la lista', () => {
    const s = leer('vistas/Ia.vue');
    expect(s).not.toMatch(/\.modelos,\s*\n\.modelos li \{/);
    expect(s).toMatch(/\.modelos li \{\s*display: grid;/);
    expect(s).toMatch(/\.modelos \{[^}]*list-style: none/);
  });
});

describe('Q1: ayuda del FTP plegable', () => {
  it('empieza plegada, con el enlace plano «Mostrar más» que expone aria-expanded', () => {
    const s = leer('componentes/TarjetaServicio.vue');
    // Desde el 15 dic se pliega el bloque entero (red local y compartir), no solo su ayuda.
    expect(s).toContain('<DetallesAmpliables');
    expect(s).toContain('data-testid="ftp-compartir"');
    const t = leer('componentes/DetallesAmpliables.vue');
    expect(t).toContain('const visible = ref(props.abierto)');
    expect(t).toContain('abierto: false');
    expect(t).toContain(':aria-expanded="visible"');
    expect(t).toContain('textos.q10.plegable.mostrarMas');
  });
});
