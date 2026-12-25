import { type Paso, type Recorrido, RecorridoSchema } from './tipos';

/**
 * Formato .md legible por persona de un recorrido (versionable dentro del proyecto). Ida y vuelta:
 * `parsearRecorrido(serializarRecorrido(r))` devuelve el mismo recorrido. El parseo es tolerante
 * (verbo en cualquier caja, comillas « » o " ") y, ante una línea que no reconoce, lanza
 * `RecorridoMalFormado` con su número de línea sin devolver nada: no se corre un recorrido a medias.
 *
 * Ejemplo:
 *   # Recorrido: Iniciar sesión
 *   Origen: http://localhost:8080
 *
 *   1. Ir a /login
 *   2. Escribir «correo» con «demo@local.test»
 *   3. Escribir «clave» con el secreto «recorrido:mi-sitio:iniciar-sesion:clave»
 *   4. Pulsar «Entrar»
 *   5. Comprobar que aparece «Panel»
 *   6. Comprobar que responde 200
 *   7. Esperar 500 ms
 */

/** Una línea del .md que no se entiende. `linea` es 1-based (0 si el fallo es del conjunto). */
export class RecorridoMalFormado extends Error {
  constructor(
    readonly linea: number,
    mensaje: string,
  ) {
    super(mensaje);
    this.name = 'RecorridoMalFormado';
  }
}

function pasoATexto(p: Paso): string {
  switch (p.tipo) {
    case 'ir':
      return `Ir a ${p.ruta}`;
    case 'pulsar':
      return `Pulsar «${p.objetivo}»`;
    case 'escribir':
      return 'secreto' in p.valor
        ? `Escribir «${p.campo}» con el secreto «${p.valor.secreto}»`
        : `Escribir «${p.campo}» con «${p.valor.texto}»`;
    case 'verTexto':
      return `Comprobar que aparece «${p.texto}»`;
    case 'verEstado':
      return `Comprobar que responde ${p.codigo}`;
    case 'esperar':
      return `Esperar ${p.ms} ms`;
  }
}

export function serializarRecorrido(r: Recorrido): string {
  const lineas: string[] = [`# Recorrido: ${r.nombre}`];
  if (r.origen) lineas.push(`Origen: ${r.origen}`);
  lineas.push('');
  r.pasos.forEach((p, i) => lineas.push(`${i + 1}. ${pasoATexto(p)}`));
  return lineas.join('\n') + '\n';
}

function interpretarPaso(t: string, nLinea: number): Paso {
  let m: RegExpExecArray | null;
  if ((m = /^ir a (.+)$/i.exec(t))) return { tipo: 'ir', ruta: m[1]!.trim() };
  if ((m = /^pulsar [«"](.+?)[»"]\s*$/i.exec(t))) return { tipo: 'pulsar', objetivo: m[1]! };
  if ((m = /^escribir [«"](.+?)[»"] con el secreto [«"](.+?)[»"]\s*$/i.exec(t)))
    return { tipo: 'escribir', campo: m[1]!, valor: { secreto: m[2]! } };
  if ((m = /^escribir [«"](.+?)[»"] con [«"](.+?)[»"]\s*$/i.exec(t)))
    return { tipo: 'escribir', campo: m[1]!, valor: { texto: m[2]! } };
  if ((m = /^comprobar que aparece [«"](.+?)[»"]\s*$/i.exec(t)))
    return { tipo: 'verTexto', texto: m[1]! };
  if ((m = /^comprobar que responde (\d{3})\s*$/i.exec(t)))
    return { tipo: 'verEstado', codigo: Number(m[1]) };
  if ((m = /^esperar (\d+)\s*ms\s*$/i.exec(t))) return { tipo: 'esperar', ms: Number(m[1]) };
  throw new RecorridoMalFormado(nLinea, `Paso no reconocido: «${t}»`);
}

export function parsearRecorrido(md: string): Recorrido {
  const lineas = md.split(/\r?\n/);
  let nombre = '';
  let origen = '';
  const pasos: Paso[] = [];
  for (let i = 0; i < lineas.length; i++) {
    const nLinea = i + 1;
    const linea = lineas[i]!.trim();
    if (linea === '') continue;
    let m: RegExpExecArray | null;
    if ((m = /^#\s*Recorrido:\s*(.+)$/i.exec(linea))) {
      nombre = m[1]!.trim();
      continue;
    }
    if (pasos.length === 0 && (m = /^Origen:\s*(.+)$/i.exec(linea))) {
      origen = m[1]!.trim();
      continue;
    }
    const mp = /^(\d+)\.\s+(.*)$/.exec(linea);
    if (!mp) throw new RecorridoMalFormado(nLinea, `Línea no reconocida: «${linea}»`);
    pasos.push(interpretarPaso(mp[2]!.trim(), nLinea));
  }
  if (!nombre) throw new RecorridoMalFormado(1, 'Falta la cabecera «# Recorrido: …»');
  const v = RecorridoSchema.safeParse({ nombre, origen, pasos });
  if (!v.success) throw new RecorridoMalFormado(0, `Recorrido inválido: ${v.error.message}`);
  return v.data;
}
