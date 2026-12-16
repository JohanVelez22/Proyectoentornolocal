import { describe, expect, it } from 'vitest';
import {
  aCampoFecha,
  aCampoHora,
  cuadriculaDelMes,
  desdeCampos,
  diasDeSemana,
  etiquetasEnUso,
  eventosDelDia,
  filtrarNotas,
  inicioDeSemana,
  inicioDelDia,
  limpiarEtiqueta,
  mismoDia,
  primerDiaSemana,
  sumarDias,
  tituloDeNota,
  type NotaVista,
} from '../src/renderer/utilidades/agenda';
import { renderizarMarkdown } from '../src/renderer/utilidades/herramientas';

const f = (a: number, m: number, d: number, h = 0, mi = 0): number =>
  new Date(a, m - 1, d, h, mi).getTime();
const evento = (id: string, inicio: number, duracionMin: number, todoElDia = false) => ({
  id,
  titulo: id,
  inicio,
  duracionMin,
  todoElDia,
});

describe('calendario: cuadrícula', () => {
  it('el mes ocupa 42 días y empieza en el primer día de la semana', () => {
    // diciembre de 2026 empieza en martes
    const lunes = cuadriculaDelMes(f(2026, 12, 15), 1);
    expect(lunes).toHaveLength(42);
    expect(new Date(lunes[0]!).getDay()).toBe(1);
    expect(lunes[0]).toBe(f(2026, 11, 30));
    expect(lunes).toContain(f(2026, 12, 1));
    expect(lunes).toContain(f(2026, 12, 31));
    const domingo = cuadriculaDelMes(f(2026, 12, 15), 7);
    expect(new Date(domingo[0]!).getDay()).toBe(0);
    expect(domingo[0]).toBe(f(2026, 11, 29));
  });

  it('todos los días de la cuadrícula son consecutivos incluso con cambio de horario', () => {
    const c = cuadriculaDelMes(f(2026, 3, 10), 1);
    for (let i = 1; i < c.length; i++) expect(c[i]).toBe(sumarDias(c[i - 1]!, 1));
    expect(c.every((d) => inicioDelDia(d) === d)).toBe(true);
  });

  it('la semana', () => {
    const s = diasDeSemana(f(2026, 12, 9, 15), 1); // miércoles
    expect(s[0]).toBe(f(2026, 12, 7));
    expect(s[6]).toBe(f(2026, 12, 13));
    expect(inicioDeSemana(f(2026, 12, 13, 23, 59), 1)).toBe(f(2026, 12, 7));
    expect(inicioDeSemana(f(2026, 12, 13), 7)).toBe(f(2026, 12, 13));
  });

  it('primer día de la semana del idioma', () => {
    expect([1, 6, 7]).toContain(primerDiaSemana('es-AR'));
    expect(primerDiaSemana('en-US')).toBe(7);
    expect(primerDiaSemana('xx-no-es-un-locale-%%')).toBe(1);
  });
});

describe('calendario: eventos por día', () => {
  const dia = f(2026, 12, 10);
  it('los de un día, con los de todo el día primero y luego por hora', () => {
    const lista = [
      evento('tarde', f(2026, 12, 10, 15), 60),
      evento('manana', f(2026, 12, 10, 9), 30),
      evento('todo', dia, 1440, true),
      evento('otro-dia', f(2026, 12, 11, 9), 60),
    ];
    expect(eventosDelDia(lista, dia).map((e) => e.id)).toEqual(['todo', 'manana', 'tarde']);
  });

  it('un evento de varios días aparece en cada uno', () => {
    const viaje = evento('viaje', f(2026, 12, 10, 20), 2 * 1440); // hasta el 12 a las 20:00
    for (const d of [10, 11, 12]) expect(eventosDelDia([viaje], f(2026, 12, d))).toHaveLength(1);
    expect(eventosDelDia([viaje], f(2026, 12, 13))).toHaveLength(0);
    expect(eventosDelDia([viaje], f(2026, 12, 9))).toHaveLength(0);
  });

  it('un evento que termina justo a medianoche no se cuela en el día siguiente', () => {
    const e = evento('noche', f(2026, 12, 10, 23), 60);
    expect(eventosDelDia([e], f(2026, 12, 11))).toHaveLength(0);
    expect(eventosDelDia([e], dia)).toHaveLength(1);
  });

  it('un evento sin duración cuenta en su día', () => {
    expect(eventosDelDia([evento('hito', f(2026, 12, 10, 12), 0)], dia)).toHaveLength(1);
    expect(eventosDelDia([evento('hito', f(2026, 12, 10, 12), 0)], f(2026, 12, 11))).toHaveLength(
      0,
    );
  });

  it('un todo el día de un solo día no pasa al siguiente', () => {
    const e = evento('cumple', f(2026, 12, 10), 1440, true);
    expect(eventosDelDia([e], f(2026, 12, 11))).toHaveLength(0);
    expect(mismoDia(f(2026, 12, 10, 1), f(2026, 12, 10, 23))).toBe(true);
  });
});

describe('formulario: fecha y hora', () => {
  it('ida y vuelta', () => {
    const t = f(2026, 12, 7, 9, 5);
    expect(aCampoFecha(t)).toBe('2026-12-07');
    expect(aCampoHora(t)).toBe('09:05');
    expect(desdeCampos('2026-12-07', '09:05')).toBe(t);
  });

  it('rechaza fechas que no existen o campos vacíos', () => {
    expect(desdeCampos('2026-02-31', '09:00')).toBeNull();
    expect(desdeCampos('2026-13-01', '09:00')).toBeNull();
    expect(desdeCampos('', '09:00')).toBeNull();
    expect(desdeCampos('2026-12-07', '')).toBeNull();
    expect(desdeCampos('2026-12-07', '25:00')).toBeNull();
    expect(desdeCampos('1800-01-01', '10:00')).toBeNull();
    expect(desdeCampos('2028-02-29', '10:00')).not.toBeNull();
  });
});

describe('notas', () => {
  const n = (id: string, o: Partial<NotaVista>): NotaVista => ({
    id,
    titulo: id,
    cuerpo: '',
    etiquetas: [],
    fijada: false,
    proyectoId: null,
    modificado: 0,
    ...o,
  });
  const notas = [
    n('a', {
      titulo: 'Árbol de decisión',
      cuerpo: 'ideas',
      etiquetas: ['trabajo'],
      modificado: 10,
    }),
    n('b', { titulo: 'Compras', cuerpo: 'pan y leche', etiquetas: ['casa'], modificado: 30 }),
    n('c', { titulo: 'Anclada vieja', fijada: true, modificado: 5 }),
    n('d', {
      titulo: 'Reunión',
      cuerpo: 'ARBOL genealógico',
      etiquetas: ['trabajo', 'casa'],
      modificado: 20,
    }),
  ];

  it('ancladas primero y luego las más recientes', () => {
    expect(filtrarNotas(notas, { consulta: '', etiqueta: null }).map((x) => x.id)).toEqual([
      'c',
      'b',
      'd',
      'a',
    ]);
  });

  it('busca sin tildes ni mayúsculas en título, texto y etiquetas', () => {
    expect(filtrarNotas(notas, { consulta: 'arbol', etiqueta: null }).map((x) => x.id)).toEqual([
      'd',
      'a',
    ]);
    expect(filtrarNotas(notas, { consulta: 'LECHE', etiqueta: null }).map((x) => x.id)).toEqual([
      'b',
    ]);
    expect(filtrarNotas(notas, { consulta: 'trabajo', etiqueta: null }).map((x) => x.id)).toEqual([
      'd',
      'a',
    ]);
    expect(filtrarNotas(notas, { consulta: 'nada', etiqueta: null })).toEqual([]);
  });

  it('filtra por etiqueta y cuenta las etiquetas en uso', () => {
    expect(filtrarNotas(notas, { consulta: '', etiqueta: 'casa' }).map((x) => x.id)).toEqual([
      'b',
      'd',
    ]);
    expect(etiquetasEnUso(notas)).toEqual([
      { etiqueta: 'casa', cuenta: 2 },
      { etiqueta: 'trabajo', cuenta: 2 },
    ]);
  });

  it('el título sale del cuerpo si falta', () => {
    expect(tituloDeNota({ titulo: '  Hola ', cuerpo: '' }, 'Sin título')).toBe('Hola');
    expect(tituloDeNota({ titulo: '', cuerpo: '\n## Primera línea\nresto' }, 'Sin título')).toBe(
      'Primera línea',
    );
    expect(tituloDeNota({ titulo: '', cuerpo: '  \n ' }, 'Sin título')).toBe('Sin título');
  });

  it('limpia etiquetas', () => {
    expect(limpiarEtiqueta('  #idea  ')).toBe('idea');
    expect(limpiarEtiqueta('###')).toBeNull();
    expect(limpiarEtiqueta('x'.repeat(100))).toHaveLength(40);
  });
});

describe('vista previa de las notas: solo Markdown sin HTML crudo', () => {
  it('escapa el HTML y filtra los enlaces peligrosos', () => {
    const html = renderizarMarkdown(
      '# Título\n\n<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[malo](javascript:alert(1))\n\n[bueno](https://example.com)',
    );
    expect(html).toContain('<h1>Título</h1>');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('href="javascript:');
    expect(html).toContain('href="https://example.com"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it('no carga imágenes remotas', () => {
    const html = renderizarMarkdown('![x](https://evil.example/track.png)');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('evil.example');
  });
});
