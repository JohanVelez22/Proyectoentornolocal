import type { InfoRuta } from '@pel/core';
import { markRaw } from 'vue';
import { api } from '../api';
import { router } from '../router';
import { solicitudes } from './solicitudes';

/**
 * Abre «Info de archivo» con un archivo o una carpeta soltado en la ventana o elegido con el
 * selector (D55). El `File` solo se entrega al preload, que saca su ruta con
 * `webUtils.getPathForFile`; el proceso principal la valida y la registra. Aquí no hay ninguna
 * ruta escrita por la interfaz. Solo lectura.
 */
export async function abrirInfoArchivo(archivo: unknown): Promise<InfoRuta> {
  const info = await api().infoArchivo.elegir(archivo);
  // El `File` se guarda sin proxy (un Blob no funciona dentro de uno) solo para la miniatura.
  solicitudes.archivoFile =
    typeof archivo === 'object' && archivo !== null ? markRaw(archivo) : null;
  solicitudes.archivoInfo = info;
  solicitudes.herramienta = 'infoArchivo';
  void router.push({ name: 'herramientas' });
  return info;
}
