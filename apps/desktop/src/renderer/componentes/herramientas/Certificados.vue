<script setup lang="ts">
import { conEj } from '../../utilidades/ejemplo';
import { NAlert, NButton, NInput } from 'naive-ui';
import AvisoPlegable from '../AvisoPlegable.vue';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { CertificadoGuardado } from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { textos } from '../../i18n';
import { rutaConFoco } from '../../utilidades/foco';
import { validarDominios } from '../../utilidades/herramientas';
import { useHttps } from '../../stores/https';

const t = textos.herramientas.certificados;
const { ejecutar, ocupado } = useAccion();

const texto = ref('');
const guardado = ref<CertificadoGuardado | null>(null);
const validacion = computed(() => validarDominios(texto.value));
const tocado = ref(false);
const https = useHttps();
const router = useRouter();
onMounted(() => void https.cargar());
/** Sin la autoridad no se puede firmar nada: se avisa arriba, con el botón para instalarla (Ajustes). */
const sinCa = computed(() => https.estado !== null && !https.estado.caCreada);
/**
 * Los nombres que fallan, cada uno con su motivo, en cuanto se escribe (no solo al emitir). Lo de
 * «escriba al menos un nombre» solo sale tras pulsar Emitir.
 */
const errores = computed(
  () =>
    validacion.value.errores ??
    (tocado.value && validacion.value.error ? [validacion.value.error] : []),
);
function instalarCa(): void {
  void router.push(rutaConFoco('ajustes', 'https'));
}

const nombreSugerido = computed(() => {
  const primero = validacion.value.dominios[0] ?? 'certificado';
  return `${primero.replace(/^\*\./, 'comodin.').replace(/[^a-z0-9.-]/gi, '_')}.crt`;
});

async function emitir(): Promise<void> {
  tocado.value = true;
  const { dominios, error } = validacion.value;
  // Antes de pedir dónde guardar: si algo falla, se dice aquí y no se abre ningún diálogo.
  if (error || sinCa.value) return;
  const destino = await ejecutar('guardar', () =>
    api().sistema.guardarArchivo(nombreSugerido.value),
  );
  if (!destino) return;
  const r = await ejecutar(
    'emitir',
    () => api().herramientas.emitirCertificado([...dominios], destino),
    {
      exito: t.guardado,
    },
  );
  if (r) guardado.value = r;
}

function abrirCarpeta(): void {
  const ruta = guardado.value?.certificado;
  if (ruta)
    void ejecutar('carpeta', () => api().sistema.abrirCarpeta(ruta.replace(/[\\/][^\\/]*$/, '')));
}
</script>

<template>
  <div class="herr">
    <NAlert v-if="sinCa" type="warning" :show-icon="false" data-sin-ca>
      <div class="herr-fila">
        <span>{{ t.sinCa }}</span>
        <NButton size="small" type="primary" @click="instalarCa">{{ t.instalarCa }}</NButton>
      </div>
    </NAlert>
    <AvisoPlegable :titulo="t.explicacionResumen">{{ t.explicacion }}</AvisoPlegable>
    <div>
      <div class="herr-etiqueta">{{ t.dominios }}</div>
      <NInput
        v-model:value="texto"
        type="textarea"
        class="herr-mono"
        :autosize="{ minRows: 3, maxRows: 8 }"
        :placeholder="conEj(t.ejemplo)"
        :status="errores.length ? 'error' : undefined"
        :input-props="{ 'aria-label': t.dominios, 'aria-invalid': errores.length > 0 }"
        @input="tocado = tocado || !!texto.trim()"
      />
      <ul v-if="errores.length" class="herr-errores" role="alert" data-errores-dominio>
        <li v-for="e in errores" :key="e" class="herr-error">{{ e }}</li>
      </ul>
    </div>
    <div class="herr-fila">
      <NButton
        type="primary"
        :loading="ocupado('guardar') || ocupado('emitir')"
        :disabled="sinCa"
        @click="emitir"
        >{{ t.emitir }}</NButton
      >
    </div>
    <template v-if="guardado">
      <dl class="herr-datos">
        <dt>{{ t.certificado }}</dt>
        <dd>{{ guardado.certificado }}</dd>
        <dt>{{ t.clave }}</dt>
        <dd>{{ guardado.clave }}</dd>
      </dl>
      <div>
        <NButton type="primary" ghost @click="abrirCarpeta">{{
          textos.acciones.abrirCarpeta
        }}</NButton>
      </div>
    </template>
  </div>
</template>
