import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { resolverPrograma, type Herramientas } from '../src/proyectos/pasos/comun';
import { Rutas } from '../src/rutas';
import { Runtimes } from '../src/runtimes/runtimes';

// Con programas de verdad: un comando con el nombre a secas nunca ejecuta el que traiga el proyecto.
const raizWindows = process.env.SystemRoot ?? 'C:\\Windows';
const inofensivo = path.join(raizWindows, 'System32', 'whoami.exe');

/**
 * Sin la variable que apaga la búsqueda de Windows en la carpeta actual: algunas consolas la
 * definen y esconderían el fallo que se comprueba aquí.
 */
const entorno = (): NodeJS.ProcessEnv => {
  const env: NodeJS.ProcessEnv = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (!/^(?:path|NoDefaultCurrentDirectoryInExePath)$/i.test(k)) env[k] = v;
  }
  return { ...env, Path: raizWindows };
};

describe.skipIf(process.platform !== 'win32' || !existsSync(inofensivo))(
  'un programa que solo está en el proyecto',
  () => {
    let proyecto = '';
    const variable = Object.keys(process.env).find(
      (k) => k.toLowerCase() === 'nodefaultcurrentdirectoryinexepath',
    );
    const previa = variable === undefined ? undefined : process.env[variable];

    beforeAll(() => {
      if (variable !== undefined) delete process.env[variable];
      proyecto = mkdtempSync(path.join(os.tmpdir(), 'pel-programa-'));
      copyFileSync(inofensivo, path.join(proyecto, 'qaprog.com'));
      copyFileSync(inofensivo, path.join(proyecto, 'qaexe.exe'));
    });
    afterAll(() => {
      if (variable !== undefined) process.env[variable] = previa;
      if (proyecto !== '') rmSync(proyecto, { recursive: true, force: true });
    });

    it.each(['qaprog', 'qaprog.com', 'qaexe', 'qaexe.exe'])('%s: no se lanza', async (nombre) => {
      const h: Herramientas = { env: entorno() as Record<string, string>, versiones: {} };
      const d = { runtimes: new Runtimes(new Rutas(proyecto)) };
      await expect(resolverPrograma([nombre], proyecto, d, h)).rejects.toMatchObject({
        codigo: 'proyectos.programa_no_encontrado',
        datos: { nombre },
      });
      // Control: el sistema, con el nombre a secas, sí ejecuta el del proyecto.
      const r = spawnSync(nombre, [], { cwd: proyecto, env: entorno(), windowsHide: true });
      expect(r.status, 'control').toBe(0);
    });
  },
);
