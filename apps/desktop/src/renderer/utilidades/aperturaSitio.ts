/** Qué impide abrir un sitio, en palabras, y a dónde lleva su arreglo. Puro (sin Vue ni IPC). */
import type { BloqueoSitio, CausaRespuesta, ResultadoRepararProyecto } from '@pel/core';
import { textos } from '../i18n';
import { nombreRequisito } from './requisitosProyecto';

export type AccionApertura =
  'editar' | 'preparar' | 'env' | 'registros' | 'servicios' | 'encender' | null;

const ACCIONES: Readonly<Record<CausaRespuesta, AccionApertura>> = {
  carpeta: 'editar',
  sitio_desconocido: 'editar',
  host_rechazado: null,
  proceso: 'encender',
  php: 'servicios',
  dependencias: 'preparar',
  clave_app: 'preparar',
  compilar: 'preparar',
  base_falta: 'preparar',
  base_tablas: 'preparar',
  base_apagada: 'servicios',
  base_controlador: 'servicios',
  base_clave: 'env',
  sin_portada: null,
  tarda: null,
  error_proyecto: 'registros',
};
export const accionDeCausa = (c: CausaRespuesta): AccionApertura => ACCIONES[c];

export const nombreServicio = (s: string): string =>
  s.startsWith('php-') ? `PHP ${s.slice(4)}` : nombreRequisito(s);

export function textoBloqueo(b: BloqueoSitio): string {
  const t = textos.primerosPasos.final.bloqueos;
  switch (b.tipo) {
    case 'servicio_apagado':
      return t.servicio(nombreServicio(b.servicio));
    case 'falta_version':
      return textos.r19.abre.faltaVersion(nombreServicio(b.servicio), b.pide);
    case 'puerto':
      return t.puerto(b.puerto, b.programa);
    case 'ca':
      return t.ca;
    case 'no_responde':
      return t.noResponde(b.puerto);
    case 'respuesta': {
      const a = textos.r19.abre;
      // Solo se menciona el número cuando el navegador lo enseña como error.
      return b.estado >= 400 ? `${a.codigo(b.estado)} ${a.causas[b.causa]}` : a.causas[b.causa];
    }
  }
}

export const claveBloqueo = (b: BloqueoSitio): string =>
  b.tipo === 'servicio_apagado'
    ? `s-${b.servicio}`
    : b.tipo === 'falta_version'
      ? `v-${b.servicio}`
      : b.tipo === 'puerto'
        ? `p-${b.puerto}`
        : b.tipo;

/**
 * Qué hizo «Reparar todo», en una línea para un aviso: «Esto es lo que se hizo: Instalado
 * Python 3.12.8 · Iniciado uvicorn». Sin pasos, que no había nada que reparar.
 */
export function resumenReparacion(pasos: ResultadoRepararProyecto['pasos']): string {
  const t = textos.r19.abre;
  const hechos = pasos
    .filter((p) => p.ok)
    .map((p) =>
      p.accion === 'configuracion' ? t.pasos.configuracion : `${t.pasos[p.accion]} ${p.nombre}`,
    );
  return hechos.length ? `${t.hecho} ${hechos.join(' · ')}` : t.nadaQueReparar;
}
