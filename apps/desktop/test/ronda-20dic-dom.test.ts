// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import GitProyecto from '../src/renderer/componentes/GitProyecto.vue';
import SeccionPruebasSitio from '../src/renderer/componentes/SeccionPruebasSitio.vue';
import SeccionSinInstalar from '../src/renderer/componentes/SeccionSinInstalar.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { textos } from '../src/renderer/i18n';
import { coincideServicio } from '../src/renderer/utilidades/buscarServicio';
import type { EstadoGit, EstadoPruebas } from '../src/shared/api';

/** Ronda del 20 de diciembre: Pruebas, Git de la tarjeta y buscador de Servicios. Todo con dobles. */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
  solicitudes.editarIa = null;
  solicitudes.herramienta = null;
});
const esperar = async (): Promise<void> => {
  for (let v = 0; v < 3; v++) {
    for (let i = 0; i < 6; i++) await nextTick();
    await new Promise((r) => setTimeout(r, 0));
  }
};
const sitio = {
  id: 's1',
  nombre: 'Tienda',
  dominio: 'tienda.test',
  carpeta: 'C:/tienda',
  confiado: true,
  pendiente: false,
};
const q = (id: string): HTMLElement | null => document.querySelector(`[data-testid="${id}"]`);

async function montar(
  componente: Component,
  entorno: Record<string, unknown>,
  props: Record<string, unknown> = { sitio },
): Promise<{ emitir: (canal: string) => void }> {
  const oyentes = new Map<string, () => void>();
  (window as unknown as { entorno: unknown }).entorno = {
    on: (c: string, f: () => void) => {
      oyentes.set(c, f);
      return () => undefined;
    },
    ...entorno,
  };
  const vacio = { render: () => null };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: vacio },
      { path: '/herramientas', name: 'herramientas', component: vacio },
    ],
  });
  const pinia = createPinia();
  setActivePinia(pinia);
  const el = document.createElement('div');
  document.body.append(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(componente, props))),
      ),
  });
  app.use(pinia).use(router).mount(el);
  montados.push({ app, el });
  await esperar();
  return { emitir: (c) => oyentes.get(c)?.() };
}

const estadoPruebas = (extra: Partial<EstadoPruebas> = {}): EstadoPruebas => ({
  ejecutores: [
    { id: 'phpunit', comando: ['php', 'vendor/bin/phpunit'], huella: 'a'.repeat(64) },
    { id: 'npm:test:e2e', comando: ['npm', 'run', 'test:e2e'], huella: 'b'.repeat(64) },
  ],
  archivos: { total: 5, muestra: ['tests/ATest.php', 'tests/BTest.php', 'c.test.js', 'd.test.js'] },
  falta: null,
  base: 'propia',
  ejemplo: null,
  ultimo: null,
  confiado: true,
  enCurso: null,
  ...extra,
});
const abrir = async (): Promise<void> => {
  document.querySelector<HTMLElement>('.desplegar')!.click();
  await esperar();
};

describe('Pruebas del proyecto', () => {
  it('sin pruebas explica qué son, crea la primera o la pide a la IA', async () => {
    const crearEjemplo = vi.fn(async () => 'tests/ejemplo.test.mjs');
    const estado = vi.fn(async () =>
      estadoPruebas({
        ejecutores: [],
        archivos: { total: 0, muestra: [] },
        ejemplo: 'tests/ejemplo.test.mjs',
        falta: 'node',
      }),
    );
    const props = { sitio, onPreparar: vi.fn() };
    await montar(SeccionPruebasSitio, { pruebas: { estado, crearEjemplo } }, props);
    await abrir();
    expect(q('pruebas-vacio')!.textContent).toContain(textos.r21.pruebasProyecto.vacioTitulo);
    q('pruebas-falta')!.querySelector('button')!.click();
    expect(props.onPreparar).toHaveBeenCalledOnce();
    q('pruebas-crear')!.click();
    await esperar();
    expect(crearEjemplo).toHaveBeenCalledWith('s1', true);
    q('pruebas-crear-ia')!.click();
    expect(solicitudes.editarIa).toMatchObject({ sitioId: 's1' });
    expect(solicitudes.herramienta).toBe('editarIa');
  });

  it('enseña los archivos, la base protegida, la barra y las que fallaron con su corrección', async () => {
    const estado = vi.fn(async () =>
      estadoPruebas({
        base: 'memoria',
        ultimo: {
          ejecutor: 'phpunit',
          comando: ['php', 'vendor/bin/phpunit'],
          inicio: '2026-12-20T10:00:00.000Z',
          duracionMs: 900,
          codigo: 1,
          estado: 'fallo',
          pasadas: 3,
          fallidas: 1,
          nombresFallidas: ['Tests\\VentaTest::test_total'],
          salida: ['x'],
        },
      }),
    );
    await montar(SeccionPruebasSitio, { pruebas: { estado } });
    await abrir();
    expect(q('pruebas-archivos')!.textContent).toContain('tests/ATest.php');
    expect(q('pruebas-base')!.textContent).toContain(textos.r21.pruebasProyecto.memoria);
    expect(q('pruebas-barra')!.innerHTML).toContain('75%');
    expect(q('pruebas-fallidas')!.textContent).toContain('test_total');
    q('pruebas-corregir')!.click();
    expect(solicitudes.editarIa!.texto).toContain('Tests\\VentaTest::test_total');
  });

  it('si falta el programa lo dice en su idioma y ofrece instalarlo', async () => {
    const estado = vi.fn(async () =>
      estadoPruebas({
        ultimo: {
          ejecutor: 'node',
          comando: ['node', '--test'],
          inicio: '2026-12-20T10:00:00.000Z',
          duracionMs: 9,
          codigo: null,
          estado: 'error',
          pasadas: null,
          fallidas: null,
          salida: [],
          mensaje: 'texto del núcleo',
          faltaPrograma: 'Node.js',
        },
      }),
    );
    await montar(SeccionPruebasSitio, { pruebas: { estado } });
    await abrir();
    expect(document.body.textContent).toContain('No hay Node.js instalado');
    expect(q('pruebas-instalar-programa')).not.toBeNull();
  });

  it('si usarían la base real, no se pueden ejecutar', async () => {
    const estado = vi.fn(async () => estadoPruebas({ base: 'bloqueada' }));
    await montar(SeccionPruebasSitio, { pruebas: { estado } });
    await abrir();
    expect(q('pruebas-ejecutar')!.hasAttribute('disabled')).toBe(true);
    expect(q('pruebas-base')!.textContent).toContain(textos.r21.pruebasProyecto.bloqueada);
  });
});

describe('Git en la tarjeta del proyecto', () => {
  const github = { estado: 'ok', sinLeer: 0, items: [] };
  const montarGit = async (git: Partial<EstadoGit>, revisado: number, activo = true) => {
    const estado = vi.fn(async () => ({
      rama: 'main',
      cambiosLocales: 0,
      adelante: 0,
      atras: 0,
      remoto: 'https://github.com/a/b.git',
      ...git,
    }));
    const novedades = vi.fn<(id: string, ahora?: boolean) => Promise<unknown>>(async () => ({
      repo: { id: 's1', estado: 'al_dia', commits: 0, revisado, entrantes: [] },
      github,
    }));
    const subir = vi.fn(async () => ({ estado: 'subido', commits: 2, destino: 'origin/main' }));
    const r = await montar(GitProyecto, {
      git: { estado, subir },
      remotos: { novedades, estado: vi.fn(async () => ({ activo })) },
    });
    return { ...r, estado, novedades, subir };
  };

  it('con un dato viejo pregunta al remoto una sola vez y, al llegar, relee «por traer»', async () => {
    const m = await montarGit({}, 0);
    const consultas = (): number => m.novedades.mock.calls.filter((c) => c[1] === true).length;
    expect(consultas()).toBe(1);
    expect(q('git-al-dia')).toBeNull();
    m.estado.mockResolvedValue({
      rama: 'main',
      cambiosLocales: 0,
      adelante: 0,
      atras: 3,
      remoto: 'https://github.com/a/b.git',
    });
    m.emitir('remotos:cambio');
    await esperar();
    expect(document.body.textContent).toContain(textos.proyectos.git.atras(3));
    expect(consultas()).toBe(1);
  });

  it('respeta la consulta apagada y dice «al día» con un dato reciente', async () => {
    const apagado = await montarGit({}, 1, false);
    expect(apagado.novedades.mock.calls.every((c) => c[1] !== true)).toBe(true);
    const reciente = await montarGit({}, Date.now());
    expect(reciente.novedades.mock.calls.every((c) => c[1] !== true)).toBe(true);
    expect(q('git-al-dia')).not.toBeNull();
  });

  it('con cambios ofrece guardarlos y con commits, subirlos tras confirmar', async () => {
    const { subir } = await montarGit({ cambiosLocales: 2, adelante: 2 }, Date.now());
    expect(q('guardar-subir')).not.toBeNull();
    q('tarjeta-subir')!.click();
    await esperar();
    expect(subir).not.toHaveBeenCalled();
    [...document.querySelectorAll<HTMLElement>('.n-dialog button')]
      .find((b) => b.textContent === textos.r19.gitRepo.subir)!
      .click();
    await esperar();
    expect(subir).toHaveBeenCalledWith('s1', true);
  });
});

describe('buscador de Servicios', () => {
  it('no distingue tildes ni mayúsculas y admite varias palabras', () => {
    expect(coincideServicio('', 'nginx')).toBe(true);
    expect(coincideServicio('SERVIDOR ngi', 'nginx', 'Nginx', 'Servidor web')).toBe(true);
    expect(coincideServicio('tunel', 'ngrok', 'Túneles')).toBe(true);
    expect(coincideServicio('redis', 'nginx', 'Nginx')).toBe(false);
  });

  it('«Sin instalar» filtra al escribir y lo dice cuando no hay nada', async () => {
    await montar(
      SeccionSinInstalar,
      {
        instalador: { instalados: vi.fn(async () => []) },
        catalogo: {
          herramientas: vi.fn(async () => []),
          lenguajesSistema: vi.fn(async () => []),
        },
      },
      {},
    );
    const tarjetas = (): number =>
      document.querySelectorAll('[data-testid="tarjeta-sin-instalar"]').length;
    const antes = tarjetas();
    const campo = q('buscador-servicios')!.querySelector('input')!;
    const escribir = async (v: string): Promise<void> => {
      campo.value = v;
      campo.dispatchEvent(new Event('input'));
      await esperar();
    };
    await escribir('redis');
    expect(tarjetas()).toBeGreaterThan(0);
    expect(tarjetas()).toBeLessThan(antes);
    await escribir('zzzz');
    expect(tarjetas()).toBe(0);
    expect(q('buscador-servicios')!.textContent).toContain('zzzz');
  });
});
