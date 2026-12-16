#!/usr/bin/env node
/**
 * Regenera el catálogo de modelos de Ollama que se incluye en la aplicación
 * (`packages/core/src/ia/catalogoOllamaDatos.ts`): cada familia de ollama.com/library con su
 * descripción, sus capacidades, sus descargas y, de cada etiqueta principal (`latest` y las de
 * tamaño: `1b`, `70b`, `e2b`…), el peso real de la descarga que da su página de etiquetas.
 *
 * Uso (desde la raíz del repositorio; necesita red):
 *   node scripts/actualizar-catalogo-ollama.mjs                 reescribe el archivo de datos
 *   node scripts/actualizar-catalogo-ollama.mjs --familias 20   solo las 20 más populares (prueba)
 *   node scripts/actualizar-catalogo-ollama.mjs --salida ruta   escribe en otra ruta
 *
 * Cortesía con el sitio: una petición cada 400 ms, un User-Agent que dice qué es, solo https hacia
 * ollama.com. El HTML se lee con las MISMAS funciones que usa «Actualizar catálogo» en la
 * aplicación (`catalogoOllamaWeb.ts`, empaquetado aquí con esbuild), así que lo que no valida el
 * esquema (nombres, descripciones, tamaños) se descarta igual en los dos sitios. Después conviene
 * pasar `npx prettier --write` al archivo generado y ejecutar las pruebas del catálogo.
 */
/* global process, console, fetch, setTimeout, Buffer, URL, AbortSignal */
import { build } from 'esbuild';
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const valor = (n) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : undefined;
};
const limite = Number(valor('--familias') ?? Infinity);
const salida = valor('--salida') ?? join(RAIZ, 'packages/core/src/ia/catalogoOllamaDatos.ts');
const BASE = 'https://ollama.com';
const UA = 'WolfCoreDev-catalogo/1.0 (script de mantenimiento del catálogo de modelos)';
const PAUSA_MS = 400;
const MAX_BYTES = 6 * 1024 * 1024;

// Las funciones de lectura son TypeScript: se empaquetan en memoria (esbuild ya viene con vite).
const r = await build({
  entryPoints: [join(RAIZ, 'packages/core/src/ia/catalogoOllamaWeb.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
  absWorkingDir: RAIZ,
  logLevel: 'silent',
});
const web = await import(
  `data:text/javascript;base64,${Buffer.from(r.outputFiles[0].text).toString('base64')}`
);

const dormir = (ms) => new Promise((res) => setTimeout(res, ms));

async function leer(ruta) {
  const url = `${BASE}${ruta}`;
  if (new URL(url).hostname !== 'ollama.com') throw new Error('host no permitido');
  for (let intento = 0; intento < 3; intento++) {
    try {
      const resp = await fetch(url, {
        headers: { 'user-agent': UA, accept: 'text/html' },
        redirect: 'error',
        signal: AbortSignal.timeout(30_000),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const texto = await resp.text();
      if (texto.length > MAX_BYTES) throw new Error('respuesta demasiado grande');
      return texto;
    } catch (e) {
      if (intento === 2) throw e;
      await dormir(1500 * (intento + 1));
    }
  }
  return '';
}

const familias = web
  .interpretarBiblioteca(await leer('/library?sort=popular'))
  .filter((f) => !f.soloNube)
  .sort((a, b) => b.popularidad - a.popularidad)
  .slice(0, limite);
console.log(`Biblioteca: ${familias.length} familias`);

const datos = [];
let sinTags = 0;
for (const [i, f] of familias.entries()) {
  await dormir(PAUSA_MS);
  let etiquetas = [];
  try {
    etiquetas = web.interpretarEtiquetas(await leer(`/library/${f.nombre}/tags`), f.nombre);
  } catch (e) {
    console.warn(`  ${f.nombre}: sin etiquetas (${e.message})`);
  }
  let principales = etiquetas.filter((e) => web.esEtiquetaPrincipal(e.nombre));
  // `latest` repite el peso de una etiqueta de tamaño: se quita para no duplicar la tarjeta.
  const conTamano = principales.filter((e) => e.nombre !== 'latest');
  if (conTamano.length > 0) {
    principales = conTamano;
  }
  if (principales.length === 0) {
    sinTags++;
    continue;
  }
  datos.push({
    n: f.nombre,
    d: f.descripcion,
    c: f.capacidades,
    p: Math.round(f.popularidad),
    t: principales.map((e) => [e.nombre, e.bytes]),
  });
  if ((i + 1) % 25 === 0) console.log(`  ${i + 1}/${familias.length}`);
}

const hoy = new Date().toISOString().slice(0, 10);
const cuerpo = `// ARCHIVO GENERADO por scripts/actualizar-catalogo-ollama.mjs: no se edita a mano.
// Datos de ollama.com/library consultados el ${hoy}.
import type { FamiliaIncluida } from './catalogoOllama';

/** Día (AAAA-MM-DD) en que se leyó la biblioteca de Ollama. */
export const FECHA_CATALOGO_OLLAMA = '${hoy}';

export const FAMILIAS_INCLUIDAS: readonly FamiliaIncluida[] = ${JSON.stringify(datos)};
`;
writeFileSync(salida, cuerpo);
console.log(`Escrito ${salida}: ${datos.length} familias (${sinTags} sin etiquetas principales).`);
