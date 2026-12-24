/** Abre el diálogo «Informe de la reparación» con lo que encontró e hizo «Reparar todo». */
import type { ResultadoRepararProyecto } from '@pel/core';
import type { DialogApi } from 'naive-ui';
import { h } from 'vue';
import InformeReparacion from '../componentes/InformeReparacion.vue';
import { textos } from '../i18n';
import { informeReparacion } from './informeReparacion';

export function mostrarInformeReparacion(dialog: DialogApi, r: ResultadoRepararProyecto): void {
  const informe = informeReparacion(r);
  const t = textos.r19.abre.informe;
  const opciones = {
    title: t.titulo,
    content: () => h(InformeReparacion, { informe }),
    positiveText: t.entendido,
    autoFocus: false,
    style: { width: 'min(560px, 92vw)' },
  };
  if (informe.abre && informe.lineas.every((l) => l.ok)) dialog.success(opciones);
  else dialog.warning(opciones);
}
