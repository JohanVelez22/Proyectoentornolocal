import { describe, expect, it } from 'vitest';
import { cerrarNucleoTrasTelegram } from '../src/main/cierre';

describe('orden de cierre', () => {
  it('Telegram se detiene ANTES de cerrar el núcleo (un «Sí» tardío no deja servicios huérfanos)', async () => {
    const orden: string[] = [];
    await cerrarNucleoTrasTelegram(
      {
        detener: async () => {
          await Promise.resolve();
          orden.push('telegram');
        },
      },
      async () => {
        orden.push('nucleo');
      },
    );
    expect(orden).toEqual(['telegram', 'nucleo']);
  });

  it('si Telegram falla al detenerse el núcleo se cierra igualmente', async () => {
    const orden: string[] = [];
    await cerrarNucleoTrasTelegram(
      { detener: () => Promise.reject(new Error('falló')) },
      async () => {
        orden.push('nucleo');
      },
    );
    expect(orden).toEqual(['nucleo']);
  });

  it('sin Telegram solo cierra el núcleo', async () => {
    const orden: string[] = [];
    await cerrarNucleoTrasTelegram(null, async () => {
      orden.push('nucleo');
    });
    expect(orden).toEqual(['nucleo']);
  });
});
