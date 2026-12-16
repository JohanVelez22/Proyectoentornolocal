import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';
import { useIa } from '../src/renderer/stores/ia';

// G0: la interfaz enseña el avance de TODO el modelo (no solo la capa), la velocidad, lo que falta
// y, al terminar, cuánto tardó cada fase.
beforeEach(() => setActivePinia(createPinia()));

describe('progreso de una descarga de modelo en el store', () => {
  it('guarda el avance general, la velocidad y el tiempo restante', async () => {
    const ia = useIa();
    // Se simula una descarga en curso con el evento `ia:progreso`.
    ia.descargas['llama3.2'] = {
      modelo: 'llama3.2',
      estado: 'descargando',
      fase: 'preparando',
      completado: 0,
      total: 0,
    };
    ia.aplicarProgreso({
      modelo: 'llama3.2',
      estado: 'pulling abc',
      completado: 100,
      total: 1000,
      general: { completado: 100, total: 4000, bytesPorSegundo: 50, segundosRestantes: 78 },
    });
    expect(ia.descargas['llama3.2']).toMatchObject({
      fase: 'descargando',
      general: { completado: 100, total: 4000, bytesPorSegundo: 50 },
      segundosRestantes: 78,
    });
  });

  it('los tiempos por fase llegan aunque el evento final se retrase tras «listo»', () => {
    const ia = useIa();
    ia.descargas['x'] = {
      modelo: 'x',
      estado: 'listo',
      fase: 'listo',
      completado: 0,
      total: 0,
    };
    const tiempos = {
      respuesta: 5,
      primerDato: 300,
      manifiesto: 400,
      descarga: 4050,
      verificacion: 700,
      escritura: 20,
      total: 5170,
    };
    ia.aplicarProgreso({
      modelo: 'x',
      estado: 'success',
      completado: 0,
      total: 0,
      tiemposMs: tiempos,
    });
    expect(ia.descargas['x']?.tiemposMs).toEqual(tiempos);
    expect(ia.descargas['x']?.estado).toBe('listo');
  });
});
