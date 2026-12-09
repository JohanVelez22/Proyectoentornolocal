// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import UtilidadesTerminal from '../src/renderer/componentes/herramientas/UtilidadesTerminal.vue';
import PiezasTerminal from '../src/renderer/componentes/herramientas/PiezasTerminal.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { accionSoloWsl, selectorInstalarPieza } from '../src/renderer/utilidades/piezasWsl';

// Personalizar terminal y Utilidades de terminal con la API simulada: nada se instala ni se escribe
// de verdad y ninguna terminal se abre.
const montados: { app: App; el: HTMLElement }[] = [];
let distrosPrueba = ['Ubuntu'];
afterEach(() => {
  distrosPrueba = ['Ubuntu'];
  solicitudes.herramienta = null;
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

const pieza = (id: string, nombre: string, categoria: string, extra: object = {}) => ({
  id,
  nombre,
  categoria,
  windows: 'nativo',
  linux: true,
  macos: true,
  web: `https://example.org/${id}`,
  disponible: 'si',
  instalado: false,
  version: null,
  gestores: ['winget'],
  probar: false,
  ...extra,
});

function estado(destino: string) {
  return {
    sistema: 'windows',
    destino,
    distros: distrosPrueba,
    gestores: ['winget', 'psgallery'],
    usuario: destino === 'local' ? null : 'ana',
    piezas: [
      pieza('fzf', 'fzf', 'utilidad'),
      pieza('btop', 'btop', 'utilidad', { instalado: true, version: '1.0.5', probar: true }),
      pieza('terminalIcons', 'Terminal-Icons', 'pwsh', { gestores: ['psgallery'] }),
      pieza('atuin', 'atuin', 'utilidad', {
        windows: 'wsl',
        disponible: destino === 'local' ? 'solo-wsl' : 'si',
        gestores: destino === 'local' ? [] : ['apt', 'oficial'],
      }),
      pieza('cmatrix', 'cmatrix', 'efecto', {
        windows: 'wsl',
        disponible: destino === 'local' ? 'solo-wsl' : 'si',
        gestores: destino === 'local' ? [] : ['apt'],
        instalado: destino !== 'local',
        probar: destino !== 'local',
      }),
    ],
    archivos: [
      { id: 'pwsh7', ruta: 'C:\\x\\perfil.ps1', existe: true, bloques: ['zoxide'] },
      { id: 'gitconfig', ruta: 'C:\\x\\.gitconfig', existe: false, bloques: [] },
    ],
  };
}

async function montar(componente: object, props: object = {}) {
  const herramientas = {
    terminalPiezasEstado: vi.fn(async (d: string) => estado(d)),
    terminalPiezasComando: vi.fn(async (p: string, g: string) => ({
      pieza: p,
      gestor: g,
      texto: `winget install --id junegunn.fzf --exact --source winget --scope user --accept-source-agreements --accept-package-agreements`,
      modo: 'app',
      acuerdos: {
        nombre: 'fzf',
        id: 'junegunn.fzf',
        comando: `winget install --id junegunn.fzf --exact --source winget --scope user --accept-source-agreements --accept-package-agreements`,
      },
    })),
    terminalPiezasInstalar: vi.fn(async () => ({ salida: 'ok' })),
    terminalPiezasAbrirInstalacion: vi.fn(async () => undefined),
    terminalPiezasProbar: vi.fn(async () => undefined),
    terminalPiezasVista: vi.fn(async (i: string, a: string, d: string) => ({
      ruta: 'C:\\x\\.gitconfig',
      existe: false,
      antes: '',
      despues: 'x',
      huellaBase: 'b'.repeat(64),
      huella: 'c'.repeat(64),
      cambia: true,
      diff: [{ tipo: 'agrega', texto: '\tpager = delta' }],
      integracion: i,
      archivo: a,
      destino: d,
    })),
    terminalPiezasAplicar: vi.fn(async () => ({
      respaldo: 'C:\\x\\.gitconfig.bak',
      cambiado: true,
      modo: 'no-aplica',
    })),
  };
  const sistema = { abrirUrl: vi.fn(async () => undefined), copiar: vi.fn(async () => undefined) };
  (window as unknown as { entorno: unknown }).entorno = {
    sistema,
    herramientas,
    on: () => () => undefined,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(componente, props))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, herramientas, sistema };
}

const porTestId = (el: ParentNode, id: string): HTMLElement => {
  const n = el.querySelector(`[data-testid="${id}"]`) as HTMLElement | null;
  expect(n, id).toBeTruthy();
  return n!;
};

describe('Utilidades de terminal', () => {
  it('muestra el comando exacto y solo instala tras confirmarlo', async () => {
    const { el, herramientas } = await montar(UtilidadesTerminal);
    expect(herramientas.terminalPiezasEstado).toHaveBeenCalledWith('local');
    porTestId(el, 'piezas-instalar-fzf-winget').click();
    await esperar();
    expect(herramientas.terminalPiezasInstalar).not.toHaveBeenCalled();
    expect(porTestId(el, 'piezas-comando').textContent).toContain('--scope user');
    // Antes de confirmar: qué acuerdos de licencia se aceptan, junto al comando exacto.
    expect(porTestId(el, 'acuerdos-winget').textContent).toContain(
      'Se aceptarán los acuerdos de licencia de fzf (junegunn.fzf) y del origen winget.',
    );
    expect(porTestId(el, 'piezas-comando').textContent).toContain('--accept-package-agreements');
    porTestId(el, 'piezas-confirmar').click();
    await esperar();
    expect(herramientas.terminalPiezasInstalar).toHaveBeenCalledWith(
      'fzf',
      'winget',
      'local',
      true,
    );
  });

  it('avisa cuando en Windows solo hay vía WSL y prueba en WSL tras elegir la distribución', async () => {
    const { el, herramientas } = await montar(UtilidadesTerminal);
    const cmatrix = el.querySelector('[data-pieza="cmatrix"]')!;
    expect(cmatrix.textContent).toContain('WSL');
    expect(cmatrix.querySelector('[data-testid="piezas-probar-cmatrix"]')).toBeNull();
    const radio = [...el.querySelectorAll('[data-testid="piezas-destino"] input')].find(
      (n) => (n as HTMLInputElement).value === 'wsl:Ubuntu',
    ) as HTMLInputElement;
    radio.click();
    await esperar();
    expect(herramientas.terminalPiezasEstado).toHaveBeenLastCalledWith('wsl:Ubuntu');
    porTestId(el, 'piezas-probar-cmatrix').click();
    await esperar();
    expect(herramientas.terminalPiezasProbar).toHaveBeenCalledWith('cmatrix', 'wsl:Ubuntu');
  });

  it('integración: vista previa con diff y luego escribe con las huellas', async () => {
    const { el, herramientas } = await montar(UtilidadesTerminal);
    porTestId(el, 'piezas-vista-delta').click();
    await esperar();
    expect(herramientas.terminalPiezasVista).toHaveBeenCalledWith(
      'delta',
      'gitconfig',
      'local',
      'poner',
    );
    expect(porTestId(el, 'vista-diff').textContent).toContain('pager = delta');
    expect(herramientas.terminalPiezasAplicar).not.toHaveBeenCalled();
    porTestId(el, 'piezas-aplicar').click();
    await esperar();
    expect(herramientas.terminalPiezasAplicar).toHaveBeenCalledWith(
      'delta',
      'gitconfig',
      'local',
      'poner',
      'b'.repeat(64),
      'c'.repeat(64),
      true,
    );
  });

  it('Personalizar terminal muestra las piezas de PowerShell y sus bloques', async () => {
    const { el } = await montar(PiezasTerminal, { seccion: 'personalizar' });
    expect(el.querySelector('[data-pieza="terminalIcons"]')).toBeTruthy();
    expect(el.querySelector('[data-pieza="fzf"]')).toBeNull();
    expect(el.querySelector('[data-integracion="ps-iconos"]')).toBeTruthy();
  });
});

describe('piezas que solo funcionan en WSL', () => {
  it('con distribuciones: «Instalar en WSL (Ubuntu)» cambia el destino y lleva al botón de instalar', async () => {
    const llevados: string[] = [];
    HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) {
      llevados.push(this.getAttribute('data-testid') ?? '');
    };
    const { el, herramientas } = await montar(UtilidadesTerminal);
    expect(el.querySelector(selectorInstalarPieza('atuin'))).toBeNull();
    const boton = porTestId(el, 'piezas-solo-wsl-instalar-atuin');
    expect(boton.textContent).toContain('Ubuntu');
    expect(el.querySelector('[data-testid="piezas-solo-wsl-primero-atuin"]')).toBeNull();
    boton.click();
    await esperar();
    expect(herramientas.terminalPiezasEstado).toHaveBeenLastCalledWith('wsl:Ubuntu');
    // Ya en la distribución: sin aviso, con su botón de instalar, llevado a la vista y enfocado.
    expect(el.querySelector('[data-testid="piezas-solo-wsl-instalar-atuin"]')).toBeNull();
    const instalar = el.querySelector(selectorInstalarPieza('atuin')) as HTMLElement;
    expect(instalar).toBeTruthy();
    expect(llevados).toContain(instalar.getAttribute('data-testid'));
    // El script oficial se ofrece solo para copiar (no se ejecuta nada al elegir el destino).
    expect(
      el.querySelector('[data-testid="piezas-instalar-atuin-oficial"]')?.textContent,
    ).toContain('Script oficial');
    expect(herramientas.terminalPiezasInstalar).not.toHaveBeenCalled();
  });

  it('sin ninguna distribución: «Instalar WSL primero» abre Herramientas › WSL', async () => {
    distrosPrueba = [];
    const { el, herramientas } = await montar(UtilidadesTerminal);
    expect(el.querySelector('[data-testid="piezas-solo-wsl-instalar-atuin"]')).toBeNull();
    porTestId(el, 'piezas-solo-wsl-primero-atuin').click();
    await esperar();
    expect(solicitudes.herramienta).toBe('wsl');
    // No cambia de destino ni instala nada.
    expect(herramientas.terminalPiezasEstado).toHaveBeenCalledTimes(1);
    expect(herramientas.terminalPiezasInstalar).not.toHaveBeenCalled();
  });

  it('la lógica elige la primera distribución o manda a instalar WSL', () => {
    expect(accionSoloWsl(['Ubuntu', 'Debian'])).toEqual({
      tipo: 'instalar-en-wsl',
      distro: 'Ubuntu',
      destino: 'wsl:Ubuntu',
    });
    expect(accionSoloWsl([])).toEqual({ tipo: 'instalar-wsl', herramienta: 'wsl' });
    expect(accionSoloWsl(['', '  '])).toEqual({ tipo: 'instalar-wsl', herramienta: 'wsl' });
  });

  it('el destino local se llama «Windows (este equipo)» con su ayuda en Windows', async () => {
    const { el } = await montar(UtilidadesTerminal);
    const radios = el.querySelector('[data-testid="piezas-destino"]')!.textContent ?? '';
    expect(radios).toContain('Windows (este equipo)');
    expect(radios).not.toMatch(/(^|[^(])Este equipo/);
    expect(el.textContent).toContain('dentro de una distribución de Linux de WSL');
  });
});

describe('canales de piezas de terminal', () => {
  function montarIpc() {
    const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
    const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
    const nucleo = {
      eventos: { on: () => () => undefined },
      terminalPiezasInstalar: vi.fn(async () => ({ salida: '' })),
      terminalPiezasAplicar: vi.fn(async () => ({
        respaldo: null,
        cambiado: true,
        modo: 'no-aplica',
      })),
    };
    registrarIpc(
      nucleo as unknown as NucleoIpc,
      ipcMain,
      { isDestroyed: () => false, webContents: { send: vi.fn() } },
      {} as never,
    );
    const llamar = (canal: string, ...a: unknown[]) =>
      canales.get(`entorno:herramientas.${canal}`)!({}, ...a) as Promise<{ ok: boolean }>;
    return { nucleo, llamar };
  }

  it('instalar y aplicar exigen confirmado === true y huellas válidas', async () => {
    const { nucleo, llamar } = montarIpc();
    expect((await llamar('terminalPiezasInstalar', 'fzf', 'winget', 'local', 'true')).ok).toBe(
      false,
    );
    expect(nucleo.terminalPiezasInstalar).not.toHaveBeenCalled();
    expect((await llamar('terminalPiezasInstalar', 'fzf', 'winget', 'local', true)).ok).toBe(true);
    const h = 'a'.repeat(64);
    expect(
      (await llamar('terminalPiezasAplicar', 'fzf', 'zshrc', 'local', 'poner', 'x', h, true)).ok,
    ).toBe(false);
    expect(
      (await llamar('terminalPiezasAplicar', 'fzf', 'zshrc', 'local', 'borrar', h, h, true)).ok,
    ).toBe(false);
    expect(nucleo.terminalPiezasAplicar).not.toHaveBeenCalled();
  });
});
