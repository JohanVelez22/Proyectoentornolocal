/** Constantes del Reloj (P10). Sin importaciones: la ventana también las usa. */

export const SONIDOS_RELOJ = [
  'campana',
  'pulso',
  'digital',
  'suave',
  // 17-dic: melodías largas; las cuatro últimas, fuertes.
  'marimba',
  'amanecer',
  'radar',
  'movil',
  'telefono',
  'despertador',
  'sirena',
] as const;
export type SonidoReloj = (typeof SONIDOS_RELOJ)[number];

export const LIMITES_RELOJ = {
  alarmas: 50,
  temporizadores: 10,
  zonas: 12,
  etiqueta: 80,
  /** Un temporizador dura de 1 segundo a 24 horas. */
  temporizadorMinMs: 1000,
  temporizadorMaxMs: 24 * 3_600_000,
  posponerMin: 60,
} as const;
