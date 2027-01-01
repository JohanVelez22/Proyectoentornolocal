<script setup lang="ts">
import { NButton, NCheckbox, NInput, NInputNumber, NSwitch, NTabPane, NTabs } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import { mensajeDeError } from '../../composables/useAccion';
import { solicitudes } from '../../composables/solicitudes';
import { useCopiar } from '../../composables/useHerramienta';
import { formatearFecha, textos } from '../../i18n';
import {
  aBase64,
  bcryptComparar,
  bcryptHash,
  bcryptTrunca,
  codificarUrl,
  COSTE_BCRYPT_MAX,
  decodificarJwt,
  decodificarUrl,
  desdeBase64,
  generarContrasena,
  hashTexto,
  type JwtDecodificado,
} from '../../utilidades/herramientas';

const t = textos.herramientas.cripto;
/** Una línea de ayuda por pestaña y el enlace a Contraseñas (QA 0.2.2, H-08). */
const tq = textos.qa022.cripto;
/** Abre «Contraseñas» (generador con medidor de fortaleza) en el mismo cajón. */
const abrirContrasenas = (): void => {
  solicitudes.herramienta = 'contrasenas';
};
const copiar = useCopiar();

// Hash
const textoHash = ref('');
const hashes = ref<[string, string][]>([]);
const coste = ref(10);
const bcrypt = ref('');
const bcryptVerificar = ref('');
const verificacion = ref<boolean | null>(null);
const ocupadoBcrypt = ref(false);
const errorHash = ref<string | null>(null);

/**
 * Lo que se ve es siempre el resultado del texto escrito: al cambiarlo se retiran los hashes y el
 * veredicto anteriores (si no, se copiaba el hash de otro texto), y un cálculo que termina después
 * del cambio se descarta.
 */
let turnoHash = 0;
watch(textoHash, () => {
  turnoHash++;
  hashes.value = [];
  bcrypt.value = '';
  verificacion.value = null;
  errorHash.value = null;
});
watch(bcryptVerificar, () => {
  turnoHash++;
  verificacion.value = null;
});

async function calcularHashes(): Promise<void> {
  const mio = turnoHash;
  const v = textoHash.value;
  const r = await Promise.all(
    (['MD5', 'SHA-1', 'SHA-256'] as const).map(
      async (a) => [a, await hashTexto(a, v)] as [string, string],
    ),
  );
  if (mio === turnoHash) hashes.value = r;
}

async function calcularBcrypt(): Promise<void> {
  const mio = turnoHash;
  errorHash.value = null;
  ocupadoBcrypt.value = true;
  try {
    const r = await bcryptHash(textoHash.value, coste.value);
    if (mio === turnoHash) bcrypt.value = r;
  } catch (e) {
    if (mio === turnoHash) errorHash.value = mensajeDeError(e);
  } finally {
    ocupadoBcrypt.value = false;
  }
}

async function verificarBcrypt(): Promise<void> {
  const mio = turnoHash;
  errorHash.value = null;
  ocupadoBcrypt.value = true;
  try {
    const r = await bcryptComparar(textoHash.value, bcryptVerificar.value.trim());
    if (mio === turnoHash) verificacion.value = r;
  } catch (e) {
    if (mio === turnoHash) errorHash.value = mensajeDeError(e);
  } finally {
    ocupadoBcrypt.value = false;
  }
}

// Base64 y URL
const textoCodif = ref('');
const variante = ref(false);
const salidaCodif = ref('');
const errorCodif = ref<string | null>(null);

function codif(fn: () => string): void {
  errorCodif.value = null;
  try {
    salidaCodif.value = fn();
  } catch (e) {
    salidaCodif.value = '';
    errorCodif.value = mensajeDeError(e);
  }
}

// UUID y contraseñas
const uuids = ref<string[]>([crypto.randomUUID()]);
function generarUuids(n: number): void {
  uuids.value = Array.from({ length: n }, () => crypto.randomUUID());
}
const longitud = ref(20);
const conjuntos = ref({ mayusculas: true, minusculas: true, numeros: true, simbolos: true });
const contrasena = ref('');
const errorContrasena = ref<string | null>(null);

function nuevaContrasena(): void {
  errorContrasena.value = null;
  try {
    contrasena.value = generarContrasena(longitud.value, conjuntos.value);
  } catch (e) {
    contrasena.value = '';
    errorContrasena.value = mensajeDeError(e);
  }
}
nuevaContrasena();

// JWT
const token = ref('');
const FECHA_JWT = { dateStyle: 'medium', timeStyle: 'medium' } as const;
const jwt = computed<{ ok: JwtDecodificado } | { error: string } | null>(() => {
  if (!token.value.trim()) return null;
  try {
    return { ok: decodificarJwt(token.value) };
  } catch (e) {
    return { error: mensajeDeError(e) };
  }
});
const json = (v: unknown): string => JSON.stringify(v, null, 2);
</script>

<template>
  <NTabs type="line" size="small" animated>
    <NTabPane name="hash" :tab="t.hash">
      <div class="herr">
        <p class="herr-tenue" data-testid="cripto-ayuda-hash">{{ tq.ayudaHash }}</p>
        <NInput
          v-model:value="textoHash"
          type="textarea"
          class="herr-mono"
          :autosize="{ minRows: 3, maxRows: 8 }"
          :placeholder="t.texto"
        />
        <div class="herr-fila">
          <NButton type="primary" @click="calcularHashes">{{ t.calcular }}</NButton>
        </div>
        <dl v-if="hashes.length" class="herr-datos">
          <template v-for="[a, h] in hashes" :key="a">
            <dt>{{ a }}</dt>
            <dd class="copiable" @click="copiar(h)">{{ h }}</dd>
          </template>
        </dl>
        <p class="herr-tenue">{{ tq.ayudaBcrypt }}</p>
        <!-- Etiqueta encima del campo, como en el resto de la app (H-08). -->
        <div class="herr-fila fila-abajo">
          <label class="campo-apilado">
            <span class="herr-etiqueta">{{ t.bcryptCoste }}</span>
            <NInputNumber
              v-model:value="coste"
              :min="4"
              :max="COSTE_BCRYPT_MAX"
              size="small"
              class="coste"
            />
          </label>
          <NButton type="info" ghost :loading="ocupadoBcrypt" @click="calcularBcrypt">{{
            t.bcrypt
          }}</NButton>
        </div>
        <p v-if="bcryptTrunca(textoHash)" class="herr-tenue">{{ t.bcryptTrunca }}</p>
        <pre v-if="bcrypt" class="herr-salida copiable" @click="copiar(bcrypt)">{{ bcrypt }}</pre>
        <div class="herr-fila">
          <NInput
            v-model:value="bcryptVerificar"
            class="herr-mono campo"
            :placeholder="t.bcryptVerificar"
          />
          <NButton
            type="info"
            ghost
            :disabled="!bcryptVerificar"
            :loading="ocupadoBcrypt"
            @click="verificarBcrypt"
            >{{ t.verificar }}</NButton
          >
        </div>
        <p v-if="verificacion !== null" :class="verificacion ? 'herr-ok' : 'herr-error'">
          {{ verificacion ? t.coincide : t.noCoincide }}
        </p>
        <p v-if="errorHash" class="herr-error">{{ errorHash }}</p>
      </div>
    </NTabPane>

    <NTabPane name="codificar" :tab="t.pestanaCodificar">
      <div class="herr">
        <p class="herr-tenue">{{ tq.ayudaCodificar }}</p>
        <NInput
          v-model:value="textoCodif"
          type="textarea"
          class="herr-mono"
          :autosize="{ minRows: 3, maxRows: 10 }"
          :placeholder="t.texto"
        />
        <div class="herr-fila">
          <NButton type="primary" ghost @click="codif(() => aBase64(textoCodif, variante))">{{
            t.codificarBase64
          }}</NButton>
          <NButton type="info" ghost @click="codif(() => desdeBase64(textoCodif))">{{
            t.decodificarBase64
          }}</NButton>
          <NSwitch v-model:value="variante" size="small" />
          <span class="herr-tenue">{{ t.base64Url }}</span>
        </div>
        <div class="herr-fila">
          <NButton type="primary" ghost @click="codif(() => codificarUrl(textoCodif))">{{
            t.url
          }}</NButton>
          <NButton type="info" ghost @click="codif(() => decodificarUrl(textoCodif))">{{
            t.decodificarUrl
          }}</NButton>
        </div>
        <p v-if="errorCodif" class="herr-error">{{ errorCodif }}</p>
        <template v-else-if="salidaCodif">
          <div class="herr-etiqueta">{{ t.salida }}</div>
          <pre class="herr-salida copiable" @click="copiar(salidaCodif)">{{ salidaCodif }}</pre>
        </template>
      </div>
    </NTabPane>

    <NTabPane name="generar" :tab="t.pestanaGenerar">
      <div class="herr">
        <p class="herr-tenue">{{ tq.ayudaGenerar }}</p>
        <div class="herr-etiqueta">{{ t.uuid }}</div>
        <pre class="herr-salida copiable" @click="copiar(uuids.join('\n'))">{{
          uuids.join('\n')
        }}</pre>
        <div class="herr-fila">
          <NButton type="success" ghost @click="generarUuids(1)">{{ t.generar }}</NButton>
          <NButton type="info" ghost @click="generarUuids(10)">{{ t.generarDiez }}</NButton>
        </div>
        <div class="herr-etiqueta">{{ t.contrasena }}</div>
        <!-- Una sola fuente para contraseñas: esta es rápida; Contraseñas mide la fortaleza. -->
        <p class="herr-tenue">
          {{ tq.masContrasenas }}
          <NButton
            text
            type="primary"
            data-testid="cripto-abrir-contrasenas"
            @click="abrirContrasenas"
            >{{ tq.abrirContrasenas }}</NButton
          >
        </p>
        <div class="herr-fila">
          <span class="herr-tenue">{{ t.longitud }}</span>
          <NInputNumber v-model:value="longitud" :min="4" :max="256" size="small" class="coste" />
          <NCheckbox v-model:checked="conjuntos.mayusculas">{{ t.mayusculas }}</NCheckbox>
          <NCheckbox v-model:checked="conjuntos.minusculas">{{ t.minusculas }}</NCheckbox>
          <NCheckbox v-model:checked="conjuntos.numeros">{{ t.numeros }}</NCheckbox>
          <NCheckbox v-model:checked="conjuntos.simbolos">{{ t.simbolos }}</NCheckbox>
        </div>
        <div class="herr-fila">
          <NButton type="primary" @click="nuevaContrasena">{{ t.generar }}</NButton>
        </div>
        <p v-if="errorContrasena" class="herr-error">{{ errorContrasena }}</p>
        <pre v-else-if="contrasena" class="herr-salida copiable" @click="copiar(contrasena)">{{
          contrasena
        }}</pre>
      </div>
    </NTabPane>

    <NTabPane name="jwt" :tab="t.jwt">
      <div class="herr">
        <p class="herr-tenue">{{ tq.ayudaJwt }}</p>
        <NInput
          v-model:value="token"
          type="textarea"
          class="herr-mono"
          :autosize="{ minRows: 3, maxRows: 8 }"
          :placeholder="t.jwtToken"
        />
        <template v-if="jwt && 'ok' in jwt">
          <p class="aviso" role="note">{{ jwt.ok.aviso }}</p>
          <p v-if="jwt.ok.vencido !== null" :class="jwt.ok.vencido ? 'herr-error' : 'herr-ok'">
            {{ jwt.ok.vencido ? t.vencido : t.vigente }}
          </p>
          <!-- exp e iat vienen en segundos desde 1970: se enseñan también como fecha. -->
          <p v-if="jwt.ok.vence !== null" class="herr-tenue" data-testid="jwt-vence">
            {{ t.jwtVence(formatearFecha(jwt.ok.vence, FECHA_JWT)) }}
          </p>
          <p v-if="jwt.ok.emitido !== null" class="herr-tenue" data-testid="jwt-emitido">
            {{ t.jwtEmitido(formatearFecha(jwt.ok.emitido, FECHA_JWT)) }}
          </p>
          <div class="herr-etiqueta">{{ t.cabecera }}</div>
          <pre class="herr-salida">{{ json(jwt.ok.cabecera) }}</pre>
          <div class="herr-etiqueta">{{ t.carga }}</div>
          <pre class="herr-salida">{{ json(jwt.ok.carga) }}</pre>
        </template>
        <p v-else-if="jwt" class="herr-error">{{ jwt.error }}</p>
      </div>
    </NTabPane>
  </NTabs>
</template>

<style scoped>
.coste {
  width: 110px;
}
.campo {
  flex: 1;
}
.fila-abajo {
  align-items: flex-end;
}
.campo-apilado {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.copiable {
  cursor: copy;
}
.aviso {
  margin: 0;
  padding: var(--wc-esp-2) 10px;
  border-radius: 8px;
  font-size: 12.5px;
  color: var(--texto-aviso);
  background: rgba(234, 179, 8, 0.12);
}
</style>
