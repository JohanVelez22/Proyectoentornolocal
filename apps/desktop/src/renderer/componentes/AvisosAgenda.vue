<script setup lang="ts">
/**
 * Avisos dentro de la app (P10) de los recordatorios, las alarmas y los temporizadores: llegan
 * del proceso principal (que además muestra la notificación del sistema) y aquí se ven y se oyen.
 * Al abrir la app se muestran los recordatorios que se perdieron mientras estaba cerrada.
 * P4b: un recordatorio que vence abre además la ventana emergente de la alarma, que es la que
 * suena con el tono elegido: aquí el aviso queda en silencio.
 * 17-dic: lo que está por llegar (hoy y mañana) sale en una sola tarjeta, al abrir el programa y
 * cada vez que el programador vuelve a avisar, hasta que la persona responde o llega la hora.
 */
import { NButton, useNotification } from 'naive-ui';
import { computed, h, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import type { AvisoAgenda, AvisoReloj } from '@pel/core';
import { api } from '../api';
import { useAccion } from '../composables/useAccion';
import { localeIntl, textos } from '../i18n';
import { useAgenda } from '../stores/agenda';
import { pedirHerramienta } from '../utilidades/accionesZenPas';
import { filasCercanas, type FilaCercana } from '../utilidades/cercanos';
import { rellenar } from '../utilidades/equipo';
import { reproducir, vecesPara, type Reproduccion } from '../utilidades/sonidos';
import RecordatoriosCercanos from './RecordatoriosCercanos.vue';

const notificacion = useNotification();
const bajas: (() => void)[] = [];
const vistos = new Set<string>();
const MAX_INICIALES = 5;

const fecha = (ms: number): string =>
  new Intl.DateTimeFormat(localeIntl.value, { dateStyle: 'medium', timeStyle: 'short' }).format(ms);

const { ejecutar } = useAccion();
/** El aviso solo se cierra si la orden salió bien; si falla, sigue ahí para volver a pulsar. */
function ordenar(orden: () => Promise<unknown>, alTerminar: () => void): void {
  void ejecutar('agenda-aviso', async () => {
    await orden();
    alTerminar();
  });
}

function boton(texto: string, alPulsar: () => void): ReturnType<typeof h> {
  return h(NButton, { size: 'small', ghost: true, onClick: alPulsar }, () => texto);
}

// ---- lo que viene: una sola tarjeta con todo lo que está por llegar
const agenda = useAgenda();
const router = useRouter();
const ahora = ref(Date.now());
const reloj = setInterval(() => (ahora.value = Date.now()), 30_000);
/** Lo que se está enseñando: al abrir, todo lo cercano; después, lo que el programador avise. */
const pedidos = ref<ReadonlySet<string>>(new Set());
const cercanas = computed(() => filasCercanas(agenda.estado, ahora.value, pedidos.value));
let tarjeta: { destroy: () => void } | null = null;

function ver(f: FilaCercana): void {
  pedirHerramienta({ id: 'agenda', pestana: f.evento ? 'calendario' : 'recordatorios' });
  void router.push({ name: 'herramientas' });
}
function cerrarTarjeta(): void {
  tarjeta?.destroy();
  tarjeta = null;
}
watch(
  () => cercanas.value.length,
  (n) => {
    if (n === 0) return cerrarTarjeta();
    if (tarjeta) return;
    const esta = notificacion.create({
      title: textos.r19.cercanos.titulo,
      content: () =>
        h(RecordatoriosCercanos, { filas: cercanas.value, ahora: ahora.value, onVer: ver }),
      closable: true,
      // Un minuto a la vista (más si el puntero está encima): no estorba a quien trabaja debajo.
      duration: 60_000,
      keepAliveOnHover: true,
      // Cerrarla solo la quita por ahora: vuelve con el próximo aviso o al abrir el programa.
      onLeave: () => {
        if (tarjeta !== esta) return;
        tarjeta = null;
        pedidos.value = new Set();
      },
    });
    tarjeta = esta;
  },
);

function mostrarRecordatorio(a: AvisoAgenda): void {
  const t = textos.agenda.avisos;
  const r = textos.agenda.recordatorios;
  const motivo = a.motivo ? `\n${a.motivo}` : '';
  if (a.previoMin !== undefined) {
    const clave = `${a.id}:${a.previoMin}`;
    if (vistos.has(clave)) return;
    vistos.add(clave);
    ahora.value = Date.now();
    pedidos.value = new Set([...pedidos.value, a.recordatorioId]);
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
            ordenar(
              () => api().agenda.posponer(a.id, m),
              () => n.destroy(),
            );
          }),
        ),
        boton(`${t.posponer} ${r.posponerHora}`, () => {
          ordenar(
            () => api().agenda.posponer(a.id, 60),
            () => n.destroy(),
          );
        }),
        boton(t.descartar, () => {
          ordenar(
            () => api().agenda.descartar(a.id),
            () => n.destroy(),
          );
        }),
      ]),
    onClose: () => true,
  });
  // Sin sonido aquí: el tono lo pone la ventana emergente de la alarma (proceso principal).
}

function mostrarReloj(a: AvisoReloj): void {
  const t = textos.agenda.avisos;
  const alarma = a.tipo === 'alarma';
  // Suena en bucle hasta que se detiene: una alarma, hasta 3 minutos; un temporizador, medio.
  const sonido: Reproduccion = reproducir(a.sonido, vecesPara(a.sonido, alarma ? 180 : 30));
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
                ordenar(
                  () => api().reloj.posponerAlarma(a.id),
                  () => cerrar(n),
                );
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
  void agenda
    .iniciar()
    .then(() => {
      ahora.value = Date.now();
      pedidos.value = new Set([
        ...pedidos.value,
        ...filasCercanas(agenda.estado, ahora.value).map((f) => f.id),
      ]);
    })
    .catch(() => undefined);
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
  clearInterval(reloj);
  cerrarTarjeta();
  for (const b of bajas) b();
});
</script>

<template><span hidden></span></template>
