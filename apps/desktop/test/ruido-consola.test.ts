// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import {
  esAvisoResizeObserver,
  silenciarAvisoResizeObserver,
} from '../src/renderer/utilidades/ruidoConsola';

/** QA 0.2.2, H-06: el aviso benigno de ResizeObserver no llega al registro de errores. */
describe('aviso «ResizeObserver loop…»', () => {
  it('reconoce solo ese mensaje', () => {
    expect(
      esAvisoResizeObserver('ResizeObserver loop completed with undelivered notifications.'),
    ).toBe(true);
    expect(esAvisoResizeObserver('ResizeObserver loop limit exceeded')).toBe(true);
    expect(esAvisoResizeObserver('TypeError: x is undefined')).toBe(false);
    expect(esAvisoResizeObserver(undefined)).toBe(false);
  });

  it('lo detiene antes de los demás manejadores; otro error sigue su curso', () => {
    const otros = vi.fn();
    const ventana = new EventTarget() as unknown as Window;
    silenciarAvisoResizeObserver(ventana);
    ventana.addEventListener('error', otros);
    const aviso = new ErrorEvent('error', {
      message: 'ResizeObserver loop completed with undelivered notifications.',
      cancelable: true,
    });
    ventana.dispatchEvent(aviso);
    expect(aviso.defaultPrevented).toBe(true);
    expect(otros).not.toHaveBeenCalled();
    ventana.dispatchEvent(new ErrorEvent('error', { message: 'fallo real', cancelable: true }));
    expect(otros).toHaveBeenCalledTimes(1);
  });
});
