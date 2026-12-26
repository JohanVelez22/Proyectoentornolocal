// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import GeneradorImagenChat from '../src/renderer/componentes/chat/GeneradorImagenChat.vue';
import { cambiarIdioma } from '../src/renderer/i18n';
import { useSitios } from '../src/renderer/stores/sitios';

// El Chat crea la imagen con el proveedor ya configurado. API simulada: sin proveedor real ni cuenta.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  cambiarIdioma('es');
  localStorage.clear();
  vi.restoreAllMocks();
});

async function asentar(): Promise<void> {
  for (let i = 0; i < 8; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  for (let i = 0; i < 8; i++) await nextTick();
}
const q = (t: string): HTMLElement | null =>
  document.querySelector<HTMLElement>(`[data-testid="${t}"]`);

async function montar(opts: {
  claves?: { gemini: boolean; openai: boolean };
  crear?: (p: { sitioId: string; prompt: string }) => Promise<unknown>;
  conProyecto?: boolean;
  /** El aviso de la nube ya aceptado para el proyecto «demo» (para probar el camino directo). */
  nubeAceptada?: boolean;
  /** El aviso del chat al que pertenece. */
  clave?: string;
}) {
  if (opts.nubeAceptada) localStorage.setItem('wc-imagen-nube-aceptada:demo', '1');
  const crear = vi.fn(
    opts.crear ??
      (async (p: { sitioId: string; prompt: string }) => ({
        archivo: 'zorro-20261225-120000.png',
        prompt: p.prompt,
        proveedor: 'gemini',
        modelo: 'gemini-2.5-flash-image',
        tamano: 'cuadrada',
        estilo: 'ninguno',
        editada: false,
        fecha: '2026-12-25T12:00:00Z',
      })),
  );
  const leer = vi.fn(async () => ({ base64: 'QUJD', tipo: 'image/png' }));
  const claves = vi.fn(async () => opts.claves ?? { gemini: true, openai: false });
  (window as unknown as { entorno: unknown }).entorno = {
    imagenes: {
      crear,
      leer,
      claves,
      listar: vi.fn(async () => []),
      borrar: vi.fn(),
      guardarClave: vi.fn(),
    },
  };

  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () => h(GeneradorImagenChat, { prompt: 'un zorro con gafas', clave: opts.clave }),
  });
  const pinia = createPinia();
  app.use(pinia);
  setActivePinia(pinia);
  if (opts.conProyecto !== false) {
    (useSitios().lista as unknown[]).push({ id: 'demo', nombre: 'Demo', dominio: 'demo.test' });
  }
  app.mount(el);
  montados.push({ app, el });
  await asentar();
  return { crear, leer, claves };
}

describe('Generador de imágenes del Chat', () => {
  it('genera la imagen con el proveedor configurado y la muestra en línea', async () => {
    const { crear, leer } = await montar({
      claves: { gemini: true, openai: false },
      nubeAceptada: true,
    });
    expect(crear).toHaveBeenCalledOnce();
    expect(crear.mock.calls[0]![0]).toMatchObject({
      sitioId: 'demo',
      prompt: 'un zorro con gafas',
    });
    expect(leer).toHaveBeenCalled();
    const img = q('gen-img-imagen') as HTMLImageElement | null;
    expect(img).not.toBeNull();
    expect(img!.src).toContain('data:image/png;base64,');
    expect(q('gen-img-abrir')).not.toBeNull();
  });

  it('volver a la conversación enseña la misma imagen, sin pedir ni pagar otra', async () => {
    const { crear } = await montar({ nubeAceptada: true, clave: 'aviso-1' });
    expect(crear).toHaveBeenCalledOnce();
    const otra = await montar({ nubeAceptada: true, clave: 'aviso-1' });
    expect(otra.crear).not.toHaveBeenCalled();
    expect(document.querySelectorAll('[data-testid="gen-img-imagen"]')).toHaveLength(2);
  });

  it('sin proveedor con clave ofrece abrir la herramienta y no genera nada', async () => {
    const { crear } = await montar({ claves: { gemini: false, openai: false } });
    expect(crear).not.toHaveBeenCalled();
    expect(q('gen-img-sin-proveedor')).not.toBeNull();
    expect(q('gen-img-abrir')).not.toBeNull();
    expect(q('gen-img-imagen')).toBeNull();
  });

  it('sin proyecto abierto ofrece abrir la herramienta', async () => {
    const { crear } = await montar({ claves: { gemini: true, openai: false }, conProyecto: false });
    expect(crear).not.toHaveBeenCalled();
    expect(q('gen-img-sin-proveedor')).not.toBeNull();
  });

  it('muestra un error claro cuando el proveedor falla', async () => {
    const crear = vi.fn(async () => {
      throw new Error('No se pudo conectar con el servidor local de imágenes.');
    });
    await montar({ claves: { gemini: true, openai: false }, crear, nubeAceptada: true });
    expect(q('gen-img-error')!.textContent).toContain('servidor local');
  });

  it('la primera vez en un proyecto pide confirmar el aviso de la nube antes de generar', async () => {
    const { crear } = await montar({ claves: { gemini: true, openai: false } });
    // No se ha generado nada todavía: primero el aviso de la nube.
    expect(crear).not.toHaveBeenCalled();
    const aviso = q('gen-img-aviso-nube');
    expect(aviso).not.toBeNull();
    expect(aviso!.textContent).toContain('Gemini');
    // Al aceptar, genera y lo recuerda para el proyecto.
    (q('gen-img-aceptar-nube') as HTMLElement).click();
    await asentar();
    expect(crear).toHaveBeenCalledOnce();
    expect(q('gen-img-imagen')).not.toBeNull();
    expect(localStorage.getItem('wc-imagen-nube-aceptada:demo')).toBe('1');
  });

  it('si ya se aceptó el aviso en el proyecto, genera sin volver a preguntar', async () => {
    const { crear } = await montar({ claves: { gemini: true, openai: false }, nubeAceptada: true });
    expect(q('gen-img-aviso-nube')).toBeNull();
    expect(crear).toHaveBeenCalledOnce();
  });
});
