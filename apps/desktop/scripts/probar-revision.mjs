/**
 * «Revisar mi proyecto» de verdad: el Chromium de Electron, en su ventana oculta, contra un
 * proyecto con todos los fallos puestos a propósito y contra otro sano. Comprueba que cada fallo se
 * encuentra, que el sano sale limpio y que la revisión no envía ni abre nada que cambie datos.
 *   node scripts/probar-revision.mjs
 * Con una dirección local, revisa ese proyecto y enseña lo que encuentra:
 *   node scripts/probar-revision.mjs http://127.0.0.1:8000/
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = mkdtempSync(path.join(os.tmpdir(), 'wolf-revision-'));
const ruta = (p) => JSON.stringify(path.join(raiz, p).replaceAll('\\', '/'));

const suya = process.argv[2] ?? '';
if (suya && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(suya))
  throw new Error('Solo direcciones de este equipo, p. ej. http://127.0.0.1:8000/');

const entrada = `
import http from 'node:http';
import { app } from 'electron';
import { crearNavegadorRevision } from ${ruta('src/main/revisionElectron.ts')};
import { recorrerProyecto } from ${ruta('../../packages/core/src/revision/motor.ts')};
app.setPath('userData', ${JSON.stringify(path.join(dir, 'datos'))});
app.disableHardwareAcceleration();
app.on('window-all-closed', () => {});
const peticiones = [];
const pag = (cuerpo, o = {}) => '<!doctype html><html' + (o.lang === false ? '' : ' lang="es"') + '><head>' +
  (o.titulo === false ? '' : '<title>' + (o.titulo ?? 'Demo') + '</title>') +
  (o.vista === false ? '' : '<meta name="viewport" content="width=device-width, initial-scale=1">') +
  (o.cabeza ?? '') + '</head><body>' + cuerpo + '</body></html>';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const malo = {
  '/': pag('<h1>Inicio</h1>' + ['/error500','/aviso-php','/blanca','/js','/ancha','/sinnada','/recursos','/lenta','/bucle','/privada','/noexiste','/logout','/producto/1/eliminar','/manual.pdf','/envia','/redirige-fuera','/dialogo','/descarga','/pesada'].map((r) => '<a href="' + r + '">' + r + '</a> ').join('')),
  '/aviso-php': pag('<p>Hola</p>Warning: Undefined variable $x in C:\\\\p\\\\a.php on line 12'),
  '/blanca': pag('<div id="app"></div>'),
  '/js': pag('<p>ok</p><script>noExiste.algo()</script>'),
  '/ancha': pag('<table class="lista" style="width:1200px"><tr><td>a</td></tr></table>'),
  '/sinnada': pag('<p>x</p><input id="buscar"><button></button><img src="/bien.png" style="width:40px;height:40px">', { lang: false, titulo: false, vista: false }),
  '/recursos': pag('<p>x</p><img src="/rota.png" alt="x">', { cabeza: '<link rel="stylesheet" href="/falta.css">' }),
  '/lenta': pag('<p>lenta</p>'),
  '/bucle': pag('<p>x</p><script>setTimeout(() => { for (;;) {} }, 50)</script>'),
  '/login': pag('<form method="post"><label>Clave <input type="password" name="c"></label></form>'),
  '/envia': pag('<p>x</p><script>fetch("/guardar", { method: "POST", body: "x" }).catch((e) => { throw e; }); navigator.sendBeacon("/guardar","y")</script><form id="f" method="post" action="/guardar"></form><script>setTimeout(() => f.submit(), 30)</script>'),
  '/dialogo': pag('<p>x</p><script>alert(1); confirm(2); onbeforeunload = () => "no"; window.open("/ventana"); Notification.requestPermission()</script>'),
  '/pesada': pag('<p>x</p><img alt="g" src="/grande.bin.png">'),
};
const conUsuario = { '/': pag('<a href="/privada">p</a>'), '/privada': pag('<h1>Panel</h1><a href="/rota">r</a>'), '/login': pag('<form method="post" action="/entrar"><label>Clave <input type="password"></label><button>Entrar</button></form>') };
const sano = { '/': pag('<h1>Hola</h1><a href="/b">b</a><img src="/bien.png" alt="punto">'), '/b': pag('<h1>B</h1><label>Nombre <input></label>') };
const servirPrivado = () => new Promise((ok) => {
  const s = http.createServer((q, r) => {
    const dentro = (q.headers.cookie ?? '').includes('yo=1');
    if (q.url === '/entrar' && q.method === 'POST') { r.writeHead(302, { location: '/', 'set-cookie': 'yo=1; HttpOnly' }); return r.end(); }
    if (q.url === '/privada' && !dentro) { r.writeHead(302, { location: '/login' }); return r.end(); }
    const t = conUsuario[q.url];
    r.writeHead(t ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' });
    r.end(t ?? 'no');
  });
  s.listen(0, '127.0.0.1', () => ok(s));
});
const servir = (paginas, roto) => new Promise((ok) => {
  const s = http.createServer((q, r) => {
    const u = q.url.split('?')[0];
    if (roto) peticiones.push(q.method + ' ' + u);
    const html = (t, c = 200) => { r.writeHead(c, { 'content-type': 'text/html; charset=utf-8' }); r.end(t); };
    if (u === '/bien.png' || u === '/favicon.ico') { r.writeHead(200, { 'content-type': 'image/png' }); return r.end(PNG); }
    if (roto) {
      if (u === '/.env') { r.writeHead(200); return r.end('APP_KEY=base64:secreto\\nDB_PASSWORD=x'); }
      if (u === '/error500') return html(pag('<h1>SQLSTATE[HY000] [2002] Connection refused</h1>'), 500);
      if (u === '/privada') { r.writeHead(302, { location: '/login' }); return r.end(); }
      if (u === '/redirige-fuera') { r.writeHead(302, { location: 'http://ejemplo.invalid/' }); return r.end(); }
      if (u === '/descarga') { r.writeHead(200, { 'content-type': 'application/octet-stream', 'content-disposition': 'attachment; filename=x.exe' }); return r.end('MZ'); }
      if (u === '/lenta') return void setTimeout(() => html(paginas[u]), 3300);
      if (u === '/grande.bin.png') { r.writeHead(200, { 'content-type': 'image/png' }); return r.end(Buffer.concat([PNG, Buffer.alloc(2_000_000)])); }
    }
    paginas[u] ? html(paginas[u]) : html('no', 404);
  });
  s.listen(0, '127.0.0.1', () => ok(s));
});
const revisar = async (s, o = {}) => {
  const url = 'http://127.0.0.1:' + s.address().port + '/';
  const n = crearNavegadorRevision(url, { padre: () => null, tituloSesion: () => 'x' });
  try {
    return await recorrerProyecto({ url, navegador: n, opciones: { maxPaginas: 30, externos: false, conSesion: o.conSesion === true }, senal: o.senal ?? new AbortController().signal, alAvance: o.alAvance ?? (() => {}) });
  } finally { await n.cerrar(); }
};
app.whenReady().then(async () => {
  const fallos = [];
  const ok = (b, t) => { console.log((b ? 'ok   ' : 'MAL  ') + t); if (!b) fallos.push(t); };
  const suya = ${JSON.stringify(suya)};
  if (suya) {
    const n = crearNavegadorRevision(suya, { padre: () => null, tituloSesion: () => 'x' });
    const r = await recorrerProyecto({ url: suya, navegador: n, opciones: { maxPaginas: 30, externos: false, conSesion: false }, senal: new AbortController().signal, alAvance: () => {} });
    console.log(JSON.stringify(r, null, 1));
    return app.exit(0);
  }
  try {
    const [a, b] = [await servir(malo, true), await servir(sano, false)];
    const bien = await revisar(b);
    ok(bien.estado === 'lista' && bien.hallazgos.length === 0 && bien.paginas.length === 2, 'un proyecto sano sale limpio ' + JSON.stringify(bien.hallazgos));
    const r = await revisar(a);
    const de = (t) => r.hallazgos.find((h) => h.tipo === t);
    const en = (t, p) => de(t)?.casos.some((c) => c.pagina === p);
    for (const [t, p] of [['error_servidor','/error500'],['error_visible','/aviso-php'],['pagina_vacia','/blanca'],['error_js','/js'],['movil_desborda','/ancha'],['movil_sin_ajuste','/sinnada'],['sin_titulo','/sinnada'],['sin_idioma','/sinnada'],['sin_nombre','/sinnada'],['imagen_sin_texto','/sinnada'],['recurso_falta','/recursos'],['imagen_rota','/recursos'],['lenta','/lenta'],['no_abre','/bucle'],['enlace_roto','/'],['archivo_expuesto','/.env'],['pesada','/pesada']])
      ok(en(t, p), t + ' en ' + p);
    const esperados = new Set(['/error500','/aviso-php','/blanca','/js','/ancha','/sinnada','/recursos','/lenta','/bucle','/','/.env','/pesada']);
    ok(r.hallazgos.every((h) => h.casos.every((c) => esperados.has(c.pagina))), 'ninguna falsa alarma');
    ok(de('enlace_roto')?.total === 2, 'los dos enlaces rotos (página y PDF)');
    ok(/table\\.lista/.test(de('movil_desborda')?.casos[0].detalle ?? ''), 'dice qué pieza se sale');
    ok(r.pidenSesion === 1, 'cuenta la página privada');
    ok(r.totalOmitidos === 2 && !peticiones.some((p) => /logout|eliminar/.test(p)), 'no abre lo que borra o cierra la sesión');
    ok(peticiones.every((p) => /^(GET|HEAD) /.test(p)), 'no envía nada');
    ok(!peticiones.some((p) => p.includes('/ventana')), 'no abre ventanas nuevas');
    ok(!JSON.stringify(r).includes('base64:secreto'), 'no copia secretos');
    // Iniciar sesión: la ventana es de la persona (aquí la maneja la prueba, sin que se vea).
    const c3 = await servirPrivado();
    ok((await revisar(c3)).pidenSesion === 1, 'sin sesión, lo privado se queda fuera');
    const alCrear = (_e, w) => {
      w.setOpacity(0);
      let paso = 0;
      w.webContents.on('did-finish-load', () => {
        if (!/^http/.test(w.webContents.getURL()) || w.isDestroyed()) return;
        paso++;
        if (paso === 1) void w.webContents.executeJavaScript('location.href = "/login"');
        else if (paso === 2) void w.webContents.executeJavaScript('document.querySelector("button").click()');
        else if (paso === 3) w.close();
      });
    };
    app.once('browser-window-created', alCrear);
    const dentro = await revisar(c3, { conSesion: true });
    ok(dentro.pidenSesion === 0 && dentro.paginas.some((p) => p.ruta === '/privada') && dentro.hallazgos[0]?.casos[0]?.pagina === '/privada', 'con sesión revisa lo privado');
    ok((await revisar(c3)).pidenSesion === 1, 'la sesión se olvida al terminar');
    const ctl = new AbortController();
    let t0 = 0;
    const c = await revisar(a, { senal: ctl.signal, alAvance: (p) => { if (p.hechas === 2 && !t0) { t0 = Date.now(); ctl.abort(); } } });
    ok(c.estado === 'cancelada' && Date.now() - t0 < 3000, 'se detiene enseguida');
    if (fallos.length) console.log(JSON.stringify(r.hallazgos));
    console.log('duración ' + r.duracionMs + ' ms, páginas ' + r.paginas.length);
  } catch (e) { console.log('MAL  ' + (e?.stack ?? e)); fallos.push('x'); }
  console.log(fallos.length ? 'FALLA' : 'Revisión correcta.');
  app.exit(fallos.length ? 1 : 0);
});
`;
try {
  writeFileSync(path.join(dir, 'entrada.ts'), entrada);
  await build({
    entryPoints: [path.join(dir, 'entrada.ts')],
    outfile: path.join(dir, 'main.cjs'),
    bundle: true,
    platform: 'node',
    format: 'cjs',
    external: ['electron'],
    logLevel: 'error',
    nodePaths: [path.join(raiz, 'node_modules'), path.join(raiz, '../../node_modules')],
    loader: { '.png': 'dataurl', '.ico': 'dataurl' },
  });
  const electron = createRequire(import.meta.url)('electron');
  const r = spawnSync(electron, [path.join(dir, 'main.cjs')], {
    stdio: 'inherit',
    timeout: 180_000,
  });
  process.exitCode = r.status ?? 1;
} finally {
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
