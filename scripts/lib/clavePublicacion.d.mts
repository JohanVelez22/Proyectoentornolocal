export function generarPar(frase: string): { privadaPem: string; publicaBase64: string };
export function firmar(datos: Buffer | Uint8Array, privadaPem: string, frase: string): string;
export function publicaDe(privadaPem: string, frase: string): string;
export function pedirFrase(pregunta: string): Promise<string>;
