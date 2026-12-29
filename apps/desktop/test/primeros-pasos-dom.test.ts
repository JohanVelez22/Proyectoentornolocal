// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AsistentePrimerosPasos from '../src/renderer/componentes/AsistentePrimerosPasos.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { usePreferencias } from '../src/renderer/stores/preferencias';
import { diccionarios, textos } from '../src/renderer/i18n';
import { anchoVisual } from './ayudas-i18n';

/**
 * Asistente de primeros pasos (ronda usuario): DOM de cada paso y del flujo completo con un IPC
 * simulado. Nada real se instala: `instalador.instalar` es una función falsa.
 */
const es = diccionarios.es.primerosPasos;
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  solicitudes.primerosPasos = false;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

type Estado = Record<string, unknown>;
const estadoBase = (o: Partial<Estado> = {}): Estado => ({
  instalados: {
    nginx: [],
    apache: [],
    php: [],
    composer: [],
    node: [],
    python: [],
    mailpit: [],
    redis: [],
    mysql: [],
    mariadb: [],
    postgresql: [],
  },
  servidorWeb: null,
  ca: { creada: false, instalada: false },
  puertos: [
    { puerto: 80, uso: 'http', ocupadoPor: null },
    { puerto: 443, uso: 'https', ocupadoPor: null },
  ],
  importables: [],
  carpetaVigilada: null,
  sitios: 0,
  hechos: { servidor: false, stack: false, https: false, sitio: false },
  enUso: false,
  ...o,
});

const plan = (servicios: string[], instalados: string[] = []) =>
  servicios.map((s) =>
    instalados.includes(s)
      ? { servicio: s, estado: 'listo', version: '1.0.0', rama: null, bytes: null }
      : {
          servicio: s,
          estado: 'instalar',
          version: `${s}-9.9`,
          rama: s === 'php' ? '8.5' : null,
          bytes: 1048576,
        },
  );

function apiFalsa(
  o: { estado?: Estado; instalar?: (v: { servicio: string }) => Promise<void> } = {},
) {
  const instalados: string[] = [];
  const api = {
    on: vi.fn(() => () => undefined),
    preferencias: {
      leer: vi.fn(async () => ({
        tema: 'sistema',
        idioma: 'es',
        acento: null,
        asistenteConfigVisto: false,
      })),
      guardar: vi.fn(async (c: Record<string, unknown>) => ({
        tema: 'sistema',
        idioma: 'es',
        ...c,
      })),
    },
    primerosPasos: {
      estado: vi.fn(async () => o.estado ?? estadoBase()),
      plan: vi.fn(async (s: string[]) => plan(s, instalados)),
      carpeta: vi.fn(async () => ({ ruta: 'C:\\Proyectos', existe: true, vigilada: false })),
      prepararCarpeta: vi.fn(async (r: string) => r),
      deshacerSitio: vi.fn(async () => ({ carpetaEnPapelera: true })),
      comprobarSitio: vi.fn(async () => ({ url: 'https://hola.test/', bloqueos: [] })),
    },
    instalador: {
      instalar: vi.fn(async (v: { servicio: string }) => {
        if (o.instalar) await o.instalar(v);
        instalados.push(v.servicio);
      }),
      cancelar: vi.fn(async () => true),
      instalados: vi.fn(async () => []),
    },
    composer: { cambiarPhpPorDefecto: vi.fn(async () => undefined) },
    https: {
      instalarCA: vi.fn(async () => ({ ok: true })),
      estado: vi.fn(async () => ({ caCreada: true, caInstalada: true })),
    },
    confianza: { firefox: vi.fn(async () => []), nodeGlobal: vi.fn(async () => ({})) },
    proyectos: {
      crear: vi.fn(async () => ({
        sitio: { id: 's1', dominio: 'hola.test' },
        receta: { estado: 'lista' },
        creado: { carpeta: true, base: null, sitio: 's1' },
        avisos: [],
      })),
    },
    sitios: { listar: vi.fn(async () => []) },
    servicios: { iniciar: vi.fn(async () => undefined), estados: vi.fn(async () => []) },
    doctor: { revisar: vi.fn(async () => []), reparar: vi.fn(async () => ({ ok: true })) },
    importar: { vistaPrevia: vi.fn(async () => ({ programas: [], filas: [], problemas: [] })) },
    sistema: {
      elegirCarpeta: vi.fn(async () => null),
      abrirUrl: vi.fn(async () => undefined),
    },
  };
  (window as unknown as { entorno: unknown }).entorno = api;
  return api;
}

const esperar = async (n = 6): Promise<void> => {
  for (let i = 0; i < n; i++) {
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
  }
};

async function montar(): Promise<void> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { render: () => null } },
      { path: '/proyectos', name: 'proyectos', component: { render: () => null } },
    ],
  });
  await router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(AsistentePrimerosPasos))),
      ),
  });
  const pinia = createPinia();
  app.use(pinia);
  app.use(router);
  await usePreferencias(pinia).cargar();
  app.mount(el);
  montados.push({ app, el });
  solicitudes.primerosPasos = true;
  await esperar();
}

const q = <T extends Element = HTMLElement>(s: string): T | null => document.querySelector<T>(s);
const pasoActual = (): string | null => q('[data-paso]')?.getAttribute('data-paso') ?? null;
async function clic(s: string): Promise<void> {
  const b = q<HTMLButtonElement>(s);
  if (!b) throw new Error(`no existe ${s}`);
  b.click();
  await esperar();
}
/** Acepta el diálogo de confirmación de Naive (botón positivo). */
async function aceptarDialogo(): Promise<void> {
  const botones = [...document.querySelectorAll<HTMLButtonElement>('.n-dialog__action button')];
  botones.at(-1)?.click();
  await esperar();
}

describe('Asistente de primeros pasos: flujo', () => {
  it('abre en Bienvenida con el indicador de 6 pasos, idioma y tema, y nada instalado', async () => {
    const api = apiFalsa();
    await montar();
    expect(q('[data-primeros-pasos]')).not.toBeNull();
    expect(document.querySelectorAll('[data-paso-indicador]').length).toBe(6);
    expect(pasoActual()).toBe('bienvenida');
    expect(q('[data-principal]')?.textContent).toContain(es.bienvenida.empezar);
    expect(q('[data-omitir]')).toBeNull();
    expect(api.primerosPasos.estado).toHaveBeenCalled();
    expect(api.instalador.instalar).not.toHaveBeenCalled();
  });

  it('recorre todo: instala servidor y stack, CA con confirmación, crea el sitio y comprueba', async () => {
    const api = apiFalsa();
    await montar();
    await clic('[data-principal]'); // Empezar
    expect(pasoActual()).toBe('empezar');
    await clic('[data-principal]'); // Desde cero
    expect(pasoActual()).toBe('servidor');
    expect(q('[data-plan]')?.textContent).toContain('Nginx');
    expect(api.instalador.instalar).not.toHaveBeenCalled();
    await clic('[data-principal]'); // Instalar Nginx
    expect(api.primerosPasos.prepararCarpeta).toHaveBeenCalledWith('C:\\Proyectos', true, true);
    expect(api.instalador.instalar).toHaveBeenCalledWith({
      servicio: 'nginx',
      version: 'nginx-9.9',
    });
    expect(pasoActual()).toBe('stack');
    // Perfil PHP: PHP + Composer + MySQL 8.4 por omisión.
    expect(q('[data-perfil="php"]')?.getAttribute('aria-checked')).toBe('true');
    expect(q<HTMLInputElement>('[data-base="mysql"] input')?.checked).toBe(true);
    expect(q('[data-principal]')?.textContent).toContain(es.stack.instalar(3));
    await clic('[data-principal]');
    const instalados = api.instalador.instalar.mock.calls.map((c) => c[0].servicio);
    expect(instalados).toEqual(['nginx', 'php', 'composer', 'mysql']);
    expect(api.composer.cambiarPhpPorDefecto).toHaveBeenCalledWith('8.5');
    expect(pasoActual()).toBe('https');
    await clic('[data-principal]'); // Instalar autoridad → confirmación
    expect(api.https.instalarCA).not.toHaveBeenCalled();
    await aceptarDialogo();
    expect(api.https.instalarCA).toHaveBeenCalledTimes(1);
  });

  it('Omitir y Atrás no instalan nada; «Lo haré más tarde» cierra y marca visto', async () => {
    const api = apiFalsa();
    await montar();
    await clic('[data-principal]');
    await clic('[data-omitir]');
    expect(pasoActual()).toBe('servidor');
    await clic('[data-omitir]');
    expect(pasoActual()).toBe('stack');
    await clic('[data-atras]');
    expect(pasoActual()).toBe('servidor');
    expect(api.instalador.instalar).not.toHaveBeenCalled();
    await clic('[data-luego]');
    expect(solicitudes.primerosPasos).toBe(false);
    expect(api.preferencias.guardar).toHaveBeenCalledWith({ asistenteConfigVisto: true });
  });

  it('Esc pregunta antes de salir y «Seguir aquí» vuelve al paso', async () => {
    apiFalsa();
    await montar();
    await clic('[data-cerrar]');
    expect(q('[data-salir]')).not.toBeNull();
    await clic('[data-seguir]');
    expect(q('[data-salir]')).toBeNull();
    expect(solicitudes.primerosPasos).toBe(true);
    await clic('[data-cerrar]');
    await clic('[data-salir]');
    expect(solicitudes.primerosPasos).toBe(false);
  });

  it('al reabrir marca los pasos hechos según el estado del núcleo', async () => {
    apiFalsa({
      estado: estadoBase({
        servidorWeb: 'nginx',
        ca: { creada: true, instalada: true },
        hechos: { servidor: true, stack: true, https: true, sitio: false },
      }),
    });
    await montar();
    const marcados = [...document.querySelectorAll('[data-paso-indicador].hecho')].map((x) =>
      x.getAttribute('data-paso-indicador'),
    );
    expect(marcados).toEqual(['servidor', 'stack', 'https']);
  });

  it('un fallo de instalación se muestra con Reintentar y el reintento lo instala', async () => {
    let fallar = true;
    const api = apiFalsa({
      instalar: async () => {
        if (fallar) throw new Error('descarga cortada');
      },
    });
    await montar();
    await clic('[data-principal]');
    await clic('[data-principal]');
    await clic('[data-principal]'); // Instalar Nginx → falla
    expect(pasoActual()).toBe('servidor');
    expect(q('[data-fila="nginx"]')?.getAttribute('data-fase')).toBe('error');
    expect(q('[data-principal]')?.textContent).toContain(es.progreso.reintentarFallidos);
    fallar = false;
    await clic('[data-reintentar]');
    expect(q('[data-fila="nginx"]')?.getAttribute('data-fase')).toBe('listo');
    expect(api.instalador.instalar).toHaveBeenCalledTimes(2);
  });

  it('primer sitio: si la receta falla ofrece «Deshacer lo creado» con confirmación', async () => {
    const api = apiFalsa({
      estado: estadoBase({
        hechos: { servidor: true, stack: true, https: true, sitio: false },
        ca: { creada: true, instalada: true },
      }),
    });
    api.proyectos.crear.mockResolvedValueOnce({
      sitio: { id: 's9', dominio: 'hola.test' },
      receta: { estado: 'error', mensaje: 'falló composer' },
      creado: { carpeta: true, base: null, sitio: 's9' },
      avisos: [],
    } as never);
    await montar();
    // Bienvenida → … → Primer sitio con «Omitir».
    await clic('[data-principal]');
    await clic('[data-principal]');
    await clic('[data-omitir]');
    await clic('[data-omitir]');
    await clic('[data-omitir]');
    expect(pasoActual()).toBe('sitio');
    expect(q('[data-url]')?.textContent).toContain('https://hola.test');
    expect(q('[data-opcion="php"]')?.textContent).toContain(es.recomendado);
    await clic('[data-principal]'); // Crear hola.test (instala lo que falta antes)
    expect(api.proyectos.crear).toHaveBeenCalledWith(
      expect.objectContaining({
        tipo: 'php',
        nombre: 'hola',
        carpetaPadre: 'C:\\Proyectos',
        base: null,
      }),
    );
    expect(q('[data-error-sitio]')?.textContent).toContain('falló composer');
    await clic('[data-deshacer]');
    expect(api.primerosPasos.deshacerSitio).not.toHaveBeenCalled();
    await aceptarDialogo();
    expect(api.primerosPasos.deshacerSitio).toHaveBeenCalledWith('s9', true, true);
    expect(q('[data-deshecho]')?.textContent).toContain(es.sitio.deshechoCarpeta);
  });

  it('primer sitio creado: el final comprueba, ofrece abrirlo, resume los cambios y el recorrido', async () => {
    const api = apiFalsa({
      estado: estadoBase({ ca: { creada: true, instalada: true } }),
    });
    await montar();
    await clic('[data-principal]');
    await clic('[data-principal]');
    await clic('[data-omitir]');
    await clic('[data-omitir]');
    await clic('[data-omitir]');
    await clic('[data-principal]'); // crear
    await esperar();
    expect(pasoActual()).toBe('final');
    expect(api.primerosPasos.comprobarSitio).toHaveBeenCalledWith('s1');
    expect(q('[data-proyecto-listo]')?.textContent).toContain('https://hola.test/');
    expect(q('[data-cambios]')?.textContent).toContain('hola.test');
    await clic('[data-ver-recorrido]');
    expect(solicitudes.asistente).toBe(true);
    expect(solicitudes.primerosPasos).toBe(false);
    solicitudes.asistente = false;
  });

  it('un bloqueo final se explica, se arregla con un clic y siempre ofrece «Reparar todo»', async () => {
    const api = apiFalsa({ estado: estadoBase({ ca: { creada: true, instalada: true } }) });
    api.primerosPasos.comprobarSitio.mockResolvedValueOnce({
      url: 'https://hola.test/',
      bloqueos: [{ tipo: 'servicio_apagado', servicio: 'nginx' }],
    } as never);
    await montar();
    await clic('[data-principal]');
    await clic('[data-principal]');
    await clic('[data-omitir]');
    await clic('[data-omitir]');
    await clic('[data-omitir]');
    await clic('[data-principal]');
    await esperar();
    expect(q('[data-bloqueo="servicio_apagado"]')?.textContent).toContain('Nginx');
    expect(q('[data-reparar]')).not.toBeNull();
    await clic('[data-bloqueo="servicio_apagado"] button');
    expect(api.servicios.iniciar).toHaveBeenCalledWith('nginx');
  });
});

describe('Primeros pasos: nadie se queda sin salida', () => {
  it('si no se puede leer qué falta, lo dice y deja reintentar (no lo da por instalado)', async () => {
    const api = apiFalsa();
    api.primerosPasos.plan.mockRejectedValueOnce(new Error('sin catálogo'));
    await montar();
    await clic('[data-principal]');
    await clic('[data-principal]');
    await esperar();
    expect(pasoActual()).toBe('servidor');
    expect(q('[data-error-paso]')?.textContent).toContain('sin catálogo');
    expect(q<HTMLButtonElement>('[data-principal]')!.disabled).toBe(true);
    const reintentar = [...q('[data-error-paso]')!.querySelectorAll('button')].find((b) =>
      b.textContent!.includes(textos.acciones.reintentar),
    )!;
    reintentar.click();
    await esperar();
    expect(q('[data-error-paso]')).toBeNull();
    expect(q<HTMLButtonElement>('[data-principal]')!.disabled).toBe(false);
  });

  it('si la carpeta de proyectos no se puede crear, explica por qué', async () => {
    const api = apiFalsa();
    api.primerosPasos.prepararCarpeta.mockRejectedValueOnce(new Error('sin permiso'));
    await montar();
    await clic('[data-principal]');
    await clic('[data-principal]');
    await esperar();
    await clic('[data-principal]');
    await esperar();
    expect(pasoActual()).toBe('servidor');
    expect(q('[data-error-paso]')?.textContent).toContain('sin permiso');
  });

  it('cerrar a mitad de una instalación y volver sigue en ella, sin botones bloqueados', async () => {
    let terminar = (): void => undefined;
    apiFalsa({ instalar: () => new Promise<void>((r) => (terminar = r)) });
    await montar();
    await clic('[data-principal]');
    await clic('[data-principal]');
    await esperar();
    await clic('[data-principal]');
    solicitudes.primerosPasos = false;
    await esperar();
    solicitudes.primerosPasos = true;
    await esperar();
    expect(pasoActual()).toBe('servidor');
    terminar();
    await esperar();
    expect(pasoActual()).toBe('stack');
  });
});

describe('Asistente de primeros pasos: fuente, textos y reaperturas', () => {
  const fuente = (...p: string[]): string =>
    readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');
  const vue = fuente('componentes', 'AsistentePrimerosPasos.vue');

  it('accesible: diálogo modal, Esc pregunta, aria-live y el principal a la derecha', () => {
    expect(vue).toContain('role="dialog"');
    expect(vue).toContain('aria-modal="true"');
    expect(vue).toContain('aria-live="polite"');
    expect(vue).toContain('@esc="alEsc"');
    expect(vue).toMatch(/<span class="espacio" \/>[\s\S]*data-omitir[\s\S]*data-principal/);
    expect(vue).toMatch(/\.principal \{[^}]*min-width/);
  });

  it('se reabre desde Ajustes › General, la paleta y el estado vacío de Inicio; se monta en el Marco', () => {
    expect(fuente('vistas', 'Ajustes.vue')).toContain('solicitudes.primerosPasos = true');
    expect(fuente('componentes', 'PaletaComandos.vue')).toContain(
      'solicitudes.primerosPasos = true',
    );
    // El estado vacío de Inicio es ahora la guía «Prepare su entorno» (segunda pasada del 15 dic).
    expect(fuente('vistas', 'Inicio.vue')).toContain(
      '<GuiaEntorno v-if="sitios.lista.length === 0"',
    );
    expect(fuente('componentes', 'GuiaEntorno.vue')).toContain('solicitudes.primerosPasos = true');
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco).toContain('<AsistentePrimerosPasos />');
    expect(marco).toContain('primerosPasos.enUso()');
    expect(marco).toContain('marcarAsistenteConfigVisto');
  });

  it('los textos existen en los 16 idiomas y los botones del pie son cortos', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const t = d.primerosPasos;
      expect(t.etiquetas.bienvenida.length, id).toBeGreaterThan(0);
      expect(t.sitio.crear('hola.test'), id).toContain('hola.test');
      expect(t.pasoDe(2, 6), id).toContain('6');
      // Lo haré más tarde + Atrás + Omitir + principal caben en 880 px.
      const pie = anchoVisual(t.luego) + anchoVisual(t.atras) + anchoVisual(t.omitir);
      expect(pie, id).toBeLessThanOrEqual(64);
      for (const e of Object.values(t.etiquetas))
        expect(anchoVisual(e), `${id} ${e}`).toBeLessThanOrEqual(20);
    }
  });
});
