// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SeccionLenguajes from '../src/renderer/componentes/SeccionLenguajes.vue';
import SeccionSinInstalar from '../src/renderer/componentes/SeccionSinInstalar.vue';
import { diccionarios } from '../src/renderer/i18n';
import { useServicios } from '../src/renderer/stores/servicios';
import { TODOS_INSTALABLES } from '../src/renderer/utilidades/agregarServicio';
import {
  gruposSinInstalar,
  herramientasInstaladas,
  resumenServicios,
  totalSinInstalar,
} from '../src/renderer/utilidades/gruposServicios';
import type { HerramientaInstalada, LenguajeSistema } from '../src/shared/api';

/**
 * P11b: Servicios en tres grupos. Aquí, los dos nuevos: «Lenguajes y herramientas» (lo instalado
 * que no se enciende, con su versión activa y el acceso a Versiones) y «Sin instalar» (tarjetas
 * compactas con «Instalar» a la pantalla exacta). Todo con dobles: no se toca ningún servicio.
 */
const es = diccionarios.es;
const t = es.p11b;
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
  for (let i = 0; i < 6; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  for (let i = 0; i < 3; i++) await nextTick();
};

const herramienta = (
  servicio: HerramientaInstalada['servicio'],
  versiones: string[] = [],
  activa: string | null = versiones.at(-1) ?? null,
): HerramientaInstalada => ({ servicio, versiones, activa });

const RESUMEN: HerramientaInstalada[] = [
  herramienta('node', ['20.11.0', '22.3.0'], '20.11.0'),
  herramienta('python'),
  herramienta('composer'),
  herramienta('cloudflared'),
  herramienta('go', ['1.22.4']),
  herramienta('bun'),
];

async function montar(
  componente: Component,
  opciones: {
    instalados?: Record<string, string[]>;
    herramientas?: () => Promise<HerramientaInstalada[]>;
    sistema?: () => Promise<LenguajeSistema[]>;
    props?: Record<string, unknown>;
    ranuras?: Record<string, () => unknown>;
    preparar?: () => void;
  } = {},
) {
  const herramientas = vi.fn(opciones.herramientas ?? (async () => RESUMEN));
  (window as unknown as { entorno: unknown }).entorno = {
    on: () => () => undefined,
    instalador: {
      instalados: vi.fn(async (s: string) => opciones.instalados?.[s] ?? []),
      listarVersiones: vi.fn(async () => ({ versiones: [], origen: 'vivo', fecha: null })),
    },
    catalogo: { herramientas, lenguajesSistema: vi.fn(opciones.sistema ?? (async () => [])) },
  };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/servicios', name: 'servicios', component: { render: () => null } },
      {
        path: '/servicios/versiones/:servicio?',
        name: 'servicios.versiones',
        component: { render: () => null },
      },
    ],
  });
  await router.push('/servicios');
  await router.isReady();
  const pinia = createPinia();
  setActivePinia(pinia);
  opciones.preparar?.();
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () => h(componente, opciones.props ?? {}, opciones.ranuras)),
        ),
      ),
  });
  app.use(pinia);
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, router, herramientas };
}

const boton = (raiz: Element, texto: string): HTMLButtonElement =>
  [...raiz.querySelectorAll('button')].find((b) => b.textContent?.includes(texto))!;

describe('agrupación de Servicios (P11b)', () => {
  it('instalados: solo lo que tiene alguna versión, en el orden del núcleo', () => {
    expect(herramientasInstaladas(RESUMEN).map((x) => x.servicio)).toEqual(['node', 'go']);
    expect(herramientasInstaladas(null)).toEqual([]);
  });

  it('sin instalar: servicios que faltan y, al final, los lenguajes sin versión (sin repetir cloudflared)', () => {
    const instalados = Object.fromEntries(TODOS_INSTALABLES.map((s) => [s, ['1.0']]));
    instalados['apache'] = [];
    instalados['cloudflared'] = [];
    const grupos = gruposSinInstalar(instalados, RESUMEN);
    expect(grupos.map((g) => g.clave)).toEqual(['web', 'otros', 'lenguajes']);
    expect(grupos.at(-1)!.servicios).toEqual(['python', 'composer', 'bun']);
    expect(grupos.flatMap((g) => g.servicios).filter((s) => s === 'cloudflared')).toHaveLength(1);
    expect(totalSinInstalar(grupos)).toBe(5);
  });

  it('lo que se está instalando sigue a la vista aunque ya tenga una versión', () => {
    const todo = Object.fromEntries(TODOS_INSTALABLES.map((s) => [s, ['1.0']]));
    const sinNada = gruposSinInstalar(todo, [herramienta('node', ['22.3.0'])]);
    expect(sinNada).toEqual([]);
    const enCurso = gruposSinInstalar(todo, [herramienta('node', ['22.3.0'])], new Set(['node']));
    expect(enCurso).toEqual([{ clave: 'lenguajes', servicios: ['node'] }]);
  });

  it('el contador de Servicios cuenta lo que está en marcha y lo que tiene error', () => {
    expect(
      resumenServicios([
        { estado: 'encendido' },
        { estado: 'apagado' },
        { estado: 'error' },
        { estado: 'externo' },
      ]),
    ).toEqual({ total: 4, enMarcha: 2, conError: 1 });
  });
});

describe('Servicios › Lenguajes y herramientas', () => {
  it('muestra cada lenguaje instalado con su versión activa, en verde y sin iniciar ni detener', async () => {
    const { el } = await montar(SeccionLenguajes);
    const tarjetas = [...el.querySelectorAll('[data-testid="tarjeta-lenguaje"]')];
    expect(tarjetas.map((x) => x.getAttribute('data-foco'))).toEqual([
      'lenguaje:node',
      'lenguaje:go',
    ]);
    const node = tarjetas[0]!;
    expect(node.textContent).toContain('Node.js');
    expect(node.querySelector('[data-testid="version-activa"]')!.textContent).toBe('20.11.0');
    expect(node.textContent).toContain(t.lenguajes.listo);
    expect(node.textContent).toContain(t.lenguajes.instaladas(2));
    expect(tarjetas[1]!.textContent).toContain(t.lenguajes.versionActivaAyuda);
    expect(el.querySelector('[data-testid="contador-grupo"]')!.textContent).toBe(
      t.lenguajes.contador(2),
    );
    // No son procesos: ni «Iniciar» ni «Detener».
    expect(el.textContent).not.toContain(es.acciones.encender);
    expect(el.textContent).not.toContain(es.acciones.apagar);
    expect(node.querySelectorAll('button')).toHaveLength(1);
  });

  it('«Cambiar versión» abre la pestaña Versiones de ese lenguaje', async () => {
    const { el, router } = await montar(SeccionLenguajes);
    boton(el.querySelector('[data-foco="lenguaje:go"]')!, t.lenguajes.cambiar).click();
    await esperar();
    expect(router.currentRoute.value.name).toBe('servicios.versiones');
    expect(router.currentRoute.value.params['servicio']).toBe('go');
  });

  it('sin lenguajes instalados, un estado vacío amable que guía a «Sin instalar»', async () => {
    const { el } = await montar(SeccionLenguajes, {
      herramientas: async () => [herramienta('node'), herramienta('python')],
    });
    const vacio = el.querySelector('[data-testid="lenguajes-vacio"]')!;
    expect(vacio.textContent).toContain(t.lenguajes.vacioTitulo);
    expect(vacio.textContent).toContain(t.lenguajes.vacioTexto);
    expect(el.querySelector('[data-testid="contador-grupo"]')!.textContent).toBe(
      t.lenguajes.contador(0),
    );
  });

  it('si no se puede leer, una línea lo explica y «Reintentar» lo resuelve', async () => {
    let falla = true;
    const { el, herramientas } = await montar(SeccionLenguajes, {
      herramientas: async () => {
        if (falla) throw new Error('sin disco');
        return RESUMEN;
      },
    });
    const error = el.querySelector('[data-testid="lenguajes-error"]')!;
    expect(error.getAttribute('role')).toBe('alert');
    expect(error.textContent).toContain(t.lenguajes.errorCarga);
    falla = false;
    boton(error, es.acciones.reintentar).click();
    await esperar();
    expect(herramientas).toHaveBeenCalledTimes(2);
    expect(el.querySelector('[data-testid="lenguajes-error"]')).toBeNull();
    expect(el.querySelectorAll('[data-testid="tarjeta-lenguaje"]')).toHaveLength(2);
  });

  it('un hueco con el nombre del servicio cambia su tarjeta (Composer conserva la suya)', async () => {
    const { el } = await montar(SeccionLenguajes, {
      herramientas: async () => [herramienta('composer', ['2.8.1']), herramienta('go', ['1.22.4'])],
      ranuras: { composer: () => h('div', { 'data-testid': 'tarjeta-composer' }) },
    });
    expect(el.querySelector('[data-testid="tarjeta-composer"]')).not.toBeNull();
    expect(el.querySelector('[data-foco="lenguaje:composer"]')).toBeNull();
    expect(el.querySelector('[data-foco="lenguaje:go"]')).not.toBeNull();
  });
});

describe('Servicios › lenguajes instalados en el sistema', () => {
  const NODE_SISTEMA: LenguajeSistema = {
    servicio: 'node',
    ruta: 'C:\\Program Files\\nodejs\\node.exe',
    version: '18.20.3',
  };
  const PYTHON_SISTEMA: LenguajeSistema = {
    servicio: 'python',
    ruta: 'C:\\Python312\\python.exe',
    version: null,
  };

  it('agrupa lo gestionado y lo del sistema en una sola tarjeta por lenguaje', () => {
    const tarjetas = herramientasInstaladas(RESUMEN, [NODE_SISTEMA, PYTHON_SISTEMA]);
    expect(tarjetas.map((x) => x.servicio)).toEqual(['node', 'python', 'go']);
    expect(tarjetas[0]!.sistema).toEqual(NODE_SISTEMA);
    expect(tarjetas[0]!.versiones).toHaveLength(2);
    expect(tarjetas[1]!.versiones).toEqual([]);
    expect(tarjetas[2]!.sistema).toBeNull();
  });

  it('un lenguaje que está en el sistema no sale en «Sin instalar»', () => {
    const todo = Object.fromEntries(TODOS_INSTALABLES.map((s) => [s, ['1.0']]));
    const sin = gruposSinInstalar(todo, RESUMEN, new Set(), [PYTHON_SISTEMA]);
    expect(sin).toEqual([{ clave: 'lenguajes', servicios: ['composer', 'bun'] }]);
  });

  it('solo en el sistema: etiqueta, versión, ruta y «Instalar versión gestionada» como secundaria', async () => {
    const { el, router } = await montar(SeccionLenguajes, {
      sistema: async () => [
        PYTHON_SISTEMA,
        { ...NODE_SISTEMA, servicio: 'ruby', version: '3.3.2' },
      ],
    });
    const ruby = el.querySelector('[data-foco="lenguaje:ruby"]')!;
    expect(ruby.textContent).toContain(t.lenguajes.enSistema);
    expect(ruby.querySelector('[data-testid="version-sistema"]')!.textContent!.trim()).toBe(
      '3.3.2',
    );
    expect(ruby.querySelector('[data-testid="ruta-sistema"]')!.textContent!.trim()).toBe(
      NODE_SISTEMA.ruta,
    );
    expect(ruby.querySelector('[data-testid="version-activa"]')).toBeNull();
    expect(ruby.textContent).toContain(t.lenguajes.notaSistema);
    expect(ruby.textContent).not.toContain(t.lenguajes.cambiar);
    // Si no respondió, se dice: «versión desconocida».
    const python = el.querySelector('[data-foco="lenguaje:python"]')!;
    expect(python.querySelector('[data-testid="version-sistema"]')!.textContent!.trim()).toBe(
      t.lenguajes.versionDesconocida,
    );
    // Cuenta con los gestionados: node y go gestionados, python y ruby del sistema.
    expect(el.querySelector('[data-testid="contador-grupo"]')!.textContent).toBe(
      t.lenguajes.contador(4),
    );
    const gestionada = ruby.querySelector('[data-testid="instalar-gestionada"]') as HTMLElement;
    expect(gestionada.textContent).toContain(t.lenguajes.instalarGestionada);
    expect(gestionada.className).toContain('n-button--ghost');
    gestionada.click();
    await esperar();
    expect(router.currentRoute.value.name).toBe('servicios.versiones');
    expect(router.currentRoute.value.params['servicio']).toBe('ruby');
  });

  it('gestionado y del sistema: una sola tarjeta con las dos versiones', async () => {
    const { el } = await montar(SeccionLenguajes, { sistema: async () => [NODE_SISTEMA] });
    const tarjetas = el.querySelectorAll('[data-foco="lenguaje:node"]');
    expect(tarjetas).toHaveLength(1);
    const node = tarjetas[0]!;
    expect(node.querySelector('[data-testid="version-activa"]')!.textContent).toBe('20.11.0');
    expect(node.querySelector('[data-testid="version-sistema"]')!.textContent!.trim()).toBe(
      '18.20.3',
    );
    expect(node.textContent).toContain(t.lenguajes.listo);
    expect(node.textContent).toContain(t.lenguajes.cambiar);
    expect(node.querySelector('[data-testid="instalar-gestionada"]')).toBeNull();
  });

  it('si la detección falla, la pantalla sigue con lo gestionado y «Sin instalar» no se queda cargando', async () => {
    const falla = async (): Promise<LenguajeSistema[]> => {
      throw new Error('sin permiso');
    };
    const { el } = await montar(SeccionLenguajes, { sistema: falla });
    expect(el.querySelectorAll('[data-testid="tarjeta-lenguaje"]')).toHaveLength(2);
    expect(el.querySelector('[data-testid="lenguajes-error"]')).toBeNull();
    const sin = await montar(SeccionSinInstalar, { sistema: falla });
    expect(sin.el.querySelector('[data-testid="sin-instalar-cargando"]')).toBeNull();
    expect(sin.el.querySelector('[data-foco="instalar:python"]')).not.toBeNull();
  });

  it('«Sin instalar» no ofrece el lenguaje que ya está en el sistema', async () => {
    const { el } = await montar(SeccionSinInstalar, { sistema: async () => [PYTHON_SISTEMA] });
    expect(el.querySelector('[data-foco="instalar:python"]')).toBeNull();
    expect(el.querySelector('[data-foco="instalar:bun"]')).not.toBeNull();
  });
});

describe('Servicios › Sin instalar', () => {
  it('ofrece solo lo que falta, en tarjetas con «para qué sirve», y cuenta cuántas hay', async () => {
    const { el } = await montar(SeccionSinInstalar, {
      instalados: { nginx: ['1.27.0'], php: ['8.3.1'], mysql: ['8.4.0'] },
    });
    const focos = [...el.querySelectorAll('[data-testid="tarjeta-sin-instalar"]')].map((x) =>
      x.getAttribute('data-foco'),
    );
    expect(focos).not.toContain('instalar:nginx');
    expect(focos).not.toContain('instalar:mysql');
    expect(focos).not.toContain('instalar:node');
    expect(focos).toContain('instalar:apache');
    expect(focos).toContain('instalar:python');
    expect(focos).toContain('instalar:composer');
    // 3 servicios instalados; de los lenguajes faltan python, composer y bun (cloudflared ya cuenta).
    expect(focos).toHaveLength(TODOS_INSTALABLES.length - 3 + 3);
    expect(el.querySelector('[data-testid="contador-grupo"]')!.textContent).toBe(
      t.sinInstalar.contador(focos.length),
    );
    const apache = el.querySelector('[data-foco="instalar:apache"]')!;
    expect(apache.querySelector('[data-testid="para-que"]')!.textContent).toBe(
      es.q5b.agregar.paraQue.apache,
    );
    const python = el.querySelector('[data-foco="instalar:python"]')!;
    expect(python.textContent).toContain('Python');
    expect(python.querySelector('[data-testid="para-que"]')!.textContent).toBe(
      t.sinInstalar.paraQue.python,
    );
    // El foco «Bases de datos sin motor» sigue llevando a su bloque.
    expect(el.querySelector('[data-foco="instalar:bd"]')).not.toBeNull();
    expect(el.textContent).toContain(t.sinInstalar.lenguajes);
  });

  const v = (version: string, o: object = {}) => ({
    servicio: 'python',
    version,
    url: 'https://www.python.org/x.zip',
    sha256: 'a'.repeat(64),
    formato: 'zip',
    ...o,
  });
  const t18 = es.r18.sinInstalar;
  const conCatalogo = (versiones: object[], instalar = vi.fn(async () => undefined)) => {
    const api = (window as unknown as { entorno: { instalador: Record<string, unknown> } }).entorno;
    const cancelar = vi.fn(async () => true);
    Object.assign(api.instalador, {
      listarVersiones: vi.fn(async () => ({ versiones, origen: 'vivo', fecha: null })),
      instalar,
      cancelar,
    });
    return { instalar, cancelar };
  };

  it('«Elegir versión» lleva a la pestaña Versiones exacta de ese servicio o lenguaje', async () => {
    const { el, router } = await montar(SeccionSinInstalar);
    boton(el.querySelector('[data-foco="instalar:python"]')!, t18.elegir).click();
    await esperar();
    expect(router.currentRoute.value.name).toBe('servicios.versiones');
    expect(router.currentRoute.value.params['servicio']).toBe('python');
  });

  it('«Instalar la última» instala aquí mismo la estable más nueva con huella y lo deja dicho', async () => {
    const { el, router } = await montar(SeccionSinInstalar);
    let terminar!: () => void;
    const { instalar } = conCatalogo(
      [
        v('3.9.20'),
        v('3.15.0', { soporte: 'preview' }),
        v('3.14.2', { sha256: null }),
        v('3.13.1'),
      ],
      vi.fn(() => new Promise<undefined>((r) => (terminar = () => r(undefined)))),
    );
    const python = () => el.querySelector('[data-foco="instalar:python"]')!;
    boton(python(), t18.ultima).click();
    await esperar();
    expect(instalar).toHaveBeenCalledWith({ servicio: 'python', version: '3.13.1' });
    expect(python().querySelector('[data-testid="barra-instalar"]')).not.toBeNull();
    expect(python().querySelector('[data-testid="instalar"]')).toBeNull();
    terminar();
    await esperar();
    expect(python().querySelector('[data-testid="instalado-ahora"]')!.textContent).toContain(
      t18.hecha('3.13.1'),
    );
    expect(router.currentRoute.value.name).toBe('servicios');
  });

  it('si ninguna versión trae una huella segura, no instala nada y lleva a elegirla', async () => {
    const { el, router } = await montar(SeccionSinInstalar);
    const { instalar } = conCatalogo([v('3.13.1', { sha256: null })]);
    boton(el.querySelector('[data-foco="instalar:python"]')!, t18.ultima).click();
    await esperar();
    expect(instalar).not.toHaveBeenCalled();
    expect(router.currentRoute.value.name).toBe('servicios.versiones');
  });

  it('Apache no tiene pestaña de Versiones: «Elegir versión» abre su diálogo, sin cambiar de pantalla', async () => {
    const { el, router } = await montar(SeccionSinInstalar);
    boton(el.querySelector('[data-foco="instalar:apache"]')!, t18.elegir).click();
    await esperar();
    expect(router.currentRoute.value.name).toBe('servicios');
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain(t.sinInstalar.dialogo('Apache')),
    );
  });

  it('un fallo se dice en una línea con «Reintentar»; una descarga, con barra y «Cancelar»', async () => {
    const { el } = await montar(SeccionSinInstalar, {
      preparar: () => {
        const s = useServicios();
        s.progreso['python@3.12.4'] = {
          servicio: 'python',
          version: '3.12.4',
          fase: 'error',
          porcentaje: 40,
          mensaje: 'No hay conexión con python.org.',
        } as never;
        s.progreso['bun@1.1.0'] = {
          servicio: 'bun',
          version: '1.1.0',
          fase: 'descargando',
          porcentaje: 41.6,
        } as never;
      },
    });
    const { instalar, cancelar } = conCatalogo([v('3.12.4')]);
    const python = el.querySelector('[data-foco="instalar:python"]')!;
    const fallo = python.querySelector('[data-testid="fallo-instalar"]')!;
    expect(fallo.getAttribute('role')).toBe('alert');
    expect(fallo.textContent).toContain('No hay conexión con python.org.');
    expect(python.querySelector('[data-testid="instalar"]')).toBeNull();
    const bun = el.querySelector('[data-foco="instalar:bun"]')!;
    const avance = bun.querySelector('[data-testid="instalando"]')!;
    expect(avance.textContent).toContain(es.instalar.fases.descargando);
    expect(avance.textContent).toContain('42 %');
    boton(bun, es.acciones.cancelar).click();
    await esperar();
    expect(cancelar).toHaveBeenCalledWith({ servicio: 'bun', version: '1.1.0' });
    boton(python, es.acciones.reintentar).click();
    await esperar();
    expect(instalar).toHaveBeenCalledWith({ servicio: 'python', version: '3.12.4' });
  });

  it('con todo instalado queda una línea amable y el enlace a Versiones avisa a la vista', async () => {
    const alVersiones = vi.fn();
    const { el } = await montar(SeccionSinInstalar, {
      instalados: Object.fromEntries(TODOS_INSTALABLES.map((s) => [s, ['1.0']])),
      herramientas: async () => [herramienta('node', ['22.3.0']), herramienta('cloudflared')],
      props: { onVersiones: alVersiones },
    });
    expect(el.querySelector('[data-testid="sin-instalar-vacio"]')!.textContent).toContain(
      es.q5b.agregar.todoInstalado,
    );
    expect(el.querySelectorAll('[data-testid="tarjeta-sin-instalar"]')).toHaveLength(0);
    expect(el.querySelector('[data-testid="contador-grupo"]')!.textContent).toBe(
      t.sinInstalar.contador(0),
    );
    (el.querySelector('[data-testid="otra-version"] button') as HTMLElement).click();
    expect(alVersiones).toHaveBeenCalledTimes(1);
  });
});

describe('textos de P11b', () => {
  it('los 16 idiomas traen el módulo con la misma forma y sin tutear en español', () => {
    const completos = Object.entries(diccionarios).filter(([, d]) => 'p11b' in d);
    expect(completos.length).toBeGreaterThanOrEqual(16);
    const claves = (o: object): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        v && typeof v === 'object' ? claves(v as object).map((x) => `${k}.${x}`) : [k],
      );
    for (const [id, d] of completos) {
      const p = (d as typeof es).p11b;
      expect(claves(p), id).toEqual(claves(t));
      expect(p.servicios.enMarcha(2, 5), id).toMatch(/2.*5|5.*2/);
      expect(p.sinInstalar.dialogo('Apache'), id).toContain('Apache');
    }
    expect(JSON.stringify(t)).not.toMatch(/\b(tu|tus|tienes|puedes|quieres|necesitas)\b/i);
  });
});
