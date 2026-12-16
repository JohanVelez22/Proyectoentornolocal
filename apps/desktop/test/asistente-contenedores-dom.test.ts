// @vitest-environment happy-dom
import { IMAGEN_PRUEBA } from '@pel/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AsistenteContenedores from '../src/renderer/componentes/contenedores/AsistenteContenedores.vue';
import { textos } from '../src/renderer/i18n';
import type { EstadoMotor } from '../src/shared/api';

/**
 * Guía de Contenedores (ronda del 11 dic, P3): elegir motor, instalarlo con winget (huella
 * SHA-256 del manifiesto oficial), crear la primera máquina de Podman y probar con un contenedor.
 * La API es falsa: aquí no se instala nada, no se crea ninguna máquina y no se ejecuta ningún
 * contenedor.
 */
const t = textos.p3.contenedores;
const R = join(__dirname, '..', 'src', 'renderer');
const fuente = readFileSync(
  join(R, 'componentes', 'contenedores', 'AsistenteContenedores.vue'),
  'utf8',
);

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

type Motor = 'docker' | 'podman';
const motor = (m: Motor, ruta: string | null, responde = false): EstadoMotor =>
  ({
    motor: m,
    ruta,
    responde,
    version: ruta ? '5.2.0' : null,
  }) as EstadoMotor;

async function montar(
  motores: ReturnType<typeof motor>[],
  extra: { pruebaHecha?: boolean; probar?: () => Promise<unknown> } = {},
) {
  const contenedores = {
    maquinaEstado: vi.fn(async () => ({ estado: 'sin-maquina', operacion: null, maquinas: [] })),
    pruebaHecha: vi.fn(async () => extra.pruebaHecha === true),
    probar: vi.fn(
      extra.probar ??
        (async (m: Motor) => ({ imagen: IMAGEN_PRUEBA[m], lineas: ['Hello from the container'] })),
    ),
    maquinaPreparar: vi.fn(),
    maquinaEncender: vi.fn(),
    maquinaApagar: vi.fn(),
    maquinaCancelar: vi.fn(),
  };
  const herramientas = {
    appWingetComando: vi.fn(async () => ({
      app: 'podman',
      accion: 'install',
      texto: 'winget install --id RedHat.Podman --exact',
      acuerdos: { nombre: 'Podman', id: 'RedHat.Podman' },
    })),
    appWingetInstalar: vi.fn(),
  };
  const sistema = { abrirUrl: vi.fn(async () => undefined), copiar: vi.fn(async () => undefined) };
  (window as unknown as { entorno: unknown }).entorno = {
    contenedores,
    herramientas,
    sistema,
    on: vi.fn(() => () => undefined),
  };
  const comprobar = vi.fn();
  const instalado = motores.find((m) => m.ruta !== null) ?? null;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () =>
            h(AsistenteContenedores, {
              motores,
              motor: (instalado?.motor ?? null) as Motor | null,
              onComprobar: comprobar,
            }),
          ),
        ),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  for (let i = 0; i < 6; i++) await nextTick();
  const estado = (id: string): string | null =>
    el.querySelector(`[data-paso="${id}"]`)!.getAttribute('data-estado');
  return { el, contenedores, herramientas, sistema, comprobar, estado };
}

const q = (sel: string): HTMLElement | null => document.body.querySelector<HTMLElement>(sel);
const pulsar = async (sel: string): Promise<void> => {
  const b = q(sel);
  expect(b, sel).not.toBeNull();
  b!.click();
  for (let i = 0; i < 6; i++) await nextTick();
};

describe('Guía de Contenedores', () => {
  it('sin ningún motor: toca elegir, se recomienda Podman y nada está hecho', async () => {
    const { el, estado, contenedores } = await montar([
      motor('docker', null),
      motor('podman', null),
    ]);
    expect(['motor', 'instalar', 'maquina', 'prueba'].map(estado)).toEqual(
      Array(4).fill('pendiente'),
    );
    expect(el.querySelector('[data-paso="motor"]')!.getAttribute('aria-current')).toBe('step');
    expect(q('[data-testid="contenedores-recomendacion"]')!.textContent).toContain(
      t.motor.recomendacionPodman,
    );
    expect(q('[data-motor="podman"]')!.textContent).toContain(t.motor.recomendado);
    // La diferencia entre los dos, en dos líneas.
    expect(q('[data-motor="podman"]')!.textContent).toContain(t.motor.podmanTexto);
    expect(q('[data-motor="docker"]')!.textContent).toContain(t.motor.dockerTexto);
    expect(contenedores.pruebaHecha).not.toHaveBeenCalled();
  });

  it('al elegir Podman toca instalarlo, y la instalación va por el catálogo de winget', async () => {
    const { estado, herramientas } = await montar([motor('docker', null), motor('podman', null)]);
    await pulsar('[data-testid="contenedores-elegir-podman"]');
    expect(estado('motor')).toBe('hecho');
    expect(estado('instalar')).toBe('pendiente');
    expect(q('[data-paso="instalar"]')!.getAttribute('aria-current')).toBe('step');
    // El botón pide al núcleo el comando exacto; no instala nada hasta confirmarlo.
    await pulsar('[data-testid="winget-podman-pedir"]');
    await vi.waitFor(() =>
      expect(herramientas.appWingetComando).toHaveBeenCalledWith('podman', 'install'),
    );
    expect(herramientas.appWingetInstalar).not.toHaveBeenCalled();
    expect(q('[data-paso="instalar"]')!.textContent).toContain('SHA-256');
  });

  it('con Docker Desktop instalado se recomienda seguir con él', async () => {
    await montar([motor('docker', 'C:/docker.exe'), motor('podman', null)]);
    // El paso 1 ya está hecho: se abre para leer la recomendación.
    await pulsar('[data-paso-abrir="motor"]');
    expect(q('[data-testid="contenedores-recomendacion"]')!.textContent).toContain(
      t.motor.recomendacionDocker,
    );
    expect(q('[data-motor="docker"]')!.textContent).toContain(t.motor.yaInstalado);
  });

  it('Podman instalado y sin máquina: toca crearla y la prueba sigue bloqueada con motivo', async () => {
    const { estado, contenedores } = await montar([
      motor('docker', null),
      motor('podman', 'C:/podman.exe'),
    ]);
    expect([estado('motor'), estado('instalar'), estado('maquina')]).toEqual([
      'hecho',
      'hecho',
      'pendiente',
    ]);
    expect(contenedores.maquinaEstado).toHaveBeenCalled();
    expect(q('[data-paso="maquina"]')!.textContent).toContain(t.maquina.explicacion);
    expect(q('[data-paso-motivo="prueba"]')!.textContent).toContain(t.maquina.titulo);
    // Con el motor sin responder no se pregunta por la imagen de prueba.
    expect(contenedores.pruebaHecha).not.toHaveBeenCalled();
  });

  it('la prueba pide confirmación, manda «true» exacto y enseña lo que dijo el contenedor', async () => {
    const { estado, contenedores } = await montar([
      motor('docker', null),
      motor('podman', 'C:/podman.exe', true),
    ]);
    expect(estado('prueba')).toBe('pendiente');
    await pulsar('[data-testid="contenedores-probar"]');
    expect(contenedores.probar).not.toHaveBeenCalled();
    expect(q('[data-testid="contenedores-probar-texto"]')!.textContent).toContain(
      IMAGEN_PRUEBA.podman,
    );
    contenedores.pruebaHecha.mockResolvedValue(true);
    await pulsar(
      '.n-dialog__action .n-button--primary-type, .n-dialog__action .n-button--info-type',
    );
    await vi.waitFor(() => expect(contenedores.probar).toHaveBeenCalledWith('podman', true));
    await vi.waitFor(() =>
      expect(q('[data-testid="contenedores-salida"]')?.textContent).toContain(
        'Hello from the container',
      ),
    );
    await vi.waitFor(() => expect(estado('prueba')).toBe('hecho'));
    expect(q('[data-testid="contenedores-comando"]')!.textContent).toContain(
      `podman run --rm ${IMAGEN_PRUEBA.podman}`,
    );
  });

  it('si la prueba falla, el paso queda en error con «Reintentar» y qué hacer', async () => {
    const { estado } = await montar(
      [motor('docker', null), motor('podman', 'C:/podman.exe', true)],
      {
        probar: async () => {
          throw Object.assign(new Error('fallo'), { codigo: 'contenedores.accion_fallo' });
        },
      },
    );
    await pulsar('[data-testid="contenedores-probar"]');
    await pulsar(
      '.n-dialog__action .n-button--primary-type, .n-dialog__action .n-button--info-type',
    );
    await vi.waitFor(() => expect(estado('prueba')).toBe('error'));
    expect(q('[data-paso="prueba"] [data-paso-error]')!.textContent).toContain(t.prueba.fallo);
    expect(q('[data-paso-reintentar="prueba"]')).not.toBeNull();
  });

  it('la imagen de prueba ya descargada da el paso por hecho al volver', async () => {
    const { estado, contenedores } = await montar(
      [motor('docker', 'C:/docker.exe', true), motor('podman', null)],
      { pruebaHecha: true },
    );
    await vi.waitFor(() => expect(contenedores.pruebaHecha).toHaveBeenCalledWith('docker'));
    await vi.waitFor(() => expect(estado('prueba')).toBe('hecho'));
    expect(['motor', 'instalar', 'maquina'].map(estado)).toEqual(Array(3).fill('hecho'));
  });

  it('nunca instala sin huella: no hay descarga propia ni «confirmarSinHuella»', () => {
    expect(fuente).not.toMatch(/confirmarSinHuella|descargar\(|fetch\(/);
    expect(fuente).toContain('<InstalarConWinget');
    expect(fuente).toContain('probar(m, true)');
  });
});
