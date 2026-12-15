import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import {
  ANCHO_INDICE_PX,
  ANCHO_MINIMO_INDICE_PX,
  idDeSeccion,
  LINEA_SECCION_PX,
  lineaConPestanas,
  modoIndice,
  observarSecciones,
  SECCIONES_AJUSTES,
  seccionActiva,
  type SeccionAjustes,
} from '../src/renderer/utilidades/indiceAjustes';

const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

describe('seccionActiva', () => {
  const cajas = [
    { id: 'apariencia', arriba: -300, abajo: -20 },
    { id: 'avisos', arriba: -20, abajo: 400 },
    { id: 'general', arriba: 400, abajo: 900 },
  ] as const;

  it('la que cruza la línea del margen', () => {
    expect(seccionActiva(cajas, 16)).toBe('avisos');
  });

  it('en un hueco entre tarjetas gana la última que quedó por encima', () => {
    const hueco = [
      { id: 'apariencia', arriba: -300, abajo: 5 },
      { id: 'avisos', arriba: 40, abajo: 400 },
    ] as const;
    expect(seccionActiva(hueco, 16)).toBe('apariencia');
  });

  it('arriba del todo (todas más abajo del margen) gana la primera', () => {
    expect(
      seccionActiva(
        [
          { id: 'apariencia', arriba: 100, abajo: 300 },
          { id: 'avisos', arriba: 300, abajo: 500 },
        ],
        16,
      ),
    ).toBe('apariencia');
  });

  it('lista vacía → null', () => {
    expect(seccionActiva([], 16)).toBeNull();
    expect(seccionActiva([], 16, true)).toBeNull();
  });

  it('al final de la página gana la última aunque no llegue al margen', () => {
    expect(seccionActiva(cajas, 16, true)).toBe('general');
  });
});

describe('modoIndice', () => {
  it('pestañas por debajo del ancho mínimo, índice desde él', () => {
    expect(ANCHO_MINIMO_INDICE_PX).toBe(900);
    expect(modoIndice(ANCHO_MINIMO_INDICE_PX - 1)).toBe('pestanas');
    expect(modoIndice(ANCHO_MINIMO_INDICE_PX)).toBe('indice');
    expect(modoIndice(0)).toBe('pestanas');
    expect(modoIndice(1600)).toBe('indice');
    expect(ANCHO_INDICE_PX).toBe(180);
  });
});

describe('pestañas de Ajustes en varias filas (cierre)', () => {
  it('pasan a otra línea en vez de cortarse: sin NTabs, botones en una lista que envuelve', () => {
    const vue = fuente('componentes', 'IndiceAjustes.vue');
    expect(vue).not.toContain('<NTabs');
    expect(vue).not.toContain("from 'naive-ui'");
    // Celdas iguales que envuelven (revisión de diseño): filas parejas, nada cortado.
    expect(vue).toMatch(/\.pestanas ul\s*\{[^}]*grid-template-columns:\s*repeat\(auto-fill/);
    expect(vue).not.toMatch(/\.pestana\s*\{[^}]*white-space:\s*nowrap/);
    expect(vue).toContain('class="pestana"');
    expect(vue).toContain(
      `:aria-current="(activa ?? SECCIONES_AJUSTES[0]) === id ? 'true' : undefined"`,
    );
  });

  it('la línea de la sección activa baja con la barra (una, dos o tres filas)', () => {
    expect(lineaConPestanas(38)).toBe(LINEA_SECCION_PX);
    expect(lineaConPestanas(76)).toBe(100);
    expect(lineaConPestanas(114.4)).toBe(138);
    const ajustes = fuente('vistas', 'Ajustes.vue');
    expect(ajustes).toContain(
      'scroll-margin-top: calc(var(--alto-pestanas, 38px) + var(--wc-esp-4))',
    );
    expect(ajustes).toContain('lineaConPestanas(altoPestanas.value)');
  });

  it('observarSecciones usa la línea que se le pasa', () => {
    const base = 70;
    const cajas: Record<string, { top: number; bottom: number }> = {
      avisos: { top: base - 500, bottom: base + 80 },
      general: { top: base + 90, bottom: base + 400 },
    };
    const contenedor = {
      getBoundingClientRect: () => ({ top: base }),
      scrollTop: 100,
      clientHeight: 500,
      scrollHeight: 5000,
    };
    const ids: SeccionAjustes[] = ['avisos', 'general'];
    const elementos = new Map(
      ids.map((id) => [id, { getBoundingClientRect: () => cajas[id]!, closest: () => contenedor }]),
    );
    const vistas = (linea?: () => number): SeccionAjustes[] => {
      const r: SeccionAjustes[] = [];
      observarSecciones(
        ids,
        (id) => r.push(id),
        () => ({ observe: () => undefined, disconnect: () => undefined }),
        (id) => elementos.get(id) ?? null,
        linea,
      );
      return r;
    };
    // Con la línea por omisión (64) «general» (a 90 px) aún no llega; con dos filas (100), sí.
    expect(vistas()).toEqual(['avisos']);
    expect(vistas(() => lineaConPestanas(76))).toEqual(['general']);
  });
});

describe('observarSecciones', () => {
  function elemento(top: number, bottom: number) {
    return { getBoundingClientRect: () => ({ top, bottom }) };
  }

  it('observa un elemento por id, avisa de la sección visible y desconecta al terminar', () => {
    const observados: unknown[] = [];
    const disconnect = vi.fn();
    let avisar: () => void = () => undefined;
    const cajas: Record<string, { top: number; bottom: number }> = {
      apariencia: { top: -100, bottom: 10 },
      avisos: { top: 10, bottom: 300 },
      general: { top: 300, bottom: 600 },
    };
    const ids: SeccionAjustes[] = ['apariencia', 'avisos', 'general'];
    const elementos = new Map(ids.map((id) => [id, { getBoundingClientRect: () => cajas[id]! }]));
    const cambios: SeccionAjustes[] = [];
    const parar = observarSecciones(
      ids,
      (id) => cambios.push(id),
      (cb) => {
        avisar = () => cb([], {} as IntersectionObserver);
        return { observe: (e) => observados.push(e), disconnect };
      },
      (id) => elementos.get(id) ?? null,
    );
    expect(observados).toHaveLength(3);
    expect(cambios).toEqual(['avisos']);
    // Se desplaza: ahora cruza «general».
    cajas['avisos'] = { top: -300, bottom: 5 };
    cajas['general'] = { top: 5, bottom: 400 };
    avisar();
    expect(cambios).toEqual(['avisos', 'general']);
    // Sin cambio de sección no repite.
    avisar();
    expect(cambios).toEqual(['avisos', 'general']);
    parar();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });

  it('F24: la sección a la que se llega con scroll-margin queda activa aunque haya cabecera encima', () => {
    // El contenedor que se desplaza empieza a 70 px de la ventana (cabecera) y «general» queda
    // a 12 px de su borde (scroll-margin-top del índice): top = 82. Antes se medía desde la
    // ventana y quedaba activa «avisos».
    const base = 70;
    const cajas: Record<string, { top: number; bottom: number }> = {
      avisos: { top: base - 500, bottom: base - 2 },
      general: { top: base + 12, bottom: base + 400 },
    };
    const contenedor = {
      getBoundingClientRect: () => ({ top: base }),
      scrollTop: 100,
      clientHeight: 500,
      scrollHeight: 5000,
    };
    const ids: SeccionAjustes[] = ['avisos', 'general'];
    const elementos = new Map(
      ids.map((id) => [id, { getBoundingClientRect: () => cajas[id]!, closest: () => contenedor }]),
    );
    const cambios: SeccionAjustes[] = [];
    observarSecciones(
      ids,
      (id) => cambios.push(id),
      () => ({ observe: () => undefined, disconnect: () => undefined }),
      (id) => elementos.get(id) ?? null,
    );
    expect(cambios).toEqual(['general']);
    // Con pestañas fijas (scroll-margin 56) también.
    cajas['general'] = { top: base + 56, bottom: base + 400 };
    const otros: SeccionAjustes[] = [];
    observarSecciones(
      ids,
      (id) => otros.push(id),
      () => ({ observe: () => undefined, disconnect: () => undefined }),
      (id) => elementos.get(id) ?? null,
    );
    expect(otros).toEqual(['general']);
  });

  it('ignora los ids sin elemento y no lanza', () => {
    const observados: unknown[] = [];
    const parar = observarSecciones(
      ['apariencia', 'avisos'],
      () => undefined,
      () => ({ observe: (e) => observados.push(e), disconnect: () => undefined }),
      (id) => (id === 'avisos' ? elemento(0, 100) : null),
    );
    expect(observados).toHaveLength(1);
    expect(() => parar()).not.toThrow();
  });

  it('sin IntersectionObserver y sin uno inyectado no lanza y devuelve una función vacía', () => {
    expect(typeof IntersectionObserver).toBe('undefined');
    const parar = observarSecciones(['apariencia'], () => undefined);
    expect(typeof parar).toBe('function');
    expect(() => parar()).not.toThrow();
  });
});

describe('estructura de Ajustes', () => {
  const ajustes = fuente('vistas', 'Ajustes.vue');
  const todo = [
    ajustes,
    ...[
      'SeccionAcercaDe',
      'SeccionActualizaciones',
      'SeccionApariencia',
      'SeccionArranque',
      'SeccionAvisos',
      'SeccionTelegram',
      'SeccionCli',
      'SeccionCaptura',
      'SeccionMcp',
      'SeccionPerfiles',
      'SeccionPerfilUso',
      'SeccionCopias',
      'SeccionP4',
    ].map((s) => fuente('componentes', `${s}.vue`)),
  ].join('\n');

  it('cada sección del índice es un <section id="ajustes-<id>"> en la vista o en un Seccion*', () => {
    for (const id of SECCIONES_AJUSTES) {
      expect(todo, id).toContain(`id="${idDeSeccion(id)}"`);
    }
    // Y no sobra ninguna sección sin entrada en el índice.
    const ids = [...todo.matchAll(/<section id="ajustes-(\w+)"/g)].map((m) => m[1]);
    expect(ids.sort()).toEqual([...SECCIONES_AJUSTES].sort());
  });

  it('ninguna tarjeta de Ajustes usa :title= plano: todas pasan por TituloSeccion', () => {
    expect(todo).not.toMatch(/<NCard\s+:title=/);
    const tarjetas = [...todo.matchAll(/<NCard\b/g)].length;
    const titulos = [...todo.matchAll(/<TituloSeccion\b/g)].length;
    expect(tarjetas).toBe(SECCIONES_AJUSTES.length);
    expect(titulos).toBe(SECCIONES_AJUSTES.length);
    expect(todo).not.toContain('class="titulo-tarjeta"><NIcon');
  });

  it('cada etiqueta del índice existe en los 16 idiomas y mide ≤ 28 caracteres', () => {
    expect(Object.keys(diccionarios)).toHaveLength(22);
    for (const [id, d] of Object.entries(diccionarios)) {
      const x = d as unknown as {
        preferencias: { titulo: string };
        ajustes: {
          avisos: { titulo: string };
          telegram: { titulo: string };
          general: string;
          arranque: { titulo: string };
          servicios: string;
          https: { titulo: string };
          herramientas: { titulo: string };
          acerca: string;
          indiceAria: string;
        };
        cli: { titulo: string };
        captura: { ajustes: { titulo: string } };
        mcp: { titulo: string };
        actualizaciones: { titulo: string };
        perfiles: { pantalla: { titulo: string } };
        p5: { titulo: string };
        copias: { titulo: string };
        p11d: { git: { ajustesIndice: string } };
      };
      const etiquetas = [
        x.preferencias.titulo,
        x.p5.titulo,
        x.ajustes.avisos.titulo,
        x.ajustes.telegram.titulo,
        x.p11d.git.ajustesIndice,
        x.ajustes.general,
        x.ajustes.arranque.titulo,
        x.ajustes.servicios,
        x.ajustes.https.titulo,
        x.ajustes.herramientas.titulo,
        x.cli.titulo,
        x.captura.ajustes.titulo,
        x.mcp.titulo,
        x.perfiles.pantalla.titulo,
        x.copias.titulo,
        x.actualizaciones.titulo,
        x.ajustes.acerca,
      ];
      expect(etiquetas).toHaveLength(SECCIONES_AJUSTES.length);
      for (const e of etiquetas) {
        expect(e, id).toBeTruthy();
        // Si un idioma pasa de 28, se acorta la etiqueta; no se agranda la columna.
        expect(e.length, `${id}: ${e}`).toBeLessThanOrEqual(28);
      }
      expect(x.ajustes.indiceAria, id).toBeTruthy();
    }
  });

  it('el índice parte las etiquetas largas en dos líneas sin romper los 180px y lleva title', () => {
    const vue = fuente('componentes', 'IndiceAjustes.vue');
    expect(vue).toContain('overflow-wrap: anywhere');
    expect(vue).toContain('min-width: 0');
    expect(vue).toContain('hyphens: auto');
    expect(vue).toMatch(/-webkit-line-clamp:\s*2/);
    expect(vue).toContain(':title="etiquetas[id]"');
    expect(vue).toMatch(/width:\s*180px/);
    // Son botones (no enlaces #: el router usa el hash) con aria-current en la activa.
    expect(vue).toContain('type="button"');
    expect(vue).not.toMatch(/<a\s/);
    expect(vue).toContain(':aria-current="activa === id ? \'true\' : undefined"');
  });

  it('el diseño: índice a la izquierda con el título, sticky, y pestañas fijas bajo el ancho mínimo', () => {
    expect(ajustes).toMatch(
      /grid-template-columns:\s*180px minmax\(0,\s*var\(--wc-ancho-ajustes\)\)/,
    );
    expect(ajustes).toContain('justify-content: start');
    expect(ajustes).toMatch(/\.columna-indice\s*\{[^}]*position:\s*sticky/);
    expect(ajustes).toMatch(/\.barra-pestanas\s*\{[^}]*position:\s*sticky/);
    expect(ajustes).not.toContain('margin-inline: auto');
    expect(ajustes).toContain('ResizeObserver');
    // La sección activa se resalta con el acento, no con verde.
    expect(fuente('componentes', 'IndiceAjustes.vue')).toContain('var(--acento)');
  });
});

describe('índice de Ajustes: ir a una sección la resalta (ronda usuario)', () => {
  it('Telegram tiene entrada propia y el clic resalta la tarjeta con aplicarFoco', () => {
    expect(SECCIONES_AJUSTES).toContain('telegram');
    expect(SECCIONES_AJUSTES.indexOf('telegram')).toBe(SECCIONES_AJUSTES.indexOf('avisos') + 1);
    const v = fuente('vistas', 'Ajustes.vue');
    const ir = v.slice(
      v.indexOf('function irASeccion'),
      v.indexOf('onBeforeUnmount(() => quitarResaltado'),
    );
    expect(ir).toContain('aplicarFoco(');
    expect(ir).toContain("block: cabe ? 'center' : 'start'");
  });
});
