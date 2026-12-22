import type { AccionZenPas } from '@pel/core';
import { api } from '../api';
import { solicitudes } from '../composables/solicitudes';
import { textos } from '../i18n';
import { useSitios } from '../stores/sitios';
import { textoBloqueo } from './aperturaSitio';
import { mensajeDeError } from './errores';

/** Dónde queda lo que hizo Zen-Pas: la ruta para leerla y lo que la abre. */
export interface DestinoAccion {
  /** «Herramientas › Agenda › Recordatorios». */
  ruta: string;
  herramienta?: { id: string; pestana?: string };
  servicio?: string;
  /** Proyecto (id) que se abre en Proyectos. */
  proyecto?: string;
}

const nombreHerramienta = (id: string): string => {
  const h = textos.herramientas as unknown as Record<
    'tarjetas' | 'lista',
    Record<string, { nombre: string } | undefined>
  >;
  return (h.tarjetas[id] ?? h.lista[id])?.nombre ?? id;
};

export function destinoDe(a: AccionZenPas): DestinoAccion {
  const raiz = textos.nav.herramientas;
  const en = (id: string, pestana?: string, nombre?: string): DestinoAccion => ({
    ruta: [raiz, nombreHerramienta(id), nombre].filter(Boolean).join(' › '),
    herramienta: pestana ? { id, pestana } : { id },
  });
  switch (a.tipo) {
    case 'recordatorio':
      return en('agenda', 'recordatorios', textos.agenda.pestanas.recordatorios);
    case 'evento':
      return en('agenda', 'calendario', textos.agenda.pestanas.calendario);
    case 'nota':
      return en('agenda', 'notas', textos.agenda.pestanas.notas);
    case 'alarma':
      return en('reloj', 'alarmas', textos.reloj.pestanas.alarmas);
    case 'temporizador':
      return en('reloj', 'temporizador', textos.reloj.pestanas.temporizador);
    case 'herramienta':
      return en(a.id);
    case 'servicio':
      return { ruta: textos.nav.servicios, servicio: a.id };
    case 'reparar': {
      const s = useSitios().lista.find((x) => x.dominio === a.dominio);
      return { ruta: `${textos.nav.proyectos} › ${a.dominio}`, ...(s ? { proyecto: s.id } : {}) };
    }
  }
}

/** Abre una herramienta (y su pestaña) como lo haría la paleta de comandos. */
export function pedirHerramienta(d: { id: string; pestana?: string }): void {
  solicitudes.pestanaHerramienta = d.pestana ?? null;
  solicitudes.herramienta = d.id;
}

/**
 * Lleva a cabo lo que la persona acaba de confirmar, por los mismos canales que cada pantalla (con
 * sus validaciones y topes). Solo se llama desde el botón de la tarjeta.
 */
export async function hacerAccion(a: AccionZenPas, ahora = Date.now()): Promise<void> {
  const t = textos.r17.zenpas;
  switch (a.tipo) {
    case 'recordatorio':
      if (a.cuando <= ahora) throw new Error(t.paso);
      await api().agenda.crearRecordatorio({
        titulo: a.titulo,
        motivo: '',
        cuando: a.cuando,
        repetir: a.repetir,
        avisosPrevios: [60, 10],
        sonido: 'marimba',
        insistir: true,
        proyectoId: null,
      });
      return;
    case 'evento':
      if (a.inicio <= ahora) throw new Error(t.paso);
      await api().agenda.crearEvento({
        titulo: a.titulo,
        inicio: a.inicio,
        duracionMin: a.duracionMin,
        todoElDia: false,
        notas: '',
        avisar: true,
        proyectoId: null,
      });
      return;
    case 'nota':
      await api().agenda.crearNota({
        titulo: a.titulo,
        cuerpo: a.cuerpo,
        etiquetas: [],
        fijada: false,
        proyectoId: null,
      });
      return;
    case 'alarma':
      await api().reloj.crearAlarma({
        etiqueta: a.etiqueta,
        hora: a.hora,
        dias: [],
        activa: true,
        sonido: 'marimba',
        posponerMin: 5,
      });
      return;
    case 'temporizador':
      await api().reloj.crearTemporizador({
        etiqueta: a.etiqueta,
        duracionMs: Math.round(a.minutos * 60_000),
        sonido: 'marimba',
      });
      return;
    case 'servicio':
      if (a.operacion !== 'iniciar') await api().servicios.detener(a.id);
      if (a.operacion !== 'detener') await api().servicios.iniciar(a.id);
      return;
    case 'herramienta':
      pedirHerramienta({ id: a.id });
      return;
    case 'reparar': {
      const s = useSitios().lista.find((x) => x.dominio === a.dominio);
      if (!s) throw new Error(textos.r19.abre.sinProyecto(a.dominio));
      const r = await api().primerosPasos.reparar(s.id);
      // Lo que falló y lo que aún impide abrirlo: la tarjeta lo enseña como error.
      const fallos = r.pasos
        .filter((p) => !p.ok)
        .map((p) => `${p.nombre}: ${p.error ? mensajeDeError(p.error) : ''}`);
      const quedan = r.comprobacion.bloqueos
        .filter((b) => !(b.tipo === 'respuesta' && b.causa === 'sin_portada'))
        .map(textoBloqueo);
      if (fallos.length || quedan.length) throw new Error([...fallos, ...quedan].join(' '));
    }
  }
}
