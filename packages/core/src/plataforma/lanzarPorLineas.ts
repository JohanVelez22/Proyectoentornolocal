import { spawn } from 'node:child_process';
import { StringDecoder } from 'node:string_decoder';
import { matarArbol } from './lanzar';

/** Lanza sin consola ni ventana; las líneas llegan enteras (un JSON con un archivo dentro es largo). */
export function lanzarPorLineas(
  cmd: string,
  args: readonly string[],
  o: {
    cwd: string;
    entrada: string;
    env: NodeJS.ProcessEnv;
    plazoMs: number;
    alLinea: (l: string) => void;
    senal?: AbortSignal | undefined;
  },
): Promise<{ codigo: number | null; error: string }> {
  return new Promise((resolver, rechazar) => {
    const grupo = process.platform !== 'win32';
    const hijo = spawn(cmd, args, {
      cwd: o.cwd,
      env: o.env,
      windowsHide: true,
      detached: grupo,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let salio = false;
    let error = '';
    let resto = '';
    const dec = new StringDecoder('utf8');
    const matar = (): void => matarArbol(hijo, { salio, grupo });
    const reloj = setTimeout(matar, o.plazoMs);
    o.senal?.addEventListener('abort', matar, { once: true });
    const soltar = (): void => {
      clearTimeout(reloj);
      o.senal?.removeEventListener('abort', matar);
    };
    hijo.stdout.on('data', (b: Buffer) => {
      resto += dec.write(b);
      const ls = resto.split('\n');
      resto = ls.pop()!;
      if (resto.length > 8 * 1024 * 1024) resto = '';
      for (const l of ls) o.alLinea(l);
    });
    hijo.stderr.on('data', (b: Buffer) => {
      error = (error + b.toString('utf8')).slice(-4000);
    });
    hijo.stdin.on('error', () => undefined);
    hijo.stdin.end(o.entrada, 'utf8');
    hijo.once('exit', () => {
      salio = true;
    });
    hijo.once('error', (e) => {
      soltar();
      rechazar(e);
    });
    hijo.once('close', (codigo) => {
      soltar();
      if (resto) o.alLinea(resto);
      resolver({ codigo, error });
    });
  });
}
