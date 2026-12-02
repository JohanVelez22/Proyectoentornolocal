/**
 * Importar sesiones guardadas de PuTTY (opcional): se lee la salida de
 * `reg query HKCU\Software\SimonTatham\PuTTY\Sessions /s` (solo lectura; la ejecuta la capa de
 * plataforma) y se quedan solo las sesiones SSH y Telnet con un host válido. Nunca se importan
 * contraseñas (PuTTY no las guarda) ni el contenido de las claves: solo la ruta del archivo.
 */
import { normalizarHost, USUARIO_SSH, type SesionPutty } from './tipos';

const MAX_SESIONES = 200;

function decodificarNombre(n: string): string {
  try {
    return decodeURIComponent(n.replace(/\+/g, ' '));
  } catch {
    return n;
  }
}

export function sesionesDePutty(salida: string): SesionPutty[] {
  const res: SesionPutty[] = [];
  let actual: { nombre: string; valores: Record<string, string> } | null = null;
  const cerrar = (): void => {
    if (!actual || res.length >= MAX_SESIONES) return;
    const v = actual.valores;
    const protocolo = (v['Protocol'] ?? 'ssh').toLowerCase();
    const host = normalizarHost(v['HostName'] ?? '');
    if ((protocolo !== 'ssh' && protocolo !== 'telnet') || !host) return;
    const puertoCrudo = v['PortNumber'];
    const puerto = puertoCrudo
      ? Number.parseInt(puertoCrudo, puertoCrudo.startsWith('0x') ? 16 : 10)
      : NaN;
    const usuario = v['UserName']?.trim() ?? '';
    const clave = v['PublicKeyFile']?.trim() ?? '';
    const nombre = actual.nombre
      // eslint-disable-next-line no-control-regex -- se buscan o rechazan justamente los caracteres de control.
      .replace(/[\u0000-\u001f\u007f]/g, '')
      .slice(0, 64)
      .trim();
    res.push({
      nombre: nombre || host,
      protocolo,
      host,
      puerto: puerto >= 1 && puerto <= 65535 ? puerto : protocolo === 'ssh' ? 22 : 23,
      usuario: USUARIO_SSH.test(usuario) ? usuario : null,
      rutaClave: protocolo === 'ssh' && clave.length >= 3 && clave.length <= 1024 ? clave : null,
    });
  };
  for (const linea of salida.split(/\r?\n/)) {
    const clave = /^HKEY_CURRENT_USER\\Software\\SimonTatham\\PuTTY\\Sessions\\(.+)$/i.exec(
      linea.trim(),
    );
    if (clave) {
      cerrar();
      actual = { nombre: decodificarNombre(clave[1]!), valores: {} };
      continue;
    }
    const m = /^\s+(\S+)\s+REG_(SZ|DWORD|EXPAND_SZ)\s*(.*)$/.exec(linea);
    if (m && actual) actual.valores[m[1]!] = m[3]!.trim();
  }
  cerrar();
  return res;
}
