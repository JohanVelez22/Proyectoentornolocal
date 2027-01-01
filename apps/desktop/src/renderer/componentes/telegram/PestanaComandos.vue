<script setup lang="ts">
import { KeyOutline, ListOutline } from '@vicons/ionicons5';
import { NButton, NInput, NSkeleton, NSwitch, useDialog, useNotification } from 'naive-ui';
import { computed, h, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { AccionRemota } from '@pel/core';
import { api } from '../../api';
import { mensajeDeError } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { CANAL_WHATSAPP, paramsRemoto } from '../../rutas';
import { useTelegram } from '../../stores/telegram';
import TituloSeccion from '../TituloSeccion.vue';

/**
 * Telegram › Comandos y permisos (P9b): la lista CERRADA de órdenes. Las consultas siempre están
 * disponibles para el chat vinculado; las acciones vienen apagadas, se activan una a una y cada
 * una pide el PIN en el chat. Sin PIN no se puede activar ninguna (el núcleo también lo exige).
 */
const t = textos.telegramPantalla.comandos;
// Los nombres de orden (/encender…) son iguales en todos los idiomas; solo el marcador del
// argumento (<servicio>, <id>, <proyecto>) se traduce, porque es una palabra de ayuda.
const m = t.marcadores;
const router = useRouter();
const notification = useNotification();
const dialog = useDialog();
const tp = textos.r21.acciones;
const telegram = useTelegram();
const route = useRoute();
/** Desde WhatsApp se sigue en WhatsApp. */
const irASeguridad = (): void => {
  const canal = route?.params['pestana'] === CANAL_WHATSAPP ? 'whatsapp' : 'telegram';
  void router.push({ name: 'telegram', params: paramsRemoto(canal, 'seguridad') });
};
const ocupado = ref(false);

/** Las órdenes no se traducen: son las mismas en todos los idiomas. */
const CONSULTAS = [
  { clave: 'estado', orden: '/estado' },
  { clave: 'servicios', orden: '/servicios' },
  { clave: 'proyectos', orden: '/proyectos' },
  { clave: 'disco', orden: '/disco' },
  { clave: 'eventos', orden: '/eventos' },
  { clave: 'ayuda', orden: '/ayuda' },
  { clave: 'recuperar_pin', orden: '/recuperar_pin' },
  { clave: 'cancelar_espera', orden: '/cancelar_espera' },
] as const;
const ACCIONES: { clave: AccionRemota; orden: string }[] = [
  { clave: 'encender', orden: `/encender <${m.servicio}>` },
  { clave: 'apagar', orden: `/apagar <${m.servicio}>` },
  { clave: 'reiniciar', orden: `/reiniciar <${m.servicio}>` },
  { clave: 'detener_proceso', orden: `/detener_proceso <${m.id}>` },
  { clave: 'git', orden: `/git <${m.proyecto}>` },
  { clave: 'captura', orden: '/captura' },
  { clave: 'tunel', orden: `/tunel <${m.proyecto}> · /cerrar_tunel <${m.proyecto}>` },
  // P4b: crear, cambiar y borrar recordatorios, notas y alarmas (un solo interruptor).
  {
    clave: 'agenda',
    orden: '/recordar · /editar_recordatorio · /borrar_recordatorio · /nota · /alarma',
  },
];
/** Los textos de cada orden, reunidos: la Agenda y los proyectos llegaron en otras rondas. */
const tn = textos.r20.comandos;
const textoConsulta = (clave: (typeof CONSULTAS)[number]['clave']): string =>
  clave === 'proyectos' || clave === 'cancelar_espera' ? tn[clave] : t.consultas[clave];
const textoAccion = (clave: AccionRemota): string => {
  if (clave === 'agenda') return textos.r17.telegramAgenda;
  if (clave === 'git' || clave === 'captura' || clave === 'tunel') return tn[clave];
  return t.acciones[clave];
};
/** Igual que `MAX_ACCIONES_MINUTO` del núcleo (solo se muestra). */
const MAX_ACCIONES_MINUTO = 5;

const seg = computed(() => telegram.estado?.seguridad ?? null);

onMounted(() => {
  telegram.iniciar();
  void telegram.cargar().catch(() => undefined);
});

async function guardar(a: AccionRemota, v: boolean, pin?: string): Promise<boolean> {
  if (ocupado.value) return false;
  ocupado.value = true;
  try {
    await api().telegram.configurarAcciones({ [a]: v }, pin);
    await telegram.cargar();
    return true;
  } catch (x) {
    notification.error({ title: t.errorGuardar, content: mensajeDeError(x), duration: 7000 });
    return false;
  } finally {
    ocupado.value = false;
  }
}

/** Apagar es inmediato; encender pide el PIN (el núcleo también lo exige). */
function cambiar(a: AccionRemota, v: boolean): void {
  if (!v) return void guardar(a, false);
  const pin = ref('');
  const enviar = async (): Promise<boolean> => (pin.value ? guardar(a, true, pin.value) : false);
  const d = dialog.create({
    title: tp.pinTitulo,
    autoFocus: true,
    content: () =>
      h('div', { class: 'dialogo-pin' }, [
        h('p', { class: 'dialogo-pin-texto' }, `${tp.pinTexto} (${textoAccion(a)})`),
        h(NInput, {
          value: pin.value,
          type: 'password',
          showPasswordOn: 'click',
          size: 'small',
          placeholder: tp.pinCampo,
          'aria-label': tp.pinCampo,
          maxlength: 12,
          inputProps: { inputmode: 'numeric', autocomplete: 'current-password' },
          'data-testid': 'telegram-accion-pin',
          'onUpdate:value': (x: string) => (pin.value = x.replace(/\D/g, '')),
          onKeyup: (ev: KeyboardEvent) => {
            if (ev.key === 'Enter') void enviar().then((ok) => ok && d.destroy());
          },
        }),
      ]),
    positiveText: tp.activar,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: enviar,
    onAfterLeave: () => (pin.value = ''),
  });
}
</script>

<template>
  <div class="pestana">
    <section class="wc-tarjeta-tema tarjeta" data-foco="telegram-comandos">
      <header class="cabeza">
        <h2 class="titulo"><TituloSeccion :icono="ListOutline" :texto="t.titulo" /></h2>
      </header>
      <p class="ayuda">{{ t.ayuda }} {{ tn.compartidas }}</p>

      <h3 class="subtitulo">{{ t.consultasTitulo }}</h3>
      <ul class="lista" data-testid="telegram-consultas">
        <li v-for="c in CONSULTAS" :key="c.clave" class="fila">
          <code class="orden">{{ c.orden }}</code>
          <span class="texto">{{ textoConsulta(c.clave) }}</span>
        </li>
      </ul>
    </section>

    <section class="wc-tarjeta-tema tarjeta" data-testid="telegram-acciones">
      <header class="cabeza">
        <h2 class="titulo"><TituloSeccion :icono="KeyOutline" :texto="t.accionesTitulo" /></h2>
      </header>
      <p class="ayuda">{{ t.accionesAyuda }}</p>
      <NSkeleton v-if="!seg" text :repeat="4" />
      <template v-else>
        <div v-if="!seg.pin" class="nota" role="note" data-testid="telegram-acciones-sin-pin">
          <span>{{ t.sinPin }}</span>
          <NButton size="small" type="primary" ghost @click="irASeguridad">
            {{ t.irSeguridad }}
          </NButton>
        </div>
        <ul class="lista">
          <li v-for="a in ACCIONES" :key="a.clave" class="fila">
            <code class="orden">{{ a.orden }}</code>
            <span class="texto">{{ textoAccion(a.clave) }}</span>
            <NSwitch
              :value="seg.acciones[a.clave]"
              :disabled="ocupado || !seg.pin"
              :aria-label="textoAccion(a.clave)"
              :data-testid="`telegram-accion-${a.clave}`"
              @update:value="(v: boolean) => cambiar(a.clave, v)"
            />
          </li>
        </ul>
        <p class="ayuda">{{ t.limite.replace('{n}', String(MAX_ACCIONES_MINUTO)) }}</p>
      </template>
    </section>
  </div>
</template>

<style scoped>
.pestana {
  display: flex;
  flex-direction: column;
  gap: var(--wc-rejilla-hueco);
}
.tarjeta {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabeza {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.subtitulo {
  margin: var(--wc-esp-2) 0 0;
  font-size: var(--wc-texto-sm);
  font-weight: 600;
}
.ayuda {
  margin: 0;
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.lista {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}
.fila {
  display: grid;
  grid-template-columns: minmax(180px, 220px) 1fr auto;
  align-items: center;
  gap: var(--wc-esp-4);
  padding: var(--wc-esp-2) 0;
  border-top: 1px solid var(--wc-borde, color-mix(in srgb, currentColor 14%, transparent));
}
.fila:first-child {
  border-top: none;
}
.orden {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  overflow-wrap: anywhere;
}
.texto {
  font-size: var(--wc-texto-sm);
  line-height: var(--wc-interlineado);
}
.nota {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  border: 1px solid color-mix(in srgb, var(--texto-aviso) 45%, transparent);
  background: color-mix(in srgb, var(--texto-aviso) 10%, transparent);
  font-size: var(--wc-texto-sm);
}
@media (max-width: 640px) {
  .fila {
    grid-template-columns: 1fr auto;
  }
  .orden {
    grid-column: 1 / -1;
  }
}
:global(.dialogo-pin) {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
:global(.dialogo-pin-texto) {
  margin: 0;
}
</style>
