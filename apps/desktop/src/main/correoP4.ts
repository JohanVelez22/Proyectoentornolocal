/**
 * Avisos por correo (P4b): qué avisos salen por correo y con qué texto. Funciones puras (se prueban
 * sin SMTP): el envío lo hace `CorreoAvisos` del núcleo, que además quita cualquier cosa con forma
 * de clave, limita cuántos salen al día y se pausa si el servidor falla varias veces seguidas.
 */
import type { Aviso, AvisoAgenda, CategoriaCorreo, IdiomaUi, MensajeCorreo } from '@pel/core';
import type { TextoAviso } from '../shared/textosAvisos';
import { textoPrevio, type TextosP4Main } from '../shared/textosP4';

/** Códigos de aviso que pueden salir por correo, y su casilla de Ajustes. */
export const CATEGORIA_DE_CODIGO: Readonly<Record<string, CategoriaCorreo>> = {
  'git.cambios_remotos': 'repos',
  'app.version_nueva': 'version',
};

/** El correo de un aviso de la campana, o null si ese aviso no sale por correo. */
export function mensajeCorreoAviso(
  a: Pick<Aviso, 'codigo'>,
  texto: TextoAviso,
  t: TextosP4Main,
): { categoria: CategoriaCorreo; mensaje: MensajeCorreo } | null {
  const categoria = CATEGORIA_DE_CODIGO[a.codigo];
  if (!categoria) return null;
  return {
    categoria,
    mensaje: { asunto: texto.titulo, texto: `${texto.cuerpo}\n\n${t.correoPie}` },
  };
}

/**
 * El correo de un recordatorio que venció o de su aviso previo. Lo que se perdió con la app cerrada
 * no se envía (llegaría tarde y en ráfaga al abrirla).
 */
export function mensajeCorreoAlarma(
  a: AvisoAgenda,
  t: TextosP4Main,
  idioma: IdiomaUi | null,
): MensajeCorreo | null {
  if (a.perdido) return null;
  const titulo = a.titulo.replace(/\s+/g, ' ').trim().slice(0, 200);
  let fecha: string;
  try {
    fecha = new Intl.DateTimeFormat(idioma ?? 'es', {
      dateStyle: 'full',
      timeStyle: 'short',
    }).format(a.programado);
  } catch {
    fecha = new Date(a.programado).toISOString();
  }
  const lineas = [fecha];
  if (a.previoMin !== undefined) lineas.unshift(textoPrevio(t, a.previoMin));
  const motivo = (a.motivo ?? '').trim();
  if (motivo) lineas.push('', motivo);
  lineas.push('', t.correoPie);
  return {
    asunto: t.correoAlarmaAsunto.split('{titulo}').join(titulo),
    texto: lineas.join('\n'),
  };
}
