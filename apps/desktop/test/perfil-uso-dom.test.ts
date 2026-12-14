// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  MODULOS_ESENCIALES,
  MODULOS_OPCIONALES,
  NIVEL_HERRAMIENTA,
  PERFILES_USO,
  herramientasOcultasDe,
} from '@pel/core';
import { NNotificationProvider } from 'naive-ui';
import { createPinia, setActivePinia, type Pinia } from 'pinia';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CasillasPerfilUso from '../src/renderer/componentes/CasillasPerfilUso.vue';
import SelectorPerfilUso from '../src/renderer/componentes/SelectorPerfilUso.vue';
import { cambiarIdioma, diccionarios } from '../src/renderer/i18n';
import { SECCIONES_NAV } from '../src/renderer/navegacion';
import { usePreferencias } from '../src/renderer/stores/preferencias';
import { TARJETAS } from '../src/renderer/utilidades/herramientasSecciones';
import { IDIOMAS } from '../src/shared/idiomas';

/**
 * Perfiles de uso (P5) en la ventana, con un puente FALSO: el almacén de preferencias, las
 * tarjetas de perfil, las casillas y los textos. Todo se guarda por `preferencias.guardar`.
 */
const es = diccionarios.es.p5;
const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

type Prefs = Record<string, unknown>;
let guardadas: Prefs;
let guardar: ReturnType<typeof vi.fn>;
let pinia: Pinia;
const montados: { app: App; el: HTMLElement }[] = [];

function puente(inicial: Prefs): void {
  guardadas = { tema: 'sistema', idioma: 'es', acento: null, asistenteVisto: true, ...inicial };
  guardar = vi.fn(async (c: Prefs) => {
    guardadas = { ...guardadas, ...c };
    return { ...guardadas };
  });
  const api = {
    preferencias: { leer: vi.fn(async () => ({ ...guardadas })), guardar },
    on: vi.fn(() => () => undefined),
  };
  vi.stubGlobal('window', Object.assign(globalThis.window, { entorno: api }));
}

beforeEach(() => {
  cambiarIdioma('es');
  pinia = createPinia();
  setActivePinia(pinia);
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  vi.unstubAllGlobals();
});

async function montar(componente: Component, props: Prefs = {}): Promise<HTMLElement> {
  await usePreferencias().cargar();
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () => h(NNotificationProvider, null, () => h(componente, props)),
  });
  app.use(pinia);
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return el;
}
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 4; i++) await nextTick();
};

describe('clasificación', () => {
  it('toda herramienta clasificada es una tarjeta real de Herramientas', () => {
    for (const id of Object.keys(NIVEL_HERRAMIENTA)) expect(TARJETAS, id).toContain(id);
  });

  it('los módulos del perfil son exactamente las secciones del menú', () => {
    expect([...MODULOS_ESENCIALES, ...MODULOS_OPCIONALES].sort()).toEqual(
      [...SECCIONES_NAV].sort(),
    );
  });

  it('Novato conserva al menos la mitad de las tarjetas y Experto todas', () => {
    const ocultasNovato = herramientasOcultasDe('novato').length;
    expect(TARJETAS.length - ocultasNovato).toBeGreaterThanOrEqual(TARJETAS.length / 2);
    expect(herramientasOcultasDe('experto')).toEqual([]);
  });
});

describe('almacén de preferencias', () => {
  it('sin perfil guardado (o antes de cargar) se ve todo: Experto', async () => {
    puente({});
    const p = usePreferencias();
    expect(p.perfilUso).toBe('experto');
    await p.cargar();
    expect(p.perfilUso).toBe('experto');
    expect(p.moduloVisible('contenedores')).toBe(true);
    expect(p.herramientaVisible('wsl')).toBe(true);
  });

  it('Novato oculta módulos y tarjetas, nunca lo esencial', async () => {
    puente({ perfilUso: 'novato' });
    const p = usePreferencias();
    await p.cargar();
    expect(p.moduloVisible('tuneles')).toBe(false);
    expect(p.herramientaVisible('regex')).toBe(false);
    expect(p.herramientaVisible('json')).toBe(true);
    for (const m of MODULOS_ESENCIALES) expect(p.moduloVisible(m), m).toBe(true);
  });

  it('elegir un perfil fijo guarda solo el perfil; Personalizado parte de lo que se veía', async () => {
    puente({ perfilUso: 'experto' });
    const p = usePreferencias();
    await p.cargar();
    await p.cambiarPerfilUso('novato');
    expect(guardar).toHaveBeenLastCalledWith({ perfilUso: 'novato' });
    await p.cambiarPerfilUso('personalizado');
    expect(guardar).toHaveBeenLastCalledWith({
      perfilUso: 'personalizado',
      perfilUsoBase: 'novato',
      modulosOcultos: ['tuneles', 'telegram', 'contenedores', 'depuracion', 'registros'],
      herramientasOcultas: herramientasOcultasDe('novato'),
    });
    expect(p.moduloVisible('tuneles')).toBe(false);
    expect(p.perfilModificado).toBe(false);
  });

  it('mostrar algo oculto pasa a Personalizado, y Restablecer vuelve al perfil de partida', async () => {
    puente({ perfilUso: 'intermedio' });
    const p = usePreferencias();
    await p.cargar();
    await p.cambiarVisibilidad('herramienta', 'wsl', true);
    expect(p.perfilUso).toBe('personalizado');
    expect(p.perfilUsoBase).toBe('intermedio');
    expect(p.herramientaVisible('wsl')).toBe(true);
    expect(p.herramientaVisible('windowsSandbox')).toBe(false);
    expect(p.perfilModificado).toBe(true);
    await p.cambiarVisibilidad('modulo', 'servicios', false);
    expect(p.moduloVisible('servicios')).toBe(true);
    await p.restablecerPerfilUso();
    expect(p.perfilUso).toBe('intermedio');
    expect(p.herramientaVisible('wsl')).toBe(false);
    expect(guardadas['herramientasOcultas']).toEqual([]);
  });

  it('si guardar falla, el perfil vuelve al anterior', async () => {
    puente({ perfilUso: 'intermedio' });
    const p = usePreferencias();
    await p.cargar();
    guardar.mockRejectedValueOnce(new Error('disco lleno'));
    await expect(p.cambiarPerfilUso('novato')).rejects.toThrow('disco lleno');
    expect(p.perfilUso).toBe('intermedio');
  });
});

describe('tarjetas de perfil y casillas en un DOM real', () => {
  it('cuatro tarjetas con nombre y una línea; la elegida va marcada y un clic la cambia', async () => {
    puente({ perfilUso: 'intermedio' });
    const el = await montar(SelectorPerfilUso);
    const tarjetas = [...el.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
    expect(tarjetas.map((b) => b.dataset['perfil'])).toEqual([...PERFILES_USO]);
    for (const b of tarjetas) {
      const id = b.dataset['perfil'] as keyof typeof es.perfiles;
      expect(b.textContent).toContain(es.perfiles[id].nombre);
      expect(b.textContent).toContain(es.perfiles[id].texto);
    }
    const marcada = (): string | undefined =>
      el.querySelector<HTMLElement>('[aria-checked="true"]')?.dataset['perfil'];
    expect(marcada()).toBe('intermedio');
    el.querySelector<HTMLButtonElement>('[data-perfil="novato"]')!.click();
    await esperar();
    expect(guardar).toHaveBeenCalledWith({ perfilUso: 'novato' });
    expect(marcada()).toBe('novato');
  });

  it('las casillas reflejan el perfil; desmarcar una pasa a Personalizado y aparece Restablecer', async () => {
    puente({ perfilUso: 'experto' });
    const el = await montar(CasillasPerfilUso);
    expect(el.querySelectorAll('[data-modulo]')).toHaveLength(MODULOS_OPCIONALES.length);
    expect(el.querySelectorAll('[data-tarjeta]')).toHaveLength(TARJETAS.length);
    const esenciales = el.querySelector('[data-esenciales]')!.textContent!;
    for (const m of ['Inicio', 'Proyectos', 'Servicios', 'Ajustes'])
      expect(esenciales).toContain(m);
    expect(el.querySelector('[data-restablecer-perfil]')).toBeNull();
    const correo = el.querySelector<HTMLElement>('[data-modulo="correo"]')!;
    expect(correo.getAttribute('aria-checked')).toBe('true');
    correo.click();
    await esperar();
    expect(usePreferencias().perfilUso).toBe('personalizado');
    expect(usePreferencias().moduloVisible('correo')).toBe(false);
    expect(correo.getAttribute('aria-checked')).toBe('false');
    const restablecer = el.querySelector<HTMLButtonElement>('[data-restablecer-perfil]')!;
    expect(restablecer.textContent).toContain(es.restablecer);
    restablecer.click();
    await esperar();
    expect(usePreferencias().perfilUso).toBe('experto');
    expect(el.querySelector('[data-restablecer-perfil]')).toBeNull();
  });

  it('desde Herramientas solo salen las tarjetas', async () => {
    puente({ perfilUso: 'novato' });
    const el = await montar(CasillasPerfilUso, { solo: 'herramientas' });
    expect(el.querySelectorAll('[data-modulo]')).toHaveLength(0);
    expect(el.querySelector('[data-tarjeta="regex"]')!.getAttribute('aria-checked')).toBe('false');
    expect(el.querySelector('[data-tarjeta="json"]')!.getAttribute('aria-checked')).toBe('true');
  });
});

describe('dónde se elige y la paleta', () => {
  it('el asistente de primeros pasos pregunta el perfil en la bienvenida', () => {
    const asistente = fuente('componentes', 'AsistentePrimerosPasos.vue');
    expect(asistente).toContain('<SelectorPerfilUso />');
    expect(asistente).toContain('textos.p5.pregunta');
    expect(asistente.indexOf('data-perfil-uso')).toBeLessThan(
      asistente.indexOf('data-paso="empezar"'),
    );
  });

  it('Ajustes tiene la sección y Herramientas la acción y el filtro', () => {
    expect(fuente('componentes', 'SeccionPerfilUso.vue')).toContain('id="ajustes-perfilUso"');
    const herramientas = fuente('vistas', 'Herramientas.vue');
    expect(herramientas).toContain('t5.mostrarOcultar');
    expect(herramientas).toContain('preferencias.herramientaVisible(c)');
    expect(herramientas).toContain('<CasillasPerfilUso solo="herramientas" />');
  });

  it('la paleta marca lo oculto y ofrece mostrarlo, sin dejar de llevar a ello', () => {
    const paleta = fuente('componentes', 'PaletaComandos.vue');
    expect(paleta).toContain('t5.ocultoEnPerfil');
    expect(paleta).toContain('t5.mostrarEnMenu(');
    expect(paleta).toContain('t5.mostrarEnHerramientas(');
    expect(paleta).toContain('for (const k of SECCIONES_NAV)');
    expect(paleta).toContain('Object.entries(textos.herramientas.lista)');
  });

  it('el menú lateral sale del perfil', () => {
    expect(fuente('componentes', 'Marco.vue')).toContain(
      'gruposVisibles(preferencias.modulosVisibles)',
    );
  });
});

describe('textos', () => {
  it('los 16 idiomas completos traen P5 propio, con la forma del español', () => {
    const completos = IDIOMAS.filter((i) => !i.parcial).map((i) => i.id);
    expect(completos).toHaveLength(16);
    for (const id of completos) {
      const d = (diccionarios as Record<string, typeof diccionarios.es>)[id]!.p5;
      expect(d.titulo.length, id).toBeGreaterThan(0);
      expect(d.titulo.length, id).toBeLessThanOrEqual(28);
      for (const p of PERFILES_USO) {
        expect(d.perfiles[p].nombre, `${id} ${p}`).toBeTruthy();
        expect(d.perfiles[p].texto, `${id} ${p}`).toBeTruthy();
      }
      expect(d.ocultasEnPerfil(3), id).toContain('3');
      expect(d.mostrarEnMenu('X'), id).toContain('X');
      expect(d.mostrarEnHerramientas('X'), id).toContain('X');
      expect(d.restablecerAyuda('Y'), id).toContain('Y');
      expect(d.resumen(7, 21), id).toMatch(/7.*21/);
      if (id !== 'es' && id !== 'pt') expect(d.descripcion, id).not.toBe(es.descripcion);
    }
  });

  it('el español trata de usted', () => {
    const todo = ` ${JSON.stringify(es)} ${Object.values(es.perfiles)
      .map((p) => p.texto)
      .join(' ')} `.toLowerCase();
    for (const tuteo of [' tú ', ' tu ', ' tus ', 'puedes', 'elige ', 'quieres', 'decides']) {
      expect(todo, tuteo).not.toContain(tuteo);
    }
    expect(es.notaPersonalizar).toContain('su perfil');
  });
});
