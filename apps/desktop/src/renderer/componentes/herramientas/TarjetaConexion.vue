<script setup lang="ts">
// La raíz lleva la clase `bloque` de Mi red: toma su borde y relleno, igual que los demás bloques.
import { Copy, Globe, Refresh } from '@vicons/ionicons5';
import { NAlert, NButton, NCollapse, NCollapseItem, NIcon, NSkeleton, NTag } from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import type { ConexionRed, InterfazConexion, ResultadoIpPublica } from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { useCopiar } from '../../composables/useHerramienta';
import { mensajeDeError } from '../../utilidades/errores';
import ErrorConAyuda from '../comun/ErrorConAyuda.vue';
import { localeIntl, textos } from '../../i18n';
import {
  conPrefijo,
  enlaceTexto,
  ipPrincipal,
  mascaraDePrefijo,
} from '../../utilidades/conexionRed';

/**
 * «Su conexión» (Mi red): se lee sola al abrir, sin pulsar nada, y solo de este equipo (no envía
 * nada a la red). La IP pública es lo único externo y solo se consulta con su botón, que explica
 * a qué servicio se pregunta; no se guarda en ningún sitio.
 */
const t = textos.herramientas.miRed.conexion;
const tp = textos.herramientas.miRed.equipos.perfil;
const { ejecutar, leerDatos, ocupado } = useAccion();
const copiar = useCopiar();

const conexion = ref<ConexionRed | null>(null);
const error = ref('');
const publica = ref<ResultadoIpPublica | null>(null);

const enUso = computed(() => conexion.value?.enUso ?? null);
const otras = computed(() => conexion.value?.otras ?? []);
const ip = computed(() => (enUso.value ? ipPrincipal(enUso.value) : null));

/** El fallo se queda en esta tarjeta, con «Reintentar» y la ayuda: no salta como aviso suelto. */
async function leer(): Promise<void> {
  const r = await leerDatos('leer', async () => {
    try {
      error.value = '';
      return await api().miRed.conexion();
    } catch (e) {
      error.value = mensajeDeError(e);
      return null;
    }
  });
  if (r) conexion.value = r;
}

async function verPublica(): Promise<void> {
  const r = await ejecutar('publica', () => api().miRed.ipPublica(true));
  if (r) publica.value = r;
}

onMounted(() => void leer());

const fecha = (iso: string): string =>
  new Intl.DateTimeFormat(localeIntl.value, { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(iso),
  );
/** «red privada» → «Red privada» (en los idiomas sin mayúsculas no cambia nada). */
const mayuscula = (s: string): string =>
  s.charAt(0).toLocaleUpperCase(localeIntl.value) + s.slice(1);
const perfilTexto = (i: InterfazConexion): string | null =>
  i.perfil ? mayuscula(tp[i.perfil]) : null;
/** La etiqueta del tipo sobra si el adaptador ya se llama así («Wi-Fi», «Ethernet»). */
const mostrarTipo = (i: InterfazConexion): boolean =>
  t.tipos[i.tipo].toLocaleLowerCase() !== i.nombre.toLocaleLowerCase();
const asignacion = (i: InterfazConexion): string | null => {
  if (i.dhcp === null) return null;
  if (!i.dhcp) return t.fija;
  return i.concesionVence ? `${t.dhcp} · ${t.vence(fecha(i.concesionVence))}` : t.dhcp;
};
</script>

<template>
  <section class="bloque conexion" data-testid="mi-red-conexion" aria-labelledby="titulo-conexion">
    <div class="cabecera">
      <strong id="titulo-conexion">{{ t.titulo }}</strong>
      <div class="herr-fila">
        <NButton
          type="primary"
          size="small"
          ghost
          :disabled="!ip"
          data-testid="mi-red-conexion-copiar"
          @click="ip && copiar(ip)"
        >
          <template #icon
            ><NIcon><Copy /></NIcon
          ></template>
          {{ t.copiarIp }}
        </NButton>
        <NButton
          size="small"
          type="info"
          ghost
          :loading="ocupado('leer')"
          data-testid="mi-red-conexion-actualizar"
          @click="leer"
        >
          <template #icon
            ><NIcon><Refresh /></NIcon
          ></template>
          {{ textos.acciones.actualizar }}
        </NButton>
      </div>
    </div>
    <p class="herr-tenue">{{ t.ayuda }}</p>

    <div v-if="conexion === null && ocupado('leer')" role="status" :aria-label="t.leyendo">
      <NSkeleton text :repeat="3" />
    </div>
    <ErrorConAyuda
      v-else-if="error"
      :mensaje="error"
      :herramienta="textos.herramientas.miRed.conexion.titulo"
      reintentar
      :reintentando="ocupado('leer')"
      @reintentar="leer"
    />
    <NAlert
      v-else-if="conexion !== null && !enUso"
      type="warning"
      data-testid="mi-red-conexion-sin"
      >{{ t.sinConexion }}</NAlert
    >

    <template v-if="enUso">
      <div class="adaptador" data-testid="mi-red-conexion-adaptador">
        <NTag size="small" type="success" :bordered="false">{{ t.enUso }}</NTag>
        <NTag
          v-if="mostrarTipo(enUso)"
          size="small"
          :bordered="false"
          data-testid="mi-red-conexion-tipo"
          >{{ t.tipos[enUso.tipo] }}</NTag
        >
        <strong class="dato">{{ enUso.nombre }}</strong>
        <span v-if="enlaceTexto(enUso, localeIntl)" class="herr-tenue">
          {{ t.velocidad }}: <span class="mono">{{ enlaceTexto(enUso, localeIntl) }}</span>
        </span>
      </div>

      <dl class="datos" data-testid="mi-red-conexion-datos">
        <template v-if="enUso.nombreRed">
          <dt>{{ enUso.tipo === 'wifi' ? t.redWifi : t.red }}</dt>
          <dd class="dato">{{ enUso.nombreRed }}</dd>
        </template>
        <template v-if="enUso.ipv4.length">
          <dt>IPv4</dt>
          <dd>
            <span v-for="d in enUso.ipv4" :key="d.ip" class="linea">
              <span class="mono">{{ conPrefijo(d) }}</span>
              <span class="herr-tenue separador">· {{ t.mascara }}</span>
              <span class="mono">{{ mascaraDePrefijo(d.prefijo) }}</span>
            </span>
          </dd>
        </template>
        <template v-if="enUso.ipv6.length">
          <dt>IPv6</dt>
          <dd>
            <span v-for="d in enUso.ipv6" :key="d.ip" class="linea mono">{{ conPrefijo(d) }}</span>
          </dd>
        </template>
        <template v-if="enUso.ipv6Local.length">
          <dt>{{ t.ipv6Local }}</dt>
          <dd>
            <span v-for="d in enUso.ipv6Local" :key="d" class="linea mono">{{ d }}</span>
          </dd>
        </template>
        <template v-if="enUso.puertaIpv4 || enUso.puertaIpv6">
          <dt>{{ t.puerta }}</dt>
          <dd>
            <span v-if="enUso.puertaIpv4" class="linea mono">{{ enUso.puertaIpv4 }}</span>
            <span v-if="enUso.puertaIpv6" class="linea mono">{{ enUso.puertaIpv6 }}</span>
          </dd>
        </template>
        <template v-if="enUso.dns.length">
          <dt>{{ t.dns }}</dt>
          <dd>
            <span v-for="d in enUso.dns" :key="d" class="linea mono">{{ d }}</span>
          </dd>
        </template>
        <template v-if="asignacion(enUso)">
          <dt>{{ t.asignacion }}</dt>
          <dd data-testid="mi-red-conexion-asignacion">{{ asignacion(enUso) }}</dd>
        </template>
        <template v-if="perfilTexto(enUso)">
          <dt>{{ t.perfil }}</dt>
          <dd>{{ perfilTexto(enUso) }}</dd>
        </template>
        <dt>{{ t.ipPublica }}</dt>
        <dd class="publica">
          <template v-if="publica">
            <span class="mono" data-testid="mi-red-ip-publica">{{ publica.ip }}</span>
            <NButton
              class="wc-boton-herramienta"
              size="tiny"
              quaternary
              :aria-label="`${t.copiarIp} ${publica.ip}`"
              :title="t.copiarIp"
              @click="copiar(publica.ip)"
            >
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
            </NButton>
          </template>
          <NButton
            v-else
            size="tiny"
            type="info"
            ghost
            :loading="ocupado('publica')"
            data-testid="mi-red-ver-ip-publica"
            @click="verPublica"
          >
            <template #icon
              ><NIcon><Globe /></NIcon
            ></template>
            {{ t.verIpPublica }}
          </NButton>
          <span class="herr-tenue ayuda-publica">{{ t.ayudaIpPublica }}</span>
        </dd>
      </dl>
    </template>

    <NCollapse v-if="enUso || otras.length" class="plegables">
      <NCollapseItem v-if="enUso" :title="t.masDetalles" name="detalles">
        <dl class="datos" data-testid="mi-red-conexion-detalles">
          <template v-if="enUso.descripcion">
            <dt>{{ t.adaptador }}</dt>
            <dd class="dato">{{ enUso.descripcion }}</dd>
          </template>
          <template v-if="enUso.mac">
            <dt>{{ t.mac }}</dt>
            <dd class="mono">{{ enUso.mac }}</dd>
          </template>
          <template v-if="enUso.servidorDhcp">
            <dt>{{ t.servidorDhcp }}</dt>
            <dd class="mono">{{ enUso.servidorDhcp }}</dd>
          </template>
          <template v-if="enUso.concesionObtenida">
            <dt>{{ t.obtenida }}</dt>
            <dd>{{ fecha(enUso.concesionObtenida) }}</dd>
          </template>
        </dl>
      </NCollapseItem>
      <NCollapseItem v-if="otras.length" :title="t.otras(otras.length)" name="otras">
        <ul class="otras" data-testid="mi-red-conexion-otras">
          <li v-for="o in otras" :key="o.indice">
            <!-- Cuatro celdas siempre (vacías si no hay dato): las columnas quedan alineadas. -->
            <strong class="dato">{{ o.nombre }}</strong>
            <span
              ><NTag v-if="mostrarTipo(o)" size="small" :bordered="false">{{
                t.tipos[o.tipo]
              }}</NTag></span
            >
            <span class="mono">{{ ipPrincipal(o) ?? '' }}</span>
            <span class="herr-tenue">{{ o.metrica === null ? t.sinSalida : '' }}</span>
          </li>
        </ul>
      </NCollapseItem>
    </NCollapse>
  </section>
</template>

<style scoped>
.cabecera {
  display: flex;
  gap: var(--wc-esp-3);
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
}
.adaptador {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
/* Etiqueta y valor en dos columnas alineadas; en una ventana estrecha, una debajo de otra. */
.datos {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: var(--wc-esp-1) var(--wc-esp-4);
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.datos dt {
  color: var(--wc-texto-secundario);
}
.datos dd {
  margin: 0;
  min-width: 0;
}
.linea {
  display: block;
}
.mono {
  font-family: var(--fuente-mono, ui-monospace, Consolas, monospace);
  overflow-wrap: anywhere;
}
.dato {
  overflow-wrap: anywhere;
}
/* Separa «· Máscara» de las dos direcciones (los espacios del texto se pierden al compilar). */
.separador {
  margin: 0 var(--wc-esp-2);
}
.publica {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.ayuda-publica {
  flex-basis: 100%;
  font-size: var(--wc-texto-xs);
}
/* Una rejilla de cuatro columnas (nombre, tipo, IP, nota) para que las filas queden alineadas. */
.otras {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, max-content) minmax(0, 1fr);
  align-items: center;
  gap: var(--wc-esp-2) var(--wc-esp-3);
  font-size: var(--wc-texto-sm);
}
.otras li {
  display: contents;
}
@media (max-width: 560px) {
  .otras {
    grid-template-columns: max-content minmax(0, 1fr);
  }
  .datos {
    grid-template-columns: minmax(0, 1fr);
  }
  .datos dd {
    margin-bottom: var(--wc-esp-1);
  }
}
</style>
