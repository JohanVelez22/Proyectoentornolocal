import type { DepsDoctor, HallazgoInterno } from '../tipos';

/**
 * Avisa si la app corre dentro de una copia aislada (paquete MSIX), p. ej. lanzada desde la
 * terminal de otra app empaquetada. Solo informa: no hay nada que WolfCore Dev arregle por su
 * cuenta (hay que abrirlo desde el menú Inicio).
 */
export async function revisarVirtualizacion(d: DepsDoctor): Promise<HallazgoInterno[]> {
  if (typeof d.plataforma.entornoVirtualizado !== 'function') return [];
  const e = await d.plataforma.entornoVirtualizado(d.carpetaDatos);
  if (!e.virtualizado) return [];
  return [
    {
      id: 'virtualizacion:aislada',
      revision: 'virtualizacion',
      gravedad: 'aviso',
      codigo: 'doctor.entorno_virtualizado',
      datos: {},
      evidencia: {
        codigo: 'entorno_virtualizado',
        datos: { paquete: e.paquete ?? e.copiaAislada ?? '' },
      },
    },
  ];
}
