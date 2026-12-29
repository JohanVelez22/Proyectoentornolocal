// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  bloquesAgente,
  decisionAgente,
  idSesionAgente,
  peticionAgente,
  rectanguloVista,
} from '../src/main/validacion';
import EditarIa from '../src/renderer/componentes/herramientas/EditarIa.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { textos } from '../src/renderer/i18n';
import { useSitios } from '../src/renderer/stores/sitios';
import { tramoDistinto, tramosDe } from '../src/renderer/utilidades/diffAgente';
import type { CambioAgente, SesionPublicaAgente, Sitio } from '../src/shared/api';

const t = textos.r19.editarIa;
const ID = '11111111-1111-4111-8111-111111111111';
const montados: { app: App; el: HTMLElement }[] = [];
/** Quien escucha los avisos del agente (fase, plan, pasos, borradores). */
let oyente: ((e: unknown) => void) | null = null;
beforeEach(() => localStorage.clear());
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  solicitudes.editarIa = null;
  document.body.replaceChildren();
});
const q = <T extends HTMLElement>(s: string): T | null => document.body.querySelector<T>(s);
const asentar = async (): Promise<void> => {
  for (let i = 0; i < 12; i++) await nextTick().then(() => new Promise((r) => setTimeout(r, 0)));
};

const cambio = (estado: 'pendiente' | 'aceptado' | 'rechazado' = 'pendiente'): CambioAgente => ({
  ruta: 'css/a.css',
  tipo: 'cambia',
  mas: 2,
  menos: 1,
  partes: [
    { tipo: 'igual', texto: '1\n2\n3\n4\n5\n6\n7\n8\n9\n' },
    { tipo: 'bloque', n: 0, quita: 'color: red;\n', pone: 'color: blue;\n', estado },
    { tipo: 'igual', texto: 'fin\n' },
    { tipo: 'bloque', n: 1, quita: '', pone: 'nueva\n', estado },
  ],
  pendientes: estado === 'pendiente' ? 2 : 0,
  aceptados: estado === 'aceptado' ? 2 : 0,
  ajeno: false,
});
const sesion = (c: CambioAgente): SesionPublicaAgente => ({
  id: ID,
  sitioId: 's1',
  creada: '2026-12-20T10:00:00Z',
  turnos: [
    {
      peticion: 'azul',
      respuesta: 'Listo',
      motor: 'qwen',
      fecha: '2026-12-20T10:00:00Z',
      pasos: [{ que: 'editar', detalle: 'css/a.css' }],
      archivos: ['css/a.css'],
      aMedias: false,
    },
  ],
  archivos: [c],
});
const LOCAL = {
  local: { disponible: false, modelo: null },
  ollama: 'apagado',
  lmstudio: 'apagado',
  proveedores: [],
  combos: [],
  locales: [],
};
const NUBE = {
  tipo: 'nube',
  id: 'p1',
  nombre: 'Nube',
  modelo: 'm',
  sale: true,
  nubeAceptada: false,
  utilizable: true,
  predeterminado: true,
};

function poner(extra: Record<string, unknown> = {}, sitios = ['s1', 's2'], estado?: object) {
  const agente = {
    asistentes: vi.fn(async () => [
      { id: 'codex', nombre: 'Codex', instalado: true },
      { id: 'claude-code', nombre: 'Claude Code', instalado: false },
    ]),
    archivos: vi.fn(async () => ['css/a.css', 'index.html']),
    sesiones: vi.fn(async () => []),
    sesion: vi.fn(async () => sesion(cambio())),
    borrarSesion: vi.fn(async () => undefined),
    proponer: vi.fn(async () => sesion(cambio())),
    detener: vi.fn(async () => undefined),
    decidir: vi.fn(async () => sesion(cambio('aceptado'))),
    decidirTodo: vi.fn(async () => ({ sesion: sesion(cambio('aceptado')), fallos: [] })),
    contenido: vi.fn(async (): Promise<string | null> => ''),
    editar: vi.fn(async () => sesion(cambio())),
    ...extra,
  };
  const chat = {
    estado: vi.fn(async () => ({ ...LOCAL, ...estado })),
    revisar: vi.fn(async () => []),
    aceptarNube: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    on: (canal: string, fn: (e: unknown) => void) => {
      if (canal === 'agente:evento') oyente = fn;
      return () => undefined;
    },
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
  useSitios(pinia).lista = sitios.map(
    (id) => ({ id, nombre: id, dominio: `${id}.test` }) as unknown as Sitio,
  );
  app.mount(el);
  montados.push({ app, el });
  return { agente, chat };
}
async function pedir(texto: string): Promise<void> {
  const a = q<HTMLTextAreaElement>('[data-testid="agente-texto"] textarea')!;
  a.value = texto;
  a.dispatchEvent(new Event('input', { bubbles: true }));
  await asentar();
  q('[data-testid="agente-enviar"]')!.click();
  await asentar();
}

describe('comparación en rojo y verde', () => {
  it('numera antes y después, pliega lo igual y marca solo lo distinto', () => {
    const [a, b, , d] = tramosDe(cambio());
    expect(a).toMatchObject({ tipo: 'igual', plegadas: 6, corte: 0 });
    expect(b!.lineas.map((l) => [l.clase, l.antes, l.despues])).toEqual([
      ['quita', 10, null],
      ['pone', null, 10],
    ]);
    const [l] = b!.lineas;
    expect(l!.texto.slice(...l!.marca!)).toBe('red');
    expect(d!.lineas).toEqual([{ clase: 'pone', antes: null, despues: 12, texto: 'nueva' }]);
  });
  it('dos líneas que no se parecen no llevan marca', () => {
    expect(tramoDistinto('hola mundo', 'xyz')).toBeNull();
  });
});

describe('Un «Solucionar» de Revisar proyecto', () => {
  const pedido = (extra: object = {}) => ({
    sitioId: 's2',
    texto: 'Corrija css/a.css:3',
    archivos: ['css/a.css', 'no/existe.php'],
    origen: { seccion: 'seguridad' as const, clave: 'inyeccion_sql', titulo: 'Inyección SQL' },
    enviar: true,
    ...extra,
  });

  it('elige el proyecto, adjunta el archivo exacto y empieza solo, sin escribir nada', async () => {
    solicitudes.editarIa = pedido();
    const { agente } = poner();
    await asentar();
    expect(agente.proponer).toHaveBeenCalledTimes(1);
    expect(agente.proponer).toHaveBeenCalledWith(
      expect.objectContaining({
        sitioId: 's2',
        sesionId: null,
        adjuntos: ['css/a.css'],
        origen: pedido().origen,
      }),
    );
    expect(agente.decidir).not.toHaveBeenCalled();
  });

  it('después ofrece volver a revisar en la misma pestaña', async () => {
    const s = sesion(cambio('aceptado'));
    s.turnos[0]!.origen = pedido().origen;
    solicitudes.editarIa = { sitioId: 's1', sesion: ID };
    const { agente } = poner({ sesion: vi.fn(async () => s) });
    await asentar();
    expect(agente.proponer).not.toHaveBeenCalled();
    expect(q('[data-origen]')!.textContent).toContain('Inyección SQL');
    q('[data-volver-revisar]')!.click();
    expect(solicitudes.proyecto).toEqual({ id: 's1', accion: 'revisar', seccion: 'seguridad' });
    solicitudes.proyecto = null;
  });

  it('un archivo con una clave escrita no se manda solo a la nube', async () => {
    localStorage.setItem('wc-editar-ia-quien', 'codex');
    solicitudes.editarIa = pedido({
      origen: { seccion: 'seguridad', clave: 'secreto_en_codigo', titulo: 'Secreto' },
    });
    const { agente } = poner();
    await asentar();
    expect(agente.proponer).not.toHaveBeenCalled();
    expect(q<HTMLTextAreaElement>('[data-testid="agente-texto"] textarea')!.value).toContain(
      'Corrija',
    );
  });

  it('del origen solo pasa lo conocido', () => {
    const base = {
      id: '22222222-2222-4222-8222-222222222222',
      sitioId: 's1',
      sesionId: null,
      texto: 'x',
      motor: { tipo: 'auto' },
      idioma: 'es',
    };
    expect(peticionAgente({ ...base, origen: pedido().origen }).origen).toEqual(pedido().origen);
    for (const origen of [
      { ...pedido().origen, seccion: 'otra' },
      { ...pedido().origen, mas: 1 },
      { ...pedido().origen, titulo: '' },
      'x',
    ])
      expect(() => peticionAgente({ ...base, origen })).toThrow();
  });
});

describe('Editar con IA', () => {
  it('propone, enseña el cambio y solo escribe lo que se acepta, por trozos o todo', async () => {
    const { agente } = poner();
    await asentar();
    await pedir('ponga el texto azul');
    expect(agente.proponer).toHaveBeenCalledWith(
      expect.objectContaining({ sitioId: 's1', sesionId: null, texto: 'ponga el texto azul' }),
    );
    expect(agente.decidir).not.toHaveBeenCalled();
    expect(q('[data-testid="cambio-archivo"]')!.textContent).toContain('color: blue;');
    q<HTMLButtonElement>('.decidir button')!.click();
    await asentar();
    expect(agente.decidir).toHaveBeenCalledWith(ID, 'css/a.css', 'aceptar', [0]);
    expect(q('.decidir-todo')!.textContent).toContain(t.deshacerTodo);
    expect(q('[data-testid="aceptar-todo"]')).toBeNull();
  });

  it('si falla al proponer, lo escrito vuelve a su sitio', async () => {
    poner({
      proponer: vi.fn(async () => {
        throw new Error('x');
      }),
    });
    await asentar();
    await pedir('algo largo que no quiero repetir');
    expect(q<HTMLTextAreaElement>('[data-testid="agente-texto"] textarea')!.value).toBe(
      'algo largo que no quiero repetir',
    );
  });

  it('con una IA de la nube no sale nada hasta que la persona lo acepta', async () => {
    localStorage.setItem(
      'wc-editar-ia-modelo',
      JSON.stringify({ tipo: 'proveedor', id: 'p1', modelo: null }),
    );
    const { agente } = poner({}, ['s1'], { proveedores: [NUBE] });
    await asentar();
    await pedir('hola');
    expect(agente.proponer).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain('Nube');
  });

  it('desde un proyecto abre ese proyecto, con lo pedido ya escrito', async () => {
    solicitudes.editarIa = { sitioId: 's2', texto: 'corrija esto' };
    const { agente } = poner();
    await asentar();
    expect(agente.archivos).toHaveBeenCalledWith('s2');
    expect(agente.archivos).not.toHaveBeenCalledWith('s1');
    expect(q<HTMLTextAreaElement>('[data-testid="agente-texto"] textarea')!.value).toBe(
      'corrija esto',
    );
    expect(solicitudes.editarIa).toBeNull();
  });

  it('mientras trabaja enseña la fase, el plan, cada paso y el archivo que va proponiendo', async () => {
    let terminar: (s: SesionPublicaAgente) => void = () => undefined;
    const { agente } = poner({
      proponer: vi.fn(
        (p: { id: string }) =>
          new Promise<SesionPublicaAgente>((r) => {
            terminar = r;
            idPeticion = p.id;
          }),
      ),
    });
    let idPeticion = '';
    await asentar();
    await pedir('ponga el texto azul');
    expect(agente.proponer).toHaveBeenCalled();
    const avisar = async (e: object): Promise<void> => {
      oyente!({ peticion: idPeticion, ...e });
      await asentar();
    };
    await avisar({ tipo: 'fase', fase: { fase: 'pensando' } });
    expect(q('[data-fase-agente]')!.textContent).toContain(t.fasePensando);
    await avisar({ tipo: 'plan', pasos: ['Cambiar el color', 'Añadir una línea'] });
    expect(q('.plan')!.textContent).toContain('Cambiar el color');
    await avisar({ tipo: 'paso', paso: { que: 'leer', detalle: 'css/a.css' } });
    await avisar({ tipo: 'fase', fase: { fase: 'editando', archivo: 'css/a.css' } });
    expect(q('[data-fase-agente]')!.textContent).toContain(t.faseEditando('css/a.css'));
    await avisar({ tipo: 'borrador', cambio: cambio() });
    const borrador = q('[data-testid="cambio-archivo"].borrador')!;
    expect(borrador.textContent).toContain(t.proponiendo);
    expect(borrador.textContent).toContain('color: blue;');
    // Un borrador solo se mira: ni se acepta ni se edita todavía.
    expect(borrador.querySelector('[data-editar-propuesta]')).toBeNull();
    expect(borrador.querySelector('.decidir')).toBeNull();
    terminar(sesion(cambio()));
    await asentar();
    expect(q('[data-fase-agente]')).toBeNull();
    expect(q('[data-testid="cambio-archivo"].borrador')).toBeNull();
    expect(q('[data-testid="cambio-archivo"]')).not.toBeNull();
  });

  it('si no propuso ningún archivo lo dice (los modelos pequeños dicen «ya está» sin hacerlo)', async () => {
    const sin = sesion(cambio());
    sin.turnos[0] = { ...sin.turnos[0]!, archivos: [], pasos: [] };
    sin.archivos = [];
    poner({ proponer: vi.fn(async () => sin) });
    await asentar();
    await pedir('pon un emoji');
    expect(q('[data-sin-propuesta]')!.textContent).toContain(t.sinPropuesta);
    expect(q('[data-sin-propuesta]')!.textContent).toContain(t.sinPropuestaPista);
  });

  it('lo rechazado no se queda tachado: se pliega y dice que el archivo quedó como estaba', async () => {
    poner({ proponer: vi.fn(async () => sesion(cambio('rechazado'))) });
    await asentar();
    await pedir('azul');
    const c = q('[data-testid="cambio-archivo"]')!;
    expect(c.classList.contains('descartado')).toBe(true);
    expect(c.querySelector<HTMLElement>('.codigo')!.style.display).toBe('none');
    expect(c.querySelector('.linea.pone')).toBeNull();
    expect(c.textContent).toContain(t.deshacer);
  });

  it('una propuesta se puede retocar a mano y lo escrito pasa a ser la propuesta', async () => {
    const { agente } = poner({
      contenido: vi.fn(async () => 'a { color: blue; }\n'),
      editar: vi.fn(async () => sesion(cambio())),
    });
    await asentar();
    await pedir('azul');
    q<HTMLButtonElement>('[data-editar-propuesta]')!.click();
    await asentar();
    expect(agente.contenido).toHaveBeenCalledWith(ID, 'css/a.css');
    expect(q('[data-testid="editor-propuesta"]')).not.toBeNull();
    q<HTMLButtonElement>('[data-guardar-propuesta]')!.click();
    await asentar();
    expect(agente.editar).toHaveBeenCalledWith(ID, 'css/a.css', 'a { color: blue; }\n');
    expect(q('[data-testid="editor-propuesta"]')).toBeNull();
  });

  it('lo que quedó por decidir se abre solo; sin proyectos se dice qué hacer', async () => {
    const { agente } = poner({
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
    });
    await asentar();
    expect(agente.sesion).toHaveBeenCalledWith(ID);
    expect(q('[data-testid="aceptar-todo"]')).not.toBeNull();
    montados.splice(0).forEach(({ app, el }) => (app.unmount(), el.remove()));
    poner({}, []);
    await asentar();
    expect(document.body.textContent).toContain(t.sinProyectos);
  });
});

describe('lo que llega de la ventana se comprueba', () => {
  const buena = {
    id: ID,
    sitioId: 's1',
    sesionId: null,
    texto: 'x',
    motor: { tipo: 'asistente', id: 'codex' },
    adjuntos: [],
    idioma: 'es',
  };
  it('admite una petición correcta y rechaza las demás', () => {
    expect(peticionAgente(buena)).toMatchObject({ motor: { tipo: 'asistente', id: 'codex' } });
    for (const mala of [
      null,
      { ...buena, extra: 1 },
      { ...buena, idioma: 'es; rm' },
      { ...buena, sesionId: '../../x' },
      { ...buena, motor: { tipo: 'asistente', id: 'cmd.exe' } },
      { ...buena, adjuntos: [1] },
      { ...buena, texto: 'x'.repeat(50_000) },
    ])
      expect(() => peticionAgente(mala)).toThrow();
  });
  it('sesión, decisión, trozos y hueco', () => {
    expect(() => idSesionAgente('../config.json')).toThrow();
    expect(() => decisionAgente('borrar')).toThrow();
    expect(() => bloquesAgente([-1])).toThrow();
    expect(bloquesAgente(undefined)).toBeUndefined();
    for (const x of [-1, NaN, Infinity, 1e9, '0'])
      expect(() => rectanguloVista({ x, y: 0, ancho: 1, alto: 1 })).toThrow();
  });
});
