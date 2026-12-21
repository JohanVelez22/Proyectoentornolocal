import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { defineConfig, externalizeDepsPlugin } from 'electron-vite';
import vue from '@vitejs/plugin-vue';

const core = resolve(__dirname, '../../packages/core/src/index.ts');
// La ventana usa solo una parte pura del núcleo (ver `cliente.ts`): el índice no cabe en una página.
const coreRenderer = resolve(__dirname, '../../packages/core/src/cliente.ts');

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin({ exclude: ['@pel/core'] })],
    // `moment` (lo usa ftp-srv) trae una versión ESM que, al empaquetarse, deja `require('moment')` sin
    // `utc`/`format`: LIST y MDTM del FTP fallaban con «moment2.utc is not a function». Se fija la UMD.
    resolve: {
      alias: [
        { find: '@pel/core', replacement: core },
        { find: /^moment$/, replacement: createRequire(import.meta.url).resolve('moment') },
      ],
    },
    build: {
      rollupOptions: {
        // Además de la app, el proceso de trabajo del conversor (`utilityProcess`, D34).
        input: {
          index: resolve(__dirname, 'src/main/index.ts'),
          conversorTrabajo: resolve(__dirname, 'src/main/conversorTrabajo.ts'),
          // Y el del diff de carpetas (D44).
          diffTrabajo: resolve(__dirname, 'src/main/diffTrabajo.ts'),
          // Y el de «Uso del disco» (D51).
          discoTrabajo: resolve(__dirname, 'src/main/discoTrabajo.ts'),
          // Y el de la imagen a texto (G2d, Tesseract.js).
          ocrTrabajo: resolve(__dirname, 'src/main/ocrTrabajo.ts'),
        },
      },
    },
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    // Con sandbox:true el preload debe ser CommonJS.
    build: {
      rollupOptions: {
        // Además del puente de la app, el de la ventana de captura (D35), con sus propios canales.
        input: {
          index: resolve(__dirname, 'src/preload/index.ts'),
          captura: resolve(__dirname, 'src/preload/captura.ts'),
          // Y el de las ventanas de la grabadora de pantalla (G2g).
          grabadora: resolve(__dirname, 'src/preload/grabadora.ts'),
          // Y el de la ventana emergente de la alarma (P4b).
          alarma: resolve(__dirname, 'src/preload/alarma.ts'),
          // La ventanita del portapapeles de WolfCore Dev.
          portapapeles: resolve(__dirname, 'src/preload/portapapeles.ts'),
        },
        output: { format: 'cjs', entryFileNames: '[name].cjs' },
      },
    },
  },
  renderer: {
    plugins: [vue()],
    resolve: { alias: { '@': resolve(__dirname, 'src/renderer'), '@pel/core': coreRenderer } },
    build: {
      rollupOptions: {
        // La ventana principal, la de captura (D35) y la de presentación son tres páginas.
        input: {
          index: resolve(__dirname, 'src/renderer/index.html'),
          captura: resolve(__dirname, 'src/renderer/captura/index.html'),
          // Y la de presentación del arranque (animación «Trazo» sobre el escritorio).
          presentacion: resolve(__dirname, 'src/renderer/presentacion/index.html'),
          // Y la de las ventanas de la grabadora (indicador flotante y vista previa, G2g).
          grabadora: resolve(__dirname, 'src/renderer/grabadora/index.html'),
          // Y la ventana emergente de la alarma (P4b).
          alarma: resolve(__dirname, 'src/renderer/alarma/index.html'),
          portapapeles: resolve(__dirname, 'src/renderer/portapapeles/index.html'),
        },
      },
    },
  },
});
