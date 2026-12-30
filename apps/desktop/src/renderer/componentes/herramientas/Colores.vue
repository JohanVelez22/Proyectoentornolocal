<script setup lang="ts">
import { CheckmarkCircle, CloseCircle, Copy, Eyedrop, SwapVertical } from '@vicons/ionicons5';
import { NButton, NIcon, NInput } from 'naive-ui';
import { computed, reactive } from 'vue';
import { useCopiar } from '../../composables/useHerramienta';
import { formatearDecimal, textos } from '../../i18n';
import {
  aHex,
  COMBINACIONES,
  combinacionesDe,
  contraste,
  escalaDeTonos,
  escribirColor,
  FORMATOS_COLOR,
  leerColor,
  MAX_LARGO_COLOR,
  NIVELES_WCAG,
  nivelesCumplidos,
  ORDEN_NIVELES,
  sugerirAccesible,
  textoSobre,
  type Rgb,
} from '../../utilidades/color';

/**
 * «Colores» (P8): un color en HEX, RGB, HSL y OKLCH, el contraste WCAG entre el texto y el fondo
 * con una muestra real, el color accesible más cercano y una paleta. Todo es local y en vivo
 * (`utilidades/color.ts`). El cuentagotas solo aparece si el navegador lo trae (`EyeDropper`).
 */
const t = textos.p8.colores;
const copiar = useCopiar();

type Campo = 'texto' | 'fondo';
const CAMPOS: readonly Campo[] = ['texto', 'fondo'];
/** Azul sobre blanco: cumple AA y no AAA, así se ven a la vez un nivel que pasa y otro que no. */
const escrito = reactive<Record<Campo, string>>({ texto: '#2563EB', fondo: '#FFFFFF' });

const leido = computed(() => ({
  texto: leerColor(escrito.texto),
  fondo: leerColor(escrito.fondo),
}));
const rgbDe = (campo: Campo): Rgb | null => {
  const c = leido.value[campo];
  return c.ok ? c.rgb : null;
};
const hexDe = (campo: Campo): string => {
  const c = rgbDe(campo);
  return c ? aHex(c) : '';
};
const formatosDe = (campo: Campo): { id: string; valor: string }[] => {
  const c = rgbDe(campo);
  return c ? FORMATOS_COLOR.map((f) => ({ id: f, valor: escribirColor(c, f) })) : [];
};

function intercambiar(): void {
  [escrito.texto, escrito.fondo] = [escrito.fondo, escrito.texto];
}

// --- Cuentagotas (solo si el navegador lo ofrece) -----------------------------------------------

interface Cuentagotas {
  open: () => Promise<{ sRGBHex: string }>;
}
const fabricaCuentagotas = (): (new () => Cuentagotas) | null =>
  typeof window !== 'undefined' && 'EyeDropper' in window
    ? (window as unknown as { EyeDropper: new () => Cuentagotas }).EyeDropper
    : null;
const hayCuentagotas = fabricaCuentagotas() !== null;

async function tomarDePantalla(campo: Campo): Promise<void> {
  const Fabrica = fabricaCuentagotas();
  if (!Fabrica) return;
  try {
    const { sRGBHex } = await new Fabrica().open();
    const c = leerColor(sRGBHex);
    if (c.ok) escrito[campo] = aHex(c.rgb);
  } catch {
    // Esc o clic fuera: la persona canceló y el color se queda como estaba.
  }
}

// --- Contraste ----------------------------------------------------------------------------------

const par = computed(() => {
  const [texto, fondo] = [rgbDe('texto'), rgbDe('fondo')];
  return texto && fondo ? { texto, fondo } : null;
});
const razon = computed(() => (par.value ? contraste(par.value.texto, par.value.fondo) : 0));
const razonVisible = (r: number): string => `${formatearDecimal(Math.floor(r * 100) / 100, 2)}:1`;
const niveles = computed(() => {
  const cumplidos = nivelesCumplidos(razon.value);
  return ORDEN_NIVELES.map((id) => ({
    id,
    cumple: cumplidos[id],
    minimo: `${formatearDecimal(NIVELES_WCAG[id], 1)}:1`,
  }));
});

/** Primer nivel de texto normal que falla y el color más cercano que lo cumple (si existe). */
const sugerencia = computed(() => {
  if (!par.value) return null;
  const cumplidos = nivelesCumplidos(razon.value);
  const nivel = !cumplidos.aaNormal ? 'AA' : !cumplidos.aaaNormal ? 'AAA' : null;
  if (!nivel) return null;
  const objetivo = nivel === 'AA' ? NIVELES_WCAG.aaNormal : NIVELES_WCAG.aaaNormal;
  const color = sugerirAccesible(par.value.texto, par.value.fondo, objetivo);
  return {
    nivel,
    hex: color ? aHex(color) : null,
    razon: color ? razonVisible(contraste(color, par.value.fondo)) : '',
  };
});

function usarSugerencia(): void {
  if (sugerencia.value?.hex) escrito.texto = sugerencia.value.hex;
}

// --- Paleta -------------------------------------------------------------------------------------

const muestra = (c: Rgb): { hex: string; rotulo: string } => ({
  hex: aHex(c),
  rotulo: aHex(textoSobre(c)),
});
const tonos = computed(() => {
  const c = rgbDe('texto');
  return c ? escalaDeTonos(c).map(muestra) : [];
});
const combinaciones = computed(() => {
  const c = rgbDe('texto');
  if (!c) return [];
  const todas = combinacionesDe(c);
  return COMBINACIONES.map((id) => ({ id, colores: todas[id].map(muestra) }));
});
</script>

<template>
  <div class="herr colores">
    <p class="herr-tenue">{{ t.intro }}</p>
    <div class="columnas">
      <div class="columna">
        <div v-for="campo in CAMPOS" :key="campo" class="color" :data-campo="campo">
          <label class="herr-etiqueta" :for="`color-${campo}`">{{ t[campo] }}</label>
          <div class="fila-color">
            <input
              type="color"
              class="selector"
              :value="hexDe(campo) || '#000000'"
              :aria-label="t.selector(t[campo])"
              :title="t.selector(t[campo])"
              :data-testid="`color-selector-${campo}`"
              @input="escrito[campo] = ($event.target as HTMLInputElement).value.toUpperCase()"
            />
            <NInput
              v-model:value="escrito[campo]"
              class="herr-mono"
              :maxlength="MAX_LARGO_COLOR"
              :placeholder="t.marcador"
              :status="leido[campo].ok ? undefined : 'error'"
              :input-props="{
                id: `color-${campo}`,
                spellcheck: false,
                autocomplete: 'off',
                'aria-describedby': leido[campo].ok ? undefined : `color-error-${campo}`,
                'aria-invalid': leido[campo].ok ? undefined : 'true',
              }"
            />
            <NButton
              v-if="hayCuentagotas"
              type="info"
              ghost
              :aria-label="`${t.cuentagotas}: ${t[campo]}`"
              :title="t.cuentagotasAyuda"
              :data-testid="`color-cuentagotas-${campo}`"
              @click="tomarDePantalla(campo)"
            >
              <template #icon
                ><NIcon><Eyedrop /></NIcon
              ></template>
              {{ t.cuentagotas }}
            </NButton>
          </div>
          <p
            v-if="!leido[campo].ok"
            :id="`color-error-${campo}`"
            class="herr-error"
            role="alert"
            :data-testid="`color-error-${campo}`"
          >
            {{ t.errorColor }}
          </p>
          <template v-else>
            <p v-if="leido[campo].alfa" class="herr-tenue" :data-testid="`color-alfa-${campo}`">
              {{ t.alfa }}
            </p>
            <p
              v-if="leido[campo].fueraDeGama"
              class="herr-tenue"
              :data-testid="`color-gama-${campo}`"
            >
              {{ t.fueraDeGama }}
            </p>
            <ul class="formatos" :aria-label="`${t.formatos}: ${t[campo]}`">
              <li v-for="f in formatosDe(campo)" :key="f.id">
                <code :data-testid="`color-${campo}-${f.id}`">{{ f.valor }}</code>
                <NButton
                  class="wc-boton-herramienta"
                  quaternary
                  size="tiny"
                  :aria-label="t.copiarValor(f.valor)"
                  :title="t.copiarValor(f.valor)"
                  :data-testid="`color-copiar-${campo}-${f.id}`"
                  @click="copiar(f.valor)"
                >
                  <template #icon
                    ><NIcon><Copy /></NIcon
                  ></template>
                </NButton>
              </li>
            </ul>
          </template>
        </div>
        <div class="herr-fila">
          <NButton
            type="info"
            ghost
            size="small"
            data-testid="color-intercambiar"
            @click="intercambiar"
          >
            <template #icon
              ><NIcon><SwapVertical /></NIcon
            ></template>
            {{ t.intercambiar }}
          </NButton>
        </div>
      </div>

      <div class="columna">
        <p v-if="!par" class="herr-tenue vacio" data-testid="color-vacio">{{ t.vacio }}</p>
        <section v-else aria-labelledby="color-titulo-contraste">
          <h3 id="color-titulo-contraste" class="titulo">{{ t.contraste }}</h3>
          <p class="razon" aria-live="polite" data-testid="color-razon">
            {{ razonVisible(razon) }}
          </p>
          <ul class="niveles" data-testid="color-niveles">
            <li v-for="n in niveles" :key="n.id" :class="n.cumple ? 'si' : 'no'" :data-nivel="n.id">
              <NIcon :size="16" aria-hidden="true">
                <CheckmarkCircle v-if="n.cumple" />
                <CloseCircle v-else />
              </NIcon>
              <span class="nivel">{{ t.niveles[n.id] }}</span>
              <span class="minimo">≥ {{ n.minimo }}</span>
              <strong>{{ n.cumple ? t.cumple : t.noCumple }}</strong>
            </li>
          </ul>
          <p class="herr-tenue">{{ t.nivelesAyuda }}</p>

          <h3 class="titulo">{{ t.ejemplo }}</h3>
          <div
            class="muestra"
            :style="{ background: hexDe('fondo'), color: hexDe('texto') }"
            data-testid="color-muestra"
          >
            <p class="muestra-titulo">{{ t.muestraTitulo }}</p>
            <p class="muestra-parrafo">{{ t.muestraParrafo }}</p>
            <span
              class="muestra-boton"
              :style="{ background: hexDe('texto'), color: hexDe('fondo') }"
              >{{ t.muestraBoton }}</span
            >
          </div>

          <div v-if="sugerencia" class="sugerencia" data-testid="color-sugerencia">
            <template v-if="sugerencia.hex">
              <span class="punto" :style="{ background: sugerencia.hex }" aria-hidden="true"></span>
              <p>{{ t.sugerencia(sugerencia.nivel, sugerencia.hex, sugerencia.razon) }}</p>
              <NButton
                type="primary"
                ghost
                size="small"
                data-testid="color-usar-sugerencia"
                @click="usarSugerencia"
              >
                {{ t.usarSugerencia }}
              </NButton>
            </template>
            <p v-else>{{ t.sinSugerencia }}</p>
          </div>
        </section>

        <section v-if="tonos.length" aria-labelledby="color-titulo-paleta" data-testid="paleta">
          <h3 id="color-titulo-paleta" class="titulo">{{ t.paleta }}</h3>
          <p class="herr-etiqueta">{{ t.tonos }}</p>
          <div class="muestras">
            <button
              v-for="m in tonos"
              :key="m.hex"
              type="button"
              class="tono"
              :style="{ background: m.hex, color: m.rotulo }"
              :aria-label="t.copiarValor(m.hex)"
              data-testid="color-tono"
              @click="copiar(m.hex)"
            >
              {{ m.hex }}
            </button>
          </div>
          <div class="combinaciones">
            <div v-for="c in combinaciones" :key="c.id" :data-combinacion="c.id">
              <p class="herr-etiqueta">{{ t.combinaciones[c.id] }}</p>
              <div class="muestras">
                <button
                  v-for="m in c.colores"
                  :key="m.hex"
                  type="button"
                  class="tono"
                  :style="{ background: m.hex, color: m.rotulo }"
                  :aria-label="t.copiarValor(m.hex)"
                  @click="copiar(m.hex)"
                >
                  {{ m.hex }}
                </button>
              </div>
            </div>
          </div>
          <p class="herr-tenue">{{ t.paletaAyuda }}</p>
        </section>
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
.columna section,
.color {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-2);
}
.color .herr-etiqueta {
  margin-bottom: 0;
}
.titulo {
  margin: 0;
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.fila-color {
  display: flex;
  align-items: center;
  gap: var(--wc-esp-2);
}
.fila-color .n-input {
  flex: 1 1 0;
  min-width: 0;
}
.selector {
  flex: none;
  width: 40px;
  height: 34px;
  padding: 0;
  border: 1px solid var(--wc-borde-control);
  border-radius: var(--wc-radio-sm);
  background: none;
  cursor: pointer;
}
.selector:focus-visible,
.tono:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: -1px;
}
.formatos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 0 var(--wc-esp-4);
  margin: 0;
  padding: 0;
  list-style: none;
}
.formatos li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--wc-esp-2);
  min-width: 0;
}
.formatos code {
  overflow: hidden;
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-sm);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.vacio {
  padding: var(--wc-esp-4);
  border: 1px dashed var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.razon {
  margin: 0;
  font-size: var(--wc-texto-2xl);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}
.niveles {
  display: flex;
  flex-direction: column;
  gap: var(--wc-esp-1);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--wc-texto-sm);
}
.niveles li {
  display: grid;
  grid-template-columns: 16px 1fr max-content max-content;
  gap: var(--wc-esp-2);
  align-items: center;
}
.niveles .minimo {
  color: var(--wc-texto-secundario);
  font-variant-numeric: tabular-nums;
}
.niveles strong {
  min-width: 96px;
  font-weight: 600;
  text-align: right;
}
.niveles .si .n-icon,
.niveles .si strong {
  color: var(--texto-ok);
}
.niveles .no .n-icon,
.niveles .no strong {
  color: var(--texto-error);
}
.muestra {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--wc-esp-2);
  padding: var(--wc-esp-4);
  border: 1px solid var(--wc-borde);
  border-radius: var(--wc-radio-md);
}
.muestra p {
  margin: 0;
}
.muestra-titulo {
  font-size: var(--wc-texto-2xl);
  font-weight: 600;
  line-height: 1.2;
}
.muestra-parrafo {
  font-size: var(--wc-texto-lg);
}
.muestra-boton {
  padding: var(--wc-esp-2) var(--wc-esp-4);
  border-radius: var(--wc-radio-sm);
  font-size: var(--wc-texto-md);
  font-weight: 600;
}
.sugerencia {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wc-esp-2);
  font-size: var(--wc-texto-sm);
}
.sugerencia p {
  flex: 1 1 200px;
  margin: 0;
}
.punto {
  flex: none;
  width: 16px;
  height: 16px;
  border: 1px solid var(--wc-borde-control);
  border-radius: var(--wc-radio-completo);
}
.muestras {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  gap: var(--wc-esp-1);
}
.combinaciones {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wc-esp-3) var(--wc-esp-4);
}
.combinaciones .muestras {
  display: flex;
}
.combinaciones .tono {
  width: 80px;
}
.tono {
  height: 40px;
  padding: 0;
  border: 1px solid var(--wc-borde-suave);
  border-radius: var(--wc-radio-sm);
  font-family: var(--fuente-mono);
  font-size: var(--wc-texto-xs);
  cursor: pointer;
}
</style>
