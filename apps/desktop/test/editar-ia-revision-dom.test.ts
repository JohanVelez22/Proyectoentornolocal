// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { peticionExplicacion } from '../src/main/validacion';
import EditarIa from '../src/renderer/componentes/herramientas/EditarIa.vue';
import { textos } from '../src/renderer/i18n';
import { useSitios } from '../src/renderer/stores/sitios';
import {
  analizarCambio,
  analizarCodigo,
  describir,
  olvidarExplicaciones,
} from '../src/renderer/utilidades/explicarCambio';
import type { CambioAgente, DecisionAgente, SesionPublicaAgente, Sitio } from '../src/shared/api';

/**
 * Revisión cambio a cambio de «Editar con IA»: navegar con la vista siguiendo al bloque, saltar al
 * siguiente al decidir, Ctrl+Z / Ctrl+Y sobre las decisiones, el modo aprender y «Explicar esto».
 */
const tr = textos.p8.revisionIa;
const ID = '11111111-1111-4111-8111-111111111111';
const montados: { app: App; el: HTMLElement }[] = [];
let desplazados: string[] = [];
type Estado = 'pendiente' | 'aceptado' | 'rechazado';

beforeEach(() => {
  localStorage.clear();
  olvidarExplicaciones();
  desplazados = [];
  Element.prototype.scrollIntoView = function (this: Element) {
    desplazados.push(this.getAttribute('data-bloque') ?? '');
  };
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});
const q = <T extends HTMLElement>(s: string): T | null => document.body.querySelector<T>(s);
const asentar = async (): Promise<void> => {
  for (let i = 0; i < 12; i++) await nextTick().then(() => new Promise((r) => setTimeout(r, 0)));
};
const pulsar = async (s: string): Promise<void> => {
  q<HTMLButtonElement>(s)!.click();
  await asentar();
};
const tecla = async (
  el: Element,
  key: string,
  mas: Partial<KeyboardEventInit> = {},
): Promise<KeyboardEvent> => {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...mas });
  el.dispatchEvent(e);
  await asentar();
  return e;
};

/** Un archivo con dos bloques cuyo estado cambia de verdad al decidir. */
function proyecto() {
  const estados: Estado[] = ['pendiente', 'pendiente'];
  const cambio = (): CambioAgente => ({
    ruta: 'css/a.css',
    tipo: 'cambia',
    mas: 2,
    menos: 1,
    partes: [
      { tipo: 'igual', texto: '1\n2\n3\n' },
      { tipo: 'bloque', n: 0, quita: 'color: red;\n', pone: 'color: blue;\n', estado: estados[0] },
      { tipo: 'igual', texto: 'fin\n' },
      { tipo: 'bloque', n: 1, quita: '', pone: 'margin: 0;\n', estado: estados[1] },
    ],
    pendientes: estados.filter((e) => e === 'pendiente').length,
    aceptados: estados.filter((e) => e === 'aceptado').length,
    ajeno: false,
  });
  const sesion = (): SesionPublicaAgente => ({
    id: ID,
    sitioId: 's1',
    creada: '2026-12-20T10:00:00Z',
    turnos: [
      {
        peticion: 'texto azul',
        respuesta: 'Listo',
        motor: 'qwen',
        fecha: '2026-12-20T10:00:00Z',
        pasos: [],
        archivos: ['css/a.css'],
        aMedias: false,
      },
    ],
    archivos: [cambio()],
  });
  const destino: Record<DecisionAgente, Estado> = {
    aceptar: 'aceptado',
    rechazar: 'rechazado',
    deshacer: 'pendiente',
  };
  const decidir = vi.fn(async (_id: string, _r: string, d: DecisionAgente, b?: number[]) => {
    for (const n of b ?? [0, 1]) estados[n] = destino[d];
    return sesion();
  });
  return { estados, sesion, decidir };
}

const SIN_IA = {
  local: { disponible: false, modelo: null },
  ollama: 'apagado',
  lmstudio: 'apagado',
  proveedores: [],
  combos: [],
  locales: [],
};
const CON_IA = {
  ...SIN_IA,
  local: { disponible: true, modelo: 'qwen' },
  ollama: 'encendido',
  locales: [{ motor: 'ollama', modelo: 'qwen' }],
};

function poner(o: { estado?: object } = {}) {
  const p = proyecto();
  const agente = {
    asistentes: vi.fn(async () => []),
    archivos: vi.fn(async () => ['css/a.css']),
    sesiones: vi.fn(async () => [
      {
        id: ID,
        sitioId: 's1',
        fecha: '2026-12-20T10:00:00Z',
        titulo: 'azul',
        archivos: 1,
        pendientes: 2,
        aceptados: 0,
      },
    ]),
    sesion: vi.fn(async () => p.sesion()),
    borrarSesion: vi.fn(async () => undefined),
    proponer: vi.fn(async () => p.sesion()),
    detener: vi.fn(async () => undefined),
    decidir: p.decidir,
    decidirTodo: vi.fn(async () => ({ sesion: p.sesion(), fallos: [] })),
    contenido: vi.fn(async () => ''),
    editar: vi.fn(async () => p.sesion()),
    explicar: vi.fn<(p: unknown) => Promise<{ texto: string; local: boolean; motor: string }>>(
      async () => ({
        texto: 'Pone el texto en azul.',
        local: true,
        motor: 'qwen',
      }),
    ),
  };
  const chat = {
    estado: vi.fn(async () => o.estado ?? SIN_IA),
    revisar: vi.fn(async () => []),
    aceptarNube: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    on: () => () => undefined,
    agente,
    chat,
    vista: { cerrar: async () => undefined },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const pinia = createPinia();
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(EditarIa))),
      ),
  });
  app.use(pinia);
  useSitios(pinia).lista = [{ id: 's1', nombre: 's1', dominio: 's1.test' } as unknown as Sitio];
  app.mount(el);
  montados.push({ app, el });
  return { agente, chat, estados: p.estados };
}
const posicion = (): string => q('[data-posicion]')!.textContent!.trim();
const cuerpo = (): HTMLElement => q('[data-testid="cambio-archivo"]')!.closest('.cuerpo')!;

describe('revisar cambio a cambio', () => {
  it('Siguiente y Anterior (también J/K y F7) llevan la vista al bloque y lo resaltan', async () => {
    poner();
    await asentar();
    expect(posicion()).toBe(tr.cambioDe(1, 2));
    expect(q('[data-posicion]')!.getAttribute('aria-live')).toBe('polite');
    await pulsar('[data-siguiente]');
    expect(posicion()).toBe(tr.cambioDe(2, 2));
    expect(desplazados.at(-1)).toBe('css/a.css#1');
    expect(q('[data-bloque="css/a.css#1"]')!.classList.contains('activo')).toBe(true);
    await tecla(cuerpo(), 'k');
    expect(posicion()).toBe(tr.cambioDe(1, 2));
    expect(desplazados.at(-1)).toBe('css/a.css#0');
    await tecla(cuerpo(), 'F7');
    expect(posicion()).toBe(tr.cambioDe(2, 2));
    await tecla(cuerpo(), 'ArrowUp', { altKey: true });
    expect(posicion()).toBe(tr.cambioDe(1, 2));
    expect(q('[data-cuentas-total]')!.textContent).toContain(tr.cuentas(2, 0, 0));
  });

  it('al aceptar uno salta solo al siguiente pendiente', async () => {
    const { agente } = poner();
    await asentar();
    await pulsar('[data-aceptar-actual]');
    expect(agente.decidir).toHaveBeenCalledWith(ID, 'css/a.css', 'aceptar', [0]);
    expect(posicion()).toBe(tr.cambioDe(2, 2));
    expect(desplazados.at(-1)).toBe('css/a.css#1');
    expect(q('[data-cuentas-total]')!.textContent).toContain(tr.cuentas(1, 1, 0));
    // Alt+Retroceso rechaza el actual.
    await tecla(cuerpo(), 'Backspace', { altKey: true });
    expect(agente.decidir).toHaveBeenLastCalledWith(ID, 'css/a.css', 'rechazar', [1]);
  });

  it('Ctrl+Z y Ctrl+Y deshacen y rehacen la última decisión; dentro de un campo no', async () => {
    const { agente, estados } = poner();
    await asentar();
    await pulsar('[data-aceptar-actual]');
    expect(estados).toEqual(['aceptado', 'pendiente']);
    const e = await tecla(cuerpo(), 'z', { ctrlKey: true });
    expect(e.defaultPrevented).toBe(true);
    expect(agente.decidir).toHaveBeenLastCalledWith(ID, 'css/a.css', 'deshacer', [0]);
    expect(estados).toEqual(['pendiente', 'pendiente']);
    await tecla(cuerpo(), 'y', { ctrlKey: true });
    expect(agente.decidir).toHaveBeenLastCalledWith(ID, 'css/a.css', 'aceptar', [0]);
    expect(estados).toEqual(['aceptado', 'pendiente']);
    await tecla(cuerpo(), 'z', { ctrlKey: true, shiftKey: true });
    expect(agente.decidir).toHaveBeenCalledTimes(3);

    // En el campo «¿Qué hace este código?», Ctrl+Z es del campo.
    const campo = q<HTMLTextAreaElement>('[data-testid="que-hace"] textarea')!;
    const dentro = await tecla(campo, 'z', { ctrlKey: true });
    expect(dentro.defaultPrevented).toBe(false);
    expect(agente.decidir).toHaveBeenCalledTimes(3);
    // Los botones hacen lo mismo que el atajo.
    await pulsar('[data-deshacer-decision]');
    expect(agente.decidir).toHaveBeenLastCalledWith(ID, 'css/a.css', 'deshacer', [0]);
    await pulsar('[data-rehacer-decision]');
    expect(agente.decidir).toHaveBeenLastCalledWith(ID, 'css/a.css', 'aceptar', [0]);
  });
});

describe('como Antigravity y Cursor', () => {
  it('Alt+Mayús+Intro rechaza el actual; Ctrl+Intro acepta todo y Ctrl+Mayús+Retroceso rechaza todo', async () => {
    const { agente } = poner();
    await asentar();
    await tecla(cuerpo(), 'Enter', { altKey: true, shiftKey: true });
    expect(agente.decidir).toHaveBeenLastCalledWith(ID, 'css/a.css', 'rechazar', [0]);
    await tecla(cuerpo(), 'z', { ctrlKey: true });
    const todo = await tecla(cuerpo(), 'Enter', { ctrlKey: true });
    expect(todo.defaultPrevented).toBe(true);
    expect(agente.decidirTodo).toHaveBeenCalledTimes(1);
    expect(agente.decidirTodo.mock.calls.at(-1)).toContain('aceptar');
    // En un campo, Ctrl+Intro es del campo.
    const campo = q<HTMLTextAreaElement>('[data-testid="que-hace"] textarea')!;
    const dentro = await tecla(campo, 'Enter', { ctrlKey: true });
    expect(dentro.defaultPrevented).toBe(false);
  });

  it('un comentario sobre un cambio va con el siguiente mensaje, con su archivo y su código', async () => {
    const { agente } = poner({ estado: CON_IA });
    await asentar();
    const botones = document.body.querySelectorAll<HTMLButtonElement>('[data-comentar-bloque]');
    expect(botones.length).toBe(2);
    botones[0]!.click();
    await asentar();
    expect(q('[data-testid="dialogo-comentario"]')).not.toBeNull();
    expect(q('.codigo-comentario')!.textContent).toContain('color: blue;');
    const area = q<HTMLTextAreaElement>('[data-testid="texto-comentario"] textarea')!;
    area.value = 'usa una variable CSS';
    area.dispatchEvent(new Event('input', { bubbles: true }));
    await asentar();
    await pulsar('[data-testid="guardar-comentario"]');
    expect(q('[data-testid="dialogo-comentario"]')).toBeNull();
    expect(document.body.querySelectorAll('[data-comentario]').length).toBe(1);
    expect(q('[data-comentario]')!.textContent).toContain('usa una variable CSS');
    expect(botones[0]!.textContent).toContain('· 1');

    // Se puede enviar sin escribir nada más.
    const enviar = q<HTMLButtonElement>('[data-testid="agente-enviar"]')!;
    expect(enviar.disabled).toBe(false);
    enviar.click();
    await asentar();
    expect(agente.proponer).toHaveBeenCalledTimes(1);
    const texto = (agente.proponer.mock.calls[0] as unknown as [{ texto: string }])[0].texto;
    expect(texto).toContain(tr.comentariosIntro);
    expect(texto).toContain(tr.comentarioLinea('css/a.css', 1, 'usa una variable CSS'));
    expect(texto).toContain('color: blue;');
    expect(document.body.querySelectorAll('[data-comentario]').length).toBe(0);
  });

  it('«Plegar todo» solo sale con varios archivos', async () => {
    poner();
    await asentar();
    expect(q('[data-plegar-todo]')).toBeNull();
  });
});

describe('modo aprender', () => {
  it('apagado no pide nada a la IA aunque la haya; encendido explica el bloque actual y se recuerda', async () => {
    const { agente } = poner({ estado: CON_IA });
    await asentar();
    await pulsar('[data-siguiente]');
    expect(q('[data-aprender]')).toBeNull();
    expect(agente.explicar).not.toHaveBeenCalled();

    q<HTMLElement>('[data-aprender-interruptor]')!.click();
    await asentar();
    expect(localStorage.getItem('wc-editar-ia-aprender')).toBe('1');
    expect(agente.explicar).toHaveBeenCalledTimes(1);
    expect(agente.explicar).toHaveBeenCalledWith(
      expect.objectContaining({
        tipo: 'bloque',
        ruta: 'css/a.css',
        quita: '',
        pone: 'margin: 0;\n',
        pedido: 'texto azul',
        idioma: expect.any(String),
      }),
    );
    expect(q('[data-explicacion-ia]')!.textContent).toContain('Pone el texto en azul.');
    // Ya explicado: volver a él no lo pide otra vez.
    await pulsar('[data-anterior]');
    await pulsar('[data-siguiente]');
    expect(agente.explicar).toHaveBeenCalledTimes(2);
  });

  it('sin IA da la explicación básica, sin peticiones', async () => {
    localStorage.setItem('wc-editar-ia-aprender', '1');
    const { agente } = poner();
    await asentar();
    const bloques = document.body.querySelectorAll('[data-aprender]');
    expect(bloques).toHaveLength(2);
    expect(bloques[0]!.textContent).toContain(tr.heur.cambiadas(1));
    expect(bloques[0]!.textContent).toContain(tr.heur.tipos.propiedadCss);
    expect(bloques[0]!.textContent).toContain(tr.basica);
    expect(bloques[1]!.textContent).toContain(tr.heur.anadidas(1));
    expect(q('[data-explicar-bloque]')).toBeNull();
    expect(agente.explicar).not.toHaveBeenCalled();
  });
});

describe('explicar esto', () => {
  it('lo pegado en «¿Qué hace este código?» se explica (sin IA, con la básica)', async () => {
    const { agente } = poner();
    await asentar();
    const campo = q<HTMLTextAreaElement>('[data-testid="que-hace"] textarea')!;
    const pegar = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(pegar, 'clipboardData', {
      value: { getData: () => 'function suma(a, b) {\n  return a + b;\n}' },
    });
    campo.dispatchEvent(pegar);
    await asentar();
    const tarjeta = q('[data-explicacion-suelta]')!;
    expect(tarjeta.textContent).toContain(tr.explicacionPegado);
    expect(tarjeta.textContent).toContain(tr.heur.lineas(3));
    expect(tarjeta.textContent).toContain(tr.heur.tipos.funcion);
    expect(tarjeta.textContent).toContain(tr.heur.tipos.retorno);
    expect(agente.explicar).not.toHaveBeenCalled();
  });

  it('con IA, la selección del código saca «Explicar esta selección» y la explica', async () => {
    const { agente } = poner({ estado: CON_IA });
    await asentar();
    const codigo = q('[data-bloque="css/a.css#0"] .linea.pone code')!;
    const rango = document.createRange();
    rango.selectNodeContents(codigo);
    window.getSelection()!.removeAllRanges();
    window.getSelection()!.addRange(rango);
    cuerpo().dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    await asentar();
    await pulsar('[data-explicar-seleccion]');
    expect(agente.explicar).toHaveBeenCalledWith(
      expect.objectContaining({ tipo: 'codigo', ruta: 'css/a.css' }),
    );
    const enviado = agente.explicar.mock.calls[0]![0] as { codigo: string };
    expect(enviado.codigo).toContain('color: blue;');
    expect(q('[data-explicacion-suelta]')!.textContent).toContain('Pone el texto en azul.');
  });
});

describe('la explicación básica, sin IA', () => {
  it('cuenta líneas y reconoce construcciones sin inventar', () => {
    const a = analizarCambio('<div>hola</div>\n', '<div>adiós</div>\n<p>más</p>\n', 'x.html');
    expect(a).toMatchObject({ cambiadas: 1, anadidas: 1, quitadas: 0, soloEspacios: false });
    expect(a.construcciones).toEqual(['etiquetaHtml']);
    expect(analizarCambio('a{color:red}', 'a { color: red }', 'x.css').soloEspacios).toBe(true);
    expect(analizarCodigo("import x from 'y';\nconst z = 1;", 'a.ts').construcciones).toEqual([
      'importacion',
      'variable',
    ]);
    expect(analizarCodigo('=SUMA(A1:A3)', 'h.csv').construcciones).toEqual(['formula']);
    expect(analizarCodigo('.caja {\n  margin: 0;\n}', 'a.css').construcciones).toEqual([
      'reglaCss',
      'propiedadCss',
    ]);
    expect(describir(analizarCodigo('hola mundo'), tr.heur, 'codigo')).toBe(
      `${tr.heur.lineas(1)} ${tr.heur.sinConstruccion}`,
    );
  });
});

describe('lo que llega de la ventana para explicar se comprueba', () => {
  const buena = {
    id: ID,
    motor: { tipo: 'auto' },
    idioma: 'es',
    tipo: 'bloque',
    ruta: 'a.css',
    quita: 'a',
    pone: 'b',
  };
  it('admite una petición correcta y rechaza las demás', () => {
    expect(peticionExplicacion(buena)).toEqual(buena);
    for (const mala of [
      null,
      { ...buena, extra: 1 },
      { ...buena, tipo: 'todo' },
      { ...buena, idioma: 'es; rm' },
      { ...buena, motor: { tipo: 'asistente', id: 'codex' } },
      { ...buena, pone: 'x'.repeat(6001) },
      { ...buena, codigo: 3 },
    ])
      expect(() => peticionExplicacion(mala)).toThrow();
  });
});
