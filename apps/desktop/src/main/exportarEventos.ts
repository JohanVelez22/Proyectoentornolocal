import { existsSync } from 'node:fs';
import { ErrorWolf } from '@pel/core';
import { escribirDiagrama } from './diagramaExportar';

/** Guarda el CSV de eventos (Telegram o WhatsApp) donde la persona elija, sin pisar nada sin preguntar. */
export async function guardarCsvEventos(
  guardarArchivo: (nombre: string, extensiones: string[]) => Promise<string | null>,
  nombre: string,
  csv: string,
): Promise<{ guardado: boolean }> {
  const ruta = await guardarArchivo(nombre, ['csv']);
  if (!ruta) return { guardado: false };
  const anadida = !ruta.toLowerCase().endsWith('.csv');
  const destino = anadida ? `${ruta}.csv` : ruta;
  // El diálogo ya preguntó por pisar `ruta`; si se le añadió la extensión, nadie confirmó el otro.
  if (anadida && existsSync(destino)) {
    throw new ErrorWolf('ia.uso_destino_existe', 'Ya existe un archivo con ese nombre.');
  }
  await escribirDiagrama(destino, Buffer.from(csv, 'utf8'));
  return { guardado: true };
}
