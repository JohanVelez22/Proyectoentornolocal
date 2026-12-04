import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';

/**
 * P6b: la app que abre el instalador al terminar («Ejecutar WolfCore Dev») no debe heredar
 * permisos de administrador; si los heredara, los servidores que arranque (php-cgi, nginx…)
 * quedarían elevados y la app normal no podría finalizarlos después. Esta prueba fija la decisión
 * documentada en `electron-builder.yml` contra las plantillas NSIS de electron-builder instaladas.
 */
const yml = load(readFileSync(path.join(__dirname, '..', 'electron-builder.yml'), 'utf8')) as {
  nsis: Record<string, unknown>;
};
const requerir = createRequire(path.join(__dirname, '..', 'package.json'));
const plantillas = path.join(
  path.dirname(requerir.resolve('app-builder-lib/package.json')),
  'templates',
  'nsis',
);
const leer = (archivo: string): string => readFileSync(path.join(plantillas, archivo), 'utf8');

describe('instalador: la app del final no hereda la elevación (P6b)', () => {
  it('es por usuario y asistido; «ejecutar al terminar» es una decisión explícita', () => {
    expect(yml.nsis['perMachine']).toBe(false);
    expect(yml.nsis['oneClick']).toBe(false);
    expect(yml.nsis['runAfterFinish']).toBe(true);
  });

  it('sin perMachine el instalador pide el nivel «user» (asInvoker), no «admin»', () => {
    const nsi = leer('installer.nsi');
    // El único «admin» va dentro de INSTALL_MODE_PER_ALL_USERS (perMachine: true).
    expect(nsi).toMatch(
      /!ifdef INSTALL_MODE_PER_ALL_USERS[\s\S]*RequestExecutionLevel admin[\s\S]*!else\s+RequestExecutionLevel user\s+!endif/,
    );
  });

  it('la casilla del final y la reapertura tras actualizar lanzan con ExecShellAsUser', () => {
    const asistido = leer('assistedInstaller.nsh');
    const funcion = /Function StartApp([\s\S]*?)FunctionEnd/.exec(asistido)?.[1] ?? '';
    expect(funcion).toContain('${StdUtils.ExecShellAsUser}');
    expect(funcion).not.toMatch(/\bExec(Wait)?\b|\bExecShell\b(?!AsUser)/);
    const comun = leer('common.nsh');
    const macro = /!macro StartApp([\s\S]*?)!macroend/.exec(comun)?.[1] ?? '';
    expect(macro).toContain('${StdUtils.ExecShellAsUser}');
  });
});
