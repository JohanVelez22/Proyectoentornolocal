import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';

const publico = path.join(__dirname, '..', '..', '..', 'publico');

function todos(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? todos(path.join(dir, e.name)) : [path.join(dir, e.name)],
  );
}

describe('plantilla del repositorio público de instaladores (publico/)', () => {
  it('trae README, SECURITY, licencia de uso y las plantillas de incidencias', () => {
    for (const f of [
      'README.md',
      'SECURITY.md',
      'LICENSE-USO.md',
      '.github/ISSUE_TEMPLATE/error.yml',
      '.github/ISSUE_TEMPLATE/funcion.yml',
      '.github/ISSUE_TEMPLATE/config.yml',
    ]) {
      expect(existsSync(path.join(publico, f)), f).toBe(true);
    }
  });

  it('no contiene código fuente ni datos personales ni rutas locales', () => {
    for (const f of todos(publico)) {
      expect(f, f).not.toMatch(/\.(ts|vue|mjs|js|json)$/);
      const t = readFileSync(f, 'utf8');
      expect(t, f).not.toMatch(/[A-Za-z]:\\(Users|Proyectos)/);
      expect(t, f).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.-]+/);
    }
  });

  it('las plantillas de incidencias son formularios válidos con los campos pedidos', () => {
    const leer = (n: string) =>
      load(readFileSync(path.join(publico, '.github', 'ISSUE_TEMPLATE', n), 'utf8')) as {
        name: string;
        body: { id?: string; validations?: { required?: boolean } }[];
      };
    const error = leer('error.yml');
    const ids = error.body.map((b) => b.id);
    for (const id of ['version', 'windows', 'pasos', 'captura']) expect(ids).toContain(id);
    expect(error.body.find((b) => b.id === 'version')?.validations?.required).toBe(true);
    expect(leer('funcion.yml').body.map((b) => b.id)).toContain('problema');
  });

  it('la licencia está marcada como borrador y el README enlaza capturas, Issues y SECURITY', () => {
    expect(readFileSync(path.join(publico, 'LICENSE-USO.md'), 'utf8')).toMatch(/BORRADOR/);
    const r = readFileSync(path.join(publico, 'README.md'), 'utf8');
    expect(r).toContain('docs/capturas/');
    expect(r).toContain('issues/new/choose');
    expect(r).toContain('SECURITY.md');
    expect(r).toMatch(/SmartScreen/);
  });
});
