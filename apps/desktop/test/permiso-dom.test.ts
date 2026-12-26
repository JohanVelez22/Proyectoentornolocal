// @vitest-environment happy-dom
import { NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DialogoPermiso from '../src/renderer/componentes/DialogoPermiso.vue';
import { textos } from '../src/renderer/i18n';

/** La ventana de WolfCore Dev que anuncia el permiso de administrador antes que la de Windows. */
let app: App;
let oyentes: Record<string, (d: unknown) => void>;
const responder = vi.fn(async () => true);
const t = textos.r27.permiso;
const boton = (d: string): HTMLButtonElement | null =>
  document.querySelector<HTMLButtonElement>(`[data-permiso-${d}]`);
const espera = async (): Promise<void> => {
  for (let i = 0; i < 4; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 20));
};

function montar(pendientes: unknown[] = []): void {
  oyentes = {};
  (window as unknown as { entorno: unknown }).entorno = {
    on: (n: string, fn: (d: unknown) => void) => {
      oyentes[n] = fn;
      return () => delete oyentes[n];
    },
    permiso: { pendientes: async () => pendientes, responder },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  app = createApp({ render: () => h(NMessageProvider, null, () => h(DialogoPermiso)) });
  app.mount(el);
}
beforeEach(() => responder.mockClear());
afterEach(() => {
  app.unmount();
  document.body.innerHTML = '';
});

describe('ventana de permiso', () => {
  it('dice qué se va a hacer, avisa de la otra ventana y contesta', async () => {
    montar();
    await espera();
    expect(boton('permitir')).toBeNull();
    oyentes['permiso:pedido']!({ id: 'a', motivo: 'hosts' });
    oyentes['permiso:pedido']!({ id: 'b', motivo: 'servicio' });
    await espera();
    expect(document.body.textContent).toContain(t.titulo);
    expect(document.querySelector('[data-motivo-permiso]')!.textContent).toContain(t.motivos.hosts);
    expect(document.querySelector('[data-nota-permiso]')).not.toBeNull();
    boton('permitir')!.click();
    await espera();
    expect(responder).toHaveBeenLastCalledWith('a', true);
    // Sigue la siguiente de la cola.
    expect(document.querySelector('[data-motivo-permiso]')!.textContent).toContain(
      t.motivos.servicio,
    );
    boton('cancelar')!.click();
    await espera();
    expect(responder).toHaveBeenLastCalledWith('b', false);
  });

  it('muestra las que esperaban antes de abrirse y quita las que vencen', async () => {
    montar([{ id: 'z', motivo: 'memoria' }]);
    await espera();
    expect(document.querySelector('[data-motivo-permiso]')!.textContent).toContain(
      t.motivos.memoria,
    );
    oyentes['permiso:cerrado']!({ id: 'z' });
    await espera();
    expect(responder).not.toHaveBeenCalled();
  });
});
