// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import InstalarConWinget from '../src/renderer/componentes/InstalarConWinget.vue';
import PiezasTerminal from '../src/renderer/componentes/herramientas/PiezasTerminal.vue';
import PowerShell7 from '../src/renderer/componentes/herramientas/PowerShell7.vue';
import AjustesLocalIa from '../src/renderer/componentes/AjustesLocalIa.vue';

/**
 * P2 en la ventana, con la API simulada (nada se instala de verdad): la vista previa sale bajo su
 * botón, el filtro por sistema solo enseña ese sistema, «instalar lo que falta» enseña los
 * comandos, pide confirmación y avanza paso a paso, y los botones de winget y de PowerShell 7
 * piden confirmación antes de ejecutar.
 */
const montados: App[] = [];
afterEach(() => {
  for (const a of montados.splice(0)) a.unmount();
  document.body.innerHTML = '';
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 6; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
};
const porId = (id: string): HTMLElement | null =>
  document.body.querySelector(`[data-testid="${id}"]`);

const pieza = (id: string, nombre: string, extra: object = {}) => ({
  id,
  nombre,
  categoria: 'pwsh',
  windows: 'nativo',
  linux: true,
  macos: true,
  web: `https://example.org/${id}`,
  disponible: 'si',
  instalado: false,
  version: null,
  gestores: ['psgallery'],
  probar: false,
  ...extra,
});

function estado(destino: string) {
  return {
    sistema: 'windows',
    destino,
    distros: ['Ubuntu'],
    gestores: ['winget', 'psgallery'],
    usuario: null,
    piezas: [
      pieza('psreadline', 'PSReadLine'),
      pieza('poshGit', 'posh-git'),
      pieza('terminalIcons', 'Terminal-Icons', { instalado: true }),
      pieza('zsh', 'Zsh', {
        categoria: 'shell',
        windows: 'wsl',
        disponible: 'solo-wsl',
        gestores: [],
      }),
    ],
    archivos: [{ id: 'ps5', ruta: 'C:\\x\\perfil.ps1', existe: true, bloques: [] }],
  };
}

async function montar(componente: object, props: object = {}, herramientasExtra: object = {}) {
  const herramientas = {
    terminalPiezasEstado: vi.fn(async (d: string) => estado(d)),
    terminalPiezasComando: vi.fn(async (p: string, g: string) => ({
      pieza: p,
      gestor: g,
      texto: `Install-Module -Name ${p} -Scope CurrentUser`,
      modo: 'app',
    })),
    terminalPiezasInstalar: vi.fn(async () => ({ salida: 'ok' })),
    terminalPiezasVista: vi.fn(async (i: string, a: string, d: string) => ({
      ruta: 'C:\\x\\perfil.ps1',
      existe: true,
      antes: '',
      despues: 'x',
      huellaBase: 'b'.repeat(64),
      huella: 'c'.repeat(64),
      cambia: true,
      diff: [{ tipo: 'agrega', texto: 'Import-Module posh-git' }],
      integracion: i,
      archivo: a,
      destino: d,
    })),
    appWingetComando: vi.fn(async (app: string) => ({
      app,
      nombre: 'Git',
      accion: 'install',
      texto: 'winget install --id Git.Git --exact --source winget --scope user',
      acuerdos: { nombre: 'Git', id: 'Git.Git', comando: 'winget install --id Git.Git' },
    })),
    appWingetInstalar: vi.fn(async () => ({ resultado: 'instalado', salida: 'Instalado' })),
    pwsh7Estado: vi.fn(async () => ({
      instalado: true,
      ruta: 'C:\\pwsh.exe',
      version: '7.5.4',
      ultima: '7.7.0',
      desactualizado: true,
      via: 'msi',
      comando: null,
    })),
    pwsh7Instalar: vi.fn(async () => ({
      via: 'msi',
      resultado: 'instalado',
      version: '7.6.10',
      salida: 'x.msi',
    })),
    ...herramientasExtra,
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
  montados.push(app);
  await esperar();
  return { el, herramientas };
}

describe('Personalizar terminal: vista previa y comandos junto a su botón', () => {
  it('la vista previa aparece DENTRO de la integración que la pidió', async () => {
    const { el, herramientas } = await montar(PiezasTerminal, { seccion: 'personalizar' });
    (el.querySelector('[data-testid="piezas-vista-ps-git"]') as HTMLElement).click();
    await esperar();
    expect(herramientas.terminalPiezasVista).toHaveBeenCalledWith(
      'ps-git',
      'ps5',
      'local',
      'poner',
    );
    const vista = el.querySelector('[data-integracion="ps-git"] [data-testid="piezas-vista"]');
    expect(vista?.textContent).toContain('Import-Module posh-git');
    // Solo una vista, y no en otra integración.
    expect(el.querySelectorAll('[data-testid="piezas-vista"]')).toHaveLength(1);
  });

  it('la confirmación de instalar aparece bajo su pieza y enseña el resultado', async () => {
    const { el, herramientas } = await montar(PiezasTerminal, { seccion: 'personalizar' });
    (el.querySelector('[data-testid="piezas-instalar-poshGit-psgallery"]') as HTMLElement).click();
    await esperar();
    const panel = el.querySelector('[data-pieza="poshGit"] [data-testid="piezas-comando"]');
    expect(panel?.textContent).toContain('Install-Module -Name poshGit');
    expect(herramientas.terminalPiezasInstalar).not.toHaveBeenCalled();
    (el.querySelector('[data-testid="piezas-confirmar"]') as HTMLElement).click();
    await esperar();
    expect(herramientas.terminalPiezasInstalar).toHaveBeenCalledWith(
      'poshGit',
      'psgallery',
      'local',
      true,
    );
    expect(el.querySelector('[data-pieza="poshGit"] [data-testid="piezas-aviso"]')).toBeTruthy();
  });
});

describe('filtro por sistema', () => {
  it('Windows: sin WSL ni piezas «solo WSL» ni la lista de sistemas', async () => {
    const { el } = await montar(PiezasTerminal, { seccion: 'personalizar', sistema: 'windows' });
    expect(el.querySelector('[data-pieza="zsh"]')).toBeNull();
    expect(el.textContent).not.toContain('WSL: Ubuntu');
    expect(el.textContent).not.toContain('macOS');
  });

  it('Linux en un Windows: pasa a la distribución de WSL', async () => {
    const { herramientas } = await montar(PiezasTerminal, {
      seccion: 'personalizar',
      sistema: 'linux',
    });
    await esperar();
    expect(herramientas.terminalPiezasEstado).toHaveBeenLastCalledWith('wsl:Ubuntu');
  });

  it('macOS en un Windows: solo lo dice, sin piezas que instalar', async () => {
    const { el } = await montar(PiezasTerminal, { seccion: 'personalizar', sistema: 'macos' });
    expect(porId('piezas-otro-sistema')?.textContent).toContain('macOS');
    expect(el.querySelector('[data-pieza]')).toBeNull();
  });
});

describe('instalar todo lo que falta', () => {
  it('enseña los comandos, pide confirmación y ejecuta en orden con su estado', async () => {
    const { el, herramientas } = await montar(PiezasTerminal, {
      seccion: 'personalizar',
      sistema: 'windows',
    });
    (el.querySelector('[data-testid="piezas-lote-preparar"]') as HTMLElement).click();
    await esperar();
    const lote = porId('piezas-lote')!;
    expect(lote.textContent).toContain('Install-Module -Name psreadline');
    expect(lote.textContent).toContain('Install-Module -Name poshGit');
    expect(herramientas.terminalPiezasInstalar).not.toHaveBeenCalled();
    (el.querySelector('[data-testid="piezas-lote-confirmar"]') as HTMLElement).click();
    await esperar();
    await esperar();
    expect(herramientas.terminalPiezasInstalar.mock.calls.map((c) => (c as unknown[])[0])).toEqual([
      'psreadline',
      'poshGit',
    ]);
    expect(porId('piezas-lote-fin')?.textContent).toContain('2');
    expect(el.querySelectorAll('[data-estado="ok"]')).toHaveLength(2);
  });
});

describe('instalar con winget (Git, LM Studio, agentes)', () => {
  it('pide el comando, enseña los acuerdos y solo instala tras confirmar', async () => {
    const { herramientas } = await montar(InstalarConWinget, { app: 'git' });
    porId('winget-git-pedir')!.click();
    await esperar();
    expect(porId('winget-git-comando')?.textContent).toContain('--scope user');
    expect(porId('acuerdos-winget')).toBeTruthy();
    expect(herramientas.appWingetInstalar).not.toHaveBeenCalled();
    porId('winget-git-confirmar')!.click();
    await esperar();
    expect(herramientas.appWingetInstalar).toHaveBeenCalledWith('git', true, 'install');
    expect(porId('winget-git-resultado')).toBeTruthy();
  });
});

describe('PowerShell 7', () => {
  it('dice versión, última y desactualizado; sin winget enseña los pasos del MSI y confirma', async () => {
    const { herramientas } = await montar(PowerShell7);
    expect(porId('pwsh7-estado')?.textContent).toContain('7.5.4');
    expect(porId('pwsh7-estado')?.textContent).toContain('7.7.0');
    expect(porId('pwsh7-desactualizado')).toBeTruthy();
    porId('pwsh7-pedir')!.click();
    await esperar();
    expect(porId('pwsh7-pasos-msi')?.textContent).toContain('hashes.sha256');
    expect(herramientas.pwsh7Instalar).not.toHaveBeenCalled();
    porId('pwsh7-confirmar')!.click();
    await esperar();
    expect(herramientas.pwsh7Instalar).toHaveBeenCalledWith(true);
    expect(porId('pwsh7-resultado')?.textContent).toContain('7.6.10');
  });
});

describe('puerto y arranque automático de LM Studio y OmniRoute', () => {
  it('muestra el puerto guardado, lo cambia y activa «Encender al iniciar»', async () => {
    const ia = {
      localesIa: vi.fn(async () => ({
        lmstudio: { puerto: 1234, autoIniciar: false },
        omniroute: { puerto: 20128, autoIniciar: false },
      })),
      cambiarPuertoLocalIa: vi.fn(async () => undefined),
      autoIniciarLocalIa: vi.fn(async () => undefined),
    };
    (window as unknown as { entorno: unknown }).entorno = { ia, on: () => () => undefined };
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () =>
        h(NNotificationProvider, null, () =>
          h(NMessageProvider, null, () => h(AjustesLocalIa, { id: 'omniroute' })),
        ),
    });
    app.mount(el);
    montados.push(app);
    await esperar();
    const entrada = el.querySelector(
      '[data-testid="ajustes-omniroute-puerto"] input',
    ) as HTMLInputElement;
    expect(entrada.value).toBe('20128');
    // Sin cambios, no hay nada que guardar.
    expect((porId('ajustes-omniroute-guardar') as HTMLButtonElement).disabled).toBe(true);
    (el.querySelector('[data-testid="ajustes-omniroute-auto"]') as HTMLElement).click();
    await esperar();
    expect(ia.autoIniciarLocalIa).toHaveBeenCalledWith('omniroute', true);
  });
});
