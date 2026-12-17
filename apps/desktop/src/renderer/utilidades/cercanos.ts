import { cercanoDeEvento, esCercano, sinAtender, type Cercano, type EstadoAgenda } from '@pel/core';
import { localeIntl } from '../i18n';

/** Un recordatorio o un evento que está por llegar, listo para pintarse. */
export interface FilaCercana {
  id: string;
  titulo: string;
  motivo: string;
  cuando: number;
  evento: boolean;
  todoElDia: boolean;
}

const zona = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;

/**
 * Lo que está por llegar y sigue sin respuesta, por orden. `pedidos`: lo que el programador acaba de
 * avisar; se enseña aunque falte más o sea de todos los días.
 */
export function filasCercanas(
  e: EstadoAgenda | null,
  ahora: number,
  pedidos?: ReadonlySet<string>,
): FilaCercana[] {
  if (!e) return [];
  const pasa = (id: string, c: Cercano): boolean =>
    pedidos ? pedidos.has(id) && sinAtender(c, ahora) : esCercano(c, ahora);
  const z = zona();
  return [
    ...e.recordatorios
      .filter((r) => pasa(r.id, r))
      .map((r) => ({
        id: r.id,
        titulo: r.titulo,
        motivo: r.motivo,
        cuando: r.proximo!,
        evento: false,
        todoElDia: false,
      })),
    ...e.eventos
      .filter((x) => pasa(x.id, cercanoDeEvento(x, z)))
      .map((x) => ({
        id: x.id,
        titulo: x.titulo,
        motivo: '',
        cuando: x.inicio,
        evento: true,
        todoElDia: x.todoElDia,
      })),
  ].sort((a, b) => a.cuando - b.cuando);
}

const dia = (ms: number): number => {
  const d = new Date(ms);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000;
};

/** «mañana, 5:00 p. m. · dentro de 26 horas», en el idioma y el formato de hora elegidos. */
export function cuandoEs(ms: number, ahora: number, todoElDia = false): string {
  const relativo = new Intl.RelativeTimeFormat(localeIntl.value, { numeric: 'auto' });
  const dias = dia(ms) - dia(ahora);
  const cuando =
    dias <= 2
      ? relativo.format(dias, 'day')
      : new Intl.DateTimeFormat(localeIntl.value, { dateStyle: 'medium' }).format(ms);
  if (todoElDia) return cuando;
  const hora = new Intl.DateTimeFormat(localeIntl.value, { timeStyle: 'short' }).format(ms);
  const minutos = Math.max(1, Math.round((ms - ahora) / 60_000));
  const falta =
    minutos < 60
      ? relativo.format(minutos, 'minute')
      : minutos < 48 * 60
        ? relativo.format(Math.round(minutos / 60), 'hour')
        : relativo.format(dias, 'day');
  return `${cuando}, ${hora} · ${falta}`;
}
