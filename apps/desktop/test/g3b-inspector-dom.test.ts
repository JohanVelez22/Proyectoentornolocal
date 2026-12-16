// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import InspectorHttp from '../src/renderer/componentes/herramientas/InspectorHttp.vue';
import TunelInspector from '../src/renderer/componentes/TunelInspector.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { diccionarios } from '../src/renderer/i18n';
import {
  cabeceraRespuestaValida,
  jsonBonito,
  paresFormulario,
  vistasDe,
  volcadoHex,
} from '../src/renderer/utilidades/inspector';
import {
  PESTANAS_TARJETA,
  resolverHerramienta,
} from '../src/renderer/utilidades/herramientasSecciones';

/**
 * G3b: inspector de peticiones en la ventana. Lista en vivo, detalle con cabeceras sensibles
 * enmascaradas («Mostrar» pide el valor al núcleo), cuerpo en JSON/form/texto/hex, el secreto de
 * la firma que no sobrevive a cambiar de petición, el apagado al cerrar la herramienta (salvo al
 * ir a Túneles) y la tarjeta de Túneles con el puerto puesto y confirmación antes del túnel.
 */
const t = diccionarios.es.inspectorHttp;

const ESTADO_APAGADO = {
  activo: false,
  puerto: null,
  url: null,
  respuesta: { codigo: 200, cabeceras: [['Content-Type', 'application/json']], cuerpo: '{}' },
  peticiones: 0,
  bytes: 0,
  tunel: { fase: 'inactivo', proveedor: null, url: null },
};
const ESTADO_ACTIVO = {
  ...ESTADO_APAGADO,
  activo: true,
  puerto: 9123,
  url: 'http://127.0.0.1:9123/h/abcdefghijklmnop',
};
const resumen = (id: string, metodo = 'POST') => ({
  id,
  hora: 1_700_000_000_000,
  metodo,
  ruta: '/hook',
  consulta: '',
  ip: '127.0.0.1',
  tamano: 7,
  truncado: false,
  tipo: 'json',
  tipoContenido: 'application/json',
});
const b64 = (s: string) => btoa(s);
const detalle = (id: string, cuerpo = '{"a":1}', tipo = 'json') => ({
  ...resumen(id),
  tipo,
  cabeceras: [
    { nombre: 'Content-Type', valor: 'application/json', sensible: false },
    { nombre: 'X-Hub-Signature-256', valor: '***', sensible: true },
  ],
  parametros: [],
  cuerpo: { base64: b64(cuerpo), tipo, tamano: cuerpo.length, truncado: false },
});

let oyentes: Record<string, (d: unknown) => void>;
let inspector: Record<string, ReturnType<typeof vi.fn>>;
let router: Router;
const montados: { app: App; el: HTMLElement }[] = [];

beforeEach(async () => {
  oyentes = {};
  inspector = {
    estado: vi.fn(async () => ESTADO_APAGADO),
    lista: vi.fn(async () => []),
    iniciar: vi.fn(async () => ESTADO_ACTIVO),
    detener: vi.fn(async () => ESTADO_APAGADO),
    limpiar: vi.fn(async () => ESTADO_APAGADO),
    detalle: vi.fn(async (id: string) => detalle(id)),
    revelar: vi.fn(async () => 'sha256=valor-real'),
    curl: vi.fn(async () => 'curl x'),
    verificarFirma: vi.fn(async () => ({ valida: true, motivo: 'ok', cabecera: 'X' })),
    abrirTunel: vi.fn(async () => ({
      ...ESTADO_ACTIVO,
      tunel: { fase: 'activo', proveedor: 'cloudflare-rapido', url: 'https://x.test/h/a' },
    })),
    cerrarTunel: vi.fn(async () => ESTADO_ACTIVO),
    configurarRespuesta: vi.fn(),
    reenviar: vi.fn(),
    exportar: vi.fn(),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    inspector,
    sistema: { copiar: vi.fn(async () => undefined) },
    on: (nombre: string, fn: (d: unknown) => void) => {
      oyentes[nombre] = fn;
      return () => delete oyentes[nombre];
    },
  };
  router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'herramientas', component: { render: () => null } },
      { path: '/tuneles', name: 'tuneles', component: { render: () => null } },
    ],
  });
  await router.push('/');
  solicitudes.tunelInspector = false;
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

async function montar(componente: object): Promise<App> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(componente))),
      ),
  });
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await espera();
  return app;
}
const espera = async () => {
  for (let i = 0; i < 4; i++) {
    await nextTick();
    await Promise.resolve();
  }
};
const $ = <T extends Element = HTMLElement>(s: string): T | null => document.querySelector<T>(s);
const botonCon = (texto: string): HTMLButtonElement | undefined =>
  [...document.querySelectorAll('button')].find((b) => b.textContent?.trim().includes(texto));

describe('utilidades del inspector', () => {
  it('volcado hexadecimal al estilo hexdump -C, recortado', () => {
    const b = new TextEncoder().encode('Hola\u0000mundo!!12345678');
    const { texto, recortado } = volcadoHex(b);
    expect(texto.split('\n')[0]).toBe(
      '00000000  48 6f 6c 61 00 6d 75 6e  64 6f 21 21 31 32 33 34  |Hola.mundo!!1234|',
    );
    expect(recortado).toBe(false);
    expect(volcadoHex(new Uint8Array(40), 16)).toMatchObject({ recortado: true });
  });

  it('formulario, JSON y vistas por tipo', () => {
    expect(paresFormulario('a=1&b=dos+tres&c=%C3%B1')).toEqual([
      ['a', '1'],
      ['b', 'dos tres'],
      ['c', 'ñ'],
    ]);
    expect(jsonBonito('{"a":1}')).toBe('{\n  "a": 1\n}');
    expect(jsonBonito('no')).toBeNull();
    expect(vistasDe('binario')).toEqual(['hex']);
    expect(vistasDe('json')[0]).toBe('json');
  });

  it('el inspector es una pestaña del Cliente HTTP', () => {
    expect(PESTANAS_TARJETA.clienteHttp).toEqual(['clienteHttp', 'inspectorHttp']);
    expect(resolverHerramienta('inspectorHttp')).toEqual({
      tarjeta: 'clienteHttp',
      herramienta: 'inspectorHttp',
    });
    expect(resolverHerramienta('clienteHttp')).toEqual({
      tarjeta: 'clienteHttp',
      herramienta: 'clienteHttp',
    });
  });
});

describe('InspectorHttp.vue', () => {
  it('no arranca solo: Iniciar enciende con el puerto vacío (automático)', async () => {
    await montar(InspectorHttp);
    expect(document.body.textContent).toContain(t.detenido);
    expect(inspector.iniciar).not.toHaveBeenCalled();
    botonCon(t.iniciar)!.click();
    await espera();
    expect(inspector.iniciar).toHaveBeenCalledWith(null);
    expect($('[data-testid="inspector-url"]')?.textContent).toBe(ESTADO_ACTIVO.url);
  });

  it('lista en vivo y cabeceras sensibles enmascaradas hasta «Mostrar»', async () => {
    inspector.estado!.mockResolvedValue(ESTADO_ACTIVO);
    await montar(InspectorHttp);
    oyentes['inspector:peticion']!(resumen('p1'));
    await espera();
    expect($('[data-testid="inspector-lista"]')?.textContent).toContain('/hook');
    expect(inspector.detalle).toHaveBeenCalledWith('p1');
    expect($('[data-testid="inspector-cuerpo"]')?.textContent).toContain('"a": 1');
    // Pestaña de cabeceras: la firma no se ve hasta pedirla.
    const tabla = $('[data-testid="inspector-cabeceras"]')!;
    expect(tabla.textContent).toContain(t.oculta);
    expect(tabla.textContent).not.toContain('valor-real');
    const mostrar = [...tabla.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(t.mostrar),
    )!;
    mostrar.click();
    await espera();
    expect(inspector.revelar).toHaveBeenCalledWith('p1', 1);
    expect(tabla.textContent).toContain('sha256=valor-real');
  });

  it('un cuerpo binario se ve en hex', async () => {
    inspector.estado!.mockResolvedValue(ESTADO_ACTIVO);
    inspector.lista!.mockResolvedValue([{ ...resumen('b1'), tipo: 'binario' }]);
    inspector.detalle!.mockResolvedValue(detalle('b1', '\u0089PNG\u0000\u0001', 'binario'));
    await montar(InspectorHttp);
    expect($('[data-testid="inspector-hex"]')?.textContent).toMatch(/^00000000 {2}89 50 4e 47/);
  });

  it('el secreto de la firma se envía al núcleo y se borra al cambiar de petición', async () => {
    inspector.estado!.mockResolvedValue(ESTADO_ACTIVO);
    inspector.lista!.mockResolvedValue([resumen('p2'), resumen('p1')]);
    await montar(InspectorHttp);
    const campo = $<HTMLInputElement>('input[type="password"]')!;
    campo.value = 'mi-secreto';
    campo.dispatchEvent(new Event('input'));
    await espera();
    botonCon(t.firma.verificar)!.click();
    await espera();
    expect(inspector.verificarFirma).toHaveBeenCalledWith('p2', 'github', 'mi-secreto', undefined);
    expect($('[data-testid="inspector-firma"]')?.textContent).toContain(t.firma.ok);
    // Otra petición: ni el secreto ni el resultado pasan a ella.
    (
      [...document.querySelectorAll('[data-testid="inspector-lista"] button')][1] as HTMLElement
    ).click();
    await espera();
    expect($<HTMLInputElement>('input[type="password"]')!.value).toBe('');
    expect($('[data-testid="inspector-firma"]')).toBeNull();
  });

  it('el veredicto de la firma de una petición no aparece bajo otra elegida mientras tanto', async () => {
    inspector.estado!.mockResolvedValue(ESTADO_ACTIVO);
    inspector.lista!.mockResolvedValue([resumen('p2'), resumen('p1')]);
    let terminar: (v: unknown) => void = () => undefined;
    inspector.verificarFirma!.mockImplementation(() => new Promise((r) => (terminar = r)));
    await montar(InspectorHttp);
    const campo = $<HTMLInputElement>('input[type="password"]')!;
    campo.value = 'mi-secreto';
    campo.dispatchEvent(new Event('input'));
    await espera();
    botonCon(t.firma.verificar)!.click();
    await espera();
    (
      [...document.querySelectorAll('[data-testid="inspector-lista"] button')][1] as HTMLElement
    ).click();
    await espera();
    terminar({ valida: true, motivo: 'ok', cabecera: 'X' });
    await espera();
    // Antes salía «Firma válida» sobre la petición p1, que nadie verificó.
    expect($('[data-testid="inspector-firma"]')).toBeNull();
  });

  it('cerrar la herramienta apaga el servidor; ir a Túneles no', async () => {
    inspector.estado!.mockResolvedValue(ESTADO_ACTIVO);
    const app = await montar(InspectorHttp);
    app.unmount();
    montados.length = 0;
    expect(inspector.detener).toHaveBeenCalledTimes(1);

    inspector.detener!.mockClear();
    const app2 = await montar(InspectorHttp);
    botonCon(t.tunel)!.click();
    await espera();
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('tuneles'));
    expect(solicitudes.tunelInspector).toBe(true);
    app2.unmount();
    montados.length = 0;
    expect(inspector.detener).not.toHaveBeenCalled();
  });
});

describe('InspectorHttp.vue: revisión de seguridad', () => {
  it('reenviar no incluye las cabeceras sensibles salvo que se marque la casilla', async () => {
    inspector.estado!.mockResolvedValue(ESTADO_ACTIVO);
    inspector.lista!.mockResolvedValue([resumen('p1')]);
    inspector.reenviar!.mockResolvedValue(null);
    await montar(InspectorHttp);
    const casilla = $('[data-testid="inspector-incluir-sensibles"]')!;
    expect(casilla.textContent).toContain(t.incluirSensibles(1));
    expect(casilla.querySelector('[aria-checked="true"]')).toBeNull();
    const campo = $<HTMLInputElement>(`input[placeholder="${t.urlDestinoEj}"]`)!;
    campo.value = 'https://destino.test/hook';
    campo.dispatchEvent(new Event('input'));
    await espera();
    botonCon(t.reenviar)!.click();
    await espera();
    expect(inspector.reenviar).toHaveBeenLastCalledWith('p1', 'https://destino.test/hook', false);
    (casilla.querySelector('.n-checkbox') ?? casilla).dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    await espera();
    expect(document.body.textContent).toContain(t.incluirSensiblesAviso);
    botonCon(t.reenviar)!.click();
    await espera();
    expect(inspector.reenviar).toHaveBeenLastCalledWith('p1', 'https://destino.test/hook', true);
  });

  it('los parámetros de consulta sensibles salen ocultos hasta «Mostrar»', async () => {
    inspector.estado!.mockResolvedValue(ESTADO_ACTIVO);
    inspector.lista!.mockResolvedValue([resumen('p1')]);
    inspector.detalle!.mockResolvedValue({
      ...detalle('p1'),
      parametros: [
        { nombre: 'token', valor: '***', sensible: true },
        { nombre: 'page', valor: '2', sensible: false },
      ],
    });
    inspector.revelarParametro = vi.fn(async () => 'tok999');
    await montar(InspectorHttp);
    const tablas = [...document.querySelectorAll('.detalle table.tabla')];
    const consulta = tablas.find((x) => x.textContent?.includes('page'))!;
    expect(consulta.textContent).toContain(t.oculta);
    expect(consulta.textContent).not.toContain('tok999');
    (
      [...consulta.querySelectorAll('button')].find((b) =>
        b.textContent?.includes(t.mostrar),
      ) as HTMLElement
    ).click();
    await espera();
    expect(inspector.revelarParametro).toHaveBeenCalledWith('p1', 0);
    expect(consulta.textContent).toContain('tok999');
  });

  it('la respuesta con «€» o «✓» en una cabecera avisa junto al campo y no deja guardar', async () => {
    inspector.estado!.mockResolvedValue({
      ...ESTADO_ACTIVO,
      respuesta: { codigo: 200, cabeceras: [['X-Precio', '5 €']], cuerpo: '' },
    });
    await montar(InspectorHttp);
    botonCon(t.respuestaBoton(200))!.click();
    await espera();
    expect($('[data-testid="inspector-cabecera-invalida"]')?.textContent).toContain('X-Precio');
    expect(botonCon(t.guardarRespuesta)!.disabled).toBe(true);
    expect(cabeceraRespuestaValida('X-Ok', 'listo ✓')).toBe(false);
    expect(cabeceraRespuestaValida('X-Ok', 'Pérez')).toBe(true);
  });
});

describe('TunelInspector.vue', () => {
  it('muestra el puerto y solo abre el túnel tras confirmar', async () => {
    inspector.estado!.mockResolvedValue(ESTADO_ACTIVO);
    solicitudes.tunelInspector = true;
    await montar(TunelInspector);
    expect(solicitudes.tunelInspector).toBe(false);
    expect($('[data-tunel-inspector]')?.classList.contains('resaltada')).toBe(true);
    expect($('[data-testid="tunel-inspector-puerto"]')?.textContent).toBe('127.0.0.1:9123');
    botonCon(t.tuneles.abrir)!.click();
    await espera();
    expect(inspector.abrirTunel).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain(t.tuneles.confirmarTitulo);
    const botones = [...document.querySelectorAll('.n-dialog button')];
    (botones.find((b) => b.textContent?.includes(t.tuneles.abrir)) as HTMLElement).click();
    await espera();
    expect(inspector.abrirTunel).toHaveBeenCalledWith('cloudflare-rapido', true);
    await vi.waitFor(() => expect(document.body.textContent).toContain('https://x.test/h/a'));
  });

  it('sin inspector encendido y sin pedido no se muestra', async () => {
    await montar(TunelInspector);
    expect($('[data-tunel-inspector]')).toBeNull();
  });
});
