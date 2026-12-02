import { rutaSistema32 } from './raizSistema';

/**
 * Terminal remota: lo que depende del sistema. El agente SSH (en Windows, el servicio OpenSSH por
 * su tubería con nombre o Pageant; en el resto, `SSH_AUTH_SOCK`) y la lectura, solo de lectura,
 * de las sesiones guardadas de PuTTY en el registro.
 */
export function rutaAgenteSsh(
  tipo: 'openssh' | 'pageant',
  plataforma: NodeJS.Platform = process.platform,
  entorno: NodeJS.ProcessEnv = process.env,
): string | null {
  if (plataforma === 'win32')
    return tipo === 'pageant' ? 'pageant' : '\\\\.\\pipe\\openssh-ssh-agent';
  if (tipo === 'pageant') return null;
  const sock = entorno['SSH_AUTH_SOCK'];
  return sock && sock.startsWith('/') ? sock : null;
}

export type EjecutarRegPutty = (
  archivo: string,
  args: string[],
  plazoMs: number,
) => Promise<string>;

/** `reg.exe query HKCU\Software\SimonTatham\PuTTY\Sessions /s` (solo lectura). '' si no hay. */
export async function leerSesionesPuttyWin(
  entorno: NodeJS.ProcessEnv,
  ejecutar: EjecutarRegPutty,
): Promise<string> {
  return ejecutar(
    rutaSistema32(entorno, 'reg.exe'),
    ['query', 'HKCU\\Software\\SimonTatham\\PuTTY\\Sessions', '/s'],
    10_000,
  ).catch(() => '');
}
