import { lineaTexto, type DepsDoctor, type HallazgoInterno } from '../tipos';
import { fallo } from './comun';

/**
 * Proyectos que no pueden abrir por algo que WolfCore Dev sabe arreglar: piden una versión que no
 * está instalada (PHP de su rama, Python, Node…) o tienen un proceso principal en error. Es una
 * revisión rápida y sin red: no pide la portada de cada sitio. Lo que el usuario apagó a propósito
 * (un servicio parado) no es un fallo y no se avisa.
 *
 * La reparación es la misma de «Reparar todo» (diálogo del sitio, Revisar y Zen-Pas): instala la
 * versión con su huella oficial, regenera la configuración, enciende lo que el proyecto necesita,
 * inicia sus procesos y vuelve a comprobar que abre.
 */
export async function revisarProyectos(d: DepsDoctor): Promise<HallazgoInterno[]> {
  if (!d.proyectos) return [];
  const proyectos = d.proyectos;
  return (await proyectos.listar())
    .filter((p) => p.faltan.length > 0 || p.procesosEnError.length > 0)
    .map((p): HallazgoInterno => {
      const detalle = [...p.faltan, ...p.procesosEnError].join(' · ');
      return {
        id: `proyectos:${p.id}`,
        revision: 'proyectos',
        gravedad: p.faltan.length > 0 ? 'error' : 'aviso',
        codigo: 'doctor.proyecto_con_fallos',
        datos: { proyecto: p.dominio, detalle },
        evidencia: lineaTexto(detalle),
        reparacion: {
          id: 'reparar-proyecto',
          codigo: 'doctor.reparaciones.reparar_proyecto',
          requiereAdmin: false,
          soloInforma: false,
        },
        aplicar: async () => {
          try {
            return await proyectos.reparar(p.id);
          } catch (e) {
            return fallo(e);
          }
        },
      };
    });
}
