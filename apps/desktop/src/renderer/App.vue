<script setup lang="ts">
import {
  NConfigProvider,
  NDialogProvider,
  NGlobalStyle,
  NMessageProvider,
  NNotificationProvider,
  darkTheme,
  dateDeDE,
  dateEnUS,
  dateEsAR,
  dateFrFR,
  dateHiIN,
  dateIdID,
  dateItIT,
  dateJaJP,
  dateKoKR,
  dateNlNL,
  datePlPL,
  datePtBR,
  dateRuRU,
  dateTrTR,
  dateUkUA,
  dateZhCN,
  dateViVN,
  dateThTH,
  dateSvSE,
  dateCsCZ,
  dateRoRO,
  dateElGR,
  deDE,
  enUS,
  esAR,
  frFR,
  hiIN,
  idID,
  itIT,
  jaJP,
  koKR,
  nlNL,
  plPL,
  ptBR,
  ruRU,
  trTR,
  ukUA,
  useOsTheme,
  viVN,
  thTH,
  svSE,
  csCZ,
  roRO,
  elGR,
  zhCN,
} from 'naive-ui';
import { computed, onBeforeUnmount, onMounted, provide, ref, watch, watchEffect } from 'vue';
import AyudaEnErrores from './componentes/AyudaEnErrores.vue';
import Marco from './componentes/Marco.vue';
import { useTemaSuave } from './composables/useTemaSuave';
import { idioma, textos } from './i18n';
import { usePreferencias } from './stores/preferencias';
import { traducirBotonesCerrar, vigilarBotonesCerrar } from './utilidades/etiquetaCerrar';
import { TEMA_LOGO } from './utilidades/logosTecnologia';
import { admiteCristal, cristalEfectivo, mezclar, resolverTema, temaDe, variablesDe } from './tema';
import { fundir, tripleta } from './utilidades/colores';

const preferencias = usePreferencias();
const osTheme = useOsTheme();
/** Tema que se pinta: el elegido o, con «Seguir al sistema», el del modo actual del sistema. */
const { tema: temaId, acento } = useTemaSuave(
  computed(() => preferencias.temaActivo(osTheme.value === 'dark')),
  computed(() => preferencias.acento),
);
const resuelto = computed(() => resolverTema(temaId.value, acento.value));
const oscuro = computed(() => resuelto.value.oscuro);
// Los logos de tecnologías calculan su color contra los fondos del tema activo.
provide(TEMA_LOGO, resuelto);
/** El equipo sabe difuminar el fondo y no pide menos transparencia (se vigila en vivo). */
const soportaDifuminado =
  typeof CSS !== 'undefined' && CSS.supports('backdrop-filter', 'blur(1px)');
const consultaTransparencia =
  typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-transparency: reduce)') : null;
const reducirTransparencia = ref(consultaTransparencia?.matches === true);
consultaTransparencia?.addEventListener('change', (e) => (reducirTransparencia.value = e.matches));
const cristal = computed(
  () =>
    admiteCristal(temaId.value) &&
    cristalEfectivo(preferencias.efectoCristal, soportaDifuminado, reducirTransparencia.value),
);
/**
 * El material de cristal está efectivo (en cualquier tema): el velo de diálogos y cajones difumina
 * lo de detrás. Apagado en Ajustes, sin soporte o con «reducir transparencia», todo es sólido.
 */
const material = computed(() =>
  cristalEfectivo(preferencias.efectoCristal, soportaDifuminado, reducirTransparencia.value),
);
const ajustesTema = computed(() => temaDe(temaId.value, acento.value, cristal.value));
const LOCALES_NAIVE = {
  es: [esAR, dateEsAR],
  en: [enUS, dateEnUS],
  pt: [ptBR, datePtBR],
  fr: [frFR, dateFrFR],
  de: [deDE, dateDeDE],
  it: [itIT, dateItIT],
  ru: [ruRU, dateRuRU],
  zh: [zhCN, dateZhCN],
  ja: [jaJP, dateJaJP],
  ko: [koKR, dateKoKR],
  hi: [hiIN, dateHiIN],
  tr: [trTR, dateTrTR],
  id: [idID, dateIdID],
  pl: [plPL, datePlPL],
  nl: [nlNL, dateNlNL],
  uk: [ukUA, dateUkUA],
  vi: [viVN, dateViVN],
  th: [thTH, dateThTH],
  sv: [svSE, dateSvSE],
  cs: [csCZ, dateCsCZ],
  ro: [roRO, dateRoRO],
  el: [elGR, dateElGR],
} as const;
/**
 * El texto por defecto de Naive («Ingrese datos por favor») es un calco que aparece en cada campo
 * sin marcador propio: se anula. Los campos que lo necesitan llevan un ejemplo (`conEj`); el
 * marcador de las listas va en el idioma de la interfaz.
 */
const locale = computed(() => {
  const base = LOCALES_NAIVE[idioma.value][0];
  return {
    ...base,
    Input: { ...base.Input, placeholder: '' },
    InputNumber: { ...base.InputNumber, placeholder: '' },
    Select: { ...base.Select, placeholder: textos.acciones.elegirOpcion },
  };
});
const dateLocale = computed(() => LOCALES_NAIVE[idioma.value][1]);

/** La ✕ de cajones, modales y avisos dice «Cerrar» en el idioma de la interfaz (QA 0.2.2, H-21). */
let dejarDeVigilarCerrar: (() => void) | null = null;
onMounted(() => {
  dejarDeVigilarCerrar = vigilarBotonesCerrar(() => textos.acciones.cerrar);
});
onBeforeUnmount(() => dejarDeVigilarCerrar?.());
watch(idioma, () => traducirBotonesCerrar(document.body, textos.acciones.cerrar), {
  flush: 'post',
});

/**
 * Cambio de tema sin desfases (ronda usuario: «algunas letras se demoran en cambiar de color»):
 * los componentes de Naive animan su color 0,3 s y los estilos propios cambian al instante, así que
 * unas letras llegaban tarde. Mientras se aplica el tema, `html.cambiando-tema` apaga TODAS las
 * transiciones y todo cambia en el mismo fotograma; dos fotogramas después vuelven.
 */
let finCambioTema = 0;
watch(
  [temaId, acento, cristal],
  () => {
    const html = document.documentElement;
    html.classList.add('cambiando-tema');
    cancelAnimationFrame(finCambioTema);
    finCambioTema = requestAnimationFrame(() => {
      finCambioTema = requestAnimationFrame(() => html.classList.remove('cambiando-tema'));
    });
  },
  { flush: 'pre' },
);

// El tema y el acento también llegan a los estilos propios (superficies, textos de estado, bordes,
// el editor de código y el logo) por variables CSS en <html>: cambiar de tema no recarga nada.
watchEffect(() => {
  const r = resuelto.value;
  const p = r.primario;
  const raiz = document.documentElement.style;
  for (const [k, v] of Object.entries(variablesDe(r, cristal.value, material.value)))
    raiz.setProperty(k, v);
  raiz.setProperty('--acento', p);
  raiz.setProperty('--acento-rgb', tripleta(p));
  // Fondos y filos discretos (recuadros, fichas, líneas): gris con algo más de la mitad de acento.
  raiz.setProperty('--wc-tinte-rgb', tripleta(fundir(p, 0.6, '#808080')));
  raiz.setProperty('--sobre-acento', r.sobrePrimario);
  raiz.setProperty('--acento-claro', mezclar(p, 0.15));
  raiz.setProperty('--acento-oscuro', mezclar(p, -0.2));
  const d = document.documentElement.dataset;
  // data-tema es la base (claro/oscuro): los estilos que solo distinguen eso siguen igual.
  d['tema'] = oscuro.value ? 'oscuro' : 'claro';
  d['temaId'] = r.id;
  d['cristal'] = cristal.value ? 'si' : 'no';
  d['material'] = material.value ? 'cristal' : 'solido';
  d['degradado'] = r.degradado ? 'si' : 'no';
});
</script>

<template>
  <NConfigProvider
    :theme="oscuro ? darkTheme : null"
    :theme-overrides="ajustesTema"
    :locale="locale"
    :date-locale="dateLocale"
    abstract
  >
    <NGlobalStyle />
    <NMessageProvider placement="bottom">
      <!-- Arriba, bajo la cabecera: abajo taparían a Zen-Pas y la caja de escribir del Chat. -->
      <NNotificationProvider placement="top-right" :container-style="{ top: '76px' }">
        <NDialogProvider>
          <AyudaEnErrores>
            <!-- Marco vive dentro de los proveedores para poder notificar errores al arrancar. -->
            <Marco />
          </AyudaEnErrores>
        </NDialogProvider>
      </NNotificationProvider>
    </NMessageProvider>
  </NConfigProvider>
</template>
