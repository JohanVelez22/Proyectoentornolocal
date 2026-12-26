// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createPinia, setActivePinia, type Pinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PestanaHabilidades from '../src/renderer/componentes/PestanaHabilidades.vue';
import PestanaReglas from '../src/renderer/componentes/PestanaReglas.vue';
import SeccionLmStudio from '../src/renderer/componentes/SeccionLmStudio.vue';
import { diccionarios } from '../src/renderer/i18n';
import { useSitios } from '../src/renderer/stores/sitios';

/**
 * Ronda IA en la ventana, con el puente simulado (sin núcleo, sin red y sin LM Studio real):
 * LM Studio como proveedor local de solo lectura y la pestaña Reglas con su estado y sus botones.
 */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
});

const esperar = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
};

async function montar(
  componente: Component,
  ia: Record<string, unknown>,
  antes?: (p: Pinia) => void,
): Promise<HTMLElement> {
  (window as unknown as { entorno: unknown }).entorno = { ia, on: () => () => undefined };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:p(.*)*', component: { render: () => null } }],
  });
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(componente))),
      ),
  });
  const pinia = createPinia();
  app.use(pinia);
  setActivePinia(pinia);
  antes?.(pinia);
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return el;
}

const q = (el: HTMLElement, id: string): HTMLElement | null =>
  el.querySelector(`[data-testid="${id}"]`);
const tl = diccionarios.es.lmStudio;
const tr = diccionarios.es.reglasIa;

describe('LM Studio en Modelos locales', () => {
  it('detectado: lista sus modelos y «Usar en combos» lo añade como proveedor local', async () => {
    const ia = {
      lmStudioEstado: vi.fn(async () => ({
        estado: 'encendido',
        puerto: 1234,
        modelos: [
          {
            modelo: 'qwen2.5-7b-instruct',
            embedding: false,
            capacidades: ['herramientas'],
            estimadas: [],
            detalle: null,
          },
          {
            modelo: 'text-embedding-nomic-embed-text-v1.5',
            embedding: true,
            capacidades: ['embeddings'],
            estimadas: ['embeddings'],
            detalle: null,
          },
        ],
      })),
      lmStudioProveedor: vi.fn(async () => ({ id: 'lmstudio', creado: true })),
      proveedores: vi.fn(async () => []),
    };
    const el = await montar(SeccionLmStudio, ia);
    const s = q(el, 'ia-lmstudio')!;
    expect(q(el, 'ia-lmstudio-estado')!.textContent).toContain(diccionarios.es.estado.encendido);
    expect(s.textContent).toContain('qwen2.5-7b-instruct');
    // Las mismas etiquetas que en Ollama: el emoji, con su nombre en la ayuda (25-dic).
    const capacidades = diccionarios.es.capacidadesModelo.nombres;
    const ayuda = (c: string): string =>
      s.querySelector(`[data-capacidad="${c}"]`)?.getAttribute('aria-label') ?? '';
    expect(ayuda('herramientas')).toContain(capacidades.herramientas);
    expect(ayuda('embeddings')).toContain(capacidades.embeddings);
    expect(s.textContent).toContain(tl.local);
    expect(s.textContent).toContain(tl.soloLectura);
    // Solo lectura: ni descargar ni borrar modelos de LM Studio.
    expect(s.textContent).not.toMatch(/Descargar|Borrar/);
    (q(el, 'ia-lmstudio-combos') as HTMLButtonElement).click();
    await esperar();
    expect(ia.lmStudioProveedor).toHaveBeenCalledTimes(1);
    expect(s.textContent).toContain(tl.irACombos);
  });

  it('no detectado: explica cómo encender su servidor y no ofrece combos', async () => {
    const ia = {
      lmStudioEstado: vi.fn(async () => ({
        estado: 'apagado',
        puerto: 1234,
        modelos: [],
        instalado: true,
      })),
      lmStudioProveedor: vi.fn(),
    };
    const el = await montar(SeccionLmStudio, ia);
    expect(q(el, 'ia-lmstudio-estado')!.textContent).toContain(diccionarios.es.estado.apagado);
    expect(q(el, 'ia-lmstudio-apagado')!.textContent).toContain('1234');
    expect(q(el, 'ia-lmstudio-combos')).toBeNull();
    expect(ia.lmStudioProveedor).not.toHaveBeenCalled();
  });
});

describe('Reglas de IA', () => {
  const sitio = {
    id: 'tienda',
    nombre: 'Tienda',
    dominio: 'tienda.test',
    carpeta: 'C:\\p\\tienda',
    tipo: 'laravel',
  };
  const estados = (agents: Record<string, unknown>) =>
    [
      'AGENTS.md',
      'CLAUDE.md',
      'GEMINI.md',
      '.cursorrules',
      '.windsurfrules',
      '.github/copilot-instructions.md',
      '.cursor/rules/wolfcore.mdc',
    ].map((archivo) =>
      archivo === 'AGENTS.md'
        ? { archivo, existe: true, bytes: 2048, bloque: 'no', alDia: null, ...agents }
        : { archivo, existe: false, bytes: 0, bloque: 'no', alDia: null },
    );
  const conSitio = (): void => {
    useSitios().lista = [sitio as never];
  };

  it('explica qué hace y, sin reglas, ofrece «Añadir reglas de WolfCore» con vista previa', async () => {
    const ia = {
      reglasEstado: vi.fn(async () => estados({})),
      reglasVistaPrevia: vi.fn(async () => ({
        archivo: 'AGENTS.md',
        accion: 'agregar',
        sinCambios: false,
        lineas: [{ tipo: 'mas', texto: '<!-- >>> WolfCore Dev reglas -->' }],
        huella: 'a'.repeat(64),
      })),
    };
    const el = await montar(PestanaReglas, ia, conSitio);
    expect(el.querySelector('[data-explicacion]')!.textContent).toBe(tr.explicacion);
    const estado = el.querySelector('[data-estado-reglas]')!;
    expect(estado.getAttribute('data-clave')).toBe('sin');
    expect(estado.textContent).toContain(tr.estados.sin);
    const poner = el.querySelector('[data-poner]') as HTMLButtonElement;
    expect(poner.textContent).toContain(tr.anadir);
    // Sin bloque no hay nada que quitar.
    expect(el.querySelector('[data-quitar]')).toBeNull();
    poner.click();
    await esperar();
    expect(ia.reglasVistaPrevia).toHaveBeenCalledWith('tienda', 'AGENTS.md', 'es', 'poner');
    expect(el.querySelector('[data-vista-reglas]')).toBeTruthy();
    // Nada se escribe sin la confirmación del aviso.
    expect(el.textContent).not.toContain('reglasEscribir');
  });

  it('con un bloque antiguo dice «Hay una versión nueva» (naranja) y ofrece actualizar o quitar', async () => {
    const ia = { reglasEstado: vi.fn(async () => estados({ bloque: 'si', alDia: null })) };
    const el = await montar(PestanaReglas, ia, conSitio);
    const estado = el.querySelector('[data-estado-reglas]')!;
    expect(estado.getAttribute('data-clave')).toBe('nueva');
    expect(estado.querySelector('[data-nivel]')!.getAttribute('data-nivel')).toBe('media');
    expect(el.querySelector('[data-poner]')!.textContent).toContain(tr.actualizar);
    expect(el.querySelector('[data-quitar]')!.textContent).toContain(tr.quitar);
  });

  it('al día (verde) no enseña «Actualizar» en el mismo idioma: no habría nada que cambiar', async () => {
    const ia = { reglasEstado: vi.fn(async () => estados({ bloque: 'si', alDia: 'es' })) };
    const el = await montar(PestanaReglas, ia, conSitio);
    const estado = el.querySelector('[data-estado-reglas]')!;
    expect(estado.getAttribute('data-clave')).toBe('alDia');
    expect(estado.querySelector('[data-nivel]')!.getAttribute('data-nivel')).toBe('alta');
    expect(el.querySelector('[data-poner]')).toBeNull();
    expect(el.textContent).toContain(tr.ayudaAlDia);
  });

  it('el texto se edita ahí mismo, sin marcas; tocar las reglas de WolfCore avisa y las hace suyas', async () => {
    const bloque =
      '# Mío\n<!-- >>> WolfCore Dev reglas v3 es -->\nregla uno\nregla dos\n<!-- <<< WolfCore Dev reglas -->\nfinal\n';
    const ia = {
      reglasEstado: vi.fn(async () => estados({ bloque: 'si', alDia: 'es' })),
      reglasLeer: vi.fn(async () => ({ texto: bloque, baseHuella: 'b' })),
      reglasEdicionVistaPrevia: vi.fn(async () => ({
        archivo: 'AGENTS.md',
        accion: 'actualizar',
        sinCambios: false,
        lineas: [],
        huella: 'h',
      })),
    };
    const el = await montar(PestanaReglas, ia, conSitio);
    const area = el.querySelector('[data-editor] textarea') as HTMLTextAreaElement;
    expect(area.value).toBe('# Mío\nregla uno\nregla dos\nfinal\n');
    // Sin cambios no hay nada que guardar, y «Volver a leer» sigue a mano.
    expect(el.querySelector('[data-ver-cambios]')).toBeNull();
    expect((el.querySelector('[data-releer]') as HTMLButtonElement).disabled).toBe(false);
    const escribir = async (v: string): Promise<void> => {
      area.value = v;
      area.dispatchEvent(new Event('input'));
      await esperar();
    };
    // Cambiar solo lo propio conserva las marcas.
    await escribir('# Otro\nregla uno\nregla dos\nfinal\n');
    expect(el.querySelector('[data-se-hace-suyo]')).toBeNull();
    (el.querySelector('[data-ver-cambios]') as HTMLButtonElement).click();
    await esperar();
    expect(ia.reglasEdicionVistaPrevia).toHaveBeenLastCalledWith(
      'tienda',
      'AGENTS.md',
      bloque.replace('# Mío', '# Otro'),
    );
    // Cambiar una regla de WolfCore: aviso y texto sin marcas.
    await escribir('# Otro\nregla cambiada\nregla dos\nfinal\n');
    expect(el.querySelector('[data-se-hace-suyo]')).toBeTruthy();
    (el.querySelector('[data-ver-cambios]') as HTMLButtonElement).click();
    await esperar();
    expect(ia.reglasEdicionVistaPrevia).toHaveBeenLastCalledWith(
      'tienda',
      'AGENTS.md',
      '# Otro\nregla cambiada\nregla dos\nfinal\n',
    );
    // La ficha del proyecto se añade delante, con lo que WolfCore ya sabe.
    (el.querySelector('[data-ficha]') as HTMLButtonElement).click();
    await esperar();
    expect(area.value).toContain('tienda.test');
    expect(area.value).toContain('regla cambiada');
  });
});

describe('Habilidades de la IA', () => {
  const lista = [
    {
      id: 'wc-programar',
      nombre: 'Programar',
      descripcion: 'x',
      texto: 'Entrega el archivo completo.',
      activa: true,
      siempre: false,
      incluida: true,
    },
    {
      id: 'h-1',
      nombre: 'Tono de la marca',
      descripcion: 'Anuncios',
      texto: 'Cercano.',
      activa: false,
      siempre: false,
      incluida: false,
    },
  ];
  const estado = { contexto: 'Uso Laravel', lista };

  it('lista, importa un SKILL.md para revisarlo y guarda el contexto', async () => {
    const ia = {
      extensiones: vi.fn(async () => ({ encendidos: false, ganchos: [], complementos: [] })),
      habilidades: vi.fn(async () => estado),
      habilidadGuardar: vi.fn(async () => estado),
      habilidadActivar: vi.fn(async () => estado),
      contextoGuardar: vi.fn(async (c: string) => ({ ...estado, contexto: c })),
    };
    const el = await montar(PestanaHabilidades, ia);
    const filas = [...el.querySelectorAll('li')];
    expect(filas).toHaveLength(2);
    // Las de la app se copian; solo las propias se editan o se borran.
    expect(filas[0]!.querySelector('[data-borrar]')).toBeNull();
    expect(filas[1]!.querySelector('[data-editar]')).toBeTruthy();
    (filas[1]!.querySelector('.n-switch') as HTMLElement).click();
    await esperar();
    expect(ia.habilidadActivar).toHaveBeenCalledWith('h-1', true);

    const entrada = el.querySelector('[data-archivo]') as HTMLInputElement;
    const md =
      '---\nname: revisar-pr\ndescription: Al revisar cambios\n---\nMira primero las pruebas.';
    Object.defineProperty(entrada, 'files', { value: [new File([md], 'SKILL.md')] });
    entrada.dispatchEvent(new Event('change'));
    await esperar();
    await esperar();
    // Importar no guarda: primero se revisa.
    expect(ia.habilidadGuardar).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain(diccionarios.es.r21.habilidades.importada);
    (document.body.querySelector('[data-guardar]') as HTMLButtonElement).click();
    await esperar();
    expect(ia.habilidadGuardar).toHaveBeenCalledWith({
      nombre: 'revisar-pr',
      descripcion: 'Al revisar cambios',
      texto: 'Mira primero las pruebas.',
      siempre: false,
    });

    const c = el.querySelector('[data-contexto] textarea') as HTMLTextAreaElement;
    expect(c.value).toBe('Uso Laravel');
    expect(el.querySelector('[data-guardar-contexto]')).toBeNull();
    c.value = 'Uso Laravel y Vue';
    c.dispatchEvent(new Event('input'));
    await esperar();
    (el.querySelector('[data-guardar-contexto]') as HTMLButtonElement).click();
    await esperar();
    expect(ia.contextoGuardar).toHaveBeenCalledWith('Uso Laravel y Vue');
  });
});

describe('Combos y sugerencias', () => {
  const fuente = (...p: string[]): string =>
    readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

  it('la tarjeta de combos usa todo el ancho de la vista (sin tope de 960 px)', () => {
    const c = fuente('componentes', 'PestanaCombos.vue');
    expect(c).not.toMatch(/max-width:\s*960px/);
    expect(c).toMatch(/\.combos \{\s*width: 100%;/);
  });

  it('las tarjetas de modelos muestran capacidades, tamaño, RAM y «Instalado» y reemplazan a las sugerencias', () => {
    const v = fuente('vistas', 'Ia.vue');
    const t = fuente('componentes', 'TarjetaModelo.vue');
    expect(v).toContain('<ExploradorModelos');
    expect(v).not.toContain('ia-sugerencias');
    expect(v).not.toContain('ia-coincidencias');
    expect(v).toContain('<SeccionLmStudio');
    expect(t).toContain('ts.datos(');
    expect(t).toContain('textos.capacidadesModelo.nombres[c]');
    expect(t).toMatch(/v-else-if="instalado"[\s\S]*?ts\.instalado/);
  });

  it('los textos nuevos existen en los 16 idiomas', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const x = d as unknown as Record<string, Record<string, unknown>>;
      for (const ns of ['insigniaCalidad', 'vocesTts', 'sugerenciasIa', 'lmStudio', 'reglasIa']) {
        expect(x[ns], `${id}.${ns}`).toBeTruthy();
      }
      expect((x['lmStudio']!['modelos'] as (n: number) => string)(3), id).toContain('3');
      expect(
        (x['sugerenciasIa']!['datos'] as (a: string, b: string) => string)('5 GB', '8 GB'),
        id,
      ).toMatch(/5 GB[\s\S]*8 GB/);
    }
  });
});
