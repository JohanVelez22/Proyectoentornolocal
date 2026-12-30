<script setup lang="ts">
import { ArrowDown, ArrowUp, Create, Trash } from '@vicons/ionicons5';
import { NAlert, NButton, NIcon, NInput, NModal, NRadioButton, NRadioGroup } from 'naive-ui';
import { computed, onMounted, ref, watch } from 'vue';
import type { AmbitoPath, EstadoPath, RespaldoPath, VistaPreviaPath } from '../../../shared/api';
import { api } from '../../api';
import { useAccion } from '../../composables/useAccion';
import { formatearFecha, textos } from '../../i18n';
import { rellenar } from '../../utilidades/equipo';

/**
 * Editor del PATH dentro de «Entorno del sistema» (G2h). Por omisión el del USUARIO. El del SISTEMA
 * se ve en solo lectura hasta pulsar «Editar» y, al guardar, pide un «sí» explícito (y Windows
 * pide su permiso de administrador). Nada se guarda hasta «Guardar»: antes se ve el resultado y
 * las diferencias, y el núcleo hace una copia con fecha del valor anterior (botón «Deshacer»).
 * La ventana no toca el registro: todo pasa por el núcleo con valores acotados.
 */
const t = textos.herramientas.entorno.editorPath;
const { ejecutar, leerDatos, ocupado } = useAccion();

const ambito = ref<AmbitoPath>('usuario');
const estado = ref<EstadoPath | null>(null);
/** La lista de trabajo (lo que se edita); el estado es lo guardado. */
const trabajo = ref<string[]>([]);
const vista = ref<VistaPreviaPath | null>(null);
const respaldo = ref<RespaldoPath | null>(null);
const editando = ref(false);
const nueva = ref('');
const filaEnEdicion = ref<number | null>(null);
const textoEdicion = ref('');
const confirmarSistema = ref(false);
const confirmarDeshacer = ref(false);
/** Vista previa de lo que dejaría «Deshacer» (valor completo, diferencias y rutas reales). */
const vistaDeshacer = ref<VistaPreviaPath | null>(null);
const guardadoOk = ref(false);

const soloLectura = computed(() => ambito.value === 'sistema' && !editando.value);
const partir = (v: string): string[] => v.split(';').filter((p) => p.trim() !== '');
const original = computed(() => (estado.value ? partir(estado.value.valor) : []));
const sucio = computed(() => trabajo.value.join(';') !== original.value.join(';'));
const filas = computed(() => vista.value?.filas ?? []);
const hayInvalidas = computed(() => (vista.value?.invalidas.length ?? 0) > 0);
const inexistentes = computed(() => filas.value.filter((f) => !f.existe && !f.invalida).length);
const repetidas = computed(() => filas.value.filter((f) => f.duplicada).length);
const puedeGuardar = computed(
  () => sucio.value && !!vista.value && !vista.value.excede && !hayInvalidas.value,
);

async function cargar(): Promise<void> {
  guardadoOk.value = false;
  const e = await leerDatos('cargar', () => api().path.leer(ambito.value));
  if (!e) return;
  estado.value = e;
  trabajo.value = partir(e.valor);
  filaEnEdicion.value = null;
  void refrescarRespaldo();
  await refrescarVista();
}

async function refrescarRespaldo(): Promise<void> {
  respaldo.value = await api()
    .path.ultimoRespaldo(ambito.value)
    .catch(() => null);
}

let turno = 0;
async function refrescarVista(): Promise<void> {
  const mio = ++turno;
  try {
    const v = await api().path.vistaPrevia(ambito.value, [...trabajo.value]);
    if (mio === turno) vista.value = v;
  } catch {
    // Una entrada con caracteres de control no llega al núcleo: se deja la vista anterior.
  }
}

watch(trabajo, () => void refrescarVista(), { deep: true });
watch(ambito, () => {
  editando.value = false;
  void cargar();
});
onMounted(() => void cargar());

function subir(i: number): void {
  if (i <= 0) return;
  const l = [...trabajo.value];
  [l[i - 1], l[i]] = [l[i]!, l[i - 1]!];
  trabajo.value = l;
}
function bajar(i: number): void {
  if (i >= trabajo.value.length - 1) return;
  const l = [...trabajo.value];
  [l[i + 1], l[i]] = [l[i]!, l[i + 1]!];
  trabajo.value = l;
}
function borrar(i: number): void {
  trabajo.value = trabajo.value.filter((_, k) => k !== i);
}
function empezarEdicion(i: number): void {
  filaEnEdicion.value = i;
  textoEdicion.value = trabajo.value[i] ?? '';
}
function aceptarEdicion(): void {
  const i = filaEnEdicion.value;
  if (i === null) return;
  const l = [...trabajo.value];
  l[i] = textoEdicion.value.trim();
  trabajo.value = l;
  filaEnEdicion.value = null;
}
function anadirEscrita(): void {
  const v = nueva.value.trim();
  if (!v) return;
  trabajo.value = [...trabajo.value, v];
  nueva.value = '';
}
async function anadirCarpeta(): Promise<void> {
  const r = await ejecutar('elegir', () => api().sistema.elegirCarpeta());
  if (r) trabajo.value = [...trabajo.value, r];
}
function quitarInexistentes(): void {
  const malas = new Set(filas.value.flatMap((f, i) => (!f.existe && !f.invalida ? [i] : [])));
  trabajo.value = trabajo.value.filter((_, i) => !malas.has(i));
}
function quitarRepetidas(): void {
  const malas = new Set(filas.value.flatMap((f, i) => (f.duplicada ? [i] : [])));
  trabajo.value = trabajo.value.filter((_, i) => !malas.has(i));
}
function cancelar(): void {
  trabajo.value = [...original.value];
  filaEnEdicion.value = null;
  if (ambito.value === 'sistema') editando.value = false;
}
function abrirVariables(): void {
  void ejecutar('variables', async () => api().sistema.abrirVariablesEntorno?.());
}

async function guardar(): Promise<void> {
  if (!estado.value || !puedeGuardar.value) return;
  if (ambito.value === 'sistema') {
    confirmarSistema.value = true;
    return;
  }
  await enviar(false);
}

async function enviar(sistema: boolean): Promise<void> {
  const e = estado.value;
  if (!e) return;
  confirmarSistema.value = false;
  const r = await ejecutar('guardar', () =>
    api().path.guardar(ambito.value, [...trabajo.value], {
      confirmado: true,
      ...(sistema ? { confirmadoSistema: true } : {}),
      base: e.valor,
    }),
  );
  if (r) {
    await cargar();
    guardadoOk.value = true;
    if (ambito.value === 'sistema') editando.value = false;
  }
}

/** En el sistema, el atajo solo vale para copias de esta sesión; las demás se abren como propuesta. */
const respaldoDirecto = computed(() => respaldo.value?.directo !== false);

async function pedirDeshacer(): Promise<void> {
  const r = respaldo.value;
  if (!r) return;
  vistaDeshacer.value = await api()
    .path.vistaPrevia(ambito.value, partir(r.valor))
    .catch(() => null);
  confirmarDeshacer.value = true;
}

function abrirRespaldoComoPropuesta(): void {
  const r = respaldo.value;
  if (!r) return;
  editando.value = true;
  trabajo.value = partir(r.valor);
}

async function deshacer(): Promise<void> {
  const e = estado.value;
  const rb = respaldo.value;
  confirmarDeshacer.value = false;
  if (!e || !rb) return;
  const r = await ejecutar('deshacer', () =>
    api().path.deshacer(ambito.value, {
      confirmado: true,
      ...(ambito.value === 'sistema' ? { confirmadoSistema: true } : {}),
      base: e.valor,
      id: rb.id,
      sha256: rb.sha256,
    }),
  );
  if (r) {
    await cargar();
    guardadoOk.value = true;
  }
}

const fechaRespaldo = computed(() =>
  respaldo.value
    ? formatearFecha(Date.parse(respaldo.value.fecha), { dateStyle: 'medium', timeStyle: 'short' })
    : '',
);
const diferencias = computed(() => (sucio.value ? (vista.value?.diferencias ?? []) : []));
/** La ruta real de una entrada de la vista previa (para mostrarla junto a lo agregado). */
const realDe = (v: VistaPreviaPath | null, valor: string): string =>
  v?.filas.find((f) => f.valor === valor)?.real ?? valor;
const riesgos = computed(() => (sucio.value ? (vista.value?.riesgos ?? []) : []));
const razon = (r: string): string => (t.razones as Record<string, string>)[r] ?? r;
</script>

<template>
  <div class="editor" data-testid="editor-path">
    <p class="herr-tenue">{{ t.ayuda }}</p>

    <div class="herr-fila">
      <NRadioGroup v-model:value="ambito" size="small" :disabled="ocupado('guardar')">
        <NRadioButton value="usuario">{{ t.ambitoUsuario }}</NRadioButton>
        <NRadioButton value="sistema" data-tono="aviso">{{ t.ambitoSistema }}</NRadioButton>
      </NRadioGroup>
      <NButton type="primary" size="small" ghost @click="abrirVariables">{{
        t.abrirVariables
      }}</NButton>
      <NButton size="small" type="info" ghost :loading="ocupado('cargar')" @click="cargar">{{
        t.recargar
      }}</NButton>
    </div>

    <NAlert v-if="ambito === 'sistema'" type="warning">
      {{ t.sistemaAviso }}
      <div v-if="!editando" class="herr-fila">
        <NButton type="warning" ghost size="small" @click="editando = true">{{
          t.editarSistema
        }}</NButton>
      </div>
    </NAlert>

    <div v-if="!soloLectura" class="herr-fila">
      <NButton size="small" type="success" ghost @click="anadirCarpeta">{{
        t.anadirCarpeta
      }}</NButton>
      <NInput
        v-model:value="nueva"
        size="small"
        class="campo"
        :placeholder="t.anadirEscrita"
        @keydown.enter="anadirEscrita"
      />
      <NButton type="primary" ghost size="small" :disabled="!nueva.trim()" @click="anadirEscrita">{{
        t.anadir
      }}</NButton>
    </div>
    <div v-if="!soloLectura" class="herr-fila">
      <NButton type="error" size="small" ghost :disabled="!inexistentes" @click="quitarInexistentes"
        ><template #icon
          ><NIcon><Trash /></NIcon></template
        >{{ rellenar(t.quitarInexistentes, { n: inexistentes }) }}</NButton
      >
      <NButton type="warning" size="small" ghost :disabled="!repetidas" @click="quitarRepetidas">{{
        rellenar(t.quitarRepetidas, { n: repetidas })
      }}</NButton>
    </div>

    <table v-if="filas.length" class="wc-tabla tabla" :aria-label="t.ayuda">
      <colgroup>
        <col class="col-n" />
        <col />
        <col />
        <col class="col-estado" />
        <col v-if="!soloLectura" class="col-acciones" />
      </colgroup>
      <thead>
        <tr>
          <th class="n">#</th>
          <th class="larga">{{ t.colValor }}</th>
          <th class="larga">{{ t.colReal }}</th>
          <th class="estados">{{ t.colEstado }}</th>
          <th v-if="!soloLectura" class="acciones"></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(f, i) in filas" :key="i" :class="{ mala: !f.existe || !!f.invalida }">
          <td class="n">{{ i + 1 }}</td>
          <td class="larga mono ruta" :title="f.valor">
            <template v-if="filaEnEdicion === i">
              <NInput
                v-model:value="textoEdicion"
                size="tiny"
                @keydown.enter="aceptarEdicion"
                @keydown.esc="filaEnEdicion = null"
              />
            </template>
            <template v-else>{{ f.valor }}</template>
          </td>
          <td class="larga mono ruta" :title="f.real">{{ f.real }}</td>
          <td class="estados">
            <span v-if="f.invalida" class="rojo">{{
              rellenar(t.invalida, { razon: razon(f.invalida) })
            }}</span>
            <span v-else-if="!f.existe && f.sinResolver" class="rojo">{{ t.sinVariable }}</span>
            <span v-else-if="!f.existe" class="rojo">{{ t.noExiste }}</span>
            <span v-else-if="f.red" class="tenue">{{ t.red }}</span>
            <span v-if="f.duplicada" class="ambar">{{ t.repetida }}</span>
          </td>
          <td v-if="!soloLectura" class="acciones">
            <template v-if="filaEnEdicion === i">
              <NButton type="success" ghost size="tiny" @click="aceptarEdicion">{{
                textos.acciones.guardar
              }}</NButton>
            </template>
            <template v-else>
              <NButton
                class="wc-boton-herramienta"
                size="tiny"
                quaternary
                :aria-label="t.subir"
                :title="t.subir"
                :disabled="i === 0"
                @click="subir(i)"
                ><NIcon><ArrowUp /></NIcon
              ></NButton>
              <NButton
                class="wc-boton-herramienta"
                size="tiny"
                quaternary
                :aria-label="t.bajar"
                :title="t.bajar"
                :disabled="i === filas.length - 1"
                @click="bajar(i)"
                ><NIcon><ArrowDown /></NIcon
              ></NButton>
              <NButton
                class="wc-boton-herramienta"
                size="tiny"
                quaternary
                :aria-label="t.editar"
                :title="t.editar"
                @click="empezarEdicion(i)"
                ><NIcon><Create /></NIcon
              ></NButton>
              <NButton
                type="error"
                size="tiny"
                quaternary
                :aria-label="t.borrar"
                :title="t.borrar"
                @click="borrar(i)"
                ><NIcon><Trash /></NIcon
              ></NButton>
            </template>
          </td>
        </tr>
      </tbody>
    </table>
    <p v-else-if="estado" class="herr-tenue">{{ t.vacio }}</p>

    <div v-if="vista" class="resultado">
      <div class="herr-etiqueta">{{ t.resultado }}</div>
      <code class="valor" data-testid="path-resultado">{{ vista.valor || '—' }}</code>
      <span class="herr-tenue">{{
        rellenar(t.longitud, { n: vista.longitud, max: vista.tope })
      }}</span>
      <p v-if="vista.excede" class="rojo">{{ rellenar(t.excede, { n: vista.tope }) }}</p>
      <p v-else-if="vista.avisoLongitud" class="ambar">
        {{ rellenar(t.longitudAviso, { n: estado?.topeAviso ?? 1024 }) }}
      </p>
      <NAlert v-if="riesgos.length" type="error" data-testid="path-riesgos">
        <strong>{{ t.riesgoCarpeta }}</strong>
        <ul class="diferencias">
          <li v-for="(x, i) in riesgos" :key="i">
            <span class="mono">{{ x.valor }}</span>
            <span v-if="x.real !== x.valor" class="mono tenue">→ {{ x.real }}</span>
          </li>
        </ul>
      </NAlert>
      <div class="herr-etiqueta">{{ t.cambios }}</div>
      <p v-if="!diferencias.length" class="herr-tenue">{{ t.sinCambios }}</p>
      <ul v-else class="diferencias" data-testid="path-diferencias">
        <li v-for="(d, i) in diferencias" :key="i" :class="d.tipo">
          <strong>{{
            t[d.tipo === 'agregada' ? 'agregada' : d.tipo === 'quitada' ? 'quitada' : 'movida']
          }}</strong>
          <span class="mono">{{ d.valor }}</span>
          <span
            v-if="d.tipo === 'agregada' && realDe(vista, d.valor) !== d.valor"
            class="mono tenue"
            >{{ rellenar(t.rutaRealDe, { ruta: realDe(vista, d.valor) }) }}</span
          >
        </li>
      </ul>
    </div>

    <div class="herr-fila">
      <NButton
        type="primary"
        :disabled="!puedeGuardar || soloLectura"
        :loading="ocupado('guardar')"
        @click="guardar"
        >{{ t.guardar }}</NButton
      >
      <NButton ghost :disabled="!sucio" @click="cancelar">{{ t.cancelar }}</NButton>
      <NButton
        v-if="respaldoDirecto"
        type="warning"
        ghost
        :disabled="!respaldo || sucio || soloLectura"
        :loading="ocupado('deshacer')"
        @click="pedirDeshacer"
        >{{ t.deshacer }}</NButton
      >
      <NButton
        v-else
        type="primary"
        ghost
        :disabled="!respaldo || sucio"
        data-testid="path-abrir-respaldo"
        @click="abrirRespaldoComoPropuesta"
        >{{ t.abrirRespaldo }}</NButton
      >
      <span v-if="respaldo" class="herr-tenue">{{
        rellenar(t.respaldoFecha, { fecha: fechaRespaldo })
      }}</span>
    </div>
    <NAlert v-if="respaldo && !respaldoDirecto" type="info">
      {{ t.respaldoAjeno }}
    </NAlert>
    <NAlert v-if="guardadoOk" type="success" data-testid="path-guardado">
      {{ t.guardado }} {{ t.terminales }}
    </NAlert>

    <NModal
      v-model:show="confirmarSistema"
      preset="dialog"
      type="warning"
      :title="t.sistemaTitulo"
      :content="t.sistemaTexto"
      :positive-text="t.sistemaSi"
      :negative-text="textos.acciones.cancelar"
      @positive-click="enviar(true)"
    />
    <NModal
      v-model:show="confirmarDeshacer"
      preset="card"
      :title="t.deshacerTitulo"
      style="width: min(680px, 92vw)"
      :bordered="false"
      :close-on-esc="true"
    >
      <div class="resultado" data-testid="path-deshacer-vista">
        <p>{{ rellenar(t.deshacerTexto, { fecha: fechaRespaldo }) }}</p>
        <p v-if="ambito === 'sistema'" class="ambar">{{ t.sistemaTexto }}</p>
        <template v-if="vistaDeshacer">
          <div class="herr-etiqueta">{{ t.deshacerVista }}</div>
          <code class="valor" data-testid="path-deshacer-valor">{{ vistaDeshacer.valor }}</code>
          <NAlert v-if="vistaDeshacer.riesgos.length" type="error">
            <strong>{{ t.riesgoCarpeta }}</strong>
            <ul class="diferencias">
              <li v-for="(x, i) in vistaDeshacer.riesgos" :key="i">
                <span class="mono">{{ x.valor }}</span>
                <span v-if="x.real !== x.valor" class="mono tenue">→ {{ x.real }}</span>
              </li>
            </ul>
          </NAlert>
          <div class="herr-etiqueta">{{ t.cambios }}</div>
          <p v-if="!vistaDeshacer.diferencias.length" class="herr-tenue">{{ t.sinCambios }}</p>
          <ul v-else class="diferencias">
            <li v-for="(d, i) in vistaDeshacer.diferencias" :key="i" :class="d.tipo">
              <strong>{{
                t[d.tipo === 'agregada' ? 'agregada' : d.tipo === 'quitada' ? 'quitada' : 'movida']
              }}</strong>
              <span class="mono">{{ d.valor }}</span>
              <span
                v-if="d.tipo === 'agregada' && realDe(vistaDeshacer, d.valor) !== d.valor"
                class="mono tenue"
                >{{ rellenar(t.rutaRealDe, { ruta: realDe(vistaDeshacer, d.valor) }) }}</span
              >
            </li>
          </ul>
        </template>
      </div>
      <template #footer>
        <div class="herr-fila">
          <NButton type="warning" data-testid="path-deshacer-si" @click="deshacer">{{
            t.deshacerSi
          }}</NButton>
          <NButton ghost @click="confirmarDeshacer = false">{{ textos.acciones.cancelar }}</NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.campo {
  flex: 1;
  min-width: 200px;
}
.tabla {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 12px;
}
.tabla th,
.tabla td {
  padding: var(--wc-esp-1) var(--wc-esp-2);
  text-align: start;
  vertical-align: middle;
  border-bottom: 1px solid var(--borde, rgba(var(--wc-tinte-rgb), 0.25));
}
.tabla .col-n {
  width: 32px;
}
.tabla .col-estado {
  width: 124px;
}
.tabla .col-acciones {
  width: 128px;
}
.tabla .n {
  color: var(--wc-texto-secundario);
}
.tabla .estados {
  overflow-wrap: normal;
  word-break: normal;
}
.tabla .acciones {
  white-space: nowrap;
  text-align: end;
}
.mono {
  font-family: var(--fuente-mono);
}
/* Una ruta por línea: si no cabe se corta con puntos suspensivos y la completa sale en el title. */
.tabla .ruta {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tabla tr.mala .mono {
  color: var(--peligro, #c0392b);
}
.rojo {
  color: var(--peligro, #c0392b);
}
.ambar {
  color: var(--aviso, #b9770e);
  margin-inline-start: var(--wc-esp-2);
}
.tenue {
  opacity: 0.72;
}
.resultado {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
}
.valor {
  display: block;
  max-height: 120px;
  overflow: auto;
  padding: var(--wc-esp-2);
  border-radius: 6px;
  background: rgba(var(--wc-tinte-rgb), 0.12);
  font-family: var(--fuente-mono);
  font-size: 12px;
  overflow-wrap: anywhere;
}
.diferencias {
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 12px;
}
.diferencias li {
  display: flex;
  gap: var(--wc-esp-2);
}
.diferencias .agregada strong {
  color: var(--exito, #1e8449);
}
.diferencias .quitada strong {
  color: var(--peligro, #c0392b);
}
.diferencias .movida strong {
  color: var(--aviso, #b9770e);
}
</style>
