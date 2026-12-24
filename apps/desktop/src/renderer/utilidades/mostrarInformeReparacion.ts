/** Abre el diálogo «Informe de la reparación» con lo que encontró e hizo «Reparar todo». */
import type { ResultadoRepararProyecto } from '@pel/core';
import { NButton, type DialogApi, type MessageApi } from 'naive-ui';
import { h } from 'vue';
import InformeReparacion from '../componentes/InformeReparacion.vue';
import { textos } from '../i18n';
import { informeReparacion, textoInformeReparacion } from './informeReparacion';

export function mostrarInformeReparacion(
  dialog: DialogApi,
  message: MessageApi,
  r: ResultadoRepararProyecto,
): void {
  const informe = informeReparacion(r);
  const t = textos.r19.abre.informe;
  const bien = informe.abre && informe.lineas.every((l) => l.ok);
  const copiar = (): void => {
    navigator.clipboard.writeText(textoInformeReparacion(informe)).then(
      () => message.success(t.copiado),
      () => message.error(textos.errores.desconocido),
    );
  };
  const opciones = {
    title: t.titulo,
    content: () => h(InformeReparacion, { informe }),
    autoFocus: false,
    style: { width: 'min(560px, 92vw)' },
    // Copiar y Entendido en la misma fila, como en los demás diálogos.
    action: () =>
      h('div', { style: 'display:flex;gap:8px;justify-content:flex-end' }, [
        h(
          NButton,
          { type: 'info', ghost: true, 'data-testid': 'informe-copiar', onClick: copiar },
          () => t.copiar,
        ),
        h(
          NButton,
          {
            type: bien ? 'success' : 'warning',
            ghost: true,
            'data-testid': 'informe-entendido',
            onClick: () => d.destroy(),
          },
          () => t.entendido,
        ),
      ]),
  };
  const d = bien ? dialog.success(opciones) : dialog.warning(opciones);
}
