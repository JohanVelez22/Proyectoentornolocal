// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Certificados from '../src/renderer/componentes/herramientas/Certificados.vue';
import { validarDominios } from '../src/renderer/utilidades/herramientas';

// F32: se abría «Guardar como» y solo después salía «Hay un dominio o IP no válido» sin decir cuál.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

async function montar(caCreada: boolean) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const guardarArchivo = vi.fn(async () => 'C:\\x\\a.crt');
  const emitirCertificado = vi.fn(async () => ({ certificado: 'a.crt', clave: 'a.key' }));
  (window as unknown as { entorno: unknown }).entorno = {
    https: { estado: vi.fn(async () => ({ caCreada, caInstalada: caCreada, puerto: 443 })) },
    sistema: { guardarArchivo },
    herramientas: { emitirCertificado },
  };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'inicio', component: { render: () => h('div') } },
      { path: '/ajustes', name: 'ajustes', component: { render: () => h('div') } },
    ],
  });
  await router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(Certificados))),
      ),
  });
  app.use(pinia).use(router);
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(el.querySelector('textarea')).not.toBeNull());
  await nextTick();
  return { el, router, guardarArchivo, emitirCertificado };
}

async function escribir(el: HTMLElement, v: string): Promise<void> {
  const area = el.querySelector('textarea')!;
  area.value = v;
  area.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
  await nextTick();
}

const emitir = (el: HTMLElement): HTMLButtonElement =>
  [...el.querySelectorAll('button')].find((b) =>
    b.textContent?.includes('Emitir'),
  ) as HTMLButtonElement;

describe('validarDominios (por nombre)', () => {
  it('dice qué nombre falla y por qué', () => {
    const r = validarDominios('mi app!!, ñandu.test, localhost, 999.1.1.1, *.x, ok.test');
    // «mi» y «app!!» se separan por el espacio: ambos son nombres sueltos.
    expect(r.errores?.some((e) => e.includes('app!!'))).toBe(true);
    expect(r.errores?.some((e) => e.includes('ñandu.test'))).toBe(true);
    expect(r.errores?.some((e) => e.includes('999.1.1.1') && e.includes('0 a 255'))).toBe(true);
    expect(r.errores?.some((e) => e.includes('*.x') && e.includes('comodín'))).toBe(true);
    expect(r.errores?.some((e) => e.includes('localhost'))).toBe(false);
    expect(r.errores?.some((e) => e.includes('ok.test'))).toBe(false);
    const largo = validarDominios('a'.repeat(300) + '.test');
    expect(largo.errores?.[0]).toMatch(/demasiado largo/);
    expect(largo.errores?.[0]?.length).toBeLessThan(200);
  });

  it('acepta nombres, comodines, IPv4 e IPv6 válidos', () => {
    expect(
      validarDominios('a.test *.b.test 127.0.0.1 ::1 [::1] localhost').errores,
    ).toBeUndefined();
  });
});

describe('Certificados: validar antes del diálogo', () => {
  it('con un nombre no válido lo dice junto al campo y NO abre «Guardar como»', async () => {
    const { el, guardarArchivo, emitirCertificado } = await montar(true);
    await escribir(el, 'localhost, 999.1.1.1');
    const lista = el.querySelector('[data-errores-dominio]');
    expect(lista?.textContent).toContain('999.1.1.1');
    expect(el.querySelector('textarea')!.getAttribute('aria-invalid')).toBe('true');
    emitir(el).click();
    await nextTick();
    expect(guardarArchivo).not.toHaveBeenCalled();
    expect(emitirCertificado).not.toHaveBeenCalled();
  });

  it('con nombres válidos pide dónde guardar y emite', async () => {
    const { el, guardarArchivo, emitirCertificado } = await montar(true);
    await escribir(el, 'mitienda.test');
    emitir(el).click();
    await vi.waitFor(() => expect(emitirCertificado).toHaveBeenCalled());
    expect(guardarArchivo).toHaveBeenCalledOnce();
  });

  it('sin la autoridad avisa arriba, con el botón para instalarla en Ajustes, y no abre el diálogo', async () => {
    const { el, router, guardarArchivo } = await montar(false);
    await vi.waitFor(() => expect(el.querySelector('[data-sin-ca]')).not.toBeNull());
    expect(el.querySelector('[data-sin-ca]')!.textContent).not.toMatch(/sección HTTPS/);
    await escribir(el, 'mitienda.test');
    expect(emitir(el).disabled).toBe(true);
    expect(guardarArchivo).not.toHaveBeenCalled();
    const instalar = [...el.querySelectorAll('[data-sin-ca] button')].find((b) =>
      b.textContent?.includes('Instalar la CA'),
    ) as HTMLElement;
    instalar.click();
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('ajustes'));
    expect(router.currentRoute.value.query['foco']).toBe('https');
  });
});
