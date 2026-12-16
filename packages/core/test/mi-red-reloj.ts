import type { RelojEscaneo } from '../src/miRed/escaneo';

/**
 * Reloj virtual del escaneo: `dormir` no espera de verdad. Cuando todos los trabajadores están
 * dormidos (la cola de microtareas vacía), la hora salta al despertador más cercano, así que la
 * hora que ve cada ping es exactamente la de su turno.
 */
export function relojVirtual(): RelojEscaneo & { hora(): number } {
  let t = 0;
  const pendientes: { en: number; despertar: () => void }[] = [];
  let programado = false;
  const avanzar = (): void => {
    programado = false;
    pendientes.sort((a, b) => a.en - b.en);
    const p = pendientes.shift();
    if (!p) return;
    t = Math.max(t, p.en);
    p.despertar();
    if (pendientes.length > 0) programar();
  };
  const programar = (): void => {
    if (programado) return;
    programado = true;
    setImmediate(avanzar);
  };
  return {
    ahora: () => t,
    hora: () => t,
    dormir: (ms, senal) => {
      if (ms <= 0 || senal.aborted) return Promise.resolve();
      return new Promise<void>((resolver) => {
        const e = { en: t + ms, despertar: resolver };
        pendientes.push(e);
        senal.addEventListener(
          'abort',
          () => {
            const i = pendientes.indexOf(e);
            if (i >= 0) pendientes.splice(i, 1);
            resolver();
          },
          { once: true },
        );
        programar();
      });
    },
  };
}
