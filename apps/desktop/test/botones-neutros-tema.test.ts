import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { IDS_TEMAS } from '@pel/core';
import { describe, expect, it } from 'vitest';
import {
  botonesNeutros,
  colorSalida,
  contraste,
  resolverTema,
  temaDe,
  variablesDe,
} from '../src/renderer/tema';
import { aHsl } from '../src/renderer/utilidades/colores';

/**
 * Los botones de salida (Cancelar, Cerrar, Volver…) llevan su propio color, nunca el acento ni gris
 * (23-dic: primero se confundían con «Guardar»; luego, en gris, el usuario pidió «un color afín a su
 * función»). La guía: docs/convencion-botones.md («Salida»).
 */
const distancia = (a: number, b: number): number => {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
};

describe('botones de salida con su propio color', () => {
  it.each(IDS_TEMAS)('%s: color propio, legible y lejos del acento', (id) => {
    const r = resolverTema(id, null);
    const salida = colorSalida(r);
    const n = botonesNeutros(r);
    // En REPOSO, no solo al hover: el texto (y por tanto el borde `currentColor`) del botón default
    // ya es rojo. Antes solo se fijaba `textColorGhost`/hover y el Cancelar default (negativeText de
    // dialog.warning/error) salía neutro en reposo (29-dic, QA).
    expect(n.textColor).toBe(salida);
    expect(n.textColorGhost).toBe(salida);
    for (const e of ['Hover', 'Pressed', 'Focus']) {
      expect(n[`textColor${e}`]).toBe(salida);
      expect(n[`textColorGhost${e}`]).toBe(salida);
      expect(n[`border${e}`]).not.toContain(r.primario);
    }
    expect(salida).not.toBe(r.primario);
    expect(
      contraste(salida, r.oscuro ? r.tarjeta.slice(0, 7) : r.tarjeta.slice(0, 7)),
    ).toBeGreaterThan(3);
    const [hs, ss] = aHsl(salida);
    expect(ss).toBeGreaterThan(0.2); // no es gris
    // «Cancelar/Cerrar» va en el rojo de error del tema (el mismo que las destructivas en contorno),
    // no en el acento: se distinguen por icono, verbo y posición, no por color (29-dic).
    const [he] = aHsl(r.textoEstado.error);
    expect(distancia(hs, he)).toBeLessThanOrEqual(12);
  });

  it('el tema de Naive los incluye en Button', () => {
    const tema = temaDe(IDS_TEMAS[0]!, null);
    const r = resolverTema(IDS_TEMAS[0]!, null);
    expect(tema.Button?.textColorGhostHover).toBe(colorSalida(r));
  });
});

/** Accesos de cada proyecto, memoria y disco: nunca el color de salida (25-dic, pedido del usuario). */
describe('botones sin relleno con tipo (Detener, Registros…)', () => {
  it.each(IDS_TEMAS)('%s: color vivo del tipo, legible, nunca el tinte del relleno', (id) => {
    const r = resolverTema(id, null);
    const v = variablesDe(r);
    const b = temaDe(id, null).Button as Record<string, string>;
    expect(b['colorQuaternary']).toBe('var(--wc-sin-relleno)');
    const base = r.tarjeta.startsWith('#') ? r.tarjeta : r.oscuro ? '#171a2a' : '#fcfcfd';
    for (const t of ['Primary', 'Info', 'Success', 'Warning', 'Error']) {
      const c = v[`--wc-vivo-${t.toLowerCase()}`]!;
      expect(c).not.toBe(b[`color${t}`]);
      expect(contraste(c, base)).toBeGreaterThanOrEqual(4.4);
    }
  });

  it('la barra superior usa el mismo cuadro con borde en sus cuatro accesos', () => {
    for (const n of ['BotonMemoria', 'BotonDisco', 'CampanaAvisos', 'SelectorTema']) {
      const ruta = path.join(__dirname, '..', 'src', 'renderer', 'componentes', `${n}.vue`);
      expect(readFileSync(ruta, 'utf8')).toContain('wc-boton-herramienta wc-boton-cabecera');
    }
  });
});

describe('botones de solo icono, neutros', () => {
  it.each(IDS_TEMAS)('%s: color del texto del tema, legible y no el de salida', (id) => {
    const r = resolverTema(id, null);
    const v = variablesDe(r);
    expect(v['--wc-boton-icono']).toBe(r.texto2);
    expect(v['--wc-boton-icono']).not.toBe(colorSalida(r));
    // WolfCore oscuro usa un texto translúcido, que `contraste` no sabe leer.
    if (r.texto2.startsWith('#') && r.tarjeta.startsWith('#'))
      expect(contraste(r.texto2, r.tarjeta)).toBeGreaterThan(3);
  });

  it.each(['BotonIcono', 'BotonMemoria', 'BotonDisco', 'TarjetaProyecto'])(
    '%s lleva la clase',
    (n) => {
      const ruta = path.join(__dirname, '..', 'src', 'renderer', 'componentes', `${n}.vue`);
      expect(readFileSync(ruta, 'utf8')).toContain('wc-boton-herramienta');
    },
  );
});

/**
 * El rojo de salida es solo para salir. Un botón sin `type` que no sea Cancelar, Cerrar, Volver…
 * lleva el color de su función, o `wc-boton-herramienta` si es un ajuste, un número o un icono.
 */
describe('el color de salida solo lo llevan los botones de salida', () => {
  const RAIZ = path.join(__dirname, '..', 'src', 'renderer');
  const vistas = (readdirSync(RAIZ, { recursive: true }) as string[]).filter((f) =>
    f.endsWith('.vue'),
  );
  const SALIDA =
    /cancelar|cerrar|volver|descartar|omitir|saltar|salir|noConfiar|confirmarNo|quitarNo|\bno\b|ahoraNo|luego|despu[eé]s|anterior|ninguno|rechazar|ignorar|esperar|atras|mastarde/i;
  // La palabra de salida ha de aparecer en la ETIQUETA VISIBLE del botón: el texto literal o el
  // ÚLTIMO segmento de su clave i18n ({{ textos.acciones.cancelar }} → «cancelar»), nunca en la
  // ruta completa ni en los atributos (handler @click, data-…). Así «seguir» no queda excusado
  // porque su ruta contenga «salir» en un tramo intermedio (30-dic, QA endurece el guard).
  const etiqueta = (dentro: string): string => {
    const trozos = [dentro.replace(/\{\{[\s\S]*?\}\}/g, ' ').replace(/<[^>]*>/g, ' ')];
    for (const interp of dentro.matchAll(/\{\{([\s\S]*?)\}\}/g)) {
      for (const id of interp[1]!.matchAll(/[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*/g)) {
        trozos.push(id[0].split('.').pop()!);
      }
    }
    return trozos.join(' ');
  };
  // Un marcador `data-<salida>` explícito (data-volver, data-cerrar…) también identifica un botón
  // de salida: es deliberado, no una coincidencia en una ruta, así que un botón cuya etiqueta es
  // dinámica (p. ej. «‹ nombre-del-repo») sigue reconociéndose sin reabrir el falso positivo.
  const MARCA_SALIDA = /\bdata-(?:volver|salir|cerrar|atras|descartar|cancelar|omitir|saltar)\b/i;
  it('ningún otro botón en contorno queda sin color', () => {
    const malos: string[] = [];
    for (const f of vistas) {
      const s = readFileSync(path.join(RAIZ, f), 'utf8');
      for (const m of s.matchAll(/<NButton\b((?:[^>"]|"[^"]*")*)>([\s\S]*?)<\/NButton\s*>/g)) {
        const [, a = '', dentro = ''] = m;
        if (!/\bghost\b/.test(a) || /wc-boton-herramienta|wc-boton-neutro|quaternary/.test(a))
          continue;
        const apagable = /\? ('primary' : 'default'|'default' : 'primary')/.test(a);
        if (
          !apagable &&
          (/\btype=/.test(a) || SALIDA.test(etiqueta(dentro)) || MARCA_SALIDA.test(a))
        )
          continue;
        malos.push(`${f.replace(/\\/g, '/')}:${s.slice(0, m.index).split('\n').length}`);
      }
    }
    expect(malos).toEqual([]);
  });
});

/**
 * Regresiones del repaso de botones 1.0.2 (30-dic, QA sobre las capturas): un botón de icono sin
 * `type` hereda el rojo de «Cancelar» del tema, así que los iconos de acción neutros han de llevar
 * `wc-boton-herramienta`; y las acciones que no son de riesgo no van en ámbar (`type="warning"`).
 */
describe('color por acción: regresiones del repaso 1.0.2', () => {
  const RAIZ2 = path.join(__dirname, '..', 'src', 'renderer');
  const leer = (rel: string): string => readFileSync(path.join(RAIZ2, rel), 'utf8');
  const vistasTodas = (readdirSync(RAIZ2, { recursive: true }) as string[]).filter((f) =>
    f.endsWith('.vue'),
  );

  // Desde que el texto por defecto va en el rojo de «Cancelar» en reposo, un botón de SOLO ICONO
  // sin `type` y sin `wc-boton-herramienta` sale rojo aunque no sea una salida. El guard de arriba
  // mira la etiqueta visible y estos no tienen texto, así que se escapaban: aquí se cazan aparte.
  it('un botón de solo icono sin type lleva wc-boton-herramienta (salvo salida o cerrar)', () => {
    const SALIDA_ICONO =
      /cerrar|close|volver|salir|cancelar|descartar|atras|quitar|omitir|saltar|rechazar|dismiss|back/i;
    const soloIcono = (inner: string): boolean => {
      let x = inner.replace(/<template\b[^>]*#icon[\s\S]*?<\/template\s*>/g, ' ');
      x = x.replace(/<NIcon\b[\s\S]*?<\/NIcon\s*>/g, ' ');
      x = x.replace(/<[^>]*>/g, ' ');
      return !/\{\{/.test(x) && !/[\p{L}\p{N}]/u.test(x);
    };
    const malos: string[] = [];
    for (const f of vistasTodas) {
      const s = readFileSync(path.join(RAIZ2, f), 'utf8');
      for (const m of s.matchAll(/<NButton\b((?:[^>"]|"[^"]*")*)>([\s\S]*?)<\/NButton\s*>/g)) {
        const a = m[1] ?? '';
        if (!soloIcono(m[2] ?? '')) continue;
        if (/\btype=/.test(a) || /wc-boton-herramienta/.test(a)) continue;
        const aria = (a.match(/aria-label="([^"]*)"/)?.[1] ?? '') + ' ' + a;
        if (SALIDA_ICONO.test(aria)) continue;
        malos.push(`${f.replace(/\\/g, '/')}:${s.slice(0, m.index).split('\n').length}`);
      }
    }
    expect(malos).toEqual([]);
  });

  it('los iconos de acción de Túneles son neutros salvo el destructivo', () => {
    // `botonIcono` crea botones quaternary; sin `type` saldrían en el rojo de salida del tema, así
    // que los neutros (abrir, copiar, renovar) llevan la clase de icono; solo «cerrar» va en rojo.
    expect(leer('vistas/Tuneles.vue')).toMatch(
      /class:\s*o\.tipo\s*\?\s*undefined\s*:\s*'wc-boton-herramienta'/,
    );
  });

  it('«Personalizar lista» de la galería de temas no es ámbar', () => {
    const tag = leer('componentes/GaleriaTemas.vue').match(
      /<NButton[^>]*data-personalizar-temas[^>]*>/,
    );
    expect(tag).not.toBeNull();
    expect(tag![0]).not.toMatch(/type="warning"/);
  });
});
