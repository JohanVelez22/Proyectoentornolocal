/* global URL */
// Datos de prueba FICTICIOS para las capturas del README. Nada de esto sale de un equipo real:
// los sitios son «.test» inventados, las carpetas están bajo «C:\Proyectos\demo» y los bots,
// claves y cuentas no existen. Cada clave es una llamada del puente (`grupo.funcion`).

import { readFileSync } from 'node:fs';

const GB = 1024 ** 3;
const MB = 1024 ** 2;
const AHORA = Date.now();
const haceMin = (m) => new Date(AHORA - m * 60_000).toISOString();

/** `config.json` con los valores por defecto del núcleo (generado una vez con `configPorDefecto()`). */
const CONFIG = JSON.parse(readFileSync(new URL('./config-demo.json', import.meta.url), 'utf8'));
for (const id of ['mysql', 'postgresql', 'redis', 'mailpit', 'ollama']) {
  if (CONFIG.servicios.datos[id]) CONFIG.servicios.datos[id].autoIniciar = true;
}
CONFIG.servicios.nginx.autoIniciar = true;
CONFIG.servicios.php.autoIniciar = ['8.4', '8.3'];

/** Número pseudoaleatorio estable (las capturas salen iguales en cada ejecución). */
function azar(semilla) {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Cinco minutos de muestras cada 3 s, con una carga ligera y creciente. */
function muestras() {
  const r = azar(7);
  const fin = Date.now();
  const lista = [];
  for (let i = 99; i >= 0; i--) {
    const onda = Math.sin((100 - i) / 9) * 6;
    lista.push({
      marca: fin - i * 3000,
      cpu: Math.max(3, Math.round((16 + onda + r() * 9) * 10) / 10),
      ramUsada: Math.round((9.4 + (100 - i) / 400 + r() * 0.15) * GB),
      ramTotal: 16 * GB,
      discoDatos: { usado: 212 * GB, libre: 264 * GB },
      red: { rxBps: Math.round(30_000 + r() * 260_000), txBps: Math.round(8_000 + r() * 90_000) },
      discos: [
        {
          unidad: 'C:',
          actividad: Math.round(r() * 14),
          lecturaBps: Math.round(r() * 3 * MB),
          escrituraBps: Math.round(r() * 2 * MB),
        },
      ],
      procesador: { mhz: 3600, nucleos: 8, hilos: 16, encendidoS: 4 * 3600 + 1260 },
      procesos: [
        { id: 'nginx', pid: 4120, cpu: 0.2, ramBytes: 24 * MB, uptimeS: 5400 },
        { id: 'php-8.4-0', pid: 4188, cpu: 0.6, ramBytes: 58 * MB, uptimeS: 5400 },
        { id: 'php-8.3-0', pid: 4216, cpu: 0.3, ramBytes: 44 * MB, uptimeS: 5400 },
        { id: 'mysql', pid: 4302, cpu: 1.1 + r(), ramBytes: 412 * MB, uptimeS: 5380 },
        { id: 'postgresql', pid: 4350, cpu: 0.4, ramBytes: 188 * MB, uptimeS: 5380 },
        { id: 'redis', pid: 4410, cpu: 0.1, ramBytes: 14 * MB, uptimeS: 5380 },
        { id: 'mailpit', pid: 4466, cpu: 0.1, ramBytes: 21 * MB, uptimeS: 5380 },
        { id: 'ollama', pid: 4520, cpu: 0.2, ramBytes: 96 * MB, uptimeS: 5380 },
        {
          id: 'proy-api-demo-uvicorn',
          pid: 4630,
          cpu: 0.9,
          ramBytes: 72 * MB,
          uptimeS: 3200,
          sitioId: 'api-demo',
          procesoId: 'uvicorn',
        },
      ],
    });
  }
  return lista;
}

const base = (id, nombre, carpeta, tipo, extra = {}) => ({
  id,
  nombre,
  dominio: `${id}.test`,
  alias: [],
  carpeta: `C:\\Proyectos\\demo\\${carpeta}`,
  tipo,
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
  ...extra,
});

const SITIOS = [
  base('tienda-demo', 'Tienda demo', 'tienda-demo', 'laravel', {
    subdominios: { comodin: true, lista: ['api', 'admin', 'panel'] },
    php: '8.4',
    urlBaseVar: 'APP_URL',
    git: { remoto: 'https://github.com/ejemplo/tienda-demo.git', rama: 'main' },
  }),
  base('blog-demo', 'Blog demo', 'blog-demo', 'wordpress', {
    php: '8.3',
    git: { remoto: 'https://github.com/ejemplo/blog-demo.git', rama: 'main' },
  }),
  base('api-demo', 'API demo', 'api-demo', 'fastapi', {
    puertoProxy: 8001,
    runtimes: { python: '3.12' },
    git: { remoto: 'https://github.com/ejemplo/api-demo.git', rama: 'desarrollo' },
    procesos: [
      {
        id: 'uvicorn',
        nombre: 'API (uvicorn)',
        comando: ['uvicorn', 'app.main:app', '--reload', '--port', '{PUERTO}'],
        puerto: 8001,
        autoIniciar: true,
        proxy: true,
      },
    ],
  }),
  base('panel-demo', 'Panel demo', 'panel-demo', 'codeigniter4', { php: '8.3' }),
  base('landing-demo', 'Landing demo', 'landing-demo', 'estatico', {
    https: false,
    redirigirHttps: false,
  }),
];

const SERVICIOS = [
  {
    id: 'nginx',
    nombre: 'Nginx',
    categoria: 'web',
    version: '1.28.0',
    estado: 'encendido',
    puertos: [80],
    pid: 4120,
  },
  {
    id: 'php-8.4',
    nombre: 'PHP 8.4',
    categoria: 'php',
    version: '8.4.15',
    estado: 'encendido',
    puertos: [9840, 9841],
    pid: 4188,
  },
  {
    id: 'php-8.3',
    nombre: 'PHP 8.3',
    categoria: 'php',
    version: '8.3.28',
    estado: 'encendido',
    puertos: [9830, 9831],
    pid: 4216,
  },
  {
    id: 'mysql',
    nombre: 'MySQL',
    categoria: 'bd',
    version: '8.4.7',
    estado: 'encendido',
    puertos: [3306],
    pid: 4302,
    instancias: [
      {
        id: 'mysql@8.4',
        servicio: 'mysql',
        clave: '8.4',
        version: '8.4.7',
        puerto: 3306,
        estado: 'encendido',
        pid: 4302,
        predeterminada: true,
        autoIniciar: true,
        tieneDatos: true,
      },
    ],
  },
  {
    id: 'postgresql',
    nombre: 'PostgreSQL',
    categoria: 'bd',
    version: '17.6',
    estado: 'encendido',
    puertos: [5432],
    pid: 4350,
    instancias: [
      {
        id: 'postgresql@17',
        servicio: 'postgresql',
        clave: '17',
        version: '17.6',
        puerto: 5432,
        estado: 'encendido',
        pid: 4350,
        predeterminada: true,
        autoIniciar: true,
        tieneDatos: true,
      },
    ],
  },
  {
    id: 'redis',
    nombre: 'Redis',
    categoria: 'bd',
    version: '8.2.1',
    estado: 'encendido',
    puertos: [6379],
    pid: 4410,
    instancias: [
      {
        id: 'redis@8',
        servicio: 'redis',
        clave: '8',
        version: '8.2.1',
        puerto: 6379,
        estado: 'encendido',
        pid: 4410,
        predeterminada: true,
        autoIniciar: true,
        tieneDatos: true,
      },
    ],
  },
  {
    id: 'mongodb',
    nombre: 'MongoDB',
    categoria: 'bd',
    version: '8.0.4',
    estado: 'apagado',
    puertos: [27017],
    pid: null,
    instancias: [
      {
        id: 'mongodb@8.0',
        servicio: 'mongodb',
        clave: '8.0',
        version: '8.0.4',
        puerto: 27017,
        estado: 'apagado',
        pid: null,
        predeterminada: true,
        autoIniciar: false,
        tieneDatos: true,
      },
    ],
  },
  {
    id: 'mailpit',
    nombre: 'Mailpit',
    categoria: 'herramienta',
    version: '1.27.8',
    estado: 'encendido',
    puertos: [8025, 1025],
    pid: 4466,
  },
  {
    id: 'ollama',
    nombre: 'Ollama',
    categoria: 'ia',
    version: '0.12.9',
    estado: 'encendido',
    puertos: [11434],
    pid: 4520,
  },
  {
    id: 'proy-api-demo-uvicorn',
    nombre: 'API (uvicorn)',
    categoria: 'proyecto',
    version: null,
    estado: 'encendido',
    puertos: [8001],
    pid: 4630,
  },
];

export const DATOS = {
  'preferencias.leer': {
    tema: 'oscuro',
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
  },
  estadoGeneral: {
    servicios: SERVICIOS,
    sitios: SITIOS,
    tuneles: [
      {
        sitioId: 'tienda-demo',
        estado: 'activo',
        url: 'https://tienda-demo-ejemplo.trycloudflare.com',
      },
    ],
    hosts: { pendientes: [], duplicadosFuera: [] },
  },
  'servicios.estados': SERVICIOS,
  'servicios.porArrancar': [],
  'instalador.instalados': {
    __porArg: {
      nginx: ['1.28.0'],
      php: ['8.4.15', '8.3.28'],
      cloudflared: ['2025.11.1'],
      mysql: ['8.4.7'],
      postgresql: ['17.6'],
      redis: ['8.2.1'],
      mongodb: ['8.0.4'],
      mailpit: ['1.27.8'],
      ollama: ['0.12.9'],
      adminer: ['5.4.1'],
      default: [],
    },
  },
  'metricas.ultimos': muestras(),
  'discoUso.unidades': [
    { ruta: 'C:\\', etiqueta: 'Windows', tipo: 'fijo', total: 476 * GB, libre: 264 * GB },
  ],
  carpetaDatos: 'C:\\Users\\demo\\AppData\\Local\\WolfCoreDev',
  'doctor.ultimo': [
    {
      id: 'path:duplicados',
      revision: 'path',
      gravedad: 'aviso',
      codigo: 'doctor.path_duplicados',
      datos: { cantidad: 2 },
      evidencia: {
        codigo: 'path_repetidas',
        datos: {
          entradas:
            'C:\\Users\\demo\\AppData\\Local\\WolfCoreDev\\tools\\bin ; C:\\Users\\demo\\AppData\\Local\\WolfCoreDev\\tools\\bin',
        },
      },
      reparacion: {
        id: 'path-quitar-duplicados',
        codigo: 'doctor.reparaciones.path_duplicados',
        requiereAdmin: false,
        soloInforma: false,
      },
    },
    {
      id: 'antivirus:exclusion',
      revision: 'antivirus',
      gravedad: 'info',
      codigo: 'doctor.antivirus_sin_exclusion',
      datos: {},
      evidencia: { codigo: 'antivirus_sin_exclusion', datos: {} },
      reparacion: {
        id: 'antivirus-exclusion',
        codigo: 'doctor.reparaciones.antivirus',
        requiereAdmin: true,
        soloInforma: true,
        comandoManual:
          "Add-MpPreference -ExclusionPath 'C:\\Users\\demo\\AppData\\Local\\WolfCoreDev'",
      },
    },
  ],
  'confianza.estado': {
    caCreada: true,
    node: { proyectos: true, global: false, ajena: false },
    python: { proyectos: true },
    firefox: [],
  },
  'workspaces.lista': [
    {
      id: 'tienda-completa',
      nombre: 'Tienda completa',
      elementos: [
        { tipo: 'instancia', id: 'mysql@8.4' },
        { tipo: 'instancia', id: 'redis@8' },
        { tipo: 'servicio', id: 'mailpit' },
      ],
    },
    {
      id: 'api-con-ia',
      nombre: 'API con IA local',
      elementos: [
        { tipo: 'instancia', id: 'postgresql@17' },
        { tipo: 'servicio', id: 'ollama' },
        { tipo: 'proceso', sitioId: 'api-demo', procesoId: 'uvicorn' },
      ],
    },
  ],
  'workspaces.estados': { 'tienda-completa': 'encendido', 'api-con-ia': 'encendido' },
  'miRed.conexion': { enUso: { nombre: 'Red local', ipv4: [{ ip: '203.0.113.24' }], ipv6: [] } },
  'herramientas.saludDiscos': { discos: [{ medio: 'ssd', bus: 'nvme', unidades: ['C:'] }] },
  'ia.modelos': [
    { nombre: 'qwen2.5-coder:7b', tamanoBytes: 4.7 * 1e9, modificado: haceMin(60 * 24 * 6) },
    { nombre: 'llama3.2:3b', tamanoBytes: 2.0 * 1e9, modificado: haceMin(60 * 24 * 20) },
    {
      nombre: 'nomic-embed-text:latest',
      tamanoBytes: 0.27 * 1e9,
      modificado: haceMin(60 * 24 * 20),
    },
  ],
  'ia.espacioUsado': 7 * 1e9,
  'lobo.estado': {
    local: { disponible: true, modelo: 'qwen2.5-coder:7b' },
    locales: [
      {
        motor: 'ollama',
        puerto: 11434,
        modelo: 'qwen2.5-coder:7b',
        embedding: false,
        vision: false,
      },
      { motor: 'ollama', puerto: 11434, modelo: 'llama3.2:3b', embedding: false, vision: false },
    ],
    ollama: 'encendido',
    lmstudio: 'apagado',
    proveedores: [
      {
        id: 'openai-demo',
        nombre: 'OpenAI (demo)',
        modelo: 'gpt-4o-mini',
        sale: true,
        vision: true,
      },
      {
        id: 'anthropic-demo',
        nombre: 'Anthropic (demo)',
        modelo: 'claude-haiku',
        sale: true,
        vision: true,
      },
    ],
  },
  'ia.proveedores': [
    {
      id: 'openai-demo',
      tipo: 'openai',
      nombre: 'OpenAI (demo)',
      urlBase: null,
      modelo: 'gpt-4o-mini',
      clave: { configurada: true, final: 'k4Qz' },
    },
    {
      id: 'anthropic-demo',
      tipo: 'anthropic',
      nombre: 'Anthropic (demo)',
      urlBase: null,
      modelo: 'claude-haiku',
      clave: { configurada: true, final: 'Zp7w' },
    },
    {
      id: 'gemini-demo',
      tipo: 'gemini',
      nombre: 'Gemini (demo)',
      urlBase: null,
      modelo: 'gemini-flash',
      clave: { configurada: false, final: null },
    },
  ],
  'config.leer': CONFIG,
  'https.estado': { caCreada: true, caInstalada: true, puerto: 443, ocupadoPor: null },
  'herramientas.puertos': [
    ['nginx.exe', 4120, 80, true],
    ['nginx.exe', 4120, 443, true],
    ['php-cgi.exe', 4188, 9840, true],
    ['php-cgi.exe', 4216, 9830, true],
    ['mysqld.exe', 4302, 3306, true],
    ['postgres.exe', 4350, 5432, true],
    ['redis-server.exe', 4410, 6379, true],
    ['mailpit.exe', 4466, 8025, true],
    ['mailpit.exe', 4466, 1025, true],
    ['ollama.exe', 4520, 11434, true],
    ['python.exe', 4630, 8001, true],
  ].map(([nombre, pid, puerto, propio]) => ({
    puerto,
    protocolo: 'tcp',
    pid,
    nombre,
    propio,
    direcciones: ['127.0.0.1'],
    creado: null,
  })),
  'mailpit.noLeidos': 3,
  'composer.version': '2.8.12',
  'adminer.disponibilidad': { instalado: true, version: '5.4.1', puerto: 8090, disponible: true },
  // Ajustes: sin envío de avisos por correo.
  'p4.leer': { correo: { activo: false, para: '', proveedorId: null } },
  'avisosCorreo.estado': { pausado: false },
  // Qué proyecto usa cada base (la columna «Proyecto» de Bases de datos).
  'adminer.relacion': [
    ['tienda-demo', 'mysql', 'tienda_demo', 3306, '8.4', 86],
    ['panel-demo', 'mysql', 'panel_demo', 3306, '8.4', 12],
    ['blog-demo', 'mysql', 'blog_demo', 3306, '8.4', 41],
    ['api-demo', 'postgresql', 'api_demo', 5432, '17', 28],
  ].map(([sitioId, motor, nombre, puerto, rama, mb]) => ({
    sitioId,
    base: { motor, nombre, host: '127.0.0.1', puerto, origen: '.env' },
    instancia: { id: `${motor}@${rama}`, servicio: motor, puerto, predeterminada: true },
    estado: 'existe',
    tamanoBytes: mb * MB,
  })),
  'bd.listar': {
    __porArg: {
      'mysql@8.4': [
        { nombre: 'tienda_demo', tamanoBytes: 86 * MB },
        { nombre: 'panel_demo', tamanoBytes: 12 * MB },
        { nombre: 'blog_demo', tamanoBytes: 41 * MB },
      ],
      'postgresql@17': [
        { nombre: 'api_demo', tamanoBytes: 28 * MB },
        { nombre: 'api_demo_vectores', tamanoBytes: 154 * MB },
      ],
      'mongodb@8.0': [{ nombre: 'registros_demo', tamanoBytes: 6 * MB }],
      mysql: [
        { nombre: 'tienda_demo', tamanoBytes: 86 * MB },
        { nombre: 'panel_demo', tamanoBytes: 12 * MB },
        { nombre: 'blog_demo', tamanoBytes: 41 * MB },
      ],
      postgresql: [
        { nombre: 'api_demo', tamanoBytes: 28 * MB },
        { nombre: 'api_demo_vectores', tamanoBytes: 154 * MB },
      ],
      mongodb: [{ nombre: 'registros_demo', tamanoBytes: 6 * MB }],
      default: [],
    },
  },
  'telegram.estado': {
    activo: true,
    token: { configurada: true, final: 'aB3x' },
    bot: { usuario: 'wolfcore_demo_bot', nombre: 'WolfCore Demo' },
    conexion: 'conectado',
    codigoError: null,
    chat: { id: 100200300, nombre: 'Ana Demo', usuario: 'ana_demo' },
    pendientes: [],
    avisos: Object.fromEntries(
      [
        'servicio-caido',
        'puerto-ocupado',
        'certificado-por-vencer',
        'tunel-caido',
        'proceso-error',
        'proceso-terminado',
        'receta-terminada',
        'doctor',
        'contenedor-detenido',
        'version-nueva',
        'salud-disco',
        'copia-seguridad',
        'github',
      ].map((t) => [t, true]),
    ),
    proveedorIa: null,
    modeloLocal: { motor: 'ollama', modelo: 'qwen2.5-coder:7b' },
    nubeAceptada: false,
    ignorados: 0,
    ultimoIgnorado: null,
    webhook: false,
    respuestaVoz: 'nunca',
    vozRespuesta: null,
    ultimaRespuesta: {
      modelo: 'qwen2.5-coder:7b',
      local: true,
      duracionMs: 2400,
      fecha: haceMin(12),
    },
    limiteMinuto: 10,
    seguridad: {
      pin: true,
      acciones: { encender: true, apagar: true, reiniciar: false, detener_proceso: false },
      restantes: 5,
      bloqueadoHasta: null,
      proximoBloqueoMin: 15,
      correo: null,
      codigoPendiente: null,
      solicitudesRestantes: 5,
    },
  },
  // Q8: lo que faltaba para que Chat, Correo, IA › Modelos locales y Ajustes no queden vacíos.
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
      { motor: 'ollama', puerto: 11434, modelo: 'llama3.2:3b', embedding: false, vision: false },
    ],
    ollama: 'encendido',
    lmstudio: 'apagado',
    proveedores: [
      {
        id: 'openai-demo',
        nombre: 'OpenAI (demo)',
        modelo: 'gpt-4o-mini',
        sale: true,
        vision: true,
        nubeAceptada: false,
      },
    ],
    combos: [],
  },
  'chat.conversaciones': [
    {
      id: 'c1',
      titulo: 'Cómo ordenar un array en PHP',
      creada: AHORA - 3_600_000,
      actualizada: AHORA - 600_000,
      mensajes: 4,
    },
    {
      id: 'c2',
      titulo: 'Correo de bienvenida para la tienda',
      creada: AHORA - 86_400_000,
      actualizada: AHORA - 80_000_000,
      mensajes: 6,
    },
  ],
  'correo.captadores': [
    ['mailpit', 'Mailpit', false, true, true, 8025],
    ['smtp4dev', 'smtp4dev', true, false, false, 5000],
    ['inbucket', 'Inbucket', true, false, false, 9000],
    ['papercut', 'Papercut', true, false, false, 37408],
  ].map(([id, nombre, opcional, instalado, encendido, puertoWeb]) => ({
    id,
    nombre,
    opcional,
    avisoMantenimiento: false,
    instalado,
    encendido,
    elegido: id === 'mailpit',
    puertoSmtp: 1025,
    puertoWeb,
    urlWeb: `http://127.0.0.1:${puertoWeb}`,
  })),
  'correo.proveedores': [],
  'registros.fuentes': [],
  'sitios.listar': SITIOS,
  'correo.presets': [],
  'terminal.disponibles': {
    disponibles: [{ id: 'windows-terminal', nombre: 'Windows Terminal', ruta: 'wt.exe' }],
    porDefecto: 'windows-terminal',
  },
  'editor.disponibles': {
    disponibles: [{ id: 'vscode', nombre: 'Visual Studio Code', ruta: 'code.cmd' }],
    porDefecto: 'vscode',
  },
  'ia.explorarOllama': {
    equipo: {
      ramBytes: 16 * GB,
      gpu: { nombre: 'GPU de ejemplo', vramBytes: 8 * GB, integrada: false },
      libreBytes: 264 * GB,
      cpu: { modelo: 'Procesador de ejemplo', nucleos: 8, hilos: 16 },
      disco: { unidad: 'C:', tipo: 'nvme' },
    },
    entradas: [
      ['llama3.2:3b', 'llama3.2', 'general', ['herramientas'], 2.0, 'fluido', 'cabe-vram', 98],
      [
        'qwen2.5-coder:7b',
        'qwen2.5-coder',
        'codigo',
        ['herramientas', 'codigo'],
        4.7,
        'fluido',
        'cabe-vram',
        90,
      ],
      ['llava:7b', 'llava', 'vision', ['vision'], 4.7, 'fluido', 'cabe-vram', 80],
      [
        'deepseek-r1:14b',
        'deepseek-r1',
        'razonamiento',
        ['razonamiento'],
        9.0,
        'lento',
        'solo-ram',
        85,
      ],
      [
        'nomic-embed-text',
        'nomic-embed-text',
        'embeddings',
        ['embeddings'],
        0.27,
        'fluido',
        'cabe-vram',
        70,
      ],
    ].map(([nombre, familia, categoria, capacidades, gb, nivel, motivo, popularidad]) => ({
      nombre,
      familia,
      descripcion: `Modelo de ejemplo (${familia}).`,
      categoria,
      capacidades,
      bytes: Math.round(gb * 1e9),
      estimado: false,
      memoriaBytes: Math.round(gb * 1.3e9),
      popularidad,
      veredicto: {
        nivel,
        motivo,
        memoria: nivel === 'fluido' ? 'vram' : 'ram',
        necesarioBytes: Math.round(gb * 1.3e9),
        disponibleBytes: nivel === 'fluido' ? 8 * GB : 16 * GB,
      },
    })),
    recomendados: ['llama3.2:3b', 'qwen2.5-coder:7b'],
    catalogo: {
      fecha: '2026-12-01',
      origen: 'incluido',
      antiguedadDias: 8,
      familias: 180,
      archivoDescartado: false,
    },
  },
  'topologia.servicios': {
    'tienda-demo': ['mysql', 'redis', 'mailpit'],
    'blog-demo': ['mariadb'],
    'api-demo': ['postgresql', 'redis'],
    'panel-demo': ['mysql'],
  },
};
