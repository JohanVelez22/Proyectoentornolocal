import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

describe('Servicios, Inicio y la pastilla comparten una sola fuente (D54a)', () => {
  it('los tres cuentan con servicios.resumen, nunca con servicios.lista', () => {
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco).toContain('servicios.resumen.encendidos');
    expect(marco).not.toMatch(/servicios\.lista|servicios\.encendidos/);

    const inicio = fuente('vistas', 'Inicio.vue');
    expect(inicio).toContain('servicios.resumen.encendidos');
    expect(inicio).toContain('servicios.resumen.propios');
    expect(inicio).not.toContain('servicios.resumen.total');
    expect(inicio).not.toContain('servicios.lista.length');

    const tarjeta = fuente('componentes', 'TarjetaServiciosProcesos.vue');
    expect(tarjeta).toContain('servicios.visibles');

    const vista = fuente('vistas', 'Servicios.vue');
    expect(vista).toContain('servicios.resumen.porArrancar');
    expect(vista).toContain('servicios.instaladosListos');
  });

  it('donde se ofrecen servicios para elegir o encender se usa la fuente única (visibles)', () => {
    for (const f of [
      'DialogoWorkspace.vue',
      'PaletaComandos.vue',
      'AsistenteNuevoProyecto.vue',
      'AsistenteImportar.vue',
      'DialogoImportar.vue',
    ]) {
      const t = fuente('componentes', f);
      expect(t, f).toContain('servicios.visibles');
      expect(t, f).not.toContain('servicios.lista');
    }
  });

  it('la cabecera no depende de una columna fija: los controles no se encogen y nada se solapa', () => {
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco).not.toContain('--lado');
    expect(marco).toMatch(/grid-template-columns:[^;]*minmax\(min-content, 1fr\)/);
    // Una columna con tope en píxeles se llevaría el sitio antes que el título.
    expect(marco).not.toMatch(/grid-template-columns:[^;]*minmax\([^)]*,\s*\d+px\)/);
  });

  it('la pastilla es un botón que lleva a Servicios y su texto corto no se oculta por ancho', () => {
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco).toMatch(/<button[^>]*class="pastilla"/s);
    expect(marco).toContain("navegar('servicios')");
    expect(marco).toContain('pastilla.corto');
    // Ya no depende del contenedor de 1440 px: solo por debajo de 900 px se reduce al punto.
    expect(marco).not.toMatch(/@container \(min-width: 1440px\)\s*\{[^}]*\.pastilla-texto/s);
  });
});

describe('Inicio: avisos agrupados, disco y memoria (D54a)', () => {
  it('«Finalizar proceso» ya no es un botón del aviso: va en un menú con su confirmación', () => {
    const panel = fuente('componentes', 'BloqueProblemas.vue');
    expect(panel).toContain('MenuDesplegable');
    expect(panel).toContain('dialog.warning');
    expect(panel).not.toMatch(/<NButton[^>]*type="error"[^>]*>\s*\{\{ t\.alertas\.finalizar/s);
  });

  it('la memoria alta es una insignia, no un banner', () => {
    const panel = fuente('componentes', 'PanelRendimiento.vue');
    expect(panel).toContain('memoriaAlta');
    expect(panel).toContain('t.insignias.memoriaAlta');
    expect(panel).not.toContain('NAlert');
  });

  it('la insignia de memoria va DENTRO de la cabecera de la tarjeta, junto al título (D54d)', () => {
    const panel = fuente('componentes', 'PanelRendimiento.vue');
    // La cabecera de RAM abarca la insignia: el NTag aparece antes del cierre de su div.
    const ram = panel.slice(panel.indexOf('t.ram'), panel.indexOf('graficaRam'));
    const finCabeza = ram.indexOf('</div>');
    expect(finCabeza).toBeGreaterThan(-1);
    expect(ram.indexOf('<NTag')).toBeGreaterThan(-1);
    expect(ram.indexOf('<NTag')).toBeLessThan(finCabeza);
  });

  it('el desplegable de disco solo ofrece lo que ya existe y no borra sin confirmar', () => {
    const disco = fuente('componentes', 'BotonDisco.vue');
    expect(disco).toContain('DialogoLimpiarVersiones');
    expect(disco).toContain("abrirHerramienta('usoDisco')");
    expect(disco).toContain("abrirHerramienta('saludDiscos')");
    // La lectura (y su caché) viven en el almacén de métricas desde D54d: ahí cada lectura va por
    // su lado y una que falla no deja la tarjeta en «—».
    expect(disco).toContain('cargarUnidades');
    const almacen = fuente('stores', 'metricas.ts');
    expect(almacen).toContain('discoUso.unidades');
    expect(almacen).toContain('Promise.allSettled');
    expect(almacen).not.toContain('Promise.all(');
    // Limpiar lo confirma un diálogo NATIVO del sistema (fail-closed en el núcleo): el renderer ya
    // no confirma por su cuenta y manda las etiquetas traducidas solo para ese diálogo.
    expect(disco).not.toContain("'confirmando'");
    expect(disco).toContain('limpiar(ids, true, etiquetas)');
  });

  it('los textos nuevos existen en los cuatro idiomas y el francés habla de «vous»', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const p = d.panel;
      for (const k of ['liberar', 'versiones', 'temporales', 'ocupaMas', 'poco', 'casiLleno']) {
        expect(
          (p.discos as unknown as Record<string, string>)[k]?.length,
          `${id}/discos.${k}`,
        ).toBeGreaterThan(3);
      }
      expect(p.insignias.memoriaAlta.length, `${id}/memoriaAlta`).toBeGreaterThan(3);
      expect(p.alertas.grupo(3), id).toContain('3');
      expect(p.alertas.verTodos(5), id).toContain('5');
      expect(d.servicios.franjaExternos.accion.length, id).toBeGreaterThan(5);
      expect(d.servicios.sinParaEncenderTodo.length, id).toBeGreaterThan(10);
    }
  });
});

describe('Escala de diseño (D54a)', () => {
  it('estilos.css define los tokens de letra, espaciado y radio', () => {
    const css = fuente('estilos.css');
    for (const t of [
      '--wc-texto-xs',
      '--wc-texto-sm',
      '--wc-texto-md',
      '--wc-texto-lg',
      '--wc-texto-xl',
      '--wc-texto-2xl',
      '--wc-esp-1',
      '--wc-esp-2',
      '--wc-esp-3',
      '--wc-esp-4',
      '--wc-esp-6',
      '--wc-esp-8',
      '--wc-radio-sm',
      '--wc-radio-md',
      '--wc-radio-lg',
      '--wc-radio-completo',
    ]) {
      expect(css, t).toContain(`${t}:`);
    }
  });
});

describe('Inicio sin servicios instalados (QA 0.2.2, G-01)', () => {
  it('en vez de «0 de 0» dice «Ningún servicio instalado» y lleva a Servicios › Versiones', () => {
    const inicio = fuente('vistas', 'Inicio.vue');
    expect(inicio).toMatch(
      /servicios\.cargado && servicios\.resumen\.propios === 0\s*\?\s*\{[^}]*textos\.qa022\.inicio\.ningunServicio[^}]*destino: 'servicios\.versiones'/,
    );
    expect(diccionarios.es.qa022.inicio.ningunServicio).toContain('Ningún servicio instalado');
  });
});
