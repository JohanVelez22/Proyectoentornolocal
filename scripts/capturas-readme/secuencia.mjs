/* global document, getComputedStyle, URL */
import { readFileSync } from 'node:fs';
import { DATOS } from './datos-demo.mjs';

/** Script de ejemplo de «Crear scripts» (copia diaria de una base), generado por su plantilla. */
const PLANTILLA_SCRIPT = JSON.parse(
  readFileSync(new URL('./plantilla-script-demo.json', import.meta.url), 'utf8'),
);

/** «Revisar archivo»: un archivo inventado que se hace pasar por una factura. */
const ARCHIVO_SOSPECHOSO = {
  id: '0b8f1d2e-3c4a-4b5c-8d6e-7f8091a2b3c4',
  nombre: 'factura.pdf.exe',
  extension: 'exe',
  tamano: 248320,
  sha256: '9f2c4e1ab37d5c8e0f6a2b9d4c7e1f3a8b5d2c6e9f0a1b4c7d2e5f8a3b6c9d0e',
  tipo: 'pe',
  senales: [
    { codigo: 'dobleExtension', nivel: 'alta', dato: 'pdf.exe' },
    { codigo: 'ejecutableDescargado', nivel: 'media' },
  ],
  origen: { zona: 3, sitio: 'descargas.ejemplo.com' },
};

/** «Auditar seguridad»: hallazgos de ejemplo de un proyecto local (rutas y datos ficticios). */
const AUDITORIA_DEMO = {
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
      total: 3,
      casos: [
        {
          donde: 'app/Http/Controllers/BuscarController.php:48',
          detalle: 'DB::select("... WHERE nombre LIKE \'%$termino%\'")',
        },
        { donde: 'app/Http/Controllers/BuscarController.php:71' },
        { donde: 'app/Models/Pedido.php:132' },
      ],
    },
    {
      tipo: 'archivo_expuesto',
      nivel: 'critico',
      total: 1,
      casos: [{ donde: '/.env', detalle: 'HTTP 200 — el archivo de configuración responde' }],
    },
    {
      tipo: 'secreto_en_codigo',
      nivel: 'alto',
      total: 2,
      casos: [
        { donde: 'config/services.php:19', detalle: "'secret' => '•••• (secreto enmascarado)'" },
        { donde: 'resources/js/app.js:4' },
      ],
    },
    {
      tipo: 'depuracion_activa',
      nivel: 'alto',
      total: 1,
      casos: [{ donde: '.env:5', detalle: 'APP_DEBUG=true' }],
    },
    {
      tipo: 'sin_cabeceras',
      nivel: 'medio',
      total: 2,
      casos: [
        { donde: 'http://tienda-demo.test/', detalle: 'Falta Content-Security-Policy' },
        { donde: 'http://tienda-demo.test/', detalle: 'Falta X-Content-Type-Options' },
      ],
    },
    {
      tipo: 'revela_version',
      nivel: 'bajo',
      total: 1,
      casos: [{ donde: 'http://tienda-demo.test/', detalle: 'Server: nginx/1.27.2' }],
    },
  ],
  capturas: [],
};

const abrirHerramienta = (nombre) => async (pag) => {
  await pag.getByText(nombre, { exact: true }).first().click();
  await pag.waitForTimeout(1500);
};

// Las pantallas que se capturan para el README, en orden. `antes(pag)` prepara la pantalla
// (abrir una pestaña, un panel…) antes de la foto; `claro: true` la hace con el tema claro.
const TEMA_CLARO = {
  'preferencias.leer': {
    tema: 'claro',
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
};

/** La barra de arriba flota sobre el contenido: lo que se sube tiene que quedar por debajo. */
const ALTO_CABECERA = 76;

export const CAPTURAS = [
  { archivo: 'inicio', ruta: '/' },
  { archivo: 'proyectos-claro', ruta: '/proyectos', claro: true, datos: TEMA_CLARO },
  {
    archivo: 'proyectos',
    ruta: '/proyectos',
    datos: {
      'git.estado': {
        rama: 'main',
        cambiosLocales: 2,
        adelante: 1,
        atras: 0,
        remoto: 'https://github.com/ejemplo/tienda-demo.git',
      },
      'remotos.estado': { activo: false },
    },
    // Abre los detalles de «Tienda demo»: ahí está el diagrama de lo que usa el sitio.
    antes: async (pag) => {
      await pag.getByRole('button', { name: 'Detalles' }).last().click();
      await pag.waitForTimeout(600);
      await pag.getByRole('button', { name: 'Ver diagrama' }).click();
      await pag.waitForTimeout(900);
      // Sube el contenido para que la tarjeta abierta quede arriba y se vea entera con su diagrama.
      await pag.evaluate((CABECERA) => {
        const tarjeta = document.querySelector('section.lista')?.lastElementChild;
        let cont = tarjeta?.parentElement ?? null;
        while (
          cont &&
          !(
            cont.scrollHeight > cont.clientHeight + 4 &&
            /auto|scroll/.test(getComputedStyle(cont).overflowY)
          )
        ) {
          cont = cont.parentElement;
        }
        if (cont && tarjeta) {
          cont.scrollTop +=
            tarjeta.getBoundingClientRect().top - cont.getBoundingClientRect().top - CABECERA;
        }
      }, ALTO_CABECERA);
    },
  },
  {
    archivo: 'servicios',
    ruta: '/servicios',
    // Sube hasta el grupo de PHP para que se vean también las bases de datos y el correo.
    antes: async (pag) => {
      await pag.evaluate((CABECERA) => {
        const rotulo = [...document.querySelectorAll('*')].find(
          (e) =>
            e.children.length === 0 &&
            /^Una instalación por versión/i.test(e.textContent?.trim() ?? ''),
        );
        let cont = rotulo?.parentElement ?? null;
        while (
          cont &&
          !(
            cont.scrollHeight > cont.clientHeight + 4 &&
            /auto|scroll/.test(getComputedStyle(cont).overflowY)
          )
        ) {
          cont = cont.parentElement;
        }
        if (cont && rotulo)
          cont.scrollTop +=
            rotulo.getBoundingClientRect().top - cont.getBoundingClientRect().top - CABECERA;
      }, ALTO_CABECERA);
    },
  },
  { archivo: 'bases-de-datos', ruta: '/bases-de-datos' },
  { archivo: 'ia-nube', ruta: '/ia/nube' },
  {
    archivo: 'zen-pas',
    ruta: '/proyectos',
    // Abre el panel de Zen-Pas (el botón del lobo) y deja una conversación de ejemplo en su memoria.
    antes: async (pag) => {
      await pag.locator('button.lobito').click();
      await pag.waitForTimeout(700);
      await pag.evaluate(() => {
        const pinia = document.querySelector('#app').__vue_app__.config.globalProperties.$pinia;
        const lobo = pinia._s.get('lobo');
        lobo.mensajes.push(
          { id: 1, rol: 'usuario', texto: '¿Cómo activo HTTPS en tienda-demo.test?' },
          {
            id: 2,
            rol: 'lobo',
            texto:
              'En Proyectos, edite el sitio y active el interruptor **HTTPS**. La primera vez, WolfCore Dev crea su propia autoridad de certificados y emite el certificado del sitio.\n\nPara que Chrome y Edge confíen en él, vaya a Ajustes → HTTPS y pulse **Instalar autoridad**. Windows le pedirá una confirmación.',
            rutas: ['proyectos', 'ajustes'],
            via: { nombre: 'Ollama', local: true, modelo: 'qwen2.5-coder:7b' },
          },
        );
      });
      await pag.waitForTimeout(600);
    },
  },
  { archivo: 'telegram', ruta: '/telegram' },
  { archivo: 'herramientas', ruta: '/herramientas' },
  {
    archivo: 'editar-ia',
    ruta: '/herramientas',
    datos: {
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
            peticion:
              'Ponga verde el botón de comprar, con esquinas redondeadas, y cambie el título',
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
    },
    antes: async (pag) => {
      // Con el modo aprender encendido: cada cambio explica qué hace y por qué.
      await pag.evaluate(() => globalThis.localStorage.setItem('wc-editar-ia-aprender', '1'));
      await pag.evaluate(() => {
        const e = document.querySelector('[data-herramienta="editarIa"]');
        (e.matches('button') ? e : (e.querySelector('button') ?? e)).click();
      });
      await pag.waitForSelector('[data-testid="cambio-archivo"]');
      await pag.waitForTimeout(1200);
    },
  },
  {
    archivo: 'doctor',
    ruta: '/doctor',
    // Al abrirse vuelve a mirar los problemas: el mismo resultado de ejemplo.
    datos: { 'doctor.revisar': DATOS['doctor.ultimo'] },
  },
  {
    archivo: 'temas',
    ruta: '/ajustes?foco=apariencia',
    // Abre «Crear un tema»: el editor con sus colores y la vista previa.
    antes: async (pag) => {
      await pag.locator('[data-crear-tema]').click();
      await pag.waitForTimeout(700);
      await pag.locator('[data-testid="tema-propio-nombre"] input').fill('Café de noche');
      for (const [campo, color] of [
        ['fondo', '#1b1410'],
        ['tarjeta', '#2a1f18'],
        ['acento', '#e0a458'],
        ['texto', '#f3e9dc'],
      ]) {
        await pag.click(`[data-color="${campo}"] .campo-color`);
        const entrada = pag.locator('.n-color-picker-panel input').last();
        await entrada.fill(color);
        await entrada.press('Enter');
        await pag.click('.editor-tema .lado-titulo');
        await pag.waitForTimeout(300);
      }
    },
  },
  {
    archivo: 'revisar-archivo',
    ruta: '/herramientas',
    datos: {
      'revisarArchivo.estado': {
        motor: 'defender',
        antivirus: true,
        instalar: [],
        clave: { configurada: true, final: 'abcd' },
        cifrado: true,
      },
      'revisarArchivo.elegir': { ok: true, archivo: ARCHIVO_SOSPECHOSO },
      'revisarArchivo.antivirus': {
        estado: 'amenaza',
        motor: 'defender',
        amenazas: ['Trojan:Win32/AgentTesla!ml'],
        categorias: ['trojan'],
      },
      'revisarArchivo.virusTotal': {
        ok: true,
        conocido: true,
        datos: {
          estadisticas: { malicioso: 38, sospechoso: 2, inofensivo: 0, sinDetectar: 32, total: 72 },
          detecciones: [
            { motor: 'Microsoft', categoria: 'malicious', resultado: 'Trojan:Win32/AgentTesla' },
            { motor: 'ESET-NOD32', categoria: 'malicious', resultado: 'MSIL/Spy.AgentTesla.F' },
          ],
          etiqueta: 'trojan.agenttesla/msil',
          categorias: [
            { categoria: 'trojan', votos: 30 },
            { categoria: 'spyware', votos: 12 },
          ],
          familias: ['agenttesla'],
          nombre: 'factura.exe',
          tipo: 'Win32 EXE',
          primeraVez: 1_766_000_000_000,
          ultimoAnalisis: 1_766_400_000_000,
          reputacion: -56,
          firma: null,
        },
      },
    },
    antes: async (pag) => {
      await abrirHerramienta('Revisar archivo')(pag);
      await pag.locator('[data-testid=revisar-elegir]').first().click();
      await pag.waitForTimeout(1500);
    },
  },
  {
    archivo: 'auditar-proyecto',
    ruta: '/herramientas',
    datos: {
      'auditoria.estado': { enCurso: null, ultimo: null },
      'auditoria.iniciar': AUDITORIA_DEMO,
    },
    antes: async (pag) => {
      await pag.evaluate(() => {
        const e = document.querySelector('[data-herramienta="revisarProyecto"]');
        (e.matches('button') ? e : (e.querySelector('button') ?? e)).click();
      });
      await pag.waitForTimeout(1200);
      // Elegir un proyecto abre el diálogo; la auditoría va en la pestaña «Seguridad» (NTabs perezoso).
      await pag.locator('[data-testid=revisar-abrir]').first().click();
      await pag.waitForTimeout(600);
      await pag.locator('.n-tabs-tab', { hasText: 'Seguridad' }).click();
      await pag.waitForTimeout(400);
      await pag.locator('[data-testid=auditar-iniciar]').click();
      await pag.waitForSelector('[data-testid=auditar-hallazgo-0]');
      await pag.waitForTimeout(1000);
    },
  },
  {
    archivo: 'crear-scripts',
    ruta: '/herramientas',
    datos: {
      'crearScripts.estado': { compilador: true },
      'crearScripts.plantilla': PLANTILLA_SCRIPT,
      'crearScripts.propias': [],
    },
    antes: async (pag) => {
      await abrirHerramienta('Crear scripts')(pag);
      await pag
        .getByRole('button', { name: /Generar script/ })
        .first()
        .click();
      await pag.waitForTimeout(1200);
      // La consola de prueba simulada, con el final del script encima.
      await pag.locator('[data-testid=scripts-probar-consola]').click();
      await pag.waitForTimeout(1200);
      await pag.locator('[data-testid=scripts-consola]').evaluate((e) => {
        const caja = e.closest('.n-drawer-body-content-wrapper');
        if (caja) caja.scrollTop += e.getBoundingClientRect().top - 420;
      });
      await pag.waitForTimeout(400);
    },
  },
];
