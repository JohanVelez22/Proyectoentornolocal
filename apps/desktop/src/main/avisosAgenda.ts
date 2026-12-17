/**
 * Notificación del sistema para los recordatorios de la Agenda y las alarmas y temporizadores del
 * Reloj (P10). Corre en el proceso principal: suena con la ventana oculta en la bandeja. A
 * diferencia de los avisos del centro de avisos, aquí NO se calla por tener la ventana con foco:
 * una alarma tiene que oírse y verse siempre (la ventana, si está abierta, muestra además su
 * propio aviso). El texto lo pone quien llama, sin rutas ni secretos: solo el título del
 * recordatorio o la etiqueta de la alarma.
 */
import type { AvisoAgenda, AvisoReloj } from '@pel/core';
import type { NotificacionNativa } from './notificaciones';
import type { TextosMain } from './textos';
import { textoPrevio, type TextosP4Main } from '../shared/textosP4';

export interface DepsAvisosAgenda {
  soportada: () => boolean;
  crear: (o: { title: string; body: string; silent: boolean }) => NotificacionNativa;
  textos: () => TextosMain;
  /** P4b: textos de los avisos previos («Falta 1 hora»). Sin ellos, el previo no se notifica. */
  textosP4?: () => TextosP4Main;
  /** Idioma de la interfaz, para «dentro de 5 horas». */
  locale?: () => string;
  /** Clic en la notificación: trae la ventana al frente. */
  alClic: () => void;
}

/** Quita saltos de línea y recorta: un título largo no desborda la notificación. */
function limpio(t: string, max = 200): string {
  // eslint-disable-next-line no-control-regex
  const sinControl = t.replace(/[\u0000-\u001f\u007f]+/g, ' ');
  return sinControl.trim().slice(0, max);
}

/** «dentro de 5 horas», «mañana»… en el idioma dado. */
export function faltaRelativa(minutos: number, locale: string): string {
  const f = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  return minutos < 60
    ? f.format(Math.max(1, minutos), 'minute')
    : minutos < 48 * 60
      ? f.format(Math.round(minutos / 60), 'hour')
      : f.format(Math.round(minutos / 1440), 'day');
}

export class AvisosAgenda {
  /** Referencias vivas: una notificación sin referencia puede recogerla el GC y perder el clic. */
  private readonly vivas = new Set<NotificacionNativa>();

  constructor(private readonly d: DepsAvisosAgenda) {}

  private mostrar(title: string, body: string, silent = false): boolean {
    if (!this.d.soportada()) return false;
    let n: NotificacionNativa;
    try {
      // Sin `silent`, el sistema reproduce su sonido de notificación.
      n = this.d.crear({ title, body, silent });
    } catch (e) {
      console.error('No se pudo crear la notificación:', e instanceof Error ? e.name : e);
      return false;
    }
    this.vivas.add(n);
    n.on('click', () => {
      this.vivas.delete(n);
      this.d.alClic();
    });
    n.on('close', () => void this.vivas.delete(n));
    n.show();
    return true;
  }

  /**
   * Un recordatorio. Con `silencio` (P4b: la ventana de la alarma ya suena con el tono elegido) la
   * notificación no añade el sonido del sistema. Un aviso previo dice cuánto falta; el motivo, si lo
   * hay, va detrás del título.
   */
  recordatorio(a: AvisoAgenda, o: { silencio?: boolean } = {}): boolean {
    const t = this.d.textos();
    const motivo = limpio(a.motivo ?? '', 300);
    const cuerpo = motivo ? `${limpio(a.titulo)}\n${motivo}` : limpio(a.titulo);
    if (a.previoMin !== undefined) {
      const p = this.d.textosP4?.();
      if (!p) return false;
      const falta = a.insistente
        ? faltaRelativa(a.previoMin, this.d.locale?.() ?? 'es')
        : textoPrevio(p, a.previoMin);
      return this.mostrar(`${p.previoTitulo} · ${falta}`, cuerpo);
    }
    return this.mostrar(
      a.perdido ? t.recordatorioPerdidoTitulo : t.recordatorioTitulo,
      cuerpo,
      o.silencio === true,
    );
  }

  reloj(a: AvisoReloj): boolean {
    const t = this.d.textos();
    const etiqueta = limpio(a.etiqueta);
    return a.tipo === 'alarma'
      ? this.mostrar(t.alarmaTitulo, etiqueta || t.alarmaCuerpo)
      : this.mostrar(t.temporizadorTitulo, etiqueta || t.temporizadorCuerpo);
  }
}
