// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, type App, type Component } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { es } from '../src/renderer/i18n/es';

const abrirSesion = vi.fn(async () => ({}));
vi.mock('../src/renderer/componentes/herramientas/terminalRemota/sesiones', () => ({
  abrirSesion: (...a: unknown[]) => abrirSesion(...(a as [])),
}));
import ArchivosRemotos from '../src/renderer/componentes/herramientas/terminalRemota/ArchivosRemotos.vue';
import PanelConexion from '../src/renderer/componentes/herramientas/terminalRemota/PanelConexion.vue';
import PanelLocal from '../src/renderer/componentes/herramientas/terminalRemota/PanelLocal.vue';

const tc = es.r27.conexion;
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  abrirSesion.mockClear();
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 0));
};

async function montar(
  c: Component,
  props: object,
  terminalRemota: object,
  archivosLocales?: object,
  archivosRed?: object,
) {
  (window as unknown as { entorno: unknown }).entorno = {
    on: () => () => undefined,
    terminalRemota,
    archivosLocales,
    archivosRed,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(c, props))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return el;
}
const poner = (raiz: ParentNode, id: string, v: string): void => {
  const c = raiz.querySelector(`[data-testid="${id}"] input`) as HTMLInputElement;
  c.value = v;
  c.dispatchEvent(new Event('input', { bubbles: true }));
};
const pulsar = (raiz: ParentNode, id: string): void =>
  (raiz.querySelector(`[data-testid="${id}"]`) as HTMLElement).click();

const host = (n: number, o: object = {}) => ({
  id: String(n).padStart(16, '0'),
  nombre: `Servidor ${n}`,
  protocolo: 'ssh',
  host: `srv${n}.ejemplo.com`,
  puerto: 22,
  usuario: 'ana',
  auth: 'contrasena',
  rutaClave: null,
  agente: 'openssh',
  recordarContrasena: false,
  keepalive: true,
  ...o,
});

describe('conexión remota: formulario y lista', () => {
  const apiHosts = (lista: object[] = []) => ({
    hosts: vi.fn(async () => lista),
    hayContrasena: vi.fn(async () => false),
    guardarHost: vi.fn(async (x: object) => ({ ...x, id: '00000000000000aa' })),
    abrirEscritorio: vi.fn(async () => ({ cliente: 'mstsc', contrasena: 'puesta' })),
  });

  it('Windows: con IP, usuario y contraseña abre el escritorio y dice cómo entra', async () => {
    const a = apiHosts();
    const el = await montar(PanelConexion, {}, a);
    (el.querySelector('[data-testid="tr-rdp"] input') as HTMLInputElement).click();
    await esperar();
    expect((el.querySelector('[data-testid="tr-puerto"] input') as HTMLInputElement).value).toBe(
      '3389',
    );
    poner(el, 'tr-host', '203.0.113.7');
    poner(el, 'tr-usuario', 'Administrador');
    poner(el, 'tr-contrasena', 'secreta');
    await esperar();
    pulsar(el, 'tr-conectar');
    await esperar();
    expect(a.guardarHost).not.toHaveBeenCalled();
    expect(a.abrirEscritorio).toHaveBeenCalledWith(
      expect.objectContaining({ host: '203.0.113.7', puerto: 3389, usuario: 'Administrador' }),
      { contrasena: 'secreta', usarGuardada: false, recordar: false },
    );
    expect(abrirSesion).not.toHaveBeenCalled();
    expect(el.querySelector('[data-testid="tr-abierto"]')?.textContent).toBe(tc.abierto.puesta);
    // La contraseña no se queda escrita.
    expect(
      (el.querySelector('[data-testid="tr-contrasena"] input') as HTMLInputElement).value,
    ).toBe('');
  });

  it('«Recordar» en un servidor nuevo lo guarda primero, sin pasos aparte', async () => {
    const a = apiHosts();
    const el = await montar(PanelConexion, {}, a);
    poner(el, 'tr-host', '203.0.113.8');
    poner(el, 'tr-usuario', 'root');
    poner(el, 'tr-contrasena', 'secreta');
    pulsar(el, 'tr-recordar');
    await esperar();
    pulsar(el, 'tr-conectar');
    await esperar();
    expect(JSON.stringify(a.guardarHost.mock.calls)).not.toContain('secreta');
    expect(abrirSesion).toHaveBeenCalledWith(
      expect.objectContaining({ host: '203.0.113.8', hostId: '00000000000000aa' }),
      expect.any(String),
      expect.objectContaining({ contrasena: 'secreta', recordar: true }),
    );
  });

  it('ordena por grupos y busca por nombre, dirección, usuario o grupo', async () => {
    const lista = [1, 2, 3, 4, 5].map((n) => host(n, n > 3 ? { grupo: 'Clientes' } : {}));
    const el = await montar(PanelConexion, {}, apiHosts(lista));
    expect([...el.querySelectorAll('.grupo h4')].map((x) => x.textContent)).toEqual(['Clientes']);
    poner(el, 'tr-buscar-servidor', 'client');
    await esperar();
    expect(el.querySelectorAll('.lista .fila')).toHaveLength(2);
    poner(el, 'tr-buscar-servidor', 'zzz');
    await esperar();
    expect(el.textContent).toContain(tc.sinResultados);
  });
});

describe('archivos del servidor', () => {
  const carpeta = (ruta: string) => ({
    ruta,
    superior: ruta === '/' ? null : '/',
    entradas: [
      { nombre: 'web', carpeta: true, enlace: false, bytes: null, modificado: 1000 },
      { nombre: 'nota.txt', carpeta: false, enlace: false, bytes: 2048, modificado: 1000 },
    ],
    recortada: false,
  });
  const fallo = (codigo: string) => Object.assign(new Error(codigo), { codigo });

  it('entra en carpetas y baja el archivo pulsado', async () => {
    const a = {
      archivos: vi.fn(async (_id: string, r: string | null) => carpeta(r ?? '/casa')),
      bajarArchivo: vi.fn(async () => ({ ruta: 'C:\\nota.txt' })),
    };
    const el = await montar(ArchivosRemotos, { sesion: 's' }, a);
    const datos = () => [...el.querySelectorAll<HTMLButtonElement>('.fila .datos')];
    datos()[1]!.click();
    await esperar();
    expect(a.bajarArchivo).toHaveBeenCalledWith('s', '/casa/nota.txt');
    expect(el.textContent).toContain('C:\\nota.txt');
    datos()[0]!.click();
    await esperar();
    expect(a.archivos).toHaveBeenLastCalledWith('s', '/casa/web');
  });

  it('si ya existe pregunta; solo con «Reemplazar» lo pisa, y un fallo se explica', async () => {
    const subirArchivo = vi.fn(async (_i: string, _l: string, _c: string, si: boolean) => {
      if (!si) throw fallo('sftp.ya_existe');
      return { nombre: 'web.zip' };
    });
    const a = {
      archivos: vi.fn(async () => carpeta('/casa')),
      elegirSubida: vi.fn(async () => ['C:\\envios\\web.zip']),
      subirArchivo,
    };
    const el = await montar(ArchivosRemotos, { sesion: 's' }, a);
    const boton = (x: string) =>
      [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === x)!;
    pulsar(el, 'tr-subir');
    await esperar();
    expect(document.body.textContent).toContain(tc.archivos.existe('web.zip'));
    boton(tc.archivos.omitir).click();
    await esperar();
    expect(subirArchivo).toHaveBeenCalledTimes(1);
    pulsar(el, 'tr-subir');
    await vi.waitFor(() => expect(boton(tc.archivos.reemplazar)).toBeTruthy());
    boton(tc.archivos.reemplazar).click();
    await esperar();
    expect(subirArchivo).toHaveBeenLastCalledWith('s', 'C:\\envios\\web.zip', '/casa', true);
    subirArchivo.mockRejectedValueOnce(fallo('sftp.sin_permiso'));
    pulsar(el, 'tr-subir');
    await esperar();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('no tiene permiso');
  });
});

describe('copia directa entre paneles (estilo WinSCP)', () => {
  const dp = es.r27.conexion.archivos.dosPaneles;
  const remota = (ruta: string) => ({
    ruta,
    superior: ruta === '/' ? null : '/',
    entradas: [
      { nombre: 'srv', carpeta: true, enlace: false, bytes: null, modificado: 1000 },
      { nombre: 'informe.pdf', carpeta: false, enlace: false, bytes: 4096, modificado: 1000 },
    ],
    recortada: false,
  });
  const local = (ruta: string) => ({
    ruta,
    superior: ruta === 'C:\\' ? null : 'C:\\',
    entradas: [
      { nombre: 'docs', carpeta: true, bytes: null, modificado: 1000 },
      { nombre: 'logo.png', carpeta: false, bytes: 1024, modificado: 1000 },
    ],
    recortada: false,
  });
  const apis = () => {
    const terminalRemota = {
      archivos: vi.fn(async () => remota('/casa')),
      copiarARemoto: vi.fn(async () => ({ copiados: 1, cancelado: false })),
      copiarALocal: vi.fn(async () => ({ copiados: 1, cancelado: false })),
      cancelarTransferencia: vi.fn(async () => undefined),
    };
    const archivosLocales = {
      listar: vi.fn(async (r: string | null) => local(r ?? 'C:\\Users\\ana')),
      unidades: vi.fn(async () => []),
    };
    return { terminalRemota, archivosLocales };
  };
  const marca = (raiz: ParentNode, id: string): void =>
    (raiz.querySelector(`[data-testid="${id}"]`) as HTMLElement).click();

  it('el botón muestra el panel local y los botones de copia', async () => {
    const a = apis();
    const el = await montar(ArchivosRemotos, { sesion: 's' }, a.terminalRemota, a.archivosLocales);
    expect(el.querySelector('[data-testid="tr-local"]')).toBeNull();
    pulsar(el, 'tr-dos-paneles');
    await esperar();
    expect(el.querySelector('[data-testid="tr-local"]')).toBeTruthy();
    expect(el.querySelector('[data-testid="tr-copiar-al-servidor"]')).toBeTruthy();
    expect(a.archivosLocales.listar).toHaveBeenCalled();
    expect(el.textContent).toContain(dp.esteEquipo);
  });

  it('sube al servidor lo marcado en el panel local', async () => {
    const a = apis();
    const el = await montar(ArchivosRemotos, { sesion: 's' }, a.terminalRemota, a.archivosLocales);
    pulsar(el, 'tr-dos-paneles');
    await esperar();
    marca(el, 'tr-local-marca'); // logo.png (único archivo del panel local)
    await esperar();
    pulsar(el, 'tr-copiar-al-servidor');
    await esperar();
    expect(a.terminalRemota.copiarARemoto).toHaveBeenCalledWith(
      's',
      'C:\\Users\\ana',
      ['logo.png'],
      '/casa',
    );
  });

  it('baja a este equipo lo marcado en el panel remoto', async () => {
    const a = apis();
    const el = await montar(ArchivosRemotos, { sesion: 's' }, a.terminalRemota, a.archivosLocales);
    pulsar(el, 'tr-dos-paneles');
    await esperar();
    marca(el, 'tr-marca'); // informe.pdf (único archivo remoto)
    await esperar();
    pulsar(el, 'tr-copiar-aqui');
    await esperar();
    expect(a.terminalRemota.copiarALocal).toHaveBeenCalledWith(
      's',
      '/casa',
      ['informe.pdf'],
      'C:\\Users\\ana',
    );
  });

  it('sin nada marcado avisa y no copia', async () => {
    const a = apis();
    const el = await montar(ArchivosRemotos, { sesion: 's' }, a.terminalRemota, a.archivosLocales);
    pulsar(el, 'tr-dos-paneles');
    await esperar();
    pulsar(el, 'tr-copiar-al-servidor');
    await esperar();
    expect(a.terminalRemota.copiarARemoto).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain(dp.elige);
  });
});

describe('PanelLocal — recurso de red (SMB, camino 3)', () => {
  const carp = (ruta: string, superior: string | null) => ({
    ruta,
    superior,
    entradas: [{ nombre: 'compartido.txt', carpeta: false, bytes: 10, modificado: 1000 }],
    recortada: false,
  });

  const localBase = () => ({
    listar: vi.fn(async (r: string | null) => carp(r ?? 'C:\\Users\\ana', 'C:\\')),
    unidades: vi.fn(async () => []),
  });

  it('añade (con confirmación nativa) y enruta la raíz al servicio archivosRed', async () => {
    const archivosRed = {
      agregar: vi.fn(async (r: string) => r), // el main confirma: devuelve la raíz
      quitar: vi.fn(),
      agregados: vi.fn(async () => []),
      listar: vi.fn(async (r: string) => carp(r, null)),
      crearCarpeta: vi.fn(),
      renombrar: vi.fn(),
      conectar: vi.fn(),
    };
    const el = await montar(PanelLocal, { sesion: 's' }, {}, localBase(), archivosRed);
    pulsar(el, 'tr-local-red');
    await esperar();
    await esperar();
    poner(document.body, 'tr-local-red-ruta', '\\\\servidor\\publico');
    await esperar();
    pulsar(document.body, 'tr-local-red-aceptar');
    await esperar();
    expect(archivosRed.agregar).toHaveBeenCalledWith('\\\\servidor\\publico');
    expect(archivosRed.listar).toHaveBeenCalledWith('\\\\servidor\\publico');
    expect(el.textContent).toContain('compartido.txt');
  });

  it('si la confirmación nativa se cancela (agregar=null), no navega', async () => {
    const archivosRed = {
      agregar: vi.fn(async () => null), // la persona canceló el diálogo del sistema
      quitar: vi.fn(),
      agregados: vi.fn(async () => []),
      listar: vi.fn(async (r: string) => carp(r, null)),
      crearCarpeta: vi.fn(),
      renombrar: vi.fn(),
      conectar: vi.fn(),
    };
    const el = await montar(PanelLocal, { sesion: 's' }, {}, localBase(), archivosRed);
    pulsar(el, 'tr-local-red');
    await esperar();
    await esperar();
    poner(document.body, 'tr-local-red-ruta', '\\\\servidor\\publico');
    await esperar();
    pulsar(document.body, 'tr-local-red-aceptar');
    await esperar();
    expect(archivosRed.agregar).toHaveBeenCalled();
    expect(archivosRed.listar).not.toHaveBeenCalled();
  });

  it('ofrece «Conectar con Windows» cuando falta acceso y llama a conectar', async () => {
    const archivosRed = {
      agregar: vi.fn(async (r: string) => r),
      quitar: vi.fn(),
      agregados: vi.fn(async () => []),
      listar: vi
        .fn()
        .mockRejectedValueOnce({ codigo: 'red.sin_acceso' })
        .mockResolvedValue(carp('\\\\servidor\\publico', null)),
      crearCarpeta: vi.fn(),
      renombrar: vi.fn(),
      conectar: vi.fn(async () => undefined),
    };
    const el = await montar(PanelLocal, { sesion: 's' }, {}, localBase(), archivosRed);
    pulsar(el, 'tr-local-red');
    await esperar();
    await esperar();
    poner(document.body, 'tr-local-red-ruta', '\\\\servidor\\publico');
    await esperar();
    pulsar(document.body, 'tr-local-red-aceptar');
    await esperar();
    expect(el.querySelector('[data-testid="tr-local-conectar"]')).not.toBeNull();
    pulsar(el, 'tr-local-conectar');
    await esperar();
    expect(archivosRed.conectar).toHaveBeenCalledWith('\\\\servidor\\publico');
    expect(archivosRed.listar).toHaveBeenCalledTimes(2);
  });
});
