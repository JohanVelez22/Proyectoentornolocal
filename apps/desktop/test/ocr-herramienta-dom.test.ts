// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ImagenATexto from '../src/renderer/componentes/herramientas/ImagenATexto.vue';
import { borrarHistorialOcr } from '../src/renderer/utilidades/ocrHistorial';
import { diccionarios } from '../src/renderer/i18n';

/**
 * Imagen a texto (ronda del usuario, al estilo de Frog) en la ventana, con el puente simulado:
 * modos, opciones del modo código, palabras dudosas, códigos, enlaces, capturar un área, historial
 * en memoria, copiar solo y el atajo global que solo se registra si se activa.
 */
const montados: { app: App; el: HTMLElement }[] = [];
beforeEach(() => {
  borrarHistorialOcr();
  try {
    localStorage.clear();
  } catch {
    // sin almacenamiento
  }
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
});

const esperar = async (): Promise<void> => {
  for (let i = 0; i < 6; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
};

const PNG = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==',
  ),
  (c) => c.charCodeAt(0),
);

const idiomas = ['spa', 'eng', 'fra', 'deu', 'por', 'ita'].map((id) => ({
  id,
  instalado: id === 'spa' || id === 'eng',
  bytes: 1000,
  bloqueado: false,
}));

const resultado = {
  texto: 'Visite https://example.com o llame al +34 912 345 678\nXK7Q-9M2P',
  confianza: 88,
  idiomas: ['spa'],
  segundos: 1.2,
  modo: 'texto',
  palabras: [
    { texto: 'Visite', confianza: 95, linea: 0 },
    { texto: 'https://example.com', confianza: 91, linea: 0 },
    { texto: 'XK7Q-9M2P', confianza: 42, linea: 1 },
  ],
  codigos: [
    { formato: 'QRCode', texto: 'https://example.org/q' },
    { formato: 'EAN13', texto: '7501031311309' },
  ],
  enlaces: [
    { tipo: 'url', valor: 'https://example.com' },
    { tipo: 'telefono', valor: '+34 912 345 678' },
  ],
  corregido: false,
  pasada: 'procesada 3',
};

async function montar() {
  const oyentes = new Map<string, () => void>();
  const sistema = {
    copiar: vi.fn(async () => undefined),
    elegirArchivo: vi.fn(async () => 'C:\\a.png'),
    guardarArchivo: vi.fn(async () => null),
    abrirUrl: vi.fn(async () => undefined),
  };
  const herramientas = {
    ocrEstado: vi.fn(async () => ({ disponible: true, idiomas })),
    leerImagen: vi.fn(async () => ({
      nombre: 'a.png',
      tipo: 'png',
      ancho: 1,
      alto: 1,
      bytes: PNG,
    })),
    ocrReconocer: vi.fn(async () => structuredClone(resultado)),
    ocrCancelar: vi.fn(async () => undefined),
  };
  let pendiente: unknown = null;
  const captura = {
    iniciar: vi.fn(async () => ({ ok: true })),
    tomarPendiente: vi.fn(async (destino?: string) => {
      const p = destino === 'ocr' ? pendiente : null;
      pendiente = null;
      return p;
    }),
    leer: vi.fn(async () => ({
      config: { atajo: null, atajoTexto: null, formato: 'png' },
      sistema: { disponible: true, permiso: 'no_aplica' },
      atajoActivo: false,
      atajoOcupado: false,
      atajoTextoActivo: false,
      atajoTextoOcupado: false,
    })),
    guardarConfig: vi.fn(async (c: { atajoTexto?: string | null }) => ({
      config: { atajo: null, atajoTexto: c.atajoTexto ?? null, formato: 'png' },
      atajo: { ok: true },
    })),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    sistema,
    herramientas,
    captura,
    infoArchivo: { elegir: vi.fn() },
    on: (evento: string, fn: () => void) => {
      oyentes.set(evento, fn);
      return () => oyentes.delete(evento);
    },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(ImagenATexto))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  const pulsar = async (texto: string): Promise<void> => {
    const b = [...el.querySelectorAll('button')].find((x) =>
      (x.textContent ?? '').trim().startsWith(texto),
    ) as HTMLButtonElement | undefined;
    expect(b, texto).toBeTruthy();
    b!.click();
    await esperar();
  };
  return {
    el,
    sistema,
    herramientas,
    captura,
    oyentes,
    pulsar,
    dejarPendiente: (p: unknown) => (pendiente = p),
  };
}

describe('Imagen a texto: lo nuevo', () => {
  it('ofrece los cuatro modos; el de código muestra sus opciones y las manda al leer', async () => {
    const m = await montar();
    const modos = [...m.el.querySelectorAll('[data-modo]')].map((x) => x.getAttribute('data-modo'));
    expect(modos).toEqual(['texto', 'codigo', 'tabla', 'linea']);
    expect(m.el.querySelector('[data-testid="ocr-opciones-codigo"]')).toBeNull();
    (m.el.querySelector('[data-modo="codigo"] input') as HTMLInputElement).click();
    await esperar();
    expect(m.el.querySelector('[data-testid="ocr-opciones-codigo"]')).toBeTruthy();
    expect(m.el.textContent).toContain('Corregir confusiones típicas');
    await m.pulsar('Elegir imagen');
    await m.pulsar('Leer texto');
    const [, idiomasLlamada, opciones] = m.herramientas.ocrReconocer.mock.calls[0] as unknown as [
      Uint8Array,
      string[],
      Record<string, unknown>,
    ];
    expect(idiomasLlamada).toEqual(['spa']);
    expect(opciones).toMatchObject({
      modo: 'codigo',
      listaBlanca: 'A-Z0-9-',
      patron: 'alfanumerico',
      corregir: true,
      codigos: true,
    });
    // Lo que cruza el puente debe poder clonarse (sin Proxy de Vue).
    expect(() => structuredClone(opciones)).not.toThrow();
  });

  it('resalta las palabras dudosas, lista códigos y enlaces, y solo abre lo que es abrible', async () => {
    const m = await montar();
    await m.pulsar('Elegir imagen');
    await m.pulsar('Leer texto');
    const dudosas = [...m.el.querySelectorAll('[data-testid="ocr-confianza"] mark.dudosa')];
    expect(dudosas.map((x) => x.textContent)).toEqual(['XK7Q-9M2P']);
    const codigos = m.el.querySelector('[data-testid="ocr-codigos"]')!;
    expect(codigos.textContent).toContain('QRCode');
    expect(codigos.textContent).toContain('7501031311309');
    const enlaces = m.el.querySelector('[data-testid="ocr-enlaces"]')!;
    const url = enlaces.querySelector('[data-tipo="url"]')!;
    const tel = enlaces.querySelector('[data-tipo="telefono"]')!;
    expect([...tel.querySelectorAll('button')].map((b) => b.textContent?.trim())).toEqual([
      'Copiar',
    ]);
    const abrir = [...url.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Abrir',
    )!;
    abrir.click();
    await esperar();
    expect(m.sistema.abrirUrl).toHaveBeenCalledWith('https://example.com/');
    // El texto se puede corregir: entonces la vista resaltada (ya desfasada) se oculta.
    const area = m.el.querySelector('[data-testid="ocr-texto"] textarea') as HTMLTextAreaElement;
    expect(area.value).toBe(resultado.texto);
    area.value = 'corregido';
    area.dispatchEvent(new Event('input'));
    await esperar();
    expect(m.el.querySelector('[data-testid="ocr-confianza"]')).toBeNull();
  });

  it('«Capturar un área» abre el selector en modo texto y la región que llega se lee sola', async () => {
    const m = await montar();
    await m.pulsar('Capturar un área');
    expect(m.captura.iniciar).toHaveBeenCalledWith('texto');
    m.dejarPendiente({ bytes: PNG, ancho: 1, alto: 1 });
    m.oyentes.get('captura:imagen-ocr')!();
    await esperar();
    await esperar();
    expect(m.captura.tomarPendiente).toHaveBeenLastCalledWith('ocr');
    expect(m.herramientas.ocrReconocer).toHaveBeenCalledTimes(1);
    expect(m.el.textContent).toContain('Captura de pantalla');
  });

  it('historial en memoria que se puede borrar; copiar solo si se pidió', async () => {
    const m = await montar();
    await m.pulsar('Elegir imagen');
    await m.pulsar('Leer texto');
    expect(m.sistema.copiar).not.toHaveBeenCalled();
    expect(m.el.querySelectorAll('[data-testid="ocr-historial"] li').length).toBe(1);
    // Copiar al terminar.
    const copiarAuto = [...m.el.querySelectorAll('.n-checkbox')].find((l) =>
      (l.textContent ?? '').includes('Copiar el texto al portapapeles al terminar'),
    ) as HTMLElement;
    copiarAuto.click();
    await esperar();
    await m.pulsar('Leer texto');
    expect(m.sistema.copiar).toHaveBeenCalledWith(resultado.texto);
    expect(m.el.querySelectorAll('[data-testid="ocr-historial"] li').length).toBe(2);
    (m.el.querySelector('[data-testid="ocr-borrar-historial"]') as HTMLButtonElement).click();
    await esperar();
    expect(m.el.querySelector('[data-testid="ocr-historial"]')).toBeNull();
  });

  it('el texto de una imagen no aparece bajo otra que se abrió mientras se leía', async () => {
    const m = await montar();
    await m.pulsar('Elegir imagen');
    let terminar: (v: unknown) => void = () => undefined;
    m.herramientas.ocrReconocer.mockImplementationOnce(
      () => new Promise((r) => (terminar = r as (v: unknown) => void)),
    );
    await m.pulsar('Leer texto');
    // Llega otra imagen (soltada, pegada o elegida) antes de que termine la lectura.
    m.dejarPendiente({ bytes: PNG, ancho: 1, alto: 1 });
    m.herramientas.ocrReconocer.mockImplementationOnce(() => new Promise(() => undefined));
    m.oyentes.get('captura:imagen-ocr')!();
    await esperar();
    expect(m.el.textContent).toContain('Captura de pantalla');
    terminar(structuredClone(resultado));
    await esperar();
    await esperar();
    // Antes salía el texto de la primera imagen bajo la miniatura de la segunda.
    const area = m.el.querySelector<HTMLTextAreaElement>('textarea');
    expect(area?.value ?? '').not.toContain('XK7Q-9M2P');
    expect(m.el.querySelectorAll('[data-testid="ocr-historial"] li').length).toBe(0);
  });

  it('cancelar la lectura no se presenta como un error', async () => {
    const m = await montar();
    await m.pulsar('Elegir imagen');
    m.herramientas.ocrReconocer.mockRejectedValueOnce({ codigo: 'herramientas.ocr_cancelada' });
    await m.pulsar('Leer texto');
    // Antes salía la notificación roja de error con «Pedir ayuda a Zen-Pas».
    expect(document.querySelector('[data-testid="pedir-ayuda-zenpas"]')).toBeNull();
    expect(document.body.textContent).toContain('Lectura cancelada.');
  });

  it('el atajo global de «capturar y leer» no se registra hasta activarlo', async () => {
    const m = await montar();
    expect(m.captura.guardarConfig).not.toHaveBeenCalled();
    const sw = m.el.querySelector('[data-testid="ocr-atajo"]') as HTMLElement;
    expect(sw).toBeTruthy();
    sw.click();
    await esperar();
    expect(m.captura.guardarConfig).toHaveBeenCalledWith({ atajoTexto: 'Ctrl+Alt+Shift+T' });
  });
});

describe('Imagen a texto sin idiomas (QA 0.2.2, H-15)', () => {
  it('recomienda solo el idioma de la interfaz y pliega los demás en «Más idiomas…»', async () => {
    for (const i of idiomas) i.instalado = false;
    try {
      document.documentElement.lang = 'es';
      const { el } = await montar();
      const recomendado = el.querySelector('[data-testid="ocr-recomendado"]')!;
      expect(recomendado).not.toBeNull();
      const mas = recomendado.querySelector(
        '[data-testid="ocr-mas-idiomas"]',
      ) as HTMLDetailsElement;
      expect(mas.open).toBe(false);
      expect(mas.querySelector('summary')!.textContent).toBe(diccionarios.es.qa022.ocr.masIdiomas);
      // Fuera del plegable, un solo idioma: el español.
      const visibles = [...recomendado.children].filter((c) => c !== mas);
      expect(visibles).toHaveLength(1);
      expect(visibles[0]!.textContent).toMatch(/Español/i);
      // «Leer texto» apagado dice por qué al pasar por encima.
      const leer = el.querySelector('[data-testid="ocr-leer"]') as HTMLButtonElement;
      expect(leer.disabled).toBe(true);
      leer.parentElement!.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
      await vi.waitFor(() =>
        expect(document.body.textContent).toContain(
          diccionarios.es.herramientas.imagenATexto.sinIdiomas,
        ),
      );
    } finally {
      for (const i of idiomas) i.instalado = i.id === 'spa' || i.id === 'eng';
    }
  });
});
