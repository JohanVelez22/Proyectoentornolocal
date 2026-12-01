import type { GlobalThemeOverrides } from 'naive-ui';
import { SUPERFICIES } from '../shared/superficies';

export { SUPERFICIES };

/**
 * La pila vive en `estilos.css` (`--fuente`): trae las fuentes del sistema de Windows para
 * chino, japonés, coreano, hindi y tailandés y las ordena según `<html lang>`.
 */
const FUENTE = 'var(--fuente)';
const FUENTE_MONO = "'Cascadia Mono', 'Cascadia Code', Consolas, 'SF Mono', Menlo, monospace";

const comunes = {
  fontFamily: FUENTE,
  fontFamilyMono: FUENTE_MONO,
  fontSize: '14px',
  borderRadius: '8px',
  borderRadiusSmall: '6px',
};

/**
 * Objetivos de clic (D54a, I9): cerrar de 32 px, interruptor de 24 px de alto. Los botones de
 * solo icono y las casillas se resuelven en `estilos.css`.
 */
const objetivosDeClic = {
  Drawer: { closeSize: '32px', closeIconSize: '18px' },
  Dialog: { closeSize: '32px', closeIconSize: '18px' },
  Card: { closeSize: '32px', closeIconSize: '18px' },
  Switch: {
    railHeightSmall: '24px',
    railWidthSmall: '40px',
    railHeightMedium: '24px',
    railWidthMedium: '44px',
  },
} as const;

/**
 * Pasos en espera o terminados (Nuevo proyecto, D54a I13): Naive UI les da el color de «desactivado»
 * (1,8:1); aquí usan el texto terciario del tema, que ya cumple AA.
 */
function pasosLegibles(texto: string): Record<string, string> {
  return {
    headerTextColorWait: texto,
    headerTextColorFinish: texto,
    descriptionTextColorWait: texto,
    descriptionTextColorFinish: texto,
    indicatorTextColorWait: texto,
    indicatorBorderColorWait: texto,
  };
}

const SO = SUPERFICIES.oscuro;
const SC = SUPERFICIES.claro;
/** Fondo de cajones y diálogos, y de menús y globos flotantes, en el tema oscuro. */
export const SUPERFICIE_OSCURA = SO.elevada;
export const FLOTANTE_OSCURO = '#24262f';
const BORDE_OSCURO = `1px solid ${SO.borde}`;

/** Acentos que se ofrecen en Ajustes; `null` en la configuración es el índigo de siempre. */
export const ACENTOS = [
  { id: 'indigo', claro: '#4f5bd5', oscuro: '#8b93ff' },
  { id: 'azul', claro: '#2563eb', oscuro: '#60a5fa' },
  { id: 'verde', claro: '#16a34a', oscuro: '#4ade80' },
  { id: 'violeta', claro: '#7c3aed', oscuro: '#a78bfa' },
  { id: 'naranja', claro: '#ea580c', oscuro: '#fb923c' },
  { id: 'rosa', claro: '#db2777', oscuro: '#f472b6' },
] as const;
export type IdAcento = (typeof ACENTOS)[number]['id'];

/** El acento guardado es el color del tema claro; el oscuro sale de la tabla (o se aclara). */
export function acentoDe(guardado: string | null): (typeof ACENTOS)[number] | null {
  if (!guardado) return ACENTOS[0];
  return ACENTOS.find((a) => a.claro.toLowerCase() === guardado.toLowerCase()) ?? null;
}

function rgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Mezcla `hex` con blanco (t > 0) o negro (t < 0). */
export function mezclar(hex: string, t: number): string {
  const destino = t > 0 ? 255 : 0;
  const k = Math.abs(t);
  return `#${rgb(hex)
    .map((c) =>
      Math.round(c + (destino - c) * k)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

function luminancia(hex: string): number {
  const f = (v: number): number => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = rgb(hex);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** Contraste WCAG entre dos colores `#rrggbb`. */
export function contraste(a: string, b: string): number {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

const TEXTO_OSCURO = '#10121a';

/** Texto (blanco u oscuro) que se lee mejor sobre un fondo del color del acento. */
export function textoSobre(fondo: string): string {
  return contraste('#ffffff', fondo) >= contraste(TEXTO_OSCURO, fondo) ? '#ffffff' : TEXTO_OSCURO;
}

/** Color primario del tema a partir del acento guardado (`#rrggbb` o null). */
export function primarioDe(acento: string | null, oscuro: boolean): string {
  const a = acentoDe(acento);
  if (a) return oscuro ? a.oscuro : a.claro;
  // Un color propio (editado a mano en config.json): en oscuro se aclara para que se lea.
  return oscuro ? mezclar(acento!, 0.35) : acento!;
}

/**
 * Efecto de cristal (G1b): paradas del degradado de fondo en cada tema. Son las mismas de
 * `estilos.css`; una prueba comprueba que coinciden y que el texto sigue en AA sobre cada una.
 */
export const FONDO_CRISTAL = {
  claro: ['#f8f9fc', '#f4f6fc', '#f7f5fc'],
  oscuro: ['#0f1016', '#14162a', '#1a1530'],
} as const;

/**
 * ¿Se pinta el cristal? Solo si el usuario lo tiene activado, el equipo sabe difuminar el fondo
 * (`backdrop-filter`) y no ha pedido reducir la transparencia: si no, superficies sólidas.
 */
export function cristalEfectivo(
  preferencia: boolean,
  soportaDifuminado: boolean,
  reducirTransparencia: boolean,
): boolean {
  return preferencia && soportaDifuminado && !reducirTransparencia;
}

/** Ajustes del tema de Naive UI para el modo, el acento y el efecto de cristal dados. */
export function temaDe(
  oscuro: boolean,
  acento: string | null,
  cristal = false,
): GlobalThemeOverrides {
  const p = primarioDe(acento, oscuro);
  const primarios = {
    primaryColor: p,
    primaryColorHover: mezclar(p, 0.15),
    primaryColorPressed: mezclar(p, -0.15),
    primaryColorSuppl: mezclar(p, 0.15),
  };
  const sobre = textoSobre(p);
  const botonPrimario = {
    textColorPrimary: sobre,
    textColorHoverPrimary: sobre,
    textColorPressedPrimary: sobre,
    textColorFocusPrimary: sobre,
  };
  if (oscuro) {
    return {
      // Marcadores y textos vacíos de Naive UI: por defecto llegan a 2.9:1; AA pide 4.5:1.
      common: {
        ...comunes,
        ...primarios,
        bodyColor: SO.pagina,
        textColorBase: SO.texto,
        textColor1: SO.texto,
        textColor2: 'rgba(227, 229, 234, 0.86)',
        cardColor: SO.tarjeta,
        modalColor: SO.elevada,
        popoverColor: FLOTANTE_OSCURO,
        borderColor: SO.borde,
        dividerColor: SO.borde,
        placeholderColor: 'rgba(255, 255, 255, 0.62)',
        textColor3: 'rgba(255, 255, 255, 0.68)',
        // El texto de los botones y etiquetas de aviso lleva el color del tipo sobre un fondo teñido:
        // los tonos por defecto de Naive UI quedan en 3.9–4.2:1.
        errorColor: '#ff9c9c',
        errorColorHover: '#ffb0b0',
        errorColorPressed: '#ff8585',
        errorColorSuppl: '#ff9c9c',
      },
      // La insignia de la campana: texto blanco sobre rojo (el rosa claro de errorColor no da contraste).
      Badge: { color: '#c42a43', textColor: '#ffffff' },
      Button: {
        ...botonPrimario,
        colorOpacitySecondary: '0.07',
        colorOpacitySecondaryHover: '0.11',
        colorOpacitySecondaryPressed: '0.15',
      },
      Empty: { textColor: 'rgba(255, 255, 255, 0.66)' },
      Layout: cristal
        ? {
            siderColor: 'rgba(22, 23, 30, 0.58)',
            headerColor: 'rgba(18, 19, 26, 0.5)',
            color: 'transparent',
          }
        : { siderColor: SO.lateral, headerColor: SO.pagina, color: SO.pagina },
      Card: {
        ...objetivosDeClic.Card,
        color: cristal ? 'rgba(30, 32, 44, 0.55)' : SO.tarjeta,
        borderColor: cristal ? 'rgba(255, 255, 255, 0.1)' : SO.borde,
        actionColor: cristal ? 'rgba(10, 11, 16, 0.3)' : SO.lateral,
      },
      // Superficies elevadas (D54b C2): cajones, diálogos y menús flotantes parten del mismo fondo
      // que las tarjetas, un poco más claro, en vez del gris de Naive UI (#2c2c32 y #48484e).
      Drawer: { ...objetivosDeClic.Drawer, color: SUPERFICIE_OSCURA },
      Dialog: { ...objetivosDeClic.Dialog, color: SUPERFICIE_OSCURA, border: BORDE_OSCURO },
      Popover: { color: FLOTANTE_OSCURO },
      Dropdown: { color: FLOTANTE_OSCURO },
      InternalSelectMenu: { color: FLOTANTE_OSCURO },
      Switch: objetivosDeClic.Switch,
      Steps: pasosLegibles('rgba(255, 255, 255, 0.68)'),
    };
  }
  return {
    // Por defecto Naive UI da 4.0:1 al texto terciario, 1.8:1 al marcador y 1.7:1 al texto vacío, y
    // blanco sobre su ámbar (2.1:1) en los botones de aviso: todo por debajo de AA (4.5:1).
    common: {
      ...comunes,
      ...primarios,
      bodyColor: SC.pagina,
      textColorBase: SC.texto,
      textColor1: SC.texto,
      textColor2: '#2b3039',
      cardColor: SC.tarjeta,
      modalColor: SC.elevada,
      popoverColor: SC.elevada,
      tableColor: SC.tarjeta,
      borderColor: SC.borde,
      dividerColor: '#e8eaef',
      textColor3: '#59606a',
      placeholderColor: '#636a75',
      warningColor: '#9a4207',
      warningColorHover: '#8a3b06',
      warningColorPressed: '#7a3305',
      warningColorSuppl: '#9a4207',
      errorColor: '#b0213f',
      errorColorHover: '#a01c38',
      errorColorPressed: '#8f1a33',
      errorColorSuppl: '#b0213f',
      successColor: '#0c6b3a',
      successColorHover: '#0a5c32',
      successColorPressed: '#084d2a',
      successColorSuppl: '#0c6b3a',
      infoColor: '#1558b8',
      infoColorHover: '#124ca0',
      infoColorPressed: '#0f4088',
      infoColorSuppl: '#1558b8',
    },
    // Los botones "secundarios" y las etiquetas tiñen su fondo con el color del tipo: con menos tinte
    // el texto del mismo color llega a 4.5:1 (con el 16 % por defecto se quedaba en 3.5–4.1:1).
    Button: {
      ...botonPrimario,
      colorOpacitySecondary: '0.05',
      colorOpacitySecondaryHover: '0.09',
      colorOpacitySecondaryPressed: '0.13',
    },
    Empty: { textColor: '#59606a' },
    Layout: cristal
      ? {
          siderColor: 'rgba(255, 255, 255, 0.55)',
          headerColor: 'rgba(255, 255, 255, 0.45)',
          color: 'transparent',
        }
      : { siderColor: SC.lateral, headerColor: SC.pagina, color: SC.pagina },
    Card: {
      ...objetivosDeClic.Card,
      color: cristal ? 'rgba(255, 255, 255, 0.66)' : SC.tarjeta,
      actionColor: cristal ? 'rgba(255, 255, 255, 0.4)' : SC.lateral,
      borderColor: cristal ? 'rgba(255, 255, 255, 0.85)' : SC.borde,
    },
    Drawer: { ...objetivosDeClic.Drawer, color: SC.elevada },
    Dialog: { ...objetivosDeClic.Dialog, color: SC.elevada },
    Switch: objetivosDeClic.Switch,
    Steps: pasosLegibles('#59606a'),
  };
}

/** Compatibilidad: los temas fijos con el acento por defecto. */
export const temaClaro = temaDe(false, null);
export const temaOscuro = temaDe(true, null);
