export function generarPar(frase: string): { privadaPem: string; publicaBase64: string };
export function firmar(datos: Buffer | Uint8Array, privadaPem: string, frase: string): string;
export function publicaDe(privadaPem: string, frase: string): string;
export function pedirFrase(pregunta: string): Promise<string>;
export const MIN_FRASE: number;
export function rutaIcacls(env: Record<string, string | undefined>): string;
export function restringirAlUsuario(
  ruta: string,
  deps: {
    ejecutar: (cmd: string, args: string[]) => Promise<unknown>;
    env: Record<string, string | undefined>;
    plataforma: string;
  },
): Promise<{ ok: boolean }>;
