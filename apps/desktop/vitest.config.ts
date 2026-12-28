import vue from '@vitejs/plugin-vue';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  // Solo para las pruebas que montan un componente (`// @vitest-environment happy-dom`): el resto
  // sigue en `node` y lee los .vue como texto.
  plugins: [vue()],
  test: {
    include: ['test/**/*.test.ts'],
    // Nunca recoger copias de pruebas de worktrees anidados (otros agentes) si vitest se invoca
    // desde la raíz del repo: darían falsos fallos con versiones viejas. node_modules/dist, por omisión.
    exclude: [...configDefaults.exclude, '**/.claude/worktrees/**'],
    environment: 'node',
    // Como en el núcleo: con el equipo ocupado, cifrar o ajustar permisos de Windows pasa de 5 s.
    testTimeout: 30_000,
    env: { WOLFCORE_SISTEMA_BINARIOS: 'win32' },
    // Guardián: ninguna prueba usa la carpeta de datos real (ver el archivo).
    setupFiles: ['test/soporte/guardian-datos-reales.ts'],
  },
});
