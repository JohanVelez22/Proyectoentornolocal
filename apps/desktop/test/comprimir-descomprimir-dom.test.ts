// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Comprimir from '../src/renderer/componentes/herramientas/Comprimir.vue';
import Descomprimir from '../src/renderer/componentes/herramientas/Descomprimir.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { textos } from '../src/renderer/i18n';
import { useLobo } from '../src/renderer/stores/lobo';

/**
 * P11a: los asistentes de Comprimir y Descomprimir. La API es falsa: no se toca ningún archivo.
 * Se comprueba lo que la pantalla manda al núcleo (formato, nivel, contraseña, partes, exclusión,
 * selección, política), que la operación bien terminada se marca en verde y que un error ofrece
 * «Pedir ayuda a Zen-Pas» sin que la contraseña salga de la llamada.
 */
const tc = textos.p11a.comprimir;
const td = textos.p11a.descomprimir;
const ta = textos.p11a.ayuda;
const CLAVE = 'clave-de-prueba-123';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  solicitudes.comprimir = null;
  solicitudes.descomprimir = null;
});

type Oyente = (dato: unknown) => void;

const LISTA = {
  formato: 'zip',
  archivo: 'C:\\p\\a.zip',
  tamArchivo: 1000,
  entradas: [
    { nombre: 'docs', tam: 0, carpeta: true, estado: 'ok' },
    { nombre: 'docs/a.txt', tam: 10, carpeta: false, estado: 'ok' },
    { nombre: 'b.txt', tam: 20, carpeta: false, estado: 'ok' },
  ],
  entradasTotal: 3,
  truncada: false,
  archivos: 2,
  carpetas: 1,
  bytes: 30,
  omitidos: 0,
  cifradas: 0,
  bloqueos: [],
  conflictos: [],
  conflictosTotal: 0,
  limites: { entradas: 100, bytes: 1024 * 1024, proporcion: 100, umbralProporcion: 1 },
};

function montar(componente: Component, herramientas: Record<string, unknown>) {
  const oyentes = new Map<string, Oyente>();
  const sistema = {
    elegirCarpeta: vi.fn(async () => 'C:\\p\\destino'),
    elegirArchivo: vi.fn(async () => 'C:\\p\\a.zip'),
    elegirArchivos: vi.fn(async () => ['C:\\p\\uno.txt']),
    guardarArchivo: vi.fn<(...a: string[]) => Promise<string>>(async () => 'C:\\p\\salida.zip'),
    abrirCarpeta: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    herramientas,
    sistema,
    infoArchivo: { elegir: vi.fn(async () => null) },
    on: (canal: string, fn: Oyente) => {
      oyentes.set(canal, fn);
      return () => oyentes.delete(canal);
    },
  };
  const pinia = createPinia();
  setActivePinia(pinia);
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(componente))),
      ),
  });
  app.use(pinia);
  app.mount(el);
  montados.push({ app, el });
  const esperar = async (): Promise<void> => {
    for (let i = 0; i < 6; i++) await nextTick();
    await new Promise((r) => setTimeout(r, 0));
    for (let i = 0; i < 4; i++) await nextTick();
  };
  const q = <T extends HTMLElement>(testid: string): T | null =>
    el.querySelector<T>(`[data-testid="${testid}"]`);
  const pulsar = async (testid: string): Promise<void> => {
    q<HTMLButtonElement>(testid)!.click();
    await esperar();
  };
  const escribir = async (testid: string, valor: string): Promise<void> => {
    const raiz = q(testid)!;
    const entrada = raiz.matches('input')
      ? (raiz as HTMLInputElement)
      : raiz.querySelector('input')!;
    entrada.value = valor;
    entrada.dispatchEvent(new Event('input', { bubbles: true }));
    await esperar();
  };
  return { el, sistema, oyentes, esperar, q, pulsar, escribir, lobo: useLobo(pinia) };
}

describe('asistente de Comprimir (P11a)', () => {
  const resultado = {
    formato: 'zip',
    antes: 1000,
    despues: 400,
    archivo: 'C:\\p\\salida.zip',
    partes: ['C:\\p\\salida.zip'],
    archivos: 3,
    omitidos: 0,
    excluidos: 2,
    cifrado: true,
    cancelado: false,
  };
  const api = (comprimir: unknown) => ({
    comprimir,
    comprimirCancelar: vi.fn(async () => true),
    comprimirFormatos: vi.fn(async () => ({
      zip: true,
      '7z': false,
      tar: true,
      tgz: true,
      tbz2: true,
      txz: true,
      tzst: true,
    })),
  });

  it('va paso a paso: sin orígenes no deja seguir; llegan los de Buscar y se manda todo al núcleo', async () => {
    const comprimir = vi.fn(async () => resultado);
    solicitudes.comprimir = ['C:\\p\\datos'];
    const m = montar(Comprimir, api(comprimir));
    await m.esperar();
    // El pedido de Buscar se consumió y está en la lista.
    expect(solicitudes.comprimir).toBeNull();
    expect(m.q('comprimir-origenes')!.textContent).toContain('datos');
    expect(m.q('comprimir-paso-origen')).not.toBeNull();

    await m.pulsar('comprimir-siguiente');
    expect(m.q('comprimir-paso-opciones')).not.toBeNull();
    // Contraseña: mientras la repetición no coincida, no se sigue.
    await m.escribir('comprimir-contrasena', CLAVE);
    await m.escribir('comprimir-repetir', 'otra');
    expect(m.q<HTMLButtonElement>('comprimir-siguiente')!.disabled).toBe(true);
    await m.escribir('comprimir-repetir', CLAVE);
    await m.escribir('comprimir-excluir', 'node_modules, *.log ,, ');
    expect(m.q<HTMLButtonElement>('comprimir-siguiente')!.disabled).toBe(false);
    await m.pulsar('comprimir-siguiente');
    expect(m.q('comprimir-paso-crear')).not.toBeNull();
    // El resumen dice que va con contraseña, pero no la muestra.
    expect(m.el.textContent).toContain(tc.si);
    expect(m.el.textContent).not.toContain(CLAVE);

    await m.pulsar('comprimir-crear');
    expect(m.sistema.guardarArchivo).toHaveBeenCalledWith('datos.zip');
    expect(comprimir).toHaveBeenCalledWith(['C:\\p\\datos'], 'C:\\p\\salida.zip', {
      formato: 'zip',
      confirmado: true,
      nivel: 6,
      contrasena: CLAVE,
      excluir: ['node_modules', '*.log'],
    });
    // Bien terminado: recuadro verde con el archivo y «Abrir carpeta» (contorno de acento).
    const hecho = m.q('resultado-comprimir')!;
    expect(hecho.className).toContain('hecho');
    expect(hecho.textContent).toContain('C:\\p\\salida.zip');
    const abrir = [...hecho.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === tc.abrirCarpeta,
    )!;
    expect(abrir.className).toContain('n-button--primary-type');
    expect(abrir.className).toContain('n-button--ghost');
    abrir.click();
    await m.esperar();
    expect(m.sistema.abrirCarpeta).toHaveBeenCalledWith('C:\\p');
  });

  it('sin nada elegido «Siguiente» está desactivado y dice por qué', async () => {
    const m = montar(Comprimir, api(vi.fn()));
    await m.esperar();
    expect(m.q<HTMLButtonElement>('comprimir-siguiente')!.disabled).toBe(true);
    expect(m.el.textContent).toContain(tc.faltaOrigen);
  });

  it('un error se muestra en la pantalla con «Pedir ayuda a Zen-Pas», que deja la pregunta escrita', async () => {
    const comprimir = vi.fn(async () => {
      throw { codigo: 'herramientas.comprimir_ocupado', message: 'x' };
    });
    solicitudes.comprimir = ['C:\\p\\datos'];
    const m = montar(Comprimir, api(comprimir));
    await m.esperar();
    await m.pulsar('comprimir-siguiente');
    await m.pulsar('comprimir-siguiente');
    await m.pulsar('comprimir-crear');
    const texto = textos.errores.codigos['herramientas.comprimir_ocupado'];
    expect(m.q('error-con-ayuda')!.textContent).toContain(texto);
    expect(m.q('resultado-comprimir')).toBeNull();
    await m.pulsar('pedir-ayuda-zenpas');
    expect(m.lobo.borrador).toContain(texto);
    expect(m.lobo.borrador).toContain(tc.titulo);
  });

  it('cancelar a mitad avisa que no se creó nada (sin verde)', async () => {
    const comprimir = vi.fn(async () => ({
      ...resultado,
      cancelado: true,
      partes: [],
      archivo: '',
    }));
    solicitudes.comprimir = ['C:\\p\\datos'];
    const m = montar(Comprimir, api(comprimir));
    await m.esperar();
    await m.pulsar('comprimir-siguiente');
    await m.pulsar('comprimir-siguiente');
    await m.pulsar('comprimir-crear');
    expect(m.q('resultado-comprimir')).toBeNull();
    expect(m.q('comprimir-cancelado')!.textContent).toContain(tc.cancelado);
  });
});

describe('Descomprimir: contraseña, selección, probar y conflictos (P11a)', () => {
  const api = (lista: unknown, extra: Record<string, unknown> = {}) => ({
    descomprimirListar: vi.fn(async () => lista),
    descomprimirExtraer: vi.fn(async () => ({
      destino: 'C:\\p\\a',
      archivos: 1,
      carpetas: 1,
      bytes: 10,
      omitidos: 0,
      sobrescritos: 0,
      renombrados: 1,
      saltados: 0,
      cancelado: false,
    })),
    descomprimirProbar: vi.fn(async () => ({
      correcto: true,
      archivos: 2,
      bytes: 30,
      fallos: [],
      fallosTotal: 0,
      cancelado: false,
    })),
    descomprimirCancelar: vi.fn(async () => true),
    ...extra,
  });

  it('abre el archivo que manda Buscar; con contraseña pendiente no deja extraer ni probar', async () => {
    const h = api({ ...LISTA, cifradas: 2 });
    solicitudes.descomprimir = 'C:\\p\\a.zip';
    const m = montar(Descomprimir, h);
    await m.esperar();
    expect(solicitudes.descomprimir).toBeNull();
    expect(h.descomprimirListar).toHaveBeenCalledWith('C:\\p\\a.zip', null, {});
    expect(m.q('descomprimir-clave')).not.toBeNull();
    expect(m.q<HTMLButtonElement>('descomprimir-extraer')!.disabled).toBe(true);
    expect(m.q<HTMLButtonElement>('descomprimir-probar')!.disabled).toBe(true);
    expect(m.el.textContent).toContain(td.faltaContrasena);

    await m.escribir('descomprimir-contrasena', CLAVE);
    await m.pulsar('descomprimir-probar');
    expect(h.descomprimirProbar).toHaveBeenCalledWith('C:\\p\\a.zip', {
      contrasena: CLAVE,
      limites: expect.any(Object),
    });
    const ok = m.q('prueba-descomprimir')!;
    expect(ok.className).toContain('hecho');
    expect(m.el.textContent).not.toContain(CLAVE);
  });

  it('extrae solo lo marcado y, bien terminado, lo dice en verde con «Abrir carpeta»', async () => {
    const h = api(LISTA);
    solicitudes.descomprimir = 'C:\\p\\a.zip';
    const m = montar(Descomprimir, h);
    await m.esperar();
    // Marcar «solo lo marcado»: sin nada marcado no se puede extraer.
    m.q('descomprimir-solo-marcado')!.click();
    await m.esperar();
    expect(m.q<HTMLButtonElement>('descomprimir-extraer')!.disabled).toBe(true);
    const casillas = [...m.el.querySelectorAll<HTMLElement>('td.marca .n-checkbox')];
    expect(casillas).toHaveLength(3);
    casillas[1]!.click();
    await m.esperar();
    await m.pulsar('descomprimir-extraer');
    expect(h.descomprimirExtraer).toHaveBeenCalledWith('C:\\p\\a.zip', null, {
      confirmado: true,
      seleccion: ['docs/a.txt'],
      limites: expect.any(Object),
    });
    const hecho = m.q('resultado-descomprimir')!;
    expect(hecho.className).toContain('hecho');
    expect(hecho.className).not.toContain('neutro');
    expect(hecho.textContent).toContain('C:\\p\\a');
    [...hecho.querySelectorAll('button')]
      .find((b) => b.textContent?.trim() === td.abrirCarpeta)!
      .click();
    await m.esperar();
    expect(m.sistema.abrirCarpeta).toHaveBeenCalledWith('C:\\p\\a');
  });

  it('si lo extraído quedó sin la marca de origen del archivo, el resultado lo avisa', async () => {
    const hecho = {
      destino: 'E:\\usb\\a',
      archivos: 2,
      carpetas: 1,
      bytes: 30,
      omitidos: 0,
      sobrescritos: 0,
      renombrados: 0,
      saltados: 0,
      cancelado: false,
    };
    const extraer = vi.fn(async () => ({
      ...hecho,
      marcaOrigen: { zona: 3, marcados: 0, sinMarcar: 2, aviso: 'texto del núcleo' },
    }));
    solicitudes.descomprimir = 'C:\\p\\a.zip';
    const m = montar(Descomprimir, api(LISTA, { descomprimirExtraer: extraer }));
    await m.esperar();
    await m.pulsar('descomprimir-extraer');
    const aviso = m.q('aviso-origen')!;
    expect(aviso.textContent).toContain(textos.p11a.origen.sinMarca.split('{n}')[0]!.slice(0, 40));
    expect(aviso.textContent).toContain('2');
    expect(aviso.textContent).not.toContain('{n}');

    // Con todo marcado (o sin marca en el original) no hay aviso.
    document.body.replaceChildren();
    const marcado = vi.fn(async () => ({
      ...hecho,
      marcaOrigen: { zona: 3, marcados: 2, sinMarcar: 0 },
    }));
    solicitudes.descomprimir = 'C:\\p\\a.zip';
    const m2 = montar(Descomprimir, api(LISTA, { descomprimirExtraer: marcado }));
    await m2.esperar();
    await m2.pulsar('descomprimir-extraer');
    expect(m2.q('resultado-descomprimir')).not.toBeNull();
    expect(m2.q('aviso-origen')).toBeNull();
  });

  it('con nombres en conflicto hay que decidir: «preguntar» no extrae y sobrescribir pide confirmación', async () => {
    const h = api({ ...LISTA, conflictos: ['b.txt'], conflictosTotal: 1 });
    solicitudes.descomprimir = 'C:\\p\\a.zip';
    const m = montar(Descomprimir, h);
    await m.esperar();
    expect(m.q('lista-pisa')!.textContent).toContain('b.txt');
    expect(m.q('descomprimir-politica')).not.toBeNull();
    expect(m.q<HTMLButtonElement>('descomprimir-extraer')!.disabled).toBe(true);
    await m.pulsar('descomprimir-extraer');
    expect(h.descomprimirExtraer).not.toHaveBeenCalled();
  });

  it('una contraseña mala sale como error claro con «Pedir ayuda a Zen-Pas» y sin la contraseña', async () => {
    const h = api(
      { ...LISTA, cifradas: 1 },
      {
        descomprimirExtraer: vi.fn(async () => {
          throw { codigo: 'herramientas.descomprimir_contrasena', message: 'x' };
        }),
      },
    );
    solicitudes.descomprimir = 'C:\\p\\a.zip';
    const m = montar(Descomprimir, h);
    await m.esperar();
    await m.escribir('descomprimir-contrasena', CLAVE);
    await m.pulsar('descomprimir-extraer');
    const texto = textos.errores.codigos['herramientas.descomprimir_contrasena'];
    expect(m.q('error-con-ayuda')!.textContent).toContain(texto);
    expect(m.q('error-con-ayuda')!.textContent).toContain(ta.pedir);
    await m.pulsar('pedir-ayuda-zenpas');
    expect(m.lobo.borrador).toContain(texto);
    expect(m.lobo.borrador).not.toContain(CLAVE);
  });

  it('un archivo que no se puede abrir lo dice en la pantalla (no solo en una notificación)', async () => {
    const h = api(LISTA, {
      descomprimirListar: vi.fn(async () => {
        throw { codigo: 'herramientas.descomprimir_partes', datos: { nombre: 'a.zip.001' } };
      }),
    });
    solicitudes.descomprimir = 'C:\\p\\a.zip.002';
    const m = montar(Descomprimir, h);
    await m.esperar();
    expect(m.q('error-con-ayuda')!.textContent).toContain('a.zip.001');
    expect(m.q('descomprimir-extraer')).toBeNull();
  });
});
