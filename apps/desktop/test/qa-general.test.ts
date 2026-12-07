import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { es } from '../src/renderer/i18n/es';

/**
 * Ronda de QA general: arreglos de aspecto y textos que se vieron en la aplicación real y que
 * se protegen aquí (comprobaciones de fuente y de textos, sin abrir la ventana).
 */
const fuente = (ruta: string): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ruta), 'utf8');

describe('QA general: conexión con GitHub', () => {
  const c = fuente('componentes/ConexionGithub.vue');

  it('el texto y los botones pasan a otra fila en vez de apretar el texto en una columna', () => {
    expect(c).toMatch(/\.conexion \{[^}]*flex-wrap: wrap/);
    expect(c).toMatch(/\.conexion-texto \{[^}]*flex: 1 1 260px/);
  });

  it('la hora de vencimiento no se parte («p. m.») y la frase no acaba en «..»', () => {
    expect(c).toContain("replace(/\\s/g, '\\u00a0')");
    const frase = es.github.conexion.vence('2:56 p. m.');
    expect(frase).toBe('El código vence a las 2:56 p. m.');
    expect(frase).not.toContain('..');
    expect(es.github.conexion.vence('14:56')).toBe('El código vence a las 14:56.');
  });
});

describe('QA general: editor de código', () => {
  it('los tres botones del tamaño de letra van en un grupo que no se parte', () => {
    const e = fuente('componentes/herramientas/EditorCodigo.vue');
    expect(e).toMatch(
      /<div class="grupo-zoom">[\s\S]*?cambiarZoom\(-1\)[\s\S]*?cambiarZoom\(1\)[\s\S]*?<\/div>/,
    );
    expect(e).toMatch(/\.grupo-zoom \{[^}]*flex-wrap: nowrap/);
  });
});

describe('QA general: índice de Ajustes', () => {
  it('la entrada pulsada manda un momento sobre el observador (las últimas tarjetas no llegan arriba)', () => {
    const a = fuente('vistas/Ajustes.vue');
    expect(a).toContain('fijadaHasta = Date.now() + 1800');
    expect(a).toContain('if (Date.now() < fijadaHasta) return;');
  });

  it('las pestañas del modo estrecho ocupan toda su celda (alineación pareja)', () => {
    expect(fuente('componentes/IndiceAjustes.vue')).toMatch(/\.pestana \{[^}]*width: 100%/);
  });
});

describe('QA general: diálogos de Agenda y Reloj', () => {
  it('el ancho va en línea (la clase con alcance no llega al diálogo teletransportado) y Guardar es primario', () => {
    for (const f of [
      'componentes/herramientas/agenda/DialogoEvento.vue',
      'componentes/herramientas/agenda/Recordatorios.vue',
      'componentes/herramientas/reloj/Alarmas.vue',
    ]) {
      const s = fuente(f);
      expect(s).toMatch(/:style="\{ width: 'min\(\d+px, calc\(100vw - 32px\)\)' \}"/);
      expect(s).not.toContain('class="dialogo"');
      expect(s).not.toMatch(
        /<NButton type="success" :loading="ocupado\('(evento|rec|alarma)-guardar'\)"/,
      );
    }
  });
});
