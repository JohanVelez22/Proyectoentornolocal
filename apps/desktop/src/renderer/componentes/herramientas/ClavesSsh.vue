<script setup lang="ts">
import { Add, Copy, Refresh } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NInput } from 'naive-ui';
import { onMounted, ref } from 'vue';
import type { ClavePublicaSsh, EstadoClavesSsh } from '../../../shared/api';
import { api } from '../../api';
import { useCopiar } from '../../composables/useHerramienta';
import { textos } from '../../i18n';
import {
  DIRECCION_GITHUB_SSH,
  NOMBRE_CLAVE_INICIAL,
  ORDEN_PROBAR_GITHUB,
  nombreLibre,
  revisarClaveNueva,
} from '../../utilidades/clavesSsh';
import { mensajeDeError } from '../../utilidades/errores';
import BotonPedirAyuda from '../comun/BotonPedirAyuda.vue';

/**
 * Claves SSH (P8): las claves PÚBLICAS de la carpeta `.ssh` y crear una ed25519. Todo lo hace el
 * proceso principal; aquí nunca llega una clave privada. La frase se escribe, se envía una vez
 * para crear la clave y se borra de la pantalla.
 */
const t = textos.p8.clavesSsh;
const copiar = useCopiar();

const estado = ref<EstadoClavesSsh | null>(null);
const cargando = ref(false);
const errorLista = ref<string | null>(null);

const nombre = ref(NOMBRE_CLAVE_INICIAL);
const etiqueta = ref('');
const frase = ref('');
const frase2 = ref('');
const creando = ref(false);
const errorCrear = ref<string | null>(null);
/** Falló la creación (no lo escrito): ahí sí se ofrece ayuda. */
const falloCrear = ref(false);
const creada = ref<ClavePublicaSsh | null>(null);
/** El nombre lo propone la herramienta hasta que la persona lo cambia. */
let nombreTocado = false;

async function cargar(): Promise<void> {
  if (cargando.value) return;
  cargando.value = true;
  errorLista.value = null;
  try {
    estado.value = await api().clavesSsh.estado();
    if (!nombreTocado) nombre.value = nombreLibre(estado.value.claves.map((c) => c.archivo));
  } catch (e) {
    errorLista.value = mensajeDeError(e);
  } finally {
    cargando.value = false;
  }
}

function alEscribirNombre(valor: string): void {
  nombreTocado = true;
  nombre.value = valor;
}

async function crear(): Promise<void> {
  if (creando.value) return;
  errorCrear.value = null;
  falloCrear.value = false;
  creada.value = null;
  const limpio = nombre.value.trim();
  const fallo = revisarClaveNueva({
    nombre: limpio,
    comentario: etiqueta.value,
    frase: frase.value,
    frase2: frase2.value,
  });
  if (fallo) {
    errorCrear.value = t.errores[fallo];
    return;
  }
  creando.value = true;
  try {
    const r = await api().clavesSsh.crear({
      nombre: limpio,
      comentario: etiqueta.value.trim(),
      frase: frase.value,
    });
    if (r.ok) {
      creada.value = r.clave;
      frase.value = '';
      frase2.value = '';
      nombreTocado = false;
      await cargar();
    } else {
      errorCrear.value = r.motivo === 'existe' ? t.errores.existe(limpio) : t.errores[r.motivo];
      falloCrear.value = r.motivo !== 'existe';
    }
  } catch (e) {
    errorCrear.value = mensajeDeError(e);
    falloCrear.value = true;
  } finally {
    creando.value = false;
  }
}

const PROPS_TEXTO = { spellcheck: false, autocomplete: 'off', autocapitalize: 'off' };

onMounted(cargar);
</script>

<template>
  <div class="herr claves">
    <p class="herr-tenue parrafo">{{ t.intro }}</p>

    <section class="bloque" aria-labelledby="ssh-titulo-claves">
      <div class="cabecera">
        <div class="quien">
          <h3 id="ssh-titulo-claves" class="titulo">{{ t.tusClaves }}</h3>
          <span v-if="estado" class="herr-tenue ruta" data-testid="ssh-carpeta">{{
            t.carpeta(estado.carpeta)
          }}</span>
        </div>
        <NButton
          type="info"
          ghost
          size="small"
          :loading="cargando"
          data-testid="ssh-actualizar"
          @click="cargar"
        >
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ t.actualizar }}
        </NButton>
      </div>

      <p v-if="errorLista" class="herr-error" role="alert" data-testid="ssh-error-lista">
        {{ errorLista }}
      </p>
      <div v-if="errorLista" class="error-salidas">
        <NButton
          size="small"
          type="info"
          ghost
          :loading="cargando"
          data-testid="ssh-reintentar"
          @click="cargar"
        >
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ textos.acciones.reintentar }}
        </NButton>
        <BotonPedirAyuda
          :error="errorLista"
          :herramienta="textos.herramientas.lista.clavesSsh.nombre"
          size="small"
        />
      </div>
      <p
        v-else-if="estado && !estado.claves.length"
        class="herr-tenue parrafo"
        data-testid="ssh-vacio"
      >
        {{ t.sinClaves }}
      </p>
      <ul v-else-if="estado" class="lista" data-testid="ssh-lista">
        <li
          v-for="c in estado.claves"
          :key="c.archivo"
          class="clave"
          :data-archivo="c.archivo"
          data-testid="ssh-clave"
        >
          <div class="clave-cabecera">
            <div class="quien">
              <strong class="herr-mono">{{ c.archivo }}</strong>
              <span class="herr-tenue dato"
                >{{ c.tipo }} · {{ c.comentario === '' ? t.sinEtiqueta : c.comentario }}</span
              >
            </div>
            <NButton
              type="info"
              ghost
              size="small"
              data-testid="ssh-copiar"
              @click="copiar(c.publica)"
            >
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
              {{ t.copiarPublica }}
            </NButton>
          </div>
          <pre class="publica herr-mono" tabindex="0" :aria-label="c.archivo">{{ c.publica }}</pre>
          <span class="herr-tenue dato"
            >{{ t.huella }}: <span class="herr-mono">{{ c.huella }}</span></span
          >
          <span v-if="!c.tienePrivada" class="herr-tenue dato" data-testid="ssh-sin-privada">{{
            t.sinPrivada
          }}</span>
        </li>
      </ul>
    </section>

    <section class="bloque" aria-labelledby="ssh-titulo-crear" data-testid="ssh-crear">
      <h3 id="ssh-titulo-crear" class="titulo">{{ t.crear.titulo }}</h3>
      <p class="herr-tenue parrafo">{{ t.crear.tipo }}</p>
      <div class="campos">
        <div class="campo">
          <label class="herr-etiqueta" for="ssh-nombre">{{ t.crear.nombre }}</label>
          <NInput
            :value="nombre"
            class="herr-mono"
            :maxlength="64"
            :input-props="{ id: 'ssh-nombre', ...PROPS_TEXTO }"
            @update:value="alEscribirNombre"
          />
        </div>
        <div class="campo">
          <label class="herr-etiqueta" for="ssh-etiqueta">{{ t.crear.etiqueta }}</label>
          <NInput
            v-model:value="etiqueta"
            :maxlength="100"
            :placeholder="t.crear.etiquetaMarcador"
            :input-props="{ id: 'ssh-etiqueta', ...PROPS_TEXTO }"
          />
        </div>
      </div>
      <p class="herr-tenue parrafo">{{ t.crear.nombreAyuda }}</p>
      <div class="campos">
        <div class="campo">
          <label class="herr-etiqueta" for="ssh-frase">{{ t.crear.frase }}</label>
          <NInput
            v-model:value="frase"
            type="password"
            show-password-on="click"
            :maxlength="256"
            :input-props="{ id: 'ssh-frase', autocomplete: 'new-password', spellcheck: false }"
          />
        </div>
        <div v-if="frase !== ''" class="campo">
          <label class="herr-etiqueta" for="ssh-frase2">{{ t.crear.fraseRepetir }}</label>
          <NInput
            v-model:value="frase2"
            type="password"
            show-password-on="click"
            :maxlength="256"
            :input-props="{ id: 'ssh-frase2', autocomplete: 'new-password', spellcheck: false }"
            @keydown.enter.prevent="crear"
          />
        </div>
      </div>
      <p class="herr-tenue parrafo">{{ t.crear.fraseAyuda }}</p>
      <p v-if="estado?.generadorDelSistema" class="herr-tenue parrafo" data-testid="ssh-como">
        {{ t.crear.comoSeCrea }}
      </p>

      <p v-if="errorCrear" class="herr-error" role="alert" data-testid="ssh-error">
        {{ errorCrear }}
      </p>
      <div v-if="errorCrear && falloCrear" class="error-salidas">
        <BotonPedirAyuda
          :error="errorCrear"
          :herramienta="textos.herramientas.lista.clavesSsh.nombre"
          size="small"
        />
      </div>
      <div class="acciones">
        <NButton type="primary" :loading="creando" data-testid="ssh-crear-boton" @click="crear">
          <template #icon
            ><NIcon><Add /></NIcon
          ></template>
          {{ t.crear.boton }}
        </NButton>
      </div>

      <NAlert
        v-if="creada"
        type="success"
        :title="t.hecho.titulo"
        role="status"
        data-testid="ssh-hecho"
      >
        <p class="parrafo">{{ t.hecho.texto(creada.archivo) }}</p>
        <p class="parrafo">{{ t.hecho.privada }}</p>
        <NButton
          type="info"
          ghost
          class="copiar-nueva"
          size="small"
          data-testid="ssh-copiar-nueva"
          @click="copiar(creada.publica)"
        >
          <template #icon
            ><NIcon><Copy /></NIcon
          ></template>
          {{ t.copiarPublica }}
        </NButton>
      </NAlert>
    </section>

    <section class="bloque" aria-labelledby="ssh-titulo-github" data-testid="ssh-github">
      <h3 id="ssh-titulo-github" class="titulo">{{ t.github.titulo }}</h3>
      <ol class="pasos">
        <li>{{ t.github.pasos[0] }}</li>
        <li>
          {{ t.github.pasos[1] }}
          <span class="orden">
            <code class="herr-mono">{{ DIRECCION_GITHUB_SSH }}</code>
            <NButton
              class="wc-boton-herramienta"
              quaternary
              circle
              size="tiny"
              :aria-label="textos.p8.colores.copiarValor(DIRECCION_GITHUB_SSH)"
              data-testid="ssh-copiar-direccion"
              @click="copiar(DIRECCION_GITHUB_SSH)"
            >
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
            </NButton>
          </span>
        </li>
        <li>{{ t.github.pasos[2] }}</li>
        <li>
          {{ t.github.pasos[3] }}
          <span class="orden">
            <code class="herr-mono">{{ ORDEN_PROBAR_GITHUB }}</code>
            <NButton
              class="wc-boton-herramienta"
              quaternary
              circle
              size="tiny"
              :aria-label="textos.p8.colores.copiarValor(ORDEN_PROBAR_GITHUB)"
              data-testid="ssh-copiar-orden"
              @click="copiar(ORDEN_PROBAR_GITHUB)"
            >
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
            </NButton>
          </span>
        </li>
      </ol>
      <p class="herr-tenue parrafo">{{ t.github.respuesta }}</p>
      <p class="herr-tenue parrafo">{{ t.github.otroNombre }}</p>
    </section>
  </div>
</template>

<style scoped>
.parrafo {
  margin: 0;
}
.error-salidas {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-2);
}
.bloque {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  padding-top: var(--wc-esp-4);
  border-top: 1px solid var(--wc-borde);
}
.cabecera,
.clave-cabecera {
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
.titulo {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}
.ruta,
.dato {
  font-size: 12px;
  overflow-wrap: anywhere;
}
.lista {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-3);
  margin: 0;
  padding: 0;
  list-style: none;
}
.clave {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.publica {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm);
  font-size: 12px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  user-select: all;
}
.campos {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  flex: 1 1 240px;
  min-width: 0;
  max-width: 360px;
}
.acciones {
  display: flex;
}
.copiar-nueva {
  margin-top: var(--wc-esp-2);
}
.pasos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0;
  padding-left: var(--wc-esp-6);
}
.orden {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-1);
}
.orden code {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-sm);
  font-size: 13px;
  overflow-wrap: anywhere;
}
</style>
