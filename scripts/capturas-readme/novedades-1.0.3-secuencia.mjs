// Pantallas de los arreglos 1.0.2 → 1.0.3, en claro y oscuro. Cada entrada:
//   { archivo, ruta, claro?, datos?, antes(pag)? }  (igual que novedades-1.0.2-secuencia.mjs)
// Todo ficticio: proyectos .test/example.com, catálogo de versiones inventado, sin datos reales.
// Seis arreglos: icono de «Optimizar Windows», descripción de «Dominios» en Túneles, el botón de la
// guía de Gmail en su propia línea, el color del foco del dominio, el interruptor «Mostrar versiones
// antiguas» (bug de reactividad) y el atajo F10 del asistente Zen-Pas.

/** Preferencias de la persona para la captura (tema e idioma). Lo demás, valores tranquilos. */
const prefs = (claro, extra = {}) => ({
  'preferencias.leer': {
    tema: claro ? 'claro' : 'oscuro',
    temaSistemaClaro: 'claro',
    temaSistemaOscuro: 'oscuro',
    idioma: 'es',
    acento: null,
    asistenteVisto: true,
    asistenteConfigVisto: true,
    avisoCostoAgentes: true,
    seccionesAvanzadas: false,
    animacionInicio: false,
    animacionesForzadas: false,
    efectoCristal: true,
    versionesAntiguas: false,
    ...extra,
  },
});

// ───────────────────── 1) Icono de «Optimizar Windows» (/herramientas) ─────────────────────
// El buscador deja a la vista la tarjeta con su icono (antes salía vacío).
const datosOptimizarIcono = (claro) => ({ ...prefs(claro) });
const verIconoOptimizar = async (pag) => {
  const campo = pag.locator('.buscador input').first();
  await campo.click();
  await campo.fill('Optimizar');
  await pag.waitForTimeout(700);
  const tarjeta = pag.locator('[data-herramienta="optimizarWindows"]').first();
  if (await tarjeta.count()) await tarjeta.scrollIntoViewIfNeeded();
  await pag.waitForTimeout(300);
};

// ───────────────────── 2) Descripción de «Dominios» en Túneles (/tuneles) ─────────────────────
// La descripción sale sola; basta con abrir la pantalla.
const datosTuneles = (claro) => ({ ...prefs(claro), 'sitios.listar': [] });

// ───────────────────── 3) Botón de la guía de Gmail (/correo) ─────────────────────
// Un preset de Gmail para que, al elegirlo, aparezca la guía con el botón en su propia línea.
const PRESET_GMAIL = {
  id: 'gmail',
  nombre: 'Gmail',
  host: 'smtp.gmail.com',
  puerto: 587,
  seguridad: 'starttls',
  usuarioFijo: null,
  fuente: 'https://support.google.com/mail/answer/185833',
};
const datosGmail = (claro) => ({
  ...prefs(claro),
  'correo.proveedores': [],
  'correo.presets': [PRESET_GMAIL],
});
const abrirGuiaGmail = async (pag) => {
  await pag.getByRole('button', { name: 'Agregar proveedor' }).first().click();
  await pag.waitForTimeout(700);
  const select = pag.locator('.n-modal .n-base-selection').first();
  await select.click();
  await pag.waitForTimeout(300);
  await pag.keyboard.type('Gmail');
  await pag.waitForTimeout(400);
  await pag.keyboard.press('Enter');
  await pag.waitForTimeout(600);
  const guia = pag.locator('[data-guia-gmail]').first();
  if (await guia.count()) await guia.scrollIntoViewIfNeeded();
  await pag.waitForTimeout(400);
};

// ───────────────────── 4) Color del foco del dominio (/proyectos) ─────────────────────
// Se enfoca el dominio de la primera tarjeta con el teclado para que salga el anillo de foco.
const datosFocoDominio = (claro) => ({ ...prefs(claro) });
const enfocarDominio = async (pag) => {
  const dom = pag.locator('.dominio').first();
  if (await dom.count()) await dom.scrollIntoViewIfNeeded();
  await pag.waitForTimeout(300);
  // Tab pone el navegador en «modalidad teclado»; así el foco programático activa :focus-visible.
  await pag.keyboard.press('Tab');
  await dom.evaluate((el) => el.focus());
  await pag.waitForTimeout(400);
};

// ───────────────────── 5) Interruptor «Mostrar versiones antiguas» (/servicios/versiones/php) ─────
// Catálogo de PHP ficticio con una rama sin soporte (7.4), y la preferencia ya encendida: así se ve
// el interruptor reflejando el valor guardado (el bug era que no se sincronizaba al cargar en diferido).
const fila = (version, extra = {}) => ({
  version,
  instalada: false,
  encendida: false,
  actualizacion: null,
  predeterminada: false,
  huella: 'firmada',
  instancia: null,
  puerto: null,
  bloqueada: false,
  ...extra,
});
const TABLA_PHP = {
  servicio: 'php',
  origen: 'fija',
  fecha: '2026-12-01',
  interruptor: 'pool',
  ramas: [
    {
      rama: '8.4',
      soporte: 'actual',
      finSoporte: '2028-12-31',
      versiones: [fila('8.4.15', { instalada: true, encendida: true, predeterminada: true })],
    },
    {
      rama: '8.3',
      soporte: 'lts',
      finSoporte: '2027-12-31',
      versiones: [fila('8.3.28', { instalada: true, encendida: true })],
    },
    {
      rama: '7.4',
      soporte: 'fin',
      finSoporte: '2022-11-28',
      versiones: [fila('7.4.33')],
    },
  ],
  instancias: [],
};
// Plan de parche benigno (sin actualización pendiente ni versión anterior): evita que el computed
// `phpConAnterior` reviente cuando el puente, sin este dato, devolvería null por cada rama instalada.
const PLAN_PHP = {
  rama: '8.4',
  actual: '8.4.15',
  nueva: null,
  sitiosAfectados: [],
  enUso: false,
  huella: 'firmada',
  preparado: false,
  anteriorGuardado: null,
  anteriorSeBorrara: null,
  avisosExtensiones: [],
};
const datosVersiones = (claro) => ({
  ...prefs(claro, { versionesAntiguas: true }),
  'catalogo.versiones': TABLA_PHP,
  'php.parchePlan': PLAN_PHP,
});
const verInterruptorVersiones = async (pag) => {
  const sw = pag.locator('[data-testid="versiones-antiguas"]').first();
  if (await sw.count()) await sw.scrollIntoViewIfNeeded();
  await pag.waitForTimeout(400);
};

// ───────────────────── 6) Atajo F10 del asistente Zen-Pas (/proyectos) ─────────────────────
const ESTADO_LOBO = {
  local: { disponible: true, modelo: 'llama3.2' },
  locales: [],
  ollama: 'encendido',
  lmstudio: 'desconocido',
  proveedores: [
    { id: 'openai', nombre: 'OpenAI', modelo: 'gpt-4o-mini', sale: true, vision: true },
  ],
};
const datosBotF10 = (claro) => ({
  ...prefs(claro),
  'lobo.estado': ESTADO_LOBO,
  'zenpas.conversaciones': [],
});
const abrirBotConF10 = async (pag) => {
  await pag.keyboard.press('F10');
  await pag.waitForTimeout(1200);
};

// ───────────────────── 7) Menú «⋯» de una versión (/servicios/versiones/php) ─────────────────────
// Una versión instalada y bloqueada: en línea quedan Actualizar, el interruptor, la estrella y
// Desinstalar, y el «⋯» abierto muestra «Resolver» (la acción que casi nunca hace falta).
const TABLA_PHP_MENU = {
  servicio: 'php',
  origen: 'fija',
  fecha: '2026-12-01',
  interruptor: 'pool',
  ramas: [
    {
      rama: '8.4',
      soporte: 'actual',
      finSoporte: '2028-12-31',
      versiones: [fila('8.4.15', { instalada: true, encendida: true, predeterminada: true })],
    },
    {
      rama: '8.3',
      soporte: 'lts',
      finSoporte: '2027-12-31',
      versiones: [fila('8.3.28', { instalada: true, bloqueada: true })],
    },
  ],
  instancias: [],
};
const datosMenuMas = (claro) => ({
  ...prefs(claro),
  'catalogo.versiones': TABLA_PHP_MENU,
  'php.parchePlan': PLAN_PHP,
});
const abrirMenuMas = async (pag) => {
  const b = pag.getByRole('button', { name: 'Más acciones' }).first();
  if (await b.count()) {
    await b.scrollIntoViewIfNeeded();
    await pag.waitForTimeout(200);
    await b.click();
  }
  await pag.waitForTimeout(600);
};

// ───────────────────── 8) Carpeta de datos del servidor (/bases-de-datos) ─────────────────────
const datosCarpetaDatos = (claro) => ({
  ...prefs(claro),
  'bd.carpetaDatos': 'C:\\WolfCoreDev\\data\\mysql\\8.4',
});
const abrirMenuBase = async (pag) => {
  await pag.waitForTimeout(500);
  const b = pag.getByRole('button', { name: /Más acciones/ }).first();
  if (await b.count()) {
    await b.scrollIntoViewIfNeeded();
    await pag.waitForTimeout(200);
    await b.click();
  }
  await pag.waitForTimeout(600);
};

// ───────────────────── 9) Varias bases en el menú del proyecto (/proyectos) ─────────────────────
// Un proyecto con dos bases (CI4 con varios grupos): el menú ofrece una entrada de Adminer por base
// y, como una es de PostgreSQL, «Abrir en pgAdmin».
const ADMINER_PROYECTO_MULTI = {
  base: { motor: 'mysql', base: 'tienda_db', usuario: 'app' },
  // Proyecto CI4 con varios grupos: dos bases MySQL (el motor principal) y una PostgreSQL.
  // En Adminer se ofrecen solo las MySQL; la PostgreSQL queda cubierta por «Abrir en pgAdmin».
  bases: [
    { motor: 'mysql', base: 'tienda_db', usuario: 'app' },
    { motor: 'mysql', base: 'panel_db', usuario: 'app' },
    { motor: 'postgresql', base: 'api_db', usuario: 'app' },
  ],
  url: null,
};
const datosMultibase = (claro) => ({
  ...prefs(claro),
  'adminer.proyecto': ADMINER_PROYECTO_MULTI,
});
const abrirMenuBaseProyecto = async (pag) => {
  const b = pag.getByRole('button', { name: 'Elegir Adminer o phpMyAdmin' }).first();
  if (await b.count()) {
    await b.scrollIntoViewIfNeeded();
    await pag.waitForTimeout(200);
    await b.click();
  }
  await pag.waitForTimeout(800);
};

export const NOVEDADES = [
  {
    archivo: 'bd-carpeta-datos-oscuro',
    ruta: '/bases-de-datos',
    datos: datosCarpetaDatos(false),
    antes: abrirMenuBase,
  },
  {
    archivo: 'bd-carpeta-datos-claro',
    ruta: '/bases-de-datos',
    claro: true,
    datos: datosCarpetaDatos(true),
    antes: abrirMenuBase,
  },
  {
    archivo: 'proyecto-multibase-oscuro',
    ruta: '/proyectos',
    datos: datosMultibase(false),
    antes: abrirMenuBaseProyecto,
  },
  {
    archivo: 'proyecto-multibase-claro',
    ruta: '/proyectos',
    claro: true,
    datos: datosMultibase(true),
    antes: abrirMenuBaseProyecto,
  },
  {
    archivo: 'versiones-menu-mas-oscuro',
    ruta: '/servicios/versiones/php',
    datos: datosMenuMas(false),
    antes: abrirMenuMas,
  },
  {
    archivo: 'versiones-menu-mas-claro',
    ruta: '/servicios/versiones/php',
    claro: true,
    datos: datosMenuMas(true),
    antes: abrirMenuMas,
  },
  {
    archivo: 'optimizar-windows-icono-oscuro',
    ruta: '/herramientas',
    datos: datosOptimizarIcono(false),
    antes: verIconoOptimizar,
  },
  {
    archivo: 'optimizar-windows-icono-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosOptimizarIcono(true),
    antes: verIconoOptimizar,
  },
  {
    archivo: 'tuneles-dominios-descripcion-oscuro',
    ruta: '/tuneles',
    datos: datosTuneles(false),
  },
  {
    archivo: 'tuneles-dominios-descripcion-claro',
    ruta: '/tuneles',
    claro: true,
    datos: datosTuneles(true),
  },
  {
    archivo: 'smtp-gmail-boton-oscuro',
    ruta: '/correo',
    datos: datosGmail(false),
    antes: abrirGuiaGmail,
  },
  {
    archivo: 'smtp-gmail-boton-claro',
    ruta: '/correo',
    claro: true,
    datos: datosGmail(true),
    antes: abrirGuiaGmail,
  },
  {
    archivo: 'proyecto-dominio-foco-oscuro',
    ruta: '/proyectos',
    datos: datosFocoDominio(false),
    antes: enfocarDominio,
  },
  {
    archivo: 'proyecto-dominio-foco-claro',
    ruta: '/proyectos',
    claro: true,
    datos: datosFocoDominio(true),
    antes: enfocarDominio,
  },
  {
    archivo: 'versiones-antiguas-interruptor-oscuro',
    ruta: '/servicios/versiones/php',
    datos: datosVersiones(false),
    antes: verInterruptorVersiones,
  },
  {
    archivo: 'versiones-antiguas-interruptor-claro',
    ruta: '/servicios/versiones/php',
    claro: true,
    datos: datosVersiones(true),
    antes: verInterruptorVersiones,
  },
  {
    archivo: 'bot-f10-oscuro',
    ruta: '/proyectos',
    datos: datosBotF10(false),
    antes: abrirBotConF10,
  },
  {
    archivo: 'bot-f10-claro',
    ruta: '/proyectos',
    claro: true,
    datos: datosBotF10(true),
    antes: abrirBotConF10,
  },
];
