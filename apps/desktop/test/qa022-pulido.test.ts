import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { inicioPropuesto } from '../src/renderer/utilidades/agenda';
import { renderizarMarkdown } from '../src/renderer/utilidades/herramientas';

const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');
const herr = (f: string): string => fuente('componentes', 'herramientas', f);

/** QA 0.2.2, detalles de pulido (G-03, G-04, H-05, H-10, H-18, H-19, H-23, R-07). */
describe('pulido de la ronda QA 0.2.2', () => {
  it('G-03: contraer el buscador usa iconos de contraer/expandir, no flechas de navegación', () => {
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco).toContain('buscadorContraido ? IconoExpandir : IconoContraer');
    expect(marco).not.toContain('buscadorContraido ? IconoAdelante : IconoAtras');
  });

  it('G-04: las descripciones de la galería se cortan a dos líneas con la completa en title', () => {
    const v = fuente('vistas', 'Herramientas.vue');
    expect(v).toContain(':title="textoDe(c).descripcion"');
    expect(v).toMatch(/\.texto \.descripcion \{[^}]*-webkit-line-clamp: 2/);
  });

  it('H-05: Comparar lleva marcadores y se apaga con su motivo mientras todo está vacío', () => {
    const v = herr('Diff.vue');
    expect(v).toContain(':placeholder="textos.qa022.diff.marcadorOriginal"');
    expect(v).toContain(':placeholder="textos.qa022.diff.marcadorModificado"');
    expect(v).toMatch(/<NTooltip :disabled="!ambosVacios">/);
    expect(v).toContain(':disabled="ambosVacios"');
  });

  it('H-10: «Enviar» apagado sin URL dice por qué', () => {
    const v = herr('ClienteHttp.vue');
    expect(v).toContain('<NTooltip v-if="!enviando" :disabled="!!borrador.url.trim()">');
    expect(v).toContain('textos.qa022.clienteHttp.escribaUrl');
  });

  it('H-18: con la entrada inválida los resultados de Tiempo se atenúan', () => {
    const v = herr('Tiempo.vue');
    expect(v).toContain(':class="{ obsoletos: errorTs || errorFecha }"');
    expect(v).toMatch(/\.obsoletos \{\s*opacity: 0\.35/);
  });

  it('H-19: la rejilla del mes pinta un solo borde por celda (sin «gap: 1px»)', () => {
    const v = herr(path.join('agenda', 'VistaCalendario.vue'));
    const mes = /\.mes \{([^}]*)\}/.exec(v)?.[1] ?? '';
    expect(mes).not.toContain('gap: 1px');
    expect(v).toMatch(/\.mes > \* \{\s*border-right: 1px solid var\(--wc-borde\);/);
    expect(v).toMatch(/\.mes > :nth-child\(7n\) \{\s*border-right: 0;/);
  });

  it('H-19: un evento nuevo de hoy propone la siguiente hora en punto si las 9:00 ya pasaron', () => {
    const dia = new Date(2026, 11, 10).getTime();
    const a = (h: number, m = 0): number => new Date(2026, 11, 10, h, m).getTime();
    expect(inicioPropuesto(dia, a(7, 30))).toBe(a(9));
    expect(inicioPropuesto(dia, a(14, 20))).toBe(a(15));
    expect(inicioPropuesto(dia, a(23, 30))).toBe(a(23));
    // Otro día: las 9:00 de ese día.
    const manana = new Date(2026, 11, 11).getTime();
    expect(inicioPropuesto(manana, a(14, 20))).toBe(new Date(2026, 11, 11, 9).getTime());
  });

  it('H-23: las listas de tareas de GFM se pintan como casillas desactivadas', () => {
    const html = renderizarMarkdown('- [ ] pendiente\n- [x] hecha\n- normal');
    expect(html).toContain(
      '<li class="tarea"><input type="checkbox" class="casilla-tarea" disabled> pendiente',
    );
    expect(html).toContain('<input type="checkbox" class="casilla-tarea" disabled checked> hecha');
    expect(html).toContain('<li>normal</li>');
    // El texto del usuario sigue sin poder meter HTML.
    expect(renderizarMarkdown('- [ ] <b>x</b>')).toContain('&lt;b&gt;x&lt;/b&gt;');
  });

  it('R-07: el recorrido pone Anterior a la izquierda, «Ir a X» y Siguiente al final', () => {
    const v = fuente('componentes', 'AsistenteInicio.vue');
    const botones = v.slice(
      v.indexOf('<div class="botones">'),
      v.indexOf('</div>', v.indexOf('<div class="botones">')),
    );
    const pos = (s: string): number => botones.indexOf(s);
    expect(pos('data-anterior')).toBeLessThan(pos('class="espacio"'));
    expect(pos('class="espacio"')).toBeLessThan(pos('data-ir'));
    expect(pos('data-ir')).toBeLessThan(pos('data-principal'));
    // Siguiente es la principal: «Ir a X» va neutro para no repetir su color.
    expect(botones).toMatch(/size="small"\s+ghost\s+data-ir/);
  });
});
