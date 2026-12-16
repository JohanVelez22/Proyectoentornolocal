import { describe, expect, it } from 'vitest';
import {
  atajoEnCampo,
  estadoHistorial,
  pasoDeBotonRaton,
  pasoDeTecla,
} from '../src/renderer/utilidades/historial';

const tecla = (key: string, extra: Partial<Parameters<typeof pasoDeTecla>[0]> = {}) => ({
  key,
  altKey: true,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  ...extra,
});

describe('atrás y adelante (G1)', () => {
  it('estadoHistorial lee back y forward de history.state, y tolera un estado vacío', () => {
    expect(estadoHistorial({ back: '/', forward: null })).toEqual({ atras: true, adelante: false });
    expect(estadoHistorial({ back: null, forward: '/servicios' })).toEqual({
      atras: false,
      adelante: true,
    });
    expect(estadoHistorial(null)).toEqual({ atras: false, adelante: false });
    expect(estadoHistorial(undefined)).toEqual({ atras: false, adelante: false });
    expect(estadoHistorial({ back: '', forward: 3 })).toEqual({ atras: false, adelante: false });
  });

  it('Alt+← vuelve y Alt+→ avanza; nada más cuenta', () => {
    expect(pasoDeTecla(tecla('ArrowLeft'))).toBe('atras');
    expect(pasoDeTecla(tecla('ArrowRight'))).toBe('adelante');
    expect(pasoDeTecla(tecla('ArrowLeft', { altKey: false }))).toBeNull();
    expect(pasoDeTecla(tecla('ArrowLeft', { ctrlKey: true }))).toBeNull();
    expect(pasoDeTecla(tecla('ArrowLeft', { shiftKey: true }))).toBeNull();
    expect(pasoDeTecla(tecla('ArrowUp'))).toBeNull();
  });

  it('los botones laterales del ratón son el 3 (atrás) y el 4 (adelante)', () => {
    expect(pasoDeBotonRaton(3)).toBe('atras');
    expect(pasoDeBotonRaton(4)).toBe('adelante');
    expect(pasoDeBotonRaton(0)).toBeNull();
    expect(pasoDeBotonRaton(1)).toBeNull();
    expect(pasoDeBotonRaton(2)).toBeNull();
  });

  it('en un campo de texto o en el editor de código la tecla no navega', () => {
    expect(atajoEnCampo({ tagName: 'INPUT' })).toBe(true);
    expect(atajoEnCampo({ tagName: 'TEXTAREA' })).toBe(true);
    expect(atajoEnCampo({ tagName: 'DIV', isContentEditable: true })).toBe(true);
    expect(atajoEnCampo({ tagName: 'DIV', closest: (s) => (s === '.cm-editor' ? {} : null) })).toBe(
      true,
    );
    expect(atajoEnCampo({ tagName: 'DIV', closest: () => null })).toBe(false);
    expect(atajoEnCampo({ tagName: 'BUTTON' })).toBe(false);
  });
});
