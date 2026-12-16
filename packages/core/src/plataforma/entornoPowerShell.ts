import path from 'node:path';

/**
 * Entorno para Windows PowerShell 5: sin `PSModulePath`. Si la app se abrió desde PowerShell 7, la
 * variable heredada apunta a los módulos del 7 y el 5 no puede cargar ni los suyos (`Get-Acl`
 * falla y, por ejemplo, la carpeta `run/` parece de otro usuario). Sin ella, él mismo arma la
 * correcta. Para cualquier otro programa devuelve undefined: el entorno no se toca.
 */
export function entornoWindowsPowerShell(
  cmd: string,
  entorno: NodeJS.ProcessEnv,
): NodeJS.ProcessEnv | undefined {
  if (path.win32.basename(cmd).toLowerCase() !== 'powershell.exe') return undefined;
  return Object.fromEntries(
    Object.entries(entorno).filter(([k]) => k.toLowerCase() !== 'psmodulepath'),
  );
}
