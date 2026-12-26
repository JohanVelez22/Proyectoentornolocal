import type { Router } from 'vue-router';
import type { OrigenArreglo } from '../../shared/api';
import { solicitudes } from './solicitudes';

/** Un hallazgo que se quiere arreglar: qué hacer, en qué archivos y de dónde viene. */
export interface PedidoSolucion {
  sitioId: string;
  texto: string;
  /** Los archivos exactos donde está el problema (relativos al proyecto). */
  archivos?: string[];
  origen: OrigenArreglo;
  /** `false`: dejarlo escrito sin enviarlo (la persona elige antes con qué modelo). */
  enviar?: boolean;
}

/** Tope de la petición que se deja escrita: caben los casos y sus archivos sin ahogar al modelo. */
const MAX_TEXTO = 6000;
const MAX_ARCHIVOS = 8;

/** `app/x.php:42` → `app/x.php`; una dirección (`/`, `/?id=1`) no es un archivo del proyecto. */
export function archivoDe(donde: string): string | null {
  const ruta = donde.replace(/:\d+(?::\d+)?$/, '').replace(/\\/g, '/');
  return ruta === '' || ruta.startsWith('/') || /[?*<>|"]|^[a-z]+:/i.test(ruta) ? null : ruta;
}
/** Los `.env` nunca van a un modelo: se cambian en «Variables .env». */
export const esEnv = (ruta: string): boolean => /(^|\/)\.env[^/]*$/i.test(ruta);

const irAEditar = (router: Router | null | undefined): void => {
  solicitudes.herramienta = 'editarIa';
  void router?.push({ name: 'herramientas' });
};

/** Lleva el arreglo a «Editar con IA»: allí se ve cada cambio antes de guardarlo. */
export function solucionarConIa(router: Router | null | undefined, p: PedidoSolucion): void {
  const archivos = [...new Set(p.archivos ?? [])].filter((a) => !esEnv(a)).slice(0, MAX_ARCHIVOS);
  solicitudes.editarIa = {
    sitioId: p.sitioId,
    texto: p.texto.slice(0, MAX_TEXTO),
    archivos,
    origen: {
      ...p.origen,
      clave: p.origen.clave.slice(0, 2000),
      titulo: p.origen.titulo.slice(0, 300) || p.origen.seccion,
    },
    enviar: p.enviar ?? true,
  };
  irAEditar(router);
}

/** Abre un arreglo ya propuesto para ver sus cambios, aceptarlos o deshacerlos. */
export function verSolucion(
  router: Router | null | undefined,
  sitioId: string,
  sesion: string,
): void {
  solicitudes.editarIa = { sitioId, sesion };
  irAEditar(router);
}
