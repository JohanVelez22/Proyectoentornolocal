import path from 'node:path';
import { leerEnvAcotado } from '../bd/baseProyecto';
import type { ServicioProyecto } from '../proyectos/config';
import { leerVariablesEnv, serviciosDeEnv } from '../proyectos/detectar';

/**
 * Servicios que usa cada proyecto (para la vista «Diagrama» de Proyectos): base de datos, Redis y
 * correo, según su `.env` (con `.env.local` por encima) o, si no tiene, su archivo de ejemplo.
 * SOLO LECTURA: lee como mucho `LIMITE_ENV_BYTES` de cada archivo, nunca escribe, nunca devuelve
 * valores (ni claves, ni hosts): solo los ids de los servicios.
 */
export async function serviciosDeCarpeta(carpeta: string): Promise<ServicioProyecto[]> {
  const vars = new Map<string, string>();
  let hayEnv = false;
  for (const nombre of ['.env.local', '.env']) {
    const texto = await leerEnvAcotado(path.join(carpeta, nombre));
    if (texto === null) continue;
    hayEnv = true;
    for (const [k, v] of leerVariablesEnv(texto)) if (!vars.has(k)) vars.set(k, v);
  }
  if (!hayEnv) {
    for (const nombre of ['.env.example', '.env.sample', '.env.dist']) {
      const texto = await leerEnvAcotado(path.join(carpeta, nombre));
      if (texto === null) continue;
      for (const [k, v] of leerVariablesEnv(texto)) vars.set(k, v);
      break;
    }
  }
  return serviciosDeEnv(vars);
}

/** `serviciosDeCarpeta` de varios sitios a la vez (de 8 en 8): id del sitio → servicios. */
export async function serviciosDeSitios(
  sitios: readonly { id: string; carpeta: string }[],
): Promise<Record<string, ServicioProyecto[]>> {
  const salida: Record<string, ServicioProyecto[]> = {};
  for (let i = 0; i < sitios.length; i += 8) {
    const lote = sitios.slice(i, i + 8);
    const r = await Promise.all(lote.map((s) => serviciosDeCarpeta(s.carpeta).catch(() => [])));
    lote.forEach((s, j) => (salida[s.id] = r[j]!));
  }
  return salida;
}
