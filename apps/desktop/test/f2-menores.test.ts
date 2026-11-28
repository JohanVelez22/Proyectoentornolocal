import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import { conEjemplo } from '../src/renderer/utilidades/ejemplo';

const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');

describe('menores de la auditoría (F2, idea 7): Acerca de, monoespaciado y Complementos', () => {
  it('M1: «Acerca de» pone el nombre y la versión en columna, con el nombre más grande', () => {
    const v = fuente('vistas', 'Ajustes.vue');
    expect(v).toMatch(/\.acerca\s*\{[^}]*flex-direction:\s*column/s);
    expect(v).toMatch(/\.acerca\s*\{[^}]*align-items:\s*flex-start/s);
    expect(v).toMatch(/\.acerca dt\s*\{[^}]*font-size:\s*var\(--wc-texto-lg\)/s);
    expect(v).toMatch(/\.acerca dd\s*\{[^}]*font-size:\s*var\(--wc-texto-sm\)/s);
  });

  it('M5: «sin versión» no va en monoespaciado; solo los números de versión', () => {
    const s = fuente('componentes', 'TarjetaServicio.vue');
    expect(s).toMatch(/\.version\s*\{[^}]*font-size:\s*var\(--wc-texto-xs\)[^}]*opacity:\s*0\.7/s);
    const css = /\.version\s*\{([^}]*)\}/s.exec(s)?.[1] ?? '';
    expect(css).not.toContain('fuente-mono');
    expect(s).toMatch(/\.version\.numero\s*\{[^}]*fuente-mono/s);
  });

  it('M14: el grupo de utilidades de Servicios se llama «Complementos» («Add-ons») en los 16 idiomas', () => {
    expect(diccionarios.es.servicios.grupos.complementos).toBe('Complementos');
    expect(diccionarios.en.servicios.grupos.complementos).toBe('Add-ons');
    for (const [id, d] of Object.entries(diccionarios)) {
      expect(d.servicios.grupos.complementos.length, id).toBeGreaterThan(2);
      expect(d.servicios.gruposAyuda.complementos.length, id).toBeGreaterThan(10);
      expect(d.servicios.grupos.complementos, id).not.toBe(d.nav.herramientas);
      expect('herramientas' in d.servicios.grupos, `${id}: grupos.herramientas`).toBe(false);
      expect('herramientas' in d.servicios.gruposAyuda, `${id}: gruposAyuda.herramientas`).toBe(
        false,
      );
    }
    expect(diccionarios.es.servicios.gruposAyuda.complementos).not.toContain('día a día');
  });

  it('M14: Servicios muestra el grupo con la clave nueva', () => {
    expect(fuente('vistas', 'Servicios.vue')).toContain('complementos');
  });
});

describe('menores de la auditoría (F2, idea 7): paleta y avisos vacíos', () => {
  const paleta = fuente('componentes', 'PaletaComandos.vue');

  it('M2: la paleta agrupa con encabezado, pone un icono de 16 px a cada fila y quita la etiqueta de la derecha', () => {
    expect(paleta).toContain('encabezado-grupo');
    expect(paleta).toContain('agruparComandos');
    expect(paleta).toMatch(/<NIcon[^>]*:size="16"/);
    expect(paleta).not.toMatch(/<NTag[^>]*class="grupo"/);
  });

  it('M2: los iconos de pantalla de la paleta son los mismos que los del menú lateral', async () => {
    const { ICONOS_NAV } = await import('../src/renderer/utilidades/iconosNav');
    const ion = (await import('@vicons/ionicons5')) as unknown as Record<string, unknown>;
    const marco = fuente('componentes', 'Marco.vue');
    const alias = Object.fromEntries(
      [...marco.matchAll(/(\w+) as (Icono\w+)/g)].map((m) => [m[2]!, m[1]!]),
    );
    const mapa = Object.fromEntries(
      [...marco.matchAll(/^\s{2}(\w+): (Icono\w+),$/gm)].map((m) => [m[1]!, m[2]!]),
    );
    for (const [seccion, icono] of Object.entries(ICONOS_NAV)) {
      expect(mapa[seccion], seccion).toBeDefined();
      expect(icono, seccion).toBe(ion[alias[mapa[seccion]!]!]);
    }
  }, 60_000);

  it('M3: el Centro de avisos vacío no muestra «Marcar todo como leído» ni «Limpiar historial»', () => {
    const a = fuente('componentes', 'PanelAvisos.vue');
    expect(a).toContain('<div v-if="avisos.lista.length > 0" class="acciones">');
    expect(a).not.toContain(':disabled="avisos');
  });
});

describe('menores de la auditoría (F2, idea 7): «Ej.:», comillas e inglés calcado', () => {
  it('M4: conEjemplo antepone el prefijo del idioma al valor de ejemplo', () => {
    expect(conEjemplo(diccionarios.es.acciones.ejemploPrefijo, 'Bot FastAPI')).toBe(
      'Ej.: Bot FastAPI',
    );
    expect(conEjemplo(diccionarios.en.acciones.ejemploPrefijo, 'my-project')).toBe(
      'e.g. my-project',
    );
    for (const [id, d] of Object.entries(diccionarios)) {
      expect(d.acciones.ejemploPrefijo.length, id).toBeGreaterThan(1);
    }
  });

  it('M4: los marcadores de ejemplo de Nuevo workspace, Agregar proyecto, Certificados y Cliente HTTP salen con «Ej.:»', () => {
    const sitios: [string[], string][] = [
      [['componentes', 'DialogoWorkspace.vue'], ':placeholder="conEj(t.nombrePlaceholder)"'],
      [['componentes', 'AgregarProyecto.vue'], ':placeholder="conEj(ta.nombrePlaceholder)"'],
      [
        ['componentes', 'AsistenteNuevoProyecto.vue'],
        ':placeholder="conEj(t.campos.nombrePlaceholder)"',
      ],
      [['componentes', 'FormSitio.vue'], ':placeholder="conEj(t.dominioPlaceholder)"'],
      [
        ['componentes', 'AsistenteReceta.vue'],
        ':placeholder="conEj(textos.formSitio.dominioPlaceholder)"',
      ],
      [['componentes', 'herramientas', 'Certificados.vue'], ':placeholder="conEj(t.ejemplo)"'],
      [
        ['componentes', 'herramientas', 'ClienteHttp.vue'],
        ':placeholder="conEj(t.urlPlaceholder)"',
      ],
    ];
    for (const [ruta, trozo] of sitios) expect(fuente(...ruta), ruta.join('/')).toContain(trozo);
  });

  it('M13: el inglés usa comillas inglesas y no las angulares del español', () => {
    const en = JSON.stringify(diccionarios.en);
    expect(en).not.toMatch(/[«»]/);
    expect(diccionarios.en.agentes.notaMcp).toContain('“wolfcore”');
  });

  it('M13: la frase calcada de Depuración está en inglés natural', () => {
    expect(JSON.stringify(diccionarios.en)).not.toContain('keeps responding the same');
    expect(JSON.stringify(diccionarios.en)).toContain('The page stays responsive.');
  });
});
