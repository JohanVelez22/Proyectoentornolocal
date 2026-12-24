/**
 * El informe de «Reparar todo» en palabras: qué encontró (lo que faltaba, lo apagado, lo parado),
 * qué hizo con cada cosa, qué no pudo hacer y por qué, y si el proyecto ya abre. Puro (sin Vue ni
 * IPC) para usarlo igual en la tarjeta del proyecto, en Procesos y en Versiones.
 */
import type { ResultadoRepararProyecto } from '@pel/core';
import { textos } from '../i18n';
import { textoBloqueo } from './aperturaSitio';
import { mensajeDeError } from './errores';

export interface LineaInforme {
  ok: boolean;
  /** Qué encontró y qué hizo («PostgreSQL estaba apagado: se encendió.»). */
  texto: string;
  /** Si falló: el motivo ya traducido. */
  detalle?: string;
}

export interface InformeReparacion {
  lineas: LineaInforme[];
  /** Ya abre (no queda nada que lo impida). */
  abre: boolean;
  url: string;
  /** Lo que todavía impide abrirlo, con una ayuda cuando el arreglo es de la persona. */
  pendientes: { texto: string; ayuda?: string }[];
}

export function informeReparacion(r: ResultadoRepararProyecto): InformeReparacion {
  const t = textos.r19.abre.informe;
  const lineas = r.pasos.map((p): LineaInforme => {
    const tabla = p.ok ? t.hecho : t.fallo;
    const texto = p.accion === 'configuracion' ? tabla.configuracion : tabla[p.accion](p.nombre);
    return p.ok || !p.error
      ? { ok: p.ok, texto }
      : { ok: false, texto, detalle: mensajeDeError(p.error) };
  });
  const pendientes = r.comprobacion.bloqueos.map((b) =>
    b.tipo === 'puerto'
      ? { texto: textoBloqueo(b), ayuda: t.puertoAjeno }
      : { texto: textoBloqueo(b) },
  );
  return { lineas, abre: pendientes.length === 0, url: r.comprobacion.url, pendientes };
}

/** El informe como texto plano, para copiarlo o pegarlo en una pregunta a Zen-Pas. */
export function textoInformeReparacion(i: InformeReparacion): string {
  const t = textos.r19.abre.informe;
  return [
    t.titulo,
    ...i.lineas.map((l) => `${l.ok ? '✓' : '✗'} ${l.texto}${l.detalle ? ` (${l.detalle})` : ''}`),
    i.abre ? t.abre(i.url) : t.noAbre,
    ...i.pendientes.map((p) => `- ${p.texto}${p.ayuda ? ` ${p.ayuda}` : ''}`),
  ].join('\n');
}
