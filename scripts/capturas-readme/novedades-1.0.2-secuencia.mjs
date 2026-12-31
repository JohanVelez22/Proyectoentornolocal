/* global document, window */
// Pantallas de las novedades 1.0.1 → 1.0.2, en claro y oscuro. Cada entrada:
//   { archivo, ruta, claro?, datos?, antes(pag)? }  (igual que secuencia.mjs del README)
// TODO (ficticio): WireGuard, Optimizar Windows, dominios/subdominios, Let's Encrypt, SMB (camino 3).
// Datos obviamente inventados: dominios .test/example.com, claves enmascaradas o de ejemplo,
// 127.0.0.1 o IPs de documentación (192.0.2.x / 203.0.113.x), usuario «demo», sin Wi-Fi real.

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

/** Abre una herramienta por su id (la tarjeta lleva data-herramienta="<id>"). */
const abrirHerr = (id) => async (pag) => {
  await pag.evaluate((hid) => {
    const e = document.querySelector(`[data-herramienta="${hid}"]`);
    const b = e && (e.matches('button') ? e : (e.querySelector('button') ?? e));
    if (b) b.click();
  }, id);
  await pag.waitForTimeout(1500);
};

// ───────────────────────── WireGuard asistido (/herramientas) ─────────────────────────
const DETALLE_WG = {
  nombre: 'oficina-demo',
  privadaEnmascarada: '••••••••••••••••••••••••••••••••••••••••••••',
  publica: 'kR9f2DEMOpublicKeyNoReal0000000000000000000=',
  direcciones: ['10.8.0.2/24'],
  dns: ['1.1.1.1'],
  listenPort: 51820,
  pares: [
    {
      publicKey: 'srv0DEMOserverKeyNoReal1111111111111111111=',
      endpoint: 'vpn.example.com:51820',
      allowedIPs: ['0.0.0.0/0'],
    },
  ],
};
const datosWireguard = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'wireguard.programaInstalado': true,
  'wireguard.listar': [
    {
      nombre: 'oficina-demo',
      direcciones: ['10.8.0.2/24'],
      endpoint: 'vpn.example.com:51820',
      tienePrivada: true,
    },
    {
      nombre: 'casa-demo',
      direcciones: ['10.9.0.2/24'],
      endpoint: 'casa.example.com:51820',
      tienePrivada: true,
    },
  ],
  'wireguard.estado': 'inactivo',
  'wireguard.detalle': DETALLE_WG,
});
const abrirWireguard = async (pag) => {
  await abrirHerr('wireguard')(pag);
  await pag.waitForTimeout(600);
};

// ───────────────────────── Optimizar Windows (/herramientas) ─────────────────────────
const VISTA_OPTIM = [
  {
    id: 'priv-advertising-id',
    categoria: 'privacidad',
    necesitaAdmin: false,
    minimo: true,
    yaAplicado: false,
  },
  {
    id: 'priv-tailored',
    categoria: 'privacidad',
    necesitaAdmin: false,
    minimo: true,
    yaAplicado: false,
  },
  {
    id: 'priv-start-track',
    categoria: 'privacidad',
    necesitaAdmin: false,
    minimo: true,
    yaAplicado: false,
  },
  {
    id: 'priv-contenido-sugerido',
    categoria: 'privacidad',
    necesitaAdmin: false,
    minimo: true,
    yaAplicado: false,
  },
  {
    id: 'ui-transparencia',
    categoria: 'visual',
    necesitaAdmin: false,
    minimo: true,
    yaAplicado: false,
  },
  {
    id: 'ui-animaciones',
    categoria: 'visual',
    necesitaAdmin: false,
    minimo: true,
    yaAplicado: false,
  },
  { id: 'svc-xbox', categoria: 'servicios', necesitaAdmin: true, minimo: false, yaAplicado: false },
  {
    id: 'svc-mapas',
    categoria: 'servicios',
    necesitaAdmin: true,
    minimo: false,
    yaAplicado: false,
  },
  {
    id: 'energia-alto-rendimiento',
    categoria: 'energia',
    necesitaAdmin: true,
    minimo: false,
    yaAplicado: false,
    noDisponible: false,
  },
];
const datosOptimizar = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'optimizar.vistaPrevia': VISTA_OPTIM,
  'optimizar.pendiente': [],
});
const abrirOptimizar = async (pag) => {
  await abrirHerr('optimizarWindows')(pag);
  await pag.waitForTimeout(600);
};

// ───────────────────── Let's Encrypt: certificados y aviso de vencimiento (/confianza) ─────────────────────
// La vista Certificados ya toma CA/HTTPS/confianza de datos-demo.mjs; aquí solo los certificados ACME.
const CERTS_LE = [
  {
    id: 'example.com',
    dominios: ['example.com', 'www.example.com'],
    emitido: '2026-10-02T09:00:00Z',
    caducidad: '2026-12-30T09:00:00Z',
    diasRestantes: 3,
    renovar: true,
  },
  {
    id: 'panel.example.org',
    dominios: ['panel.example.org'],
    emitido: '2026-11-10T09:00:00Z',
    caducidad: '2027-01-20T09:00:00Z',
    diasRestantes: 24,
    renovar: true,
  },
  {
    id: 'blog.example.net',
    dominios: ['blog.example.net'],
    emitido: '2026-12-05T09:00:00Z',
    caducidad: '2027-03-05T09:00:00Z',
    diasRestantes: 68,
    renovar: false,
  },
];
const datosLetsEncrypt = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'acme.estado': null,
  'acme.terminos': 'https://letsencrypt.org/repository/',
  'acme.listar': CERTS_LE,
});
const abrirLetsEncrypt = async (pag) => {
  await pag.waitForTimeout(800);
  await pag.locator('[data-testid="lets-encrypt"]').scrollIntoViewIfNeeded();
  await pag.waitForTimeout(500);
};

// ───────────────────── Dominios y subdominios del proyecto (/proyectos) ─────────────────────
// Los dominios salen del propio sitio (ya en datos-demo.mjs: tienda-demo con comodín + api/admin/panel).
const datosDominios = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'git.estado': {
    rama: 'main',
    cambiosLocales: 0,
    adelante: 0,
    atras: 0,
    remoto: 'https://github.com/ejemplo/tienda-demo.git',
  },
  'remotos.estado': { activo: false },
});
const abrirDominios = async (pag) => {
  await pag.getByRole('button', { name: 'Detalles' }).last().click();
  await pag.waitForTimeout(900);
  const sec = pag.locator('.dominios').first();
  await sec.scrollIntoViewIfNeeded();
  await pag.waitForTimeout(300);
  const toggle = sec.locator('button[aria-expanded]').first();
  if (await toggle.count()) await toggle.click();
  await pag.waitForTimeout(600);
  await sec.scrollIntoViewIfNeeded();
  await pag.waitForTimeout(300);
};

// ───────────────────── SMB / dos paneles: transferencia en Conexión remota (/herramientas) ─────────────────────
// La vista de dos paneles necesita una sesión SSH «activa». El puente mejorado registra `on(...)` y
// expone window.__emitirPuente; aquí conectamos a un servidor guardado y avisamos de «conectado».
const HOST_SMB = {
  id: 'host-demo',
  nombre: 'Servidor demo',
  protocolo: 'ssh',
  host: 'servidor-demo',
  puerto: 22,
  usuario: 'demo',
  auth: 'contrasena',
  rutaClave: null,
  agente: false,
  keepalive: true,
  grupo: 'Demo',
  pantalla: 'completa',
  administrar: false,
  recordarContrasena: true,
};
const entradaFs = (nombre, carpeta, bytes, dias) => ({
  nombre,
  carpeta,
  enlace: false,
  bytes: carpeta ? null : (bytes ?? 0),
  modificado: Date.now() - (dias ?? 2) * 86400000,
});
const CARPETA_REMOTA = {
  ruta: '/var/www/demo.test',
  superior: '/var/www',
  recortada: false,
  entradas: [
    entradaFs('app', true),
    entradaFs('public', true),
    entradaFs('storage', true),
    entradaFs('vendor', true),
    entradaFs('.env', false, 820, 5),
    entradaFs('composer.json', false, 2480, 7),
    entradaFs('artisan', false, 1680, 7),
    entradaFs('README.md', false, 3120, 10),
  ],
};
const CARPETA_LOCAL = {
  ruta: 'C:\\Users\\demo\\Proyectos',
  superior: 'C:\\Users\\demo',
  cortada: false,
  entradas: [
    entradaFs('tienda-demo', true),
    entradaFs('api-demo', true),
    entradaFs('blog-demo', true),
    entradaFs('notas.md', false, 1240, 3),
    entradaFs('backup.sql', false, 48200, 1),
  ],
};
const CARPETA_RED = {
  ruta: '\\\\nas-demo\\compartido',
  superior: null,
  cortada: false,
  entradas: [
    entradaFs('respaldos', true),
    entradaFs('imagenes', true),
    entradaFs('documentos', true),
    entradaFs('lista-precios.xlsx', false, 18400, 2),
    entradaFs('informe-2026.pdf', false, 92400, 4),
  ],
};
const datosSmb = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'terminalRemota.hosts': [HOST_SMB],
  'terminalRemota.hayContrasena': true,
  'terminalRemota.conectar': { id: 'sesion-demo' },
  'herramientas.fuenteTerminalesEstado': [],
  'terminalRemota.archivos': CARPETA_REMOTA,
  'archivosLocales.unidades': [
    { ruta: 'C:\\', etiqueta: 'Sistema', tipo: 'fijo', total: 512000000000, libre: 210000000000 },
  ],
  'archivosLocales.listar': CARPETA_LOCAL,
  'archivosRed.listar': CARPETA_RED,
  'archivosRed.agregados': ['\\\\nas-demo\\compartido'],
});
const abrirSmb = (modo) => async (pag) => {
  await abrirHerr('terminalRemota')(pag);
  await pag.waitForTimeout(500);
  await pag
    .locator('[data-testid=tr-panel]')
    .getByRole('button', { name: 'Conectar', exact: true })
    .first()
    .click();
  await pag.waitForTimeout(900);
  await pag.evaluate(() => {
    window.__emitirPuente('terminal:estado', {
      id: 'sesion-demo',
      fase: 'conectado',
      grabando: false,
      ecoLocal: false,
    });
    window.__emitirPuente('terminal:datos', {
      id: 'sesion-demo',
      datos: 'Bienvenido a servidor-demo (Ubuntu 24.04 LTS)\r\ndemo@servidor-demo:~$ ',
    });
  });
  await pag.waitForTimeout(500);
  await pag.locator('[data-testid=tr-ver-archivos]').click();
  await pag.waitForTimeout(700);
  // Modo dos paneles (estilo WinSCP): aparece el panel local junto al remoto.
  await pag.locator('[data-testid=tr-dos-paneles]').click();
  await pag.waitForTimeout(800);
  if (modo === 'navegar') {
    // Llevar el panel local a la carpeta de red (SMB): muestra su contenido junto al remoto.
    const campo = pag.locator('[data-testid=tr-local-ruta] input');
    await campo.fill('\\\\nas-demo\\compartido');
    await campo.press('Enter');
    await pag.waitForTimeout(800);
  } else if (modo === 'modal') {
    // Modal de recurso de red (camino 3): entrada \\servidor\recurso, la pista de seguridad
    // y el recurso ya añadido. Es la UI más clara de SMB.
    await pag.locator('[data-testid=tr-local-red]').click();
    await pag.waitForTimeout(700);
  }
};

// ───────── Pestañas de «Optimizar Windows»: Inicio, Aplicaciones, Servidores DNS (/herramientas) ─────────
// Abre la tarjeta Optimizar Windows y pasa a una de sus pestañas por su texto (NTabs).
const abrirPestana = (etiqueta) => async (pag) => {
  await abrirHerr('optimizarWindows')(pag);
  await pag.waitForTimeout(500);
  await pag.locator('.n-tabs-tab', { hasText: etiqueta }).first().click();
  await pag.waitForTimeout(1100);
};

// Programas de inicio: nombres inventados; una entrada deshabilitada y una crítica (solo-lectura).
const INICIO_DEMO = [
  {
    id: 'hkcu-run|Ejemplo Updater',
    nombre: 'Ejemplo Updater',
    comando: 'C:\\Program Files\\Ejemplo\\updater.exe',
    ubicacion: 'hkcu-run',
    habilitado: true,
    necesitaAdmin: false,
    critico: false,
    aviso: null,
  },
  {
    id: 'hkcu-run|Demo Sync',
    nombre: 'Demo Sync',
    comando: 'C:\\Users\\demo\\AppData\\Local\\DemoSync\\sync.exe',
    ubicacion: 'hkcu-run',
    habilitado: true,
    necesitaAdmin: false,
    critico: false,
    aviso: null,
  },
  {
    id: 'hkcu-carpeta|Notas Demo',
    nombre: 'Notas Demo',
    comando: 'C:\\Users\\demo\\AppData\\Local\\NotasDemo\\notas.exe',
    ubicacion: 'hkcu-carpeta',
    habilitado: false,
    necesitaAdmin: false,
    critico: false,
    aviso: null,
  },
  {
    id: 'hkcu-run|Audio del equipo',
    nombre: 'Audio del equipo',
    comando: 'C:\\Program Files\\Audio Demo\\panel.exe',
    ubicacion: 'hkcu-run',
    habilitado: true,
    necesitaAdmin: false,
    critico: false,
    aviso: 'oem',
  },
  {
    id: 'hkcu-run|Seguridad de Windows',
    nombre: 'Seguridad de Windows',
    comando: 'C:\\Windows\\System32\\SecurityHealthSystray.exe',
    ubicacion: 'hkcu-run',
    habilitado: true,
    necesitaAdmin: false,
    critico: true,
    aviso: null,
  },
];
const datosInicio = (idioma, claro) => ({
  ...datosOptimizar(idioma, claro),
  'inicio.listar': INICIO_DEMO,
  'inicio.pendiente': [],
});

// Aplicaciones de Windows: nombres públicos reales de la Store (lista cerrada de la app). Los
// productId coinciden con el catálogo del núcleo (desinstalarApps.ts), para que la captura muestre
// «Reinstalar desde Microsoft Store» en las que lo tienen y «Búsquela…» en las que no.
const APPS_DEMO = [
  { id: 'copilot', nombre: 'Microsoft Copilot', productId: 'xp9cxngppj97xx' },
  { id: 'clipchamp', nombre: 'Clipchamp', productId: '9p1j8s7ccwwt' },
  { id: 'todo', nombre: 'Microsoft To Do', productId: '9nblggh5r558' },
  { id: 'solitaire', nombre: 'Microsoft Solitaire Collection', productId: '9wzdncrfhwd2' },
  { id: 'bingNews', nombre: 'Microsoft News', productId: null },
  { id: 'bingWeather', nombre: 'MSN Weather', productId: null },
  { id: 'getStarted', nombre: 'Tips', productId: null },
  { id: 'teams', nombre: 'Microsoft Teams', productId: null },
  { id: 'phoneLink', nombre: 'Phone Link', productId: null },
];
const datosApps = (idioma, claro) => ({
  ...datosOptimizar(idioma, claro),
  'appsWindows.listar': APPS_DEMO,
});

// Servidores DNS: interfaces inventadas (Ethernet en Cloudflare, Wi-Fi en automático), GUID enmascarados.
const DNS_DEMO = {
  proveedores: [
    { id: 'automatico', nombre: 'Automático (DHCP)' },
    { id: 'cloudflare', nombre: 'Cloudflare' },
    { id: 'google', nombre: 'Google' },
    { id: 'quad9', nombre: 'Quad9' },
  ],
  interfaces: [
    {
      id: '00000000-0000-0000-0000-000000000001',
      nombre: 'Ethernet',
      proveedor: 'cloudflare',
      ipv4: ['1.1.1.1', '1.0.0.1'],
      ipv6: ['2606:4700:4700::1111', '2606:4700:4700::1001'],
    },
    {
      id: '00000000-0000-0000-0000-000000000002',
      nombre: 'Wi-Fi',
      proveedor: 'automatico',
      ipv4: [],
      ipv6: [],
    },
  ],
};
const datosDns = (idioma, claro) => ({
  ...datosOptimizar(idioma, claro),
  'dnsSistema.listar': DNS_DEMO,
  'dnsSistema.hayEstado': true,
});

// Limpieza de disco con la Papelera: tamaño inventado y la Papelera marcada aparte (definitivo).
const LIMPIEZA_DEMO = [
  {
    categoria: 'temp',
    archivos: 1248,
    bytes: 742 * 1024 * 1024,
    bloqueada: null,
    marcada: true,
    borrado: 'definitivo',
    carpetas: [],
    truncado: false,
    ilegibles: 0,
  },
  {
    categoria: 'cache-chrome',
    archivos: 860,
    bytes: 410 * 1024 * 1024,
    bloqueada: null,
    marcada: true,
    borrado: 'definitivo',
    carpetas: [],
    truncado: false,
    ilegibles: 0,
  },
  {
    categoria: 'wolfcore-registros',
    archivos: 42,
    bytes: 18 * 1024 * 1024,
    bloqueada: null,
    marcada: false,
    borrado: 'papelera',
    carpetas: [],
    truncado: false,
    ilegibles: 0,
  },
  {
    categoria: 'papelera',
    archivos: 73,
    bytes: 1536 * 1024 * 1024,
    bloqueada: null,
    marcada: false,
    borrado: 'definitivo',
    carpetas: [],
    truncado: false,
    ilegibles: 0,
  },
];
const datosPapelera = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'limpiezaDisco.analizar': LIMPIEZA_DEMO,
});
const abrirPapelera = async (pag) => {
  await abrirHerr('limpiezaDisco')(pag);
  await pag.waitForTimeout(400);
  await pag.locator('button', { hasText: 'Analizar' }).first().click();
  await pag.waitForTimeout(1200);
};

// ───────────────────── «Mi red»: equipos con un posible intruso (/herramientas) ─────────────────────
// Reglas de datos (QA): IPs solo 192.168.1.x; MAC solo del bloque de documentación 00:00:5E:00:53:xx;
// nombres de equipo inventados; fabricantes verosímiles pero sin hostname ni Wi-Fi reales.
const ADAPTADOR_RED = {
  indice: 11,
  nombre: 'Wi-Fi',
  ip: '192.168.1.20',
  prefijo: 24,
  predeterminado: true,
  perfil: 'privado',
  puerta: '192.168.1.1',
  mac: '00:00:5e:00:53:20',
};
const equipoRed = (ip, mac, nombre, fabricante, ms, estado, extra = {}) => ({
  ip,
  mac,
  nombre,
  origenNombre: null,
  fabricante,
  ms,
  estado,
  esteEquipo: false,
  puerta: false,
  conocido: false,
  etiqueta: null,
  ...extra,
});
const EQUIPOS_RED = [
  equipoRed('192.168.1.20', '00:00:5e:00:53:20', 'Equipo-demo', null, null, 'en_linea', {
    esteEquipo: true,
    conocido: true,
  }),
  equipoRed('192.168.1.1', '00:00:5e:00:53:01', 'Router demo', 'TP-Link', 2, 'en_linea', {
    puerta: true,
    conocido: true,
  }),
  equipoRed('192.168.1.30', '00:00:5e:00:53:30', 'Telefono demo', 'Apple', 8, 'en_linea', {
    conocido: true,
    etiqueta: 'Teléfono',
  }),
  equipoRed('192.168.1.31', '00:00:5e:00:53:31', 'TV salon demo', 'Samsung', 12, 'en_linea', {
    conocido: true,
    etiqueta: 'TV del salón',
  }),
  equipoRed('192.168.1.45', '00:00:5e:00:53:45', null, 'Espressif', 20, 'en_linea'),
  equipoRed('192.168.1.50', '00:00:5e:00:53:50', null, null, null, 'solo_arp'),
];
const CONEXION_RED = {
  enUso: {
    indice: 11,
    nombre: 'Wi-Fi',
    descripcion: 'Adaptador de red (demo)',
    tipo: 'wifi',
    velocidadRecepcionBps: 866000000,
    velocidadEnvioBps: 866000000,
    mac: '00:00:5e:00:53:20',
    ipv4: [{ ip: '192.168.1.20', prefijo: 24 }],
    ipv6: [],
    dhcp: true,
    concesionVence: null,
    perfil: 'privado',
  },
  otras: [],
};
const datosMiRed = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'miRed.conexion': CONEXION_RED,
  'miRed.lectura': {
    adaptadores: [ADAPTADOR_RED],
    equipos: EQUIPOS_RED,
    escaneo: { permitido: true, motivo: null, red: '192.168.1.0/24', equipos: 6 },
  },
  'miRed.carpetas': [],
});
const abrirMiRed = async (pag) => {
  await abrirHerr('miRed')(pag);
  await pag.waitForTimeout(500);
  // «Leer la red» usa la tabla ARP simulada (miRed.lectura): rellena la lista de equipos.
  await pag.locator('[data-testid=mi-red-leer]').click();
  await pag.waitForTimeout(900);
  // Dejar a la vista un posible intruso (etiqueta roja «Desconocido»).
  await pag.locator('[data-testid=mi-red-desconocido]').first().scrollIntoViewIfNeeded();
  await pag.waitForTimeout(400);
};

// ───────────────────── Asistente «Nuevo proyecto»: elegir el tipo (/proyectos) ─────────────────────
const datosNuevoProyecto = (idioma, claro) => ({
  ...prefs(idioma, claro),
});
const abrirNuevoProyecto = async (pag) => {
  await pag.getByRole('button', { name: 'Crear proyecto nuevo' }).first().click();
  await pag.waitForTimeout(1100);
};

// ───────────────────── «Nueva copia para un cliente» (menú ⋯ de un proyecto, /proyectos) ─────────────────────
const datosCopiaCliente = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'sitios.sufijo': 'test',
  'primerosPasos.carpeta': { existe: true, ruta: 'C:\\Proyectos\\demo' },
});
const abrirCopiaCliente = async (pag) => {
  await pag.getByRole('button', { name: 'Más acciones' }).first().click();
  await pag.waitForTimeout(500);
  await pag.getByText('Nueva copia para un cliente').first().click();
  await pag.waitForTimeout(1000);
  const nombre = pag.locator('[data-nombre] input').first();
  if (await nombre.count()) {
    await nombre.fill('tienda-cliente-norte');
    await pag.waitForTimeout(500);
  }
};
// Sitio ficticio que simula la copia recién creada (nunca de confianza hasta terminar; sin datos reales).
const SITIO_COPIA = {
  id: 'copia-norte',
  nombre: 'tienda-cliente-norte',
  dominio: 'tienda-cliente-norte.test',
  alias: [],
  carpeta: 'C:\\Proyectos\\demo\\tienda-cliente-norte',
  tipo: 'laravel',
  php: '8.4',
  puertoProxy: null,
  reglasExtra: '',
  urlBaseVar: null,
  datosReales: false,
  subdominios: { comodin: false, lista: [] },
  nota: '',
  https: true,
  redirigirHttps: true,
  ftp: null,
  confiado: false,
  recetaConfiada: null,
  git: null,
  procesos: [],
  runtimes: {},
  tunel: null,
};
const pasoC = (tipo, estado, args, mensaje) => ({
  id: tipo,
  tipo,
  titulo: tipo,
  estado,
  log: [],
  ...(args ? { args } : {}),
  ...(mensaje ? { mensaje } : {}),
});
// Pasos de una copia de cliente (Laravel con base), según el estado que se quiere enseñar.
const PASOS_COPIA = {
  avance: [
    pasoC('copiar-proyecto', 'listo'),
    pasoC('composer-install', 'corriendo'),
    pasoC('bd-crear', 'pendiente', { motor: 'mysql', nueva: true }),
    pasoC('env-crear', 'pendiente'),
    pasoC('key-generate', 'pendiente'),
    pasoC('sitio-crear', 'pendiente', { dominio: 'tienda-cliente-norte.test' }),
  ],
  lista: [
    pasoC('copiar-proyecto', 'listo'),
    pasoC('composer-install', 'listo'),
    pasoC('bd-crear', 'listo', { motor: 'mysql', nueva: true }),
    pasoC('env-crear', 'listo'),
    pasoC('key-generate', 'listo'),
    pasoC('sitio-crear', 'listo', { dominio: 'tienda-cliente-norte.test' }),
  ],
  error: [
    pasoC('copiar-proyecto', 'listo'),
    pasoC('composer-install', 'listo'),
    pasoC(
      'bd-crear',
      'error',
      { motor: 'mysql', nueva: true },
      'No se pudo crear la base de datos: el servidor MySQL no respondió a tiempo.',
    ),
    pasoC('env-crear', 'pendiente'),
    pasoC('key-generate', 'pendiente'),
    pasoC('sitio-crear', 'pendiente', { dominio: 'tienda-cliente-norte.test' }),
  ],
  incompleta: [
    pasoC('copiar-proyecto', 'listo'),
    pasoC('composer-install', 'listo'),
    pasoC('bd-crear', 'listo', { motor: 'mysql', nueva: true }),
    pasoC('env-crear', 'listo'),
    pasoC('key-generate', 'pendiente'),
    pasoC('sitio-crear', 'pendiente', { dominio: 'tienda-cliente-norte.test' }),
  ],
};
// Resultado de `copiarParaCliente`. «avance» no es terminal: deja la receta «incompleta» y el
// estado por eventos la pinta «corriendo».
const resultadoCopia = (clave) => ({
  sitio: SITIO_COPIA,
  receta:
    clave === 'error'
      ? { estado: 'error', pasoId: 'bd-crear', mensaje: PASOS_COPIA.error[2].mensaje }
      : clave === 'lista'
        ? { estado: 'lista' }
        : { estado: 'incompleta' },
  creado: { carpeta: true, base: clave === 'error' ? null : 'cliente_norte', sitio: 'copia-norte' },
  avisos: [],
});
const estadoRecetaCopia = (clave) => ({
  __porArg: {
    'copia-norte': {
      sitioId: 'copia-norte',
      estado: clave === 'avance' ? 'corriendo' : clave,
      pasos: PASOS_COPIA[clave],
      actualizado: '2026-12-30T10:00:00.000Z',
    },
    default: null,
  },
});
const datosCopiaEstado = (idioma, claro, clave) => ({
  ...datosCopiaCliente(idioma, claro),
  'proyectos.copiarParaCliente': resultadoCopia(clave),
  'proyectos.estadoReceta': estadoRecetaCopia(clave),
});
// Abre el asistente, rellena el nombre y pulsa «Crear la copia» para llegar al avance o al final.
const abrirCopiaEstado = async (pag) => {
  await abrirCopiaCliente(pag);
  const crear = pag.locator('[data-crear]').first();
  if (await crear.count()) {
    await crear.click();
    await pag.waitForTimeout(1300);
  }
};
// Como `abrirCopiaEstado`, pero además abre la confirmación de «Deshacer lo creado».
const abrirCopiaDeshacer = async (pag) => {
  await abrirCopiaEstado(pag);
  const deshacer = pag.locator('[data-deshacer]').first();
  if (await deshacer.count()) {
    await deshacer.click();
    await pag.waitForTimeout(800);
  }
};
// Tarjeta de Proyectos con una copia a medias: la receta «incompleta» se ve en la tarjeta desplegada.
const datosCopiaTarjeta = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'sitios.listar': [SITIO_COPIA],
  'proyectos.estadoReceta': estadoRecetaCopia('incompleta'),
});
const abrirCopiaTarjeta = async (pag) => {
  await pag.evaluate((s) => window.__emitirPuente('sitio:cambio', [s]), SITIO_COPIA);
  await pag.waitForTimeout(600);
  const tarjeta = pag.locator('text=tienda-cliente-norte').first();
  if (await tarjeta.count()) {
    await tarjeta.click();
    await pag.waitForTimeout(900);
  }
};

// ───────────────────── Consola interactiva de «Crear scripts» (/herramientas) ─────────────────────
// La consola es una SIMULACIÓN pura (no ejecuta nada). En modo interactivo se detiene en cada
// `Read-Host`. Script demo con rutas ficticias (C:\Users\demo), sin tokens ni datos reales.
const SCRIPT_DEMO_PS1 = [
  '# Copia de seguridad de una carpeta de proyecto (demo)',
  'Write-Host "Copia de seguridad de una carpeta de proyecto."',
  '$origen = Read-Host "Carpeta del proyecto que quiere copiar"',
  '$destino = "C:\\Users\\demo\\Copias"',
  '$fecha = Get-Date -Format "yyyy-MM-dd"',
  '$nombre = Split-Path $origen -Leaf',
  'Write-Host "Copiando $nombre a $destino\\$nombre-$fecha ..."',
  'Copy-Item -Path $origen -Destination "$destino\\$nombre-$fecha" -Recurse',
  'Write-Host "Copia terminada."',
].join('\n');
const datosConsola = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'crearScripts.propias': [],
  'crearScripts.plantilla': {
    ok: true,
    script: { contenido: SCRIPT_DEMO_PS1, nombre: 'copia-proyecto-demo' },
    programacion: null,
  },
});
const abrirConsola = async (pag) => {
  await abrirHerr('crearScripts')(pag);
  await pag.waitForTimeout(500);
  await pag.locator('[data-testid=scripts-generar]').click();
  await pag.waitForTimeout(700);
  await pag.locator('[data-testid=scripts-probar-consola]').click();
  await pag.waitForTimeout(900);
  // Dejar la consola llena en el encuadre, con la barra de botones justo arriba
  // (el editor queda por encima, sin una caja vacía que confunda).
  await pag.evaluate(() => {
    const el = document.querySelector('[data-testid=scripts-probar-consola]');
    el?.scrollIntoView({ block: 'start' });
  });
  await pag.waitForTimeout(400);
};

// ───────────────────── Asistente Zen-Pas (el lobo): panel abierto, tema y «ocultar» ─────────────────────
// Sin claves de IA reales: solo el nombre de un proveedor y un modelo local de ejemplo.
const ESTADO_LOBO = {
  local: { disponible: true, modelo: 'llama3.2' },
  locales: [],
  ollama: 'encendido',
  lmstudio: 'desconocido',
  proveedores: [
    { id: 'openai', nombre: 'OpenAI', modelo: 'gpt-4o-mini', sale: true, vision: true },
  ],
};
const datosZenPas = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'lobo.estado': ESTADO_LOBO,
  'zenpas.conversaciones': [],
});
const abrirZenPas = async (pag) => {
  await pag.locator('.lobito').click();
  await pag.waitForTimeout(1000);
};

// ───────── Repaso de botones 1.0.2: color, icono y verbo según la acción ─────────
// Hover sobre el botón destructivo «Limpiar lo marcado» para enseñar el matiz al pasar el cursor.
const abrirHoverLimpieza = async (pag) => {
  await abrirPapelera(pag);
  const b = pag.locator('button', { hasText: 'Limpiar lo marcado' }).first();
  if (await b.count()) {
    await b.hover();
    await pag.waitForTimeout(500);
  }
};

// ───────────────────── Dominios, «Abrir al iniciar» y reintento lento (1.0.2) ─────────────────────
// Sitios ficticios con túnel de Cloudflare con nombre (dominios example.com), uno apagado para
// enseñar la confirmación, y uno en reintento lento para el aviso. Nada real.
const sitioDom = (id, nombre, extra = {}) => ({
  id,
  nombre,
  dominio: `${id}.test`,
  alias: [],
  carpeta: `C:\\Proyectos\\demo\\${id}`,
  tipo: 'laravel',
  php: null,
  puertoProxy: null,
  reglasExtra: '',
  urlBaseVar: null,
  datosReales: false,
  subdominios: { comodin: false, lista: [] },
  nota: '',
  https: true,
  redirigirHttps: true,
  ftp: null,
  confiado: true,
  recetaConfiada: null,
  git: null,
  procesos: [],
  runtimes: {},
  tunel: null,
  ...extra,
});
const SITIOS_DOM = [
  sitioDom('tienda-demo', 'Tienda demo', {
    subdominios: { comodin: true, lista: ['api', 'admin', 'panel'] },
    tunel: {
      proveedor: 'cloudflare-nombre',
      nombre: 'tienda-demo',
      dominio: 'tienda.example.com',
      abrirAlIniciar: true,
    },
  }),
  sitioDom('checkout-demo', 'Checkout demo', {
    tunel: {
      proveedor: 'cloudflare-nombre',
      nombre: 'checkout-demo',
      dominio: 'checkout.example.com',
      abrirAlIniciar: false,
    },
  }),
  sitioDom('api-demo', 'API demo', {
    tunel: {
      proveedor: 'cloudflare-nombre',
      nombre: 'api-demo',
      dominio: 'api.example.com',
      abrirAlIniciar: true,
    },
  }),
  sitioDom('blog-demo', 'Blog demo', { tunel: { proveedor: 'cloudflare-rapido' } }),
  sitioDom('panel-demo', 'Panel demo', {}),
];
const ESTADOS_DOM = [
  { sitioId: 'tienda-demo', estado: 'activo', url: 'https://tienda.example.com' },
  { sitioId: 'checkout-demo', estado: 'activo', url: 'https://checkout.example.com' },
  { sitioId: 'api-demo', estado: 'error', url: null, reintentando: 'lento' },
  { sitioId: 'blog-demo', estado: 'activo', url: 'https://blog-demo-ejemplo.trycloudflare.com' },
];
const datosDominiosPantalla = (idioma, claro) => ({
  ...prefs(idioma, claro),
  'sitios.listar': SITIOS_DOM,
  'tuneles.estados': ESTADOS_DOM,
  'tuneles.cuentaCloudflare': { disponible: true, conectada: true },
});
// Siembra los stores por eventos (más nuevo que lo del arranque): sitios y estados de túnel.
const hidratarDom = async (pag) => {
  await pag.evaluate(
    (d) => {
      window.__emitirPuente('sitio:cambio', d.sitios);
      for (const e of d.estados) window.__emitirPuente('tunel:estado', e);
    },
    { sitios: SITIOS_DOM, estados: ESTADOS_DOM },
  );
  await pag.waitForTimeout(900);
};
// Como hidratarDom, pero además despliega el aviso de límites para que se vean los números.
const hidratarDomLimites = async (pag) => {
  await hidratarDom(pag);
  const aviso = pag.locator('text=Límites del plan gratuito de Cloudflare').first();
  await aviso.click();
  await pag.waitForTimeout(500);
};
// Encender el interruptor de un túnel con nombre apagado (Checkout demo) abre la confirmación.
const abrirConfirmAbrir = async (pag) => {
  await hidratarDom(pag);
  const fila = pag.locator('tr', { hasText: 'Checkout demo' }).first();
  await fila.locator('.n-switch').first().click();
  await pag.waitForTimeout(800);
};

export const NOVEDADES = [
  {
    archivo: 'pantalla-dominios-oscuro',
    ruta: '/dominios',
    datos: datosDominiosPantalla('es', false),
    antes: hidratarDomLimites,
  },
  {
    archivo: 'pantalla-dominios-claro',
    ruta: '/dominios',
    claro: true,
    datos: datosDominiosPantalla('es', true),
    antes: hidratarDomLimites,
  },
  {
    archivo: 'abrir-al-iniciar-oscuro',
    ruta: '/dominios',
    datos: datosDominiosPantalla('es', false),
    antes: abrirConfirmAbrir,
  },
  {
    archivo: 'abrir-al-iniciar-claro',
    ruta: '/dominios',
    claro: true,
    datos: datosDominiosPantalla('es', true),
    antes: abrirConfirmAbrir,
  },
  {
    archivo: 'reintento-lento-oscuro',
    ruta: '/tuneles',
    datos: datosDominiosPantalla('es', false),
    antes: hidratarDom,
  },
  {
    archivo: 'reintento-lento-claro',
    ruta: '/tuneles',
    claro: true,
    datos: datosDominiosPantalla('es', true),
    antes: hidratarDom,
  },
  {
    archivo: 'mi-red-oscuro',
    ruta: '/herramientas',
    datos: datosMiRed('es', false),
    antes: abrirMiRed,
  },
  {
    archivo: 'mi-red-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosMiRed('es', true),
    antes: abrirMiRed,
  },
  {
    archivo: 'nuevo-proyecto-oscuro',
    ruta: '/proyectos',
    datos: datosNuevoProyecto('es', false),
    antes: abrirNuevoProyecto,
  },
  {
    archivo: 'nuevo-proyecto-claro',
    ruta: '/proyectos',
    claro: true,
    datos: datosNuevoProyecto('es', true),
    antes: abrirNuevoProyecto,
  },
  {
    archivo: 'consola-interactiva-oscuro',
    ruta: '/herramientas',
    datos: datosConsola('es', false),
    antes: abrirConsola,
  },
  {
    archivo: 'consola-interactiva-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosConsola('es', true),
    antes: abrirConsola,
  },
  {
    archivo: 'zen-pas-oscuro',
    ruta: '/proyectos',
    datos: datosZenPas('es', false),
    antes: abrirZenPas,
  },
  {
    archivo: 'zen-pas-claro',
    ruta: '/proyectos',
    claro: true,
    datos: datosZenPas('es', true),
    antes: abrirZenPas,
  },
  {
    archivo: 'wireguard-oscuro',
    ruta: '/herramientas',
    datos: datosWireguard('es', false),
    antes: abrirWireguard,
  },
  {
    archivo: 'wireguard-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosWireguard('es', true),
    antes: abrirWireguard,
  },
  {
    archivo: 'optimizar-oscuro',
    ruta: '/herramientas',
    datos: datosOptimizar('es', false),
    antes: abrirOptimizar,
  },
  {
    archivo: 'optimizar-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosOptimizar('es', true),
    antes: abrirOptimizar,
  },
  {
    archivo: 'lets-encrypt-oscuro',
    ruta: '/certificados',
    datos: datosLetsEncrypt('es', false),
    antes: abrirLetsEncrypt,
  },
  {
    archivo: 'lets-encrypt-claro',
    ruta: '/certificados',
    claro: true,
    datos: datosLetsEncrypt('es', true),
    antes: abrirLetsEncrypt,
  },
  {
    archivo: 'dominios-oscuro',
    ruta: '/proyectos',
    datos: datosDominios('es', false),
    antes: abrirDominios,
  },
  {
    archivo: 'dominios-claro',
    ruta: '/proyectos',
    claro: true,
    datos: datosDominios('es', true),
    antes: abrirDominios,
  },
  {
    archivo: 'copia-cliente-oscuro',
    ruta: '/proyectos',
    datos: datosCopiaCliente('es', false),
    antes: abrirCopiaCliente,
  },
  {
    archivo: 'copia-cliente-claro',
    ruta: '/proyectos',
    claro: true,
    datos: datosCopiaCliente('es', true),
    antes: abrirCopiaCliente,
  },
  {
    archivo: 'copia-cliente-final-oscuro',
    ruta: '/proyectos',
    datos: datosCopiaEstado('es', false, 'lista'),
    antes: abrirCopiaEstado,
  },
  {
    archivo: 'copia-cliente-final-claro',
    ruta: '/proyectos',
    claro: true,
    datos: datosCopiaEstado('es', true, 'lista'),
    antes: abrirCopiaEstado,
  },
  {
    archivo: 'copia-cliente-avance-oscuro',
    ruta: '/proyectos',
    datos: datosCopiaEstado('es', false, 'avance'),
    antes: abrirCopiaEstado,
  },
  {
    archivo: 'copia-cliente-avance-claro',
    ruta: '/proyectos',
    claro: true,
    datos: datosCopiaEstado('es', true, 'avance'),
    antes: abrirCopiaEstado,
  },
  {
    archivo: 'copia-cliente-fallo-oscuro',
    ruta: '/proyectos',
    datos: datosCopiaEstado('es', false, 'error'),
    antes: abrirCopiaEstado,
  },
  {
    archivo: 'copia-cliente-fallo-claro',
    ruta: '/proyectos',
    claro: true,
    datos: datosCopiaEstado('es', true, 'error'),
    antes: abrirCopiaEstado,
  },
  {
    archivo: 'copia-cliente-deshacer-oscuro',
    ruta: '/proyectos',
    datos: datosCopiaEstado('es', false, 'error'),
    antes: abrirCopiaDeshacer,
  },
  {
    archivo: 'copia-cliente-deshacer-claro',
    ruta: '/proyectos',
    claro: true,
    datos: datosCopiaEstado('es', true, 'error'),
    antes: abrirCopiaDeshacer,
  },
  {
    archivo: 'copia-cliente-a-medias-oscuro',
    ruta: '/proyectos',
    datos: datosCopiaTarjeta('es', false),
    antes: abrirCopiaTarjeta,
  },
  {
    archivo: 'copia-cliente-a-medias-claro',
    ruta: '/proyectos',
    claro: true,
    datos: datosCopiaTarjeta('es', true),
    antes: abrirCopiaTarjeta,
  },
  {
    archivo: 'smb-oscuro',
    ruta: '/herramientas',
    datos: datosSmb('es', false),
    antes: abrirSmb('navegar'),
  },
  {
    archivo: 'smb-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosSmb('es', true),
    antes: abrirSmb('navegar'),
  },
  {
    archivo: 'smb-red-oscuro',
    ruta: '/herramientas',
    datos: datosSmb('es', false),
    antes: abrirSmb('modal'),
  },
  {
    archivo: 'smb-red-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosSmb('es', true),
    antes: abrirSmb('modal'),
  },
  {
    archivo: 'inicio-oscuro',
    ruta: '/herramientas',
    datos: datosInicio('es', false),
    antes: abrirPestana('Programas de inicio'),
  },
  {
    archivo: 'inicio-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosInicio('es', true),
    antes: abrirPestana('Programas de inicio'),
  },
  {
    archivo: 'apps-windows-oscuro',
    ruta: '/herramientas',
    datos: datosApps('es', false),
    antes: abrirPestana('Aplicaciones de Windows'),
  },
  {
    archivo: 'apps-windows-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosApps('es', true),
    antes: abrirPestana('Aplicaciones de Windows'),
  },
  {
    archivo: 'servidores-dns-oscuro',
    ruta: '/herramientas',
    datos: datosDns('es', false),
    antes: abrirPestana('Servidores DNS'),
  },
  {
    archivo: 'servidores-dns-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosDns('es', true),
    antes: abrirPestana('Servidores DNS'),
  },
  {
    archivo: 'papelera-oscuro',
    ruta: '/herramientas',
    datos: datosPapelera('es', false),
    antes: abrirPapelera,
  },
  {
    archivo: 'papelera-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosPapelera('es', true),
    antes: abrirPapelera,
  },
  // ── Repaso de botones 1.0.2 ──
  {
    archivo: 'botones-hover-oscuro',
    ruta: '/herramientas',
    datos: datosPapelera('es', false),
    antes: abrirHoverLimpieza,
  },
  {
    archivo: 'botones-hover-claro',
    ruta: '/herramientas',
    claro: true,
    datos: datosPapelera('es', true),
    antes: abrirHoverLimpieza,
  },
  {
    archivo: 'botones-tuneles-oscuro',
    ruta: '/tuneles',
    datos: prefs('es', false),
  },
  {
    archivo: 'botones-tuneles-claro',
    ruta: '/tuneles',
    claro: true,
    datos: prefs('es', true),
  },
  {
    archivo: 'botones-ajustes-oscuro',
    ruta: '/ajustes',
    datos: prefs('es', false),
  },
  {
    archivo: 'botones-ajustes-claro',
    ruta: '/ajustes',
    claro: true,
    datos: prefs('es', true),
  },
];
