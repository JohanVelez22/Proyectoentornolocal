// @vitest-environment happy-dom
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PromptTerminal from '../src/renderer/componentes/herramientas/PromptTerminal.vue';

// G2t: temas de Oh My Posh, fuente de las terminales y Oh My Zsh/Bash en WSL, con la API simulada.
// Nada toca el equipo: todo sale de dobles y ninguna ventana real se abre.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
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

const HUELLA_BASE = 'b'.repeat(64);
const HUELLA = 'c'.repeat(64);
const DIFF = [
  { tipo: 'igual', texto: '"profiles": {' },
  { tipo: 'quita', texto: '  "defaults": {},' },
  { tipo: 'agrega', texto: '  "defaults": { "font": { "face": "MesloLGM Nerd Font" } },' },
];

async function montar(
  extra: { wslListo?: boolean; faltaZsh?: boolean; ompInstalado?: boolean } = {},
) {
  Object.defineProperty(navigator, 'platform', { value: 'Win32', configurable: true });
  const wslListo = extra.wslListo ?? true;
  const herramientas = {
    ohMyPoshEstado: vi.fn(async () => ({
      instalado: extra.ompInstalado ?? true,
      integridad: extra.ompInstalado === false ? 'ausente' : 'ok',
      version: '33.4.1',
      versionOficial: '33.4.1',
      ejecutable: 'C:\\x\\oh-my-posh.exe',
      perfiles: [
        {
          id: 'pwsh7',
          nombre: 'PowerShell 7',
          instalado: false,
          ruta: '',
          existe: false,
          hayBloque: false,
          tema: null,
        },
        {
          id: 'ps5',
          nombre: 'Windows PowerShell',
          instalado: true,
          ruta: 'C:\\Users\\yo\\Documents\\WindowsPowerShell\\Microsoft.PowerShell_profile.ps1',
          existe: true,
          hayBloque: true,
          tema: 'agnoster',
        },
      ],
      fuenteNerd: 'detectada',
      politica: null,
    })),
    ohMyPoshInstalar: vi.fn(async () => undefined),
    ohMyPoshTemas: vi.fn(async () => ({
      estado: 'listo',
      version: '33.4.1',
      temas: ['agnoster', 'paradox'],
    })),
    ohMyPoshTemaVista: vi.fn(async (id: string) => ({
      id,
      lineas: [
        {
          izquierda: [
            { texto: 'usuario@equipo', frente: '#100e23', fondo: '#ffffff', estilo: 'powerline' },
            { texto: '~/proyectos/app', frente: null, fondo: '#91ddff', estilo: 'powerline' },
          ],
          derecha: [{ texto: '14:32', frente: '#ffffff', fondo: null, estilo: 'plain' }],
        },
      ],
    })),
    ohMyPoshVista: vi.fn(async () => ({
      ruta: 'C:\\perfil.ps1',
      existe: true,
      antes: '',
      despues: 'x',
      huella: HUELLA,
      accion: 'reemplazar',
      hayBloque: true,
      cambia: true,
      perfil: 'ps5',
    })),
    ohMyPoshAplicar: vi.fn(async () => ({ respaldo: null, cambiado: true })),
    ohMyPoshInstalarFuente: vi.fn(async () => undefined),
    ohMyPoshAbrirTerminal: vi.fn(async () => undefined),
    fuentesNerdEstado: vi.fn(async () => ({
      version: '3.5.1',
      fuentes: [
        {
          id: 'Meslo',
          nombre: 'Meslo LG M',
          familia: 'MesloLGM Nerd Font',
          instalada: 'usuario',
          archivos: 4,
        },
        { id: 'Hack', nombre: 'Hack', familia: 'Hack Nerd Font', instalada: 'no', archivos: 0 },
      ],
    })),
    fuenteTerminalesEstado: vi.fn(async () => [
      {
        id: 'wt',
        nombre: 'Windows Terminal',
        ruta: 'C:\\wt\\settings.json',
        estado: 'listo',
        fuente: null,
        sobrescritas: 1,
        copias: 1,
      },
      {
        id: 'wtPreview',
        nombre: 'Windows Terminal Preview',
        ruta: 'C:\\wtp\\settings.json',
        estado: 'sin-archivo',
        fuente: null,
        sobrescritas: 0,
        copias: 0,
      },
      {
        id: 'vscode',
        nombre: 'Visual Studio Code',
        ruta: 'C:\\code\\settings.json',
        estado: 'no-editable',
        fuente: null,
        sobrescritas: 0,
        copias: 0,
      },
    ]),
    fuenteTerminalesVista: vi.fn(async () => ({
      id: 'wt',
      ruta: 'C:\\wt\\settings.json',
      existe: true,
      antes: 'a',
      despues: 'b',
      huellaBase: HUELLA_BASE,
      huella: HUELLA,
      cambia: true,
      diff: DIFF,
    })),
    fuenteTerminalesAplicar: vi.fn(async () => ({
      respaldo: 'C:\\wt\\settings.json.wolfcore-1.bak',
      cambiado: true,
    })),
    fuenteTerminalesDeshacerVista: vi.fn(async () => ({
      id: 'wt',
      ruta: 'C:\\wt\\settings.json',
      existe: true,
      antes: 'b',
      despues: 'a',
      huellaBase: HUELLA_BASE,
      huella: HUELLA,
      cambia: true,
      diff: DIFF,
      copia: 'settings.json.wolfcore-1.bak',
    })),
    fuenteTerminalesDeshacer: vi.fn(async () => ({ respaldo: null, cambiado: true })),
    promptWslEstado: vi.fn(async () =>
      wslListo
        ? {
            estado: 'listo',
            distros: [{ nombre: 'Ubuntu', porDefecto: true, version: 2 }],
          }
        : { estado: 'no-disponible', distros: [] },
    ),
    promptWslDetalle: vi.fn(async () => ({
      distro: 'Ubuntu',
      predeterminado: 'johan',
      herramientas: { zsh: !extra.faltaZsh, bash: true, git: true, curl: true },
      usuarios: [
        {
          nombre: 'johan',
          shell: 'zsh',
          ohMyZsh: false,
          ohMyBash: false,
          zshrc: { existe: false, tema: null },
          bashrc: { existe: true, tema: null },
        },
      ],
    })),
    promptWslComando: vi.fn(async (programa: string) => ({
      ejecutable: 'C:\\Windows\\System32\\wsl.exe',
      args: [],
      comando: `wsl.exe -d Ubuntu -- bash -lc 'instalador ${programa}'`,
    })),
    promptWslTemas: vi.fn(async () => []),
    promptWslInstalar: vi.fn(async () => ({ estado: 'instalado', salida: '' })),
    wslAbrir: vi.fn(async () => undefined),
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
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(PromptTerminal))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, herramientas, sistema };
}

const boton = (raiz: ParentNode, texto: string): HTMLElement => {
  const b = [...raiz.querySelectorAll('button')].find((n) =>
    (n.textContent ?? '').trim().startsWith(texto),
  ) as HTMLElement | undefined;
  expect(b, texto).toBeTruthy();
  return b!;
};
/** La guía (P3) enseña un paso abierto cada vez: se abre el que se va a probar. */
const abrirPaso = async (raiz: ParentNode, id: string): Promise<void> => {
  const b = raiz.querySelector(`[data-paso-abrir="${id}"]`) as HTMLElement | null;
  expect(b, `paso ${id}`).toBeTruthy();
  b!.click();
  await esperar();
};
const clic = async (b: HTMLElement): Promise<void> => {
  b.click();
  await esperar();
};

describe('temas de Oh My Posh en el panel', () => {
  it('lista los temas, muestra el que está en uso y arma una vista simulada sin v-html', async () => {
    const { el, herramientas } = await montar();
    await abrirPaso(el, 'perfil');
    expect(herramientas.ohMyPoshTemas).toHaveBeenCalledOnce();
    expect(el.querySelector('[data-testid="temas-en-uso"]')?.textContent).toContain('agnoster');
    await clic(el.querySelector('[data-tema="paradox"]') as HTMLElement);
    expect(herramientas.ohMyPoshTemaVista).toHaveBeenCalledWith('paradox');
    const sim = el.querySelector('[data-testid="tema-simulado"]') as HTMLElement;
    expect(sim.textContent).toContain('usuario@equipo');
    expect(sim.textContent).toContain('14:32');
    const seg = [...sim.querySelectorAll('.seg')].find((s) =>
      (s.textContent ?? '').includes('usuario@equipo'),
    ) as HTMLElement;
    expect(seg.style.backgroundColor).not.toBe('');
  });

  it('la vista previa del perfil y aplicar llevan el tema elegido', async () => {
    const { el, herramientas } = await montar();
    await abrirPaso(el, 'perfil');
    await clic(el.querySelector('[data-tema="paradox"]') as HTMLElement);
    await clic(el.querySelector('[data-testid="omp-previsualizar"]') as HTMLElement);
    expect(herramientas.ohMyPoshVista).toHaveBeenCalledWith('ps5', 'poner', 'paradox');
    await clic(el.querySelector('[data-testid="omp-aplicar"]') as HTMLElement);
    expect(herramientas.ohMyPoshAplicar).toHaveBeenCalledWith(
      'ps5',
      'poner',
      HUELLA,
      true,
      'paradox',
    );
    // Después de escribir hay un botón para abrir una terminal nueva.
    expect(el.querySelector('[data-testid="omp-terminal-nueva"]')).toBeTruthy();
    await clic(el.querySelector('[data-testid="omp-terminal-nueva"]') as HTMLElement);
    expect(herramientas.ohMyPoshAbrirTerminal).toHaveBeenCalledOnce();
  });

  it('sin elegir tema se llama como siempre (sin tercer argumento)', async () => {
    const { el, herramientas } = await montar();
    await abrirPaso(el, 'perfil');
    await clic(el.querySelector('[data-testid="omp-previsualizar"]') as HTMLElement);
    expect(herramientas.ohMyPoshVista).toHaveBeenCalledWith('ps5', 'poner');
  });

  it('sin el programa instalado no ofrece temas y no los pide', async () => {
    const { el, herramientas } = await montar({ ompInstalado: false });
    // La guía (P3) dice que toca instalar el programa; el perfil ya tiene tema y se puede abrir.
    expect(el.querySelector('[data-paso="programa"]')!.getAttribute('aria-current')).toBe('step');
    await abrirPaso(el, 'perfil');
    expect(el.querySelector('[data-testid="temas-sin-programa"]')).toBeTruthy();
    expect(herramientas.ohMyPoshTemas).not.toHaveBeenCalled();
  });
});

describe('fuente de las terminales en el panel', () => {
  it('muestra cada terminal con su estado; solo la que está lista se puede cambiar', async () => {
    const { el } = await montar();
    await abrirPaso(el, 'fuente');
    const panel = el.querySelector('[data-testid="fuente-terminales"]') as HTMLElement;
    expect(panel.querySelector('[data-destino="wt"]')).toBeTruthy();
    expect(
      (panel.querySelector('[data-testid="fuente-usar-wt"]') as HTMLButtonElement).disabled,
    ).toBe(false);
    for (const id of ['wtPreview', 'vscode']) {
      expect(
        (panel.querySelector(`[data-testid="fuente-usar-${id}"]`) as HTMLButtonElement).disabled,
      ).toBe(true);
    }
  });

  it('ver el cambio, escribir exactamente lo mostrado (dos huellas y true) y avisar de la terminal nueva', async () => {
    const { el, herramientas } = await montar();
    await abrirPaso(el, 'fuente');
    await clic(el.querySelector('[data-testid="fuente-usar-wt"]') as HTMLElement);
    expect(herramientas.fuenteTerminalesVista).toHaveBeenCalledWith('wt', 'MesloLGM Nerd Font');
    const diff = el.querySelector('[data-testid="vista-diff"]') as HTMLElement;
    expect(diff.textContent).toContain('+');
    expect(diff.textContent).toContain('−');
    expect(herramientas.fuenteTerminalesAplicar).not.toHaveBeenCalled();
    await clic(el.querySelector('[data-testid="fuente-escribir"]') as HTMLElement);
    expect(herramientas.fuenteTerminalesAplicar).toHaveBeenCalledWith(
      'wt',
      'MesloLGM Nerd Font',
      HUELLA_BASE,
      HUELLA,
      true,
    );
    expect(el.querySelector('[data-testid="fuente-term-resultado"]')?.textContent).toContain(
      '.bak',
    );
  });

  it('Deshacer muestra el aviso y la vista antes de volver a la copia', async () => {
    const { el, herramientas } = await montar();
    await abrirPaso(el, 'fuente');
    await clic(el.querySelector('[data-testid="fuente-deshacer-wt"]') as HTMLElement);
    expect(herramientas.fuenteTerminalesDeshacerVista).toHaveBeenCalledWith('wt');
    expect(el.querySelector('[data-testid="fuente-deshacer-aviso"]')?.textContent).toContain(
      'settings.json.wolfcore-1.bak',
    );
    expect(herramientas.fuenteTerminalesDeshacer).not.toHaveBeenCalled();
    await clic(el.querySelector('[data-testid="fuente-escribir"]') as HTMLElement);
    expect(herramientas.fuenteTerminalesDeshacer).toHaveBeenCalledWith(
      'wt',
      HUELLA_BASE,
      HUELLA,
      true,
    );
  });
});

/** El filtro muestra solo lo del sistema elegido: WSL (Linux) se ve con «Linux» en un Windows. */
async function montarLinux(extra: Parameters<typeof montar>[0] = {}) {
  const r = await montar(extra);
  const linux = [...r.el.querySelectorAll('[data-testid="prompt-sistema"] label')].find((n) =>
    (n.textContent ?? '').includes('Linux'),
  ) as HTMLElement;
  linux.click();
  await esperar();
  return r;
}

describe('Oh My Zsh / Oh My Bash en WSL', () => {
  it('con WSL listo muestra el comando oficial exacto y NO ejecuta nada hasta confirmar', async () => {
    const { el, herramientas } = await montarLinux();
    const wsl = el.querySelector('[data-testid="prompt-wsl"]') as HTMLElement;
    expect(wsl.querySelector('[data-testid="wsl-comando"]')?.textContent).toContain(
      "wsl.exe -d Ubuntu -- bash -lc 'instalador ohmyzsh'",
    );
    await clic(wsl.querySelector('[data-testid="wsl-aplicar"]') as HTMLElement);
    // El diálogo repite el comando y todavía no se ejecutó nada.
    expect(
      document.body.querySelector('[data-testid="wsl-comando-dialogo"]')?.textContent,
    ).toContain('instalador ohmyzsh');
    expect(herramientas.promptWslInstalar).not.toHaveBeenCalled();
    await clic(boton(document.body, 'Sí, instalar'));
    expect(herramientas.promptWslInstalar).toHaveBeenCalledWith('ohmyzsh', 'Ubuntu', true);
  });

  it('cancelar el diálogo no instala nada', async () => {
    const { el, herramientas } = await montarLinux();
    await clic(el.querySelector('[data-testid="wsl-aplicar"]') as HTMLElement);
    const cancelar = [...document.body.querySelectorAll('.n-dialog button')].find((b) =>
      (b.textContent ?? '').includes('Cancelar'),
    ) as HTMLElement;
    await clic(cancelar);
    expect(herramientas.promptWslInstalar).not.toHaveBeenCalled();
  });

  it('si falta zsh lo dice con los comandos y no ofrece instalar', async () => {
    const { el } = await montarLinux({ faltaZsh: true });
    expect(el.querySelector('[data-testid="wsl-faltan"]')?.textContent).toContain('zsh');
    expect(el.querySelector('[data-testid="wsl-aplicar"]')).toBeNull();
    expect(el.querySelector('[data-testid="prompt-wsl"]')?.textContent).toContain(
      'sudo apt install',
    );
  });

  it('sin WSL explica que hay que prepararlo y no pide detalles', async () => {
    const { el, herramientas } = await montarLinux({ wslListo: false });
    expect(el.querySelector('[data-testid="wsl-sin"]')).toBeTruthy();
    expect(herramientas.promptWslDetalle).not.toHaveBeenCalled();
  });

  it('abrir terminal nueva usa la distribución elegida', async () => {
    const { el, herramientas } = await montarLinux();
    await clic(el.querySelector('[data-testid="wsl-terminal"]') as HTMLElement);
    expect(herramientas.wslAbrir).toHaveBeenCalledWith('Ubuntu');
  });
});

describe('el renderer no toca Node ni usa v-html', () => {
  const dir = path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'herramientas');
  const nuevos = ['TemasOhMyPosh.vue', 'FuenteTerminales.vue', 'PromptWsl.vue', 'VistaDiff.vue'];
  it.each(nuevos)('%s', (n) => {
    expect(readdirSync(dir)).toContain(n);
    const fuente = readFileSync(path.join(dir, n), 'utf8');
    expect(fuente).not.toMatch(/from 'node:|require\(|process\.|v-html|innerHTML|eval\(/);
    expect(fuente).not.toMatch(/confirmarSinHuella/);
  });
});
