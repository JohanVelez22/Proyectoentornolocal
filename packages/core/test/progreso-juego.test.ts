import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AreaJuego } from '../src/herramientas/areaJuego';
import {
  AlmacenProgresoJuego,
  anotarIntento,
  anotarPista,
  anotarSolucion,
  construirTablero,
  diaAnterior,
  diaLocal,
  INSIGNIAS_JUEGO,
  insigniasMerecidas,
  progresoVacio,
  puntosDeReto,
  rachaVigente,
  rangoDe,
  sanearProgreso,
} from '../src/herramientas/progresoJuego';
import { RetosGuiados } from '../src/herramientas/retosGuiados';
import { catalogoRetos } from '../src/herramientas/retosJuego';

const c = catalogoRetos();
const reto = (id: string) => c.retos.find((r) => r.id === id)!;
/** Mediodía local de un día dado: las rachas van por día de calendario local. */
const dia = (d: number): number => new Date(2026, 11, d, 12).getTime();
const SIN_LENGUAJES = { lenguajes: [], enCurso: false };

let base: string;
beforeEach(() => {
  base = mkdtempSync(path.join(os.tmpdir(), 'pel-progreso-'));
});
afterEach(() => {
  rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

describe('puntos y rangos', () => {
  it('cada pista resta un 20 %, el primer intento sin pistas suma 5 y ver la solución deja el 10 %', () => {
    expect(puntosDeReto(1, 0, false, false)).toBe(10);
    expect(puntosDeReto(1, 0, false, true)).toBe(15);
    expect(puntosDeReto(2, 1, false, true)).toBe(16);
    expect(puntosDeReto(3, 3, false, false)).toBe(12);
    expect(puntosDeReto(3, 0, true, true)).toBe(3);
  });

  it('el rango sale de los puntos', () => {
    expect(rangoDe(0)).toEqual({ indice: 0, desde: 0, hasta: 50 });
    expect(rangoDe(50).indice).toBe(1);
    expect(rangoDe(10_000)).toEqual({ indice: 4, desde: 600, hasta: null });
  });
});

describe('intentos, pistas y solución', () => {
  it('un reto da puntos una sola vez y los fallos solo cuentan intentos', () => {
    const p = progresoVacio();
    expect(anotarIntento(p, c, reto('js-01'), false, dia(1)).puntos).toBe(0);
    const g = anotarIntento(p, c, reto('js-01'), true, dia(1));
    expect(g).toMatchObject({ puntos: 10, primeraVez: true, insignias: ['primerReto'] });
    expect(anotarIntento(p, c, reto('js-01'), true, dia(1))).toMatchObject({
      puntos: 0,
      primeraVez: false,
    });
    expect(p.puntos).toBe(10);
    expect(p.retos['js-01']).toMatchObject({ intentos: 3, alPrimero: false });
  });

  it('las pistas se entregan de una en una, hasta tres, y bajan los puntos', () => {
    const p = progresoVacio();
    expect([1, 2, 3, 4].map(() => anotarPista(p, reto('py-07')))).toEqual([0, 1, 2, null]);
    expect(anotarIntento(p, c, reto('py-07'), true, dia(1)).puntos).toBe(12);
  });

  it('la solución solo se entrega tras dos intentos (o ya superado) y deja el reto en el 10 %', () => {
    const p = progresoVacio();
    const r = reto('sql-07');
    expect(() => anotarSolucion(p, r)).toThrow(/después de intentarlo/);
    anotarIntento(p, c, r, false, dia(1));
    expect(() => anotarSolucion(p, r)).toThrow();
    anotarIntento(p, c, r, false, dia(1));
    anotarSolucion(p, r);
    expect(p.retos[r.id]!.solucionVista).toBe(true);
    expect(anotarIntento(p, c, r, true, dia(1)).puntos).toBe(3);
    // Ya superado: verla otra vez no cambia nada.
    const otro = reto('js-01');
    anotarIntento(p, c, otro, true, dia(1));
    anotarSolucion(p, otro);
    expect(p.retos[otro.id]!.solucionVista).toBe(false);
  });
});

describe('rachas', () => {
  it('cuenta días seguidos con un reto nuevo y no castiga: solo vuelve a empezar', () => {
    const p = progresoVacio();
    anotarIntento(p, c, reto('js-01'), true, dia(1));
    anotarIntento(p, c, reto('js-02'), true, dia(1));
    expect(p.racha).toMatchObject({ actual: 1, mejor: 1 });
    anotarIntento(p, c, reto('js-03'), true, dia(2));
    anotarIntento(p, c, reto('js-04'), true, dia(3));
    expect(p.racha).toMatchObject({ actual: 3, mejor: 3 });
    expect(p.insignias.racha3).toBeDefined();
    expect(rachaVigente(p, diaLocal(dia(4)))).toBe(3);
    expect(rachaVigente(p, diaLocal(dia(5)))).toBe(0);
    const puntos = p.puntos;
    anotarIntento(p, c, reto('js-05'), true, dia(9));
    expect(p.racha).toMatchObject({ actual: 1, mejor: 3 });
    expect(p.puntos).toBeGreaterThan(puntos);
  });

  it('el día anterior se calcula por calendario', () => {
    expect(diaAnterior('2026-03-01')).toBe('2026-02-28');
    expect(diaAnterior('2027-01-01')).toBe('2026-12-31');
  });
});

describe('insignias y mapa', () => {
  it('se ganan por lo hecho y nunca se pierden', () => {
    const p = progresoVacio();
    for (const r of c.retos.filter((x) => x.lenguaje === 'bash')) {
      anotarIntento(p, c, r, true, dia(1));
    }
    expect(Object.keys(p.insignias).sort()).toEqual(
      ['alPrimero', 'dificil', 'lenguajeCompleto', 'primerReto'].sort(),
    );
    anotarIntento(p, c, reto('js-01'), true, dia(1));
    anotarIntento(p, c, reto('py-01'), true, dia(1));
    expect(p.insignias.poliglota).toBeDefined();
    expect(p.insignias.sinPistas).toBeDefined();
    expect(p.insignias.puntos100).toBeDefined();
    expect(insigniasMerecidas(progresoVacio(), c)).toEqual([]);
  });

  it('el mapa abre los dos retos siguientes y no entrega soluciones, pruebas ocultas ni pistas sin ver', () => {
    const p = progresoVacio();
    anotarIntento(p, c, reto('js-01'), true, dia(1));
    anotarPista(p, reto('js-02'));
    const t = construirTablero(c, p, SIN_LENGUAJES, dia(1));
    const js = t.lenguajes.find((l) => l.lenguaje === 'javascript')!;
    expect(js.retos.map((r) => r.estado).slice(0, 5)).toEqual([
      'superado',
      'abierto',
      'abierto',
      'bloqueado',
      'bloqueado',
    ]);
    expect(js).toMatchObject({ superados: 1, total: 8, puntos: 15, versiones: [] });
    expect(js.retos[1]!.pistas).toHaveLength(1);
    expect(js.retos[1]!.puntosPosibles).toBe(8);
    expect(js.retos[2]!.pistas).toEqual([]);
    const texto = JSON.stringify(t);
    expect(texto).not.toContain('solucion"');
    for (const r of t.lenguajes.flatMap((l) => l.retos)) {
      const original = reto(r.id);
      expect(r.pruebas, r.id).toBe(original.pruebas.length);
      expect(r.ejemplos, r.id).toEqual(
        original.pruebas
          .filter((x) => !x.oculta)
          .map((x) => ({ entrada: x.entrada, esperado: x.esperado })),
      );
      expect(Object.keys(r), r.id).not.toContain('solucion');
    }
    expect(t).toMatchObject({ puntos: 15, superados: 1, total: c.retos.length, sonido: false });
    expect(t.insignias.map((i) => i.id)).toEqual([...INSIGNIAS_JUEGO]);
  });
});

describe('archivo del progreso', () => {
  it('sanea lo que no entiende', () => {
    expect(sanearProgreso('basura')).toEqual(progresoVacio());
    const p = sanearProgreso({
      sonido: 'sí',
      puntos: -5,
      racha: { actual: 9, mejor: 2, ultimoDia: 'ayer' },
      insignias: { primerReto: '2026-12-01T10:00:00.000Z', inventada: 'x', racha3: 'no-es-fecha' },
      retos: { 'js-01': { intentos: 2.9, pistas: 99, superado: 'x' }, '../x': { intentos: 1 } },
    });
    expect(p).toMatchObject({
      sonido: false,
      puntos: 0,
      racha: { actual: 9, mejor: 9, ultimoDia: null },
    });
    expect(Object.keys(p.insignias)).toEqual(['primerReto']);
    expect(p.retos).toEqual({
      'js-01': {
        intentos: 2,
        pistas: 3,
        solucionVista: false,
        superado: null,
        puntos: 0,
        alPrimero: false,
      },
    });
  });

  it('escribe de forma atómica (sin dejar temporales), en orden, y relee lo guardado', async () => {
    const ruta = path.join(base, 'etc', 'juego-progreso.json');
    const a = new AlmacenProgresoJuego({ ruta, ahora: () => dia(1) });
    await Promise.all([
      a.cambiar((p) => void (p.puntos += 1)),
      a.cambiar((p) => void (p.puntos += 10)),
      a.cambiar((p) => void (p.sonido = true)),
    ]);
    expect(readdirSync(path.dirname(ruta))).toEqual(['juego-progreso.json']);
    expect(JSON.parse(readFileSync(ruta, 'utf8'))).toMatchObject({ puntos: 11, sonido: true });
    const b = new AlmacenProgresoJuego({ ruta });
    expect((await b.leer()).puntos).toBe(11);
    await b.reiniciar();
    expect(await b.leer()).toMatchObject({ puntos: 0, sonido: true });
  });

  it('si no se pudo guardar, el cambio no queda en memoria; un archivo dañado empieza de cero', async () => {
    const ruta = path.join(base, 'p.json');
    writeFileSync(ruta, '{ roto');
    let falla = true;
    const a = new AlmacenProgresoJuego({
      ruta,
      escribir: async (r, d) => {
        if (falla) throw new Error('disco lleno');
        writeFileSync(r, d);
      },
    });
    await expect(a.cambiar((p) => void (p.puntos = 50))).rejects.toThrow('disco lleno');
    expect((await a.leer()).puntos).toBe(0);
    falla = false;
    await a.cambiar((p) => void (p.puntos = 7));
    expect((await a.leer()).puntos).toBe(7);
  });
});

describe('RetosGuiados con el Node de esta prueba', () => {
  const montar = () => {
    const area = new AreaJuego({
      versiones: async (l) =>
        l === 'javascript'
          ? { versiones: ['real'], predeterminada: 'real' }
          : { versiones: [], predeterminada: null },
      exe: () => process.execPath,
      carpetaBase: base,
    });
    const almacen = new AlmacenProgresoJuego({
      ruta: path.join(base, 'progreso.json'),
      ahora: () => dia(1),
    });
    return new RetosGuiados({ area, almacen, catalogo: catalogoRetos });
  };

  it('fallar, pedir pista, ver la solución tras dos intentos y superarlo: todo queda guardado', async () => {
    const g = montar();
    const id = 'js-02';
    const mal = await g.probar({ id, codigo: 'console.log(0)', version: null });
    expect(mal.resultado).toMatchObject({ superado: false, total: 4 });
    expect(mal.ganado.puntos).toBe(0);
    await expect(g.solucion(id)).rejects.toMatchObject({
      codigo: 'herramientas.juego_solucion_bloqueada',
    });
    const pista = await g.pista(id);
    expect(pista.pista).toEqual(reto(id).pistas[0]);
    await g.probar({ id, codigo: 'console.log(0)', version: null });
    const { solucion, tablero } = await g.solucion(id);
    expect(solucion).toBe(reto(id).solucion);
    const visto = tablero.lenguajes[1]!.retos.find((r) => r.id === id)!;
    expect(visto).toMatchObject({ intentos: 2, solucionVista: true, solucionDisponible: true });
    const bien = await g.probar({ id, codigo: solucion, version: null });
    expect(bien.resultado.superado).toBe(true);
    expect(bien.ganado).toMatchObject({ puntos: 1, primeraVez: true, insignias: ['primerReto'] });
    expect(bien.tablero).toMatchObject({ puntos: 1, superados: 1, racha: { actual: 1 } });
    expect((await montar().tablero()).puntos).toBe(1);
  }, 60_000);

  it('rechaza un reto que no existe, un lenguaje sin instalar y borrar sin confirmar', async () => {
    const g = montar();
    await expect(g.probar({ id: 'no-99', codigo: 'x' })).rejects.toMatchObject({
      codigo: 'herramientas.juego_invalido',
    });
    await expect(g.probar({ id: 'py-01', codigo: 'print(1)' })).rejects.toMatchObject({
      codigo: 'herramientas.juego_sin_runtime',
    });
    await expect(g.reiniciar({ confirmado: 'true' })).rejects.toMatchObject({
      codigo: 'herramientas.juego_sin_confirmar',
    });
    await expect(g.sonido('sí')).rejects.toMatchObject({ codigo: 'herramientas.juego_invalido' });
    expect((await g.sonido(true)).sonido).toBe(true);
    expect((await g.reiniciar({ confirmado: true })).sonido).toBe(true);
  });
});
