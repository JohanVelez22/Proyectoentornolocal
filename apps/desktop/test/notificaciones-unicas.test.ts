import { describe, expect, it } from 'vitest';
import { sinAvisosRepetidos, VENTANA_MS } from '../src/renderer/utilidades/notificacionesUnicas';

function crear() {
  const mostradas: string[] = [];
  const api = {
    error: (o: { title?: string; content?: string }) => {
      mostradas.push(`error:${o.title}|${o.content}`);
      return { destroy: () => undefined };
    },
    warning: (o: { title?: string; content?: string }) => {
      mostradas.push(`warning:${o.title}|${o.content}`);
      return { destroy: () => undefined };
    },
    success: (texto: string) => {
      mostradas.push(`success:${texto}`);
      return { destroy: () => undefined };
    },
  };
  return { api, mostradas };
}

describe('notificaciones sin repetir', () => {
  it('el mismo error dos veces seguidas se muestra una sola vez', () => {
    const { api, mostradas } = crear();
    let reloj = 1000;
    sinAvisosRepetidos(api, () => reloj);
    const e = { title: 'No se pudo completar la acción', content: 'PID 8276: Acceso denegado' };
    const a = api.error(e);
    reloj += 300;
    const b = api.error({ ...e });
    expect(mostradas).toHaveLength(1);
    expect(b).toBe(a);
  });

  it('pasada la ventana, el mismo error vuelve a mostrarse', () => {
    const { api, mostradas } = crear();
    let reloj = 0;
    sinAvisosRepetidos(api, () => reloj);
    const e = { title: 'T', content: 'C' };
    api.error(e);
    reloj += VENTANA_MS;
    api.error(e);
    expect(mostradas).toHaveLength(2);
  });

  it('errores distintos, o de otro tipo, no se confunden', () => {
    const { api, mostradas } = crear();
    sinAvisosRepetidos(api, () => 0);
    api.error({ title: 'T', content: 'uno' });
    api.error({ title: 'T', content: 'dos' });
    api.warning({ title: 'T', content: 'uno' });
    expect(mostradas).toHaveLength(3);
  });

  it('también sirve para los mensajes de texto simple', () => {
    const { api, mostradas } = crear();
    sinAvisosRepetidos(api, () => 0);
    api.success('Copiado');
    api.success('Copiado');
    expect(mostradas).toEqual(['success:Copiado']);
  });

  it('se puede deshacer', () => {
    const { api, mostradas } = crear();
    const deshacer = sinAvisosRepetidos(api, () => 0);
    deshacer();
    api.error({ title: 'T', content: 'C' });
    api.error({ title: 'T', content: 'C' });
    expect(mostradas).toHaveLength(2);
  });
});
