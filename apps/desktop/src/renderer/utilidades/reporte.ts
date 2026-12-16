import { anonimizar, textoReporte, textoResumen, type ResumenTecnico } from '@pel/core';
import { textos } from '../i18n';
import { rellenar } from './equipo';

/**
 * «Reportar un problema»: el texto que la persona ve entero y copia. El resumen técnico llega del
 * proceso principal ya sin datos privados; aquí solo se le ponen los rótulos del idioma y se junta
 * con lo que la persona escribió (que también pasa por el ocultador de secretos).
 */
export interface RespuestasReporte {
  hacia: string;
  esperaba: string;
  paso: string;
}

export function textoDelResumen(resumen: ResumenTecnico): string {
  const r = textos.reporte.resumen;
  return textoResumen(resumen, {
    titulo: r.titulo,
    app: textos.app.nombre,
    sistema: r.sistema,
    servicios: r.servicios,
    sinVersion: r.sinVersion,
    estados: {
      encendido: r.encendido,
      apagado: r.apagado,
      iniciando: r.iniciando,
      error: r.error,
      externo: r.externo,
    },
    errores: r.errores,
    sinErrores: r.sinErrores,
    sinCodigo: r.sinCodigo,
  });
}

/** El reporte completo; `resumen` null = la persona no lo incluye (o no se pudo preparar). */
export function armarReporte(
  respuestas: RespuestasReporte,
  resumen: ResumenTecnico | null,
): string {
  return textoReporte(
    { ...respuestas, resumen: resumen ? textoDelResumen(resumen) : null },
    textos.reporte.encabezados,
  );
}

/** Tope del error que se deja escrito en «¿Qué pasó?» al reportar desde un aviso de error. */
export const MAX_ERROR_REPORTE = 600;

/** «En Servicios: no se pudo…»: el error de un aviso, limpio y recortado, para la tercera pregunta. */
export function pasoDesdeError(herramienta: string, error: string): string {
  const limpio = anonimizar(error).replace(/\s+/g, ' ').trim();
  const corto =
    limpio.length > MAX_ERROR_REPORTE ? `${limpio.slice(0, MAX_ERROR_REPORTE)}…` : limpio;
  return rellenar(textos.reporte.errorEn, { herramienta, error: corto });
}
