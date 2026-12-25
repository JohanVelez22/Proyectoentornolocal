import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { BrowserWindow, dialog, session, type Session } from 'electron';
import { esIdSecretoRecorrido } from '@pel/core';
import type { AlmacenRecorridos, DescripcionObjetivo, NavegadorAbierto, Nucleo } from '@pel/core';
import { opcionesVentanaBase } from './iconoApp';
import type { AlmacenSecretos } from './secretos';
import type { TextosMain } from './textos';

/**
 * El navegador de «Recorridos»: el Chromium de Electron en una ventana oculta, como el de la
 * auditoría y la revisión, pero INTERACTIVO (pulsa, escribe, comprueba). Mismos límites de
 * seguridad: sesión propia en memoria (sin cookies de la app ni de la persona), aislada y en la
 * caja de arena, sin permisos, descargas ni ventanas nuevas, y SOLO contra el sitio LOCAL (se corta
 * toda petición cuyo host no sea local). Las capturas tapan los campos sensibles antes de la foto.
 */
const ANCHO = 1280;
const ALTO = 800;
const PLAZO_CARGA = 20_000;
const MUNDO = 7421;

const LOOPBACK = /^(localhost|127(?:\.\d{1,3}){3}|\[?::1\]?|0\.0\.0\.0)$/i;
const esLocal = (host: string): boolean => LOOPBACK.test(host) || /\.(test|localhost)$/i.test(host);

const dormir = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const conPlazo = <T>(p: Promise<T>, ms: number): Promise<T | null> => {
  let t: NodeJS.Timeout | undefined;
  return Promise.race([
    p.catch(() => null),
    new Promise<null>((r) => {
      t = setTimeout(() => r(null), ms);
    }),
  ]).finally(() => clearTimeout(t));
};

/* ---- Guion que corre DENTRO de la página (mundo aislado) para pulsar/escribir/comprobar. ---- */

/** Pulsa por selector CSS o, si no, por el texto visible de un elemento pulsable. */
const JS_PULSAR = (objetivo: string): string => `(() => {
  const obj = ${JSON.stringify(objetivo)};
  const visible = (el) => el && el.offsetParent !== null && !el.disabled;
  let el = null;
  try { el = document.querySelector(obj); } catch { el = null; }
  if (!visible(el)) {
    const t = obj.trim().toLowerCase();
    const cand = [...document.querySelectorAll('button, a, [role=button], input[type=submit], input[type=button], summary, label')];
    el = cand.find((e) => visible(e) && ((e.innerText || e.value || '').trim().toLowerCase().includes(t))) || null;
  }
  if (!visible(el)) return false;
  el.scrollIntoView({ block: 'center' });
  el.click();
  return true;
})()`;

/** Escribe en un campo por selector CSS, o por nombre/id/placeholder/aria/etiqueta. */
const JS_ESCRIBIR = (campo: string, valor: string): string => `(() => {
  const campo = ${JSON.stringify(campo)};
  const valor = ${JSON.stringify(valor)};
  const esCampo = (e) => e && (e.tagName === 'INPUT' || e.tagName === 'TEXTAREA' || e.tagName === 'SELECT');
  const t = campo.trim().toLowerCase();
  let el = null;
  try { el = document.querySelector(campo); } catch { el = null; }
  if (!esCampo(el)) {
    const campos = [...document.querySelectorAll('input, textarea, select')].filter((e) => e.offsetParent !== null);
    const etiqueta = (e) => {
      let s = (e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.name || e.id || '');
      if (e.id) { const l = document.querySelector('label[for=' + CSS.escape(e.id) + ']'); if (l) s += ' ' + l.innerText; }
      const lp = e.closest('label'); if (lp) s += ' ' + lp.innerText;
      return s.toLowerCase();
    };
    el = campos.find((e) => etiqueta(e).includes(t)) || null;
  }
  if (!esCampo(el)) return false;
  const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const set = Object.getOwnPropertyDescriptor(proto, 'value');
  if (set && set.set) set.set.call(el, valor); else el.value = valor;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
})()`;

const JS_VER_TEXTO = (texto: string): string =>
  `(() => (document.body ? document.body.innerText.includes(${JSON.stringify(texto)}) : false))()`;

/**
 * Describe el elemento REAL que `pulsar(objetivo)` tocaría (misma resolución que JS_PULSAR), sin
 * pulsarlo: nombre, texto, value, aria, title, id, clases y, si está en un formulario, su método y
 * acción. Así el núcleo decide si la acción es peligrosa mirando el elemento de verdad, no solo el
 * texto que escribió la IA (un selector neutro, un «Sí» de un modal…). Devuelve null si no lo halla.
 */
const JS_DESCRIBIR = (objetivo: string): string => `(() => {
  const obj = ${JSON.stringify(objetivo)};
  const visible = (el) => el && el.offsetParent !== null;
  let el = null;
  try { el = document.querySelector(obj); } catch { el = null; }
  if (!visible(el)) {
    const t = obj.trim().toLowerCase();
    const cand = [...document.querySelectorAll('button, a, [role=button], input[type=submit], input[type=button], summary, label')];
    el = cand.find((e) => visible(e) && ((e.innerText || e.value || '').trim().toLowerCase().includes(t))) || null;
  }
  if (!el) return null;
  const corta = (s, n) => String(s == null ? '' : s).replace(/\\s+/g, ' ').trim().slice(0, n);
  const form = el.closest ? el.closest('form') : null;
  const tipo = (el.getAttribute && (el.getAttribute('type') || '') || '').toLowerCase();
  const esEnvio = !!form && (
    (el.tagName === 'BUTTON' && tipo !== 'button' && tipo !== 'reset') ||
    (el.tagName === 'INPUT' && (tipo === 'submit' || tipo === 'image'))
  );
  const clases = el.className && el.className.toString ? el.className.toString() : '';
  const r = {
    nombre: corta(el.getAttribute && el.getAttribute('aria-label') || el.innerText || el.value, 200),
    texto: corta(el.innerText, 200),
    valor: corta(el.value, 200),
    aria: corta(el.getAttribute && el.getAttribute('aria-label'), 200),
    titulo: corta(el.getAttribute && el.getAttribute('title'), 200),
    id: corta(el.id, 100),
    clases: corta(clases, 200),
    esEnvio: !!esEnvio,
  };
  if (form) r.formulario = {
    metodo: corta(form.getAttribute && form.getAttribute('method') || form.method, 20).toLowerCase(),
    accion: corta(form.getAttribute && form.getAttribute('action'), 300),
  };
  return r;
})()`;

/**
 * Instantánea legible de la página para la IA de «Probar con IA»: título, texto visible (recortado)
 * y listas cortas de botones/enlaces y de campos. El valor de un campo NO se incluye (solo su
 * etiqueta); los de contraseña ni se listan como editables con texto. Es dato para que la IA elija.
 */
const JS_SNAPSHOT = `(() => {
  const vis = (el) => el && el.offsetParent !== null;
  const corta = (s, n) => { s = (s || '').replace(/\\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };
  const titulo = document.title || '';
  const texto = corta(document.body ? document.body.innerText : '', 1800);
  const pulsables = [...document.querySelectorAll('button, a, [role=button], input[type=submit], input[type=button], summary')]
    .filter(vis).map((e) => corta(e.innerText || e.value || '', 40)).filter(Boolean);
  const campos = [...document.querySelectorAll('input, textarea, select')].filter(vis).map((e) => {
    let s = e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.name || e.id || '';
    if (e.id) { const l = document.querySelector('label[for=' + CSS.escape(e.id) + ']'); if (l) s = s || l.innerText; }
    const lp = e.closest('label'); if (lp && !s) s = lp.innerText;
    const tipo = (e.getAttribute('type') || e.tagName).toLowerCase();
    return corta(s, 40) + (tipo === 'password' ? ' [clave]' : '');
  }).filter((s) => s.trim());
  const uniq = (a) => [...new Set(a)].slice(0, 25);
  return [
    'TITLE: ' + titulo,
    'TEXT: ' + texto,
    'BUTTONS: ' + uniq(pulsables).join(' | '),
    'FIELDS: ' + uniq(campos).join(' | '),
  ].join('\\n');
})()`;

/** Tapa (o restaura) los campos indicados para que su valor no salga en la captura. */
const JS_ENMASCARAR = (campos: string[], tapar: boolean): string => `(() => {
  const campos = ${JSON.stringify(campos)};
  const marca = 'data-wc-tapado';
  const sens = new Set();
  for (const c of campos) {
    let el = null;
    try { el = document.querySelector(c); } catch { el = null; }
    if (el) sens.add(el);
    const t = c.trim().toLowerCase();
    for (const e of document.querySelectorAll('input, textarea')) {
      const s = ((e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('placeholder') || '') + ' ' + (e.name || '') + ' ' + (e.id || '')).toLowerCase();
      if (s.includes(t)) sens.add(e);
    }
  }
  for (const e of document.querySelectorAll('input[type=password]')) sens.add(e);
  if (${tapar ? 'true' : 'false'}) {
    for (const e of sens) {
      e.setAttribute(marca, e.value ?? '');
      try {
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
        if (set && set.set) set.set.call(e, '••••••••'); else e.value = '••••••••';
      } catch { e.value = '••••••••'; }
      e.style.filter = 'blur(5px)';
    }
  } else {
    for (const e of document.querySelectorAll('[' + marca + ']')) {
      try {
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
        const v = e.getAttribute(marca) ?? '';
        if (set && set.set) set.set.call(e, v); else e.value = v;
      } catch { /* da igual */ }
      e.style.filter = '';
      e.removeAttribute(marca);
    }
  }
  return true;
})()`;

export function crearNavegadorRecorrido(
  origen: string,
  carpetaCapturas: string,
  senal: AbortSignal,
): NavegadorAbierto {
  const base = new URL(origen);
  const ses: Session = session.fromPartition(`recorrido-${randomUUID()}`);
  let codigo: number | null = null;
  let win: BrowserWindow | null = null;

  ses.setPermissionRequestHandler((_w, _p, cb) => cb(false));
  ses.setPermissionCheckHandler(() => false);
  ses.on('will-download', (e) => e.preventDefault());
  // La autoridad local puede no estar instalada: en el host del proyecto se acepta; fuera, no.
  ses.setCertificateVerifyProc((p, cb) => {
    if (p.verificationResult === 'net::OK' || p.errorCode === 0) return cb(0);
    if (p.hostname === base.hostname) return cb(0);
    cb(-3);
  });
  // SOLO el sitio local: se corta cualquier petición cuyo host no sea local.
  ses.webRequest.onBeforeRequest((d, cb) => {
    let host = '';
    try {
      host = new URL(d.url).hostname;
    } catch {
      return cb({ cancel: true });
    }
    cb(host === '' || esLocal(host) ? {} : { cancel: true });
  });
  ses.webRequest.onCompleted((d) => {
    if (d.resourceType === 'mainFrame') codigo = d.statusCode;
  });

  const abrir = (): BrowserWindow => {
    if (win && !win.isDestroyed()) return win;
    const w = new BrowserWindow({
      ...opcionesVentanaBase(),
      show: false,
      frame: false,
      skipTaskbar: true,
      focusable: false,
      width: ANCHO,
      height: ALTO,
      webPreferences: {
        session: ses,
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
        webviewTag: false,
        spellcheck: false,
        devTools: false,
        backgroundThrottling: false,
        disableDialogs: true,
      },
    });
    w.webContents.setAudioMuted(true);
    w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    w.webContents.on('will-prevent-unload', (e) => e.preventDefault());
    win = w;
    return w;
  };

  senal.addEventListener(
    'abort',
    () => {
      if (win && !win.isDestroyed()) win.destroy();
    },
    { once: true },
  );

  const ejecutar = async <T>(code: string): Promise<T | null> => {
    const w = abrir();
    if (w.isDestroyed()) return null;
    return (await conPlazo(
      w.webContents.executeJavaScriptInIsolatedWorld(MUNDO, [{ code }]) as Promise<T>,
      5_000,
    )) as T | null;
  };

  return {
    async ir(ruta: string) {
      const w = abrir();
      const url = new URL(ruta, base).href;
      codigo = null;
      await conPlazo(
        w.loadURL(url).catch(() => undefined),
        PLAZO_CARGA,
      );
      await dormir(400); // deja que la página termine de pintarse
      return { estado: codigo ?? 0 };
    },
    async pulsar(objetivo: string) {
      const ok = await ejecutar<boolean>(JS_PULSAR(objetivo));
      if (!ok) throw new Error('no se encontró el elemento');
      await dormir(300); // deja que reaccione (navegación, validación…)
    },
    async describirObjetivo(objetivo: string) {
      return await ejecutar<DescripcionObjetivo>(JS_DESCRIBIR(objetivo));
    },
    async escribir(campo: string, valor: string) {
      const ok = await ejecutar<boolean>(JS_ESCRIBIR(campo, valor));
      if (!ok) throw new Error('no se encontró el campo');
    },
    async verTexto(texto: string) {
      return (await ejecutar<boolean>(JS_VER_TEXTO(texto))) === true;
    },
    async textoVisible() {
      return (await ejecutar<string>(JS_SNAPSHOT)) ?? '';
    },
    estadoActual() {
      return codigo;
    },
    urlActual() {
      if (!win || win.isDestroyed()) return null;
      const u = win.webContents.getURL();
      return u && u !== 'about:blank' ? u : null;
    },
    async captura(destino: string, enmascarar: string[]) {
      const w = abrir();
      if (w.isDestroyed()) return;
      await ejecutar<boolean>(JS_ENMASCARAR(enmascarar, true));
      try {
        const img = await w.webContents.capturePage();
        await mkdir(carpetaCapturas, { recursive: true });
        await writeFile(path.join(carpetaCapturas, destino), img.toPNG());
      } finally {
        await ejecutar<boolean>(JS_ENMASCARAR(enmascarar, false));
      }
    },
    async cerrar() {
      if (win && !win.isDestroyed()) win.destroy();
      win = null;
      await conPlazo(ses.clearStorageData(), 3_000);
    },
  };
}

/** Conecta al núcleo el navegador de recorridos y el almacén de secretos (credenciales de prueba). */
export function prepararRecorridos(
  nucleo: Nucleo,
  secretos: AlmacenSecretos,
  dialogo?: { textos: () => TextosMain; ventana: () => BrowserWindow | null },
): void {
  nucleo.recorridos.fijarNavegador(async (origen, carpetaCapturas, senal) =>
    crearNavegadorRecorrido(origen, carpetaCapturas, senal),
  );
  // Regla 2 de QA: «Probar con IA» pide esta confirmación NATIVA antes de pulsar algo que suene a
  // destructivo o de envío. La decisión nace aquí (proceso principal), muestra el paso y, sin este
  // confirmador, esos pasos no se corren (el núcleo falla cerrado).
  if (dialogo) {
    nucleo.recorridos.fijarConfirmador(async (paso) => {
      if (paso.tipo !== 'pulsar') return true;
      const t = dialogo.textos();
      const opciones = {
        type: 'warning' as const,
        title: t.recProbarConfTitulo,
        message: t.recProbarConfTitulo,
        detail: t.recProbarConfMensaje.replace('{objetivo}', paso.objetivo),
        buttons: [t.recProbarPermitir, t.cancelar],
        defaultId: 1,
        cancelId: 1,
        noLink: true,
      };
      const win = dialogo.ventana();
      const r = win
        ? await dialog.showMessageBox(win, opciones)
        : await dialog.showMessageBox(opciones);
      return r.response === 0;
    });
  }
  // Falla cerrado: el almacén de recorridos SOLO toca ids con forma `recorrido:<id>:<campo>`. Aunque
  // algo saltara las comprobaciones del núcleo, nunca podría leer ni escribir un secreto de otro
  // prefijo (pgadmin, lector, bd, la clave de VirusTotal, tokens MCP…).
  const almacen: AlmacenRecorridos = {
    leer: (id) =>
      esIdSecretoRecorrido(id) ? secretos.leer(id as `recorrido:${string}`) : Promise.resolve(null),
    guardar: (id, valor) =>
      esIdSecretoRecorrido(id)
        ? secretos.guardar(id as `recorrido:${string}`, valor)
        : Promise.resolve(),
    borrar: (id) =>
      esIdSecretoRecorrido(id) ? secretos.borrar(id as `recorrido:${string}`) : Promise.resolve(),
    // Sólo enumera las credenciales de prueba del proyecto (`recorrido:<sitio>:_prueba:<campo>`).
    listar: (prefijo) => {
      const m = /^recorrido:([^:]+):_prueba:$/.exec(prefijo);
      return m && m[1] ? secretos.listarPruebaRecorrido(m[1]) : Promise.resolve([]);
    },
  };
  nucleo.recorridos.fijarAlmacen(almacen);
}
