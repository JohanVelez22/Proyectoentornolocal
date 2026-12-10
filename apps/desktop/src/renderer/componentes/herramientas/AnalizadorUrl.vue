<script setup lang="ts">
import {
  analizarUrl,
  codificarComponente,
  conParametros,
  decodificarComponente,
  taparClaveUrl,
  esParametroRastreo,
  quitarRastreo,
  type ParConsulta,
} from '@pel/core';
import { NAlert, NButton, NInput, useMessage } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import { api } from '../../api';
import { textos } from '../../i18n';
import { rellenar } from '../../utilidades/equipo';
import { mensajeDeError } from '../../utilidades/errores';

/**
 * Analizador de URL (G2e). Todo es LOCAL: el texto se parte con el `URL` estándar y no se hace
 * ninguna petición ni se resuelve ningún nombre. La contraseña nunca se muestra (solo un aviso);
 * los parámetros se pueden editar y la URL se reconstruye al instante.
 */
const t = textos.herramientas.analizadorUrl;
const tq = textos.qa022.analizadorUrl;
const mensaje = useMessage();

const MAX_URL = 8192;
const EJEMPLO_URL = 'https://usuario@ejemplo.com:8443/ruta/a%20b?x=1&utm_source=boletin#seccion';
const texto = ref('');
const parametros = ref<ParConsulta[]>([]);
const componente = ref('');
const componenteSalida = ref<{ texto: string; error: boolean } | null>(null);

const analisis = computed(() => analizarUrl(texto.value));
const ok = computed(() => (analisis.value.ok ? analisis.value : null));

// Los parámetros se copian al analizar una URL nueva; desde ahí se editan.
watch(
  () => ok.value?.normalizada,
  () => {
    parametros.value = ok.value ? ok.value.parametros.map((p) => ({ ...p })) : [];
  },
  { immediate: true },
);

const urlFinal = computed(() => {
  const a = ok.value;
  if (!a) return '';
  return conParametros(a.normalizada, parametros.value) ?? a.normalizada;
});
/** Lo que se ve en pantalla: la contraseña nunca. Copiar sí copia la URL completa. */
const urlVisible = computed(() => taparClaveUrl(urlFinal.value));
const rastreoActual = computed(() => [
  ...new Set(parametros.value.filter((p) => esParametroRastreo(p.clave)).map((p) => p.clave)),
]);

const aviso = (codigo: string): boolean => ok.value?.avisos.includes(codigo as never) ?? false;

const puertoTexto = computed(() => {
  const a = ok.value;
  if (!a) return '';
  if (a.puerto !== null) return String(a.puerto);
  return a.puertoPorDefecto !== null
    ? rellenar(t.puertoDefecto, { puerto: a.puertoPorDefecto })
    : t.ninguno;
});

const mensajeInvalida = computed(() => {
  const a = analisis.value;
  if (a.ok || a.motivo === 'vacia') return '';
  return a.motivo === 'demasiado_larga' ? rellenar(t.larga, { maximo: MAX_URL }) : t.invalida;
});

function anadir(): void {
  parametros.value.push({ clave: '', valor: '' });
}
const quitar = (i: number): void => void parametros.value.splice(i, 1);
const limpiarRastreo = (): void => {
  parametros.value = quitarRastreo(parametros.value);
};
const limpiar = (): void => {
  texto.value = '';
  componente.value = '';
  componenteSalida.value = null;
};

async function copiar(valor: string): Promise<void> {
  try {
    await api().sistema.copiar(valor);
    mensaje.success(textos.acciones.copiado);
  } catch (e) {
    mensaje.error(mensajeDeError(e));
  }
}

function codificar(): void {
  componenteSalida.value = { texto: codificarComponente(componente.value), error: false };
}
function decodificar(): void {
  const r = decodificarComponente(componente.value);
  componenteSalida.value =
    r === null ? { texto: t.decodificarMal, error: true } : { texto: r, error: false };
}
</script>

<template>
  <div class="herr url">
    <p class="herr-tenue">{{ t.ayuda }}</p>

    <div class="entrada">
      <NInput
        v-model:value="texto"
        type="textarea"
        :autosize="{ minRows: 2, maxRows: 5 }"
        :placeholder="EJEMPLO_URL"
        spellcheck="false"
        data-testid="url-entrada"
        :aria-label="t.entrada"
      />
      <NButton secondary size="small" :disabled="texto === ''" @click="limpiar">{{
        t.limpiar
      }}</NButton>
    </div>
    <p v-if="mensajeInvalida" class="herr-error" role="alert">{{ mensajeInvalida }}</p>

    <template v-if="ok">
      <div class="avisos">
        <NAlert v-if="aviso('sinTls')" type="warning" :show-icon="false" data-testid="aviso-tls">{{
          t.avisoSinTls
        }}</NAlert>
        <NAlert
          v-if="aviso('credenciales')"
          type="error"
          :show-icon="false"
          data-testid="aviso-credenciales"
          >{{ t.avisoCredenciales }}</NAlert
        >
        <NAlert
          v-if="aviso('homografo')"
          type="error"
          :show-icon="false"
          data-testid="aviso-homografo"
          >{{
            rellenar(t.avisoHomografo, {
              etiquetas: [...ok.host.etiquetasMezcladas, ...ok.host.etiquetasConfundibles].join(
                ', ',
              ),
            })
          }}</NAlert
        >
        <!-- H-02: imitación de una marca conocida (con el dominio real) o TLD poco común. -->
        <NAlert
          v-if="aviso('imitacion') && ok.imitacion"
          type="error"
          :show-icon="false"
          data-testid="aviso-imitacion"
        >
          <p class="aviso-titulo">
            {{
              rellenar(tq.avisoImitacion, {
                dominio: ok.registrable ?? ok.host.ascii,
                marca: ok.imitacion.marca,
              })
            }}
          </p>
          <ul class="motivos">
            <li v-for="m in ok.imitacion.motivos" :key="m">{{ tq.motivos[m] }}</li>
          </ul>
        </NAlert>
        <NAlert
          v-else-if="aviso('tldPocoComun')"
          type="warning"
          :show-icon="false"
          data-testid="aviso-tld"
          >{{ rellenar(tq.avisoTld, { tld: ok.host.ascii.split('.').pop() ?? '' }) }}</NAlert
        >
        <NAlert v-if="aviso('esquemaAsumido')" type="info" :show-icon="false">{{
          t.avisoEsquema
        }}</NAlert>
        <NAlert
          v-if="rastreoActual.length > 0"
          type="warning"
          :show-icon="false"
          data-testid="aviso-rastreo"
        >
          <div class="herr-fila">
            <span>{{ rellenar(t.avisoRastreo, { claves: rastreoActual.join(', ') }) }}</span>
            <NButton
              size="small"
              type="primary"
              data-testid="quitar-rastreo"
              @click="limpiarRastreo"
              >{{ t.quitarRastreo }}</NButton
            >
          </div>
        </NAlert>
      </div>

      <dl class="herr-datos partes" data-testid="url-partes">
        <dt>{{ t.esquema }}</dt>
        <dd>
          <code>{{ ok.esquema }}</code>
        </dd>
        <template v-if="ok.usuario !== null || ok.tieneClave">
          <dt>{{ t.usuario }}</dt>
          <dd>
            <code>{{ ok.usuario ?? t.ninguno }}</code>
          </dd>
          <dt>{{ t.clave }}</dt>
          <dd>
            <code>{{ ok.tieneClave ? '••••••••' : t.ninguno }}</code>
          </dd>
        </template>
        <dt>{{ t.host }}</dt>
        <dd>
          <code>{{ ok.host.ascii || t.ninguno }}</code>
        </dd>
        <template v-if="ok.registrable && ok.registrable !== ok.host.ascii">
          <dt>{{ tq.dominioReal }}</dt>
          <dd data-testid="url-dominio-real">
            <code class="dominio-real">{{ ok.registrable }}</code>
          </dd>
        </template>
        <template v-if="ok.host.esIdn">
          <dt>{{ t.hostUnicode }}</dt>
          <dd>
            <code>{{ ok.host.unicode }}</code>
          </dd>
        </template>
        <dt>{{ t.puerto }}</dt>
        <dd>
          <code>{{ puertoTexto }}</code>
        </dd>
        <dt>{{ t.ruta }}</dt>
        <dd>
          <code>{{ ok.ruta || '/' }}</code>
        </dd>
        <dt>{{ t.segmentos }}</dt>
        <dd>
          <ol v-if="ok.segmentos.length > 0" class="segmentos">
            <li v-for="(s, i) in ok.segmentos" :key="i">
              <code>{{ s }}</code>
            </li>
          </ol>
          <span v-else class="herr-tenue">{{ t.ninguno }}</span>
        </dd>
        <dt>{{ t.fragmento }}</dt>
        <dd>
          <code v-if="ok.fragmento !== null">{{ ok.fragmento }}</code>
          <span v-else class="herr-tenue">{{ t.ninguno }}</span>
        </dd>
      </dl>

      <h4 class="titulo">{{ t.parametros }}</h4>
      <div class="tabla-caja">
        <table v-if="parametros.length > 0" class="tabla" :aria-label="t.parametros">
          <thead>
            <tr>
              <th>{{ t.colClave }}</th>
              <th>{{ t.colValor }}</th>
              <th class="accion"></th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(p, i) in parametros"
              :key="i"
              :class="{ rastreo: esParametroRastreo(p.clave) }"
            >
              <td>
                <NInput v-model:value="p.clave" size="small" :aria-label="t.colClave" />
              </td>
              <td>
                <NInput v-model:value="p.valor" size="small" :aria-label="t.colValor" />
              </td>
              <td class="accion">
                <NButton
                  size="small"
                  quaternary
                  :aria-label="rellenar(t.quitar, { clave: p.clave })"
                  @click="quitar(i)"
                  >✕</NButton
                >
              </td>
            </tr>
          </tbody>
        </table>
        <p v-else class="herr-tenue">{{ t.ninguno }}</p>
      </div>
      <NButton class="anadir" size="small" secondary @click="anadir">{{ t.anadir }}</NButton>

      <h4 class="titulo">{{ t.resultado }}</h4>
      <div class="resultado">
        <code class="url-final" data-testid="url-final">{{ urlVisible }}</code>
        <NButton size="small" secondary data-testid="copiar-url" @click="copiar(urlFinal)">{{
          ok?.tieneClave ? t.copiarConClave : textos.acciones.copiar
        }}</NButton>
        <NButton
          v-if="ok?.tieneClave"
          size="small"
          secondary
          data-testid="copiar-sin-clave"
          @click="copiar(urlVisible)"
          >{{ t.copiarSinClave }}</NButton
        >
      </div>
    </template>

    <h4 class="titulo">{{ t.componente }}</h4>
    <p class="herr-tenue">{{ t.componenteAyuda }}</p>
    <NInput
      v-model:value="componente"
      type="textarea"
      :autosize="{ minRows: 2, maxRows: 4 }"
      spellcheck="false"
      :aria-label="t.componente"
    />
    <div class="herr-fila">
      <NButton size="small" secondary @click="codificar">{{ t.codificar }}</NButton>
      <NButton size="small" secondary @click="decodificar">{{ t.decodificar }}</NButton>
    </div>
    <div v-if="componenteSalida" class="resultado">
      <code
        class="url-final"
        :class="{ mala: componenteSalida.error }"
        data-testid="componente-salida"
        >{{ componenteSalida.texto }}</code
      >
      <NButton
        v-if="!componenteSalida.error"
        size="small"
        secondary
        @click="copiar(componenteSalida.texto)"
        >{{ textos.acciones.copiar }}</NButton
      >
    </div>
  </div>
</template>

<style scoped>
.entrada {
  display: flex;
  gap: var(--wc-esp-2);
  align-items: flex-start;
  margin: var(--wc-esp-3) 0 var(--wc-esp-2);
}
.entrada :deep(.n-input) {
  flex: 1;
  font-family: var(--fuente-mono);
}
.aviso-titulo {
  margin: 0;
  font-weight: 600;
}
.motivos {
  margin: var(--wc-esp-1) 0 0;
  padding-left: var(--wc-esp-4);
}
.dominio-real {
  font-weight: 600;
}
.avisos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: var(--wc-esp-2) 0;
}
.partes {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: var(--wc-esp-1) var(--wc-esp-4);
  margin: var(--wc-esp-3) 0;
}
.partes dd {
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
}
.partes code,
.url-final {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
}
.segmentos {
  margin: 0;
  padding-inline-start: var(--wc-esp-4);
}
.titulo {
  margin: var(--wc-esp-4) 0 var(--wc-esp-2);
  font-size: 13px;
  font-weight: 600;
}
.tabla-caja {
  max-height: 260px;
  overflow: auto;
  margin-bottom: var(--wc-esp-2);
}
.tabla {
  width: 100%;
  border-collapse: collapse;
}
.tabla th,
.tabla td {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  text-align: start;
  font-size: 12px;
}
.tabla td :deep(.n-input) {
  font-family: var(--fuente-mono);
}
.tabla tr.rastreo td {
  background: rgba(230, 160, 20, 0.1);
}
.tabla .accion {
  width: 40px;
  text-align: end;
}
.anadir {
  align-self: flex-start;
}
.resultado {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
  align-items: flex-start;
  margin: var(--wc-esp-2) 0;
}
.url-final {
  flex: 1;
  min-width: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid rgba(128, 128, 128, 0.3);
  border-radius: var(--wc-radio-md);
  background: rgba(128, 128, 128, 0.08);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
.url-final.mala {
  color: var(--peligro, #c0392b);
}
</style>
