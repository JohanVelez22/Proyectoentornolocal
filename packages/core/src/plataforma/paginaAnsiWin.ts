import { PAGINA_ANSI_POR_OMISION } from '../herramientas/rutaAnsi';
import { rutaSistema32 } from './raizSistema';
import type { Ejecutor } from './tipos';

const CLAVE_PAGINAS = 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Nls\\CodePage';

/** Número de página que sale de `reg query … /v ACP` (`ACP    REG_SZ    1252`), o null. */
export function paginaDeSalidaReg(salida: string): number | null {
  const m = /^\s*ACP\s+REG_SZ\s+(\d{2,6})\s*$/m.exec(salida);
  return m ? Number(m[1]) : null;
}

/**
 * Página de códigos ANSI del sistema (la que usan los programas con rutas de la línea de
 * comandos): `ACP` del registro por el `reg.exe` de System32 (ruta absoluta, sin shell). Si no se
 * puede leer, 1252. Vive en la capa Plataforma porque lanza un programa del sistema.
 */
export async function paginaAnsiDelSistema(
  exec: Ejecutor,
  entorno: NodeJS.ProcessEnv = process.env,
): Promise<number> {
  try {
    const r = await exec(rutaSistema32(entorno, 'reg.exe'), ['query', CLAVE_PAGINAS, '/v', 'ACP'], {
      timeoutMs: 10_000,
    });
    if (r.codigo === 0) return paginaDeSalidaReg(r.stdout) ?? PAGINA_ANSI_POR_OMISION;
  } catch {
    // Sin registro (otro sistema) o sin permiso: la página de siempre.
  }
  return PAGINA_ANSI_POR_OMISION;
}
