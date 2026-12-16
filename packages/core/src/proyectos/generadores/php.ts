import type { PasoReceta } from '../config';
import { dominioDe, paso, pasoSitio, type Generador, type PedidoProyecto } from './comun';

/**
 * «Página PHP de inicio»: un `index.php` de una plantilla interna y el sitio con PHP. No descarga
 * nada ni crea base (asistente de primeros pasos y Nuevo proyecto).
 */
export const generadorPhp: Generador = {
  tipoSitio: 'personalizado',
  dominio: dominioDe,
  motorPorDefecto: () => null,
  pasos(p: PedidoProyecto): PasoReceta[] {
    return [
      paso('copiar-plantilla-interna', 'Crear la página de inicio (index.php)', {
        plantilla: 'php',
        nombre: p.nombre,
      }),
      pasoSitio(p, generadorPhp),
    ];
  },
};
