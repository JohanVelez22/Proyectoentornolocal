import { arch, homedir, hostname, release, userInfo, version } from 'node:os';
import {
  resumenAnonimo,
  type DatosPrivados,
  type ErrorResumen,
  type EstadoServicio,
  type ResumenTecnico,
  type Sitio,
} from '@pel/core';

/**
 * «Reportar un problema»: el resumen técnico que la persona VE y decide si copia. Aquí no se envía
 * ni se guarda nada. Los reportes son públicos, así que el resumen se arma solo con la versión de
 * la app, el sistema, los servicios y los últimos errores (canal y código del catálogo), y cada
 * texto pasa por `resumenAnonimo` (ocultador de secretos + usuario, equipo, rutas, proyectos,
 * dominios, IP y correos). El renderer no manda ningún parámetro.
 */

/** Últimos errores de la app en esta sesión: solo canal y código, nunca el mensaje ni sus datos. */
export class ErroresRecientes {
  private readonly lista: ErrorResumen[] = [];

  constructor(
    private readonly maximo = 8,
    private readonly ahora: () => Date = () => new Date(),
  ) {}

  anotar(canal: string, error: unknown): void {
    const codigo = (error as { codigo?: unknown } | null)?.codigo;
    this.lista.push({
      canal,
      codigo: typeof codigo === 'string' ? codigo : null,
      cuando: this.ahora().toISOString(),
    });
    if (this.lista.length > this.maximo) this.lista.shift();
  }

  todos(): ErrorResumen[] {
    return this.lista.map((e) => ({ ...e }));
  }
}

/** Lo que se sabe del equipo: el sistema (sale en el resumen) y lo privado (se quita de él). */
export interface EntornoReporte {
  /** «Windows 11 Pro 10.0.26300 x64»: nombre, versión y arquitectura, sin nombre de equipo. */
  sistema: string;
  usuario: string | null;
  equipo: string | null;
  carpetaPersonal: string | null;
}

const intentar = <T>(fn: () => T): T | null => {
  try {
    return fn();
  } catch {
    return null;
  }
};

export function entornoDelEquipo(): EntornoReporte {
  return {
    sistema: [intentar(version), intentar(release), intentar(arch)].filter(Boolean).join(' '),
    usuario: intentar(() => userInfo().username),
    equipo: intentar(hostname),
    carpetaPersonal: intentar(homedir),
  };
}

export interface FuentesReporte {
  versionApp: string;
  entorno: EntornoReporte;
  servicios: readonly EstadoServicio[];
  sitios: readonly Pick<Sitio, 'id' | 'nombre' | 'dominio' | 'alias' | 'carpeta'>[];
  /** Carpetas de la app que no deben verse (la de datos, la de proyectos). */
  carpetas: readonly string[];
  errores: readonly ErrorResumen[];
}

/** Una fila por servicio; con varias versiones instaladas, una por versión. */
function filasDeServicios(servicios: readonly EstadoServicio[]): ResumenTecnico['servicios'] {
  return servicios.flatMap((s): ResumenTecnico['servicios'] => {
    const instancias = s.instancias ?? [];
    if (instancias.length > 1)
      return instancias.map((i) => ({ nombre: s.nombre, version: i.version, estado: i.estado }));
    return [
      {
        nombre: s.nombre,
        version: s.version,
        estado: s.estado,
        ...(s.estado === 'error' && s.mensaje ? { mensaje: s.mensaje } : {}),
      },
    ];
  });
}

export function resumenParaReporte(f: FuentesReporte): ResumenTecnico {
  const privados: DatosPrivados = {
    usuario: f.entorno.usuario,
    equipo: f.entorno.equipo,
    carpetas: [f.entorno.carpetaPersonal ?? '', ...f.carpetas],
    proyectos: f.sitios.map((s) => ({
      id: s.id,
      nombre: s.nombre,
      dominio: s.dominio,
      alias: s.alias,
      carpeta: s.carpeta,
    })),
  };
  return resumenAnonimo(
    {
      app: f.versionApp,
      sistema: f.entorno.sistema,
      servicios: filasDeServicios(f.servicios),
      errores: [...f.errores],
    },
    privados,
  );
}
