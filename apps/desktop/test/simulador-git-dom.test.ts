// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SimuladorGit from '../src/renderer/componentes/herramientas/SimuladorGit.vue';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.textContent = '';
});

function montar(): HTMLElement {
  // El simulador no usa IPC: si algo llamara a `entorno`, esta prueba lo vería.
  const entorno = new Proxy({}, { get: () => vi.fn(() => Promise.reject(new Error('IPC'))) });
  (window as unknown as { entorno: unknown }).entorno = entorno;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () => h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(SimuladorGit))),
  });
  app.mount(el);
  montados.push({ app, el });
  return el;
}

async function escribir(el: HTMLElement, linea: string): Promise<void> {
  const input = el.querySelector<HTMLInputElement>('[data-testid="sim-entrada"] input')!;
  input.value = linea;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
  el.querySelector<HTMLFormElement>('form')!.dispatchEvent(
    new Event('submit', { cancelable: true }),
  );
  for (let i = 0; i < 3; i++) await nextTick();
}

describe('SimuladorGit en un DOM real (G1b)', () => {
  it('arranca vacío, con el primer reto y sin diagrama', () => {
    const el = montar();
    expect(el.querySelector('[data-testid="sim-vacio"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="sim-retos"]')!.textContent).toContain('1');
    expect(el.querySelector('[data-testid="sim-terminal"]')!.textContent).toContain('git init');
  });

  it('un comando se ve en la terminal y avanza el reto', async () => {
    const el = montar();
    await escribir(el, 'git init');
    const term = el.querySelector('[data-testid="sim-terminal"]')!.textContent!;
    expect(term).toContain('$ git init');
    expect(term).toContain('Initialized empty Git repository');
    expect(el.querySelector('[data-testid="sim-retos"]')!.textContent).toContain('2');
  });

  it('el diagrama dibuja un círculo por commit y marca HEAD', async () => {
    const el = montar();
    for (const c of ['git init', 'echo hola > a.txt', 'git add a.txt', 'git commit -m "uno"']) {
      await escribir(el, c);
    }
    expect(el.querySelectorAll('[data-testid="sim-nodo"]')).toHaveLength(1);
    expect(el.querySelector('[data-testid="sim-grafo"]')!.textContent).toContain('HEAD -> main');
    await escribir(el, 'git switch -c dev');
    await escribir(el, 'echo x > b.txt');
    await escribir(el, 'git add b.txt');
    await escribir(el, 'git commit -m "dos"');
    expect(el.querySelectorAll('[data-testid="sim-nodo"]')).toHaveLength(2);
  });

  it('un comando de verdad o peligroso no hace nada fuera del simulador', async () => {
    const el = montar();
    await escribir(el, 'curl http://ejemplo.test');
    await escribir(el, 'git init');
    await escribir(el, 'git push origin main');
    const term = el.querySelector('[data-testid="sim-terminal"]')!.textContent!;
    expect(term).toContain('command not found');
    expect(term).toContain('not supported');
  });

  it('«Empezar de cero» vacía la terminal y el diagrama', async () => {
    const el = montar();
    await escribir(el, 'git init');
    el.querySelector<HTMLButtonElement>('[data-testid="sim-reiniciar"]')!.click();
    await nextTick();
    expect(el.querySelector('[data-testid="sim-terminal"]')!.textContent).not.toContain(
      '$ git init',
    );
  });

  it('se pueden superar los seis retos con sus pistas y aparece el mensaje final', async () => {
    const el = montar();
    const { RETOS_SIM } = await import('../src/renderer/utilidades/gitSim');
    for (const reto of RETOS_SIM) for (const c of reto.pista) await escribir(el, c);
    expect(el.querySelector('[data-testid="sim-completo"]')).not.toBeNull();
  });
});
