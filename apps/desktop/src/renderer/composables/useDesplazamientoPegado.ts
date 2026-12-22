import { computed, nextTick, ref, type Ref } from 'vue';

/**
 * Desplazamiento «pegajoso» de los chats (P1, 11-dic): mientras el asistente escribe, la vista
 * sigue al final SOLO si la persona ya estaba abajo. Si subió a leer, no se la mueve: se cuentan
 * los mensajes nuevos y el botón «Ir al final» la devuelve abajo cuando quiera.
 *
 * - `alDesplazar` va en el `@scroll` de la zona; `alRueda` en su `@wheel` (subir con la rueda
 *   suelta al instante, antes de que llegue el siguiente trozo de la respuesta).
 * - `seguir()` después de cada cambio del contenido (mensaje nuevo o trozo de respuesta);
 *   `seguir({ forzar: true })` cuando lo nuevo es de la persona (lo acaba de enviar) o al abrir.
 */
export const UMBRAL_PEGADO_PX = 48;

export interface OpcionesSeguir {
  /** Bajar aunque la persona esté leyendo arriba (lo envió ella, se abrió la conversación…). */
  forzar?: boolean;
  /** Mensajes nuevos que trae este cambio (se cuentan si no se baja). */
  nuevos?: number;
}

export function useDesplazamientoPegado(
  zona: Ref<HTMLElement | null>,
  opciones: { umbral?: number } = {},
) {
  const umbral = opciones.umbral ?? UMBRAL_PEGADO_PX;
  const pegado = ref(true);
  const nuevos = ref(0);
  /** Última posición vista: subir (aunque sea un poco) suelta, aunque siga cerca del final. */
  let ultimoTop = 0;

  const distanciaAlFinal = (z: HTMLElement): number =>
    z.scrollHeight - z.scrollTop - z.clientHeight;

  function bajar(z: HTMLElement): void {
    z.scrollTop = z.scrollHeight;
    ultimoTop = z.scrollTop;
    pegado.value = true;
    nuevos.value = 0;
  }

  /**
   * Con el panel táctil o arrastrando la barra, cada paso hacia arriba es pequeño: sin mirar la
   * dirección, la vista seguiría «cerca del final» y el siguiente trozo la volvería a bajar. Por
   * eso subir suelta siempre; bajar hasta el umbral vuelve a pegarla.
   */
  function alDesplazar(): void {
    const z = zona.value;
    if (!z) return;
    const distancia = distanciaAlFinal(z);
    const subio = z.scrollTop < ultimoTop - 1;
    ultimoTop = z.scrollTop;
    pegado.value = subio ? distancia <= 1 : distancia <= umbral;
    if (pegado.value) nuevos.value = 0;
  }

  function alRueda(ev: WheelEvent): void {
    const z = zona.value;
    if (ev.deltaY < 0 && z && z.scrollHeight > z.clientHeight) pegado.value = false;
  }

  async function seguir(o: OpcionesSeguir = {}): Promise<void> {
    await nextTick();
    const z = zona.value;
    if (!z) return;
    if (o.forzar || pegado.value) bajar(z);
    else if (o.nuevos) nuevos.value += o.nuevos;
  }

  function irAlFinal(): void {
    const z = zona.value;
    if (z) bajar(z);
  }

  /** El botón se ve si la persona no está abajo (y hay algo por debajo). */
  const mostrarBoton = computed(() => !pegado.value);

  return { pegado, nuevos, mostrarBoton, alDesplazar, alRueda, seguir, irAlFinal };
}
