<script setup lang="ts">
import { computed } from 'vue';
import { textos } from '../../i18n';
import {
  COMANDOS_PLANTILLA,
  COMANDO_CLOUDFLARE_CLIENTE,
  MATRIZ,
  PROTOCOLOS_TUNEL,
  PROVEEDORES_MATRIZ,
  type ProtocoloTunel,
  type ProveedorMatriz,
} from '../../utilidades/tunelesPlantillas';
import TextoLargo from '../TextoLargo.vue';

/**
 * Plantillas de túnel que no son una página web y qué permite de verdad cada proveedor (G1b).
 * Solo información: no abre ningún túnel ni puerto, y los comandos los ejecuta la persona.
 */
const t = textos.guias.plantillasTuneles;
/** Nombres de producto de cada proveedor: no se traducen. */
const NOMBRES: Record<ProveedorMatriz, string> = {
  'cloudflare-rapido': 'Cloudflare Quick Tunnel',
  'cloudflare-nombre': 'Cloudflare Tunnel',
  ngrok: 'ngrok',
  expose: 'Expose',
  tailscale: 'Tailscale',
};
const nombreProveedor = (p: ProveedorMatriz): string => NOMBRES[p];
/** `cloudflare-rapido` → `cloudflareRapido` (clave de los textos). */
const clave = (p: ProveedorMatriz): keyof typeof t.proveedores =>
  p.replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase()) as keyof typeof t.proveedores;
const columna = (p: ProtocoloTunel): string => (p === 'bd' ? t.colBd : p.toUpperCase());

const plantillas = computed(() => [
  { id: 'http', titulo: t.plantillas.httpTitulo, texto: t.plantillas.http, comando: null },
  {
    id: 'tcp',
    titulo: t.plantillas.tcpTitulo,
    texto: `${t.plantillas.tcp} ${t.plantillas.tcpAviso}`,
    comando: COMANDOS_PLANTILLA.tcp,
  },
  {
    id: 'ftp',
    titulo: t.plantillas.ftpTitulo,
    texto: t.plantillas.ftp,
    comando: COMANDOS_PLANTILLA.ftp,
  },
  {
    id: 'bd',
    titulo: t.plantillas.bdTitulo,
    texto: t.plantillas.bd,
    comando: COMANDOS_PLANTILLA.bd,
  },
  {
    id: 'ssh',
    titulo: t.plantillas.sshTitulo,
    texto: t.plantillas.ssh,
    comando: COMANDOS_PLANTILLA.ssh,
  },
]);
</script>

<template>
  <section class="plantillas" data-testid="plantillas-tuneles" :aria-label="t.titulo">
    <h2>{{ t.titulo }}</h2>
    <p>{{ t.ahora }}</p>

    <h3>{{ t.matrizTitulo }}</h3>
    <div class="tabla-envoltura">
      <table class="matriz" data-testid="matriz-tuneles">
        <thead>
          <tr>
            <th scope="col">{{ t.colProveedor }}</th>
            <th v-for="p in PROTOCOLOS_TUNEL" :key="p" scope="col">{{ columna(p) }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="prov in PROVEEDORES_MATRIZ" :key="prov">
            <th scope="row">{{ nombreProveedor(prov) }}</th>
            <td v-for="p in PROTOCOLOS_TUNEL" :key="p">
              <span class="celda" :class="`soporte-${MATRIZ[prov][p]}`">{{
                t.valores[MATRIZ[prov][p]]
              }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="nota">{{ t.leyenda }}</p>
    <ul class="notas">
      <li v-for="prov in PROVEEDORES_MATRIZ" :key="prov">{{ t.proveedores[clave(prov)] }}</li>
    </ul>

    <div class="tarjetas">
      <article v-for="p in plantillas" :key="p.id" class="tarjeta-plantilla">
        <h3>{{ p.titulo }}</h3>
        <p>{{ p.texto }}</p>
        <template v-if="p.comando">
          <TextoLargo :texto="p.comando" mono />
          <small class="nota">{{ t.comandoNota }}</small>
          <TextoLargo v-if="p.id === 'ssh'" :texto="COMANDO_CLOUDFLARE_CLIENTE" mono />
        </template>
      </article>
    </div>
    <p class="nota">{{ t.seguridad }}</p>
  </section>
</template>

<style scoped>
.plantillas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin-top: var(--wc-esp-6);
  padding-top: var(--wc-esp-4);
  border-top: 1px solid rgba(128, 128, 128, 0.25);
  font-size: var(--wc-texto-md);
}
.plantillas h2,
.plantillas h3,
.plantillas p {
  margin: 0;
}
.plantillas h2 {
  font-size: var(--wc-texto-xl);
}
.plantillas h3 {
  font-size: var(--wc-texto-lg);
}
.tabla-envoltura {
  overflow-x: auto;
}
.matriz {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--wc-texto-sm);
}
.matriz th,
.matriz td {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  text-align: start;
  border-bottom: 1px solid rgba(128, 128, 128, 0.25);
}
.celda {
  font-weight: 600;
}
.soporte-si {
  color: var(--texto-ok);
}
.soporte-cond {
  color: var(--texto-aviso);
}
.soporte-no {
  color: var(--texto-error);
}
.nota {
  font-size: var(--wc-texto-sm);
  opacity: 0.85;
}
.notas {
  margin: 0;
  padding-inline-start: var(--wc-esp-6);
  font-size: var(--wc-texto-sm);
}
.tarjetas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--wc-esp-3);
}
.tarjeta-plantilla {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-3);
  border: 1px solid rgba(128, 128, 128, 0.25);
  border-radius: var(--wc-radio-sm);
  font-size: var(--wc-texto-sm);
}
</style>
