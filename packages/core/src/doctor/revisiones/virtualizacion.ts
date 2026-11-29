import type { DepsDoctor, HallazgoInterno } from '../tipos';

/**
 * Avisa de dos cosas distintas, ambas solo informativas (no hay nada que WolfCore Dev arregle por
 * su cuenta):
 * - este proceso corre dentro de una copia aislada (paquete MSIX), p. ej. lanzado desde la terminal
 *   de otra app empaquetada: hay que abrirlo desde el menú Inicio;
 * - existe una copia aislada antigua de los datos (de una ejecución anterior así): no es la
 *   carpeta real y puede traer datos viejos.
 */
export async function revisarVirtualizacion(d: DepsDoctor): Promise<HallazgoInterno[]> {
  if (typeof d.plataforma.entornoVirtualizado !== 'function') return [];
  const e = await d.plataforma.entornoVirtualizado(d.carpetaDatos);
  const res: HallazgoInterno[] = [];
  if (e.virtualizado) {
    res.push({
      id: 'virtualizacion:aislada',
      revision: 'virtualizacion',
      gravedad: 'aviso',
      codigo: 'doctor.entorno_virtualizado',
      datos: {},
      evidencia: { codigo: 'proceso_aislado', datos: { paquete: e.paquete ?? '' } },
    });
  }
  if (e.copiaAislada !== null) {
    res.push({
      id: 'virtualizacion:copia',
      revision: 'virtualizacion',
      gravedad: 'aviso',
      codigo: 'doctor.copia_aislada_antigua',
      datos: {},
      evidencia: { codigo: 'copia_aislada', datos: { ruta: e.copiaAislada } },
    });
  }
  return res;
}
