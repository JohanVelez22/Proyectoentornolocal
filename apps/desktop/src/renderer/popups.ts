/**
 * Menús y globos flotantes (NSelect, NDropdown, NPopselect, NAutoComplete, NMention, NDatePicker,
 * NTimePicker, NCascader, NTreeSelect, NColorPicker, NPopover, NPopconfirm, NTooltip, mensajes y
 * notificaciones) con los colores del tema activo.
 *
 * Antes salían con el gris casi negro de Naive (`popoverColor`), sin el tinte del tema ni el
 * aspecto de las tarjetas. Ahora comparten el mismo criterio que las tarjetas (`temaDe`): en los
 * temas WolfCore con efecto de cristal el fondo es translúcido y teñido; en los demás, la
 * superficie flotante del tema. Sin `backdrop-filter` (ver `estilos.css`: en Windows quitaba el
 * suavizado ClearType del texto): la translucidez es la del propio color, tan alta (98,5 %) que el
 * texto que quede detrás no estorba al leer, y la prueba `popups-contraste` lo comprueba con el
 * peor caso detrás (texto a pleno color, blanco y negro).
 *
 * Funciones puras: `popupDe` calcula los tokens, `popupsNaive` los reparte entre los componentes de
 * Naive UI y `variablesPopup` los expone como variables CSS (`--wc-popup-*`) para el resto.
 */
import type { GlobalThemeOverrides } from 'naive-ui';
import type { TemaResuelto } from './temas';
import { materialDe } from './material';
import { FONDO_CRISTAL } from './temas';
import { asegurar, contraste, fundir, rgba } from './utilidades/colores';

/** Opacidad del fondo de un menú flotante con cristal (las tarjetas usan 0,55 sobre el degradado). */
export const ALFA_POPUP_CRISTAL = 0.985;

export interface TokensPopup {
  /** Fondo tal como se pinta: `#rrggbb` o, con cristal, `rgba()`. */
  fondo: string;
  /** El color de base sin translucidez (para mezclar hover y selección). */
  base: string;
  borde: string;
  divisor: string;
  texto: string;
  textoSecundario: string;
  /** Fila bajo el puntero o con el foco del teclado. */
  hover: string;
  /** Opción elegida; con el puntero encima (`seleccionHover`). */
  seleccion: string;
  seleccionHover: string;
  /** Texto de la opción elegida (el acento, ajustado a 4,5:1 sobre todos los fondos del popup). */
  textoSeleccion: string;
  sombra: string;
  /** Si el fondo es translúcido. */
  cristal: boolean;
}

/** `rgba()` de un `#rrggbb` o de otro `rgba()` (devuelve los canales). */
const esRgba = (c: string): boolean => c.startsWith('rgba');

/**
 * Tokens de los popups de un tema. `cristal` = el efecto ya está efectivo (solo WolfCore): el
 * fondo se vuelve translúcido y teñido con el acento, igual que el de las tarjetas.
 */
export function popupDe(r: TemaResuelto, cristal: boolean): TokensPopup {
  const wolfcore = r.id === 'claro' || r.id === 'oscuro';
  // WolfCore: la superficie flotante recibe un 6 % del acento para que no sea un gris neutro.
  const tinte = (c: string): string =>
    wolfcore ? fundir(r.primario, r.oscuro ? 0.06 : 0.04, c) : c;
  const conCristal = cristal && wolfcore;
  const material = materialDe(r, false);
  const base = conCristal ? tinte(r.oscuro ? '#1e202c' : '#ffffff') : tinte(r.flotante);
  const fondo = conCristal ? rgba(base, ALFA_POPUP_CRISTAL) : base;
  const borde = conCristal && r.oscuro ? 'rgba(255, 255, 255, 0.12)' : r.borde;
  // Los tintes bajan de opacidad hasta que el texto del popup siga en 4,5:1 encima (con el texto
  // principal de algunos temas, como Nord o Solarized, el tinte pleno lo dejaba en 4,1:1).
  const tintar = (color: string, alfa: number): string => {
    let a = alfa;
    let f = fundir(color, a, base);
    while (contraste(r.texto, f) < 4.6 && a > 0.03) {
      a -= 0.01;
      f = fundir(color, a, base);
    }
    return f;
  };
  // El hover lleva un toque del acento del tema (antes era un gris del texto), para que los menús se
  // sientan parte de la app; la opción elegida va más marcada, y su hover aún más. El texto sigue en
  // 4,5:1 sobre cada uno (lo garantiza `tintar`/`asegurar` y lo comprueba popups-contraste).
  const hover = tintar(r.primario, r.oscuro ? 0.12 : 0.08);
  const seleccion = tintar(r.primario, r.oscuro ? 0.26 : 0.18);
  const seleccionHover = tintar(r.primario, r.oscuro ? 0.34 : 0.24);
  const peores = fondosPopup({ fondo, base, cristal: conCristal }, r);
  const textoSeleccion = asegurar(
    r.primario,
    [...peores, hover, seleccion, seleccionHover],
    4.5,
    r.oscuro,
  );
  return {
    fondo,
    base,
    borde,
    divisor: r.divisor,
    texto: r.texto,
    textoSecundario: r.textoSecundario.startsWith('#') ? r.textoSecundario : r.texto,
    hover,
    seleccion,
    seleccionHover,
    textoSeleccion,
    // Material de cristal: filo de luz arriba, por dentro, y dos sombras suaves (material.ts).
    sombra: `inset 0 1px 0 ${material.filo}, ${material.sombraFlotante}`,
    cristal: conCristal,
  };
}

/**
 * Colores sólidos sobre los que se puede leer un popup: el fondo tal cual si es sólido; si es
 * translúcido, ese fondo fundido con lo peor que puede haber detrás (el texto de la página a pleno
 * color, blanco, negro, la página y las paradas del degradado).
 */
export function fondosPopup(
  p: { fondo: string; base: string; cristal: boolean },
  r: TemaResuelto,
): string[] {
  if (!p.cristal || !esRgba(p.fondo)) return [p.base];
  const alfa = Number(/,\s*([\d.]+)\)$/.exec(p.fondo)?.[1] ?? 1);
  const detras = [
    r.texto,
    '#ffffff',
    '#000000',
    r.pagina,
    r.tarjeta,
    ...FONDO_CRISTAL[r.oscuro ? 'oscuro' : 'claro'],
  ].filter((c) => c.startsWith('#'));
  return [p.base, ...detras.map((d) => fundir(p.base, alfa, d))];
}

/** Ajustes de Naive UI de todos los popups, a partir de los tokens. */
export function popupsNaive(p: TokensPopup, r: TemaResuelto): GlobalThemeOverrides {
  const sel = {
    optionColorPending: p.hover,
    optionColorActive: p.seleccion,
    optionColorActivePending: p.seleccionHover,
    optionTextColor: p.texto,
    optionTextColorActive: p.textoSeleccion,
    optionTextColorPressed: p.textoSeleccion,
    optionCheckColor: p.textoSeleccion,
    groupHeaderTextColor: p.textoSecundario,
    actionDividerColor: p.divisor,
    actionTextColor: p.texto,
  };
  return {
    Popover: { color: p.fondo, textColor: p.texto, dividerColor: p.divisor, boxShadow: p.sombra },
    // Los globos de ayuda (NTooltip) se pintan con el mismo fondo y el texto del tema: en los temas
    // claros Naive les ponía texto blanco sobre el fondo claro de los popups.
    Tooltip: { color: p.fondo, textColor: p.texto, boxShadow: p.sombra },
    Dropdown: {
      color: p.fondo,
      dividerColor: p.divisor,
      boxShadow: p.sombra,
      optionColorHover: p.hover,
      optionColorActive: p.seleccion,
      optionTextColor: p.texto,
      optionTextColorHover: p.texto,
      optionTextColorActive: p.textoSeleccion,
      optionTextColorChildActive: p.textoSeleccion,
      groupHeaderTextColor: p.textoSecundario,
      prefixColor: p.texto,
      suffixColor: p.texto,
      // Menús como lista de acciones (ronda del 11 dic, P2, §2.6): filas de 32 px, icono de 16 px
      // y 4 px de margen interior; el ancho lo acota estilos.css (220–320 px).
      optionHeightMedium: '32px',
      optionIconSizeMedium: '16px',
      optionPrefixWidthMedium: '36px',
      padding: '4px 0',
      borderRadius: '10px',
    },
    InternalSelectMenu: { color: p.fondo, ...sel },
    DatePicker: {
      panelColor: p.fondo,
      panelTextColor: p.texto,
      panelBoxShadow: p.sombra,
      panelHeaderDividerColor: p.divisor,
      panelActionDividerColor: p.divisor,
      calendarDividerColor: p.divisor,
      calendarDaysDividerColor: p.divisor,
      calendarDaysTextColor: p.texto,
      calendarTitleTextColor: p.texto,
      calendarTitleColorHover: p.hover,
      itemTextColor: p.texto,
      itemColorHover: p.hover,
      itemColorIncluded: p.seleccion,
      itemTextColorActive: r.sobrePrimario,
      itemTextColorCurrent: p.textoSeleccion,
      iconColor: p.texto,
      arrowColor: p.texto,
    },
    TimePicker: {
      panelColor: p.fondo,
      panelBoxShadow: p.sombra,
      panelDividerColor: p.divisor,
      itemTextColor: p.texto,
      itemTextColorActive: p.textoSeleccion,
      itemColorHover: p.hover,
      iconColor: p.texto,
    },
    Cascader: {
      menuColor: p.fondo,
      menuBoxShadow: p.sombra,
      menuDividerColor: p.divisor,
      optionColorHover: p.hover,
      optionTextColor: p.texto,
      optionTextColorActive: p.textoSeleccion,
      optionCheckMarkColor: p.textoSeleccion,
      optionArrowColor: p.texto,
    },
    TreeSelect: {
      menuColor: p.fondo,
      menuBoxShadow: p.sombra,
      actionDividerColor: p.divisor,
      actionTextColor: p.texto,
      headerDividerColor: p.divisor,
      headerTextColor: p.texto,
    },
    ColorPicker: { color: p.fondo, textColor: p.texto, dividerColor: p.divisor },
    Message: {
      color: p.fondo,
      colorInfo: p.fondo,
      colorSuccess: p.fondo,
      colorWarning: p.fondo,
      colorError: p.fondo,
      colorLoading: p.fondo,
      textColor: p.texto,
      textColorInfo: p.texto,
      textColorSuccess: p.texto,
      textColorWarning: p.texto,
      textColorError: p.texto,
      textColorLoading: p.texto,
    },
    // Sólida: es grande y tapa texto, que se vería mezclado a través de un fondo translúcido.
    Notification: { color: p.base, textColor: p.texto },
  } as GlobalThemeOverrides;
}

/** Variables CSS de los popups (las aplica App.vue en `<html>`). */
export function variablesPopup(p: TokensPopup): Record<string, string> {
  return {
    '--wc-popup-fondo': p.fondo,
    '--wc-popup-borde': p.borde,
    '--wc-popup-divisor': p.divisor,
    '--wc-popup-texto': p.texto,
    '--wc-popup-hover': p.hover,
    '--wc-popup-seleccion': p.seleccion,
    '--wc-popup-texto-seleccion': p.textoSeleccion,
    '--wc-popup-sombra': p.sombra,
  };
}
