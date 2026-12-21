import path from 'node:path';
import { leerEnvAcotado } from '../bd/baseProyecto';
import type { ServicioProyecto } from '../proyectos/config';
import { motorBdDe } from '../proyectos/config';
import { leerVariablesEnv, motorDeDatabasePhp, serviciosDeEnv } from '../proyectos/detectar';

/**
 * Servicios que usa cada proyecto (para la vista «Diagrama» de Proyectos): base de datos, Redis y
 * correo, según su `.env` (con `.env.local` por encima) o, si no tiene, su archivo de ejemplo. Si
 * el `.env` no dice el motor, su configuración (CodeIgniter 3, WordPress) o su `package.json`.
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
  const salida = serviciosDeEnv(vars);
  if (motorBdDe(salida) === null) {
    const motor = await motorDelCodigo(carpeta);
    if (motor) salida.unshift(motor);
  }
  const deps = await dependenciasNode(carpeta);
  if (!salida.includes('redis') && (deps.has('redis') || deps.has('ioredis') || deps.has('bullmq')))
    salida.push('redis');
  return salida;
}

/** Sin motor en el `.env`: el que declara la configuración del proyecto o sus dependencias. */
async function motorDelCodigo(carpeta: string): Promise<ServicioProyecto | null> {
  // CodeIgniter 3 y WordPress guardan la conexión en un archivo PHP.
  const ci3 = await leerEnvAcotado(path.join(carpeta, 'application', 'config', 'database.php'));
  const motor = ci3 === null ? null : motorDeDatabasePhp(ci3);
  if (motor) return motor;
  if ((await leerEnvAcotado(path.join(carpeta, 'wp-config.php'))) !== null) return 'mysql';
  const deps = await dependenciasNode(carpeta);
  if (deps.has('mongoose') || deps.has('mongodb')) return 'mongodb';
  if (deps.has('pg') || deps.has('postgres')) return 'postgresql';
  if (deps.has('mysql2') || deps.has('mysql')) return 'mysql';
  return null;
}

async function dependenciasNode(carpeta: string): Promise<Set<string>> {
  try {
    const p = JSON.parse(
      (await leerEnvAcotado(path.join(carpeta, 'package.json'))) ?? '{}',
    ) as Record<string, unknown>;
    return new Set(Object.keys((p['dependencies'] as object | undefined) ?? {}));
  } catch {
    return new Set();
  }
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
