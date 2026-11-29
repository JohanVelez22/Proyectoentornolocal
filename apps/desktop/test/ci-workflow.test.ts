import { readFileSync } from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';

const ruta = path.join(__dirname, '..', '..', '..', '.github', 'workflows', 'ci.yml');
const texto = readFileSync(ruta, 'utf8');
const ci = load(texto) as {
  on: { workflow_dispatch: { inputs: Record<string, { type: string; default: boolean }> } };
  jobs: Record<string, { strategy: { matrix: { os: string } } }>;
};

describe('CI del repositorio privado', () => {
  it('corre solo en windows-latest por defecto y en los tres sistemas a pedido', () => {
    expect(ci.on.workflow_dispatch.inputs.todos_los_so).toMatchObject({
      type: 'boolean',
      default: false,
    });
    for (const [nombre, job] of Object.entries(ci.jobs)) {
      const os = job.strategy.matrix.os;
      // Sin la entrada manual ni la variable, el resultado es solo Windows.
      expect(os, nombre).toContain('|| \'["windows-latest"]\'');
      expect(os, nombre).toContain('inputs.todos_los_so');
      expect(os, nombre).toContain('vars.CI_TODOS_LOS_SO');
      expect(os, nombre).toContain('ubuntu-latest');
      expect(os, nombre).toContain('macos-latest');
    }
    expect(Object.keys(ci.jobs).sort()).toEqual(['humo', 'verificar']);
  });

  it('no guarda tokens ni publica nada desde Actions', () => {
    expect(texto).not.toMatch(/secrets\./);
    expect(texto).not.toMatch(/GH_TOKEN|GITHUB_TOKEN|gh release|--publish always/);
  });
});
