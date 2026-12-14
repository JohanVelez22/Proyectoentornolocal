// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ListaVoces from '../src/renderer/componentes/voz/ListaVoces.vue';
import SeccionProveedoresVoz from '../src/renderer/componentes/voz/SeccionProveedoresVoz.vue';
import { useVoces } from '../src/renderer/composables/useVoces';
import { es } from '../src/renderer/i18n/es';

/**
 * La lista única de voces y los proveedores de voz (P4a), montados con dobles: nada suena, nada se
 * descarga y no se llama a Azure ni a ElevenLabs.
 */
const t = es.p4voz;
// Clave claramente falsa.
const CLAVE = 'azure-falsa-CENTINELA-dom-000000000000';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

async function montar(azureListo = false) {
  // El estado de las voces es de toda la ventana: cada prueba empieza sin nada cargado.
  Object.assign(useVoces().estado, {
    local: null,
    windows: [],
    proveedores: [],
    vocesNube: {},
    errorNube: {},
    cargado: false,
  });
  const azure = {
    id: 'azure',
    nombre: 'Azure AI Speech',
    region: azureListo ? 'eastus' : null,
    host: azureListo ? 'eastus.tts.speech.microsoft.com' : null,
    conClave: azureListo,
    aceptado: azureListo,
    listo: azureListo,
    motivo: azureListo ? null : 'sinRegion',
    destacadas: [
      {
        id: 'es-CO-GonzaloNeural',
        nombre: 'Gonzalo',
        idioma: 'es-CO',
        genero: 'm',
        recomendada: false,
      },
    ],
  };
  const vocesNube = {
    estado: vi.fn(async () => ({
      proveedores: [
        azure,
        {
          id: 'elevenlabs',
          nombre: 'ElevenLabs',
          region: null,
          host: 'api.elevenlabs.io',
          conClave: false,
          aceptado: false,
          listo: false,
          motivo: 'sinClave',
          destacadas: [],
        },
      ],
    })),
    guardar: vi.fn(async () => undefined),
    guardarClave: vi.fn(async () => undefined),
    borrarClave: vi.fn(async () => undefined),
    voces: vi.fn(async () => [
      {
        id: 'es-CO-SalomeNeural',
        nombre: 'Salome',
        idioma: 'es-CO',
        genero: 'f',
        recomendada: false,
      },
    ]),
    sintetizar: vi.fn(async () => ({ wav: new Uint8Array([82, 73, 70, 70]) })),
    cancelar: vi.fn(async () => undefined),
  };
  const vocesWindows = {
    listar: vi.fn(async () => [
      {
        id: 'sapi:Microsoft Sabina Desktop',
        origen: 'sapi',
        nombre: 'Microsoft Sabina Desktop',
        idioma: 'es-MX',
        genero: 'f',
      },
    ]),
    sintetizar: vi.fn(async () => ({
      wav: new Uint8Array([82, 73, 70, 70]),
      segundos: 1,
      frecuenciaHz: 16000,
    })),
    cancelar: vi.fn(async () => undefined),
  };
  const herramientas = {
    vozEstado: vi.fn(async () => ({
      motor: { instalado: false },
      kokoro: [],
      sinVozLocal: { tr: 'licencia', ja: 'motor', ko: 'ninguna', id: 'licencia' },
      voces: [
        {
          id: 'kokoro-es-dora',
          idioma: 'es_ES',
          nombre: 'Dora',
          tipo: 'kokoro',
          genero: 'f',
          instalado: false,
          recomendada: true,
        },
      ],
    })),
    vozSintetizar: vi.fn(),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    vocesNube,
    vocesWindows,
    herramientas,
    on: () => () => undefined,
  };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', name: 'inicio', component: { render: () => null } }],
  });
  await router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const eventos = { usar: vi.fn(), descargar: vi.fn(), configurar: vi.fn() };
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () => [
            h(ListaVoces, {
              conUsar: true,
              elegida: null,
              onUsar: eventos.usar,
              onDescargar: eventos.descargar,
              onConfigurar: eventos.configurar,
            }),
            h(SeccionProveedoresVoz),
          ]),
        ),
      ),
  });
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(el.querySelectorAll('[data-testid="voz-fila"]').length).toBe(3));
  await vi.waitFor(() =>
    expect(el.querySelectorAll('[data-testid="proveedor-voz"]').length).toBe(2),
  );
  await nextTick();
  const fila = (proveedor: string) =>
    el.querySelector<HTMLElement>(`[data-testid="voz-fila"][data-proveedor="${proveedor}"]`)!;
  return { el, fila, eventos, vocesNube, vocesWindows, herramientas };
}

function escribir(input: HTMLInputElement, valor: string): void {
  input.value = valor;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('lista única de voces (P4a)', () => {
  it('cada voz tiene «Escuchar» o el botón que la desbloquea: ningún botón gris', async () => {
    const { el, fila, eventos, vocesWindows } = await montar();
    // La recomendada va primero y lleva su insignia; le falta el programa de voz.
    const primera = el.querySelector<HTMLElement>('[data-testid="voz-fila"]')!;
    expect(primera.dataset['proveedor']).toBe('local');
    expect(primera.textContent).toContain(t.lista.recomendada);
    expect(primera.textContent).toContain(t.lista.falta.programa);
    expect(primera.querySelector('[data-testid="voz-escuchar-fila"]')).toBeNull();
    primera.querySelector<HTMLButtonElement>('[data-testid="voz-descargar"]')!.click();
    expect(eventos.descargar).toHaveBeenCalledTimes(1);
    // Azure sin configurar: «Configurar», no «Escuchar».
    expect(fila('azure').textContent).toContain(t.lista.enNube);
    fila('azure').querySelector<HTMLButtonElement>('[data-testid="voz-configurar"]')!.click();
    expect(eventos.configurar).toHaveBeenCalledWith('azure');
    // La de Windows ya suena: «Escuchar» pide la muestra en el idioma de la voz, y «Usar» la elige.
    fila('windows').querySelector<HTMLButtonElement>('[data-testid="voz-escuchar-fila"]')!.click();
    await vi.waitFor(() =>
      expect(vocesWindows.sintetizar).toHaveBeenCalledWith({
        voz: 'sapi:Microsoft Sabina Desktop',
        muestra: 'es-MX',
      }),
    );
    fila('windows').querySelector<HTMLButtonElement>('[data-testid="voz-usar"]')!.click();
    expect(eventos.usar).toHaveBeenCalledWith('windows:sapi:Microsoft Sabina Desktop');
    expect(el.querySelectorAll('[data-testid="lista-voces"] button[disabled]').length).toBe(0);
  });

  it('con el proveedor listo salen sus voces y «Escuchar» va como prueba, con la muestra', async () => {
    const { fila, vocesNube } = await montar(true);
    expect(vocesNube.voces).toHaveBeenCalledWith('azure', false);
    expect(fila('azure').textContent).toContain('Salome');
    fila('azure').querySelector<HTMLButtonElement>('[data-testid="voz-escuchar-fila"]')!.click();
    await vi.waitFor(() =>
      expect(vocesNube.sintetizar).toHaveBeenCalledWith({
        proveedor: 'azure',
        voz: 'es-CO-SalomeNeural',
        muestra: 'es-CO',
        origen: 'prueba',
      }),
    );
  });
});

describe('proveedores de voz (P4a)', () => {
  it('«Guardar» dice qué falta en vez de quedar gris, y solo guarda con el aviso aceptado', async () => {
    const { el, vocesNube } = await montar();
    const azure = el.querySelector<HTMLElement>(
      '[data-testid="proveedor-voz"][data-proveedor="azure"]',
    )!;
    const guardar = azure.querySelector<HTMLButtonElement>(
      '[data-testid="proveedor-voz-guardar"]',
    )!;
    const falta = (): string =>
      azure.querySelector('[data-testid="proveedor-voz-falta"]')?.textContent?.trim() ?? '';
    expect(guardar.disabled).toBe(false);
    expect(azure.querySelector('[data-testid="proveedor-voz-quitar"]')).toBeNull();
    guardar.click();
    await vi.waitFor(() => expect(falta()).toBe(t.proveedores.motivo.region));
    escribir(
      azure.querySelector<HTMLInputElement>('[data-testid="proveedor-voz-region"] input')!,
      'East US',
    );
    guardar.click();
    await vi.waitFor(() => expect(falta()).toBe(t.proveedores.motivo.regionForma));
    escribir(
      azure.querySelector<HTMLInputElement>('[data-testid="proveedor-voz-region"] input')!,
      'eastus',
    );
    guardar.click();
    await vi.waitFor(() => expect(falta()).toBe(t.proveedores.motivo.clave));
    escribir(
      azure.querySelector<HTMLInputElement>('[data-testid="proveedor-voz-clave"] input')!,
      CLAVE,
    );
    guardar.click();
    await vi.waitFor(() => expect(falta()).toBe(t.proveedores.motivo.aviso));
    expect(vocesNube.guardarClave).not.toHaveBeenCalled();
    expect(vocesNube.guardar).not.toHaveBeenCalled();
    // El aviso nombra el host oficial al que saldría el texto.
    const aviso = azure.querySelector<HTMLElement>('[data-testid="proveedor-voz-aviso"]')!;
    expect(aviso.textContent).toContain('eastus.tts.speech.microsoft.com');
    aviso.querySelector<HTMLElement>('.n-checkbox')!.click();
    await nextTick();
    guardar.click();
    await vi.waitFor(() => expect(vocesNube.guardar).toHaveBeenCalled());
    expect(vocesNube.guardarClave).toHaveBeenCalledWith('azure', CLAVE);
    expect(vocesNube.guardar).toHaveBeenCalledWith('azure', { region: 'eastus' }, true);
    // La clave escrita no se queda en la ventana.
    await vi.waitFor(() =>
      expect(
        azure.querySelector<HTMLInputElement>('[data-testid="proveedor-voz-clave"] input')!.value,
      ).toBe(''),
    );
    expect(el.innerHTML).not.toContain(CLAVE);
  });
});
