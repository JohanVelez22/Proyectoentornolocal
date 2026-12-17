import { IDS_TEMAS, TEMAS_CLAROS, TEMAS_DEGRADADO, TEMAS_OSCUROS, type IdTema } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { ACENTOS, resolverTema, temaDe, variablesDe } from '../src/renderer/tema';
import { fondosPopup, popupDe, popupsNaive } from '../src/renderer/popups';
import { contraste, fundir } from '../src/renderer/utilidades/colores';

/**
 * Menús y globos flotantes (NSelect, NDropdown, NPopselect, NAutoComplete, NDatePicker, NPopover…)
 * en los 31 temas: texto, hover y selección en AA (≥ 4,5:1) sobre el fondo del popup, también con
 * el cristal (fondo translúcido) sobre el peor caso detrás; bordes visibles frente a la página;
 * y cada componente de Naive recibe los colores del tema, no el gris de Naive.
 */
const AA = 4.5;
const temas = IDS_TEMAS as readonly IdTema[];

describe('la tabla de temas cubre los 31 (claros, oscuros y con degradado)', () => {
  it('cuenta', () => {
    expect(temas).toHaveLength(31);
    expect(TEMAS_CLAROS.length + TEMAS_OSCUROS.length).toBe(31);
    expect(TEMAS_DEGRADADO.length).toBeGreaterThan(0);
  });
});

describe.each(temas)('popups del tema %s', (id) => {
  const casos: { nombre: string; cristal: boolean }[] =
    id === 'claro' || id === 'oscuro'
      ? [
          { nombre: 'sólido', cristal: false },
          { nombre: 'con cristal', cristal: true },
        ]
      : [{ nombre: 'sólido', cristal: false }];

  describe.each(casos)('$nombre', ({ cristal }) => {
    const r = resolverTema(id, null);
    const p = popupDe(r, cristal);
    const fondos = fondosPopup(p, r);

    it('el texto llega a 4,5:1 sobre todos los fondos posibles del popup', () => {
      for (const f of fondos) {
        expect(contraste(p.texto, f), `texto ${p.texto} sobre ${f}`).toBeGreaterThanOrEqual(AA);
        expect(contraste(p.textoSecundario, f), `secundario sobre ${f}`).toBeGreaterThanOrEqual(AA);
      }
    });

    it('hover y selección: el texto y el texto de la opción elegida llegan a 4,5:1', () => {
      for (const f of [p.hover, p.seleccion, p.seleccionHover]) {
        expect(contraste(p.texto, f), `texto sobre ${f}`).toBeGreaterThanOrEqual(AA);
        expect(contraste(p.textoSeleccion, f), `elegida sobre ${f}`).toBeGreaterThanOrEqual(AA);
      }
      for (const f of fondos) {
        expect(contraste(p.textoSeleccion, f), `elegida sobre ${f}`).toBeGreaterThanOrEqual(AA);
      }
    });

    it('el hover y la selección se distinguen del fondo y entre sí', () => {
      expect(p.hover).not.toBe(p.base);
      expect(p.seleccion).not.toBe(p.base);
      expect(p.seleccion).not.toBe(p.hover);
    });

    it('el fondo no es el gris casi negro de Naive y lleva el tono del tema', () => {
      expect(p.base.toLowerCase()).not.toBe('#18181c');
      // Es de la misma familia clara u oscura que el tema.
      const luz = contraste(p.base, '#ffffff') < contraste(p.base, '#000000');
      expect(luz).toBe(!r.oscuro);
    });

    it('con cristal el fondo es translúcido (como las tarjetas); sin él, sólido', () => {
      const translucido = p.fondo.startsWith('rgba');
      expect(translucido).toBe(cristal);
      expect(p.cristal).toBe(cristal);
    });

    it('Naive recibe esos colores en cada popup', () => {
      const t = temaDe(id, null, cristal) as Record<string, Record<string, string>>;
      expect(t['Popover']!['color']).toBe(p.fondo);
      expect(t['Tooltip']!['color']).toBe(p.fondo);
      expect(t['Tooltip']!['textColor']).toBe(p.texto);
      expect(t['Dropdown']!['color']).toBe(p.fondo);
      expect(t['Dropdown']!['optionColorHover']).toBe(p.hover);
      expect(t['Dropdown']!['optionColorActive']).toBe(p.seleccion);
      expect(t['InternalSelectMenu']!['color']).toBe(p.fondo);
      expect(t['InternalSelectMenu']!['optionColorPending']).toBe(p.hover);
      expect(t['InternalSelectMenu']!['optionTextColorActive']).toBe(p.textoSeleccion);
      expect(t['DatePicker']!['panelColor']).toBe(p.fondo);
      expect(t['TimePicker']!['panelColor']).toBe(p.fondo);
      expect(t['Cascader']!['menuColor']).toBe(p.fondo);
      expect(t['TreeSelect']!['menuColor']).toBe(p.fondo);
      expect(t['ColorPicker']!['color']).toBe(p.fondo);
      expect(t['Message']!['colorInfo']).toBe(p.fondo);
      // La notificación es sólida: tapa texto y no puede dejarlo ver a través.
      expect(t['Notification']!['color']).toBe(p.base);
      expect((t['common'] as unknown as Record<string, string>)['popoverColor']).toBe(p.fondo);
      expect(popupsNaive(p, r)).toBeTruthy();
    });

    it('las variables CSS del tema incluyen los tokens del popup', () => {
      const v = variablesDe(r, cristal);
      expect(v['--wc-popup-fondo']).toBe(p.fondo);
      expect(v['--wc-popup-borde']).toBe(p.borde);
      expect(v['--wc-popup-seleccion']).toBe(p.seleccion);
      expect(v['--wc-popup-texto-seleccion']).toBe(p.textoSeleccion);
    });
  });
});

describe('con cada acento de la tabla (WolfCore, con y sin cristal)', () => {
  it.each(['claro', 'oscuro'] as const)('%s', (id) => {
    for (const a of ACENTOS) {
      for (const cristal of [false, true]) {
        const r = resolverTema(id, a.claro);
        const p = popupDe(r, cristal);
        for (const f of fondosPopup(p, r)) {
          expect(contraste(p.texto, f)).toBeGreaterThanOrEqual(AA);
          expect(contraste(p.textoSeleccion, f), `${a.id} ${f}`).toBeGreaterThanOrEqual(AA);
        }
        for (const f of [p.hover, p.seleccion, p.seleccionHover]) {
          expect(contraste(p.textoSeleccion, f), `${a.id} ${f}`).toBeGreaterThanOrEqual(AA);
        }
      }
    }
  });
});

describe('el cristal de un popup usa el mismo tinte que las tarjetas', () => {
  it('WolfCore oscuro: fondo translúcido sobre el azul violáceo de la tarjeta, no un gris neutro', () => {
    const r = resolverTema('oscuro', null);
    const p = popupDe(r, true);
    const [, , b] = [p.base.slice(1, 3), p.base.slice(3, 5), p.base.slice(5, 7)].map((h) =>
      Number.parseInt(h, 16),
    ) as [number, number, number];
    const rojo = Number.parseInt(p.base.slice(1, 3), 16);
    expect(b).toBeGreaterThan(rojo);
    expect(Number(/,\s*([\d.]+)\)$/.exec(p.fondo)![1])).toBeGreaterThan(0.85);
  });

  it('fundir sobre texto a pleno color sigue siendo legible (peor caso)', () => {
    for (const id of ['claro', 'oscuro'] as const) {
      const r = resolverTema(id, null);
      const p = popupDe(r, true);
      const peor = fundir(p.base, 0.92, r.texto);
      expect(contraste(p.texto, peor)).toBeGreaterThanOrEqual(AA);
    }
  });
});
