// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { EditorView } from '@codemirror/view';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import EditorCodigo from '../src/renderer/componentes/herramientas/EditorCodigo.vue';
import { es } from '../src/renderer/i18n/es';

/**
 * Flujos del editor de código en los que se perdía trabajo o no había salida:
 * un archivo ANSI que además pide refuerzo (los dos paneles se pisaban sin fin), «Recargar» de un
 * archivo ANSI (no recargaba) y lo tecleado mientras se guarda (quedaba como guardado).
 */
type Opciones = { confirmadoRiesgo?: boolean; codificacion?: string };
const HUELLA = { tamano: 3, mtimeMs: 1, hash: 'a'.repeat(64) };
const archivo = (contenido: string, codificacion = 'utf8', riesgos: string[] = []) => ({
  estado: 'abierto' as const,
  archivo: {
    ruta: 'C:\\sitio\\viejo.php',
    nombre: 'viejo.php',
    contenido,
    huella: HUELLA,
    eol: 'lf',
    bom: false,
    codificacion,
    riesgos,
  },
});

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

const esperar = async (veces = 12): Promise<void> => {
  for (let i = 0; i < veces; i++) {
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
  }
};

async function montar(editorCodigo: Record<string, unknown>) {
  (window as unknown as { entorno: unknown }).entorno = {
    on: () => () => undefined,
    editorCodigo: {
      recientes: async () => [],
      avisarCambios: async () => undefined,
      elegir: async () => 'C:\\sitio\\viejo.php',
      ...editorCodigo,
    },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NDialogProvider, null, () => h(NMessageProvider, null, () => h(EditorCodigo))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar(3);
  return el;
}

const boton = (el: HTMLElement, texto: string): HTMLButtonElement => {
  const b = [...el.querySelectorAll<HTMLButtonElement>('button')].find(
    (x) => x.textContent?.trim() === texto,
  );
  if (!b) throw new Error(`No hay botón «${texto}»`);
  return b;
};
const hayBoton = (el: HTMLElement, texto: string): boolean =>
  [...el.querySelectorAll('button')].some((x) => x.textContent?.trim() === texto);
const textoEditor = (el: HTMLElement): string => el.querySelector('.cm-content')?.textContent ?? '';
/** El editor se carga aparte la primera vez: en un equipo lento tarda más que unas vueltas. */
const conTexto = (el: HTMLElement, texto: string): Promise<void> =>
  vi.waitFor(() => expect(textoEditor(el)).toContain(texto), { timeout: 10_000 });

async function escribirNombre(el: HTMLElement, nombre: string): Promise<void> {
  const campo = el.querySelector<HTMLInputElement>('[role="alertdialog"] input')!;
  campo.value = nombre;
  campo.dispatchEvent(new Event('input', { bubbles: true }));
  await esperar(2);
}

const t = es.editorCodigo;
const x = es.editorCodigoExt;

describe('Editor de código: flujos sin salida', { timeout: 30_000 }, () => {
  it('un archivo ANSI que pide refuerzo se abre tras confirmar las dos cosas', async () => {
    const abrir = vi.fn(async (_ruta: string, o: Opciones = {}) => {
      if (!o.confirmadoRiesgo)
        return { estado: 'confirmar', nombre: 'viejo.php', riesgos: ['datos-reales'] };
      if (o.codificacion !== 'windows-1252') throw { codigo: 'editor.codificacion' };
      return archivo('contenido ansi', 'windows-1252', ['datos-reales']);
    });
    const el = await montar({ abrir });
    boton(el, t.abrir).click();
    await esperar();
    await escribirNombre(el, 'viejo.php');
    boton(el, t.refuerzo.abrirBoton).click();
    await esperar();
    boton(el, x.ansi.boton).click();
    await esperar();
    // Antes volvía a pedir el nombre (y después otra vez ANSI, sin fin).
    expect(hayBoton(el, t.refuerzo.abrirBoton)).toBe(false);
    expect(abrir).toHaveBeenLastCalledWith('C:\\sitio\\viejo.php', {
      confirmadoRiesgo: true,
      codificacion: 'windows-1252',
    });
    await conTexto(el, 'contenido ansi');
  });

  it('«Recargar» de un archivo ANSI trae el contenido nuevo a la misma pestaña', async () => {
    let enDisco = 'primera version';
    const abrir = vi.fn(async (_ruta: string, o: Opciones = {}) => {
      if (o.codificacion !== 'windows-1252') throw { codigo: 'editor.codificacion' };
      return archivo(enDisco, 'windows-1252');
    });
    const el = await montar({ abrir });
    boton(el, t.abrir).click();
    await esperar();
    boton(el, x.ansi.boton).click();
    await esperar();
    await conTexto(el, 'primera version');

    enDisco = 'segunda version';
    boton(el, t.recargar).click();
    await esperar();
    boton(el, x.ansi.boton).click();
    await esperar();
    await conTexto(el, 'segunda version');
    expect(el.querySelectorAll('[role="tab"]')).toHaveLength(1);
  });

  it('lo tecleado mientras se guarda sigue contando como cambio sin guardar', async () => {
    let terminar: (v: unknown) => void = () => undefined;
    const guardar = vi.fn(() => new Promise((r) => (terminar = r)));
    const el = await montar({ abrir: async () => archivo('uno'), guardar });
    boton(el, t.abrir).click();
    await esperar();
    const vista = EditorView.findFromDOM(el.querySelector<HTMLElement>('.cm-editor')!)!;
    const teclear = (texto: string): void =>
      vista.dispatch({ changes: { from: vista.state.doc.length, insert: texto } });
    teclear(' dos');
    await esperar(2);
    expect(el.querySelector('.punto')).not.toBeNull();

    boton(el, t.guardar).click();
    await esperar(2);
    boton(el, t.confirmarGuardar.boton).click();
    await esperar(2);
    expect((guardar.mock.calls[0] as unknown[] | undefined)?.[1]).toMatchObject({
      contenido: 'uno dos',
    });
    teclear(' tres');
    terminar({ estado: 'guardado', huella: HUELLA, copia: 'C:\\copias\\viejo.php' });
    await esperar();
    // Antes el punto de «modificado» desaparecía y cerrar la pestaña no preguntaba.
    expect(el.querySelector('.punto')).not.toBeNull();

    // Sin teclear durante el guardado, sí queda como guardado.
    boton(el, t.guardar).click();
    await esperar(2);
    boton(el, t.confirmarGuardar.boton).click();
    await esperar(2);
    terminar({ estado: 'guardado', huella: HUELLA, copia: 'C:\\copias\\viejo.php' });
    await esperar();
    expect(el.querySelector('.punto')).toBeNull();
  });
});

describe('Editor de código: explorador, Ctrl+W y Ctrl+Tab', { timeout: 30_000 }, () => {
  const ide = x.ide;
  const raiz = 'C:\\sitio';
  const listar = vi.fn(async (ruta: string) => ({
    ruta,
    entradas:
      ruta === raiz
        ? [
            { nombre: 'src', ruta: `${raiz}\\src`, esCarpeta: true },
            { nombre: 'viejo.php', ruta: `${raiz}\\viejo.php`, esCarpeta: false },
          ]
        : [{ nombre: 'otro.php', ruta: `${raiz}\\src\\otro.php`, esCarpeta: false }],
    truncado: false,
    ocultas: ruta === raiz ? 2 : 0,
  }));
  const fila = (el: HTMLElement, nombre: string): HTMLElement => {
    const f = [...el.querySelectorAll<HTMLElement>('[role="treeitem"]')].find(
      (x) => x.textContent?.trim() === nombre,
    );
    if (!f) throw new Error(`No hay fila «${nombre}»`);
    return f;
  };
  const tecla = (el: HTMLElement, key: string, shiftKey = false): void => {
    (el.querySelector('[role="tab"]') ?? el.querySelector('.editor'))!.dispatchEvent(
      new KeyboardEvent('keydown', { key, ctrlKey: true, shiftKey, bubbles: true }),
    );
  };

  it('abre la carpeta, despliega una subcarpeta y abre archivos como pestañas', async () => {
    const abrirDeCarpeta = vi.fn(async (r: string) => r);
    const abrir = vi.fn(async (r: string) => ({
      ...archivo(`contenido de ${r}`),
      archivo: { ...archivo('').archivo, ruta: r, nombre: r.split('\\').pop()!, contenido: r },
    }));
    const el = await montar({
      elegirCarpeta: async () => raiz,
      listar,
      abrirDeCarpeta,
      abrir,
    });
    boton(el, ide.abrirCarpeta).click();
    await esperar();
    expect(el.textContent).toContain(ide.ocultas(2));
    fila(el, 'src').click();
    await esperar();
    expect(listar).toHaveBeenCalledWith(`${raiz}\\src`, false);
    expect(fila(el, 'src').getAttribute('aria-expanded')).toBe('true');

    fila(el, 'viejo.php').click();
    await esperar();
    fila(el, 'otro.php').click();
    await esperar();
    expect(abrirDeCarpeta).toHaveBeenCalledTimes(2);
    expect(el.querySelectorAll('[role="tab"]')).toHaveLength(2);
    // El archivo activo se resalta en el árbol y sale en las migas.
    expect(fila(el, 'otro.php').getAttribute('aria-selected')).toBe('true');
    expect(el.querySelector('nav')?.textContent).toContain('src');

    // Ctrl+Tab vuelve a la primera pestaña; Ctrl+W la cierra.
    tecla(el, 'Tab');
    await esperar();
    expect(fila(el, 'viejo.php').getAttribute('aria-selected')).toBe('true');
    tecla(el, 'w');
    await esperar();
    expect(el.querySelectorAll('[role="tab"]')).toHaveLength(1);
    // Abrir otra vez un archivo ya abierto no lo duplica ni lo vuelve a pedir.
    fila(el, 'otro.php').click();
    await esperar();
    expect(abrirDeCarpeta).toHaveBeenCalledTimes(2);
  });

  it('«Ir a archivo» sin carpeta busca en los recientes, responde a Esc y ofrece abrir una', async () => {
    const abrir = vi.fn(async (r: string) => ({
      ...archivo('x'),
      archivo: { ...archivo('').archivo, ruta: r, nombre: r.split('\\').pop()!, contenido: r },
    }));
    const el = await montar({
      recientes: async () => ['C:\\otro\\estilos.css', 'C:\\otro\\index.html'],
      abrirReciente: abrir,
    });
    boton(el, ide.irAArchivo).click();
    await esperar();
    const campo = el.querySelector<HTMLInputElement>('.ir-a-archivo input')!;
    expect(campo.disabled).toBe(false);
    expect(el.textContent).toContain(ide.sinCarpetaRecientes);
    expect(el.querySelector('[data-ir-abrir-carpeta]')).not.toBeNull();
    campo.value = 'estil';
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    await esperar();
    const opciones = el.querySelectorAll('.ir-a-archivo [role="option"]');
    expect(opciones).toHaveLength(1);
    expect(opciones[0]!.textContent).toContain('estilos.css');
    opciones[0]!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    await esperar();
    expect(abrir).toHaveBeenCalledWith('C:\\otro\\estilos.css');
    expect(el.querySelector('.ir-a-archivo')).toBeNull();
    // Ya abierto, vuelve a buscar: Esc cierra aunque el foco no esté en el campo.
    boton(el, ide.irAArchivo).click();
    await esperar();
    // Esc cierra aunque el foco no esté en el campo.
    el.querySelector('.ir-a-archivo')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await esperar();
    expect(el.querySelector('.ir-a-archivo')).toBeNull();
  });

  it('el tema del editor se elige aparte del de la app y se recuerda', async () => {
    localStorage.removeItem('wc-editor-codigo-tema');
    const el = await montar({ abrir: async () => archivo('hola') });
    boton(el, t.abrir).click();
    await conTexto(el, 'hola');
    const b = el.querySelector<HTMLButtonElement>('[data-tema-editor]')!;
    expect(b.textContent?.trim()).toBe(x.temaEditor.app);
    b.click();
    await esperar();
    expect(b.textContent?.trim()).toBe(x.temaEditor.claro);
    expect(localStorage.getItem('wc-editor-codigo-tema')).toBe('claro');
    b.click();
    await esperar();
    expect(b.textContent?.trim()).toBe(x.temaEditor.oscuro);
    b.click();
    await esperar();
    expect(localStorage.getItem('wc-editor-codigo-tema')).toBeNull();
  });
});

describe('Editor de código con el panel de IA dentro', { timeout: 30_000 }, () => {
  const ID = '11111111-1111-4111-8111-111111111111';
  const sesion = {
    id: ID,
    sitioId: 's1',
    creada: '2026-12-20T10:00:00Z',
    turnos: [],
    archivos: [
      {
        ruta: 'viejo.php',
        tipo: 'cambia',
        mas: 1,
        menos: 1,
        partes: [{ tipo: 'bloque', n: 0, quita: 'a\n', pone: 'b\n', estado: 'pendiente' }],
        pendientes: 1,
        aceptados: 0,
        ajeno: false,
      },
    ],
  };

  it('abre la IA al lado, enseña los cambios en su pestaña y conserva el archivo abierto', async () => {
    localStorage.clear();
    const el = await montar({ abrir: async () => archivo('codigo abierto') });
    Object.assign((window as unknown as { entorno: Record<string, unknown> }).entorno, {
      agente: {
        asistentes: async () => [],
        archivos: async () => ['viejo.php'],
        sesiones: async () => [
          {
            id: ID,
            titulo: 'x',
            fecha: '2026-12-20T10:00:00Z',
            archivos: 1,
            aceptados: 0,
            pendientes: 1,
          },
        ],
        sesion: async () => sesion,
      },
      chat: {
        estado: async () => ({
          local: { disponible: false, modelo: null },
          ollama: 'apagado',
          lmstudio: 'apagado',
          proveedores: [],
          combos: [],
          locales: [],
        }),
      },
      vista: { cerrar: async () => undefined },
    });
    const { useSitios } = await import('../src/renderer/stores/sitios');
    useSitios().lista = [
      { id: 's1', nombre: 'Tienda', carpeta: 'C:\\sitio', dominio: 'tienda.test' },
    ] as never;
    boton(el, t.abrir).click();
    await conTexto(el, 'codigo abierto');
    expect(el.querySelector('[data-testid="editar-ia"]')).toBeNull();
    (el.querySelector('[data-panel-ia]') as HTMLElement).click();
    await vi.waitFor(() => expect(el.querySelector('[data-testid="editar-ia"]')).toBeTruthy(), {
      timeout: 10_000,
    });
    await vi.waitFor(() => expect(el.querySelector('[data-pestana-ia]')).toBeTruthy());
    // Ocultar el panel no cierra ni toca el archivo.
    (el.querySelector('[data-panel-ia]') as HTMLElement).click();
    await esperar();
    expect(textoEditor(el)).toContain('codigo abierto');
  });
});
