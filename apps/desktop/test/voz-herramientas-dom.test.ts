// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ImagenATexto from '../src/renderer/componentes/herramientas/ImagenATexto.vue';
import TextoAVoz from '../src/renderer/componentes/herramientas/TextoAVoz.vue';
import VozATexto from '../src/renderer/componentes/herramientas/VozATexto.vue';

/**
 * Imagen a texto, texto a voz y voz a texto (G2d) en la ventana: con el puente simulado, sin
 * núcleo ni procesos. Se comprueba qué se ve y qué se llama (y qué no) en cada estado.
 */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

const esperar = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
};

async function montar(componente: Component, herramientas: Record<string, unknown>) {
  const sistema = {
    copiar: vi.fn(async () => undefined),
    elegirArchivo: vi.fn(async () => null),
    guardarArchivo: vi.fn(async () => null),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    sistema,
    herramientas,
    captura: { tomarPendiente: vi.fn(async () => null) },
    infoArchivo: { elegir: vi.fn(async () => ({ tipo: 'archivo', ruta: 'C:\\a.wav' })) },
    on: () => () => undefined,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(componente))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, sistema };
}

const idiomasOcr = (instalados: string[]) =>
  ['spa', 'eng', 'fra', 'deu', 'por', 'ita'].map((id) => ({
    id,
    instalado: instalados.includes(id),
    bytes: 10_000_000,
  }));

describe('Imagen a texto', () => {
  it('sin idiomas instalados avisa, no deja leer y lista los datos opcionales con su tamaño', async () => {
    const herramientas = {
      ocrEstado: vi.fn(async () => ({ disponible: true, idiomas: idiomasOcr([]) })),
      ocrReconocer: vi.fn(),
      leerImagen: vi.fn(),
    };
    const { el } = await montar(ImagenATexto, herramientas);
    expect(el.querySelector('[data-testid="ocr-sin-idiomas"]')).toBeTruthy();
    // Sin idiomas, instalar uno es el primer paso: la sección va antes que el resto.
    expect(
      el.querySelector('[data-testid="ocr-datos-idioma"]')!.classList.contains('primero'),
    ).toBe(true);
    const leer = [...el.querySelectorAll('button')].find((b) =>
      (b.textContent ?? '').includes('Leer texto'),
    ) as HTMLButtonElement;
    expect(leer.disabled).toBe(true);
    // Seis idiomas opcionales, ninguno instalado, cada uno con su botón de instalar (y tamaño).
    expect(el.querySelectorAll('[data-testid="motor-local"]').length).toBe(6);
    expect(el.querySelectorAll('[data-testid="motor-instalar"]').length).toBe(6);
    expect(el.textContent).toContain('9,54 MB');
    expect(herramientas.ocrReconocer).not.toHaveBeenCalled();
  });

  it('lee con una lista de idiomas simple (un Proxy de Vue no cruza el puente de Electron)', async () => {
    // El PNG mínimo de 1×1 que declara su cabecera.
    const png = Uint8Array.from(
      atob(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==',
      ),
      (c) => c.charCodeAt(0),
    );
    const ocrReconocer = vi.fn(async (_b: Uint8Array, idiomas: string[]) => {
      // Lo que llega al puente debe poder clonarse: con un Proxy de Vue esto lanza.
      structuredClone(idiomas);
      return { texto: 'Hola', confianza: 90, idiomas, segundos: 1 };
    });
    const herramientas = {
      ocrEstado: vi.fn(async () => ({ disponible: true, idiomas: idiomasOcr(['spa', 'eng']) })),
      leerImagen: vi.fn(async () => ({
        nombre: 'a.png',
        tipo: 'png',
        ancho: 1,
        alto: 1,
        bytes: png,
      })),
      ocrReconocer,
    };
    const { el, sistema } = await montar(ImagenATexto, herramientas);
    sistema.elegirArchivo.mockResolvedValueOnce('C:\\a.png' as never);
    const pulsar = async (texto: string): Promise<void> => {
      const b = [...el.querySelectorAll('button')].find((x) =>
        (x.textContent ?? '').trim().startsWith(texto),
      ) as HTMLButtonElement;
      expect(b, texto).toBeTruthy();
      b.click();
      await esperar();
    };
    await pulsar('Elegir imagen');
    await pulsar('Leer texto');
    expect(ocrReconocer).toHaveBeenCalledTimes(1);
    expect(ocrReconocer.mock.calls[0]![1]).toEqual(['spa']);
    expect(
      (el.querySelector('[data-testid="ocr-texto"] textarea') as HTMLTextAreaElement).value,
    ).toBe('Hola');
  });

  it('con un idioma instalado ofrece elegirlo y nada se instala por sí solo', async () => {
    const herramientas = {
      ocrEstado: vi.fn(async () => ({ disponible: true, idiomas: idiomasOcr(['spa']) })),
      ocrInstalarIdioma: vi.fn(),
      ocrReconocer: vi.fn(),
    };
    const { el } = await montar(ImagenATexto, herramientas);
    expect(el.querySelector('[data-testid="ocr-sin-idiomas"]')).toBeNull();
    expect(
      el.querySelector('[data-testid="ocr-datos-idioma"]')!.classList.contains('primero'),
    ).toBe(false);
    expect(el.textContent).toContain('Español');
    expect(herramientas.ocrInstalarIdioma).not.toHaveBeenCalled();
  });
});

const estadoVoz = (motor: Record<string, unknown>, instaladas: string[] = []) => ({
  motor: {
    instalado: false,
    version: null,
    bytes: 24_805_859,
    bloqueado: false,
    ...motor,
  },
  voces: [
    {
      id: 'kokoro-es-dora',
      idioma: 'es_ES',
      nombre: 'Dora',
      calidad: 'high',
      tipo: 'kokoro',
      paquete: 'kokoro-multi-lang-v1_0',
    },
    {
      id: 'es_ES-davefx-medium',
      idioma: 'es_ES',
      nombre: 'Davefx',
      calidad: 'medium',
      tipo: 'piper',
      paquete: 'es_ES-davefx-medium',
    },
    {
      id: 'es_MX-claude-high',
      idioma: 'es_MX',
      nombre: 'Claude',
      calidad: 'high',
      tipo: 'piper',
      paquete: 'es_MX-claude-high',
    },
    {
      id: 'en_US-amy-low',
      idioma: 'en_US',
      nombre: 'Amy',
      calidad: 'low',
      tipo: 'piper',
      paquete: 'en_US-amy-low',
    },
  ].map((v) => ({
    ...v,
    instalado: instaladas.includes(v.paquete),
    bytes: 63_000_000,
  })),
  kokoro: [
    {
      id: 'kokoro-multi-lang-v1_0',
      instalado: instaladas.includes('kokoro-multi-lang-v1_0'),
      bytes: 349_886_476,
      idiomas: ['es_ES', 'en_US'],
      voces: 1,
    },
  ],
});

describe('Texto a voz', () => {
  it('sin el programa de voz lo ofrece (sin aviso de bloqueo) y las voces esperan a que esté instalado', async () => {
    const herramientas = {
      vozEstado: vi.fn(async () => estadoVoz({})),
      vozInstalarMotor: vi.fn(async () => undefined),
      vozInstalarVoz: vi.fn(),
    };
    const { el } = await montar(TextoAVoz, herramientas);
    // Ya no hay un aviso de herramienta bloqueada: el programa tiene huella oficial.
    expect(el.querySelector('[data-testid="voz-bloqueada"]')).toBeNull();
    expect(el.textContent).toContain('sherpa-onnx');
    expect(el.textContent).not.toContain('bloqueada');
    // Ni el cuadro de texto ni «Escuchar»: sin programa no hay nada que reproducir.
    expect(el.querySelector('[data-testid="voz-texto"]')).toBeNull();
    const botones = [
      ...el.querySelectorAll('[data-testid="motor-instalar"]'),
    ] as HTMLButtonElement[];
    // Programa, paquete de Kokoro y las dos voces de Piper en español (el filtro empieza en el
    // idioma de la app; la inglesa no se ve hasta elegir «Todos los idiomas»).
    expect(botones.length).toBe(4);
    expect(el.querySelector('[data-testid="voz-kokoro"]')?.textContent).toContain('Dora');
    const piper = el.querySelector('[data-testid="voz-piper"]')!;
    expect(piper.textContent).not.toContain('Amy');
    // La calidad va con color y texto: media en naranja, alta en verde.
    const insignias = [...piper.querySelectorAll('[data-testid="insignia-calidad"]')];
    expect(insignias.map((i) => i.getAttribute('data-nivel'))).toEqual(['media', 'alta']);
    expect(insignias[0]!.textContent).toContain('media');
    // El programa se puede instalar; las voces, hasta que esté el programa, no.
    expect(botones[0]!.disabled).toBe(false);
    expect(botones.slice(1).every((b) => b.disabled)).toBe(true);
    botones.slice(1).forEach((b) => b.click());
    await esperar();
    expect(herramientas.vozInstalarVoz).not.toHaveBeenCalled();
    // Nada se descarga por sí solo: solo al pulsar (y el núcleo exige `confirmado: true`).
    expect(herramientas.vozInstalarMotor).not.toHaveBeenCalled();
  });

  it('con programa y voz instalados muestra el texto, la velocidad y escuchar con su tope', async () => {
    const herramientas = {
      vozEstado: vi.fn(async () =>
        estadoVoz({ instalado: true, version: '1.13.8', bloqueado: false }, [
          'es_ES-davefx-medium',
        ]),
      ),
      vozSintetizar: vi.fn(),
    };
    const { el } = await montar(TextoAVoz, herramientas);
    expect(el.querySelector('[data-testid="voz-bloqueada"]')).toBeNull();
    expect(el.querySelector('[data-testid="voz-texto"]')).toBeTruthy();
    const escuchar = el.querySelector('[data-testid="voz-escuchar"]') as HTMLButtonElement;
    // Sin texto no se puede escuchar.
    expect(escuchar.disabled).toBe(true);
    expect(el.textContent).toContain('0 de 5000 caracteres');
    expect(herramientas.vozSintetizar).not.toHaveBeenCalled();
  });
});

describe('Texto a voz: al salir de la herramienta', () => {
  it('la muestra de una voz que aún se estaba generando no suena después de salir', async () => {
    const contextos = vi.fn();
    vi.stubGlobal(
      'AudioContext',
      class {
        constructor() {
          contextos();
        }
        decodeAudioData() {
          return Promise.resolve({});
        }
        createBufferSource() {
          return { connect: () => undefined, start: () => undefined, stop: () => undefined };
        }
        close() {
          return Promise.resolve();
        }
      },
    );
    let terminar: (v: unknown) => void = () => undefined;
    const herramientas = {
      vozEstado: vi.fn(async () =>
        estadoVoz({ instalado: true, version: '1.13.8' }, ['es_ES-davefx-medium']),
      ),
      vozSintetizar: vi.fn(() => new Promise((r) => (terminar = r))),
      vozCancelar: vi.fn(async () => undefined),
    };
    const { el } = await montar(TextoAVoz, herramientas);
    const probar = [...el.querySelectorAll('[data-testid="voz-piper"] button')].find((b) =>
      (b.textContent ?? '').includes('Probar'),
    ) as HTMLButtonElement;
    expect(probar).toBeTruthy();
    probar.click();
    await esperar();
    expect(herramientas.vozSintetizar).toHaveBeenCalledTimes(1);
    const { app, el: raiz } = montados.pop()!;
    app.unmount();
    raiz.remove();
    terminar({ wav: new Uint8Array(44), segundos: 1 });
    await esperar();
    // Antes sonaba en la pantalla siguiente, sin botón para pararla.
    expect(contextos).not.toHaveBeenCalled();
  });
});

const estadoStt = (motor: Record<string, unknown>, modelos: string[] = []) => ({
  motor: {
    instalado: false,
    version: null,
    bytes: 8_194_445,
    bloqueado: false,
    ...motor,
  },
  modelos: ['tiny', 'base', 'small'].map((id) => ({
    id,
    instalado: modelos.includes(id),
    bytes: 77_000_000,
  })),
  formatos: ['wav', 'mp3', 'ogg', 'flac'],
  idiomas: ['auto', 'es', 'en'],
});

describe('Voz a texto', () => {
  it('avisa del tiempo sin tarjeta gráfica y de los formatos, y sin motor no deja grabar ni transcribir', async () => {
    const herramientas = {
      transcripcionEstado: vi.fn(async () => estadoStt({})),
      transcribirArchivo: vi.fn(),
      transcribirGrabacion: vi.fn(),
    };
    const { el } = await montar(VozATexto, herramientas);
    expect(el.querySelector('[data-testid="stt-aviso-tiempo"]')?.textContent).toMatch(/procesador/);
    expect(el.textContent).toContain('WAV, MP3, OGG, FLAC');
    expect(el.textContent).toMatch(/M4A, AAC/);
    expect((el.querySelector('[data-testid="stt-grabar"]') as HTMLButtonElement).disabled).toBe(
      true,
    );
    expect(
      (el.querySelector('[data-testid="stt-transcribir"]') as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(herramientas.transcribirArchivo).not.toHaveBeenCalled();
  });

  it('H-12: mientras llega el estado solo hay un esqueleto (sin «Formatos admitidos: .» ni listas vacías)', async () => {
    let soltar: (v: unknown) => void = () => undefined;
    const herramientas = {
      transcripcionEstado: vi.fn(() => new Promise((r) => (soltar = r))),
      transcribirArchivo: vi.fn(),
      transcribirGrabacion: vi.fn(),
    };
    const { el } = await montar(VozATexto, herramientas);
    expect(el.querySelector('[data-testid="stt-cargando"]')).not.toBeNull();
    expect(el.querySelector('[role="status"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="zona-stt"]')).toBeNull();
    expect(el.querySelector('[data-testid="stt-preparar"]')).toBeNull();
    expect(el.textContent).not.toMatch(/:\s*\.\s/);
    soltar(estadoStt({}));
    await esperar();
    expect(el.querySelector('[data-testid="stt-cargando"]')).toBeNull();
    expect(el.querySelector('[data-testid="zona-stt"]')).not.toBeNull();
    expect(el.textContent).toContain('WAV, MP3, OGG, FLAC');
  });

  it('H-12: si el estado no se puede leer, ofrece reintentar en vez de un esqueleto eterno', async () => {
    const herramientas = {
      transcripcionEstado: vi
        .fn()
        .mockRejectedValueOnce(new Error('x'))
        .mockImplementation(async () => estadoStt({})),
      transcribirArchivo: vi.fn(),
      transcribirGrabacion: vi.fn(),
    };
    const { el } = await montar(VozATexto, herramientas);
    const boton = el.querySelector(
      '[data-testid="stt-cargando"] button',
    ) as HTMLButtonElement | null;
    expect(boton).not.toBeNull();
    boton!.click();
    await esperar();
    expect(el.querySelector('[data-testid="zona-stt"]')).not.toBeNull();
  });

  it('un clic empieza a grabar con indicador rojo y temporizador, otro clic apaga el micrófono', async () => {
    const pistas = [{ stop: vi.fn() }];
    const pedidos: unknown[] = [];
    vi.stubGlobal('navigator', {
      ...navigator,
      mediaDevices: {
        getUserMedia: async (c: unknown) => {
          pedidos.push(c);
          return { getTracks: () => pistas };
        },
      },
    });
    vi.stubGlobal(
      'MediaRecorder',
      class {
        state = 'recording';
        onstop: (() => void) | null = null;
        ondataavailable: ((e: { data: Blob }) => void) | null = null;
        start() {
          this.ondataavailable?.({ data: new Blob([new Uint8Array([1])]) });
        }
        stop() {
          this.state = 'inactive';
          this.onstop?.();
        }
      },
    );
    vi.stubGlobal(
      'AudioContext',
      class {
        decodeAudioData() {
          return Promise.resolve({
            numberOfChannels: 1,
            getChannelData: () => new Float32Array(16_000),
          });
        }
        close() {
          return Promise.resolve();
        }
      },
    );
    const herramientas = {
      transcripcionEstado: vi.fn(async () =>
        estadoStt({ instalado: true, version: '1.9.2' }, ['tiny']),
      ),
      transcribirGrabacion: vi.fn(),
    };
    const { el } = await montar(VozATexto, herramientas);
    const boton = el.querySelector('[data-testid="stt-grabar"]') as HTMLButtonElement;
    expect(boton.disabled).toBe(false);
    expect(el.querySelector('[data-testid="stt-indicador"]')).toBeNull();
    boton.click();
    await esperar();
    // Solo audio, y mientras se graba el indicador es visible.
    expect(pedidos).toEqual([{ audio: true, video: false }]);
    expect(el.querySelector('[data-testid="stt-indicador"]')?.textContent).toMatch(
      /GRABANDO|RECORDING/,
    );
    expect(el.querySelector('[data-testid="stt-tiempo"]')?.textContent).toBe('0:00');
    expect(boton.classList.contains('grabando')).toBe(true);
    expect(pistas[0]!.stop).not.toHaveBeenCalled();
    boton.click();
    await esperar();
    expect(pistas[0]!.stop).toHaveBeenCalledTimes(1);
    expect(el.querySelector('[data-testid="stt-indicador"]')).toBeNull();
    // Una grabación de menos de un segundo no se acepta: ni siquiera se ofrece transcribirla.
    expect(el.querySelector('[data-testid="stt-grabacion-lista"]')).toBeNull();
    expect(herramientas.transcribirGrabacion).not.toHaveBeenCalled();
  });
  it('Esc detiene la grabación igual que el botón', async () => {
    const pistas = [{ stop: vi.fn() }];
    vi.stubGlobal('navigator', {
      ...navigator,
      mediaDevices: { getUserMedia: async () => ({ getTracks: () => pistas }) },
    });
    vi.stubGlobal(
      'MediaRecorder',
      class {
        state = 'recording';
        onstop: (() => void) | null = null;
        ondataavailable: ((e: { data: Blob }) => void) | null = null;
        start() {
          this.ondataavailable?.({ data: new Blob([new Uint8Array([1])]) });
        }
        stop() {
          this.state = 'inactive';
          this.onstop?.();
        }
      },
    );
    vi.stubGlobal(
      'AudioContext',
      class {
        decodeAudioData() {
          return Promise.resolve({
            numberOfChannels: 1,
            getChannelData: () => new Float32Array(16_000),
          });
        }
        close() {
          return Promise.resolve();
        }
      },
    );
    const herramientas = {
      transcripcionEstado: vi.fn(async () =>
        estadoStt({ instalado: true, version: '1.9.2' }, ['tiny']),
      ),
    };
    const { el } = await montar(VozATexto, herramientas);
    (el.querySelector('[data-testid="stt-grabar"]') as HTMLButtonElement).click();
    await esperar();
    expect(el.querySelector('[data-testid="stt-indicador"]')).not.toBeNull();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await esperar();
    expect(pistas[0]!.stop).toHaveBeenCalledTimes(1);
    expect(el.querySelector('[data-testid="stt-indicador"]')).toBeNull();
  });

  it('la transcripción de un audio no aparece bajo otro que se eligió mientras tanto', async () => {
    let terminar: (v: unknown) => void = () => undefined;
    const herramientas = {
      transcripcionEstado: vi.fn(async () =>
        estadoStt({ instalado: true, version: '1.9.2' }, ['tiny']),
      ),
      transcribirArchivo: vi.fn(() => new Promise((r) => (terminar = r))),
    };
    const { el, sistema } = await montar(VozATexto, herramientas);
    const elegir = (): HTMLButtonElement =>
      el.querySelector('[data-testid="zona-stt"] button') as HTMLButtonElement;
    sistema.elegirArchivo.mockResolvedValueOnce('C:\\audios\\uno.wav' as never);
    elegir().click();
    await esperar();
    (el.querySelector('[data-testid="stt-transcribir"]') as HTMLButtonElement).click();
    await esperar();
    expect(herramientas.transcribirArchivo).toHaveBeenCalledTimes(1);
    sistema.elegirArchivo.mockResolvedValueOnce('C:\\audios\\dos.wav' as never);
    elegir().click();
    await esperar();
    expect(el.textContent).toContain('dos.wav');
    terminar({ texto: 'texto del audio uno', segmentos: [], idioma: 'es', segundos: 1 });
    await esperar();
    // Antes «Guardar .srt» exportaba los subtítulos del audio uno con el nombre del dos.
    expect(el.textContent).not.toContain('texto del audio uno');
    expect(el.querySelector('textarea')?.value ?? '').not.toContain('texto del audio uno');
  });
});
