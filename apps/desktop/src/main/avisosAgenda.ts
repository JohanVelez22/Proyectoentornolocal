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

export interface DepsAvisosAgenda {
  soportada: () => boolean;
  crear: (o: { title: string; body: string; silent: boolean }) => NotificacionNativa;
  textos: () => TextosMain;
  /** Clic en la notificación: trae la ventana al frente. */
  alClic: () => void;
}

/** Quita saltos de línea y recorta: un título largo no desborda la notificación. */
function limpio(t: string, max = 200): string {
  // eslint-disable-next-line no-control-regex
  const sinControl = t.replace(/[\u0000-\u001f\u007f]+/g, ' ');
  return sinControl.trim().slice(0, max);
}

export class AvisosAgenda {
  /** Referencias vivas: una notificación sin referencia puede recogerla el GC y perder el clic. */
  private readonly vivas = new Set<NotificacionNativa>();

  constructor(private readonly d: DepsAvisosAgenda) {}

  private mostrar(title: string, body: string): boolean {
    if (!this.d.soportada()) return false;
    let n: NotificacionNativa;
    try {
      // `silent: false`: el sistema reproduce su sonido de notificación.
      n = this.d.crear({ title, body, silent: false });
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

  recordatorio(a: AvisoAgenda): boolean {
    const t = this.d.textos();
    return this.mostrar(
      a.perdido ? t.recordatorioPerdidoTitulo : t.recordatorioTitulo,
      limpio(a.titulo),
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
