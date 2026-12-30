<script setup lang="ts">
/**
 * Certificados (HTTPS): apartado propio del menú. Antes era una pestaña del Doctor y nadie la
 * encontraba. Explica qué es la autoridad local y para qué sirve, dice si el sistema confía en ella
 * y deja activar la confianza de Firefox y Node.js, siempre con confirmación.
 */
import {
  HelpCircleOutline,
  LockClosedOutline,
  RocketOutline,
  ShieldCheckmark,
  ShieldCheckmarkOutline,
  CloseOutline,
} from '@vicons/ionicons5';
import {
  NAlert,
  NButton,
  NCheckbox,
  NIcon,
  NModal,
  NSpace,
  NSwitch,
  NTag,
  useMessage,
} from 'naive-ui';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import EnlaceManual from '../componentes/EnlaceManual.vue';
import CertificadoLetsEncrypt from '../componentes/herramientas/CertificadoLetsEncrypt.vue';
import { useAccion } from '../composables/useAccion';
import { useAutoridad } from '../composables/useAutoridad';
import { useFoco } from '../composables/useFoco';
import { textos } from '../i18n';
import { useDoctor } from '../stores/doctor';
import { useHttps } from '../stores/https';
import { useModoAislado } from '../stores/modoAislado';
import { traducirError } from '../utilidades/errores';

const t = textos.r21.certificadosVista;
const tc = textos.doctor.confianza;
const th = textos.ajustes.https;
const router = useRouter();
const doctor = useDoctor();
const message = useMessage();
const { ejecutar, ocupado } = useAccion();
useFoco();

const EXPLICACION = [
  { icono: LockClosedOutline, titulo: t.queEsTitulo, texto: t.queEs },
  { icono: RocketOutline, titulo: t.porQueTitulo, texto: t.porQue },
  { icono: ShieldCheckmarkOutline, titulo: t.seguroTitulo, texto: t.seguro },
  { icono: HelpCircleOutline, titulo: t.dondeTitulo, texto: t.donde },
];

const conf = computed(() => doctor.confianza);
const firefoxInactivos = computed(() => conf.value?.firefox.some((p) => !p.activo) ?? false);
const firefoxActivos = computed(() => conf.value?.firefox.some((p) => p.activo) ?? false);

/** Creada no basta: hasta que el sistema confía en ella el navegador no muestra el candado. */
const https = useHttps();
const activa = computed(() => https.estado?.caInstalada ?? null);
// En modo aislado instalar la autoridad se deniega (iría al almacén real de Windows, no a la
// carpeta de prueba): el botón solo podría fallar, así que se oculta y se avisa por qué.
const modoAislado = useModoAislado();
const cargar = (): Promise<unknown> => Promise.all([https.cargar(), doctor.cargarConfianza()]);
const autoridad = useAutoridad(cargar);
onMounted(() => {
  void ejecutar('cargar', cargar);
  void modoAislado.cargar();
});

function revisarConDoctor(): void {
  void router.push({ name: 'doctor', query: { revisar: '1' } });
}

type Confirmacion = { tipo: 'node'; activar: boolean } | { tipo: 'firefox'; activar: boolean };
const confirmacion = ref<Confirmacion | null>(null);
const textoConfirmacion = computed(() => {
  const c = confirmacion.value;
  if (!c) return '';
  if (c.tipo === 'node') return c.activar ? tc.node.confirmarActivar : tc.node.confirmarDesactivar;
  return c.activar ? tc.firefox.confirmarActivar : tc.firefox.confirmarQuitar;
});

/** Casilla aparte para los perfiles fuera de la carpeta de Firefox (siempre empieza apagada). */
const incluirFuera = ref(false);
const perfilesFuera = computed(
  () => conf.value?.firefox.filter((p) => p.fuera).map((p) => p.perfil) ?? [],
);

function pedirConfianza(c: Confirmacion): void {
  incluirFuera.value = false;
  confirmacion.value = c;
}

function confirmarConfianza(): void {
  const c = confirmacion.value;
  if (!c) return;
  confirmacion.value = null;
  if (c.tipo === 'node') {
    void ejecutar('node', async () => {
      await doctor.cambiarNode(c.activar, true);
      const aviso = doctor.confianza?.aviso;
      if (aviso) message.warning(traducirError({ codigo: aviso }), { duration: 10000 });
    });
    return;
  }
  const fuera = incluirFuera.value ? (true as const) : undefined;
  void ejecutar('firefox', async () => {
    const r = await doctor.cambiarFirefox(c.activar, true, fuera);
    const ok = r.filter((x) => x.ok).length;
    const abiertos = r.filter((x) => x.codigo === 'firefox.abierto').length;
    const saltados = r.filter((x) => x.codigo === 'firefox.fuera').length;
    const errores = r.length - ok - abiertos - saltados;
    if (ok) message.success(tc.firefox.resultadoOk(ok));
    if (abiertos) message.warning(tc.firefox.resultadoAbiertos(abiertos), { duration: 8000 });
    if (saltados) message.info(tc.firefox.resultadoFuera(saltados), { duration: 8000 });
    if (errores) message.error(tc.firefox.resultadoError(errores));
  });
}
</script>

<template>
  <div class="certificados confianza">
    <div class="wc-cabecera-vista">
      <p class="wc-descripcion-vista">{{ t.descripcion }} <EnlaceManual /></p>
      <NButton
        type="info"
        ghost
        size="small"
        data-testid="certificados-doctor"
        @click="revisarConDoctor"
      >
        {{ t.revisar }}
      </NButton>
    </div>

    <!-- Lo primero: ¿está activo o falta algo? El botón va aquí mismo, sin ir a Ajustes. -->
    <!-- Tarda unos segundos la primera vez: se dice, para que no parezca que falta el botón. -->
    <NAlert v-if="activa === null" type="info" data-testid="certificados-comprobando">
      <div class="estado">
        <span role="status">{{ textos.herramientas.wsl.comprobando }}</span>
        <NButton size="small" type="success" ghost loading>{{ t.activar }}</NButton>
      </div>
    </NAlert>
    <NAlert
      v-else-if="activa === false"
      type="warning"
      class="wc-aviso-fila"
      data-testid="certificados-falta"
    >
      <div class="estado">
        <span>{{ t.falta }}</span>
        <NButton
          v-if="!modoAislado.aislado"
          size="small"
          type="success"
          ghost
          data-testid="certificados-activar"
          :loading="autoridad.ocupada()"
          @click="autoridad.instalar"
        >
          {{ t.activar }}
        </NButton>
        <span v-else class="aislado-nota" data-testid="certificados-aislado">{{
          th.aisladoNoDisponible
        }}</span>
      </div>
    </NAlert>
    <NAlert
      v-else-if="activa"
      type="success"
      class="wc-aviso-fila"
      data-testid="certificados-lista"
    >
      <template #icon
        ><NIcon><ShieldCheckmark /></NIcon
      ></template>
      <div class="estado">
        <span>{{ t.listo }}</span>
        <div class="estado-botones">
          <NButton
            v-if="!modoAislado.aislado"
            size="small"
            type="warning"
            ghost
            :loading="autoridad.ocupada()"
            @click="autoridad.instalar"
          >
            {{ th.reinstalar }}
          </NButton>
          <NButton
            size="small"
            type="error"
            ghost
            data-testid="certificados-quitar"
            :loading="autoridad.ocupada()"
            @click="autoridad.quitar"
          >
            <template #icon
              ><NIcon><CloseOutline /></NIcon
            ></template>
            {{ th.quitar }}
          </NButton>
        </div>
      </div>
    </NAlert>

    <section class="explicacion">
      <article
        v-for="e in EXPLICACION"
        :key="e.titulo"
        class="wc-tarjeta-tema wc-tarjeta-tema--fija"
      >
        <h3>
          <span class="wc-icono-tarjeta"
            ><NIcon :size="18"><component :is="e.icono" /></NIcon
          ></span>
          {{ e.titulo }}
        </h3>
        <p>{{ e.texto }}</p>
      </article>
    </section>

    <section v-if="conf?.caCreada" class="programas">
      <article class="wc-tarjeta-tema wc-tarjeta-tema--fija">
        <h3>{{ tc.firefox.titulo }}</h3>
        <p v-if="conf.firefox.length === 0">{{ tc.firefox.sinPerfiles }}</p>
        <ul v-else class="perfiles">
          <li v-for="p in conf.firefox" :key="p.perfil">
            <code>{{ p.perfil }}</code>
            <NTag size="small" :type="p.activo ? 'success' : 'default'" :bordered="false">
              {{ p.activo ? tc.firefox.activo : tc.firefox.inactivo }}
            </NTag>
            <NTag v-if="p.abierto" size="small" type="warning" :bordered="false">
              {{ tc.firefox.abierto }}
            </NTag>
            <NTag v-if="p.fuera" size="small" type="info" :bordered="false">
              {{ tc.firefox.fuera }}
            </NTag>
          </li>
        </ul>
        <NSpace v-if="conf.firefox.length" size="small">
          <NButton
            v-if="firefoxInactivos"
            size="small"
            type="primary"
            ghost
            :loading="ocupado('firefox')"
            @click="pedirConfianza({ tipo: 'firefox', activar: true })"
          >
            {{ tc.firefox.activar }}
          </NButton>
          <NButton
            v-if="firefoxActivos"
            type="error"
            size="small"
            ghost
            :loading="ocupado('firefox')"
            @click="pedirConfianza({ tipo: 'firefox', activar: false })"
          >
            <template #icon
              ><NIcon><CloseOutline /></NIcon
            ></template>
            {{ tc.firefox.quitar }}
          </NButton>
        </NSpace>
      </article>
      <article class="wc-tarjeta-tema wc-tarjeta-tema--fija">
        <h3>{{ tc.node.titulo }}</h3>
        <p>{{ conf.node.ajena ? tc.node.ajena : tc.node.proyectos }}</p>
        <label class="interruptor">
          <NSwitch
            :value="conf.node.global"
            :loading="ocupado('node')"
            :disabled="conf.node.ajena"
            @update:value="(v: boolean) => pedirConfianza({ tipo: 'node', activar: v })"
          />
          {{ tc.node.global }}
        </label>
      </article>
      <article class="wc-tarjeta-tema wc-tarjeta-tema--fija">
        <h3>{{ tc.python.titulo }}</h3>
        <p>{{ tc.python.texto }}</p>
      </article>
    </section>

    <!-- Dominio propio de internet: certificado real de Let's Encrypt (comodín, camino manual). -->
    <CertificadoLetsEncrypt />

    <NModal
      :show="confirmacion !== null"
      preset="card"
      :title="tc.titulo"
      :style="{ width: '520px', maxWidth: '92vw' }"
      @update:show="(v: boolean) => !v && (confirmacion = null)"
    >
      <p>{{ textoConfirmacion }}</p>
      <div v-if="confirmacion?.tipo === 'firefox' && perfilesFuera.length" class="fuera">
        <p>{{ tc.firefox.avisoFuera(perfilesFuera.join(', ')) }}</p>
        <NCheckbox v-model:checked="incluirFuera">{{ tc.firefox.incluirFuera }}</NCheckbox>
      </div>
      <template #footer>
        <NSpace justify="end">
          <NButton ghost @click="confirmacion = null">{{ tc.cancelar }}</NButton>
          <NButton type="primary" ghost @click="confirmarConfianza">{{ tc.confirmar }}</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.aislado-nota {
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
}
.certificados {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
}
.estado {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-3);
}
.estado-botones {
  display: flex;
  gap: var(--wc-esp-2);
}
.explicacion {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--wc-rejilla-hueco);
}
.programas {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--wc-rejilla-hueco);
}
@media (max-width: 1080px) {
  .programas {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 760px) {
  .explicacion {
    grid-template-columns: minmax(0, 1fr);
  }
}
h3 {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-3);
  margin: 0 0 var(--wc-esp-2);
  font-size: var(--wc-texto-md);
}
article p {
  margin: 0 0 var(--wc-esp-3);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-sm);
  line-height: 1.55;
}
article p:last-child {
  margin-bottom: 0;
}
.interruptor {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.perfiles {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
  margin: 0 0 var(--wc-esp-3);
  padding: 0;
  list-style: none;
}
.perfiles li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.fuera {
  margin-top: var(--wc-esp-3);
  padding: var(--wc-esp-3);
  border-radius: var(--wc-radio-md);
  background: rgba(var(--wc-tinte-rgb), 0.1);
}
.fuera p {
  margin: 0 0 var(--wc-esp-2);
}
</style>
