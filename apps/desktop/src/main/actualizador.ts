import {
  enmascararSecretos,
  ErrorWolf,
  esErrorWolf,
  type CodigoError,
  type ConfigActualizaciones,
  type EstadoActualizador,
  type FaseActualizador,
} from '@pel/core';

export type { ConfigActualizaciones, EstadoActualizador, FaseActualizador };

/**
 * Actualizador de la app (F3). Esta capa no importa Electron: decide cuándo avisar, qué versión se
 * ofrece y qué pasa antes de instalar. El motor (`electron-updater`, ver `actualizadorElectron.ts`)
 * hace la consulta a GitHub Releases, la descarga con la verificación sha512 y la instalación.
 *
 * Reglas: nunca instala sin `confirmado === true`; antes de instalar hace el respaldo previo y, si
 * falla, no instala; una versión que no es `x.y.z` estricta (prerelease, metadatos) no se ofrece.
 */

export interface VersionPublicada {
  version: string;
  notas: string | null;
}

/** Lo que el servicio necesita del motor real (en las pruebas, uno falso). */
export interface MotorActualizacion {
  /** La última versión publicada, o null si no hay una más nueva que la instalada. */
  comprobar(): Promise<VersionPublicada | null>;
  /** Descarga y verifica (sha512) la versión encontrada por `comprobar`. */
  descargar(progreso: (porcentaje: number) => void): Promise<void>;
  /** Cierra la app y ejecuta el instalador. Solo se llama tras la confirmación y el respaldo. */
  /** Puede rechazar (p. ej. el instalador ya no es el verificado): entonces no se instala nada. */
  instalar(): void | Promise<void>;
}

export interface DepsActualizador {
  motor: MotorActualizacion;
  versionActual(): string;
  /** Solo avisa y abre la página de la versión (macOS sin certificado de Apple). */
  manual?: boolean;
  /** `app.isPackaged`: en desarrollo no se consulta nada. */
  empaquetada: boolean;
  /**
   * ¿Hay una clave pública de publicación embebida? Sin ella el actualizador queda desactivado:
   * no consulta, no descarga y no instala (ver `claveFirma.ts`).
   */
  claveConfigurada: boolean;
  /**
   * Confirmación NATIVA (diálogo del proceso principal) justo antes de instalar: el `true` que manda
   * la ventana no basta. `false` si el usuario cancela.
   */
  confirmarInstalacion(version: string): Promise<boolean>;
  leer(): Promise<ConfigActualizaciones>;
  guardar(cambios: Partial<ConfigActualizaciones>): Promise<void>;
  /** Respaldo del entorno antes de instalar; devuelve su ruta. Si lanza, no se instala. */
  respaldoPrevio(): Promise<string>;
  emitir(e: EstadoActualizador): void;
  /**
   * P4b: hay una versión nueva de la que todavía no se había avisado. Se llama UNA vez por versión
   * (queda apuntada en `avisada`), no en cada arranque ni en cada «Buscar ahora».
   */
  avisarVersion?(version: string): void;
  ahora?(): Date;
}

const VERSION = /^(\d{1,6})\.(\d{1,6})\.(\d{1,6})$/;

/** ¿`candidata` es una versión `x.y.z` estrictamente mayor que `actual`? */
export function esVersionNueva(actual: string, candidata: string): boolean {
  const a = VERSION.exec(actual);
  const c = VERSION.exec(candidata);
  if (!a || !c) return false;
  for (let i = 1; i <= 3; i++) {
    const d = Number(c[i]) - Number(a[i]);
    if (d !== 0) return d > 0;
  }
  return false;
}

export const esVersionValida = (v: unknown): v is string =>
  typeof v === 'string' && VERSION.test(v);

/** Traduce lo que lanza el motor a un código del catálogo (el texto original no sale). */
export function codigoDeFallo(e: unknown): CodigoError {
  if (esErrorWolf(e) && e.codigo.startsWith('actualizador.')) return e.codigo;
  const t = enmascararSecretos(e instanceof Error ? e.message : String(e));
  if (/sha512|checksum|integrity/i.test(t)) return 'actualizador.integridad';
  if (
    /ENOTFOUND|ECONNREFUSED|ECONNRESET|ETIMEDOUT|EAI_AGAIN|net::ERR|getaddrinfo|offline/i.test(t)
  ) {
    return 'actualizador.sin_red';
  }
  return 'actualizador.fallo';
}

export class ServicioActualizador {
  private fase: FaseActualizador = 'inactivo';
  private nueva: string | null = null;
  private notas: string | null = null;
  private progreso = 0;
  private error: CodigoError | null = null;
  private cfg: ConfigActualizaciones = {
    buscarAlAbrir: true,
    omitida: null,
    ultimaComprobacion: null,
  };
  private enCurso: Promise<EstadoActualizador> | null = null;

  constructor(private readonly d: DepsActualizador) {}

  estado(): EstadoActualizador {
    return {
      fase: this.fase,
      actual: this.d.versionActual(),
      nueva: this.nueva,
      notas: this.notas,
      progreso: this.progreso,
      error: this.error,
      omitida: this.cfg.omitida,
      buscarAlAbrir: this.cfg.buscarAlAbrir,
      ultimaComprobacion: this.cfg.ultimaComprobacion,
      ...(this.d.manual ? { manual: true } : {}),
    };
  }

  private publicar(): EstadoActualizador {
    const e = this.estado();
    this.d.emitir(e);
    return e;
  }

  /** Carga los ajustes guardados (para el estado inicial y la comprobación al abrir). */
  async iniciar(): Promise<EstadoActualizador> {
    this.cfg = await this.d.leer();
    if (!this.d.claveConfigurada) this.fase = 'sin_clave';
    return this.estado();
  }

  comprobar(o: { manual?: boolean } = {}): Promise<EstadoActualizador> {
    if (!this.d.empaquetada) return Promise.resolve(this.estado());
    // Sin clave de publicación no se consulta ni se descarga nada.
    if (!this.d.claveConfigurada) {
      this.fase = 'sin_clave';
      return Promise.resolve(this.publicar());
    }
    // Con una descarga en curso o lista no se vuelve a preguntar.
    if (this.fase === 'descargando' || this.fase === 'lista') return Promise.resolve(this.estado());
    this.enCurso ??= this.consultar(o.manual === true).finally(() => {
      this.enCurso = null;
    });
    return this.enCurso;
  }

  private async consultar(manual: boolean): Promise<EstadoActualizador> {
    this.cfg = await this.d.leer();
    this.fase = 'comprobando';
    this.error = null;
    this.publicar();
    try {
      const v = await this.d.motor.comprobar();
      const cuando = (this.d.ahora?.() ?? new Date()).toISOString();
      await this.d.guardar({ ultimaComprobacion: cuando });
      this.cfg = { ...this.cfg, ultimaComprobacion: cuando };
      const ofrecible =
        v !== null &&
        esVersionNueva(this.d.versionActual(), v.version) &&
        (manual || v.version !== this.cfg.omitida);
      if (ofrecible && v) {
        this.fase = 'disponible';
        this.nueva = v.version;
        this.notas = v.notas === null ? null : enmascararSecretos(v.notas).slice(0, 4000);
        if (this.d.avisarVersion && this.cfg.avisada !== v.version) {
          // Primero se apunta: si el aviso falla, no se repite en cada arranque.
          await this.d.guardar({ avisada: v.version });
          this.cfg = { ...this.cfg, avisada: v.version };
          try {
            this.d.avisarVersion(v.version);
          } catch {
            // El aviso es un extra: la actualización se sigue ofreciendo en Ajustes.
          }
        }
      } else {
        this.fase = 'inactivo';
        this.nueva = null;
        this.notas = null;
      }
    } catch (e) {
      this.fase = 'error';
      this.error = codigoDeFallo(e);
    }
    return this.publicar();
  }

  /** «Actualizar ahora»: descarga y verifica, pero NO instala. */
  async descargar(): Promise<EstadoActualizador> {
    this.exigirClave();
    if (this.fase !== 'disponible' || this.d.manual) {
      throw new ErrorWolf(
        'actualizador.sin_actualizacion',
        'No hay una actualización por descargar.',
      );
    }
    this.fase = 'descargando';
    this.progreso = 0;
    this.error = null;
    this.publicar();
    try {
      await this.d.motor.descargar((p) => {
        this.progreso = Math.max(0, Math.min(100, Math.round(p)));
        this.publicar();
      });
      this.fase = 'lista';
      this.progreso = 100;
    } catch (e) {
      this.fase = 'error';
      this.error = codigoDeFallo(e);
      this.publicar();
      throw new ErrorWolf(this.error, 'No se pudo descargar la actualización.');
    }
    return this.publicar();
  }

  /** «Instalar y reiniciar»: confirmación explícita, respaldo previo y recién entonces el motor. */
  async instalar(confirmado: true): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'agentes.sin_confirmar',
        'Confirme la acción en el diálogo antes de continuar.',
      );
    }
    this.exigirClave();
    if (this.fase !== 'lista') {
      throw new ErrorWolf('actualizador.sin_actualizacion', 'No hay una actualización lista.');
    }
    // Diálogo nativo del proceso principal: si se cancela, no pasa nada (sigue lista).
    if (!(await this.d.confirmarInstalacion(this.nueva ?? ''))) return;
    try {
      await this.d.respaldoPrevio();
    } catch {
      this.fase = 'error';
      this.error = 'actualizador.respaldo';
      this.publicar();
      throw new ErrorWolf(
        'actualizador.respaldo',
        'No se pudo hacer el respaldo previo: no se instaló nada.',
      );
    }
    try {
      await this.d.motor.instalar();
    } catch (e) {
      // Lo descargado ya no vale: hay que volver a comprobar y descargar.
      this.fase = 'error';
      this.error = codigoDeFallo(e);
      this.publicar();
      throw e;
    }
  }

  private exigirClave(): void {
    if (!this.d.claveConfigurada) {
      throw new ErrorWolf(
        'actualizador.sin_clave',
        'No hay una clave de publicación configurada: el actualizador está desactivado.',
      );
    }
  }

  async omitir(version: string): Promise<EstadoActualizador> {
    if (!esVersionValida(version)) {
      throw new ErrorWolf('actualizador.version_invalida', 'La versión no es válida.');
    }
    await this.d.guardar({ omitida: version });
    this.cfg = { ...this.cfg, omitida: version };
    if (this.nueva === version && this.fase === 'disponible') {
      this.fase = 'inactivo';
      this.nueva = null;
      this.notas = null;
    }
    return this.publicar();
  }

  async olvidarOmitida(): Promise<EstadoActualizador> {
    await this.d.guardar({ omitida: null });
    this.cfg = { ...this.cfg, omitida: null };
    return this.publicar();
  }

  async configurar(c: { buscarAlAbrir: boolean }): Promise<EstadoActualizador> {
    await this.d.guardar({ buscarAlAbrir: c.buscarAlAbrir });
    this.cfg = { ...this.cfg, buscarAlAbrir: c.buscarAlAbrir };
    return this.publicar();
  }
}
