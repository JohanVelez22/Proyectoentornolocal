import type { EstadoOhMyPosh, EstadoWslGuiado } from '@pel/core';
import type {
  EstadoMaquinaPodman,
  EstadoMotor,
  EstadoSandboxGuiado,
  MotorContenedores,
} from '../../shared/api';
import type { EstadoPaso } from './asistentePasos';

/**
 * Estado de cada paso de los cuatro asistentes de P3 (WSL, Windows Sandbox, Oh My Posh y
 * Contenedores). Son funciones puras: reciben lo que el núcleo acaba de comprobar (y, como mucho,
 * lo que esta ventana está haciendo ahora mismo) y devuelven un estado por paso. Nada se guarda:
 * al volver a la pantalla o tras reiniciar el equipo, se vuelve a leer y se recalcula.
 */
const todos = <K extends string>(ids: readonly K[], e: EstadoPaso): Record<K, EstadoPaso> =>
  Object.fromEntries(ids.map((i) => [i, e])) as Record<K, EstadoPaso>;

/* ───────────── WSL ───────────── */

export const PASOS_WSL = ['activar', 'reiniciar', 'distro', 'usuario', 'comprobar'] as const;
export type IdPasoWsl = (typeof PASOS_WSL)[number];

/** Lo que esta ventana sabe de la sesión (no sale del diagnóstico). */
export interface SesionWsl {
  /** Hay una instalación en marcha (el permiso de administrador está pedido). */
  instalando: boolean;
  /** La instalación de esta sesión terminó y pidió reiniciar. */
  reinicioNecesario: boolean;
}

export function estadosWsl(e: EstadoWslGuiado | null, s: SesionWsl): Record<IdPasoWsl, EstadoPaso> {
  if (e === null) return todos(PASOS_WSL, 'pendiente');
  const motor = e.motor === 'si';
  const hayDistro = e.etapa === 'listo';
  // Un reinicio pendiente solo cuenta como «WSL activado» si las características no dicen «no».
  const caracteristicas = e.maquinaVirtual !== 'no' && e.subsistema !== 'no';
  const activado =
    motor || s.reinicioNecesario || (e.etapa === 'reinicio-pendiente' && caracteristicas);
  return {
    activar: motor
      ? 'hecho'
      : e.virtualizacion === 'no'
        ? 'error'
        : activado
          ? 'hecho'
          : s.instalando
            ? 'en-curso'
            : 'pendiente',
    reiniciar: motor ? 'hecho' : activado && e.virtualizacion !== 'no' ? 'reinicio' : 'pendiente',
    distro: hayDistro ? 'hecho' : motor && s.instalando ? 'en-curso' : 'pendiente',
    usuario: hayDistro && e.usuarioCreado === 'si' ? 'hecho' : 'pendiente',
    comprobar: hayDistro && e.usuarioCreado !== 'no' ? 'hecho' : 'pendiente',
  };
}

/* ───────────── Windows Sandbox ───────────── */

export const PASOS_SANDBOX = ['requisitos', 'activar', 'reiniciar', 'abrir'] as const;
export type IdPasoSandbox = (typeof PASOS_SANDBOX)[number];

export function estadosSandbox(
  e: EstadoSandboxGuiado | null,
  s: { activando: boolean },
): Record<IdPasoSandbox, EstadoPaso> {
  if (e === null) return todos(PASOS_SANDBOX, 'pendiente');
  if (e.disponible) return todos(PASOS_SANDBOX, 'hecho');
  const base = todos(PASOS_SANDBOX, 'pendiente');
  switch (e.motivo) {
    case 'reinicio-pendiente':
      return { ...base, requisitos: 'hecho', activar: 'hecho', reiniciar: 'reinicio' };
    case 'no-activada':
      return {
        ...base,
        requisitos: 'hecho',
        // Sin poder confirmar la edición no se ofrece activar: se explica qué hacer.
        activar: s.activando ? 'en-curso' : e.activable === true ? 'pendiente' : 'error',
      };
    // Home, otro sistema o virtualización apagada: el equipo no pasa la comprobación.
    default:
      return { ...base, requisitos: 'error' };
  }
}

/* ───────────── Oh My Posh ───────────── */

export const PASOS_OMP = ['politica', 'programa', 'fuente', 'perfil', 'resultado'] as const;
export type IdPasoOmp = (typeof PASOS_OMP)[number];
/** La política de ejecución es de PowerShell: en Linux y macOS ese paso no existe. */
export const pasosOmp = (windows: boolean): readonly IdPasoOmp[] =>
  windows ? PASOS_OMP : PASOS_OMP.filter((p) => p !== 'politica');

export function estadosOmp(
  e: EstadoOhMyPosh | null,
  s: { instalando: boolean; aplicando: boolean },
): Record<IdPasoOmp, EstadoPaso> {
  if (e === null) return todos(PASOS_OMP, 'pendiente');
  const listo = e.instalado && e.integridad === 'ok';
  const enPerfil = e.perfiles.some((p) => p.instalado && p.hayBloque);
  const bloquea = e.politica?.bloquea === true;
  return {
    // Fijada por la organización no se puede cambiar desde aquí: se dice.
    politica:
      e.politica === null
        ? 'pendiente'
        : !bloquea
          ? 'hecho'
          : e.politica.porDirectiva
            ? 'error'
            : 'pendiente',
    programa: listo
      ? 'hecho'
      : e.integridad === 'alterado'
        ? 'error'
        : s.instalando
          ? 'en-curso'
          : 'pendiente',
    fuente: e.fuenteNerd === 'detectada' ? 'hecho' : 'pendiente',
    perfil: enPerfil ? 'hecho' : s.aplicando ? 'en-curso' : 'pendiente',
    resultado: enPerfil && listo && !bloquea ? 'hecho' : 'pendiente',
  };
}

/* ───────────── Contenedores ───────────── */

export const PASOS_CONTENEDORES = ['motor', 'instalar', 'maquina', 'prueba'] as const;
export type IdPasoContenedores = (typeof PASOS_CONTENEDORES)[number];

/**
 * Motor que se propone: el que ya está instalado (Docker si están los dos, que es el habitual) y,
 * sin ninguno, Podman: es libre, ligero y no necesita licencia en empresas.
 */
export function motorRecomendado(motores: readonly EstadoMotor[] | null): MotorContenedores {
  const instalado = (m: MotorContenedores): boolean =>
    motores?.some((x) => x.motor === m && x.ruta !== null) ?? false;
  if (instalado('docker')) return 'docker';
  return 'podman';
}

/** Motor ya decidido sin preguntar: el único instalado, o el que responde. Null si hay que elegir. */
export function motorDetectado(motores: readonly EstadoMotor[] | null): MotorContenedores | null {
  const instalados = (motores ?? []).filter((m) => m.ruta !== null);
  if (instalados.length === 0) return null;
  return (instalados.find((m) => m.responde) ?? instalados[0]!).motor;
}

export interface EntradaContenedores {
  motores: readonly EstadoMotor[] | null;
  /** Motor elegido (detectado o escogido en el paso 1). */
  elegido: MotorContenedores | null;
  /** Máquina de Podman (solo cuenta con Podman elegido). */
  maquina: EstadoMaquinaPodman | null;
  /** La imagen del contenedor de prueba ya está en el motor. */
  pruebaHecha: boolean;
  instalando: boolean;
  probando: boolean;
  /** La última prueba de esta sesión falló. */
  pruebaFallo: boolean;
}

export function estadosContenedores(
  x: EntradaContenedores,
): Record<IdPasoContenedores, EstadoPaso> {
  const base = todos(PASOS_CONTENEDORES, 'pendiente');
  if (x.elegido === null) return base;
  const m = x.motores?.find((y) => y.motor === x.elegido) ?? null;
  const instalado = m !== null && m.ruta !== null;
  const responde = m?.responde === true;
  let maquina: EstadoPaso = 'pendiente';
  if (responde) maquina = 'hecho';
  else if (instalado && x.elegido === 'podman' && x.maquina) {
    if (x.maquina.operacion !== null || x.maquina.estado === 'encendiendo') maquina = 'en-curso';
    else if (x.maquina.estado === 'desconocido') maquina = 'error';
  }
  return {
    motor: 'hecho',
    instalar: instalado ? 'hecho' : x.instalando ? 'en-curso' : 'pendiente',
    maquina,
    prueba:
      responde && x.pruebaHecha
        ? 'hecho'
        : x.probando
          ? 'en-curso'
          : responde && x.pruebaFallo
            ? 'error'
            : 'pendiente',
  };
}
