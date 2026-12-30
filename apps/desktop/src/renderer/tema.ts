import type { IdTema } from '@pel/core';
import type { GlobalThemeOverrides } from 'naive-ui';
import { SUPERFICIES } from '../shared/superficies';
import { materialDe, variablesMaterial } from './material';
import { popupDe, popupsNaive, variablesPopup } from './popups';
import { resolverTema, type TemaResuelto } from './temas';
import { asegurar, contraste, fundir, mezclar, rgba } from './utilidades/colores';

export { SUPERFICIES };
export { contraste, mezclar, rgba, textoSobre } from './utilidades/colores';
export {
  ACENTOS,
  acentoDe,
  FONDO_CRISTAL,
  primarioDe,
  resolverTema,
  type IdAcento,
  type TemaResuelto,
} from './temas';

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
/** Alto de los controles de una fila: botones, campos, listas y fechas. */
export const ALTO_CONTROL = '28px';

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

/** Fondo de cajones y diálogos, y de menús y globos flotantes, en el tema oscuro (WolfCore). */
export const SUPERFICIE_OSCURA = SUPERFICIES.oscuro.elevada;
export const FLOTANTE_OSCURO = '#1f2238';

/**
 * ¿Se pinta el cristal? Solo si el usuario lo tiene activado, el equipo sabe difuminar el fondo
 * (`backdrop-filter`) y no ha pedido reducir la transparencia: si no, superficies sólidas. Solo
 * vale para los temas WolfCore (los demás tienen superficies sólidas, o su degradado propio).
 */
export function cristalEfectivo(
  preferencia: boolean,
  soportaDifuminado: boolean,
  reducirTransparencia: boolean,
): boolean {
  return preferencia && soportaDifuminado && !reducirTransparencia;
}

/** ¿El tema admite el efecto de cristal? Solo los dos WolfCore. */
export const admiteCristal = (id: IdTema): boolean => id === 'claro' || id === 'oscuro';

/** Color de tipo con su hover y pulsado, que se alejan del fondo (más contraste, nunca menos). */
function tipo(nombre: string, c: string, oscuro: boolean): Record<string, string> {
  const k = oscuro ? 1 : -1;
  return {
    [`${nombre}Color`]: c,
    [`${nombre}ColorHover`]: mezclar(c, k * 0.08),
    [`${nombre}ColorPressed`]: mezclar(c, k * 0.16),
    [`${nombre}ColorSuppl`]: c,
  };
}

/** El color de la tarjeta como sólido: en los temas con cristal es translúcida y se usa su base. */
const tarjetaSolida = (r: TemaResuelto): string =>
  r.tarjeta.startsWith('#') ? r.tarjeta : r.oscuro ? '#171a2a' : '#fcfcfd';

/**
 * Azul de los botones de consultar, comprobar o copiar: el de información del tema, aclarado u
 * oscurecido lo justo para leerse (4,5:1) sobre la tarjeta. No es el acento, que es para abrir e ir.
 */
function azulLegible(r: TemaResuelto): string {
  const fondo = tarjetaSolida(r);
  let c = r.estado.info;
  for (let i = 0; i < 20 && contraste(c, fondo) < 4.6; i++) c = mezclar(c, r.oscuro ? 0.06 : -0.06);
  return c;
}

/**
 * Texto de los botones sin relleno (`ghost`, la variante de toda acción secundaria desde la ronda
 * del 11 dic): verde, rojo y ámbar usan el color de texto de estado del tema (y el azul, `azulLegible`), que ya llega a 4,5:1
 * sobre la tarjeta en los 31 temas (el color vivo del tipo se queda en el borde).
 */
export function textoBotonesSinRelleno(r: TemaResuelto): Record<string, string> {
  const res: Record<string, string> = {};
  const tipos: Record<string, string> = {
    Info: azulLegible(r),
    Success: r.textoEstado.ok,
    Warning: r.textoEstado.aviso,
    Error: r.textoEstado.error,
  };
  for (const [t, c] of Object.entries(tipos)) {
    for (const e of ['', 'Hover', 'Pressed', 'Focus']) res[`textColorGhost${e}${t}`] = c;
  }
  return res;
}

/**
 * La acción principal de un bloque (`type` sin `ghost`): desde el 29-dic (pedido del usuario, «todos
 * con el mismo estilo»), SIN relleno, igual que los botones en contorno de su fila; se distingue solo
 * por su color. Antes llevaba un cristal teñido (19-dic) para destacar; ahora el fondo es transparente
 * en reposo, con un tinte tenue al pasar el ratón y con el foco, y un poco más al pulsar, y el texto es
 * el del tipo en contorno (ya en 4,5:1 sobre la tarjeta y sobre el tinte, en los 31 temas).
 */
export function botonesPrincipales(r: TemaResuelto): Record<string, string> {
  const res: Record<string, string> = {};
  const base = tarjetaSolida(r);
  const sinRelleno = textoBotonesSinRelleno(r);
  // El texto de cada tipo en contorno (AA sobre la tarjeta en los 31 temas): el mismo que usa el botón
  // ghost del mismo tipo.
  const textoTipo: Record<string, string> = {
    Primary: asegurar(r.primario, [base], 4.5, r.oscuro),
    Info: sinRelleno['textColorGhostInfo']!,
    Success: sinRelleno['textColorGhostSuccess']!,
    Warning: sinRelleno['textColorGhostWarning']!,
    Error: sinRelleno['textColorGhostError']!,
  };
  const color: Record<string, string> = {
    Primary: r.primario,
    Info: r.estado.info,
    Success: r.estado.ok,
    Warning: r.estado.aviso,
    Error: r.estado.error,
  };
  // Tinte tenue al pasar el ratón y con el foco, y un poco más al pulsar, como el de los botones en
  // contorno (`estilos.css`); se rebaja si hiciera falta para que el texto siga a 4,6:1 sobre él.
  const tinte: [string, number][] = r.oscuro
    ? [
        ['Hover', 0.18],
        ['Focus', 0.18],
        ['Pressed', 0.24],
      ]
    : [
        ['Hover', 0.11],
        ['Focus', 0.11],
        ['Pressed', 0.16],
      ];
  for (const t of ['Primary', 'Info', 'Success', 'Warning', 'Error']) {
    const txt = textoTipo[t]!;
    const col = color[t]!;
    // En reposo, sin relleno; el tinte sale al pasar el ratón, con el foco y al pulsar.
    res[`color${t}`] = 'transparent';
    for (const [e, q] of tinte) {
      let p = q;
      while (p > 0.03 && contraste(txt, fundir(col, p, base)) < 4.6) p -= 0.02;
      res[`color${e}${t}`] = fundir(col, p, base);
    }
    for (const e of ['', 'Hover', 'Pressed', 'Focus']) res[`textColor${e}${t}`] = txt;
    res[`colorDisabled${t}`] = 'transparent';
  }
  return res;
}

/**
 * Color vivo de los botones sin relleno ni borde (`quaternary`: Detener, Registros…). Naive los pinta
 * con el color de relleno del tipo, que desde `botonesPrincipales` es un tinte oscuro: el rojo de
 * «Detener» casi no se veía (25-dic). Son los mismos tonos que los botones con contorno. Van en variables que usa `estilos.css` sobre los que llevan
 * `--wc-sin-relleno` de fondo.
 */
export function variablesSinRelleno(r: TemaResuelto): Record<string, string> {
  return {
    '--wc-sin-relleno': 'transparent',
    '--wc-vivo-primary': asegurar(r.primario, [tarjetaSolida(r)], 4.5, r.oscuro),
    '--wc-vivo-info': azulLegible(r),
    '--wc-vivo-success': r.textoEstado.ok,
    '--wc-vivo-warning': r.textoEstado.aviso,
    '--wc-vivo-error': r.textoEstado.error,
  };
}

/**
 * Color de los botones de salida (Cancelar, Cerrar, Volver, Descartar): rojo, que la persona asocia a
 * «cancelar/salir» (29-dic, pedido del usuario; antes era naranja, que no decía bien la acción). Es el
 * mismo rojo que las acciones destructivas en contorno: se distinguen por el icono, el verbo concreto y
 * la posición (Cancelar a la izquierda, la destructiva a la derecha), no por el color. Usa el texto de
 * estado de error del tema, asegurado a 4,6:1 sobre la tarjeta en los 31 temas.
 */
export function colorSalida(r: TemaResuelto): string {
  return asegurar(r.textoEstado.error, [tarjetaSolida(r)], 4.6, r.oscuro);
}

/**
 * Botones neutros (sin `type`: Cancelar, Cerrar, Volver…). Naive les pone el acento al pasar el ratón
 * y entonces «Cerrar» se confundía con el «Guardar» de al lado (23-dic); luego quedaron grises y el
 * usuario pidió color. Ahora llevan el color de salida (`colorSalida`) en reposo, al pasar el ratón,
 * al pulsar y con el foco; el tinte al pasar el ratón sale de `estilos.css` con ese mismo color. Los
 * de solo icono (`quaternary`) conservan el texto del tema.
 */
export function botonesNeutros(r: TemaResuelto): Record<string, string> {
  const salida = colorSalida(r);
  const base = tarjetaSolida(r);
  const res: Record<string, string> = {
    // Rojo (salida) YA EN REPOSO, no solo al hover: estos botones default son Cancelar/Cerrar/Volver
    // (el `negativeText` de dialog.warning/error incluido). Como el borde se pinta con `currentColor`
    // (estilos.css), fijar `textColor` en reposo también deja el borde rojo en reposo, no neutro.
    textColor: salida,
    textColorGhost: salida,
    border: `1px solid ${fundir(salida, r.oscuro ? 0.55 : 0.6, base)}`,
  };
  for (const e of ['Hover', 'Pressed', 'Focus']) {
    // El texto sigue rojo (salida) al pasar el ratón, al pulsar y con el foco: no vuelve al neutro del
    // tema (29-dic), para que Cancelar/Cerrar no pierdan su color sobre el tinte rojo de `estilos.css`.
    res[`textColor${e}`] = salida;
    res[`textColorGhost${e}`] = salida;
    res[`border${e}`] = `1px solid ${salida}`;
  }
  return res;
}

/**
 * Etiquetas neutras (`NTag` sin tipo: el marco, el puerto, la rama, «Sin preparar»…). Naive les pone
 * un gris fijo casi negro, igual en los 31 temas; aquí llevan un tinte del acento sobre la tarjeta,
 * un borde fino del mismo tono y el texto principal del tema, que sigue en AA
 * (`etiquetas-neutras.test.ts`).
 */
export function etiquetasNeutras(r: TemaResuelto): {
  color: string;
  colorBordered: string;
  textColor: string;
  border: string;
} {
  const base = tarjetaSolida(r);
  const fondo = fundir(r.primario, r.oscuro ? 0.14 : 0.08, base);
  return {
    color: fondo,
    colorBordered: fondo,
    textColor: r.texto,
    border: `1px solid ${fundir(r.primario, r.oscuro ? 0.4 : 0.32, base)}`,
  };
}

/**
 * Fondo de los campos (inputs, selectores, número, fecha, hora, menciones): la superficie de la
 * tarjeta con un toque del acento, para que cada tema se vea propio (Naive pone un gris blanco
 * translúcido que desentona). Con foco el tinte sube un poco; deshabilitado conserva el mismo fondo.
 * El texto del tema sobre estos fondos conserva ≥ 4.5:1 (lo comprueba `tema.test.ts`).
 */
export function fondosDeCampo(r: TemaResuelto): {
  color: string;
  colorFocus: string;
  colorDisabled: string;
} {
  // WolfCore oscuro (17 dic): un azul noche hundido, más oscuro que la tarjeta, en vez del gris.
  const base =
    r.id === 'oscuro'
      ? '#0e101c'
      : r.tarjeta.startsWith('#')
        ? r.tarjeta
        : r.oscuro
          ? '#1e2029'
          : '#ffffff';
  const t = r.oscuro ? [0.08, 0.14] : [0.04, 0.075];
  const color = fundir(r.primario, t[0]!, base);
  // Deshabilitado: el mismo fondo que los demás (19 dic). Que no se puede escribir lo dice el texto
  // apagado; con otro fondo, los campos de una misma tarjeta parecían de dos programas distintos.
  return { color, colorFocus: fundir(r.primario, t[1]!, base), colorDisabled: color };
}

/** Borde de los campos: el del tema, reforzado lo justo si sobre el fondo teñido bajara de 3:1. */
export function bordeDeCampo(r: TemaResuelto): string {
  const { color, colorFocus } = fondosDeCampo(r);
  if (!r.bordeControl.startsWith('#')) return r.bordeControl;
  // Con algo del acento del tema: el borde acompaña al campo en vez de quedar gris encima.
  let b = fundir(r.primario, 0.35, r.bordeControl);
  for (let i = 0; i < 12; i++) {
    if (Math.min(contraste(b, color), contraste(b, colorFocus)) >= 3.05) break;
    b = mezclar(b, r.oscuro ? 0.05 : -0.05);
  }
  return b;
}

/**
 * Bordes de controles (WCAG 1.4.11, ≥ 3:1): campos, selectores, casillas, radios e interruptores.
 * Los botones neutros llevan el mismo borde (19-dic): con el suave parecían texto suelto al lado de
 * los de color.
 */
function bordesDeControl(r: TemaResuelto): GlobalThemeOverrides {
  const b = `1px solid ${bordeDeCampo(r)}`;
  const f = fondosDeCampo(r);
  // Con el foco, el borde se engrosa a 2 px del mismo color, sin el halo aparte de Naive (doble borde).
  const foco = `0 0 0 1px ${r.primario}`;
  return {
    Button: { border: b, borderDisabled: b },
    Input: {
      border: b,
      borderDisabled: b,
      borderFocus: `1px solid ${r.primario}`,
      boxShadowFocus: foco,
      // Al pasar el ratón cambia el borde, no el fondo: Naive pondría un gris fijo.
      colorHover: f.color,
      ...f,
    },
    InternalSelection: {
      border: b,
      borderDisabled: b,
      color: f.color,
      colorActive: f.colorFocus,
      colorDisabled: f.colorDisabled,
      borderFocus: `1px solid ${r.primario}`,
      borderActive: `1px solid ${r.primario}`,
      boxShadowFocus: foco,
      boxShadowActive: foco,
    },
    Checkbox: { border: b, borderDisabled: b },
    Radio: {
      boxShadow: `inset 0 0 0 1px ${r.bordeControl}`,
      boxShadowDisabled: `inset 0 0 0 1px ${r.bordeControl}`,
      // La opción elegida se distingue también bloqueada (en oscuro el punto no se veía).
      dotColorDisabled: r.bordeControl,
    },
    Switch: { ...objetivosDeClic.Switch, railColor: r.bordeControl },
  };
}

/**
 * Ajustes del tema de Naive UI para un tema con nombre (o `true`/`false` = WolfCore oscuro/claro),
 * el acento elegido (null = el del tema) y el efecto de cristal (solo WolfCore).
 */
export function temaDe(
  tema: IdTema | boolean,
  acento: string | null,
  cristal = false,
): GlobalThemeOverrides {
  const id: IdTema = typeof tema === 'boolean' ? (tema ? 'oscuro' : 'claro') : tema;
  const r = resolverTema(id, acento);
  const oscuro = r.oscuro;
  const conCristal = admiteCristal(id) && cristal;
  const degradado = r.degradado !== null;
  // Menús y globos flotantes: los colores del tema y el mismo cristal que las tarjetas.
  const popup = popupDe(r, conCristal);
  // Disposición: con cristal (WolfCore) o degradado, el fondo de la aplicación se ve detrás.
  const layout = conCristal
    ? oscuro
      ? {
          siderColor: 'rgba(20, 22, 38, 0.58)',
          headerColor: 'rgba(18, 19, 26, 0.5)',
          color: 'transparent',
        }
      : {
          siderColor: 'rgba(255, 255, 255, 0.55)',
          headerColor: 'rgba(255, 255, 255, 0.45)',
          color: 'transparent',
        }
    : degradado
      ? { siderColor: r.lateral, headerColor: 'transparent', color: 'transparent' }
      : { siderColor: r.lateral, headerColor: r.pagina, color: r.pagina };
  const tarjeta = conCristal
    ? oscuro
      ? {
          color: 'rgba(28, 31, 52, 0.55)',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          actionColor: 'rgba(10, 11, 16, 0.3)',
        }
      : {
          color: 'rgba(255, 255, 255, 0.66)',
          actionColor: 'rgba(255, 255, 255, 0.4)',
          borderColor: 'rgba(255, 255, 255, 0.85)',
        }
    : { color: r.tarjeta, borderColor: r.borde, actionColor: r.lateral };
  const { Button: bordeBoton, ...controles } = bordesDeControl(r);
  const res: GlobalThemeOverrides = {
    common: {
      ...comunes,
      primaryColor: r.primario,
      primaryColorHover: r.primarioHover,
      primaryColorPressed: r.primarioPulsado,
      primaryColorSuppl: r.primarioHover,
      ...tipo('info', r.estado.info, oscuro),
      ...tipo('success', r.estado.ok, oscuro),
      ...tipo('warning', r.estado.aviso, oscuro),
      ...tipo('error', r.estado.error, oscuro),
      bodyColor: r.pagina,
      textColorBase: r.texto,
      textColor1: r.texto,
      textColor2: r.texto2,
      textColor3: r.texto3,
      cardColor: r.tarjeta,
      modalColor: r.elevada,
      popoverColor: popup.fondo,
      boxShadow2: popup.sombra,
      tableColor: r.tarjeta,
      // Cabeceras y filas de tabla: un velo del acento sobre la superficie, no el gris de Naive.
      tableHeaderColor: rgba(r.primario, oscuro ? 0.1 : 0.06),
      tableColorHover: rgba(r.primario, oscuro ? 0.08 : 0.05),
      hoverColor: rgba(r.primario, oscuro ? 0.12 : 0.08),
      actionColor: rgba(r.primario, oscuro ? 0.06 : 0.04),
      codeColor: rgba(r.primario, oscuro ? 0.12 : 0.07),
      borderColor: r.borde,
      dividerColor: r.divisor,
      placeholderColor: r.marcador,
      // Un solo alto para botones, campos y listas: «medium» (el que sale sin indicar tamaño) mide lo
      // mismo que «small». Convivían 28 y 34 px en la misma barra según cómo se escribió cada botón.
      heightMedium: ALTO_CONTROL,
    },
    Button: {
      ...bordeBoton,
      paddingMedium: '0 10px',
      // Marca para `estilos.css`: así se reconocen los `quaternary` (ver `variablesSinRelleno`).
      colorQuaternary: 'var(--wc-sin-relleno)',
      ...botonesPrincipales(r),
      ...textoBotonesSinRelleno(r),
      ...botonesNeutros(r),
      // Los botones "secundarios" y las etiquetas tiñen su fondo con el color del tipo: con menos
      // tinte el texto del mismo color llega a 4.5:1 (con el 16 % de Naive se quedaba en 3.5–4.1:1).
      colorOpacitySecondary: oscuro ? '0.07' : '0.05',
      colorOpacitySecondaryHover: oscuro ? '0.11' : '0.09',
      colorOpacitySecondaryPressed: oscuro ? '0.15' : '0.13',
    },
    Empty: { textColor: r.textoVacio },
    Tag: etiquetasNeutras(r),
    // Esqueletos de carga (revisión de diseño): la superficie hundida del tema y el radio de tarjeta,
    // no un gris fijo con esquinas de 8 px.
    Skeleton: {
      color: r.hundida,
      colorEnd: fundir(r.texto, oscuro ? 0.08 : 0.06, r.hundida),
      borderRadius: '14px',
    },
    Layout: layout,
    Card: { ...objetivosDeClic.Card, ...tarjeta },
    // Superficies elevadas (D54b C2): cajones, diálogos y menús flotantes con el fondo del tema.
    Drawer: { ...objetivosDeClic.Drawer, color: r.elevada },
    Dialog: {
      ...objetivosDeClic.Dialog,
      color: r.elevada,
      ...(oscuro ? { border: `1px solid ${r.borde}` } : {}),
    },
    ...popupsNaive(popup, r),
    DataTable: tablasTema(r),
    Steps: pasosLegibles(r.texto3),
    // Avisos con el mismo gesto en los 31 temas: tinte tenue, franja, icono y texto en AA.
    Alert: avisosTema(r),
    ...controles,
  };
  // La insignia de la campana: texto blanco sobre rojo (el rosa claro del error no da contraste).
  if (oscuro) res.Badge = { color: '#c42a43', textColor: '#ffffff' };
  return res;
}

/**
 * Avisos (`NAlert`) de los 31 temas, también WolfCore claro y oscuro (ronda del 11 dic, P2, §10.3):
 * «tinte + franja + icono». El fondo es el color del tipo fundido con la tarjeta con un tinte FIJO
 * y tenue (claro 8 %, oscuro 14 %; el ámbar oscuro, 7 %), así el texto principal del tema llega siempre a AA; un borde fino
 * del color al 30 %; el icono, siempre visible, en el color del tipo (≥ 3:1 con la tarjeta, si no el
 * texto de estado) y la franja lateral de 3 px la pinta `estilos.css` con ese mismo color. El título
 * va en el texto de estado del tema (≥ 4,5:1; si no llegara, el texto principal). Lo comprueba
 * `avisos-contraste.test.ts` en los 31 temas × 4 tipos.
 */
export function avisosTema(r: TemaResuelto): Record<string, string> {
  const tarjeta = r.tarjeta.startsWith('#') ? r.tarjeta : r.oscuro ? '#171a2a' : '#fcfcfd';
  const alfa = r.oscuro ? 0.14 : 0.08;
  const tipos = {
    Info: [r.estado.info, r.textoEstado.enlace],
    Success: [r.estado.ok, r.textoEstado.ok],
    Warning: [r.estado.aviso, r.textoEstado.aviso],
    Error: [r.estado.error, r.textoEstado.error],
  } as const;
  const salida: Record<string, string> = {
    borderRadius: '10px',
    padding: '10px 12px',
    iconSize: '18px',
    iconMargin: '11px 8px 0 14px',
    iconMarginRtl: '11px 14px 0 8px',
  };
  for (const [tipo, [color, texto]] of Object.entries(tipos)) {
    // Ámbar sobre fondo oscuro: al 14 % da un pardo grisáceo que no casa con el azul noche.
    const tinte = tipo === 'Warning' && r.oscuro ? 0.07 : alfa;
    const fondo = fundir(color, tinte, tarjeta);
    const titulo = contraste(texto, fondo) >= 4.5 ? texto : r.texto;
    const icono = contraste(color, tarjeta) >= 3 && contraste(color, fondo) >= 3 ? color : titulo;
    salida['color' + tipo] = fondo;
    salida['border' + tipo] = `1px solid ${fundir(color, 0.3, tarjeta)}`;
    salida['iconColor' + tipo] = icono;
    salida['titleTextColor' + tipo] = titulo;
    salida['contentTextColor' + tipo] = r.texto;
  }
  return salida;
}

/**
 * Tablas de Naive (Puertos, Túneles): cabecera y fila señalada con un tinte sólido del acento sobre
 * la superficie donde está la tabla (tarjeta, cajón o diálogo, o menú), en los 31 temas.
 */
export function tablasTema(r: TemaResuelto): Record<string, string> {
  const salida: Record<string, string> = {};
  const bases = { '': tarjetaSolida(r), Modal: r.elevada, Popover: r.flotante };
  for (const [sufijo, base] of Object.entries(bases)) {
    const tinte = (a: number): string => fundir(r.primario, r.oscuro ? a : a * 0.6, base);
    salida[`thColor${sufijo}`] = tinte(0.1);
    salida[`thColorHover${sufijo}`] = tinte(0.16);
    salida[`thColorSorting${sufijo}`] = tinte(0.13);
    salida[`tdColor${sufijo}`] = base;
    salida[`tdColorHover${sufijo}`] = tinte(0.08);
    salida[`tdColorSorting${sufijo}`] = tinte(0.03);
    salida[`tdColorStriped${sufijo}`] = tinte(0.04);
    salida[`borderColor${sufijo}`] = r.borde;
  }
  return salida;
}

/** Degradado del fondo de la aplicación de un tema (o `none`). */
export function degradadoCss(r: TemaResuelto): string {
  if (!r.degradado) return 'none';
  const [a, b, c] = r.degradado;
  return `linear-gradient(135deg, ${a} 0%, ${b} 50%, ${c} 100%)`;
}

/**
 * Variables CSS del tema activo (las aplica App.vue en `<html>`), también las del editor.
 * `cristal`: superficies translúcidas (solo WolfCore). `material`: el efecto de cristal está
 * efectivo en este equipo (preferencia, soporte y sin «reducir transparencia»), en cualquier tema.
 */
export function variablesDe(
  r: TemaResuelto,
  cristal = false,
  material = cristal,
): Record<string, string> {
  const v: Record<string, string> = {
    '--wc-superficie-pagina': r.pagina,
    '--wc-superficie-lateral': r.lateral,
    '--wc-superficie-tarjeta': r.tarjeta,
    '--wc-superficie-elevada': r.elevada,
    '--wc-superficie-hundida': r.hundida,
    '--wc-borde': r.borde,
    '--wc-borde-control': r.bordeControl,
    // Botones de solo icono (`.wc-boton-herramienta`): neutros en todos los temas.
    ...variablesSinRelleno(r),
    '--wc-boton-icono': r.texto2,
    '--wc-boton-icono-borde': bordeDeCampo(r),
    '--wc-texto-principal': r.texto,
    '--wc-texto-secundario': r.textoSecundario,
    '--texto-ok': r.textoEstado.ok,
    '--texto-aviso': r.textoEstado.aviso,
    '--texto-error': r.textoEstado.error,
    '--texto-enlace': r.textoEstado.enlace,
    '--texto-peligro': r.textoEstado.peligro,
    '--wc-etiqueta-ok': r.etiqueta.ok,
    '--wc-etiqueta-aviso': r.etiqueta.aviso,
    '--wc-etiqueta-error': r.etiqueta.error,
    '--wc-calidad-baja': r.calidad.baja,
    '--wc-calidad-media': r.calidad.media,
    '--wc-calidad-alta': r.calidad.alta,
    '--wc-seleccion': r.seleccion,
    '--wc-fondo-degradado': degradadoCss(r),
    ...variablesPopup(popupDe(r, cristal && admiteCristal(r.id))),
    // Material de las capas flotantes y verde de «bien hecho»; `material` = el efecto está efectivo
    // (también en los temas sin superficies translúcidas, donde solo difumina el velo).
    ...variablesMaterial(materialDe(r, material)),
  };
  for (const [k, c] of Object.entries(r.editor)) v[`--wc-ed-${k}`] = c;
  return v;
}

/** Compatibilidad: los temas fijos con el acento por defecto. */
export const temaClaro = temaDe(false, null);
export const temaOscuro = temaDe(true, null);
