import { onBeforeUnmount, onMounted } from 'vue';
import { cajonHerramienta, type ReceptorArchivos } from '../utilidades/soltarEnHerramienta';

/**
 * Una herramienta que acepta archivos se declara receptora mientras está montada: así todo su
 * cajón (no solo su zona de arrastre) recibe lo que se suelta, y soltar nunca salta a «Info de
 * archivo» (H-11). Solo hay una herramienta visible a la vez.
 */
export function useSoltarEnCajon(receptor: ReceptorArchivos): void {
  onMounted(() => {
    cajonHerramienta.receptor = receptor;
  });
  onBeforeUnmount(() => {
    if (cajonHerramienta.receptor === receptor) cajonHerramienta.receptor = null;
  });
}
