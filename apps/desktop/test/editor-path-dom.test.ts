// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HERRAMIENTAS_ANCHAS } from '../src/renderer/utilidades/herramientasSecciones';
import EditorPath from '../src/renderer/componentes/herramientas/EditorPath.vue';

// G2h: el editor del PATH con una API simulada (nada de registro ni PATH reales).
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const fila = (valor: string, real: string, o: Record<string, unknown> = {}) => ({
  valor,
  real,
  existe: true,
  duplicada: false,
  sinResolver: false,
  red: false,
  invalida: null,
  ...o,
});

interface OpcionesMontaje {
  respaldo?: { id: string; sha256: string; valor: string; directo: boolean } | null;
  riesgos?: { valor: string; real: string }[];
}

async function montar(o: OpcionesMontaje = {}) {
  const valores = { usuario: 'C:\\Windows;%USERPROFILE%\\bin;C:\\Falta', sistema: 'C:\\Windows' };
  const filasDe = (l: string[]) =>
    l.map((v) =>
      v === 'C:\\Falta'
        ? fila(v, v, { existe: false })
        : v.startsWith('%USERPROFILE%')
          ? fila(v, 'C:\\Users\\Ana\\bin')
          : fila(v, v),
    );
  const guardar = vi.fn(async () => ({ ambito: 'usuario', respaldo: 'x', aviso: '', valor: '' }));
  const deshacer = vi.fn(async () => ({ ambito: 'sistema', respaldo: null, aviso: '', valor: '' }));
  const leer = vi.fn(async (a: 'usuario' | 'sistema') => ({
    ambito: a,
    valor: valores[a],
    tipo: 'ExpandString',
    entradas: filasDe(valores[a].split(';')),
    longitud: valores[a].length,
    topeAviso: 1024,
    tope: 8191,
    respaldos: 0,
  }));
  const vistaPrevia = vi.fn(async (_a: string, l: string[]) => ({
    valor: l.join(';'),
    longitud: l.join(';').length,
    tope: 8191,
    excede: false,
    avisoLongitud: false,
    diferencias: [],
    invalidas: [],
    filas: filasDe(l),
    riesgos: o.riesgos ?? [],
  }));
  const respaldo = o.respaldo
    ? { ambito: 'sistema', fecha: '2026-11-30T12:00:00.000Z', tipo: 'ExpandString', ...o.respaldo }
    : null;
  (window as unknown as { entorno: unknown }).entorno = {
    path: { leer, vistaPrevia, guardar, deshacer, ultimoRespaldo: vi.fn(async () => respaldo) },
    sistema: { abrirVariablesEntorno: vi.fn(), elegirCarpeta: vi.fn(async () => null) },
  };
  const errores: unknown[] = [];
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(EditorPath))),
      ),
  });
  app.config.errorHandler = (e) => errores.push(e);
  app.mount(el);
  montados.push({ app, el });
  for (let i = 0; i < 6; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  await nextTick();
  return { el, errores, guardar, leer, deshacer, vistaPrevia };
}

const esperar = async (): Promise<void> => {
  for (let i = 0; i < 6; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  await nextTick();
};
const boton = (el: ParentNode, texto: string): HTMLElement | undefined =>
  [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === texto);
const irAlSistema = async (el: HTMLElement): Promise<void> => {
  (el.querySelectorAll('input[type="radio"]')[1] as HTMLInputElement).click();
  await esperar();
};

describe('EditorPath', () => {
  it('muestra Valor y Ruta real, marca en rojo la que no existe y no deja guardar sin cambios', async () => {
    const { el, errores, leer } = await montar();
    expect(errores.map(String)).toEqual([]);
    expect(leer).toHaveBeenCalledWith('usuario');
    const filas = [...el.querySelectorAll('tbody tr')];
    expect(filas).toHaveLength(3);
    expect(filas[1]!.textContent).toContain('%USERPROFILE%\\bin');
    expect(filas[1]!.textContent).toContain('C:\\Users\\Ana\\bin');
    expect(filas[2]!.classList.contains('mala')).toBe(true);
    expect(filas[0]!.classList.contains('mala')).toBe(false);
    const guardar = boton(el, 'Guardar');
    expect(guardar?.hasAttribute('disabled')).toBe(true);
  });

  it('quitar una fila habilita Guardar, y guardar envía confirmado true con el valor base', async () => {
    const { el, guardar } = await montar();
    const borrar = el.querySelectorAll('tbody tr')[2]!.querySelector('button[aria-label="Quitar"]');
    (borrar as HTMLElement).click();
    await esperar();
    const b = boton(el, 'Guardar')!;
    expect(b.hasAttribute('disabled')).toBe(false);
    b.click();
    for (let i = 0; i < 6; i++) await nextTick();
    expect(guardar).toHaveBeenCalledWith('usuario', ['C:\\Windows', '%USERPROFILE%\\bin'], {
      confirmado: true,
      base: 'C:\\Windows;%USERPROFILE%\\bin;C:\\Falta',
    });
  });

  it('sistema, copia de esta sesión: Deshacer abre la vista previa completa y solo con el «sí» envía {id, sha256}', async () => {
    const respaldo = {
      id: 'path-sistema-2026-11-30T12-00-00-000Z.txt',
      sha256: 'b'.repeat(64),
      valor: 'C:\\Windows;C:\\Herramientas',
      directo: true,
    };
    const { el, deshacer, vistaPrevia } = await montar({
      respaldo,
      riesgos: [{ valor: 'C:\\Herramientas', real: 'C:\\Herramientas' }],
    });
    await irAlSistema(el);
    boton(el, 'Editar')!.click();
    await esperar();
    boton(el, 'Deshacer el último guardado')!.click();
    await esperar();
    // La vista previa de la copia se pidió con su valor y se muestra completa, sin aplicar nada.
    expect(vistaPrevia).toHaveBeenCalledWith('sistema', ['C:\\Windows', 'C:\\Herramientas']);
    const dlg = document.body.querySelector('[data-testid="path-deshacer-vista"]')!;
    expect(dlg.textContent).toContain('C:\\Herramientas');
    expect(dlg.textContent).toContain('arriesgado');
    expect(deshacer).not.toHaveBeenCalled();
    (document.body.querySelector('[data-testid="path-deshacer-si"]') as HTMLElement).click();
    await esperar();
    expect(deshacer).toHaveBeenCalledWith('sistema', {
      confirmado: true,
      confirmadoSistema: true,
      base: 'C:\\Windows',
      id: respaldo.id,
      sha256: respaldo.sha256,
    });
  });

  it('sistema, copia de otra sesión: no hay atajo Deshacer, solo abrirla como propuesta', async () => {
    const { el, deshacer } = await montar({
      respaldo: {
        id: 'path-sistema-2026-01-01T00-00-00-000Z.txt',
        sha256: 'c'.repeat(64),
        valor: 'C:\\Windows;C:\\Otra',
        directo: false,
      },
    });
    await irAlSistema(el);
    expect(boton(el, 'Deshacer el último guardado')).toBeUndefined();
    const abrir = el.querySelector('[data-testid="path-abrir-respaldo"]') as HTMLElement;
    expect(abrir).not.toBeNull();
    abrir.click();
    await esperar();
    // Queda como propuesta en el editor (sin guardar): la fila nueva aparece en la tabla.
    expect(el.textContent).toContain('C:\\Otra');
    expect(deshacer).not.toHaveBeenCalled();
  });

  it('la vista previa del sistema avisa de las carpetas agregadas que un programa sin permisos puede modificar', async () => {
    const { el } = await montar({
      riesgos: [{ valor: '%USERPROFILE%\\bin', real: 'C:\\Users\\Ana\\bin' }],
    });
    await irAlSistema(el);
    boton(el, 'Editar')!.click();
    await esperar();
    const entrada = el.querySelector('input[placeholder*="ruta"]') as HTMLInputElement;
    entrada.value = '%USERPROFILE%\\bin';
    entrada.dispatchEvent(new Event('input'));
    await esperar();
    boton(el, 'Añadir')!.click();
    await esperar();
    const aviso = el.querySelector('[data-testid="path-riesgos"]');
    expect(aviso?.textContent).toContain('sin permisos de administrador');
    expect(aviso?.textContent).toContain('C:\\Users\\Ana\\bin');
  });
});

describe('EditorPath: rutas largas en una sola línea (G2i)', () => {
  it('cada ruta lleva su texto completo en `title` y la tabla no las parte a mitad de palabra', async () => {
    const { el } = await montar();
    const filas = [...el.querySelectorAll('tbody tr')];
    // Fila 2: el valor guardado (con %VARIABLE%) y la ruta real son distintos y ambos salen completos.
    const celdas = [...filas[1]!.querySelectorAll('td.ruta')] as HTMLElement[];
    expect(celdas).toHaveLength(2);
    expect(celdas[0]!.getAttribute('title')).toBe('%USERPROFILE%\\bin');
    expect(celdas[1]!.getAttribute('title')).toBe('C:\\Users\\Ana\\bin');
    // El estilo: columnas fijas, una línea, puntos suspensivos y sin cortar palabras.
    const fuente = readFileSync(
      join(__dirname, '../src/renderer/componentes/herramientas/EditorPath.vue'),
      'utf8',
    );
    expect(fuente).toMatch(/table-layout:\s*fixed/);
    const regla = /\.tabla \.ruta\s*\{([^}]*)\}/.exec(fuente)?.[1] ?? '';
    expect(regla).toMatch(/white-space:\s*nowrap/);
    expect(regla).toMatch(/text-overflow:\s*ellipsis/);
    expect(regla).toMatch(/overflow:\s*hidden/);
    expect(regla).not.toMatch(/anywhere|break-all|break-word/);
  });

  it('«Entorno del sistema» usa el panel ancho para que las columnas de texto quepan', () => {
    expect(HERRAMIENTAS_ANCHAS).toContain('entorno');
  });
});
