// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Herramientas from '../src/renderer/vistas/Herramientas.vue';
import { origenNavegacion } from '../src/renderer/composables/origenNavegacion';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { diccionarios } from '../src/renderer/i18n';
import {
  PESTANAS_TARJETA,
  TARJETAS,
  resolverHerramienta,
} from '../src/renderer/utilidades/herramientasSecciones';

// F10/F31/F52: cada acceso directo a una herramienta (icono del disco, Ctrl+K, «Ver puertos»,
// Compartir, avisos…) debe abrir EXACTAMENTE su herramienta o pestaña. Las herramientas se
// sustituyen por un doble que dice quién es: aquí se prueba el enrutado, no cada herramienta.
const { doble } = vi.hoisted(() => ({
  doble: (nombre: string) => async () => {
    const { defineComponent, h: crear } = await import('vue');
    return {
      __esModule: true,
      default: defineComponent({
        name: `Doble${nombre}`,
        render: () => crear('div', { 'data-doble': nombre }),
      }),
    };
  },
}));
vi.mock('../src/renderer/componentes/herramientas/AnalizadorUrl.vue', doble('AnalizadorUrl'));
vi.mock('../src/renderer/componentes/herramientas/AreaJuego.vue', doble('AreaJuego'));
vi.mock('../src/renderer/componentes/herramientas/Agenda.vue', doble('Agenda'));
vi.mock('../src/renderer/componentes/herramientas/Reloj.vue', doble('Reloj'));
vi.mock('../src/renderer/componentes/herramientas/Bom.vue', doble('Bom'));
vi.mock('../src/renderer/componentes/herramientas/Portapapeles.vue', doble('Portapapeles'));
vi.mock('../src/renderer/componentes/herramientas/Buscar.vue', doble('Buscar'));
vi.mock('../src/renderer/componentes/herramientas/CapturaPantalla.vue', doble('CapturaPantalla'));
vi.mock('../src/renderer/componentes/herramientas/Certificados.vue', doble('Certificados'));
vi.mock('../src/renderer/componentes/herramientas/Chmod.vue', doble('Chmod'));
vi.mock('../src/renderer/componentes/herramientas/ClienteHttp.vue', doble('ClienteHttp'));
vi.mock('../src/renderer/componentes/herramientas/Compartir.vue', doble('Compartir'));
vi.mock('../src/renderer/componentes/herramientas/Comprimir.vue', doble('Comprimir'));
vi.mock('../src/renderer/componentes/herramientas/Contrasenas.vue', doble('Contrasenas'));
vi.mock('../src/renderer/componentes/herramientas/Conversor.vue', doble('Conversor'));
vi.mock('../src/renderer/componentes/herramientas/Cripto.vue', doble('Cripto'));
vi.mock('../src/renderer/componentes/herramientas/CrearImagenes.vue', doble('CrearImagenes'));
vi.mock('../src/renderer/componentes/herramientas/Colores.vue', doble('Colores'));
vi.mock('../src/renderer/componentes/herramientas/Dns.vue', doble('Dns'));
vi.mock('../src/renderer/componentes/herramientas/ClavesSsh.vue', doble('ClavesSsh'));
vi.mock('../src/renderer/componentes/herramientas/CrearScripts.vue', doble('CrearScripts'));
vi.mock('../src/renderer/componentes/herramientas/RevisarArchivo.vue', doble('RevisarArchivo'));
vi.mock('../src/renderer/componentes/herramientas/SqlFormato.vue', doble('SqlFormato'));
vi.mock('../src/renderer/componentes/herramientas/DatosPrueba.vue', doble('DatosPrueba'));
vi.mock('../src/renderer/componentes/herramientas/HtaccessNginx.vue', doble('HtaccessNginx'));
vi.mock('../src/renderer/componentes/herramientas/TextoFormato.vue', doble('TextoFormato'));
vi.mock('../src/renderer/componentes/herramientas/TextoLineas.vue', doble('TextoLineas'));
vi.mock('../src/renderer/componentes/herramientas/EntidadesHtml.vue', doble('EntidadesHtml'));
vi.mock('../src/renderer/componentes/herramientas/BasesNumericas.vue', doble('BasesNumericas'));
vi.mock('../src/renderer/componentes/herramientas/Cron.vue', doble('Cron'));
vi.mock('../src/renderer/componentes/herramientas/Descomprimir.vue', doble('Descomprimir'));
vi.mock('../src/renderer/componentes/herramientas/Diff.vue', doble('Diff'));
vi.mock('../src/renderer/componentes/herramientas/DiffCarpetas.vue', doble('DiffCarpetas'));
vi.mock('../src/renderer/componentes/herramientas/EdicionWindows.vue', doble('EdicionWindows'));
vi.mock('../src/renderer/componentes/herramientas/OptimizarWindows.vue', doble('OptimizarWindows'));
vi.mock('../src/renderer/componentes/herramientas/InicioWindows.vue', doble('InicioWindows'));
vi.mock('../src/renderer/componentes/herramientas/AppsWindows.vue', doble('AppsWindows'));
vi.mock('../src/renderer/componentes/herramientas/ServidoresDns.vue', doble('ServidoresDns'));
vi.mock('../src/renderer/componentes/herramientas/EditorCodigo.vue', doble('EditorCodigo'));
vi.mock('../src/renderer/componentes/herramientas/Entorno.vue', doble('Entorno'));
vi.mock('../src/renderer/componentes/herramientas/Github.vue', doble('Github'));
vi.mock('../src/renderer/componentes/herramientas/GuiaGit.vue', doble('GuiaGit'));
vi.mock('../src/renderer/componentes/herramientas/GuiaHttp.vue', doble('GuiaHttp'));
vi.mock('../src/renderer/componentes/herramientas/GuiaTuneles.vue', doble('GuiaTuneles'));
vi.mock('../src/renderer/componentes/herramientas/ImagenATexto.vue', doble('ImagenATexto'));
vi.mock('../src/renderer/componentes/herramientas/Imagenes.vue', doble('Imagenes'));
vi.mock('../src/renderer/componentes/herramientas/InfoArchivo.vue', doble('InfoArchivo'));
vi.mock('../src/renderer/componentes/herramientas/InspectorHttp.vue', doble('InspectorHttp'));
vi.mock('../src/renderer/componentes/herramientas/Json.vue', doble('Json'));
vi.mock('../src/renderer/componentes/herramientas/TerminalRemota.vue', doble('TerminalRemota'));
vi.mock('../src/renderer/componentes/herramientas/LimpiezaDisco.vue', doble('LimpiezaDisco'));
vi.mock('../src/renderer/componentes/herramientas/Markdown.vue', doble('Markdown'));
vi.mock('../src/renderer/componentes/herramientas/ListaComas.vue', doble('ListaComas'));
vi.mock('../src/renderer/componentes/herramientas/MiRed.vue', doble('MiRed'));
vi.mock('../src/renderer/componentes/herramientas/Nit.vue', doble('Nit'));
vi.mock('../src/renderer/componentes/herramientas/PromptTerminal.vue', doble('PromptTerminal'));
vi.mock('../src/renderer/componentes/herramientas/Puertos.vue', doble('Puertos'));
vi.mock('../src/renderer/componentes/herramientas/Qr.vue', doble('Qr'));
vi.mock('../src/renderer/componentes/herramientas/QrWifi.vue', doble('QrWifi'));
vi.mock('../src/renderer/componentes/herramientas/Regex.vue', doble('Regex'));
vi.mock('../src/renderer/componentes/herramientas/EditarIa.vue', doble('EditarIa'));
vi.mock('../src/renderer/componentes/herramientas/RevisarProyecto.vue', doble('RevisarProyecto'));
vi.mock('../src/renderer/componentes/herramientas/SaludDiscos.vue', doble('SaludDiscos'));
vi.mock('../src/renderer/componentes/herramientas/TextoAVoz.vue', doble('TextoAVoz'));
vi.mock('../src/renderer/componentes/herramientas/Tiempo.vue', doble('Tiempo'));
vi.mock('../src/renderer/componentes/herramientas/UsoDisco.vue', doble('UsoDisco'));
vi.mock('../src/renderer/componentes/herramientas/VozATexto.vue', doble('VozATexto'));
vi.mock('../src/renderer/componentes/herramientas/GrabadorVoz.vue', doble('GrabadorVoz'));
vi.mock('../src/renderer/componentes/herramientas/GrabadorTerminal.vue', doble('GrabadorTerminal'));
vi.mock('../src/renderer/componentes/herramientas/WebSocket.vue', doble('WebSocket'));
vi.mock('../src/renderer/componentes/herramientas/WireGuard.vue', doble('WireGuard'));
vi.mock(
  '../src/renderer/componentes/herramientas/UtilidadesTerminal.vue',
  doble('UtilidadesTerminal'),
);
vi.mock('../src/renderer/componentes/herramientas/Wsl.vue', doble('Wsl'));
vi.mock('../src/renderer/componentes/herramientas/WindowsSandbox.vue', doble('WindowsSandbox'));
vi.mock('../src/renderer/componentes/herramientas/EditorPdf.vue', doble('EditorPdf'));

const t = diccionarios.es.herramientas;
const montados: { app: App; el: HTMLElement }[] = [];

afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  solicitudes.herramienta = null;
  solicitudes.editorSinGuardar = false;
  origenNavegacion.seccion = null;
  origenNavegacion.nombre = null;
  origenNavegacion.rutaCompleta = null;
});

const fuente = (...p: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

/** Archivo .vue de cada id de herramienta, leído de la propia vista (sin copiar la tabla). */
const ARCHIVO: Record<string, string> = Object.fromEntries(
  [
    // «EN_WINDOWS ?» deja el componente de Windows: es el que se monta en estas pruebas.
    ...fuente('vistas/Herramientas.vue').matchAll(
      /(\w+): defineAsyncComponent\(\s*\(\) =>\s*(?:EN_WINDOWS\s*\?\s*)?import\('\.\.\/componentes\/herramientas\/(\w+)\.vue'\)/g,
    ),
  ].map((m) => [m[1]!, m[2]!]),
);

async function montar(): Promise<HTMLElement> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/',
        name: 'inicio',
        component: { render: () => h('div') },
        meta: { seccion: 'inicio' },
      },
      { path: '/ayuda/:capitulo?', name: 'ayuda', component: { render: () => h('div') } },
      {
        path: '/herramientas',
        name: 'herramientas',
        component: Herramientas,
        meta: { seccion: 'herramientas' },
      },
    ],
  });
  await router.push('/herramientas');
  await router.isReady();
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(Herramientas))),
      ),
  });
  // Herramientas lee el perfil de uso (P5): sin preferencias cargadas vale Experto (todo a la vista).
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return el;
}

/** Espera a que el cajón muestre una herramienta y devuelve cuál (el doble que se montó). */
async function esperarCajon(): Promise<string> {
  await vi.waitFor(() => expect(document.querySelector('[data-doble]')).not.toBeNull(), {
    timeout: 3000,
  });
  return document.querySelector('[data-doble]')!.getAttribute('data-doble')!;
}

const UNICOS = [...new Set([...TARJETAS, ...Object.values(PESTANAS_TARJETA).flat()])].filter(
  (id) => id in ARCHIVO,
);

describe('Herramientas: cada pedido abre exactamente su herramienta', () => {
  it('el mapa de archivos se leyó entero', () => {
    expect(Object.keys(ARCHIVO).length).toBe(Object.keys(t.lista).length);
    expect(UNICOS.length).toBeGreaterThan(30);
  });

  for (const id of UNICOS) {
    it(`«${id}» pedido ANTES de llegar a la pantalla (icono del disco, Ctrl+K, avisos…)`, async () => {
      solicitudes.herramienta = id;
      await montar();
      expect(await esperarCajon()).toBe(ARCHIVO[id]);
      expect(solicitudes.herramienta).toBeNull();
    });

    it(`«${id}» pedido con la pantalla ya abierta`, async () => {
      await montar();
      solicitudes.herramienta = id;
      expect(await esperarCajon()).toBe(ARCHIVO[id]);
    });
  }

  it('un id que no existe no abre nada ni rompe la pantalla', async () => {
    solicitudes.herramienta = 'no-existe';
    await montar();
    await nextTick();
    expect(document.querySelector('[data-doble]')).toBeNull();
    expect(solicitudes.herramienta).toBeNull();
  });

  it('cada id que piden las demás pantallas existe', () => {
    const pedidos = new Set<string>();
    for (const f of [
      'componentes/BloqueProblemas.vue',
      'componentes/BotonDisco.vue',
      'componentes/herramientas/InfoArchivo.vue',
      'componentes/herramientas/UsoDisco.vue',
      'componentes/Marco.vue',
      'componentes/SeccionSandboxSitio.vue',
      'componentes/herramientas/WindowsSandbox.vue',
      'componentes/PaletaComandos.vue',
      'componentes/SeccionFtpSitio.vue',
      'componentes/TarjetaHallazgo.vue',
      'componentes/TarjetaServicio.vue',
      'composables/abrirEnEditor.ts',
      'composables/abrirInfoArchivo.ts',
      'composables/clienteHttp.ts',
      'vistas/Tuneles.vue',
    ]) {
      for (const m of fuente(f).matchAll(/solicitudes\.herramienta = '(\w+)'/g)) pedidos.add(m[1]!);
    }
    // BotonDisco y los avisos pasan el id como argumento.
    for (const f of ['componentes/BotonDisco.vue', 'vistas/Inicio.vue', 'componentes/Marco.vue']) {
      for (const m of fuente(f).matchAll(/abrirHerramienta\('(\w+)'\)/g)) pedidos.add(m[1]!);
    }
    expect(pedidos.size).toBeGreaterThan(5);
    for (const id of pedidos) expect(resolverHerramienta(id), id).not.toBeNull();
  });
});

describe('Herramientas: la barra «Volver a …» (F31)', () => {
  it('al llegar desde otra pantalla ofrece volver; cerrar el cajón la olvida', async () => {
    origenNavegacion.seccion = 'inicio';
    origenNavegacion.nombre = 'inicio';
    origenNavegacion.rutaCompleta = '/';
    solicitudes.herramienta = 'conversor';
    await montar();
    await esperarCajon();
    expect(document.querySelector('[data-volver]')?.textContent).toContain('Volver a Inicio');
    (document.querySelector('.n-base-close') as HTMLElement).click();
    await vi.waitFor(() => expect(document.querySelector('[data-doble]')).toBeNull());
    (document.querySelector('[data-herramienta="comparar"]') as HTMLElement).click();
    await esperarCajon();
    expect(document.querySelector('[data-volver]')).toBeNull();
  });

  it('«Probar» de una guía lleva al cliente HTTP (otra tarjeta) y ofrece volver a la guía', async () => {
    await montar();
    solicitudes.herramienta = 'guiaTuneles';
    expect(await esperarCajon()).toBe('GuiaTuneles');
    solicitudes.herramienta = 'clienteHttp';
    await vi.waitFor(() =>
      expect(document.querySelector('[data-doble]')?.getAttribute('data-doble')).toBe(
        'ClienteHttp',
      ),
    );
    const volver = document.querySelector<HTMLButtonElement>('[data-volver]')!;
    expect(volver.textContent).toContain(t.pestanas.guiaTuneles);
    volver.click();
    await vi.waitFor(() =>
      expect(document.querySelector('[data-doble]')?.getAttribute('data-doble')).toBe(
        'GuiaTuneles',
      ),
    );
    expect(document.querySelector('[data-volver]')).toBeNull();
  });

  it('un pedido hecho con la pantalla ya abierta no ofrece volver a una pantalla vieja', async () => {
    origenNavegacion.seccion = 'inicio';
    origenNavegacion.nombre = 'inicio';
    origenNavegacion.rutaCompleta = '/';
    await montar();
    solicitudes.herramienta = 'regex';
    await esperarCajon();
    expect(document.querySelector('[data-volver]')).toBeNull();
  });
});
