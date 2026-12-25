// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { comprobarPregunta } from '../../../packages/core/src/lobo/seguridad';
import { TIPOS_HALLAZGO, type ArregloPropuesto, type EventoRevision } from '@pel/core';
import DialogoRevision from '../src/renderer/componentes/DialogoRevision.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { textos } from '../src/renderer/i18n';
import { useLobo } from '../src/renderer/stores/lobo';
import {
  informeTexto,
  preguntaConTodo,
  resumenRevision,
} from '../src/renderer/utilidades/revision';
import { peticionPermitida, subeAHttps } from '../src/main/revisionPagina';
import type { ResultadoRevision } from '../src/shared/api';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

const resultado = (x: Partial<ResultadoRevision> = {}): ResultadoRevision => ({
  inicio: '2026-12-18T20:00:00.000Z',
  duracionMs: 900,
  estado: 'lista',
  url: 'http://tienda.test/',
  conSesion: false,
  externos: false,
  paginas: [{ ruta: '/', titulo: 'Tienda', codigo: 200, ms: 90, problemas: 1 }],
  hallazgos: [
    {
      tipo: 'enlace_roto',
      nivel: 'grave',
      total: 5,
      casos: [1, 2, 3, 4, 5].map((n) => ({ pagina: '/', detalle: `/roto-${n} · 404` })),
    },
  ],
  pendientes: 0,
  omitidos: [],
  totalOmitidos: 0,
  pidenSesion: 0,
  resueltos: null,
  capturas: [],
  ...x,
});

let arreglos: ArregloPropuesto[] = [];
const arreglar = vi.fn(async () => ({ ok: true, hechos: ['tablas'], copia: 'C:/c.sql' }));

async function montar(
  ultimo: ResultadoRevision | null,
  iniciar = vi.fn(),
  sitio: Record<string, unknown> = {},
) {
  let emitir!: (e: EventoRevision) => void;
  const abrirUrl = vi.fn(async () => undefined);
  const copiar = vi.fn<(texto: string) => Promise<void>>(async () => undefined);
  const cancelar = vi.fn(async () => true);
  const borrarCapturas = vi.fn(async () => undefined);
  (window as unknown as { entorno: unknown }).entorno = {
    on: vi.fn((c: string, f: (e: EventoRevision) => void) => {
      if (c === 'revision:evento') emitir = f;
      return () => undefined;
    }),
    sitios: { alAbrir: vi.fn(async () => undefined) },
    revision: {
      estado: vi.fn(async () => ({ enCurso: null, ultimo, arreglos })),
      iniciar,
      cancelar,
      borrarCapturas,
      arreglar,
    },
    sistema: { abrirUrl, copiar },
  };
  const pinia = createPinia();
  setActivePinia(pinia);
  const el = document.createElement('div');
  document.body.append(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () =>
            h(DialogoRevision, {
              sitio: { id: 's1', nombre: 'Tienda', dominio: 'tienda.test', ...sitio } as never,
            }),
          ),
        ),
      ),
  });
  app.use(pinia).mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(q('revision-empezar')).not.toBeNull());
  return {
    pinia,
    abrirUrl,
    copiar,
    cancelar,
    borrarCapturas,
    emitir: (e: EventoRevision) => emitir(e),
  };
}
const q = (id: string): HTMLElement | null => document.querySelector(`[data-testid="${id}"]`);

describe('Revisar mi proyecto', () => {
  it('cada problema tiene su título y su explicación', () => {
    for (const t of TIPOS_HALLAZGO) {
      expect(textos.r19.revision.tipo[t].length, t).toBeGreaterThan(5);
      expect(textos.r19.revision.ayuda[t].length, t).toBeGreaterThan(20);
    }
  });

  it('muestra la evidencia y borra las capturas a petición', async () => {
    const { borrarCapturas } = await montar(
      resultado({ capturas: [{ titulo: '/', archivo: 'pagina-0.png' }] }),
    );
    await vi.waitFor(() => expect(q('revision-evidencia')).not.toBeNull());
    expect(q('revision-evidencia')!.textContent).toContain('1');
    q('revision-borrar-capturas')!.click();
    await vi.waitFor(() => expect(borrarCapturas).toHaveBeenCalledWith('s1'));
  });

  it('enseña el último resultado, abre la página y pregunta al bot con el problema escrito', async () => {
    const { pinia, abrirUrl, copiar } = await montar(resultado());
    await vi.waitFor(() =>
      expect(document.querySelector('[data-hallazgo="enlace_roto"]')).not.toBeNull(),
    );
    const art = document.querySelector('[data-hallazgo="enlace_roto"]')!;
    expect(art.querySelectorAll('li')).toHaveLength(3);
    art.querySelector<HTMLElement>('li button')!.click();
    await vi.waitFor(() => expect(abrirUrl).toHaveBeenCalledWith('http://tienda.test/'));
    q('revision-ayuda')!.click();
    expect(useLobo(pinia).borrador).toContain('/roto-1');
    q('revision-editar-ia')!.click();
    expect(solicitudes.editarIa).toMatchObject({ sitioId: 's1' });
    expect(solicitudes.editarIa!.texto).toContain('/roto-1');
    // Un encargo, no la pregunta de Zen-Pas.
    expect(solicitudes.editarIa!.texto).toMatch(/^Corrija /);
    expect(solicitudes.editarIa!.texto).not.toContain('?');
    expect(solicitudes.herramienta).toBe('editarIa');
    q('revision-copiar')!.click();
    await vi.waitFor(() => expect(copiar).toHaveBeenCalled());
    expect(copiar.mock.calls[0]![0]).toContain('/roto-5');
  });

  it('cada problema se puede corregir ahí mismo o llevar al Doctor; los del entorno, solo al Doctor', async () => {
    await montar(
      resultado({
        hallazgos: [
          { tipo: 'enlace_roto', nivel: 'grave', total: 1, casos: [{ pagina: '/roto-1' }] },
          { tipo: 'contenido_mixto', nivel: 'aviso', total: 1, casos: [{ pagina: '/' }] },
          { tipo: 'no_abre', nivel: 'grave', total: 1, casos: [{ pagina: '/' }] },
        ],
      }),
    );
    await vi.waitFor(() => expect(q('revision-guia')).not.toBeNull());
    const en = (tipo: string, b: string): Element | null =>
      document.querySelector(`[data-hallazgo="${tipo}"] [${b}]`);
    expect(en('enlace_roto', 'data-doctor')).toBeNull();
    expect(en('contenido_mixto', 'data-doctor')).not.toBeNull();
    expect(en('no_abre', 'data-doctor')).not.toBeNull();
    expect(en('no_abre', 'data-corregir-ia')).toBeNull();
    expect(q('revision-doctor')).not.toBeNull();
    // Solo el problema de ese botón, no todos.
    (en('enlace_roto', 'data-corregir-ia') as HTMLElement).click();
    expect(solicitudes.editarIa!.texto).toContain('/roto-1');
    expect(solicitudes.editarIa!.texto).not.toContain(textos.r19.revision.tipo.contenido_mixto);
  });

  it('muestra el avance, se puede detener y termina con el resultado', async () => {
    let acabar!: (r: ResultadoRevision) => void;
    const iniciar = vi.fn(() => new Promise<ResultadoRevision>((r) => (acabar = r)));
    const { emitir, cancelar } = await montar(null, iniciar);
    q('revision-empezar')!.click();
    await vi.waitFor(() => expect(iniciar).toHaveBeenCalled());
    expect(iniciar).toHaveBeenCalledWith(
      's1',
      { maxPaginas: 30, externos: false, conSesion: false, capturas: false },
      textos.r19.revision.ventanaSesion,
    );
    emitir({
      tipo: 'progreso',
      sitioId: 's1',
      progreso: { fase: 'paginas', hechas: 2, total: 8, actual: '/pedidos' },
    });
    await vi.waitFor(() => expect(q('revision-marcha')!.textContent).toContain('/pedidos'));
    q('revision-detener')!.click();
    await vi.waitFor(() => expect(cancelar).toHaveBeenCalledWith('s1'));
    acabar(resultado({ hallazgos: [] }));
    await vi.waitFor(() => expect(q('revision-bien')).not.toBeNull());
    expect(q('revision-marcha')).toBeNull();
  });

  it('arregla solo tras enseñar los comandos y confirmar, y vuelve a revisar', async () => {
    arreglos = [
      {
        arreglo: 'tablas',
        tipos: ['error_servidor'],
        comandos: ['[migrar] php artisan migrate --force'],
        copia: true,
      },
    ];
    const iniciar = vi.fn(async () => resultado({ hallazgos: [] }));
    const r = resultado({
      hallazgos: [
        { tipo: 'error_servidor', nivel: 'grave', total: 1, casos: [{ pagina: '/pedidos' }] },
      ],
    });
    await montar(r, iniciar);
    await vi.waitFor(() =>
      expect(document.querySelector('[data-arreglo="tablas"]')).not.toBeNull(),
    );
    expect(q('revision-arreglar-todo')).not.toBeNull();
    document.querySelector<HTMLElement>('[data-arreglo="tablas"]')!.click();
    await vi.waitFor(() => expect(document.querySelector('.n-dialog')).not.toBeNull());
    const d = document.querySelector('.n-dialog')!;
    expect(d.textContent).toContain('php artisan migrate --force');
    expect(d.textContent).toContain(textos.r19.revision.conCopia);
    expect(arreglar).not.toHaveBeenCalled();
    [...d.querySelectorAll('button')]
      .find((b) => b.textContent === textos.r19.revision.arreglar)!
      .click();
    await vi.waitFor(() => expect(arreglar).toHaveBeenCalledWith('s1', ['tablas'], true));
    await vi.waitFor(() => expect(iniciar).toHaveBeenCalledOnce());
    await vi.waitFor(() => expect(q('revision-parte')!.textContent).toContain('C:/c.sql'));
    arreglos = [];
  });

  it('la pregunta con todo cabe en el panel del bot y la acepta su guardia', () => {
    const r = resultado();
    r.hallazgos = TIPOS_HALLAZGO.map((tipo) => ({
      tipo,
      nivel: 'grave' as const,
      total: 3,
      casos: [{ pagina: `/carpeta/${'muy-larga/'.repeat(9)}`, detalle: 'C:\\Users\\ana\\x.php' }],
    }));
    const p = preguntaConTodo(r, 'Tienda');
    expect(p.length).toBeLessThanOrEqual(800);
    expect(p).not.toContain('ana');
    expect(() => comprobarPregunta(p)).not.toThrow();
  });

  it('con datos reales recomienda una copia antes', async () => {
    await montar(null, vi.fn(), { datosReales: true });
    expect(document.body.textContent).toContain(textos.r19.revision.reales);
  });

  it('resume e informa en texto', () => {
    expect(resumenRevision(null)).toBe(textos.r19.revision.sinHacer);
    expect(resumenRevision(resultado())).toContain('1');
    expect(informeTexto(resultado({ hallazgos: [] }), 'hoy')).toContain(textos.r19.revision.bien);
  });
});

describe('límites de la ventana oculta', () => {
  it('no se envía nada: solo lecturas', () => {
    const pedir = (method: string, url: string, resourceType = 'xhr'): string =>
      peticionPermitida({ method, url, resourceType }, 'http://a.test');
    expect(pedir('GET', 'http://a.test/', 'mainFrame')).toBe('si');
    expect(pedir('GET', 'https://otro.com/', 'mainFrame')).toBe('fuera');
    expect(pedir('GET', 'file:///C:/x', 'mainFrame')).toBe('fuera');
    for (const m of ['POST', 'PUT', 'PATCH', 'DELETE'])
      expect(pedir(m, 'http://a.test/x'), m).toBe('envio');
  });
  it('solo el paso a https del mismo dominio cuenta como el mismo proyecto', () => {
    const i = new URL('http://a.test/');
    expect(subeAHttps('https://a.test/', i)).toBe(true);
    expect(subeAHttps('https://otro.com/', i)).toBe(false);
    expect(subeAHttps('http://a.test:81/', i)).toBe(false);
  });
  it('aislada: sin Node, sin permisos, sin ventanas nuevas y con sesión propia', () => {
    const c = readFileSync('src/main/revisionElectron.ts', 'utf8');
    for (const x of [
      'sandbox: true',
      'contextIsolation: true',
      'nodeIntegration: false',
      'setPermissionRequestHandler',
      'setWindowOpenHandler',
      'will-download',
    ])
      expect(c, x).toContain(x);
    expect(c).not.toContain('persist:');
    expect(c).not.toMatch(/preload:/);
  });
});
