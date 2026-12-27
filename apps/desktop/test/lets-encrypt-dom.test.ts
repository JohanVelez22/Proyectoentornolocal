// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CertificadoLetsEncrypt from '../src/renderer/componentes/herramientas/CertificadoLetsEncrypt.vue';
import { cambiarIdioma } from '../src/renderer/i18n';
import type { CertificadoVista, PreparacionVista } from '@pel/core';

/**
 * Let's Encrypt (comodín, camino manual): la pantalla, con una API simulada. No toca red ni DNS ni
 * emite ningún certificado real.
 */

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  cambiarIdioma('es');
  vi.restoreAllMocks();
});

async function asentar(): Promise<void> {
  for (let i = 0; i < 8; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  for (let i = 0; i < 6; i++) await nextTick();
}

const PREP: PreparacionVista = {
  dominios: ['*.midominio.com', 'midominio.com'],
  retos: [{ nombre: '_acme-challenge.midominio.com', tipo: 'TXT', valor: 'VALOR-TXT-abc123' }],
  terminos: 'https://ejemplo/tos',
  pruebas: true,
};

const CERT: CertificadoVista = {
  id: 'midominio.com',
  dominios: ['*.midominio.com', 'midominio.com'],
  emitido: '2027-01-01T00:00:00.000Z',
  caducidad: '2027-04-01T00:00:00.000Z',
  diasRestantes: 80,
  renovar: false,
};

function apiFalsa(
  lista: CertificadoVista[],
  terminosUrl: string | null = 'https://letsencrypt.org/tos',
) {
  const certs = [...lista];
  const abrirUrl = vi.fn(async () => undefined);
  const acme = {
    estado: vi.fn(async () => null as PreparacionVista | null),
    terminos: vi.fn(async () => terminosUrl),
    preparar: vi.fn(async () => PREP),
    finalizar: vi.fn(async () => {
      certs.push(CERT);
      return CERT;
    }),
    cancelar: vi.fn(async () => undefined),
    listar: vi.fn(async () => [...certs]),
    borrar: vi.fn(async (id: string) => {
      const i = certs.findIndex((c) => c.id === id);
      if (i >= 0) certs.splice(i, 1);
    }),
  };
  return { acme, abrirUrl };
}

async function montar(
  lista: CertificadoVista[] = [],
  terminosUrl: string | null = 'https://letsencrypt.org/tos',
) {
  const { acme, abrirUrl } = apiFalsa(lista, terminosUrl);
  (window as unknown as { entorno: unknown }).entorno = { acme, sistema: { abrirUrl } };
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: vi.fn(async () => undefined) },
    configurable: true,
  });
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(CertificadoLetsEncrypt)),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await asentar();
  return { acme, abrirUrl };
}

const porId = (id: string): HTMLElement | null =>
  document.body.querySelector(`[data-testid="${id}"]`);

/** Escribe el dominio y, con `@focus`, deja que se cargue el enlace de términos. */
async function escribirDominio(valor = 'midominio.com'): Promise<void> {
  const input = porId('le-dominio')!.querySelector('input')!;
  input.dispatchEvent(new Event('focus'));
  input.value = valor;
  input.dispatchEvent(new Event('input'));
  await asentar();
}

/** Marca la casilla «Acepto los términos» (clic en la raíz del NCheckbox). */
function aceptarTerminos(): void {
  (porId('le-terminos') as HTMLElement).click();
}

describe('Let’s Encrypt: la pantalla', () => {
  it('empieza sin certificados y con el botón de pedir deshabilitado sin dominio', async () => {
    await montar();
    expect(porId('lets-encrypt')).not.toBeNull();
    expect(porId('le-sin')).not.toBeNull();
    const pedir = porId('le-pedir') as HTMLButtonElement;
    expect(pedir.disabled).toBe(true);
  });

  it('muestra un certificado guardado con sus días restantes', async () => {
    await montar([CERT]);
    expect(porId('le-sin')).toBeNull();
    expect(porId('le-lista')!.textContent).toContain('midominio.com');
    expect(porId('le-lista')!.textContent).toContain('80');
  });

  it('a 7 días o menos el aviso es urgente (renovar ya)', async () => {
    await montar([{ ...CERT, diasRestantes: 5, renovar: true }]);
    const texto = porId('le-lista')!.textContent ?? '';
    expect(texto).toContain('5');
    expect(texto).toContain('renueve ya');
  });

  it('exige aceptar los términos: con dominio válido pero sin marcar, pedir sigue deshabilitado', async () => {
    await montar();
    await escribirDominio();
    const pedir = porId('le-pedir') as HTMLButtonElement;
    expect(pedir.disabled).toBe(true);
    aceptarTerminos();
    await asentar();
    expect(pedir.disabled).toBe(false);
  });

  it('pide el certificado, muestra el registro TXT y luego lo emite', async () => {
    const { acme } = await montar();
    await escribirDominio();
    aceptarTerminos();
    await asentar();

    const pedir = porId('le-pedir') as HTMLButtonElement;
    expect(pedir.disabled).toBe(false);
    pedir.click();
    await asentar();

    expect(acme.preparar).toHaveBeenCalledWith(['*.midominio.com', 'midominio.com'], true);
    expect(porId('le-pasos')).not.toBeNull();
    expect(porId('le-reto-valor')!.textContent).toContain('VALOR-TXT-abc123');

    (porId('le-emitir') as HTMLButtonElement).click();
    await asentar();
    expect(acme.finalizar).toHaveBeenCalled();
    expect(porId('le-lista')).not.toBeNull();
    expect(porId('le-lista')!.textContent).toContain('midominio.com');
  });

  it('el enlace de términos abre una dirección https con el navegador del sistema', async () => {
    const { abrirUrl } = await montar([], 'https://letsencrypt.org/tos');
    await escribirDominio();
    const enlace = porId('le-terminos-enlace');
    expect(enlace).not.toBeNull();
    (enlace as HTMLButtonElement).click();
    await asentar();
    expect(abrirUrl).toHaveBeenCalledWith('https://letsencrypt.org/tos');
  });

  it('nunca abre un enlace de términos que no sea https', async () => {
    const { abrirUrl } = await montar([], 'http://inseguro.example/tos');
    await escribirDominio();
    const enlace = porId('le-terminos-enlace');
    expect(enlace).not.toBeNull();
    (enlace as HTMLButtonElement).click();
    await asentar();
    expect(abrirUrl).not.toHaveBeenCalled();
  });
});
