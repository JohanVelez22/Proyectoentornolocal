<script setup lang="ts">
import { CloseOutline, Copy, TerminalOutline } from '@vicons/ionicons5';
import { partirArgumentos, simularScript } from '@pel/core';
import { NButton, NIcon, NInput } from 'naive-ui';
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import type {
  LineaConsola,
  ResultadoSimulacion,
  SistemaScript,
  TipoScript,
} from '../../../../shared/api';
import { useCopiar } from '../../../composables/useHerramienta';
import { textos } from '../../../i18n';
import AvisoPlegable from '../../AvisoPlegable.vue';

/**
 * Consola de prueba de «Crear scripts»: una SIMULACIÓN. Pasa el script por `simularScript` (puro,
 * en la ventana) y lo pinta como una terminal del shell elegido. No se ejecuta nada ni se abre
 * ningún proceso: lo dice la cabecera y lo repite la ayuda.
 */
const props = defineProps<{
  contenido: string;
  tipo: TipoScript;
  sistema: SistemaScript;
  nombre: string;
}>();
const emit = defineEmits<{ cerrar: [] }>();

const tc = computed(() => textos.p8.crearScripts.consola);
const tr = computed(() => textos.p8.crearScripts.riesgos.tipos);
const copiar = useCopiar();

const argumentos = ref('');
const resultado = shallowRef<ResultadoSimulacion | null>(null);
let temporizador: ReturnType<typeof setTimeout> | null = null;

function simular(): void {
  if (!props.contenido.trim()) {
    resultado.value = null;
    return;
  }
  const nombre = props.nombre.trim().replace(/[\\/:"*?<>|]/g, '');
  resultado.value = simularScript(props.contenido, props.tipo, {
    argumentos: partirArgumentos(argumentos.value),
    sistema: props.sistema,
    ...(nombre ? { nombreArchivo: nombre } : {}),
  });
}
simular();
watch(
  () => [props.contenido, props.tipo, props.sistema, props.nombre, argumentos.value],
  () => {
    if (temporizador) clearTimeout(temporizador);
    temporizador = setTimeout(simular, 250);
  },
);
onBeforeUnmount(() => {
  if (temporizador) clearTimeout(temporizador);
});

/** Cómo se leen los argumentos en el script, según el shell (para la ayuda). */
const ejemploArgumentos = computed(() =>
  props.tipo === 'ps1'
    ? '$args[0], param()'
    : props.tipo === 'bat' || props.tipo === 'cmd'
      ? '%1, %2'
      : '$1, $2',
);
const shell = computed(
  () =>
    resultado.value?.shell ??
    (props.tipo === 'ps1'
      ? 'powershell'
      : props.tipo === 'bat' || props.tipo === 'cmd'
        ? 'cmd'
        : 'bash'),
);
const tieneDesconocidas = computed(() =>
  (resultado.value?.lineas ?? []).some((l) => l.texto.includes('⟨')),
);

const sangria = (l: LineaConsola): Record<string, string> =>
  l.nivel > 0 ? { paddingLeft: `calc(var(--wc-esp-4) * ${Math.min(l.nivel, 8)})` } : {};

function textoCumple(c: boolean | null | undefined): string | null {
  if (c === undefined) return null;
  return c === true
    ? tc.value.cumple.si
    : c === false
      ? tc.value.cumple.no
      : tc.value.cumple.quizas;
}

/** La transcripción como texto plano (para «Copiar resultado»). */
const transcripcion = computed(() =>
  (resultado.value?.lineas ?? [])
    .filter((l) => !l.omitida)
    .map((l) => {
      const pre = '  '.repeat(l.nivel);
      switch (l.clase) {
        case 'orden':
          return `${pre}▶ ${tc.value.ejecutaria} ${l.texto}`;
        case 'asignacion':
          return `${pre}◆ ${tc.value.guarda} ${l.texto}`;
        case 'bloque':
          return `${pre}${tc.value.bloques[l.bloque ?? 'bloque']} ${l.texto}`.trimEnd();
        case 'archivo':
          return `${pre}${tc.value.escribeEn(l.destino ?? '')} ${l.texto}`;
        case 'aviso':
          return `${pre}${tc.value.aviso} ${l.texto}`;
        case 'pausa':
          return `${pre}${tc.value.pausa}`;
        case 'fin':
          return `${pre}■ ${tc.value.fin(l.codigo ?? 0)}`;
        default:
          return `${pre}${l.texto}`;
      }
    })
    .join('\n'),
);
</script>

<template>
  <section class="consola" :aria-label="tc.titulo" data-testid="scripts-consola">
    <div class="cabecera">
      <h4 class="titulo">
        <NIcon :size="16" aria-hidden="true"><TerminalOutline /></NIcon>
        {{ tc.titulo }}
      </h4>
      <span class="sello" data-testid="scripts-consola-sello">{{ tc.simulacion }}</span>
    </div>
    <AvisoPlegable :titulo="tc.explicacionResumen" tipo="info">
      {{ tc.explicacion }}
    </AvisoPlegable>

    <div class="campo-args">
      <label class="herr-etiqueta" for="scripts-consola-args">{{ tc.argumentos }}</label>
      <NInput
        v-model:value="argumentos"
        class="herr-mono"
        :maxlength="400"
        :placeholder="tc.marcadorArgumentos"
        :input-props="{ id: 'scripts-consola-args', spellcheck: false, autocomplete: 'off' }"
        data-testid="scripts-consola-args"
      />
      <span class="herr-tenue ayuda">{{ tc.ayudaArgumentos(ejemploArgumentos) }}</span>
    </div>

    <p v-if="!resultado" class="herr-tenue parrafo">{{ tc.vacia }}</p>
    <template v-else>
      <ul class="resumen" :aria-label="tc.resumenTitulo" data-testid="scripts-consola-resumen">
        <li class="ficha ficha-salida">{{ tc.resumen.salidas(resultado.resumen.salidas) }}</li>
        <li class="ficha ficha-orden">{{ tc.resumen.ordenes(resultado.resumen.ordenes) }}</li>
        <li class="ficha ficha-variable">
          {{ tc.resumen.variables(resultado.resumen.asignaciones) }}
        </li>
        <li
          class="ficha"
          :class="resultado.resumen.delicadas ? 'ficha-delicada' : 'ficha-ok'"
          data-testid="scripts-consola-delicadas"
        >
          {{ tc.resumen.delicadas(resultado.resumen.delicadas) }}
        </li>
      </ul>

      <div class="terminal" :class="`shell-${shell}`">
        <div class="barra" aria-hidden="true">
          <span class="punto rojo"></span><span class="punto ambar"></span
          ><span class="punto verde"></span>
          <span class="barra-titulo">{{ tc.shells[shell] }} · {{ tc.simulacion }}</span>
        </div>
        <ol class="lineas" role="log" :aria-label="tc.titulo" data-testid="scripts-consola-lineas">
          <li
            v-for="(l, i) in resultado.lineas"
            :key="i"
            class="linea"
            :class="[
              `c-${l.clase}`,
              { omitida: l.omitida, condicional: l.condicional, delicada: !!l.riesgo },
            ]"
            :data-clase="l.clase"
            :style="sangria(l)"
          >
            <span class="num" aria-hidden="true">{{ l.linea > 0 ? l.linea : '' }}</span>
            <span class="cuerpo">
              <template v-if="l.clase === 'inicio' || l.clase === 'eco'">{{ l.texto }}</template>
              <template v-else-if="l.clase === 'salida'">{{ l.texto || '\u00a0' }}</template>
              <template v-else-if="l.clase === 'error'">
                <template v-if="l.bloque === 'ir'">{{ tc.errorEtiqueta(l.texto) }}</template>
                <template v-else>{{ l.texto }}</template>
              </template>
              <template v-else-if="l.clase === 'aviso'">{{ tc.aviso }} {{ l.texto }}</template>
              <template v-else-if="l.clase === 'archivo'">
                <span class="etq">{{ tc.escribeEn(l.destino ?? '') }}</span> {{ l.texto }}
              </template>
              <template v-else-if="l.clase === 'asignacion'">
                <span class="etq">◆ {{ tc.guarda }}</span> {{ l.texto }}
              </template>
              <template v-else-if="l.clase === 'orden'">
                <span class="etq">▶ {{ tc.ejecutaria }}</span> {{ l.texto }}
                <span v-if="l.riesgo" class="riesgo" :data-riesgo="l.riesgo"
                  >⚠ {{ tr[l.riesgo] }}</span
                >
                <span v-if="l.nota && l.nota !== 'generica'" class="nota">
                  — {{ tc.notas[l.nota] }}</span
                >
              </template>
              <template v-else-if="l.clase === 'bloque'">
                <span class="etq">{{ tc.bloques[l.bloque ?? 'bloque'] }}</span>
                {{ l.texto }}
                <span v-if="textoCumple(l.cumple)" class="cumple" :data-cumple="String(l.cumple)">{{
                  textoCumple(l.cumple)
                }}</span>
              </template>
              <template v-else-if="l.clase === 'lectura'">
                {{ l.texto }}<span class="nota"> — {{ tc.pide(l.destino ?? '') }}</span>
              </template>
              <template v-else-if="l.clase === 'pausa'">
                {{ tc.pausa }}<span class="nota"> — {{ tc.pausaNota }}</span>
              </template>
              <template v-else-if="l.clase === 'fin'">
                <span class="etq">■</span> {{ tc.fin(l.codigo ?? 0) }}
              </template>
              <span v-if="l.omitida" class="marca">{{ tc.omitida }}</span>
              <span v-else-if="l.condicional" class="marca">{{ tc.finCondicional }}</span>
              <span v-if="l.vacias?.length" class="vacias">{{
                tc.vacias(l.vacias.join(', '))
              }}</span>
            </span>
          </li>
          <li class="linea c-inicio cursor" aria-hidden="true">
            <span class="num"></span><span class="cuerpo">{{ resultado.prompt }} ▌</span>
          </li>
        </ol>
      </div>

      <p class="herr-tenue parrafo" data-testid="scripts-consola-final">
        {{
          resultado.terminoEn !== null
            ? tc.terminaria(resultado.codigoSalida, resultado.terminoEn)
            : tc.terminaAlFinal
        }}
        <template v-if="tieneDesconocidas"> {{ tc.porSaber }}</template>
      </p>
      <p v-if="resultado.truncado" class="herr-tenue parrafo">{{ tc.truncado }}</p>
    </template>

    <div class="acciones">
      <NButton
        v-if="resultado"
        type="info"
        ghost
        size="small"
        data-testid="scripts-consola-copiar"
        @click="copiar(transcripcion)"
      >
        <template #icon
          ><NIcon><Copy /></NIcon
        ></template>
        {{ tc.copiar }}
      </NButton>
      <NButton ghost size="small" data-testid="scripts-consola-cerrar" @click="emit('cerrar')">
        <template #icon
          ><NIcon><CloseOutline /></NIcon
        ></template>
        {{ tc.cerrar }}
      </NButton>
    </div>
  </section>
</template>

<style scoped>
.consola {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.cabecera {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.titulo {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin: 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.sello {
  padding: var(--wc-esp-1) var(--wc-esp-3);
  border: 1px solid rgba(240, 160, 32, 0.6);
  border-radius: var(--wc-radio-completo);
  color: var(--wc-etiqueta-aviso, #b26b00);
  font-size: var(--wc-texto-xs);
  font-weight: 600;
}
.parrafo {
  margin: 0;
}
.campo-args {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  max-width: 480px;
}
.ayuda {
  font-size: var(--wc-texto-xs);
}
.resumen {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.ficha {
  padding: var(--wc-esp-1) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-completo);
  font-size: var(--wc-texto-xs);
}
.ficha-salida {
  border-color: rgba(32, 128, 240, 0.55);
}
.ficha-orden {
  border-color: rgba(var(--acento-rgb), 0.6);
}
.ficha-variable {
  border-color: rgba(160, 90, 220, 0.55);
}
.ficha-ok {
  border-color: rgba(24, 160, 88, 0.6);
}
.ficha-delicada {
  border-color: rgba(208, 48, 80, 0.7);
  font-weight: 600;
}

/* La terminal: oscura en cualquier tema, con el fondo típico de cada shell. */
.terminal {
  --t-fondo: #0c0c0c;
  --t-texto: #cccccc;
  --t-tenue: #8a8a8a;
  --t-prompt: #e5e5e5;
  --t-orden: #61d6d6;
  --t-variable: #d670d6;
  --t-bloque: #3b8eea;
  --t-archivo: #23d18b;
  --t-aviso: #f5f543;
  --t-error: #f14c4c;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.5);
  border-radius: var(--wc-radio-md);
  background: var(--t-fondo);
  color: var(--t-texto);
}
.terminal.shell-powershell {
  --t-fondo: #012456;
  --t-texto: #eeedf0;
  --t-tenue: #9fb3d1;
}
.terminal.shell-bash,
.terminal.shell-sh {
  --t-fondo: #1e1e1e;
}
.terminal.shell-zsh {
  --t-fondo: #1d1f21;
}
.barra {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  background: rgba(255, 255, 255, 0.06);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.punto {
  width: var(--wc-esp-3);
  height: var(--wc-esp-3);
  border-radius: var(--wc-radio-completo);
}
.punto.rojo {
  background: #ff5f57;
}
.punto.ambar {
  background: #febc2e;
}
.punto.verde {
  background: #28c840;
}
.barra-titulo {
  margin-left: var(--wc-esp-2);
  color: var(--t-tenue);
  font-size: var(--wc-texto-xs);
}
.lineas {
  max-height: min(52vh, 520px);
  margin: 0;
  padding: var(--wc-esp-3) var(--wc-esp-3) var(--wc-esp-4);
  overflow: auto;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  line-height: 1.5;
  list-style: none;
}
.linea {
  display: flex;
  gap: var(--wc-esp-3);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.num {
  flex: none;
  width: var(--wc-esp-6);
  color: var(--t-tenue);
  opacity: 0.6;
  text-align: right;
  user-select: none;
}
.cuerpo {
  flex: 1;
  min-width: 0;
}
.c-inicio,
.c-eco {
  color: var(--t-prompt);
  font-weight: 600;
}
.c-eco {
  font-weight: 400;
  opacity: 0.75;
}
.c-error {
  color: var(--t-error);
}
.c-aviso {
  color: var(--t-aviso);
}
.c-archivo .etq {
  color: var(--t-archivo);
}
.c-asignacion {
  color: var(--t-variable);
}
.c-orden .etq {
  color: var(--t-orden);
  font-weight: 600;
}
.c-bloque .etq {
  color: var(--t-bloque);
  font-weight: 600;
}
.c-fin {
  color: var(--t-prompt);
  font-weight: 600;
}
.c-lectura,
.c-pausa {
  color: var(--t-prompt);
}
.nota,
.marca {
  color: var(--t-tenue);
  font-style: italic;
}
.marca {
  margin-left: var(--wc-esp-2);
  font-size: var(--wc-texto-xs);
}
.riesgo {
  margin-left: var(--wc-esp-2);
  padding: 0 var(--wc-esp-2);
  border: 1px solid var(--t-error);
  border-radius: var(--wc-radio-sm);
  color: var(--t-error);
  font-size: var(--wc-texto-xs);
}
.cumple {
  margin-left: var(--wc-esp-2);
  padding: 0 var(--wc-esp-2);
  border: 1px solid var(--t-tenue);
  border-radius: var(--wc-radio-completo);
  color: var(--t-tenue);
  font-size: var(--wc-texto-xs);
}
.cumple[data-cumple='true'] {
  border-color: var(--t-archivo);
  color: var(--t-archivo);
}
.cumple[data-cumple='false'] {
  border-color: var(--t-error);
  color: var(--t-error);
}
.vacias {
  margin-left: var(--wc-esp-2);
  color: var(--t-aviso);
  font-size: var(--wc-texto-xs);
}
.omitida {
  opacity: 0.45;
}
.condicional .cuerpo {
  border-left: 1px dashed var(--t-tenue);
  padding-left: var(--wc-esp-2);
}
.cursor .cuerpo {
  opacity: 0.7;
}
.acciones {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
</style>
