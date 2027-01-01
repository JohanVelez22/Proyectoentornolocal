<script setup lang="ts">
import { CloudUploadOutline, LockClosed, TrashOutline } from '@vicons/ionicons5';
import { NAlert, NButton, NCard, NIcon, NSkeleton, NTag, useDialog, useMessage } from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import type { ItemCopia, ResultadoCopia } from '../../shared/api';
import { api } from '../api';
import { mensajeDeError, useAccion } from '../composables/useAccion';
import { useContrasenaCopias } from '../composables/useContrasenaCopias';
import { formatearFecha, idioma, localeIntl, textos } from '../i18n';
import { useCopias } from '../stores/copias';
import { haceTiempo, incluidos, tamanoCopia, textoDestino, tonoCopias } from '../utilidades/copias';
import { lineasFaltantes } from '../utilidades/faltantes';
import AsistenteCopias from './AsistenteCopias.vue';
import DialogoRestaurarCopia from './DialogoRestaurarCopia.vue';
import EstadoHecho from './comun/EstadoHecho.vue';
import EstadoPunto from './EstadoPunto.vue';
import TituloSeccion from './TituloSeccion.vue';
import type { PropsBotonDestructivo } from '../utilidades/guiaBotones';

/**
 * Ajustes → Copias de seguridad (G3d): estado (última, próxima, resultado), destino, qué incluir,
 * cuándo y cifrado, «Hacer copia ahora» y la lista de copias con «Restaurar». Todo lo que se
 * cambia pasa por el asistente; la contraseña y las claves nunca vuelven a la ventana.
 */
const t = textos.copias;
const copias = useCopias();
const dialog = useDialog();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();
const { pedir } = useContrasenaCopias();

const lista = ref<ItemCopia[] | null>(null);
const asistente = ref(false);
const pasoAsistente = ref(1);
const restaurar = ref<ItemCopia | null>(null);
const mostrarRestaurar = ref(false);
const ahora = ref(Date.now());

const e = computed(() => copias.estado);
const c = computed(() => e.value?.config ?? null);
const tono = computed(() => tonoCopias(e.value));
const estadoPunto = computed<'encendido' | 'apagado' | 'error' | 'iniciando' | 'aviso'>(() =>
  tono.value === 'ok'
    ? 'encendido'
    : tono.value === 'error'
      ? 'error'
      : tono.value === 'curso'
        ? 'iniciando'
        : tono.value === 'nunca'
          ? 'aviso'
          : tono.value === 'incompleta'
            ? 'aviso'
            : 'apagado',
);
/** Qué le faltó a la última copia, por qué y cómo resolverlo (también si la hizo el programador). */
const tr = textos.p11c.respaldo;
const lineas = computed(() =>
  lineasFaltantes(e.value?.ultima?.ok ? e.value.ultima.faltantes : [], idioma.value, tr.mas),
);

const nombres = computed<Record<string, string>>(() => ({ ...t.servicios }));
const destino = computed(() => textoDestino(c.value?.destino ?? null, nombres.value));
const textoIncluir = computed(() => {
  const l = c.value ? incluidos(c.value.incluir) : [];
  return l.length ? l.map((k) => t.opciones[k]).join(' · ') : t.nadaIncluido;
});
const textoCuando = computed(() => {
  const x = c.value;
  if (!x) return '';
  if (x.frecuencia === 'manual') return t.resumenManual(x.conservar);
  const frec =
    x.frecuencia === 'semanal'
      ? `${t.frecuencias.semanal} (${t.dias[x.dia] ?? ''})`
      : t.frecuencias.diaria;
  return t.resumenCuando(frec, x.hora, x.conservar);
});
const textoCifrado = computed(() => {
  if (!c.value?.cifrar) return t.sinCifrar;
  return e.value?.contrasenaRecordada ? t.cifradaRecordada : t.cifradaSinRecordar;
});
const textoUltima = computed(() => {
  const u = e.value?.ultima;
  if (!u) return t.nunca;
  return `${formatearFecha(u.fecha, { dateStyle: 'medium', timeStyle: 'short' })} · ${haceTiempo(u.fecha, localeIntl.value, ahora.value)}`;
});
const textoResultado = computed(() => {
  const u = e.value?.ultima;
  if (!u) return null;
  if (u.ok && u.faltantes.length) return tr.incompleta;
  return u.ok ? t.correcta : t.fallida(mensajeDeError({ message: u.codigo, codigo: u.codigo }));
});
const textoProxima = computed(() => {
  const p = e.value?.proxima;
  return p ? formatearFecha(p, { dateStyle: 'full', timeStyle: 'short' }) : t.soloManual;
});

async function cargarLista(): Promise<void> {
  if (!copias.configuradas) {
    lista.value = [];
    return;
  }
  lista.value = (await ejecutar('lista', () => api().copias.lista())) ?? [];
}

onMounted(async () => {
  copias.iniciar();
  await copias.cargar().catch(() => undefined);
  await cargarLista();
});
// Tras una copia (de aquí, del programador o de un proyecto) la lista se vuelve a leer.
watch(
  () => [
    e.value?.ultima?.fecha,
    e.value?.config.destino ? JSON.stringify(e.value.config.destino) : '',
  ],
  () => {
    ahora.value = Date.now();
    void cargarLista();
  },
);

function abrirAsistente(paso: number): void {
  pasoAsistente.value = paso;
  asistente.value = true;
}

function avisarHecha(r: ResultadoCopia): void {
  // Con algo sin incluir no hay mensaje de éxito: el recuadro de la sección dice qué faltó.
  if (r.faltantes.length) message.warning(tr.tituloCopia, { duration: 6000 });
  else message.success(t.hecha(r.copias));
  if (r.soloNube > 0) message.warning(t.soloNube(r.soloNube), { duration: 10000 });
}

/** «Hacer copia ahora»: si van cifradas y la contraseña no se recordó, se pide para esta vez. */
async function hacerAhora(): Promise<void> {
  const clave = await pedir();
  if (clave === null) return;
  const r = await ejecutar('hacer', () =>
    clave === undefined ? api().copias.hacer() : api().copias.hacer({ contrasena: clave }),
  );
  if (r) avisarHecha(r);
}

function olvidar(): void {
  dialog.warning({
    title: t.olvidar,
    content: t.recordarAyuda,
    positiveText: t.olvidar,
    positiveButtonProps: { type: 'error', class: 'wc-boton-destructivo' } as PropsBotonDestructivo,
    autoFocus: false,
    negativeText: textos.acciones.cancelar,
    onPositiveClick: () => void ejecutar('olvidar', () => api().copias.olvidarContrasena()),
  });
}

async function probar(): Promise<void> {
  const ok = await ejecutar('probar', async () => {
    await api().copias.probar();
    return true;
  });
  if (ok) message.success(t.probarOk);
}

function abrirRestaurar(x: ItemCopia): void {
  restaurar.value = x;
  mostrarRestaurar.value = true;
}

const fecha = (iso: string): string =>
  formatearFecha(iso, { dateStyle: 'medium', timeStyle: 'short' });
</script>

<template>
  <section id="ajustes-copias" class="seccion-ajustes" data-foco="copias">
    <NCard size="small" class="tarjeta">
      <template #header><TituloSeccion :icono="CloudUploadOutline" :texto="t.titulo" /></template>
      <template #header-extra>
        <!-- Bien hecho (15 dic): solo con la última copia correcta y completa, esmeralda con marca. -->
        <EstadoHecho v-if="tono === 'ok'" hecho :texto="t.estados[tono]" />
        <EstadoPunto
          v-else
          :estado="estadoPunto"
          :etiqueta="tono === 'incompleta' ? tr.incompleta : t.estados[tono]"
        />
      </template>
      <p class="ayuda-tarjeta">{{ textos.r21.nube.descripcion }}</p>
      <NSkeleton v-if="!e" text :repeat="3" />

      <!-- Sin configurar: un solo paso claro hacia el asistente. -->
      <div v-else-if="!c?.destino" class="vacio" data-testid="copias-sin-configurar">
        <p class="ayuda">{{ t.sinConfigurar }}</p>
        <NButton size="small" type="primary" @click="abrirAsistente(1)">{{ t.configurar }}</NButton>
      </div>

      <template v-else>
        <!-- Estado -->
        <div class="filas" data-testid="copias-estado">
          <div class="fila">
            <span class="rotulo">{{ t.ultima }}</span>
            <span class="valor">
              {{ textoUltima }}
              <small
                v-if="textoResultado"
                class="ayuda"
                :class="!e?.ultima?.ok ? 'error' : lineas.length ? '' : 'ok'"
              >
                {{ textoResultado }}
              </small>
            </span>
          </div>
          <div class="fila">
            <span class="rotulo">{{ t.proxima }}</span>
            <span class="valor">{{ textoProxima }}</span>
          </div>
        </div>
        <NAlert
          v-if="lineas.length"
          type="warning"
          :title="tr.tituloCopia"
          data-testid="copias-incompleta"
        >
          <p class="falta">{{ tr.intro }}</p>
          <ul class="faltan">
            <li v-for="(l, i) in lineas" :key="i">{{ l }}</li>
          </ul>
        </NAlert>
        <div class="acciones">
          <NButton
            size="small"
            type="primary"
            ghost
            :loading="ocupado('hacer') || !!e?.enCurso"
            :disabled="!!e?.enCurso"
            data-testid="copias-hacer-ahora"
            @click="hacerAhora()"
          >
            {{ e?.enCurso ? t.copiando : t.hacerAhora }}
          </NButton>
        </div>

        <!-- Configuración (resumen; se cambia con el asistente) -->
        <p class="subtitulo">{{ t.configuracion }}</p>
        <div class="filas">
          <div class="fila">
            <span class="rotulo">{{ t.destino }}</span>
            <code class="valor ruta">{{ destino }}</code>
            <span class="botones">
              <NButton size="small" type="info" ghost :loading="ocupado('probar')" @click="probar">
                {{ t.probar }}
              </NButton>
              <NButton type="warning" ghost size="small" @click="abrirAsistente(1)">{{
                t.cambiar
              }}</NButton>
            </span>
          </div>
          <div class="fila">
            <span class="rotulo">{{ t.incluir }}</span>
            <span class="valor">{{ textoIncluir }}</span>
            <NButton type="warning" ghost size="small" @click="abrirAsistente(2)">{{
              t.cambiar
            }}</NButton>
          </div>
          <div class="fila">
            <span class="rotulo">{{ t.cuando }}</span>
            <span class="valor">{{ textoCuando }}</span>
            <NButton type="warning" ghost size="small" @click="abrirAsistente(3)">{{
              t.cambiar
            }}</NButton>
          </div>
          <div class="fila">
            <span class="rotulo">{{ t.cifrado }}</span>
            <span class="valor">{{ textoCifrado }}</span>
            <span class="botones">
              <NButton
                v-if="c.cifrar && e?.contrasenaRecordada"
                size="small"
                type="error"
                ghost
                :loading="ocupado('olvidar')"
                @click="olvidar"
              >
                <template #icon
                  ><NIcon><TrashOutline /></NIcon
                ></template>
                {{ t.olvidar }}
              </NButton>
              <NButton type="warning" ghost size="small" @click="abrirAsistente(3)">{{
                t.cambiar
              }}</NButton>
            </span>
          </div>
        </div>

        <!-- Copias guardadas -->
        <p class="subtitulo cabecera-lista">
          <span>{{ t.lista }}</span>
          <NButton
            size="tiny"
            quaternary
            class="wc-boton-neutro"
            :loading="ocupado('lista')"
            @click="cargarLista"
          >
            {{ t.actualizar }}
          </NButton>
        </p>
        <NSkeleton v-if="lista === null" text :repeat="2" />
        <p v-else-if="!lista.length" class="ayuda">{{ t.listaVacia }}</p>
        <ul v-else class="copias" data-testid="copias-lista">
          <li v-for="x in lista" :key="x.nombre">
            <span class="datos">
              <strong>{{ fecha(x.creada) }}</strong>
              <span class="etiquetas">
                <NTag size="small" :bordered="false">{{ t.alcances[x.alcance] }}</NTag>
                <NTag v-if="x.cifrada" size="small" :bordered="false" type="info">
                  <template #icon
                    ><NIcon><LockClosed /></NIcon
                  ></template>
                  {{ t.cifradaEtiqueta }}
                </NTag>
                <NTag v-if="x.incompleta" size="small" :bordered="false" type="warning">
                  {{ tr.incompleta }}
                </NTag>
                <NTag v-if="!x.propia" size="small" :bordered="false" type="warning">
                  {{ t.deOtroEquipo }}
                </NTag>
                <small class="ayuda">{{ tamanoCopia(x.bytes, localeIntl) }}</small>
              </span>
            </span>
            <NButton size="small" type="warning" ghost @click="abrirRestaurar(x)">{{
              t.restaurar
            }}</NButton>
          </li>
        </ul>
      </template>
    </NCard>

    <AsistenteCopias v-model:show="asistente" :paso="pasoAsistente" />
    <DialogoRestaurarCopia v-model:show="mostrarRestaurar" :copia="restaurar" />
  </section>
</template>

<style scoped>
.falta {
  margin: 0 0 var(--wc-esp-2);
}
.faltan {
  margin: 0;
  padding-inline-start: var(--wc-esp-4);
}
/* Tarjeta, descripción, subtítulos, ayuda y botones: sistema común de Ajustes (Ajustes.vue). */
.vacio {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-3);
}
.filas {
  display: flex;
  flex-direction: column;
}
.fila {
  display: grid;
  grid-template-columns: 150px minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--wc-esp-1) var(--wc-esp-4);
  min-height: 40px;
  padding: var(--wc-esp-2) 0;
  border-top: 1px solid var(--wc-borde-suave);
}
.fila:first-child {
  border-top: 0;
}
.rotulo {
  font-size: var(--wc-texto-sm);
  font-weight: 500;
}
.valor {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
  font-size: var(--wc-texto-sm);
}
.ruta {
  display: block;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  overflow-wrap: anywhere;
}
.acciones {
  margin-top: var(--wc-esp-3);
}
.cabecera-lista {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.copias {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
  max-height: 320px;
  overflow: auto;
}
.copias li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) 0;
  border-top: 1px solid var(--wc-borde-suave);
}
.copias li:first-child {
  border-top: 0;
}
.datos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  min-width: 0;
  font-size: var(--wc-texto-sm);
}
.etiquetas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
</style>
