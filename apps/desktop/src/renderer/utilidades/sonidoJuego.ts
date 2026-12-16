/**
 * Sonido de los retos guiados (P7): tres notas cortas de onda cuadrada, sintetizadas con Web Audio
 * (sin archivos). Solo suena si el usuario lo encendió, y nunca con «reducir movimiento» activo:
 * quien pide menos estímulos tampoco quiere el timbre.
 */
export interface NotaJuego {
  f: number;
  t: number;
  d: number;
}

export const NOTAS_RETO_SUPERADO: readonly NotaJuego[] = [
  { f: 523.25, t: 0, d: 0.09 },
  { f: 659.25, t: 0.1, d: 0.09 },
  { f: 783.99, t: 0.2, d: 0.18 },
];

export function movimientoReducido(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
  );
}

/** ¿Debe sonar? Apagado por omisión; el ajuste del usuario manda y «reducir movimiento» lo calla. */
export const debeSonar = (activo: boolean, reducido: boolean): boolean => activo && !reducido;

let contexto: AudioContext | null = null;

/** Toca la secuencia; devuelve false si no sonó (apagado, sin Web Audio o sin permiso). */
export function sonarRetoSuperado(activo: boolean): boolean {
  if (!debeSonar(activo, movimientoReducido())) return false;
  try {
    const Ctor = window.AudioContext;
    if (!Ctor) return false;
    contexto ??= new Ctor();
    const ac = contexto;
    if (ac.state === 'suspended') void ac.resume().catch(() => undefined);
    const inicio = ac.currentTime + 0.02;
    for (const n of NOTAS_RETO_SUPERADO) {
      const osc = ac.createOscillator();
      const ganancia = ac.createGain();
      const t0 = inicio + n.t;
      osc.type = 'square';
      osc.frequency.value = n.f;
      ganancia.gain.setValueAtTime(0.0001, t0);
      ganancia.gain.exponentialRampToValueAtTime(0.08, t0 + 0.01);
      ganancia.gain.exponentialRampToValueAtTime(0.0001, t0 + n.d);
      osc.connect(ganancia).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + n.d + 0.03);
    }
    return true;
  } catch {
    return false;
  }
}
