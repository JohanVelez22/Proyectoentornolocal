import type { SelectOption } from 'naive-ui';
import { h, type VNodeChild } from 'vue';
import LogoTecnologia from '../componentes/LogoTecnologia.vue';

/**
 * `render-label` de un desplegable cuyas opciones son tecnologías (el `value` es el id): el logo
 * delante del nombre, alineado y con el mismo tamaño en todas las filas y en el valor elegido.
 * Estilo en línea: el menú se monta fuera del componente y no recibe sus estilos con ámbito.
 */
export function etiquetaConLogo(o: SelectOption): VNodeChild {
  return h(
    'span',
    {
      class: 'etiqueta-logo',
      style: { display: 'inline-flex', alignItems: 'center', gap: 'var(--wc-esp-2)' },
    },
    [h(LogoTecnologia, { id: String(o.value) }), String(o.label ?? '')],
  );
}
