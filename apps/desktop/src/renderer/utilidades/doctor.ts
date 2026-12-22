import type { RouteLocationRaw } from 'vue-router';
import { textos, type Textos } from '../i18n';
import { destinoServicio, destinoSitio } from './foco';

/**
 * A dónde lleva "Ver" un hallazgo del Doctor: la tarjeta del servicio (revisión `servicios`) o la
 * del proyecto (`certificados` y `proyectos`). Los demás hallazgos no tienen tarjeta propia: null.
 */
export function destinoHallazgo(h: { id: string; revision: string }): RouteLocationRaw | null {
  const clave = /^[^:]+:(.+)$/.exec(h.id)?.[1];
  if (!clave) return null;
  if (h.revision === 'servicios') return destinoServicio(clave);
  if (h.revision === 'certificados' || h.revision === 'proyectos') return destinoSitio(clave);
  return null;
}

/**
 * Texto de lo que hará una reparación, a partir de su código del núcleo
 * (`doctor.reparaciones.<clave>`). Un código desconocido da '' (no se inventa nada).
 */
export function textoReparacion(codigo: string | undefined): string {
  const prefijo = 'doctor.reparaciones.';
  if (!codigo?.startsWith(prefijo)) return '';
  const clave = codigo.slice(prefijo.length);
  const tabla = textos.doctor.reparaciones as Record<string, string>;
  return Object.hasOwn(tabla, clave) ? tabla[clave]! : '';
}

/** Grupo de la guía («qué significa» y «cómo arreglarlo») de cada código de hallazgo. */
const GRUPO_GUIA: Record<string, string> = {
  'doctor.puerto_ocupado': 'puertoOcupado',
  'doctor.puerto_iis': 'puertoOcupado',
  'doctor.puerto_http_sys': 'puertoOcupado',
  'doctor.puerto_flyenv': 'puertoOcupado',
  'doctor.puerto_xampp': 'puertoOcupado',
  'doctor.puerto_skype': 'puertoOcupado',
  'doctor.puerto_mismo': 'puertoMismo',
  'doctor.puerto_huerfano': 'puertoHuerfano',
  'doctor.puerto_reservado': 'puertoReservado',
  'doctor.ca_por_vencer': 'ca',
  'doctor.ca_vencida': 'ca',
  'doctor.certificado_por_vencer': 'certificado',
  'doctor.certificado_vencido': 'certificado',
  'doctor.hosts_ilegible': 'hosts',
  'doctor.hosts_utf16': 'hosts',
  'doctor.hosts_bloque_duplicado': 'hosts',
  'doctor.hosts_bloque_sin_cierre': 'hosts',
  'doctor.hosts_dominios_faltantes': 'hosts',
  'doctor.hosts_solo_lectura': 'hosts',
  'doctor.firefox_sin_confianza': 'firefox',
  'doctor.path_duplicados': 'pathDuplicados',
  'doctor.path_ajeno_delante': 'pathAjeno',
  'doctor.disco_atencion': 'disco',
  'doctor.disco_critico': 'disco',
  'doctor.entorno_virtualizado': 'entornoVirtualizado',
  'doctor.copia_aislada_antigua': 'copiaAislada',
  'doctor.vcredist_ausente': 'vcredist',
  'doctor.enlazador_msvc_ausente': 'enlazador',
  'doctor.antivirus_sin_exclusion': 'antivirus',
  'doctor.firewall_reglas': 'fwReglas',
  'doctor.firewall_no_comprobado': 'fwNoComprobado',
  'doctor.firewall_reglas_ajenas': 'fwAjenas',
  'doctor.firewall_reglas_acotadas': 'fwAcotadas',
  'doctor.firewall_quitadas': 'fwQuitadas',
  'doctor.servicio_en_error': 'servicio',
  'doctor.proyecto_con_fallos': 'proyecto',
};

/** Qué significa un hallazgo y cómo arreglarlo, o null si el código no tiene guía (no se inventa). */
export function guiaDe(
  codigo: string,
  t: Textos = textos,
): { significa: string; arreglo: string } | null {
  const g = GRUPO_GUIA[codigo];
  if (!g) return null;
  const tabla = t.doctor.guia as Record<string, { significa: string; arreglo: string }>;
  return tabla[g] ?? null;
}

/** Códigos de hallazgo con guía (una prueba comprueba que cubren todos los que emite el núcleo). */
export const CODIGOS_CON_GUIA: readonly string[] = Object.keys(GRUPO_GUIA);

/** Lo que el Doctor vio: código estable del núcleo + datos (nunca una frase). */
export interface EvidenciaVista {
  codigo: string;
  datos: Record<string, string | number>;
  lineas?: EvidenciaVista[];
}

/**
 * Texto de la evidencia en el idioma activo: la plantilla `doctor.evidencias.<codigo>` con los
 * `{datos}` rellenos y, debajo, sus líneas (reglas, perfiles…). Un código desconocido muestra
 * solo el dato `texto`, si lo trae: no se inventa una frase.
 */
export function textoEvidencia(e: EvidenciaVista, t: Textos = textos): string {
  const tabla = t.doctor.evidencias as Record<string, string>;
  const plantilla = Object.hasOwn(tabla, e.codigo) ? tabla[e.codigo]! : '{texto}';
  const cabeza = plantilla.replace(/\{(\w+)\}/g, (_m, k: string) => String(e.datos[k] ?? ''));
  return [cabeza, ...(e.lineas ?? []).map((l) => textoEvidencia(l, t))]
    .filter((x) => x !== '')
    .join('\n');
}
