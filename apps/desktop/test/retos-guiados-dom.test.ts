// @vitest-environment happy-dom
import {
  anotarIntento,
  anotarPista,
  catalogoRetos,
  construirTablero,
  progresoVacio,
  type EstadoJuego,
  type IntentoReto,
  type ProgresoJuego,
  type ResultadoReto,
  type RetoJuego,
} from '@pel/core';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, defineComponent, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const empujar = vi.fn();
vi.mock('../src/renderer/router', () => ({ router: { push: (d: unknown) => empujar(d) } }));
// El editor real es CodeMirror; aquí basta un cuadro de texto con el mismo contrato.
vi.mock('../src/renderer/componentes/herramientas/juego/EditorReto.vue', () => ({
  default: defineComponent({
    props: { modelValue: { type: String, required: true } },
    emits: ['update:modelValue', 'comprobar'],
    setup(props, { emit }) {
      return () =>
        h('textarea', {
          'data-testid': 'editor-reto',
          value: props.modelValue,
          onInput: (e: Event) => emit('update:modelValue', (e.target as HTMLTextAreaElement).value),
        });
    },
  }),
}));

import RetosGuiados from '../src/renderer/componentes/herramientas/RetosGuiados.vue';
import { diccionarios } from '../src/renderer/i18n';
import { olvidarBorradores } from '../src/renderer/utilidades/retosGuiados';

/**
 * Retos guiados (P7) en un DOM real y con un puente FALSO que usa las reglas de verdad del núcleo
 * (catálogo, puntos, mapa): la ventana enseña el marcador y el mapa, comprueba, pide pistas, guarda
 * la solución hasta que toca y manda «Instalar» a la pantalla exacta.
 */
const t = diccionarios.es.p7;
const catalogo = catalogoRetos();
const AHORA = Date.UTC(2026, 11, 14, 15);
const ESTADO: EstadoJuego = {
  enCurso: false,
  lenguajes: [
    { lenguaje: 'php', versiones: [], predeterminada: null },
    { lenguaje: 'javascript', versiones: ['22.11.0'], predeterminada: '22.11.0' },
    { lenguaje: 'python', versiones: [], predeterminada: null },
    { lenguaje: 'sql', versiones: [], predeterminada: null },
    { lenguaje: 'go', versiones: [], predeterminada: null },
    { lenguaje: 'java', versiones: [], predeterminada: null },
    { lenguaje: 'bash', versiones: [], predeterminada: null },
  ],
};

let progreso: ProgresoJuego;
let superar: boolean;
let reiniciadoCon: unknown[];
const montados: { app: App; el: HTMLElement }[] = [];

const reto = (id: string): RetoJuego => catalogo.retos.find((r) => r.id === id)!;
const tablero = () => construirTablero(catalogo, progreso, ESTADO, AHORA);

function resultadoDe(r: RetoJuego, pasa: boolean): ResultadoReto {
  return {
    id: r.id,
    lenguaje: r.lenguaje,
    version: '22.11.0',
    superado: pasa,
    pasan: pasa ? r.pruebas.length : 0,
    total: r.pruebas.length,
    compilacion: null,
    detenido: false,
    duracionMs: 40,
    pruebas: r.pruebas.map((p, i) => ({
      numero: i + 1,
      oculta: p.oculta === true,
      estado: pasa ? 'pasa' : 'falla',
      entrada: p.oculta ? null : p.entrada,
      esperado: p.oculta ? null : p.esperado,
      obtenido: p.oculta ? null : pasa ? p.esperado : 'otra cosa',
      stderr: '',
    })),
  };
}

beforeEach(() => {
  progreso = progresoVacio();
  superar = true;
  reiniciadoCon = [];
  empujar.mockClear();
  olvidarBorradores();
  vi.stubGlobal('entorno', {
    herramientas: {
      juegoTablero: () => Promise.resolve(tablero()),
      juegoRetoProbar: ({ id }: { id: string }): Promise<IntentoReto> => {
        const r = reto(id);
        const ganado = anotarIntento(progreso, catalogo, r, superar, AHORA);
        return Promise.resolve({ resultado: resultadoDe(r, superar), ganado, tablero: tablero() });
      },
      juegoRetoPista: (id: string) => {
        const i = anotarPista(progreso, reto(id));
        return Promise.resolve({
          pista: i === null ? null : reto(id).pistas[i]!,
          tablero: tablero(),
        });
      },
      juegoRetoSolucion: (id: string) =>
        Promise.resolve({ solucion: reto(id).solucion, tablero: tablero() }),
      juegoSonido: (activo: boolean) => {
        progreso.sonido = activo;
        return Promise.resolve(tablero());
      },
      juegoProgresoReiniciar: (confirmado: unknown) => {
        reiniciadoCon.push(confirmado);
        progreso = progresoVacio();
        return Promise.resolve(tablero());
      },
      juegoDetener: () => Promise.resolve(),
    },
  });
});

afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

async function asentar(): Promise<void> {
  for (let i = 0; i < 6; i++) {
    await Promise.resolve();
    await nextTick();
  }
}

async function montar(): Promise<HTMLElement> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(RetosGuiados))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await asentar();
  return el;
}

const q = <T extends HTMLElement = HTMLElement>(el: ParentNode, s: string): T | null =>
  el.querySelector<T>(s);
const boton = (el: ParentNode, id: string): HTMLButtonElement =>
  q<HTMLButtonElement>(el, `[data-testid="${id}"]`)!;
async function pulsar(b: HTMLElement): Promise<void> {
  b.click();
  await asentar();
}

describe('Retos guiados (P7) en un DOM real', () => {
  it('abre por un lenguaje instalado, con el marcador a cero y el mapa: dos abiertos y el resto bloqueado', async () => {
    const el = await montar();
    expect(q(el, '.lenguaje.activo')!.getAttribute('data-lenguaje')).toBe('javascript');
    expect(q(el, '[data-testid="puntos-juego"]')!.textContent).toContain('0');
    expect(q(el, '[data-testid="marcador-juego"]')!.textContent).toContain(t.rangos[0]);
    const nodos = [...el.querySelectorAll('[data-testid="mapa-retos"] .nodo')];
    expect(nodos).toHaveLength(8);
    expect(nodos.map((n) => n.getAttribute('data-estado'))).toEqual([
      'abierto',
      'abierto',
      ...Array<string>(6).fill('bloqueado'),
    ]);
    expect(q(el, '.reto[data-reto]')!.getAttribute('data-reto')).toBe('js-01');
    expect(q(el, '[data-testid="enunciado-reto"]')!.textContent).toContain(
      reto('js-01').enunciado.es.replaceAll('`', '').slice(0, 20),
    );
    // Español: sin la nota de «se muestra en inglés».
    expect(q(el, '[data-testid="nota-ingles"]')).toBeNull();
    // Sin progreso no hay nada que borrar, y el sonido nace apagado.
    expect(boton(el, 'reiniciar-juego').disabled).toBe(true);
    expect(boton(el, 'sonido-juego').getAttribute('aria-checked')).toBe('false');
  });

  it('superar un reto suma puntos, lo marca en el mapa, lo celebra y abre el siguiente', async () => {
    const el = await montar();
    await pulsar(boton(el, 'comprobar-reto'));
    const logro = q(el, '[data-testid="reto-superado"]')!;
    expect(logro.textContent).toContain(t.resultado.superado);
    // Nivel 1 al primer intento y sin pistas: 10 + 5.
    expect(logro.textContent).toContain('+15');
    expect(logro.textContent).toContain(diccionarios.es.p7.insignias.lista.primerReto.nombre);
    expect(q(el, '[data-testid="rafaga-pixeles"]')).not.toBeNull();
    expect(q(el, '[data-testid="resumen-pruebas"]')!.textContent).toContain(
      `${reto('js-01').pruebas.length} de ${reto('js-01').pruebas.length}`,
    );
    expect(q(el, '.nodo[data-reto="js-01"]')!.getAttribute('data-estado')).toBe('superado');
    expect(q(el, '.nodo[data-reto="js-03"]')!.getAttribute('data-estado')).toBe('abierto');
    expect(q(el, '[data-insignia="primerReto"]')!.getAttribute('data-ganada')).toBe('true');
    expect(boton(el, 'reiniciar-juego').disabled).toBe(false);

    await pulsar(boton(el, 'siguiente-reto'));
    expect(q(el, '.reto[data-reto]')!.getAttribute('data-reto')).toBe('js-02');
    expect(q(el, '[data-testid="resultado-reto"]')).toBeNull();
  });

  it('fallar enseña la primera prueba que no pasa; la solución espera a dos intentos y las pistas se piden de una en una', async () => {
    superar = false;
    const el = await montar();
    expect(boton(el, 'ver-solucion').disabled).toBe(true);
    await pulsar(boton(el, 'comprobar-reto'));
    expect(q(el, '[data-testid="reto-superado"]')).toBeNull();
    const detalle = q(el, '[data-testid="detalle-prueba"]')!;
    expect(detalle.textContent).toContain(t.resultado.estados.falla);
    expect(detalle.textContent).toContain('otra cosa');
    expect(boton(el, 'ver-solucion').disabled).toBe(true);

    await pulsar(boton(el, 'pedir-pista'));
    expect(el.querySelectorAll('[data-testid="pista-reto"]')).toHaveLength(1);
    expect(boton(el, 'pedir-pista').textContent).toContain('2');

    await pulsar(boton(el, 'comprobar-reto'));
    expect(boton(el, 'ver-solucion').disabled).toBe(false);
    expect(q(el, '[data-testid="solucion-reto"]')).toBeNull();
    await pulsar(boton(el, 'ver-solucion'));
    expect(q(el, '[data-testid="solucion-reto"]')!.textContent).toContain(
      reto('js-01').solucion.trim().split('\n')[0]!,
    );
  });

  it('un lenguaje sin instalar no se puede comprobar e «Instalar» abre Versiones de ese servicio; Bash lo explica sin botón', async () => {
    const el = await montar();
    await pulsar(q(el, '.lenguaje[data-lenguaje="go"]')!);
    expect(q(el, '.lenguaje[data-lenguaje="go"]')!.textContent).toContain(t.mapa.sinInstalar);
    expect(boton(el, 'comprobar-reto').disabled).toBe(true);
    const instalar = boton(el, 'instalar-lenguaje');
    expect(instalar.className).toContain('n-button--success-type');
    await pulsar(instalar);
    expect(empujar).toHaveBeenCalledWith({
      name: 'servicios.versiones',
      params: { servicio: 'go' },
    });

    await pulsar(q(el, '.lenguaje[data-lenguaje="sql"]')!);
    expect(q(el, '[data-testid="falta-lenguaje"]')!.textContent).toContain(t.editor.faltaSql);
    await pulsar(boton(el, 'instalar-lenguaje'));
    expect(empujar).toHaveBeenLastCalledWith({
      name: 'servicios.versiones',
      params: { servicio: 'python' },
    });

    await pulsar(q(el, '.lenguaje[data-lenguaje="bash"]')!);
    expect(q(el, '[data-testid="falta-lenguaje"]')!.textContent).toContain(t.editor.faltaBash);
    expect(q(el, '[data-testid="instalar-lenguaje"]')).toBeNull();
  });

  it('un reto bloqueado se puede leer pero no comprobar', async () => {
    const el = await montar();
    await pulsar(q(el, '.nodo[data-reto="js-05"]')!);
    expect(q(el, '.reto[data-reto]')!.getAttribute('data-reto')).toBe('js-05');
    expect(boton(el, 'comprobar-reto').disabled).toBe(true);
  });

  it('borrar el progreso pide confirmación y solo entonces manda `true` al núcleo', async () => {
    const el = await montar();
    await pulsar(boton(el, 'comprobar-reto'));
    await pulsar(boton(el, 'reiniciar-juego'));
    expect(reiniciadoCon).toEqual([]);
    const dialogo = document.body.querySelector('.n-dialog')!;
    expect(dialogo.textContent).toContain(t.reiniciar.texto);
    const confirmar = [...dialogo.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === t.reiniciar.confirmar,
    )!;
    await pulsar(confirmar);
    expect(reiniciadoCon).toEqual([true]);
    expect(q(el, '.nodo[data-reto="js-01"]')!.getAttribute('data-estado')).toBe('abierto');
  });
});
