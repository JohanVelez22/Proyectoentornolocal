// Prueba de humo: arranca la app ya construida (empaquetada con `electron-builder --dir`, o `out/`
// con `--out`), con una carpeta de datos nueva y aislada, y recorre las vistas principales.
// Falla si la ventana queda en blanco, si el Marco no monta, si una vista queda vacía o si hay
// errores o avisos en la consola (también los de CSP).
//
//   node scripts/humo.mjs [--salida <carpeta de electron-builder>] [--out]
//
// `--fotos <carpeta>` guarda una captura de cada vista. En Linux sin pantalla hace falta `xvfb-run`.
import { Buffer } from 'node:buffer';
import { chromium } from 'playwright-core';
import { execFileSync, spawn } from 'node:child_process';
import http from 'node:http';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.join(AQUI, '..');
const args = process.argv.slice(2);
const opcion = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const usarOut = args.includes('--out');

const fotos = opcion('--fotos') && path.resolve(opcion('--fotos'));
if (fotos) mkdirSync(fotos, { recursive: true });
const salida = path.resolve(opcion('--salida') ?? path.join(DESKTOP, 'release'));

const VISTAS = [
  ['Panel / Inicio', '#/'],
  ['Servicios', '#/servicios'],
  ['Versiones', '#/servicios/versiones/node'],
  ['Sitios / Proyectos', '#/proyectos'],
  ['Bases de datos', '#/bases-de-datos'],
  ['Herramientas', '#/herramientas'],
  // D38a: PHP dentro de Servicios y Agentes dentro de IA (con su pestaña).
  ['Servicios / PHP', '#/servicios/php'],
  ['IA / Agentes', '#/ia/agentes'],
  ['IA / Nube', '#/ia/nube'],
  ['IA / Modelos locales', '#/ia/local'],
  ['Ajustes', '#/ajustes'],
];

/** Rutas viejas que ya no son pantalla: tienen que terminar en su pestaña nueva. */
const REDIRECCIONES = [
  ['#/php', '#/servicios/php'],
  ['#/agentes', '#/ia/agentes'],
  ['#/ia-local', '#/ia/local'],
  ['#/sitios', '#/proyectos'],
];

/** El ejecutable de la app empaquetada dentro de la carpeta de salida de electron-builder. */
function buscarEjecutable() {
  if (!existsSync(salida)) throw new Error(`No existe ${salida}: falta electron-builder --dir.`);
  const hijos = readdirSync(salida).map((n) => path.join(salida, n));
  if (process.platform === 'win32') {
    const dir = hijos.find((h) => h.endsWith('win-unpacked'));
    const exe = dir && readdirSync(dir).find((n) => /^WolfCore Dev\.exe$/i.test(n));
    if (dir && exe) return path.join(dir, exe);
  } else if (process.platform === 'darwin') {
    for (const d of hijos.filter(
      (h) => statSync(h).isDirectory() && /^mac/.test(path.basename(h)),
    )) {
      const app = readdirSync(d).find((n) => n.endsWith('.app'));
      if (app) return path.join(d, app, 'Contents', 'MacOS', path.basename(app, '.app'));
    }
  } else {
    const dir = hijos.find((h) => h.endsWith('linux-unpacked'));
    if (dir) {
      const mayor = readdirSync(dir)
        .map((n) => path.join(dir, n))
        .filter((f) => statSync(f).isFile() && !path.extname(f))
        .sort((a, b) => statSync(b).size - statSync(a).size)[0];
      if (mayor) return mayor;
    }
  }
  throw new Error(`No se encontró el ejecutable empaquetado en ${salida}.`);
}

const datos = mkdtempSync(path.join(tmpdir(), 'wolfcore-humo-'));
// Uso del disco (D51): una carpeta temporal con tamaños conocidos. El diálogo nativo no se puede
// manejar desde aquí: con la carpeta de datos aislada, el argumento `--wolfcore-humo` y esta carpeta
// (dentro de la temporal y con este prefijo), `WOLFCORE_HUMO_CARPETA` hace que «Elegir carpeta»
// devuelva esa (el proceso principal la registra y la valida igual que a una elegida).
const discoHumo = mkdtempSync(path.join(tmpdir(), 'wolfcore-humo-disco-'));
mkdirSync(path.join(discoHumo, 'sub'));
writeFileSync(path.join(discoHumo, 'a.bin'), Buffer.alloc(1000));
writeFileSync(path.join(discoHumo, 'sub', 'b.bin'), Buffer.alloc(2500));
writeFileSync(path.join(discoHumo, 'sub', 'c.txt'), Buffer.alloc(4096));
const TOTAL_DISCO_HUMO = 7596;
const env = {
  ...process.env,
  WOLFCORE_DATOS: datos,
  WOLFCORE_HUMO_CARPETA: discoHumo,
  ELECTRON_ENABLE_LOGGING: '1',
};
delete env.ELECTRON_RENDERER_URL;
delete env.ELECTRON_RUN_AS_NODE;
// La CLI `wolf` (D31) viene apagada por defecto: se enciende en la carpeta de datos de prueba para
// comprobar el servidor de órdenes y el cliente contra esta instancia (nunca contra la real).
// Con un config.json ya escrito la app cree que es de un usuario anterior y empieza en Experto (P5);
// el perfil se fija al de una instalación nueva, que es lo que esta prueba representa.
writeFileSync(
  path.join(datos, 'config.json'),
  JSON.stringify({ cli: { activo: true }, ui: { perfilUso: 'intermedio' } }),
);
const comunes = process.platform === 'linux' ? ['--no-sandbox', '--disable-gpu'] : [];

const fallos = [];
const falla = (m) => {
  fallos.push(m);
  console.error(`FALLO: ${m}`);
};
const registro = (m) => console.log(m);

/** Si no se puede conectar: qué responde el puerto de depuración y cómo está el proceso. */
async function diagnosticar(puerto) {
  for (const ruta of ['json/version', 'json/list']) {
    try {
      const r = await fetch(`http://127.0.0.1:${puerto}/${ruta}`, {
        signal: AbortSignal.timeout(8000),
      });
      console.error(`diagnóstico ${ruta}: ${r.status} ${(await r.text()).slice(0, 600)}`);
    } catch (e) {
      console.error(`diagnóstico ${ruta}: ${e}`);
    }
  }
}

let proc = null;
let browser = null;
class CliOmitida extends Error {}
const salidaApp = [];
const sitiosTemporales = [];
try {
  const puerto = String(9400 + Math.floor(Math.random() * 400));
  let exe;
  let argsApp;
  let cwd = DESKTOP;
  if (usarOut) {
    registro(`Arrancando out/ con Electron (datos aislados en ${datos})`);
    exe = (await import('electron')).default;
    argsApp = [...comunes, `--remote-debugging-port=${puerto}`, '--wolfcore-humo', '.'];
  } else {
    // `--exe <ruta>`: la app ya instalada (ver probar-instalador.mjs).
    exe = opcion('--exe') ?? buscarEjecutable();
    registro(`Arrancando ${exe} (datos aislados en ${datos})`);
    argsApp = [...comunes, `--remote-debugging-port=${puerto}`, '--wolfcore-humo'];
    cwd = path.dirname(exe);
  }
  // Se arranca la app a mano y se conecta por CDP: `_electron.launch` espera al inspector de Node y
  // en macOS y Linux se quedaba esperando aunque la app estuviera arriba.
  proc = spawn(exe, argsApp, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] });
  const guardar = (t) => salidaApp.push(String(t));
  proc.stdout.on('data', guardar);
  proc.stderr.on('data', guardar);
  proc.on('exit', (c, sg) => salidaApp.push(`[proceso terminó: código ${c}, señal ${sg}]`));

  let ws = null;
  for (let i = 0; i < 240 && !ws; i++) {
    await new Promise((r) => setTimeout(r, 500));
    const m = /DevTools listening on (ws:\/\/\S+)/.exec(salidaApp.join(''));
    if (m) ws = m[1];
    if (proc.exitCode !== null)
      throw new Error('La app terminó antes de abrir el puerto de depuración.');
  }
  if (!ws) throw new Error('La app no abrió el puerto de depuración en 120 s.');
  try {
    browser = await chromium.connectOverCDP(ws, { timeout: 60_000 });
  } catch (e) {
    await diagnosticar(puerto);
    throw e;
  }
  const contexto = browser.contexts()[0];
  const consola = [];
  const alerta = (tipo, texto) => consola.push(`${tipo}: ${texto}`.slice(0, 500));
  contexto.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') alerta(m.type(), m.text());
  });
  let ventana = contexto.pages().find((p) => !p.url().startsWith('devtools:'));
  for (let i = 0; i < 240 && !ventana; i++) {
    await new Promise((r) => setTimeout(r, 500));
    ventana = contexto.pages().find((p) => !p.url().startsWith('devtools:'));
  }
  if (!ventana) throw new Error('La app no abrió ninguna ventana en 120 s.');
  ventana.on('pageerror', (e) => alerta('excepción', String(e)));
  // Se recarga con los oyentes puestos: nada de lo que pase al cargar se escapa.
  await ventana.reload();

  try {
    await ventana.waitForSelector('.marco .contenido-interno', { timeout: 60_000 });
  } catch {
    const cuerpo = await ventana.evaluate(() => document.body.innerText.length).catch(() => -1);
    falla(`El Marco no montó (la ventana está en blanco; texto del cuerpo: ${cuerpo}).`);
    throw new Error('sin Marco');
  }
  const api = await ventana.evaluate(() => typeof window.entorno === 'object');
  if (!api) falla('El puente del preload (window.entorno) no existe.');
  // Primer arranque (carpeta de datos vacía): el asistente de primeros pasos se abre solo. Se
  // comprueba que abre y se omite con «Lo haré más tarde», que debe cerrarlo y dejarlo visto.
  const asistente = await ventana
    .waitForSelector('[data-primeros-pasos]', { timeout: 45_000 })
    .catch(() => null);
  if (!asistente) {
    const diag = await ventana
      .evaluate(async () => {
        const e = await window.entorno.primerosPasos.estado();
        const p = await window.entorno.preferencias.leer();
        return JSON.stringify({ enUso: e.enUso, sitios: e.sitios, visto: p.asistenteConfigVisto });
      })
      .catch((e) => String(e));
    falla(`El asistente de primeros pasos no se abrió en el primer arranque (${diag}).`);
  } else {
    await ventana.click('[data-primeros-pasos] [data-luego]');
    // Con la animación de cierre: en un equipo lento tarda más de medio segundo.
    const cerro = await ventana
      .waitForSelector('[data-primeros-pasos]', { state: 'detached', timeout: 10_000 })
      .then(() => true)
      .catch(() => false);
    if (!cerro) {
      falla('«Lo haré más tarde» no cerró el asistente de primeros pasos.');
    }
    // La ventana se cierra al instante y el guardado va en cola detrás de otras escrituras de la
    // configuración: en un equipo lento tarda más que el cierre. Se espera al dato, con un tope.
    let visto = null;
    for (let i = 0; i < 40 && visto !== true; i++) {
      visto = await ventana
        .evaluate(() => window.entorno.preferencias.leer())
        .then((p) => p.asistenteConfigVisto)
        .catch(() => null);
      if (visto !== true) await ventana.waitForTimeout(500);
    }
    if (visto !== true) falla('Omitir el asistente de primeros pasos no lo dejó como visto.');
    else
      registro('ok   asistente de primeros pasos: se abrió solo y «Lo haré más tarde» lo omitió');
  }
  // Primer uso: sin el recorrido encima.
  await ventana
    .evaluate(() => window.entorno.preferencias.guardar({ asistenteVisto: true }))
    .catch(() => undefined);
  // El recorrido de bienvenida puede haberse abierto antes de marcarlo como visto: Esc lo cierra.
  if (await ventana.$('[data-recorrido]')) await ventana.keyboard.press('Escape');
  await ventana.waitForTimeout(800);

  for (const [nombre, hash] of VISTAS) {
    await ventana.evaluate((h) => {
      location.hash = h;
    }, hash);
    let largo = 0;
    for (let i = 0; i < 60; i++) {
      await ventana.waitForTimeout(250);
      largo = await ventana.evaluate(() => {
        const c = document.querySelector('.contenido-interno');
        return c ? c.innerText.trim().length : 0;
      });
      if (largo > 40) break;
    }
    const medidas = await ventana.evaluate(() => {
      const c = document.querySelector('.contenido-interno');
      const r = c?.getBoundingClientRect();
      return { alto: r ? Math.round(r.height) : 0, ancho: r ? Math.round(r.width) : 0 };
    });
    const ruta = await ventana.evaluate(() => location.hash);
    if (fotos) {
      const n = `${VISTAS.findIndex((v) => v[1] === hash)}-${nombre.replace(/[^\w]+/g, '-')}.png`;
      await ventana.screenshot({ path: path.join(fotos, n) }).catch(() => undefined);
    }
    if (largo <= 40) falla(`La vista "${nombre}" (${hash}) está vacía (texto: ${largo}).`);
    else if (medidas.alto < 100 || medidas.ancho < 300) {
      falla(`La vista "${nombre}" tiene un tamaño absurdo (${medidas.ancho}x${medidas.alto}).`);
    } else
      registro(`ok   ${nombre} (${ruta}): ${largo} caracteres, ${medidas.ancho}x${medidas.alto}`);
  }
  // La cabecera flotante cabe entera en la ventana, con su margen a los dos lados.
  const cab = await ventana.evaluate(() => {
    const r = document.querySelector('.cabecera')?.getBoundingClientRect();
    const p = document.querySelector('.cabecera .pastilla')?.getBoundingClientRect();
    return r
      ? {
          derecha: r.right,
          pastilla: p ? p.right : 0,
          ventana: document.documentElement.clientWidth,
        }
      : null;
  });
  if (!cab) falla('No se encontró la cabecera.');
  else if (cab.derecha > cab.ventana - 4 || cab.pastilla > cab.derecha - 4)
    falla(`La cabecera se sale de la ventana (${JSON.stringify(cab)}).`);
  else registro(`ok   cabecera: termina en ${Math.round(cab.derecha)} de ${cab.ventana} px`);
  // D38a/G1: 11 entradas, más Telegram (P9), Certificados, Ajustes y Ayuda (debajo, G1d) = 15 (Contenedores queda oculto por defecto).
  const entradas = await ventana.evaluate(() => document.querySelectorAll('.n-menu-item').length);
  if (entradas !== 15) falla(`La barra lateral tiene ${entradas} entradas (se esperaban 15).`);
  else registro('ok   barra lateral: 11 entradas, Ajustes y Ayuda');
  for (const [viejo, nuevo] of REDIRECCIONES) {
    await ventana.evaluate((h) => {
      location.hash = h;
    }, viejo);
    await ventana.waitForTimeout(600);
    const llego = await ventana.evaluate(() => location.hash.split('?')[0]);
    if (llego !== nuevo)
      falla(`La ruta vieja ${viejo} terminó en ${llego} (se esperaba ${nuevo}).`);
    else registro(`ok   redirección ${viejo} -> ${llego}`);
  }
  // Entorno aislado: Windows Sandbox en Windows y la máquina desechable en Linux y macOS.
  await ventana.evaluate(() => {
    location.hash = '#/herramientas';
  });
  try {
    // El perfil inicial no la enseña: se llega con el buscador, como lo haría la persona.
    const buscador = ventana.locator('.barra-herramientas input');
    await buscador.fill(process.platform === 'win32' ? 'sandbox' : 'desechable');
    await ventana.waitForSelector('[data-herramienta="windowsSandbox"]', {
      state: 'attached',
      timeout: 30_000,
    });
    await ventana.evaluate(() =>
      document.querySelector('[data-herramienta="windowsSandbox"]')?.click(),
    );
    const caja =
      process.platform === 'win32'
        ? '[data-testid="sandbox-etapa"]'
        : '[data-testid="desechable-pasos"]';
    await ventana.waitForSelector(caja, { state: 'attached', timeout: 30_000 });
    if (fotos) {
      await ventana.waitForTimeout(2500);
      await ventana.screenshot({ path: path.join(fotos, 'aislado.png'), fullPage: true });
    }
    await buscador.evaluate((e) => {
      e.value = '';
      e.dispatchEvent(new window.Event('input', { bubbles: true }));
    });
    registro('ok   Entorno aislado: la herramienta abrió');
  } catch (e) {
    falla(`Entorno aislado: ${e instanceof Error ? e.message : String(e)}`);
  }

  // Editor de código (D43): se abre la herramienta para que CodeMirror monte y meta sus estilos con
  // la CSP real de la ventana; cualquier aviso de CSP o error de consola hace fallar la prueba.
  await ventana.evaluate(() => {
    location.hash = '#/herramientas';
  });
  // Diff de carpetas (D44): está en la pestaña «Carpetas» de la tarjeta Comparar (D38a); solo se
  // abre la herramienta y la consola tiene que seguir limpia.
  try {
    await ventana.waitForSelector('[data-herramienta="comparar"]', { timeout: 30_000 });
    await ventana.evaluate(() => document.querySelector('[data-herramienta="comparar"]')?.click());
    await ventana.waitForSelector('.n-drawer .n-tabs-tab[data-name="diffCarpetas"]', {
      state: 'attached',
      timeout: 30_000,
    });
    await ventana.evaluate(() =>
      document.querySelector('.n-drawer .n-tabs-tab[data-name="diffCarpetas"]')?.click(),
    );
    await ventana.waitForSelector('.n-drawer .herr', { state: 'attached', timeout: 30_000 });
    registro('ok   Diff de carpetas: la herramienta abrió');
  } catch (e) {
    falla(`El diff de carpetas no abrió: ${e}`);
  }
  try {
    await ventana.waitForSelector('[data-herramienta="editor"]', { timeout: 30_000 });
    // Clic por DOM: un diálogo del primer uso puede cubrir la tarjeta y no importa para esta prueba.
    await ventana.evaluate(() => document.querySelector('[data-herramienta="editor"]')?.click());
    await ventana.waitForSelector('.cm-editor .cm-content', { state: 'attached', timeout: 30_000 });
    const rol = await ventana.getAttribute('.cm-content', 'role');
    registro(`ok   Editor de código: CodeMirror montó (role=${rol})`);
  } catch (e) {
    falla(`El editor de código no montó: ${e}`);
  }
  // Cliente HTTP (D48): la tarjeta abre, y una petición real a un servidor local (127.0.0.1, puerto
  // aleatorio) vuelve con su resumen: comprueba el IPC, el proceso principal y la CSP.
  const servidorHttp = http.createServer((req, res) => {
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ metodo: req.method, ruta: req.url }));
  });
  try {
    await new Promise((ok) => servidorHttp.listen(0, '127.0.0.1', ok));
    const puertoHttp = servidorHttp.address().port;
    await ventana.evaluate(() => {
      location.hash = '#/herramientas';
    });
    await ventana.waitForSelector('[data-herramienta="clienteHttp"]', { timeout: 30_000 });
    await ventana.evaluate(() =>
      document.querySelector('[data-herramienta="clienteHttp"]')?.click(),
    );
    await ventana.waitForSelector('[data-testid="http-url"] input', { timeout: 30_000 });
    await ventana.fill('[data-testid="http-url"] input', `http://127.0.0.1:${puertoHttp}/humo`);
    await ventana.press('[data-testid="http-url"] input', 'Control+Enter');
    await ventana.waitForSelector('[data-testid="http-resumen"]', { timeout: 30_000 });
    const cuerpo = await ventana.textContent('[data-testid="http-cuerpo"]');
    if (!cuerpo || !cuerpo.includes('/humo'))
      falla(`El cliente HTTP no mostró la respuesta: ${cuerpo}`);
    else registro('ok   Cliente HTTP: petición local enviada desde el proceso principal');
  } catch (e) {
    falla(`El cliente HTTP no funcionó: ${e}`);
  } finally {
    servidorHttp.closeAllConnections();
    servidorHttp.close();
  }
  // Guía HTTP (D49): «Probar» de un código arranca el servidor de ejemplo, abre el cliente con la
  // petición rellena (no se envía sola) y, al enviarla, vuelve el 404 de 127.0.0.1.
  try {
    await ventana.evaluate(() => {
      location.hash = '#/herramientas';
    });
    await ventana.waitForSelector('[data-herramienta="guias"]', { timeout: 30_000 });
    await ventana.evaluate(() => document.querySelector('[data-herramienta="guias"]')?.click());
    await ventana.waitForSelector('.n-drawer .n-tabs-tab[data-name="guiaHttp"]', {
      state: 'attached',
      timeout: 30_000,
    });
    await ventana.evaluate(() =>
      document.querySelector('.n-drawer .n-tabs-tab[data-name="guiaHttp"]')?.click(),
    );
    await ventana.waitForSelector('[data-testid="probar-codigo-404"]', {
      state: 'attached',
      timeout: 30_000,
    });
    await ventana.evaluate(() => {
      const b = document.querySelector('[data-testid="probar-codigo-404"]');
      b?.closest('details')?.setAttribute('open', '');
      b?.click();
    });
    await ventana.waitForSelector('[data-testid="http-url"] input', { timeout: 30_000 });
    const url = await ventana.inputValue('[data-testid="http-url"] input');
    if (!/^http:\/\/127\.0\.0\.1:\d+\/estado\/404$/.test(url))
      falla(`«Probar» no rellenó la URL del servidor de ejemplo: ${url}`);
    if ((await ventana.locator('[data-testid="http-resumen"]').count()) > 0)
      falla('«Probar» envió la petición sin que el usuario pulsara Enviar.');
    await ventana.press('[data-testid="http-url"] input', 'Control+Enter');
    await ventana.waitForSelector('[data-testid="http-resumen"]', { timeout: 30_000 });
    const resumen = await ventana.textContent('[data-testid="http-resumen"]');
    const cuerpo404 = await ventana.textContent('[data-testid="http-cuerpo"]');
    if (!/404/.test(`${resumen} ${cuerpo404}`))
      falla(`El ejemplo 404 no devolvió un 404: ${resumen} ${cuerpo404}`);
    else
      registro('ok   Guía HTTP: «Probar» 404 abrió el cliente y el servidor de ejemplo respondió');
  } catch (e) {
    falla(`La guía HTTP (Probar) no funcionó: ${e}`);
  }
  // Guía de Git (D50): abre la pestaña, entra al laboratorio y ejecuta init y status en la carpeta
  // de práctica propia de WolfCore (sin red, sin tocar ningún repositorio real).
  try {
    await ventana.keyboard.press('Escape');
    await ventana.waitForSelector('.n-drawer', { state: 'detached', timeout: 15_000 });
    await ventana.waitForSelector('[data-herramienta="guias"]', { timeout: 30_000 });
    await ventana.evaluate(() => document.querySelector('[data-herramienta="guias"]')?.click());
    await ventana.waitForSelector('.n-drawer .n-tabs-tab[data-name="guiaGit"]', {
      state: 'attached',
      timeout: 30_000,
    });
    await ventana.evaluate(() =>
      document.querySelector('.n-drawer .n-tabs-tab[data-name="guiaGit"]')?.click(),
    );
    await ventana.waitForSelector('[data-testid="git-tema-configuracion"]', {
      state: 'attached',
      timeout: 30_000,
    });
    await ventana.evaluate(() =>
      document.querySelector('[data-testid="git-modo-laboratorio"]')?.click(),
    );
    // Ronda usuario: el laboratorio abre en el ejercicio guiado (un paso a la vez).
    await ventana.waitForSelector('[data-testid="lab-paso-0"], [data-testid="lab-sin-git"]', {
      state: 'attached',
      timeout: 60_000,
    });
    if ((await ventana.locator('[data-testid="lab-sin-git"]').count()) > 0) {
      registro(
        'ok   Guía de Git: sin git en este equipo, el laboratorio lo explica y no instala nada',
      );
    } else {
      // 1) Ejercicio guiado: el paso 1 ejecuta init, add y commit, y su salida y el historial
      //    aparecen pegados al paso.
      await ventana.evaluate(() => document.querySelector('[data-testid="lab-paso-0"]')?.click());
      await ventana.waitForFunction(
        () => {
          const t = document.querySelector('[data-testid="lab-salida-paso"]')?.textContent ?? '';
          return /git init/.test(t) && /git commit/.test(t);
        },
        undefined,
        { timeout: 60_000 },
      );
      await ventana.waitForFunction(
        () =>
          /Base: color azul/.test(
            document.querySelector('[data-testid="lab-historial-paso"]')?.textContent ?? '',
          ),
        undefined,
        { timeout: 60_000 },
      );
      // El paso queda hecho: «Siguiente» se activa.
      await ventana.waitForFunction(
        () => {
          const b = document.querySelector('[data-testid="lab-siguiente"]');
          return b !== null && !b.hasAttribute('disabled');
        },
        undefined,
        { timeout: 60_000 },
      );
      registro('ok   Guía de Git: el ejercicio guiado ejecutó el paso 1 y mostró su salida');
      // 2) Práctica libre: status sobre el mismo repositorio de práctica.
      await ventana.evaluate(() => {
        const r = [...document.querySelectorAll('[data-testid="lab-modo"] input')].find(
          (i) => i.value === 'libre',
        );
        r?.click();
      });
      await ventana.waitForFunction(
        () => {
          const b = document.querySelector('[data-testid="lab-status"]');
          return b !== null && !b.hasAttribute('disabled');
        },
        undefined,
        { timeout: 60_000 },
      );
      await ventana.evaluate(() => document.querySelector('[data-testid="lab-status"]')?.click());
      await ventana.waitForFunction(
        () =>
          /git status/.test(
            document.querySelector('[data-testid="lab-salida"]')?.textContent ?? '',
          ),
        undefined,
        { timeout: 60_000 },
      );
      const salida = await ventana.textContent('[data-testid="lab-salida"]');
      if (!/On branch main/.test(salida ?? ''))
        falla(`El laboratorio de Git no mostró «On branch main»: ${salida}`);
      else registro('ok   Guía de Git: la práctica libre ejecutó status en su carpeta propia');
    }
  } catch (e) {
    const vista = await ventana
      .evaluate(
        () =>
          `${document.querySelector('[data-testid="lab-salida-paso"]')?.textContent ?? ''} ${document.querySelector('[data-testid="lab-salida"]')?.textContent ?? ''} | ${[...document.querySelectorAll('.n-message')].map((m) => m.textContent).join(' / ')}`,
      )
      .catch(() => '');
    falla(`La guía de Git (laboratorio) no funcionó: ${e} [${vista}]`);
  }
  // Uso del disco (D51): abre la tarjeta, analiza la carpeta temporal por la interfaz y comprueba
  // el total exacto con el mismo IPC (el recorrido corre en su utilityProcess).
  try {
    await ventana.keyboard.press('Escape');
    await ventana.waitForSelector('.n-drawer', { state: 'detached', timeout: 15_000 });
    await ventana.waitForSelector('[data-herramienta="usoDisco"]', { timeout: 30_000 });
    await ventana.evaluate(() => document.querySelector('[data-herramienta="usoDisco"]')?.click());
    await ventana.waitForSelector('[data-testid="disco-elegir"]', {
      state: 'attached',
      timeout: 30_000,
    });
    await ventana.evaluate(() => document.querySelector('[data-testid="disco-elegir"]')?.click());
    await ventana.waitForSelector('[data-testid="disco-resumen"]', {
      state: 'attached',
      timeout: 60_000,
    });
    const total = await ventana.evaluate(async () => {
      const carpeta = await window.entorno.sistema.elegirCarpeta();
      const r = await window.entorno.discoUso.analizar(carpeta);
      return r.total;
    });
    if (total !== TOTAL_DISCO_HUMO)
      falla(`Uso del disco: el total fue ${total} y debía ser ${TOTAL_DISCO_HUMO}`);
    else
      registro(`ok   Uso del disco: analizó una carpeta temporal (${total} bytes) en su proceso`);
  } catch (e) {
    falla(`Uso del disco no funcionó: ${e}`);
  }
  // Compartir carpeta o archivo (D52): solo abre la tarjeta y comprueba el estado vacío. NO elige
  // nada ni comparte: no se abre ningún túnel ni se publica nada.
  try {
    await ventana.keyboard.press('Escape');
    await ventana.waitForSelector('.n-drawer', { state: 'detached', timeout: 15_000 });
    await ventana.waitForSelector('[data-herramienta="compartir"]', { timeout: 30_000 });
    await ventana.evaluate(() => document.querySelector('[data-herramienta="compartir"]')?.click());
    await ventana.waitForSelector('[data-testid="compartir-elegir-carpeta"]', {
      state: 'attached',
      timeout: 30_000,
    });
    const vacio = await ventana.evaluate(
      () => document.querySelector('.compartir .estado-vacio') !== null,
    );
    const activa = await ventana.evaluate(
      () => document.querySelector('[data-testid="compartir-activa"]') !== null,
    );
    if (!vacio || activa) falla('Compartir: la tarjeta no mostró el estado vacío al abrirse');
    else registro('ok   Compartir carpeta o archivo: la tarjeta abre vacía (sin compartir nada)');
  } catch (e) {
    falla(`Compartir carpeta o archivo no funcionó: ${e}`);
  }
  // Proyecto estático (el mínimo de «crear un proyecto»): se guarda el sitio con la carpeta de
  // prueba y aparece en la lista. Con WOLFCORE_DATOS el hosts real no se escribe.
  try {
    const carpetaSitio = mkdtempSync(path.join(tmpdir(), 'wolfcore-humo-sitio-'));
    writeFileSync(path.join(carpetaSitio, 'index.html'), '<title>humo</title>hola');
    sitiosTemporales.push(carpetaSitio);
    const creado = await ventana.evaluate(async (carpeta) => {
      const r = await window.entorno.sitios.guardar({
        nombre: 'Humo estatico',
        dominio: 'humo-estatico.test',
        alias: [],
        carpeta,
        tipo: 'estatico',
        php: null,
        puertoProxy: null,
        reglasExtra: '',
        urlBaseVar: null,
        datosReales: false,
        https: false,
        redirigirHttps: false,
        confiado: false,
        git: null,
        procesos: [],
        runtimes: {},
        nota: '',
      });
      const lista = await window.entorno.sitios.listar();
      return { id: r.sitio.id, esta: lista.some((x) => x.dominio === 'humo-estatico.test') };
    }, carpetaSitio);
    if (!creado.id || !creado.esta) falla('El proyecto estático no quedó en la lista de sitios.');
    else registro('ok   proyecto estático: creado y en la lista de sitios');
  } catch (e) {
    falla(`No se pudo crear el proyecto estático: ${e}`);
  }
  // `wolf status --json` contra ESTA instancia (WOLFCORE_DATOS): el cliente real, con el Electron
  // empaquetado como Node (ELECTRON_RUN_AS_NODE), igual que lo lanza el wolf.exe de la app.
  try {
    const archivoCli = path.join(datos, 'run', 'cli.json');
    for (let i = 0; i < 60 && !existsSync(archivoCli); i++)
      await new Promise((r) => setTimeout(r, 500));
    if (!existsSync(archivoCli)) {
      // En los runners de GitHub el dueño de las carpetas nuevas es el grupo Administradores, no el
      // usuario: el servidor de órdenes se niega a escribir su token ahí (es lo que debe hacer).
      // Esa comprobación de dueño se prueba con dobles; en un equipo real este paso sí es obligatorio.
      // Solo se omite en el CI de Windows: en macOS y Linux el dueño sí es el usuario y un fallo
      // aquí es real. (No se comprueba el dueño de la carpeta directamente: en Windows exigiría
      // consultar la ACL y el servidor ya aplica esa misma regla.)
      if (process.env.CI && process.platform === 'win32') throw new CliOmitida();
      throw new Error('el servidor de órdenes no escribió run/cli.json');
    }
    const script = usarOut
      ? path.join(DESKTOP, 'out', 'cli', 'wolf.cjs')
      : path.join(
          ...(process.platform === 'darwin'
            ? [path.dirname(exe), '..', 'Resources']
            : [path.dirname(exe), 'resources']),
          'app.asar',
          'out',
          'cli',
          'wolf.cjs',
        );
    // En el AppImage el cliente va dentro del archivo: la app lo copia a sus datos al agregar `wolf`
    // al PATH (aquí no se toca el PATH) y lo lanza así, con `--no-sandbox` al final.
    const enAppImage = exe.endsWith('.AppImage');
    const copia = path.join(datos, 'wolf.cjs');
    if (enAppImage) copyFileSync(path.join(DESKTOP, 'out', 'cli', 'wolf.cjs'), copia);
    const orden = [enAppImage ? copia : script, 'status', '--json'];
    if (enAppImage) orden.push('--no-sandbox');
    const salidaTotal = execFileSync(exe, orden, {
      encoding: 'utf8',
      windowsHide: true,
      timeout: 90_000,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...env, ELECTRON_RUN_AS_NODE: '1' },
    });
    // Sin FUSE (la nube), el AppImage lista los archivos que extrae y esa lista puede salir antes,
    // después o partida por la mitad de un nombre: la respuesta se saca de en medio.
    const salidaCli = /[[{]\r?\n {2}[\s\S]*?\r?\n[\]}]/.exec(salidaTotal)?.[0];
    if (!salidaCli) {
      const otras = salidaTotal.split('\n').filter((l) => !l.startsWith('/tmp/appimage_extracted'));
      throw new Error(`sin JSON en ${salidaTotal.length} caracteres: ${otras.join(' ⏎ ')}`);
    }
    const estado = JSON.parse(salidaCli);
    if (typeof estado !== 'object' || estado === null) throw new Error('salida inesperada');
    if (!/nginx/.test(salidaCli)) throw new Error('la salida no lista los servicios');
    registro(
      `ok   wolf status --json: respondió contra esta instancia (${salidaCli.length} bytes)`,
    );
  } catch (e) {
    if (e instanceof CliOmitida) {
      registro('--   wolf status omitido en CI: el dueño de la carpeta de datos no es el usuario');
    } else {
      falla(
        `wolf status no respondió contra esta instancia: ${String(e).slice(0, 400)} … ${String(e?.stderr ?? '').slice(-400)}`,
      );
    }
  }
  // Captura (D35): sin abrir la captura de pantalla (ocultaría las ventanas y fotografiaría el
  // escritorio real), se comprueba que el servicio responde con su estado y su atajo.
  try {
    const cap = await ventana.evaluate(() => window.entorno.captura.leer());
    if (typeof cap !== 'object' || cap === null) throw new Error('sin estado');
    registro(`ok   captura: el servicio responde (${Object.keys(cap).join(', ')})`);
  } catch (e) {
    falla(`La captura no respondió: ${e}`);
  }
  // Sin consolas: ningún proceso de la app (ni sus hijos) tiene una ventana visible que no sea la
  // principal (una consola de cmd, PowerShell o Node parpadearía al usuario). Además se buscan
  // ventanas nuevas de Windows Terminal y de conhost iniciadas después que la app. La comprobación
  // es PARCIAL: mira ventanas principales de procesos (MainWindowHandle), no recorre todas las
  // ventanas del escritorio, y una terminal que el propio usuario abra durante la prueba la
  // dispararía (falso positivo). Nunca abre ninguna ventana.
  if (process.platform === 'win32' && proc?.pid) {
    try {
      const salida = execFileSync(
        'powershell',
        [
          '-NoProfile',
          '-NonInteractive',
          '-Command',
          `$todos = Get-CimInstance Win32_Process; $ids = @(${proc.pid}); do { $n = @($todos | Where-Object { $ids -contains $_.ParentProcessId -and $ids -notcontains $_.ProcessId } | ForEach-Object { $_.ProcessId }); $ids += $n } while ($n.Count -gt 0); Get-Process -Id $ids -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 -and $_.Id -ne ${proc.pid} } | ForEach-Object { $_.ProcessName + '|' + $_.MainWindowTitle }; $ini = (Get-Process -Id ${proc.pid} -ErrorAction SilentlyContinue).StartTime; if ($ini) { Get-Process -Name WindowsTerminal,conhost -ErrorAction SilentlyContinue | Where-Object { $_.StartTime -ge $ini -and $_.MainWindowHandle -ne 0 } | ForEach-Object { $_.ProcessName + '|' + $_.MainWindowTitle } }; 'FIN'; exit 0`,
        ],
        {
          encoding: 'utf8',
          windowsHide: true,
          timeout: 60_000,
          stdio: ['ignore', 'pipe', 'ignore'],
        },
      )
        .split(String.fromCharCode(10))
        .map((l) => l.trim())
        .filter(Boolean);
      // Sin ningún Windows Terminal abierto, `Get-Process` deja un código de error aunque todo vaya
      // bien: se sale con 0 y la marca final dice si la comprobación llegó hasta el final.
      if (salida.pop() !== 'FIN') throw new Error('la comprobación no terminó');
      if (salida.length > 0)
        falla(`Hay ventanas visibles de procesos hijos (consolas): ${salida.join(', ')}`);
      else registro('ok   sin consolas: ningún proceso hijo tiene ventana visible');
    } catch (e) {
      falla(`No se pudo comprobar las consolas: ${e}`);
    }
  }
  await ventana.waitForTimeout(500);

  if (consola.length > 0) {
    for (const c of new Set(consola)) falla(`consola de la ventana -> ${c}`);
  } else registro('ok   consola sin errores ni avisos');
} catch (e) {
  if (!fallos.length || !/sin Marco/.test(String(e)))
    falla(`excepción en la prueba: ${e?.stack ?? e}`);
} finally {
  if (browser) await browser.close().catch(() => undefined);
  // Solo por su propio PID.
  if (proc && proc.exitCode === null && proc.pid) {
    try {
      process.kill(proc.pid);
    } catch {
      /* ya salió */
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  if (fallos.length > 0 && salidaApp.length > 0) {
    console.error('--- salida de la app (últimas líneas) ---');
    console.error(
      salidaApp.join('').split(String.fromCharCode(10)).slice(-40).join(String.fromCharCode(10)),
    );
  }
  try {
    rmSync(datos, { recursive: true, force: true });
    rmSync(discoHumo, { recursive: true, force: true });
    for (const c of sitiosTemporales) rmSync(c, { recursive: true, force: true });
  } catch {
    /* un archivo aún abierto en Windows: es una carpeta temporal */
  }
}

if (fallos.length > 0) {
  console.error(`\nPrueba de humo FALLIDA (${fallos.length}).`);
  process.exit(1);
}
console.log('\nPrueba de humo correcta.');
process.exit(0);
