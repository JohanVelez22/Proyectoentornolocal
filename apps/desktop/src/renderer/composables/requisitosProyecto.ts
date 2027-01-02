/**
 * Requisitos de «Nuevo proyecto»: los lee del núcleo (qué necesita el tipo elegido y qué falta) y
 * los instala en un solo paso guiado, de uno en uno y con su avance, desde el catálogo con su
 * huella oficial (las mismas instalaciones que Servicios › Versiones). Una fila que falla se
 * reintenta sola, sin repetir las que ya quedaron.
 */
import { onBeforeUnmount, ref, watch } from 'vue';
import type { ProgresoInstalacion, RequisitoProyecto, TipoGenerador } from '../../shared/api';
import { api, plano } from '../api';
import { useServicios } from '../stores/servicios';
import { avisarRespaldoInstalacion } from '../utilidades/avisoInstalacion';
import { mensajeDeError } from '../utilidades/errores';
import {
  aFila,
  filaLista,
  porInstalar,
  type FilaRequisito,
} from '../utilidades/requisitosProyecto';

export interface ConsultaRequisitos {
  tipo: TipoGenerador;
  plantilla?: string;
  starterKit?: 'ninguno' | 'react' | 'vue' | 'livewire';
}

/**
 * `leer`: de dónde salen los requisitos. Por omisión, los del tipo de «Nuevo proyecto»; el asistente
 * de importar un `.wolfcore` pasa el suyo (los del proyecto del archivo).
 */
export function useRequisitosProyecto<Q = ConsultaRequisitos>(
  consulta: () => Q | null,
  leer: (q: Q) => Promise<RequisitoProyecto[]> = (q) =>
    api().proyectos.requisitos(plano(q as unknown as ConsultaRequisitos)),
) {
  const servicios = useServicios();
  const filas = ref<FilaRequisito[]>([]);
  const cargando = ref(false);
  const error = ref<string | null>(null);
  const instalando = ref(false);
  let turno = 0;

  async function cargar(): Promise<void> {
    const q = consulta();
    const n = ++turno;
    if (!q) {
      filas.value = [];
      return;
    }
    cargando.value = true;
    error.value = null;
    try {
      const r = await leer(q);
      if (n === turno) filas.value = r.map(aFila);
    } catch (e) {
      if (n === turno) {
        filas.value = [];
        error.value = mensajeDeError(e);
      }
    } finally {
      if (n === turno) cargando.value = false;
    }
  }

  watch(
    () => JSON.stringify(consulta()),
    () => {
      if (!instalando.value) void cargar();
    },
    { immediate: true },
  );

  /** El avance solo se escucha mientras se instala (y se suelta al terminar o al cerrar). */
  let baja: (() => void) | null = null;
  const escuchar = (): void => {
    baja ??= api().on('instalacion:progreso', alProgreso);
  };
  const soltar = (): void => {
    baja?.();
    baja = null;
  };
  onBeforeUnmount(soltar);

  function alProgreso(p: ProgresoInstalacion): void {
    const f = filas.value.find(
      (x) =>
        x.servicio === p.servicio &&
        // Composer se instala con la versión del catálogo fijo: se sigue solo por servicio.
        (x.version === p.version || x.servicio === 'composer') &&
        x.fase !== null &&
        x.fase !== 'listo',
    );
    if (!f) return;
    f.porcentaje = Math.round(p.porcentaje);
    if (p.fase !== 'listo' && p.fase !== 'error') f.fase = p.fase;
  }

  async function instalarFila(f: FilaRequisito): Promise<void> {
    f.fase = 'descargando';
    f.porcentaje = 0;
    f.mensaje = null;
    try {
      // Composer por su propia acción: además deja `composer` en la terminal (shims) con el PHP.
      if (f.servicio === 'composer') await api().composer.instalar();
      else {
        const r = await api().instalador.instalar({ servicio: f.servicio, version: f.version! });
        // Si quedó una versión anterior (conda-forge sin la pedida), la fila la refleja y se avisa.
        if (r && r.version !== r.pedida) f.version = r.version;
        avisarRespaldoInstalacion(f.servicio, r);
      }
      f.fase = 'listo';
      f.porcentaje = 100;
      await servicios.cargarInstalados(f.servicio).catch(() => undefined);
    } catch (e) {
      f.fase = 'error';
      f.mensaje = mensajeDeError(e);
    }
  }

  /**
   * Instala en orden (servidor web, PHP, Composer, runtimes) lo que falta. true si todo quedó
   * instalado. Lo que falla queda con su error y su «Reintentar»; lo demás sigue.
   */
  async function instalarFalta(): Promise<boolean> {
    if (instalando.value) return false;
    instalando.value = true;
    escuchar();
    const habiaPhp = filas.value.some((f) => f.servicio === 'php' && f.estado === 'listo');
    try {
      const cola = porInstalar(filas.value);
      for (const f of cola) f.fase = 'esperando';
      for (const f of cola) await instalarFila(f);
      // El primer PHP queda como el de la terminal y de Composer (igual que en primeros pasos).
      const php = filas.value.find((f) => f.servicio === 'php' && f.fase === 'listo');
      if (php?.rama && !habiaPhp) {
        await api()
          .composer.cambiarPhpPorDefecto(php.rama)
          .catch(() => undefined);
      }
    } finally {
      instalando.value = false;
      soltar();
    }
    return filas.value.every(filaLista);
  }

  /** Reintenta solo una fila que falló. */
  async function reintentar(f: FilaRequisito): Promise<void> {
    if (instalando.value) return;
    instalando.value = true;
    escuchar();
    try {
      await instalarFila(f);
    } finally {
      instalando.value = false;
      soltar();
    }
  }

  return { filas, cargando, error, instalando, cargar, instalarFalta, reintentar };
}
