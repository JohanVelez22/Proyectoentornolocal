import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const fuente = (...t: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...t), 'utf8');

describe('G2b: tema en la cabecera', () => {
  it('el selector de tema compacto vive en la cabecera, entre la campana y la ayuda', () => {
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco).toContain('<SelectorTema compacto />');
    expect(marco.indexOf('<CampanaAvisos')).toBeLessThan(
      marco.indexOf('<SelectorTema compacto />'),
    );
    expect(marco.indexOf('<SelectorTema compacto />')).toBeLessThan(
      marco.indexOf('textos.barra.ayuda'),
    );
  });
});

describe('G2d: buscador compacto y contraíble', () => {
  it('se contrae a la lupa, se recuerda y Ctrl+K sigue abriendo la paleta', () => {
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco).toContain('buscadorContraido');
    expect(marco).toContain('textos.barra.contraerBuscador');
    expect(marco).toContain('textos.barra.expandirBuscador');
    expect(marco).toContain('solicitudes.paleta = true');
    expect(fuente('componentes', 'PaletaComandos.vue')).toMatch(/ctrlKey|metaKey/);
  });
  it('el buscador cabe en 340 px y no más en la cabecera', () => {
    expect(fuente('componentes', 'Marco.vue')).toContain('max-width: 340px');
  });
});

describe('G2c: volver al mismo paso', () => {
  it('el estado de la guía sobrevive a que se desmonte y vuelva', async () => {
    const { estadoGuia, olvidarEstadoGuias } =
      await import('../src/renderer/composables/estadoGuias');
    olvidarEstadoGuias();
    const a = estadoGuia('http', { modo: 'codigos', consulta: '' });
    a.modo = 'metodos';
    a.consulta = '404';
    const b = estadoGuia('http', { modo: 'codigos', consulta: '' });
    expect(b.modo).toBe('metodos');
    expect(b.consulta).toBe('404');
    olvidarEstadoGuias();
    expect(estadoGuia('http', { modo: 'codigos', consulta: '' }).consulta).toBe('');
  });
  it('las guías HTTP y Git usan ese estado y la barra de volver es visible; atrás/adelante no tapan el contenido', () => {
    expect(fuente('componentes', 'herramientas', 'GuiaHttp.vue')).toContain("estadoGuia('http'");
    expect(fuente('componentes', 'herramientas', 'GuiaGit.vue')).toContain("estadoGuia('git'");
    const v = fuente('vistas', 'Herramientas.vue');
    expect(v).toContain('class="barra-volver"');
    expect(v).toContain('desplazamientoVolver');
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco.match(/colocacion="right"/g)?.length).toBe(2);
  });
});
