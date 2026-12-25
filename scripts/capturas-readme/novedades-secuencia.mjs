/* global document */
// Pantallas de las novedades 1.0.0 → 1.0.1, en claro y oscuro. Cada entrada:
//   { archivo, ruta, claro?, datos?, antes(pag)? }  (igual que secuencia.mjs del README)
import { pngDegradado } from './imagenes-demo.mjs';

/** Preferencias de la persona para la captura (tema e idioma). Lo demás, valores tranquilos. */
const prefs = (idioma, claro) => ({
  'preferencias.leer': {
    tema: claro ? 'claro' : 'oscuro',
    temaSistemaClaro: 'claro',
    temaSistemaOscuro: 'oscuro',
    idioma,
    acento: null,
    asistenteVisto: true,
    asistenteConfigVisto: true,
    avisoCostoAgentes: true,
    seccionesAvanzadas: false,
    animacionInicio: false,
    animacionesForzadas: false,
    efectoCristal: true,
    versionesAntiguas: false,
  },
});

/** Abre una herramienta por el texto de su tarjeta (sube hasta ella si hace falta). */
const abrir = (nombre) => async (pag) => {
  await pag.getByText(nombre, { exact: true }).first().click();
  await pag.waitForTimeout(1500);
};

const IMG_DEMO = pngDegradado();
const GALERIA = [
  'Un zorro con gafas leyendo un libro',
  'Ciudad futurista al atardecer',
  'Logo minimalista de un lobo',
  'Bodegón de frutas en acuarela',
].map((prompt, i) => ({
  archivo: `demo-${i + 1}.png`,
  prompt,
  proveedor: 'gemini',
  modelo: 'gemini-2.5-flash-image',
  tamano: 'cuadrada',
  estilo: i === 3 ? 'acuarela' : 'ninguno',
  editada: false,
  fecha: `2026-12-25T1${i}:00:00Z`,
}));

/** Datos del puente para «Crear imágenes»: clave de Gemini puesta y una galería de ejemplo. */
const datosCrearImagenes = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'imagenes.claves': { gemini: true, openai: false },
  'imagenes.listar': GALERIA,
  'imagenes.leer': { base64: IMG_DEMO, tipo: 'image/png' },
});

// ───────────────────────── Explorador de datos (/bases-de-datos) ─────────────────────────
const datosExplorador = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'bd.listar': [
    { nombre: 'tienda_demo', tamanoBytes: 90177536 },
    { nombre: 'panel_demo', tamanoBytes: 12582912 },
    { nombre: 'blog_demo', tamanoBytes: 42991616 },
  ],
  'adminer.disponibilidad': { instalado: true, version: '5.4.1', puerto: 8090, disponible: true },
  'phpmyadmin.disponibilidad': { disponible: true },
  'dbeaver.estado': { estado: 'instalar', version: null },
  'bd.esquema': {
    motor: 'mysql',
    base: 'tienda_demo',
    truncado: false,
    tablas: [
      {
        esquema: '',
        nombre: 'clientes',
        tipo: 'tabla',
        indices: [],
        clavesForaneas: [],
        clavesEntrantes: [],
        columnas: [
          { nombre: 'id', tipo: 'bigint', nulo: false, porDefecto: null, primaria: true },
          {
            nombre: 'nombre',
            tipo: 'varchar(120)',
            nulo: false,
            porDefecto: null,
            primaria: false,
          },
          {
            nombre: 'correo',
            tipo: 'varchar(180)',
            nulo: false,
            porDefecto: null,
            primaria: false,
          },
          { nombre: 'creado', tipo: 'datetime', nulo: true, porDefecto: null, primaria: false },
        ],
      },
      {
        esquema: '',
        nombre: 'pedidos',
        tipo: 'tabla',
        indices: [],
        clavesForaneas: [],
        clavesEntrantes: [],
        columnas: [
          { nombre: 'id', tipo: 'bigint', nulo: false, porDefecto: null, primaria: true },
          { nombre: 'cliente_id', tipo: 'bigint', nulo: false, porDefecto: null, primaria: false },
          {
            nombre: 'total',
            tipo: 'decimal(10,2)',
            nulo: false,
            porDefecto: null,
            primaria: false,
          },
          {
            nombre: 'estado',
            tipo: 'varchar(20)',
            nulo: false,
            porDefecto: 'nuevo',
            primaria: false,
          },
        ],
      },
      {
        esquema: '',
        nombre: 'productos',
        tipo: 'tabla',
        indices: [],
        clavesForaneas: [],
        clavesEntrantes: [],
        columnas: [],
      },
    ],
  },
  'bd.exploradorFilas': {
    columnas: ['id', 'nombre', 'correo', 'creado'],
    filas: [
      { id: 1, nombre: 'Ana Pérez', correo: 'ana@tienda-demo.test', creado: '2026-11-02 10:14:00' },
      {
        id: 2,
        nombre: 'Luis Gómez',
        correo: 'luis@tienda-demo.test',
        creado: '2026-11-03 09:02:00',
      },
      { id: 3, nombre: 'Marta Ruiz', correo: 'marta@tienda-demo.test', creado: null },
    ],
    pagina: 0,
    tamano: 50,
    hayMas: false,
  },
});
const verBloqueDatos = async (pag) => {
  await pag.waitForTimeout(700);
  const b = pag.locator('.bloque-datos').first();
  if (await b.count()) await b.scrollIntoViewIfNeeded();
  else
    await pag
      .getByText('Herramientas para ver sus datos', { exact: false })
      .first()
      .scrollIntoViewIfNeeded();
  await pag.waitForTimeout(400);
};
const abrirExplorador = async (pag) => {
  await pag.waitForTimeout(600);
  await pag.getByText('Ver datos', { exact: true }).first().click();
  await pag.waitForSelector('[data-testid="explorador"]');
  await pag.waitForSelector('[data-testid="explorador-tabla"]');
  await pag.locator('[data-testid="explorador-tabla"]').first().click();
  await pag.waitForSelector('[data-testid="explorador-grid"]');
  await pag.waitForTimeout(400);
};

// ───────────────────────── Traducir y explicar (/depuracion) ─────────────────────────
const datosTraducir = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'depuracion.estado': { activo: true },
  'errores.lista': [
    {
      huella: 'e1',
      tipo: 'TypeError',
      mensaje: "Cannot read properties of undefined (reading 'nombre')",
      archivo: 'resources/js/carrito.js',
      linea: 42,
      sitioId: 'demo',
      veces: 3,
      primera: '2026-12-24T09:00:00Z',
      ultima: '2026-12-24T10:10:00Z',
      traza: ['at carrito.js:42:13', 'at procesar (carrito.js:88:5)'],
      fuenteId: 'navegador',
    },
  ],
  // elegirError() pide errores.leer(huella): devolvemos el error completo.
  'errores.leer': {
    huella: 'e1',
    tipo: 'TypeError',
    mensaje: "Cannot read properties of undefined (reading 'nombre')",
    archivo: 'resources/js/carrito.js',
    linea: 42,
    sitioId: 'demo',
    veces: 3,
    primera: '2026-12-24T09:00:00Z',
    ultima: '2026-12-24T10:10:00Z',
    traza: ['at carrito.js:42:13', 'at procesar (carrito.js:88:5)'],
    fuenteId: 'navegador',
  },
  'agente.traducir': {
    texto:
      'Error de tipo: se intentó leer la propiedad «nombre» de un valor indefinido en resources/js/carrito.js, línea 42. Suele pasar cuando el objeto del producto aún no se ha cargado. Compruebe que el producto existe antes de usarlo, por ejemplo con «if (producto)».',
    local: true,
    motor: 'qwen2.5-coder:7b',
  },
  'chat.estado': {
    local: { disponible: true, modelo: 'qwen2.5-coder:7b' },
    locales: [
      {
        motor: 'ollama',
        puerto: 11434,
        modelo: 'qwen2.5-coder:7b',
        embedding: false,
        vision: false,
      },
    ],
    ollama: 'encendido',
    lmstudio: 'apagado',
    proveedores: [],
    combos: [],
  },
});
const abrirTraducir = async (pag) => {
  await pag.waitForTimeout(600);
  // La vista abre en «Volcados»; vamos a «Errores».
  await pag.getByText('Errores', { exact: true }).first().click();
  await pag.waitForSelector('.lista-errores li[role="button"]');
  await pag.locator('.lista-errores li[role="button"]').first().click();
  await pag.waitForSelector('[data-testid="traducir-accion"]');
  await pag.locator('[data-testid="traducir-accion"]').click();
  await pag.waitForSelector('[data-testid="traducir-texto"]');
  await pag.waitForTimeout(400);
};

// ───────────────────── Revisar proyecto (paraguas con pestañas) /herramientas ─────────────────────
const CHAT_ESTADO = {
  local: { disponible: true, modelo: 'qwen2.5-coder:7b' },
  locales: [
    { motor: 'ollama', puerto: 11434, modelo: 'qwen2.5-coder:7b', embedding: false, vision: false },
  ],
  ollama: 'encendido',
  lmstudio: 'apagado',
  proveedores: [],
  combos: [],
};
const datosParaguas = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'chat.estado': CHAT_ESTADO,
  // Seguridad: auditoría con hallazgos del programa y auditorías propias .md.
  'auditoria.estado': { enCurso: null, ultimo: null },
  'auditoria.iniciar': {
    inicio: '2026-12-24T10:00:00Z',
    duracionMs: 4200,
    estado: 'lista',
    url: 'http://tienda-demo.test/',
    conSondas: true,
    archivosMirados: 214,
    hallazgos: [
      {
        tipo: 'inyeccion_sql',
        nivel: 'critico',
        total: 1,
        casos: [
          {
            donde: 'app/Http/Controllers/BuscarController.php:48',
            detalle: 'DB::select("... WHERE nombre LIKE \'%$termino%\'")',
          },
        ],
      },
      {
        tipo: 'sin_cabeceras',
        nivel: 'medio',
        total: 1,
        casos: [{ donde: 'http://tienda-demo.test/', detalle: 'Falta Content-Security-Policy' }],
      },
    ],
    personalizados: [
      {
        nombre: 'Panel de administración sin proteger',
        nivel: 'alto',
        mensaje: 'La ruta /admin respondió 200 sin pedir acceso.',
        donde: '/admin',
        detalle: 'HTTP 200',
        arreglo: 'Exija sesión de administrador en el middleware de /admin.',
      },
      {
        nombre: 'Cabecera de versión del framework',
        nivel: 'bajo',
        mensaje: 'La respuesta revela la versión del framework.',
        donde: 'http://tienda-demo.test/',
        detalle: 'X-Powered-By: Laravel',
      },
    ],
    capturas: [],
  },
  // Recorridos: lista, credenciales de prueba y último recorrido con evidencia.
  'recorridos.listar': [
    { nombre: 'Acceso de un cliente', pasos: 5 },
    { nombre: 'Compra de un producto', pasos: 8 },
  ],
  'recorridos.listarCredencialesPrueba': ['usuario', 'clave'],
  'recorridos.estado': {
    enCurso: false,
    ultimo: {
      nombre: 'Acceso de un cliente',
      ok: true,
      pasos: [
        {
          indice: 0,
          paso: { tipo: 'ir', ruta: '/acceder' },
          ok: true,
          ms: 420,
          captura: 'paso-0.png',
        },
        {
          indice: 1,
          paso: { tipo: 'escribir', campo: 'correo', valor: { texto: 'ana@tienda-demo.test' } },
          ok: true,
          ms: 120,
          captura: 'paso-1.png',
        },
        {
          indice: 2,
          paso: { tipo: 'escribir', campo: 'clave', valor: { secreto: 'recorrido:acceso:clave' } },
          ok: true,
          ms: 110,
          captura: 'paso-2.png',
        },
        {
          indice: 3,
          paso: { tipo: 'pulsar', objetivo: 'Entrar' },
          ok: true,
          ms: 300,
          captura: 'paso-3.png',
        },
        {
          indice: 4,
          paso: { tipo: 'verTexto', texto: 'Panel' },
          ok: true,
          ms: 90,
          captura: 'paso-4.png',
        },
      ],
    },
  },
});
const abrirParaguas = async (pag) => {
  await pag.waitForTimeout(500);
  await pag.evaluate(() => {
    const e = document.querySelector('[data-herramienta="revisarProyecto"]');
    const b = e && (e.matches('button') ? e : (e.querySelector('button') ?? e));
    if (b) b.click();
  });
  await pag.waitForTimeout(500);
  await pag.locator('[data-testid="revisar-abrir"]').first().click();
  // El modal trae las pestañas Funcionamiento/Seguridad/Recorridos (la última solo existe aquí).
  await pag.getByText('Recorridos', { exact: true }).first().waitFor({ state: 'visible' });
  await pag.waitForTimeout(700);
};
const abrirPestana = (nombre) => async (pag) => {
  await abrirParaguas(pag);
  // El elemento de pestaña de Naive, para no chocar con textos iguales en los paneles ocultos.
  const tab = pag.locator('.n-tabs-tab', { hasText: nombre }).first();
  if (await tab.count()) await tab.click();
  else await pag.getByText(nombre, { exact: true }).first().click();
  await pag.waitForTimeout(600);
};
const abrirSeguridad = async (pag) => {
  await abrirPestana('Seguridad')(pag);
  await pag.waitForSelector('[data-testid="auditar-iniciar"]');
  await pag.locator('[data-testid="auditar-iniciar"]').click();
  await pag.waitForSelector('[data-testid="auditar-personalizados"]');
  // Lo nuevo de 1.0.1 son las auditorías propias .md: las traemos a la vista.
  await pag.locator('[data-testid="auditar-personalizados"]').scrollIntoViewIfNeeded();
  await pag.waitForTimeout(500);
};
const abrirProbarIa = async (pag) => {
  await abrirPestana('Recorridos')(pag);
  await pag.waitForSelector('[data-testid="recorridos-probar-ia"]');
  await pag.locator('[data-testid="recorridos-probar-ia"]').click();
  await pag.waitForSelector('[data-testid="recorridos-panel-ia"]');
  const desc = pag
    .locator('#recorridos-descripcion, [data-testid="recorridos-descripcion"]')
    .first();
  if (await desc.count())
    await desc.fill(
      'Ir a /acceder, escribir el correo y la clave, pulsar «Entrar» y comprobar que aparece «Panel».',
    );
  await pag.waitForTimeout(500);
};

// ───────────────────── Editar con IA: revisión cambio a cambio /herramientas ─────────────────────
const datosEditarIa = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'chat.estado': CHAT_ESTADO,
  'agente.asistentes': [],
  'agente.archivos': ['resources/css/app.css', 'resources/views/inicio.blade.php'],
  'agente.sesiones': [
    {
      id: '11111111-1111-4111-8111-111111111111',
      sitioId: 'demo',
      fecha: '2026-12-20T10:00:00Z',
      titulo: 'Ponga verde el botón de comprar',
      archivos: 2,
      pendientes: 3,
      aceptados: 0,
    },
  ],
  'agente.sesion': {
    id: '11111111-1111-4111-8111-111111111111',
    sitioId: 'demo',
    creada: '2026-12-20T10:00:00Z',
    turnos: [
      {
        peticion: 'Ponga verde el botón de comprar, con esquinas redondeadas, y cambie el título',
        respuesta:
          'El botón queda en verde y redondeado, y el título de la portada es más claro para quien llega por primera vez.',
        motor: 'qwen2.5-coder:7b',
        fecha: '2026-12-20T10:00:00Z',
        pasos: [
          { que: 'leer', detalle: 'resources/css/app.css' },
          { que: 'editar', detalle: 'resources/css/app.css' },
          { que: 'editar', detalle: 'resources/views/inicio.blade.php' },
        ],
        archivos: ['resources/css/app.css', 'resources/views/inicio.blade.php'],
        aMedias: false,
      },
    ],
    archivos: [
      {
        ruta: 'resources/css/app.css',
        tipo: 'cambia',
        mas: 2,
        menos: 1,
        pendientes: 1,
        aceptados: 0,
        ajeno: false,
        partes: [
          { tipo: 'igual', texto: '.comprar {\n  color: white;\n' },
          {
            tipo: 'bloque',
            n: 0,
            quita: '  background: gray;\n',
            pone: '  background: #15803d;\n  border-radius: 999px;\n',
            estado: 'pendiente',
          },
          { tipo: 'igual', texto: '  padding: 12px 20px;\n}\n' },
        ],
      },
      {
        ruta: 'resources/views/inicio.blade.php',
        tipo: 'cambia',
        mas: 2,
        menos: 2,
        pendientes: 2,
        aceptados: 0,
        ajeno: false,
        partes: [
          { tipo: 'igual', texto: '<header>\n' },
          {
            tipo: 'bloque',
            n: 0,
            quita: '  <h1>Bienvenido</h1>\n',
            pone: '  <h1>Café de altura, tostado cada semana</h1>\n',
            estado: 'pendiente',
          },
          {
            tipo: 'igual',
            texto: '</header>\n<main>\n  @include("productos")\n</main>\n<footer>\n',
          },
          {
            tipo: 'bloque',
            n: 1,
            quita: '  <p>Abierto de lunes a sábado</p>\n',
            pone: '  <p>Abierto todos los días</p>\n',
            estado: 'pendiente',
          },
          { tipo: 'igual', texto: '</footer>\n' },
        ],
      },
    ],
  },
  'agente.explicar': {
    texto:
      'Cambia el fondo gris del botón por un verde y le redondea las esquinas. El verde se asocia a «seguir adelante», así que el botón de comprar destaca más, y 999px hace que las esquinas queden totalmente redondas sea cual sea su alto.',
    local: true,
    motor: 'qwen2.5-coder:7b',
  },
});
const abrirEditarIa = async (pag) => {
  await pag.evaluate(() => globalThis.localStorage.setItem('wc-editar-ia-aprender', '1'));
  await pag.evaluate(() => {
    const e = document.querySelector('[data-herramienta="editarIa"]');
    const b = e && (e.matches('button') ? e : (e.querySelector('button') ?? e));
    if (b) b.click();
  });
  await pag.waitForSelector('[data-testid="cambio-archivo"]');
  await pag.waitForTimeout(1200);
};

export const NOVEDADES = [
  {
    archivo: 'editar-ia-revision-oscuro',
    ruta: '/herramientas',
    datos: datosEditarIa('es', false),
    antes: abrirEditarIa,
  },
  {
    archivo: 'editar-ia-revision-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosEditarIa('es', true),
    antes: abrirEditarIa,
  },
  {
    archivo: 'revisar-proyecto-oscuro',
    ruta: '/herramientas',
    datos: datosParaguas('es', false),
    antes: abrirParaguas,
  },
  {
    archivo: 'revisar-proyecto-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosParaguas('es', true),
    antes: abrirParaguas,
  },
  {
    archivo: 'revisar-seguridad-oscuro',
    ruta: '/herramientas',
    datos: datosParaguas('es', false),
    antes: abrirSeguridad,
  },
  {
    archivo: 'revisar-seguridad-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosParaguas('es', true),
    antes: abrirSeguridad,
  },
  {
    archivo: 'recorridos-oscuro',
    ruta: '/herramientas',
    datos: datosParaguas('es', false),
    antes: abrirPestana('Recorridos'),
  },
  {
    archivo: 'recorridos-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosParaguas('es', true),
    antes: abrirPestana('Recorridos'),
  },
  {
    archivo: 'probar-ia-oscuro',
    ruta: '/herramientas',
    datos: datosParaguas('es', false),
    antes: abrirProbarIa,
  },
  {
    archivo: 'probar-ia-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosParaguas('es', true),
    antes: abrirProbarIa,
  },
  {
    archivo: 'herramientas-datos-oscuro',
    ruta: '/bases-de-datos',
    datos: datosExplorador('es', false),
    antes: verBloqueDatos,
  },
  {
    archivo: 'herramientas-datos-claro',
    ruta: '/bases-de-datos',
    claro: true,
    datos: datosExplorador('es', true),
    antes: verBloqueDatos,
  },
  {
    archivo: 'explorador-datos-oscuro',
    ruta: '/bases-de-datos',
    datos: datosExplorador('es', false),
    antes: abrirExplorador,
  },
  {
    archivo: 'explorador-datos-claro',
    ruta: '/bases-de-datos',
    claro: true,
    datos: datosExplorador('es', true),
    antes: abrirExplorador,
  },
  {
    archivo: 'traducir-explicar-oscuro',
    ruta: '/depuracion',
    datos: datosTraducir('es', false),
    antes: abrirTraducir,
  },
  {
    archivo: 'traducir-explicar-claro',
    ruta: '/depuracion',
    claro: true,
    datos: datosTraducir('es', true),
    antes: abrirTraducir,
  },
  {
    archivo: 'crear-imagenes-oscuro',
    ruta: '/herramientas',
    datos: datosCrearImagenes('es', false),
    antes: abrir('Crear imágenes'),
  },
  {
    archivo: 'crear-imagenes-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosCrearImagenes('es', true),
    antes: abrir('Crear imágenes'),
  },
];
