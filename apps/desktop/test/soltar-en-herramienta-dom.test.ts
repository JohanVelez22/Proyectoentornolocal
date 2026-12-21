// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Herramientas from '../src/renderer/vistas/Herramientas.vue';
import SoltarArchivos from '../src/renderer/componentes/SoltarArchivos.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { diccionarios } from '../src/renderer/i18n';
import { abrirInfoArchivo } from '../src/renderer/composables/abrirInfoArchivo';
import { recibidos } from './soporte/soltar-recibidos';
import { cajonHerramienta, destinoSoltado } from '../src/renderer/utilidades/soltarEnHerramienta';

/**
 * QA 0.2.2, H-11: con el cajón de una herramienta abierto, soltar un archivo NUNCA salta a otra
 * herramienta. Si la herramienta acepta archivos, todo el cajón es zona válida; si no, se ignora
 * con un aviso suave. Sin cajón abierto, soltar sigue abriendo «Info de archivo» (D55).
 */
const { doble, receptora } = vi.hoisted(() => ({
  /** Una herramienta que acepta archivos (como Descomprimir): se registra como receptora. */
  receptora: async () => {
    const { defineComponent, h: crear } = await import('vue');
    const { useSoltarEnCajon } = await import('../src/renderer/composables/useSoltarEnCajon');
    const { recibidos: lista } = await import('./soporte/soltar-recibidos');
    return {
      __esModule: true,
      default: defineComponent({
        name: 'DobleDescomprimir',
        setup() {
          useSoltarEnCajon((a) => void lista.push(a));
          return () => crear('div', { 'data-doble': 'Descomprimir' });
        },
      }),
    };
  },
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
vi.mock('../src/renderer/composables/abrirInfoArchivo', () => ({
  abrirInfoArchivo: vi.fn(async () => ({})),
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
vi.mock('../src/renderer/componentes/herramientas/Descomprimir.vue', receptora);
vi.mock('../src/renderer/componentes/herramientas/Diff.vue', doble('Diff'));
vi.mock('../src/renderer/componentes/herramientas/DiffCarpetas.vue', doble('DiffCarpetas'));
vi.mock('../src/renderer/componentes/herramientas/EdicionWindows.vue', doble('EdicionWindows'));
vi.mock('../src/renderer/componentes/herramientas/EditorCodigo.vue', doble('EditorCodigo'));
vi.mock('../src/renderer/componentes/herramientas/Entorno.vue', doble('Entorno'));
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
vi.mock('../src/renderer/componentes/herramientas/SaludDiscos.vue', doble('SaludDiscos'));
vi.mock('../src/renderer/componentes/herramientas/TextoAVoz.vue', doble('TextoAVoz'));
vi.mock('../src/renderer/componentes/herramientas/Tiempo.vue', doble('Tiempo'));
vi.mock('../src/renderer/componentes/herramientas/UsoDisco.vue', doble('UsoDisco'));
vi.mock('../src/renderer/componentes/herramientas/VozATexto.vue', doble('VozATexto'));
vi.mock('../src/renderer/componentes/herramientas/GrabadorVoz.vue', doble('GrabadorVoz'));
vi.mock('../src/renderer/componentes/herramientas/GrabadorTerminal.vue', doble('GrabadorTerminal'));
vi.mock('../src/renderer/componentes/herramientas/WebSocket.vue', doble('WebSocket'));
vi.mock(
  '../src/renderer/componentes/herramientas/UtilidadesTerminal.vue',
  doble('UtilidadesTerminal'),
);
vi.mock('../src/renderer/componentes/herramientas/Wsl.vue', doble('Wsl'));
vi.mock('../src/renderer/componentes/herramientas/EditorPdf.vue', doble('EditorPdf'));

const es = diccionarios.es;
const montados: { app: App; el: HTMLElement }[] = [];

afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  solicitudes.herramienta = null;
  recibidos.splice(0);
  vi.mocked(abrirInfoArchivo).mockClear();
});

async function montar(): Promise<void> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'inicio', component: { render: () => h('div') } },
      { path: '/ayuda/:capitulo?', name: 'ayuda', component: { render: () => h('div') } },
      { path: '/herramientas', name: 'herramientas', component: Herramientas },
    ],
  });
  await router.push('/herramientas');
  await router.isReady();
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () => [h(Herramientas), h(SoltarArchivos)]),
        ),
      ),
  });
  // Herramientas lee el perfil de uso (P5): sin preferencias cargadas vale Experto (todo a la vista).
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
}

async function abrirHerramienta(id: string, doble: string): Promise<void> {
  solicitudes.herramienta = id;
  await vi.waitFor(() => expect(document.querySelector(`[data-doble="${doble}"]`)).not.toBeNull(), {
    timeout: 3000,
  });
}

/** Suelta un archivo sobre `destino` (burbujea hasta el manejador global de `document`). */
function soltarSobre(destino: Element, archivo: File): Event {
  const e = new Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(e, 'dataTransfer', {
    value: { types: ['Files'], files: [archivo], dropEffect: 'none' },
  });
  destino.dispatchEvent(e);
  return e;
}

const foto = new File(['x'], 'imagen.png', { type: 'image/png' });
const zip = new File(['x'], 'archivo.zip', { type: 'application/zip' });

describe('soltar un archivo con una herramienta abierta (H-11)', () => {
  it('sin cajón abierto: soltar abre «Info de archivo», como siempre', async () => {
    await montar();
    expect(destinoSoltado()).toBe('info');
    soltarSobre(document.body, foto);
    expect(abrirInfoArchivo).toHaveBeenCalledWith(foto);
  });

  it('en una herramienta que no admite soltar (Imágenes): no navega, avisa y sigue en ella', async () => {
    await montar();
    await abrirHerramienta('imagenes', 'Imagenes');
    expect(cajonHerramienta.abierto).toBe(true);
    const e = soltarSobre(document.querySelector('[data-doble="Imagenes"]')!, foto);
    // La ventana no navega al archivo y no se abre Info de archivo.
    expect(e.defaultPrevented).toBe(true);
    expect(abrirInfoArchivo).not.toHaveBeenCalled();
    await nextTick();
    expect(solicitudes.herramienta).toBeNull();
    expect(document.querySelector('[data-doble="Imagenes"]')).not.toBeNull();
    expect(document.querySelector('[data-doble="InfoArchivo"]')).toBeNull();
    // Aviso suave con el nombre de la herramienta.
    const nombre = es.herramientas.lista.imagenes.nombre;
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain(
        es.qa022.soltar.noAdmite.replace('{nombre}', nombre),
      ),
    );
  });

  it('en una herramienta que admite archivos: todo el cajón es zona válida y se le entrega', async () => {
    await montar();
    await abrirHerramienta('descomprimir', 'Descomprimir');
    expect(destinoSoltado()).toBe('herramienta');
    // Fuera de su zona exacta: sobre la cabecera del cajón.
    const cabecera = document.querySelector('.n-drawer-header') ?? document.body;
    soltarSobre(cabecera, zip);
    expect(recibidos).toEqual([[zip]]);
    expect(abrirInfoArchivo).not.toHaveBeenCalled();
    expect(document.querySelector('[data-doble="Descomprimir"]')).not.toBeNull();
  });

  it('al desmontar la herramienta deja de ser receptora y al cerrar el cajón vuelve Info', async () => {
    await montar();
    await abrirHerramienta('descomprimir', 'Descomprimir');
    await abrirHerramienta('imagenes', 'Imagenes');
    expect(cajonHerramienta.receptor).toBeNull();
    expect(destinoSoltado()).toBe('ignorar');
    for (const { app, el } of montados.splice(0)) {
      app.unmount();
      el.remove();
    }
    expect(cajonHerramienta.abierto).toBe(false);
    expect(destinoSoltado()).toBe('info');
  });
});
