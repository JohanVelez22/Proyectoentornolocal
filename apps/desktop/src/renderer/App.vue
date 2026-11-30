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
import { computed, ref, watchEffect } from 'vue';
import Marco from './componentes/Marco.vue';
import { idioma, textos } from './i18n';
import { esOscuro, usePreferencias } from './stores/preferencias';
import { cristalEfectivo, mezclar, primarioDe, temaDe, textoSobre } from './tema';

const preferencias = usePreferencias();
const osTheme = useOsTheme();
const oscuro = computed(() => esOscuro(preferencias.tema, osTheme.value === 'dark'));
/** El equipo sabe difuminar el fondo y no pide menos transparencia (se vigila en vivo). */
const soportaDifuminado =
  typeof CSS !== 'undefined' && CSS.supports('backdrop-filter', 'blur(1px)');
const consultaTransparencia =
  typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-transparency: reduce)') : null;
const reducirTransparencia = ref(consultaTransparencia?.matches === true);
consultaTransparencia?.addEventListener('change', (e) => (reducirTransparencia.value = e.matches));
const cristal = computed(() =>
  cristalEfectivo(preferencias.efectoCristal, soportaDifuminado, reducirTransparencia.value),
);
const ajustesTema = computed(() => temaDe(oscuro.value, preferencias.acento, cristal.value));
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

// El acento también llega a los estilos propios (bordes, fondos suaves, el logo).
watchEffect(() => {
  const p = primarioDe(preferencias.acento, oscuro.value);
  const n = Number.parseInt(p.slice(1), 16);
  const raiz = document.documentElement.style;
  raiz.setProperty('--acento', p);
  raiz.setProperty('--acento-rgb', `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`);
  raiz.setProperty('--sobre-acento', textoSobre(p));
  raiz.setProperty('--acento-claro', mezclar(p, 0.15));
  raiz.setProperty('--acento-oscuro', mezclar(p, -0.2));
  document.documentElement.dataset['tema'] = oscuro.value ? 'oscuro' : 'claro';
  document.documentElement.dataset['cristal'] = cristal.value ? 'si' : 'no';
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
      <NNotificationProvider placement="bottom-right">
        <NDialogProvider>
          <!-- Marco vive dentro de los proveedores para poder notificar errores al arrancar. -->
          <Marco />
        </NDialogProvider>
      </NNotificationProvider>
    </NMessageProvider>
  </NConfigProvider>
</template>
