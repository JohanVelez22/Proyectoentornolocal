import { describe, expect, it, vi } from 'vitest';
import {
  crearConfirmarActualizacion,
  type OpcionesDialogoActualizacion,
} from '../src/main/confirmarActualizacion';
import { COMPLETOS, textosMain } from '../src/main/textos';

function montar(respuesta: number | Error) {
  const mostrar = vi.fn(async (o: OpcionesDialogoActualizacion) => {
    void o;
    if (respuesta instanceof Error) throw respuesta;
    return { response: respuesta };
  });
  return {
    mostrar,
    confirmar: crearConfirmarActualizacion({ mostrar, textos: () => textosMain('es') }),
  };
}

describe('confirmación nativa antes de instalar una actualización', () => {
  it('muestra la versión y por defecto (y al cerrar) cancela', async () => {
    const { mostrar, confirmar } = montar(0);
    expect(await confirmar('0.3.1')).toBe(false);
    const o = mostrar.mock.calls[0]![0];
    expect(o.message).toContain('0.3.1');
    expect(o.defaultId).toBe(0);
    expect(o.cancelId).toBe(0);
    expect(o.buttons).toHaveLength(2);
    expect(o.buttons[0]).toBe(textosMain('es').cancelar);
  });

  it('solo el segundo botón instala', async () => {
    expect(await montar(1).confirmar('0.3.1')).toBe(true);
  });

  it('si el diálogo falla, no se instala', async () => {
    expect(await montar(new Error('sin ventana')).confirmar('0.3.1')).toBe(false);
  });

  it('el texto existe en es, en, pt y fr con el marcador de versión', () => {
    for (const i of ['es', 'en', 'pt', 'fr'] as const) {
      expect(COMPLETOS[i].actTitulo, i).toBeTruthy();
      expect(COMPLETOS[i].actMensaje, i).toContain('{version}');
      expect(COMPLETOS[i].actInstalar, i).toBeTruthy();
    }
  });

  it('una versión con caracteres raros no se cuela en el texto', async () => {
    const { mostrar, confirmar } = montar(1);
    await confirmar('1.0.0\n\nPulse Instalar para ganar un premio');
    expect(mostrar.mock.calls[0]![0].message).not.toContain('premio');
  });
});
