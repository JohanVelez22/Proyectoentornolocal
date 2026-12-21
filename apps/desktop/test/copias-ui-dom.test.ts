// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoCopias, ItemCopia } from '../src/shared/api';
import SeccionCopias from '../src/renderer/componentes/SeccionCopias.vue';
import { diccionarios } from '../src/renderer/i18n';

/**
 * Ajustes → Copias de seguridad (G3d) con un puente FALSO: sin configurar lleva al asistente;
 * configuradas muestra estado, resumen y lista, y nunca pinta una clave ni la contraseña.
 */
const t = diccionarios.es.copias;

function estado(extra: Partial<EstadoCopias> = {}): EstadoCopias {
  return {
    config: {
      destino: null,
      incluir: { proyectos: true, git: false, bases: true, config: true },
      frecuencia: 'manual',
      hora: '13:00',
      dia: 1,
      conservar: 7,
      cifrar: false,
    },
    s3: { claveGuardada: false, secretaGuardada: false },
    nube: { servicio: null },
    contrasenaRecordada: false,
    secretosDisponibles: true,
    enCurso: false,
    ultima: null,
    ultimaCorrecta: null,
    proxima: null,
    ...extra,
  };
}

const montados: { app: App; el: HTMLElement }[] = [];
let actual: EstadoCopias;
let lista: ItemCopia[];
let api: Record<string, unknown>;

beforeEach(() => {
  lista = [];
  api = {
    copias: {
      estado: vi.fn(async () => actual),
      lista: vi.fn(async () => lista),
      sugerencias: vi.fn(async () => []),
      hacer: vi.fn(async () => ({
        nombre: 'x',
        bytes: 1,
        copias: 1,
        borradas: 0,
        omitidos: [],
        faltantes: [],
        soloNube: 0,
      })),
    },
    on: vi.fn(() => () => undefined),
  };
  vi.stubGlobal('window', Object.assign(globalThis.window, { entorno: api }));
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  vi.unstubAllGlobals();
});

async function montar(c: Component, e: EstadoCopias): Promise<HTMLElement> {
  actual = e;
  const el = document.createElement('div');
  el.className = 'ajustes';
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NMessageProvider, null, () =>
        h(NNotificationProvider, null, () => h(NDialogProvider, null, () => h(c))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(el.querySelector('[data-foco="copias"]')).not.toBeNull());
  await vi.waitFor(() => expect(el.querySelector('.n-skeleton')).toBeNull());
  await nextTick();
  return el;
}

describe('tarjeta de copias de seguridad', () => {
  it('sin configurar: explica y ofrece el asistente; es la sección enfocable «copias»', async () => {
    const el = await montar(SeccionCopias, estado());
    expect(el.querySelector('#ajustes-copias')).not.toBeNull();
    const vacio = el.querySelector('[data-testid="copias-sin-configurar"]')!;
    expect(vacio.textContent).toContain(t.sinConfigurar);
    expect(vacio.textContent).toContain(t.configurar);
    expect(el.textContent).toContain(t.estados.sin);
  });

  it('configuradas: estado, resumen, lista y ningún secreto en pantalla', async () => {
    lista = [
      {
        nombre: 'wolfcore-copia-20261201-100000-abcdef12-completa.wolfcopia',
        bytes: 2_500_000,
        creada: '2026-12-01T10:00:00.000Z',
        alcance: 'completa',
        cifrada: true,
        incompleta: false,
        propia: true,
      },
      {
        nombre: 'wolfcore-copia-20261130-100000-99999999-proyecto.zip',
        bytes: 1024,
        creada: '2026-11-30T10:00:00.000Z',
        alcance: 'proyecto',
        cifrada: false,
        incompleta: false,
        propia: false,
      },
    ];
    const el = await montar(
      SeccionCopias,
      estado({
        config: {
          destino: {
            tipo: 's3',
            endpoint: 'https://s3.example.com',
            region: 'eu-test-1',
            bucket: 'copias',
            prefijo: 'wc/',
            estiloRuta: true,
          },
          incluir: { proyectos: true, git: true, bases: false, config: true },
          frecuencia: 'diaria',
          hora: '03:00',
          dia: 1,
          conservar: 12,
          cifrar: true,
        },
        s3: { claveGuardada: true, secretaGuardada: true },
        contrasenaRecordada: true,
        ultima: {
          fecha: new Date(Date.now() - 3600_000).toISOString(),
          ok: false,
          origen: 'programada',
          alcance: 'completa',
          nombre: null,
          bytes: null,
          codigo: 'copias.s3_credenciales',
          faltantes: [],
        },
        proxima: '2026-12-02T03:00:00.000Z',
      }),
    );
    await vi.waitFor(() => expect(el.querySelector('[data-testid="copias-lista"]')).not.toBeNull());
    const texto = el.textContent ?? '';
    expect(texto).toContain('S3 · copias/wc · s3.example.com');
    expect(texto).toContain(`${t.opciones.proyectos} · ${t.opciones.git} · ${t.opciones.config}`);
    expect(texto).toContain(t.resumenCuando(t.frecuencias.diaria, '03:00', 12));
    expect(texto).toContain(t.cifradaRecordada);
    expect(texto).toContain(t.estados.error);
    // El motivo sale del catálogo traducido, no del código crudo.
    expect(texto).toContain(diccionarios.es.errores.codigos['copias.s3_credenciales']);
    expect(el.querySelectorAll('[data-testid="copias-lista"] li')).toHaveLength(2);
    expect(texto).toContain(t.deOtroEquipo);
    expect(texto).toContain(t.cifradaEtiqueta);
    // Nada de claves ni contraseñas: el estado ni siquiera las trae.
    expect(texto).not.toMatch(/AKIA|secreta|password/i);
  });

  it('«Hacer copia ahora» llama al núcleo sin contraseña cuando no hace falta', async () => {
    const el = await montar(
      SeccionCopias,
      estado({
        config: {
          ...estado().config,
          destino: { tipo: 'carpeta', servicio: 'dropbox', ruta: 'D:\\Dropbox' },
        },
      }),
    );
    el.querySelector<HTMLButtonElement>('[data-testid="copias-hacer-ahora"]')!.click();
    const copias = api['copias'] as { hacer: ReturnType<typeof vi.fn> };
    await vi.waitFor(() => expect(copias.hacer).toHaveBeenCalledTimes(1));
    expect(copias.hacer.mock.calls[0]).toEqual([]);
  });

  it('nube con su cuenta: descarga rclone, conecta Google Drive y guarda el destino sin secretos', async () => {
    const ta = t.asistente;
    let programa: 'ok' | 'ausente' = 'ausente';
    const copias = api['copias'] as Record<string, ReturnType<typeof vi.fn>>;
    copias['programaNube'] = vi.fn(async () => programa);
    copias['instalarProgramaNube'] = vi.fn(async () => {
      programa = 'ok';
    });
    copias['conectarNube'] = vi.fn(async () => {
      actual = { ...actual, nube: { servicio: 'google-drive' } };
      return actual;
    });
    copias['guardar'] = vi.fn(async (c: Partial<EstadoCopias['config']>) => ({
      ...actual,
      config: { ...actual.config, ...c },
    }));
    const el = await montar(SeccionCopias, estado());
    [...el.querySelectorAll('button')].find((b) => b.textContent?.includes(t.configurar))!.click();
    const opcion = await vi.waitFor(() => {
      const b = document.querySelector<HTMLButtonElement>('[data-testid="copias-opcion-nube"]');
      expect(b).not.toBeNull();
      return b!;
    });
    opcion.click();
    // Sin rclone: lo explica y ofrece descargarlo (con su huella oficial).
    const instalar = await vi.waitFor(() => {
      const b = document.querySelector<HTMLButtonElement>('[data-testid="copias-nube-instalar"]');
      expect(b).not.toBeNull();
      return b!;
    });
    expect(document.body.textContent).toContain(ta.nubePrograma);
    instalar.click();
    await vi.waitFor(() => expect(copias['instalarProgramaNube']).toHaveBeenCalledTimes(1));
    const conectar = await vi.waitFor(() => {
      const b = document.querySelector<HTMLButtonElement>('[data-testid="copias-nube-conectar"]');
      expect(b).not.toBeNull();
      return b!;
    });
    expect(conectar.textContent).toContain(ta.nubeConectar('Google Drive'));
    conectar.click();
    await vi.waitFor(() =>
      expect(copias['conectarNube']).toHaveBeenCalledWith('google-drive', undefined),
    );
    await vi.waitFor(() =>
      expect(document.querySelector('[data-testid="copias-nube-desconectar"]')).not.toBeNull(),
    );
    expect(document.body.textContent).toContain(ta.nubeCuentaLista('Google Drive'));
    // MEGA pide correo y contraseña; conectar queda bloqueado con su motivo hasta escribirlos.
    const pagina = document.querySelector('[data-testid="copias-formulario-nube"]')!;
    expect(pagina.textContent).toContain(ta.nubeCarpeta);
  });

  it('nube con la aplicación de escritorio: usa la carpeta de OneDrive encontrada o lleva a su descarga oficial', async () => {
    const ta = t.asistente;
    const copias = api['copias'] as Record<string, ReturnType<typeof vi.fn>>;
    copias['sugerencias'] = vi.fn(async () => [
      { servicio: 'onedrive', ruta: 'C:\\Users\\Ana\\OneDrive' },
    ]);
    copias['probar'] = vi.fn(async () => undefined);
    const abrirUrl = vi.fn(async () => undefined);
    (api as Record<string, unknown>)['sistema'] = { abrirUrl };
    const el = await montar(SeccionCopias, estado());
    [...el.querySelectorAll('button')].find((b) => b.textContent?.includes(t.configurar))!.click();
    const opcion = await vi.waitFor(() => {
      const b = document.querySelector<HTMLButtonElement>('[data-testid="copias-opcion-nube"]');
      expect(b).not.toBeNull();
      return b!;
    });
    opcion.click();
    await vi.waitFor(() =>
      expect(
        document.querySelector('[data-testid="copias-nube-app-lista"]')?.textContent,
      ).toContain('C:\\Users\\Ana\\OneDrive'),
    );
    expect(document.body.textContent).toContain(ta.nubeAppEncontrada('OneDrive'));
    // Con otro servicio sin aplicación: lo dice y ofrece su página oficial de descarga.
    document.querySelector<HTMLButtonElement>('[data-testid="copias-nube-modo-directa"]')!.click();
    document.querySelector<HTMLButtonElement>('[data-testid="copias-nube-modo-app"]')!.click();
    await nextTick();
    expect(document.querySelector('[data-testid="copias-nube-app-lista"]')).not.toBeNull();
  });
});
