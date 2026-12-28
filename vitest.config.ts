import { defineConfig } from 'vitest/config';

// Config raíz del monorepo: delega en los proyectos de cada workspace (con sus plugins y entorno).
// Al declarar `projects`, `vitest` desde la raíz NO escanea el árbol entero, así que nunca recoge
// copias de pruebas de worktrees anidados (p. ej. `.claude/worktrees/`) que darían falsos fallos.
export default defineConfig({
  test: {
    projects: ['packages/core', 'apps/desktop'],
  },
});
