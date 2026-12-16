import { describe, expect, it } from 'vitest';
import { instalarGuardaArrastre } from '../src/renderer/utilidades/guardaArrastre';

type Fn = Parameters<Parameters<typeof instalarGuardaArrastre>[0]['addEventListener']>[1];

function montar() {
  const oyentes = new Map<string, Fn>();
  const quitar = instalarGuardaArrastre({
    addEventListener: (t, fn) => void oyentes.set(t, fn),
    removeEventListener: (t) => void oyentes.delete(t),
  });
  const evento = (o: { tipos?: string[]; cancelado?: boolean; entrada?: boolean } = {}) => {
    const e = {
      defaultPrevented: o.cancelado ?? false,
      target: { closest: (s: string) => (o.entrada && s.includes('file') ? {} : null) },
      dataTransfer: { types: o.tipos ?? ['Files'], dropEffect: 'copy' },
      preventDefault() {
        e.defaultPrevented = true;
      },
    };
    return e;
  };
  return { oyentes, quitar, evento };
}

/** G4, revisión M1: soltar un archivo nunca navega a él. */
describe('guarda de arrastre de la ventana', () => {
  it('un archivo que nadie atendió no se acepta ni navega', () => {
    const { oyentes, evento } = montar();
    const sobre = evento();
    oyentes.get('dragover')!(sobre);
    expect(sobre.defaultPrevented).toBe(true);
    expect(sobre.dataTransfer.dropEffect).toBe('none');
    const suelto = evento();
    oyentes.get('drop')!(suelto);
    expect(suelto.defaultPrevented).toBe(true);
  });

  it('no pisa lo que ya atendió una zona de adjuntar ni el <input type="file">', () => {
    const { oyentes, evento } = montar();
    const atendido = evento({ cancelado: true });
    oyentes.get('dragover')!(atendido);
    expect(atendido.dataTransfer.dropEffect).toBe('copy');
    const entrada = evento({ entrada: true });
    oyentes.get('dragover')!(entrada);
    oyentes.get('drop')!(entrada);
    expect(entrada.defaultPrevented).toBe(false);
  });

  it('el texto arrastrado (mover una línea del editor) no se toca; se puede quitar', () => {
    const { oyentes, evento, quitar } = montar();
    const texto = evento({ tipos: ['text/plain'] });
    oyentes.get('dragover')!(texto);
    expect(texto.defaultPrevented).toBe(false);
    quitar();
    expect(oyentes.size).toBe(0);
  });
});
