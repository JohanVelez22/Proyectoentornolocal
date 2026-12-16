import { describe, expect, it } from 'vitest';
import { enCurso, fuenteVigente, pngADataUrl } from '../src/renderer/utilidades/grabacionUi';
import type { FuenteGrabable } from '../src/shared/grabacion';

const f = (id: string, tipo: FuenteGrabable['tipo']): FuenteGrabable => ({
  id,
  tipo,
  nombre: id,
  ancho: 10,
  alto: 10,
  miniatura: new Uint8Array(),
});

describe('ayudas de la pestaña Grabación (G2g)', () => {
  it('convierte un PNG en una URL data: sin romperse con imágenes grandes', () => {
    const chico = pngADataUrl(new Uint8Array([137, 80, 78, 71]));
    expect(chico).toBe('data:image/png;base64,iVBORw==');
    const grande = pngADataUrl(new Uint8Array(100_000).fill(65));
    expect(grande.startsWith('data:image/png;base64,QUFB')).toBe(true);
    expect(Buffer.from(grande.split(',')[1]!, 'base64').length).toBe(100_000);
  });

  it('una grabación está en curso desde preparar hasta cerrar el último trozo', () => {
    for (const fase of ['preparando', 'cuenta', 'grabando', 'pausada', 'finalizando'] as const) {
      expect(enCurso({ fase }), fase).toBe(true);
    }
    for (const fase of ['inactiva', 'terminada'] as const)
      expect(enCurso({ fase }), fase).toBe(false);
  });

  it('al actualizar la lista conserva lo elegido o, si desapareció, no graba otra cosa a escondidas', () => {
    const lista = [f('screen:1', 'pantalla'), f('screen:2', 'pantalla'), f('window:9', 'ventana')];
    expect(fuenteVigente(lista, 'pantalla', 'screen:2')).toBe('screen:2');
    expect(fuenteVigente(lista, 'pantalla', 'screen:7')).toBe('screen:1');
    expect(fuenteVigente(lista, 'pantalla', null)).toBe('screen:1');
    expect(fuenteVigente(lista, 'ventana', 'window:9')).toBe('window:9');
    // Una ventana cerrada no se sustituye por otra: hay que elegir de nuevo.
    expect(fuenteVigente(lista, 'ventana', 'window:3')).toBeNull();
    expect(fuenteVigente([], 'pantalla', 'screen:1')).toBeNull();
  });
});
