import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  ALTO_PRESENTACION,
  ANCHO_PRESENTACION,
  CSP_PRESENTACION,
  DURACION_PRESENTACION_MS,
  DURACION_REDUCIDA_MS,
  TOPE_PRESENTACION_MS,
  fondoVentanaPrincipal,
  iniciarPresentacion,
  opcionesVentanaPresentacion,
  type VentanaPresentacion,
} from '../src/main/presentacion';

const leer = (rel: string): string => readFileSync(path.join(__dirname, '..', rel), 'utf8');

describe('opciones de la ventana de presentación', () => {
  const o = opcionesVentanaPresentacion();

  it('es transparente, sin marco, sin sombra y sin fondo blanco', () => {
    expect(o.transparent).toBe(true);
    expect(o.frame).toBe(false);
    expect(o.backgroundColor).toBe('#00000000');
    expect(o.hasShadow).toBe(false);
  });

  it('no roba el foco ni aparece en la barra de tareas y no se mueve ni cambia de tamaño', () => {
    expect(o.focusable).toBe(false);
    expect(o.skipTaskbar).toBe(true);
    expect(o.alwaysOnTop).toBe(true);
    expect(o.resizable).toBe(false);
    expect(o.movable).toBe(false);
    expect(o.minimizable).toBe(false);
    expect(o.maximizable).toBe(false);
    expect(o.fullscreenable).toBe(false);
    expect(o.show).toBe(false);
    expect(o.center).toBe(true);
  });

  it('tiene el tamaño del logo y no el de la aplicación', () => {
    expect(o.width).toBe(ANCHO_PRESENTACION);
    expect(o.height).toBe(ALTO_PRESENTACION);
    expect(o.width).toBeLessThan(400);
    expect(o.height).toBeLessThan(500);
  });

  it('sin Node, aislada y en sandbox, con sesión propia en memoria y sin preload', () => {
    const w = o.webPreferences;
    expect(w.nodeIntegration).toBe(false);
    expect(w.contextIsolation).toBe(true);
    expect(w.sandbox).toBe(true);
    expect(w.webSecurity).toBe(true);
    expect(w.partition.startsWith('persist:')).toBe(false);
    expect(w).not.toHaveProperty('preload');
  });
});

describe('fondo de la ventana principal', () => {
  it('sigue el tema para que no destelle en blanco ni en negro', () => {
    expect(fondoVentanaPrincipal(true)).toBe('#14151a');
    expect(fondoVentanaPrincipal(false)).toBe('#f5f6f8');
  });

  it('crearVentana lo usa', () => {
    const idx = leer('src/main/index.ts');
    expect(idx).toMatch(
      /backgroundColor:\s*fondoVentanaPrincipal\(nativeTheme\.shouldUseDarkColors\)/,
    );
  });
});

/** Ventana de presentación falsa y temporizadores controlados a mano. */
function montar(opciones: { activada?: boolean; humo?: boolean; reducida?: boolean } = {}) {
  const eventos: string[] = [];
  let alLista: (() => void) | null = null;
  let alSaltar: (() => void) | null = null;
  let alFallar: (() => void) | null = null;
  const ventana: VentanaPresentacion = {
    alLista: (f) => void (alLista = f),
    alSaltar: (f) => void (alSaltar = f),
    alFallar: (f) => void (alFallar = f),
    mostrarSinFoco: () => void eventos.push('mostrar-presentacion'),
    cerrar: () => void eventos.push('cerrar-presentacion'),
  };
  const crear = vi.fn(() => ventana);
  const pendientes: { ms: number; f: () => void; activo: boolean }[] = [];
  const programar = (f: () => void, ms: number): (() => void) => {
    const t = { ms, f, activo: true };
    pendientes.push(t);
    return () => void (t.activo = false);
  };
  const control = iniciarPresentacion({
    activada: opciones.activada ?? true,
    humo: opciones.humo ?? false,
    reducida: opciones.reducida ?? false,
    crear,
    mostrarPrincipal: () => void eventos.push('mostrar-principal'),
    programar,
  });
  /** Dispara los temporizadores que vencen a los `ms` indicados (los de ese plazo exacto). */
  const pasar = (ms: number): void => {
    for (const t of pendientes.filter((x) => x.activo && x.ms === ms)) {
      t.activo = false;
      t.f();
    }
  };
  return {
    eventos,
    crear,
    control,
    pasar,
    pendientes,
    lista: () => alLista?.(),
    saltar: () => alSaltar?.(),
    fallar: () => alFallar?.(),
  };
}

describe('iniciarPresentacion: orden de cierre y de mostrar la principal', () => {
  it('la animación dura 2,5 s (300 ms con movimiento reducido) y el tope es de 4 s', () => {
    expect(DURACION_PRESENTACION_MS).toBe(2500);
    expect(DURACION_REDUCIDA_MS).toBeLessThanOrEqual(300);
    expect(TOPE_PRESENTACION_MS).toBe(4000);
  });

  it('no muestra la principal hasta que la animación termina, aunque ya esté lista', () => {
    const m = montar();
    m.lista();
    m.control.principalLista();
    expect(m.eventos).toEqual(['mostrar-presentacion']);
    m.pasar(DURACION_PRESENTACION_MS);
    // Primero se muestra la principal y después se cierra la presentación (sin hueco con el escritorio).
    expect(m.eventos).toEqual(['mostrar-presentacion', 'mostrar-principal', 'cerrar-presentacion']);
  });

  it('si la animación termina antes de que la principal esté lista, espera a la principal', () => {
    const m = montar();
    m.lista();
    m.pasar(DURACION_PRESENTACION_MS);
    expect(m.eventos).toEqual(['mostrar-presentacion']);
    m.control.principalLista();
    expect(m.eventos).toEqual(['mostrar-presentacion', 'mostrar-principal', 'cerrar-presentacion']);
  });

  it('el tope de 4 s cierra la presentación aunque la principal no esté lista y la muestra cuando lo esté', () => {
    const m = montar();
    m.lista();
    m.pasar(TOPE_PRESENTACION_MS);
    expect(m.eventos).toEqual(['mostrar-presentacion', 'cerrar-presentacion']);
    m.control.principalLista();
    expect(m.eventos).toEqual(['mostrar-presentacion', 'cerrar-presentacion', 'mostrar-principal']);
  });

  it('el tope se arma al crear la ventana, aunque nunca llegue a mostrarse', () => {
    const m = montar();
    expect(m.pendientes.some((t) => t.ms === TOPE_PRESENTACION_MS && t.activo)).toBe(true);
    m.pasar(TOPE_PRESENTACION_MS);
    m.control.principalLista();
    expect(m.eventos).toEqual(['cerrar-presentacion', 'mostrar-principal']);
  });

  it('una carga lenta no corta la animación: al mostrarse la ventana el tope se arma de nuevo', () => {
    const m = montar();
    const topes = (): { activo: boolean }[] =>
      m.pendientes.filter((t) => t.ms === TOPE_PRESENTACION_MS);
    expect(topes().filter((t) => t.activo)).toHaveLength(1);
    // La página tarda: llega «lista» mucho después de crearse. El tope de la creación se retira y
    // empieza otro de 4 s desde ese momento.
    m.lista();
    expect(topes()).toHaveLength(2);
    expect(topes()[0]!.activo).toBe(false);
    expect(topes()[1]!.activo).toBe(true);
  });

  it('un clic (saltar) termina la animación en el acto', () => {
    const m = montar();
    m.lista();
    m.control.principalLista();
    m.saltar();
    expect(m.eventos).toEqual(['mostrar-presentacion', 'mostrar-principal', 'cerrar-presentacion']);
  });

  it('si la página no carga, se cierra y la principal sale sin esperar', () => {
    const m = montar();
    m.control.principalLista();
    m.fallar();
    // La ventana rota se cierra primero: no hay logo que mantener a la vista.
    expect(m.eventos).toEqual(['cerrar-presentacion', 'mostrar-principal']);
  });

  it('mostrar y cerrar ocurren una sola vez, pase lo que pase después', () => {
    const m = montar();
    m.lista();
    m.control.principalLista();
    m.pasar(DURACION_PRESENTACION_MS);
    m.pasar(TOPE_PRESENTACION_MS);
    m.saltar();
    m.fallar();
    m.control.principalLista();
    expect(m.eventos.filter((e) => e === 'mostrar-principal')).toHaveLength(1);
    expect(m.eventos.filter((e) => e === 'cerrar-presentacion')).toHaveLength(1);
  });

  it('con movimiento reducido la animación dura solo un fundido', () => {
    const m = montar({ reducida: true });
    m.lista();
    m.control.principalLista();
    m.pasar(DURACION_REDUCIDA_MS);
    expect(m.eventos).toEqual(['mostrar-presentacion', 'mostrar-principal', 'cerrar-presentacion']);
  });

  it('cancelar (cierre de la app) apaga los temporizadores y cierra sin mostrar la principal', () => {
    const m = montar();
    m.lista();
    m.control.cancelar();
    expect(m.pendientes.every((t) => !t.activo)).toBe(true);
    expect(m.eventos).toEqual(['mostrar-presentacion', 'cerrar-presentacion']);
  });
});

describe('ajuste «Animación de inicio» y prueba de humo', () => {
  it('con el ajuste desactivado no se crea la ventana y la principal sale de inmediato', () => {
    const m = montar({ activada: false });
    expect(m.crear).not.toHaveBeenCalled();
    m.control.principalLista();
    expect(m.eventos).toEqual(['mostrar-principal']);
    expect(m.pendientes).toHaveLength(0);
  });

  it('en la prueba de humo tampoco se crea', () => {
    const m = montar({ humo: true });
    expect(m.crear).not.toHaveBeenCalled();
    m.control.principalLista();
    expect(m.eventos).toEqual(['mostrar-principal']);
  });

  it('si crear la ventana falla, la aplicación arranca igual', () => {
    const eventos: string[] = [];
    const c = iniciarPresentacion({
      activada: true,
      humo: false,
      reducida: false,
      crear: () => {
        throw new Error('sin transparencia');
      },
      mostrarPrincipal: () => void eventos.push('mostrar-principal'),
    });
    c.principalLista();
    expect(eventos).toEqual(['mostrar-principal']);
  });

  it('index.ts lee el ajuste, respeta la prueba de humo y crea la ventana antes que la principal', () => {
    const idx = leer('src/main/index.ts');
    expect(idx).toMatch(/iniciarPresentacion\(/);
    expect(idx).toMatch(/activada:\s*animacionInicio/);
    expect(idx).toMatch(/humo:\s*esModoHumo\(process\.argv\)/);
    // «Efectos de animación» apagados en Windows: se respeta salvo que Ajustes pida animar igualmente.
    expect(idx).toMatch(/!animacionesForzadas\s*&&\s*systemPreferences\.getAnimationSettings\(\)/);
    expect(idx).toMatch(/forzada:\s*animacionesForzadas/);
    expect(idx).toMatch(/principalLista\(\)/);
    // La principal ya no se muestra sola: lo decide la presentación.
    const crear = idx.slice(
      idx.indexOf('function crearVentana'),
      idx.indexOf('function cerrarPorSistema'),
    );
    expect(crear).not.toMatch(/once\('ready-to-show', \(\) => v\.show\(\)\)/);
  });
});

describe('página de presentación', () => {
  it('su CSP es la de CSP_PRESENTACION: solo lo propio, sin scripts en línea ni remotos', () => {
    const html = leer('src/renderer/presentacion/index.html');
    const m = /http-equiv="Content-Security-Policy"\s+content="([^"]+)"/.exec(html);
    expect(m?.[1]).toBe(CSP_PRESENTACION);
    expect(CSP_PRESENTACION).toContain("script-src 'self'");
    expect(CSP_PRESENTACION).not.toMatch(/unsafe-eval|https?:|\*/);
    expect(CSP_PRESENTACION).toContain("object-src 'none'");
    expect(html).not.toMatch(/<script(?![^>]*\bsrc=)/);
    expect(html).not.toMatch(/\son\w+\s*=/);
  });

  it('html y body son transparentes y la página no tiene scroll', () => {
    const css = leer('src/renderer/presentacion/presentacion.css');
    expect(css).toMatch(/html,\s*body\s*\{[^}]*background:\s*transparent/);
    expect(css).toMatch(/overflow:\s*hidden/);
  });

  it('se compila como una página más del renderer', () => {
    expect(leer('electron.vite.config.ts')).toMatch(
      /presentacion:\s*resolve\(__dirname,\s*'src\/renderer\/presentacion\/index\.html'\)/,
    );
  });

  it('el clic avisa al proceso principal con el título de la página (sin preload ni IPC)', () => {
    const js = leer('src/renderer/presentacion/main.ts');
    expect(js).toContain('TITULO_SALTAR');
    expect(js).toMatch(/document\.title\s*=\s*TITULO_SALTAR/);
    expect(js).not.toMatch(/require\(|ipcRenderer|electron/);
  });

  it('la capa de Vue de la animación ya no existe en la ventana principal', () => {
    expect(leer('src/renderer/App.vue')).not.toMatch(/AnimacionInicio/);
  });
});

describe('prueba de humo', () => {
  it('esModoHumo se activa solo con --wolfcore-humo', async () => {
    const { esModoHumo } = await import('../src/main/carpetaHumo');
    expect(esModoHumo(['electron', '.', '--wolfcore-humo'])).toBe(true);
    expect(esModoHumo(['electron', '.'])).toBe(false);
  });
});
