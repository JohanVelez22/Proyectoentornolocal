<script setup lang="ts">
/**
 * Avisos dentro de la app (P10) de los recordatorios, las alarmas y los temporizadores: llegan
 * del proceso principal (que además muestra la notificación del sistema) y aquí se ven y se oyen.
 * Al abrir la app se muestran los recordatorios que se perdieron mientras estaba cerrada.
 * P4b: un recordatorio que vence abre además la ventana emergente de la alarma, que es la que
 * suena con el tono elegido: aquí el aviso queda en silencio. Los avisos previos («falta 1 hora»)
 * solo informan.
 */
import { NButton, useNotification } from 'naive-ui';
import { h, onBeforeUnmount, onMounted } from 'vue';
import type { AvisoAgenda, AvisoReloj } from '@pel/core';
import { api } from '../api';
import { localeIntl, textos } from '../i18n';
import { rellenar } from '../utilidades/equipo';
import { reproducir, type Reproduccion } from '../utilidades/sonidos';

const notificacion = useNotification();
const bajas: (() => void)[] = [];
const vistos = new Set<string>();
const MAX_INICIALES = 5;

const fecha = (ms: number): string =>
  new Intl.DateTimeFormat(localeIntl.value, { dateStyle: 'medium', timeStyle: 'short' }).format(ms);

function boton(texto: string, alPulsar: () => void): ReturnType<typeof h> {
  return h(NButton, { size: 'small', ghost: true, onClick: alPulsar }, () => texto);
}

function mostrarRecordatorio(a: AvisoAgenda): void {
  const t = textos.agenda.avisos;
  const r = textos.agenda.recordatorios;
  const motivo = a.motivo ? `\n${a.motivo}` : '';
  if (a.previoMin !== undefined) {
    const clave = `${a.id}:${a.previoMin}`;
    if (vistos.has(clave)) return;
    vistos.add(clave);
    const tp = textos.p4.recordatorio;
    notificacion.info({
      title: `${tp.previoTitulo} · ${tp.falta(a.previoMin)}`,
      content: `${a.titulo}${motivo}\n${rellenar(r.programadoPara, { fecha: fecha(a.programado) })}`,
      closable: true,
      duration: 15_000,
      keepAliveOnHover: true,
    });
    return;
  }
  if (vistos.has(a.id)) return;
  vistos.add(a.id);
  const n = notificacion.warning({
    title: a.perdido ? t.recordatorioPerdido : t.recordatorio,
    content: `${a.titulo}${motivo}\n${rellenar(r.programadoPara, { fecha: fecha(a.programado) })}`,
    meta: undefined,
    keepAliveOnHover: true,
    closable: true,
    action: () =>
      h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px' }, [
        ...[5, 10].map((m) =>
          boton(`${t.posponer} ${rellenar(r.posponerMin, { n: m })}`, () => {
            void api()
              .agenda.posponer(a.id, m)
              .catch(() => undefined);
            n.destroy();
          }),
        ),
        boton(`${t.posponer} ${r.posponerHora}`, () => {
          void api()
            .agenda.posponer(a.id, 60)
            .catch(() => undefined);
          n.destroy();
        }),
        boton(t.descartar, () => {
          void api()
            .agenda.descartar(a.id)
            .catch(() => undefined);
          n.destroy();
        }),
      ]),
    onClose: () => true,
  });
  // Sin sonido aquí: el tono lo pone la ventana emergente de la alarma (proceso principal).
}

function mostrarReloj(a: AvisoReloj): void {
  const t = textos.agenda.avisos;
  const alarma = a.tipo === 'alarma';
  // Una alarma suena en bucle (hasta 20 repeticiones) hasta que se detiene; un temporizador, 3 veces.
  const sonido: Reproduccion = reproducir(a.sonido, alarma ? 20 : 3);
  const cerrar = (n: { destroy: () => void }): void => {
    sonido.detener();
    n.destroy();
  };
  const n = notificacion.info({
    title: alarma ? t.alarma : t.temporizador,
    content: a.etiqueta || (alarma ? t.alarmaSinEtiqueta : t.temporizadorSinEtiqueta),
    closable: true,
    action: () =>
      h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px' }, [
        ...(alarma
          ? [
              boton(rellenar(t.posponerAlarma, { n: a.posponerMin ?? 10 }), () => {
                void api()
                  .reloj.posponerAlarma(a.id)
                  .catch(() => undefined);
                cerrar(n);
              }),
            ]
          : []),
        boton(t.detener, () => cerrar(n)),
      ]),
    onClose: () => {
      sonido.detener();
      return true;
    },
  });
}

onMounted(() => {
  bajas.push(api().on('agenda:aviso', mostrarRecordatorio), api().on('reloj:aviso', mostrarReloj));
  // Lo que se perdió con la app cerrada (y lo que sonó sin que nadie lo atendiera).
  void api()
    .agenda.estado()
    .then((e) => {
      const pend = e.pendientes.filter((p) => !vistos.has(p.id));
      for (const p of pend.slice(0, MAX_INICIALES)) mostrarRecordatorio({ ...p, id: p.id });
      if (pend.length > MAX_INICIALES) {
        notificacion.warning({
          title: textos.agenda.avisos.recordatorioPerdido,
          content: rellenar(textos.agenda.avisos.masPerdidos, { n: pend.length - MAX_INICIALES }),
          closable: true,
        });
      }
    })
    .catch(() => undefined);
});
onBeforeUnmount(() => {
  for (const b of bajas) b();
});
</script>

<template><span hidden></span></template>
