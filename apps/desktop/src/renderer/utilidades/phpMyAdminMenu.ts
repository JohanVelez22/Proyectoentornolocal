import type { DisponibilidadPhpMyAdmin } from '../../shared/api';
import { textos } from '../i18n';
import { textoPma } from './phpmyadmin';

/** Un proyecto cuya base (según su .env) es MySQL o MariaDB: lo que phpMyAdmin puede abrir. */
export interface ProyectoConMysql {
  id: string;
  nombre: string;
  base: string;
}

/** Motores que phpMyAdmin entiende (PostgreSQL y el resto no). */
export const MOTORES_PMA: readonly string[] = ['mysql', 'mariadb'];

export const esMotorPma = (motor: string | null | undefined): boolean =>
  !!motor && MOTORES_PMA.includes(motor);

/** Hay algún MySQL o MariaDB propio encendido (cualquier instancia). */
export function hayMotorMysqlEncendido(
  servicios: readonly { id: string; estado: string }[],
): boolean {
  return servicios.some(
    (s) => s.estado === 'encendido' && (s.id.startsWith('mysql') || s.id.startsWith('mariadb')),
  );
}

/**
 * Por qué el botón «Abrir phpMyAdmin» está apagado, en el idioma de la interfaz (null = se puede
 * abrir). Orden: lo que falta de phpMyAdmin/PHP, luego el motor apagado y por último que ningún
 * proyecto use MySQL o MariaDB. `proyectos` null = todavía se está leyendo.
 */
export function motivoPmaApagado(entrada: {
  disponibilidad: DisponibilidadPhpMyAdmin | null;
  motorEncendido: boolean;
  proyectos: readonly ProyectoConMysql[] | null;
}): string | null {
  const t = textos.q5b.pma;
  const tp = textos.servicios.phpmyadmin;
  const { disponibilidad: d } = entrada;
  if (d && !d.disponible) return textoPma(d) ?? tp.encenderPhp;
  if (!entrada.motorEncendido) return t.encenderMotor;
  if (entrada.proyectos !== null && entrada.proyectos.length === 0) return t.sinProyectos;
  return null;
}
