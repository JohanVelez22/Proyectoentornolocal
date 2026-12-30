<script setup lang="ts">
import {
  AlertCircle,
  CheckmarkCircle,
  CloseCircle,
  Copy,
  HelpCircle,
  Refresh,
  Search,
} from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NInput } from 'naive-ui';
import { computed, ref, type Component } from 'vue';
import type { RegistroDns, ResultadoDns } from '../../../shared/api';
import { api } from '../../api';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import {
  limpiarDominio,
  MAX_LARGO_DOMINIO,
  nivelDmarc,
  nivelSpf,
  textoZona,
  type NivelRevision,
} from '../../utilidades/dns';
import { mensajeDeError } from '../../utilidades/errores';
import { solicitudes } from '../../composables/solicitudes';
import { enWindows } from '../../utilidades/grabadora';
import BotonPedirAyuda from '../comun/BotonPedirAyuda.vue';

/**
 * Mi red · DNS (P8): registros de un dominio y revisión sencilla de SPF y DMARC. La consulta la
 * hace el proceso principal con los servidores DNS del equipo (sin consola y con plazo), que
 * además valida el dominio; aquí solo se limpia lo pegado y se pinta la respuesta como texto.
 */
const t = textos.p8.dns;
const copiar = useCopiar();

const EJEMPLO = 'example.com';

/** Solo en Windows: la pestaña «Servidores DNS» para cambiar el DNS del equipo vive ahí. */
const mostrarCambiarDns = enWindows();

/** Abre la pestaña «Servidores DNS» de Optimizar Windows (cambiar el DNS del equipo, no consultarlo). */
function irAServidoresDns(): void {
  solicitudes.herramienta = 'servidoresDns';
}

const dominio = ref('');
const consultando = ref(false);
const error = ref<string | null>(null);
/** Falló la consulta (no lo escrito): tiene sentido volver a probar. */
const fallo = ref(false);
const resultado = ref<Extract<ResultadoDns, { ok: true }> | null>(null);

async function consultar(): Promise<void> {
  if (consultando.value) return;
  const limpio = limpiarDominio(dominio.value);
  error.value = null;
  fallo.value = false;
  resultado.value = null;
  if (limpio === '' || limpio.length > MAX_LARGO_DOMINIO) {
    error.value = t.errores.dominio;
    return;
  }
  dominio.value = limpio;
  consultando.value = true;
  try {
    const r = await api().miRed.dns(limpio);
    if (r.ok) resultado.value = r;
    else {
      error.value = t.errores[r.motivo];
      fallo.value = r.motivo !== 'dominio';
    }
  } catch (e) {
    error.value = mensajeDeError(e);
    fallo.value = true;
  } finally {
    consultando.value = false;
  }
}

function probarEjemplo(): void {
  dominio.value = EJEMPLO;
  void consultar();
}

/** Dato secundario de un registro: la prioridad de un MX o el tiempo de vida de una dirección. */
function detalle(x: RegistroDns): string {
  if (typeof x.prioridad === 'number') return t.prioridad(x.prioridad);
  return typeof x.ttl === 'number' ? `TTL ${x.ttl} s` : '';
}

const ICONOS: Record<NivelRevision, Component> = {
  bien: CheckmarkCircle,
  aviso: AlertCircle,
  mal: CloseCircle,
  info: HelpCircle,
};

const revisiones = computed(() => {
  const r = resultado.value;
  if (!r) return [];
  return [
    {
      id: 'spf',
      nombre: 'SPF',
      nivel: nivelSpf(r.spf.estado),
      explicacion: t.spf[r.spf.estado],
      registro: r.spf.registro,
      nota: '',
    },
    {
      id: 'dmarc',
      nombre: 'DMARC',
      nivel: nivelDmarc(r.dmarc.estado),
      explicacion: t.dmarc[r.dmarc.estado],
      registro: r.dmarc.registro,
      nota: r.dmarc.informes ? t.informes : '',
    },
  ];
});
const todo = computed(() => (resultado.value ? textoZona(resultado.value) : ''));
</script>

<template>
  <div class="herr dns">
    <p class="herr-tenue intro">{{ t.intro }}</p>

    <div class="consulta">
      <div class="campo">
        <label class="herr-etiqueta" for="dns-dominio">{{ t.dominio }}</label>
        <NInput
          v-model:value="dominio"
          class="herr-mono"
          :placeholder="EJEMPLO"
          :maxlength="300"
          clearable
          :input-props="{
            id: 'dns-dominio',
            spellcheck: false,
            autocomplete: 'off',
            autocapitalize: 'off',
          }"
          data-testid="dns-dominio"
          @keydown.enter.prevent="consultar"
        />
      </div>
      <NButton type="primary" :loading="consultando" data-testid="dns-consultar" @click="consultar">
        <template #icon
          ><NIcon><Search /></NIcon
        ></template>
        {{ t.consultar }}
      </NButton>
    </div>
    <p v-if="dominio === '' && !resultado" class="ejemplo">
      <NButton text type="primary" size="small" data-testid="dns-probar" @click="probarEjemplo">
        {{ textos.qa022.areaJuego.cargarEjemplo }}
      </NButton>
    </p>
    <p class="herr-tenue intro">{{ t.privacidad }}</p>

    <p v-if="mostrarCambiarDns" class="cruce">
      <NButton
        text
        type="primary"
        size="small"
        data-testid="dns-ir-servidores"
        @click="irAServidoresDns"
      >
        {{ textos.r29.servidoresDns.accesoDesdeConsulta }}
      </NButton>
    </p>

    <p v-if="error" class="herr-error" role="alert" data-testid="dns-error">{{ error }}</p>
    <div v-if="error && fallo" class="error-salidas">
      <NButton size="small" type="info" ghost data-testid="dns-reintentar" @click="consultar">
        <template #icon
          ><NIcon><Refresh /></NIcon
        ></template>
        {{ textos.acciones.reintentar }}
      </NButton>
      <BotonPedirAyuda
        :error="error"
        :herramienta="textos.herramientas.lista.dns.nombre"
        size="small"
      />
    </div>

    <section v-if="resultado" class="resultado" aria-live="polite" data-testid="dns-resultado">
      <div class="cabecera">
        <div class="quien">
          <strong class="herr-mono" data-testid="dns-nombre">{{ resultado.dominio }}</strong>
          <span class="herr-tenue" data-testid="dns-servidores">
            {{ t.servidores(resultado.servidores.join(', ')) }}
          </span>
        </div>
        <NButton
          v-if="todo !== ''"
          type="info"
          ghost
          size="small"
          data-testid="dns-copiar-todo"
          @click="copiar(todo)"
        >
          <template #icon
            ><NIcon><Copy /></NIcon
          ></template>
          {{ t.copiarTodo }}
        </NButton>
      </div>

      <NAlert v-if="!resultado.existe" type="warning" :show-icon="true" data-testid="dns-no-existe">
        {{ t.noExiste }}
      </NAlert>

      <template v-else>
        <h3 class="titulo">{{ t.registros }}</h3>
        <dl class="tipos">
          <div
            v-for="tipo in resultado.tipos"
            :key="tipo.tipo"
            class="tipo"
            :data-tipo="tipo.tipo"
            :data-estado="tipo.estado"
          >
            <dt>
              <span class="sigla herr-mono">{{ tipo.tipo }}</span>
              <span class="herr-tenue">{{ t.tipos[tipo.tipo] }}</span>
            </dt>
            <dd>
              <ul v-if="tipo.estado === 'ok'" class="registros">
                <li v-for="(x, i) in tipo.registros" :key="i" class="registro">
                  <span class="herr-mono valor">{{ x.valor }}</span>
                  <span v-if="detalle(x)" class="herr-tenue detalle">{{ detalle(x) }}</span>
                  <NButton
                    class="wc-boton-herramienta"
                    quaternary
                    size="tiny"
                    :aria-label="textos.p8.colores.copiarValor(x.valor)"
                    :title="textos.p8.colores.copiarValor(x.valor)"
                    @click="copiar(x.valor)"
                  >
                    <template #icon
                      ><NIcon><Copy /></NIcon
                    ></template>
                  </NButton>
                </li>
              </ul>
              <span v-else class="herr-tenue">
                {{ tipo.estado === 'vacio' ? t.sinRegistros : t.sinRespuesta }}
              </span>
            </dd>
          </div>
        </dl>

        <h3 class="titulo">{{ t.correo }}</h3>
        <div class="revisiones">
          <article
            v-for="r in revisiones"
            :key="r.id"
            class="revision"
            :data-revision="r.id"
            :data-nivel="r.nivel"
          >
            <header class="revision-cabecera">
              <strong>{{ r.nombre }}</strong>
              <span class="nivel" :class="`nivel--${r.nivel}`">
                <NIcon :size="16"><component :is="ICONOS[r.nivel]" /></NIcon>
                {{ t.niveles[r.nivel] }}
              </span>
            </header>
            <p class="explicacion">{{ r.explicacion }}</p>
            <p v-if="r.nota" class="herr-tenue explicacion">{{ r.nota }}</p>
            <div v-if="r.registro" class="registro">
              <span class="herr-mono valor">{{ r.registro }}</span>
              <NButton
                class="wc-boton-herramienta"
                quaternary
                size="tiny"
                :aria-label="textos.p8.colores.copiarValor(r.nombre)"
                :title="textos.p8.colores.copiarValor(r.nombre)"
                @click="copiar(r.registro)"
              >
                <template #icon
                  ><NIcon><Copy /></NIcon
                ></template>
              </NButton>
            </div>
          </article>
        </div>
      </template>
    </section>
  </div>
</template>

<style scoped>
.intro,
.ejemplo,
.explicacion {
  margin: 0;
}
.error-salidas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.consulta {
  display: flex;
  align-items: flex-end;
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  max-width: 480px;
}
.resultado {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
}
.cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.quien {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.quien strong {
  font-size: 16px;
  overflow-wrap: anywhere;
}
.titulo {
  margin: var(--wc-esp-2) 0 0;
  font-size: 14px;
  font-weight: 600;
}
.tipos {
  display: flex;
  flex-direction: column;
  margin: 0;
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.tipo {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: var(--wc-esp-3);
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border-bottom: 1px solid var(--wc-borde);
}
.tipo:last-child {
  border-bottom: 0;
}
.tipo dt {
  display: flex;
  flex-direction: column;
}
.tipo dd {
  margin: 0;
  min-width: 0;
}
.sigla {
  font-weight: 600;
}
.registros {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin: 0;
  padding: 0;
  list-style: none;
}
.registro {
  display: flex;
  align-items: flex-start;
  gap: var(--wc-esp-2);
}
.valor {
  flex: 1 1 auto;
  min-width: 0;
  overflow-wrap: anywhere;
  user-select: text;
}
.detalle {
  flex: 0 0 auto;
  font-size: 12px;
  white-space: nowrap;
}
.revisiones {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--wc-esp-3);
}
.revision {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.revision-cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
}
.nivel {
  display: inline-flex;
  align-items: center;
  gap: var(--wc-esp-1);
  font-size: 13px;
  font-weight: 600;
}
.nivel--bien {
  color: var(--wc-etiqueta-ok);
}
.nivel--aviso {
  color: var(--wc-etiqueta-aviso);
}
.nivel--mal {
  color: var(--wc-etiqueta-error);
}
.nivel--info {
  color: var(--wc-texto-secundario);
}
</style>
