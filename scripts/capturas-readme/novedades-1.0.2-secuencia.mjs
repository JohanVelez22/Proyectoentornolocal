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
  { id: 'priv-advertising-id', categoria: 'privacidad', necesitaAdmin: false, minimo: true, yaAplicado: false },
  { id: 'priv-tailored', categoria: 'privacidad', necesitaAdmin: false, minimo: true, yaAplicado: false },
  { id: 'priv-start-track', categoria: 'privacidad', necesitaAdmin: false, minimo: true, yaAplicado: false },
  { id: 'priv-contenido-sugerido', categoria: 'privacidad', necesitaAdmin: false, minimo: true, yaAplicado: false },
  { id: 'ui-transparencia', categoria: 'visual', necesitaAdmin: false, minimo: false, yaAplicado: false },
  { id: 'ui-animaciones', categoria: 'visual', necesitaAdmin: false, minimo: false, yaAplicado: false },
  { id: 'svc-xbox', categoria: 'servicios', necesitaAdmin: true, minimo: false, yaAplicado: false },
  { id: 'svc-mapas', categoria: 'servicios', necesitaAdmin: true, minimo: false, yaAplicado: false },
  { id: 'energia-alto-rendimiento', categoria: 'energia', necesitaAdmin: true, minimo: false, yaAplicado: false, noDisponible: false },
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
  { id: 'tienda-demo.test', dominios: ['tienda-demo.test', 'www.tienda-demo.test'], emitido: '2026-10-02T09:00:00Z', caducidad: '2026-12-30T09:00:00Z', diasRestantes: 3, renovar: true },
  { id: 'panel-demo.test', dominios: ['panel-demo.test'], emitido: '2026-11-10T09:00:00Z', caducidad: '2027-01-20T09:00:00Z', diasRestantes: 24, renovar: true },
  { id: 'blog-demo.test', dominios: ['blog-demo.test'], emitido: '2026-12-05T09:00:00Z', caducidad: '2027-03-05T09:00:00Z', diasRestantes: 68, renovar: false },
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
  'git.estado': { rama: 'main', cambiosLocales: 0, adelante: 0, atras: 0, remoto: 'https://github.com/ejemplo/tienda-demo.git' },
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

export const NOVEDADES = [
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
];
