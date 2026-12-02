import { generadorCodeigniter3, generadorCodeigniter4 } from './codeigniter';
import type { Generador, TipoGenerador } from './comun';
import { generadorCli, IDS_PLANTILLA_CLI, type TipoPlantillaCli } from './cli';
import { generadorEstatico } from './estatico';
import { generadorFastapi } from './fastapi';
import { generadorLaravel } from './laravel';
import { generadorPhp } from './php';
import { generadorSymfony } from './symfony';
import { generadorWordpress } from './wordpress';

export {
  PLANTILLAS_CLI,
  IDS_PLANTILLA_CLI,
  esPlantillaCli,
  type DefPlantillaCli,
  type TipoPlantillaCli,
} from './cli';
export { generadorBaseDe, generadorDePlantilla, pasosOmitidosDePlantilla } from './plantilla';
export {
  TIPOS_GENERADOR,
  VERSION_WORDPRESS,
  type Generador,
  type PedidoProyecto,
  type TipoGenerador,
} from './comun';

const GENERADORES: Record<TipoGenerador, Generador> = {
  laravel: generadorLaravel,
  codeigniter4: generadorCodeigniter4,
  codeigniter3: generadorCodeigniter3,
  symfony: generadorSymfony,
  fastapi: generadorFastapi,
  wordpress: generadorWordpress,
  estatico: generadorEstatico,
  php: generadorPhp,
  ...(Object.fromEntries(IDS_PLANTILLA_CLI.map((id) => [id, generadorCli(id)])) as Record<
    TipoPlantillaCli,
    Generador
  >),
};

/** El generador de un tipo de proyecto nuevo. */
export function generador(tipo: TipoGenerador): Generador {
  return GENERADORES[tipo];
}
