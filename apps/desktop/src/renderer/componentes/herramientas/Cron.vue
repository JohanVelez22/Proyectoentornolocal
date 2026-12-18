<script setup lang="ts">
import { Copy } from '@vicons/ionicons5';
import { NAlert, NButton, NCheckbox, NIcon, NInput, NInputNumber } from 'naive-ui';
import { computed, reactive, ref, watch } from 'vue';
import { useCopiar } from '../../composables/useHerramienta';
import { formatearFecha, localeIntl, textos } from '../../i18n';
import {
  analizarCron,
  armarCron,
  CAMPOS_CRON,
  diasAlternativos,
  EJEMPLOS_CRON,
  horaTexto,
  lineasLaravel,
  MAX_LARGO_CRON,
  notasCron,
  proximasEjecuciones,
  resumirCron,
  zonaLocal,
  type CampoAnalizado,
  type CampoCron,
  type CronAnalizado,
  type ErrorCron,
  type OpcionesCron,
} from '../../utilidades/cron';
import Desplegable from '../Desplegable.vue';

/**
 * «Cron» (P8): explica una expresión en palabras, la arma con opciones, muestra las próximas
 * ejecuciones en la hora del equipo y da la línea del programador de Laravel. Todo es local y en
 * vivo (`utilidades/cron.ts`).
 */
const t = textos.p8.cron;
const copiar = useCopiar();

const entrada = ref('');
const resultado = computed(() => analizarCron(entrada.value));
const cron = computed<CronAnalizado | null>(() =>
  resultado.value.ok ? resultado.value.cron : null,
);
const vacio = computed(() => entrada.value.trim() === '');

// --- Nombres y listas en el idioma activo -------------------------------------------------------

const nombreMes = (mes: number): string =>
  new Intl.DateTimeFormat(localeIntl.value, { month: 'long', timeZone: 'UTC' }).format(
    Date.UTC(2024, mes - 1, 1),
  );
/** El 7 de enero de 2024 fue domingo: de ahí salen los nombres de los siete días. */
const nombreDia = (dia: number): string =>
  new Intl.DateTimeFormat(localeIntl.value, { weekday: 'long', timeZone: 'UTC' }).format(
    Date.UTC(2024, 0, 7 + dia),
  );
const enLista = (partes: string[]): string =>
  new Intl.ListFormat(localeIntl.value, { type: 'conjunction' }).format(partes);

function nombre(campo: CampoCron, n: number): string {
  if (campo === 'mes') return nombreMes(n);
  if (campo === 'diaSemana') return nombreDia(n % 7);
  return String(n);
}

function fraseCampo(c: CampoAnalizado): string {
  return enLista(
    c.partes.map((p) => {
      if (p.tipo === 'todos') return t.partes.todos;
      if (p.tipo === 'cada') return t.partes.cada(p.paso);
      if (p.tipo === 'valor') return nombre(c.campo, p.desde);
      const [a, b] = [nombre(c.campo, p.desde), nombre(c.campo, p.hasta)];
      return p.tipo === 'rango' ? t.partes.rango(a, b) : t.partes.rangoCada(a, b, p.paso);
    }),
  );
}

function fraseResumen(c: CronAnalizado): string {
  const r = resumirCron(c);
  switch (r.tipo) {
    case 'cadaMinuto':
      return t.resumen.cadaMinuto;
    case 'cadaNMinutos':
      return t.resumen.cadaNMinutos(r.n);
    case 'cadaHora':
      return t.resumen.cadaHora(r.minuto);
    case 'cadaNHoras':
      return t.resumen.cadaNHoras(r.n, r.minuto);
    case 'diario':
      return t.resumen.diario(horaTexto(r.hora, r.minuto));
    case 'semanal':
      return t.resumen.semanal(enLista(r.dias.map(nombreDia)), horaTexto(r.hora, r.minuto));
    case 'mensual':
      return t.resumen.mensual(r.dia, horaTexto(r.hora, r.minuto));
    case 'anual':
      return t.resumen.anual(
        new Intl.DateTimeFormat(localeIntl.value, {
          day: 'numeric',
          month: 'long',
          timeZone: 'UTC',
        }).format(Date.UTC(2024, r.mes - 1, r.dia)),
        horaTexto(r.hora, r.minuto),
      );
    default:
      return t.resumen.general;
  }
}

function frasesNotas(c: CronAnalizado): string[] {
  return notasCron(c).map((n) => {
    if (n.tipo === 'reinicioHora') return t.notas.reinicioHora(enLista(n.minutos.map(String)));
    if (n.tipo === 'reinicioDia')
      return t.notas.reinicioDia(enLista(n.horas.map((h) => horaTexto(h, n.minuto))));
    return t.notas.mesesSinDia(n.dia);
  });
}

function fraseError(e: ErrorCron): string {
  const campo = e.campo ? t.campos[e.campo] : '';
  const texto = e.texto ?? '';
  switch (e.codigo) {
    case 'larga':
      return t.errores.larga;
    case 'campos':
      return t.errores.campos(e.cuantos ?? 0);
    case 'reboot':
      return t.errores.reboot;
    case 'quartz':
      return t.errores.quartz(campo, texto);
    case 'fuera':
      return t.errores.fuera(campo, texto, e.minimo ?? 0, e.maximo ?? 0);
    case 'rango':
      return t.errores.rango(campo, texto);
    case 'paso':
      return t.errores.paso(campo, texto);
    case 'valor':
      return e.campo ? t.errores.valor(campo, texto) : t.errores.atajo(texto);
    default:
      return '';
  }
}

const mensajeError = computed(() =>
  !vacio.value && !resultado.value.ok ? fraseError(resultado.value.error) : '',
);

// --- Resultado ----------------------------------------------------------------------------------

const zona = zonaLocal();
const campos = computed(() =>
  cron.value
    ? CAMPOS_CRON.map((c) => {
        const analizado = cron.value!.campos[c];
        return { id: c, texto: analizado.texto, frase: fraseCampo(analizado) };
      })
    : [],
);
const proximas = computed(() =>
  cron.value ? proximasEjecuciones(cron.value, new Date(), 5, zona) : [],
);
const lineas = computed(() => (cron.value ? lineasLaravel(cron.value) : null));
const lineasVisibles = computed(() =>
  lineas.value ? [lineas.value.metodo, lineas.value.cron].filter((l) => l !== null) : [],
);

const fechaLarga = (d: Date, conZona: boolean): string =>
  formatearFecha(d, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    // 24 horas, como la propia expresión: «08:30» y no «8:30 a. m.».
    hourCycle: 'h23',
    ...(conZona ? { timeZoneName: 'short' as const } : {}),
  });

const ejemplos = computed(() =>
  EJEMPLOS_CRON.map((expresion) => {
    const r = analizarCron(expresion);
    return { expresion, frase: r.ok ? fraseResumen(r.cron) : '' };
  }),
);

// --- Armar con opciones -------------------------------------------------------------------------

type TipoOpciones = OpcionesCron['tipo'];
const TIPOS: readonly TipoOpciones[] = ['minutos', 'horas', 'diario', 'semanal', 'mensual'];
const opcionesTipo = computed(() => TIPOS.map((v) => ({ value: v, label: t.tipos[v] })));
const guiado = reactive({
  tipo: 'diario' as TipoOpciones,
  cada: 5,
  hora: 9,
  minuto: 0,
  dia: 1,
  dias: [1, 2, 3, 4, 5] as number[],
});
const DIAS_SEMANA = [1, 2, 3, 4, 5, 6, 0] as const;

function alternarDia(dia: number, marcado: boolean): void {
  guiado.dias = marcado ? [...guiado.dias, dia] : guiado.dias.filter((d) => d !== dia);
}

// Solo al tocar una opción (no al abrir): no pisa lo que la persona haya escrito.
watch(
  guiado,
  (g) => {
    entrada.value = armarCron({ ...g, dias: [...g.dias] });
  },
  { deep: true },
);
</script>

<template>
  <div class="herr cron">
    <p class="herr-tenue">{{ t.intro }}</p>
    <div class="columnas">
      <div class="columna">
        <div>
          <label class="herr-etiqueta" for="cron-expresion">{{ t.expresion }}</label>
          <NInput
            v-model:value="entrada"
            class="herr-mono"
            clearable
            :maxlength="MAX_LARGO_CRON"
            :placeholder="t.marcador"
            :status="mensajeError ? 'error' : undefined"
            :input-props="{
              id: 'cron-expresion',
              spellcheck: false,
              autocomplete: 'off',
              'aria-describedby': mensajeError ? 'cron-error' : undefined,
              'aria-invalid': mensajeError ? 'true' : undefined,
            }"
            data-testid="cron-entrada"
          />
          <p
            v-if="mensajeError"
            id="cron-error"
            class="herr-error error"
            role="alert"
            data-testid="cron-error"
          >
            {{ mensajeError }}
          </p>
        </div>

        <section aria-labelledby="cron-titulo-ejemplos">
          <h3 id="cron-titulo-ejemplos" class="titulo">{{ t.ejemplos }}</h3>
          <ul class="ejemplos">
            <li v-for="e in ejemplos" :key="e.expresion">
              <button
                type="button"
                class="ejemplo"
                :aria-pressed="entrada.trim() === e.expresion"
                data-testid="cron-ejemplo"
                @click="entrada = e.expresion"
              >
                <code>{{ e.expresion }}</code>
                <span>{{ e.frase }}</span>
              </button>
            </li>
          </ul>
        </section>

        <section aria-labelledby="cron-titulo-armar" data-testid="cron-armar">
          <h3 id="cron-titulo-armar" class="titulo">{{ t.armar }}</h3>
          <div class="guiado">
            <label class="campo campo--ancho">
              <span class="herr-etiqueta">{{ t.frecuencia }}</span>
              <Desplegable
                v-model:value="guiado.tipo"
                :options="opcionesTipo"
                :filterable="false"
                data-testid="cron-tipo"
              />
            </label>
            <label v-if="guiado.tipo === 'minutos' || guiado.tipo === 'horas'" class="campo">
              <span class="herr-etiqueta">{{ t.cadaCuantos }}</span>
              <NInputNumber
                v-model:value="guiado.cada"
                :min="1"
                :max="guiado.tipo === 'minutos' ? 59 : 23"
                :precision="0"
                data-testid="cron-cada"
              />
            </label>
            <label v-if="guiado.tipo === 'mensual'" class="campo">
              <span class="herr-etiqueta">{{ t.campos.diaMes }}</span>
              <NInputNumber
                v-model:value="guiado.dia"
                :min="1"
                :max="31"
                :precision="0"
                data-testid="cron-dia"
              />
            </label>
            <label v-if="guiado.tipo !== 'minutos' && guiado.tipo !== 'horas'" class="campo">
              <span class="herr-etiqueta">{{ t.campos.hora }}</span>
              <NInputNumber
                v-model:value="guiado.hora"
                :min="0"
                :max="23"
                :precision="0"
                data-testid="cron-hora"
              />
            </label>
            <label v-if="guiado.tipo !== 'minutos'" class="campo">
              <span class="herr-etiqueta">{{ t.campos.minuto }}</span>
              <NInputNumber
                v-model:value="guiado.minuto"
                :min="0"
                :max="59"
                :precision="0"
                data-testid="cron-minuto"
              />
            </label>
            <fieldset v-if="guiado.tipo === 'semanal'" class="dias">
              <legend class="herr-etiqueta">{{ t.campos.diaSemana }}</legend>
              <NCheckbox
                v-for="d in DIAS_SEMANA"
                :key="d"
                :checked="guiado.dias.includes(d)"
                :data-dia="d"
                @update:checked="(v: boolean) => alternarDia(d, v)"
              >
                {{ nombreDia(d) }}
              </NCheckbox>
            </fieldset>
          </div>
        </section>
      </div>

      <div class="columna">
        <p v-if="!cron" class="herr-tenue vacio" data-testid="cron-vacio">{{ t.vacio }}</p>
        <template v-else>
          <section aria-labelledby="cron-titulo-significa">
            <h3 id="cron-titulo-significa" class="titulo">{{ t.significa }}</h3>
            <p class="resumen" aria-live="polite" data-testid="cron-resumen">
              {{ fraseResumen(cron) }}
            </p>
            <p
              v-for="nota in frasesNotas(cron)"
              :key="nota"
              class="nota"
              role="note"
              data-testid="cron-nota"
            >
              {{ nota }}
            </p>
            <dl class="tabla" data-testid="cron-campos">
              <template v-for="c in campos" :key="c.id">
                <dt>
                  {{ t.campos[c.id] }} <code>{{ c.texto }}</code>
                </dt>
                <dd>{{ c.frase }}</dd>
              </template>
            </dl>
            <p v-if="diasAlternativos(cron)" class="herr-tenue" data-testid="cron-dias">
              {{ t.diasAlternativos }}
            </p>
          </section>

          <section aria-labelledby="cron-titulo-proximas">
            <h3 id="cron-titulo-proximas" class="titulo">{{ t.proximas }}</h3>
            <NAlert v-if="!proximas.length" type="warning" data-testid="cron-nunca">
              {{ t.nunca }}
            </NAlert>
            <template v-else>
              <ol class="proximas" data-testid="cron-proximas">
                <li v-for="p in proximas" :key="p.fecha.getTime()">
                  <time :datetime="p.fecha.toISOString()">{{
                    fechaLarga(p.fecha, p.cambioHorario)
                  }}</time>
                  <span v-if="p.cambioHorario" class="cambio" data-testid="cron-cambio">{{
                    t.cambioHorario
                  }}</span>
                </li>
              </ol>
              <p class="herr-tenue">{{ t.zona(zona) }}</p>
            </template>
          </section>

          <section aria-labelledby="cron-titulo-laravel">
            <h3 id="cron-titulo-laravel" class="titulo">{{ t.laravel }}</h3>
            <div v-for="l in lineasVisibles" :key="l" class="linea">
              <pre class="herr-salida" data-testid="cron-laravel">{{ l }}</pre>
              <NButton
                type="info"
                ghost
                size="small"
                :aria-label="`${t.copiarLinea}: ${l}`"
                data-testid="cron-copiar-linea"
                @click="copiar(l)"
              >
                <template #icon
                  ><NIcon><Copy /></NIcon
                ></template>
                {{ t.copiarLinea }}
              </NButton>
            </div>
            <p class="herr-tenue">{{ t.laravelAyuda }}</p>
          </section>

          <div class="herr-fila">
            <NButton type="primary" data-testid="cron-copiar" @click="copiar(cron.expresion)">
              <template #icon
                ><NIcon><Copy /></NIcon
              ></template>
              {{ t.copiarExpresion }}
            </NButton>
          </div>
        </template>
      </div>
    </div>
    <p class="herr-tenue">{{ t.privacidad }}</p>
  </div>
</template>

<style scoped>
.columnas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: var(--wc-esp-6);
  align-items: start;
}
.columna {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-4);
  min-width: 0;
}
.columna section {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.error {
  margin-top: var(--wc-esp-1);
}
.ejemplos {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin: 0;
  padding: 0;
  list-style: none;
}
.ejemplo {
  display: grid;
  grid-template-columns: 112px 1fr;
  gap: var(--wc-esp-3);
  align-items: baseline;
  width: 100%;
  padding: var(--wc-esp-1) var(--wc-esp-2);
  border: 1px solid transparent;
  border-radius: var(--wc-radio-sm);
  background: none;
  color: inherit;
  font: inherit;
  font-size: var(--wc-texto-sm);
  text-align: left;
  cursor: pointer;
}
.ejemplo:hover,
.ejemplo[aria-pressed='true'] {
  border-color: var(--wc-borde);
  background: var(--wc-superficie-hundida);
}
.ejemplo:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.ejemplo code,
.tabla code {
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
}
.ejemplo span {
  color: var(--wc-texto-secundario);
}
.guiado {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--wc-esp-3);
}
.campo {
  display: flex;
  flex-direction: column;
  width: 112px;
}
.campo--ancho {
  flex: 1 1 100%;
  width: auto;
}
.dias {
  display: flex;
  flex: 1 1 100%;
  flex-wrap: wrap;
  gap: var(--wc-esp-2) var(--wc-esp-4);
  margin: 0;
  padding: 0;
  border: 0;
}
.dias legend {
  width: 100%;
  padding: 0;
}
.vacio {
  padding: var(--wc-esp-4);
  border: 1px dashed var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.resumen {
  margin: 0;
  font-size: var(--wc-texto-lg);
  font-weight: 600;
}
.nota {
  margin: 0;
  padding: var(--wc-esp-2) var(--wc-esp-3);
  border: 1px solid var(--wc-borde);
  border-left: 3px solid var(--wc-etiqueta-aviso);
  border-radius: var(--wc-radio-sm);
  font-size: var(--wc-texto-sm);
}
.tabla {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: var(--wc-esp-1) var(--wc-esp-4);
  margin: 0;
  font-size: var(--wc-texto-sm);
}
.tabla dt {
  color: var(--wc-texto-secundario);
}
.tabla dd {
  margin: 0;
}
.proximas {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin: 0;
  padding-left: var(--wc-esp-6);
  font-size: var(--wc-texto-sm);
  font-variant-numeric: tabular-nums;
}
.cambio {
  margin-left: var(--wc-esp-2);
  color: var(--wc-texto-secundario);
  font-size: var(--wc-texto-xs);
}
.linea {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
}
.linea pre {
  flex: 1 1 100%;
  min-width: 0;
}
</style>
