import { textos } from '../i18n';
import type { AlertaPanel } from './metricas';

/** Un problema detectado en el equipo (lo que Inicio llama «Problemas detectados»). */
export interface Problema {
  clave: string;
  texto: string;
  /** `aviso`: algo por hacer que no es una avería (los dominios sin registrar en hosts). */
  tipo: 'error' | 'info' | 'aviso';
  alerta?: AlertaPanel;
}

/**
 * Los problemas de Inicio, en un solo sitio (D54c): la memoria alta no entra (es una insignia de su
 * tarjeta); el error de muestreo y los puertos ocupados sí. La pastilla, la campana y el bloque de
 * Inicio leen esta misma lista, así que nunca discrepan.
 */
export function calcularProblemas(d: {
  errorMuestreo: string | null;
  errorPuertos: boolean;
  alertas: readonly AlertaPanel[];
  /** Dominios de los sitios que faltan en el archivo hosts (un solo problema, con su botón). */
  hostsPendientes?: number;
}): Problema[] {
  const t = textos.panel;
  return [
    ...((d.hostsPendientes ?? 0) > 0
      ? [{ clave: 'hosts', texto: textos.inicio.hosts.titulo, tipo: 'aviso' as const }]
      : []),
    ...(d.errorMuestreo
      ? [{ clave: 'muestreo', texto: t.errorMuestreo(d.errorMuestreo), tipo: 'error' as const }]
      : []),
    ...d.alertas
      .filter((a) => a.tipo !== 'ramAlta')
      .map((a) => ({
        clave: a.clave,
        texto: a.texto,
        // Un programa suelto ya abierto fuera de la app no es una avería: se informa sin alarma.
        // Tampoco un proceso suelto que quedó escuchando en un puerto (segunda pasada del 15 dic):
        // no es un fallo de la persona ni le impide trabajar. El rojo queda para el conflicto real.
        tipo: a.tipo === 'conflicto' ? ('error' as const) : ('info' as const),
        alerta: a,
      })),
    ...(d.errorPuertos
      ? [{ clave: 'puertos', texto: t.alertas.errorPuertos, tipo: 'info' as const }]
      : []),
  ];
}

/** Número de la insignia de la campana: avisos sin leer más problemas detectados. */
export function cuentaCampana(noLeidos: number, problemas: number): number {
  return noLeidos + problemas;
}
