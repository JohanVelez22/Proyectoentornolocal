import { ErrorWolf } from '../errores';
import type { EstadoPolitica } from '../plataforma/ohMyPoshWin';
import { VERSION_OHMYPOSH } from '../catalogo/fuentes/ohmyposh';
import {
  ARCHIVO_PERFIL,
  PERFILES_POWERSHELL,
  rutaPerfilPowerShell,
} from '../plataforma/ohMyPoshWin';
import {
  aplicarPerfil,
  bloquePerfil,
  huellaPerfil,
  leerPerfil,
  vistaPreviaPerfil,
  type VistaPerfil,
} from './perfilPowerShell';

/**
 * Oh My Posh guiado (F6, idea 27): estado (programa del catálogo, perfiles de PowerShell, fuente
 * Nerd Font) y escritura del `$PROFILE` con vista previa. No instala nada por sí mismo (la
 * descarga la hace el instalador del catálogo, con huella) y nunca ejecuta el perfil.
 */
export const IDS_PERFIL_POWERSHELL = ['pwsh7', 'ps5'] as const;
export type IdPerfilPowerShell = (typeof IDS_PERFIL_POWERSHELL)[number];
export type AccionOhMyPosh = 'poner' | 'quitar';
export type IntegridadOhMyPosh = 'ok' | 'alterado' | 'ausente';

export interface PerfilPowerShellEstado {
  id: IdPerfilPowerShell;
  /** Nombre de la marca del programa (no se traduce). */
  nombre: string;
  /** El programa está instalado en este equipo. */
  instalado: boolean;
  ruta: string;
  existe: boolean;
  hayBloque: boolean;
}

export interface EstadoOhMyPosh {
  instalado: boolean;
  ejecutable: string | null;
  version: string | null;
  integridad: IntegridadOhMyPosh;
  perfiles: PerfilPowerShellEstado[];
  fuenteNerd: 'detectada' | 'no-detectada';
  versionOficial: string;
  /** Política de ejecución de PowerShell (null si no se pudo leer). Si bloquea, el perfil no corre. */
  politica: EstadoPolitica | null;
}

export interface VistaOhMyPosh extends VistaPerfil {
  perfil: IdPerfilPowerShell;
}

export interface DependenciasOhMyPosh {
  /** Carpeta Documentos del usuario (null si no se pudo saber). */
  documentos: () => Promise<string | null>;
  /** Carpeta de inicio del usuario: desde ahí no se admiten enlaces en la ruta del perfil. */
  inicio: string;
  /** Programa instalado desde el catálogo (ruta absoluta y versión), o null. */
  instalado: () => Promise<{ ruta: string; version: string } | null>;
  /** `sinCache`: rehashea el ejecutable aunque su tamaño y fecha no hayan cambiado. */
  integridad: (sinCache?: boolean) => Promise<IntegridadOhMyPosh>;
  /** PowerShell 7 (`pwsh`) está instalado. */
  hayPwsh7: () => Promise<boolean>;
  /** Nombres de los archivos de fuentes instaladas. */
  fuentes: () => Promise<string[]>;
  hayNerdFont: (nombres: readonly string[]) => boolean;
  ahora?: () => Date;
  /** Lee la política de ejecución (solo lectura). */
  politica?: () => Promise<EstadoPolitica | null>;
  /** Pone RemoteSigned solo en CurrentUser (sin administrador). */
  ponerPolitica?: () => Promise<void>;
  /** `oh-my-posh font install meslo` con el programa verificado (sin administrador). */
  instalarFuente?: (ejecutable: string) => Promise<void>;
  /** Abre una terminal normal para que se vea el cambio. */
  abrirTerminal?: () => Promise<void>;
}

function argumentoInvalido(campo: string): ErrorWolf {
  return new ErrorWolf('ia.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
}

export class OhMyPosh {
  constructor(private readonly d: DependenciasOhMyPosh) {}

  /** Ruta del perfil `CurrentUserCurrentHost` de ese PowerShell (solo se calcula, no se lee). */
  private async rutaPerfil(id: IdPerfilPowerShell): Promise<string> {
    if (!(IDS_PERFIL_POWERSHELL as readonly string[]).includes(id))
      throw argumentoInvalido('perfil');
    const docs = await this.d.documentos();
    if (!docs) {
      throw new ErrorWolf('agentes.config_ilegible', 'No se encontró la carpeta Documentos.', {
        archivo: ARCHIVO_PERFIL,
        motivo: 'sin_acceso',
      });
    }
    return rutaPerfilPowerShell(docs, id);
  }

  async estado(): Promise<EstadoOhMyPosh> {
    const [prog, integridad, pwsh7, fuentes, politica] = await Promise.all([
      this.d.instalado(),
      this.d.integridad(),
      this.d.hayPwsh7(),
      this.d.fuentes().catch(() => [] as string[]),
      (this.d.politica?.() ?? Promise.resolve(null)).catch(() => null),
    ]);
    const perfiles: PerfilPowerShellEstado[] = [];
    for (const id of IDS_PERFIL_POWERSHELL) {
      const instalado = id === 'ps5' ? true : pwsh7;
      let ruta = '';
      let existe = false;
      let hayBloque = false;
      try {
        ruta = await this.rutaPerfil(id);
        const texto = await leerPerfil(ruta, { raizSinEnlaces: this.d.inicio }).catch(() => null);
        existe = texto !== null;
        hayBloque = texto !== null && /^#\s*>>>\s*WolfCore Dev: Oh My Posh/m.test(texto);
      } catch {
        /* sin carpeta Documentos: el perfil se muestra sin ruta */
      }
      perfiles.push({
        id,
        nombre: PERFILES_POWERSHELL[id].nombre,
        instalado,
        ruta,
        existe,
        hayBloque,
      });
    }
    return {
      instalado: prog !== null,
      ejecutable: prog?.ruta ?? null,
      version: prog?.version ?? null,
      integridad: prog === null ? 'ausente' : integridad,
      perfiles,
      fuenteNerd: this.d.hayNerdFont(fuentes) ? 'detectada' : 'no-detectada',
      versionOficial: VERSION_OHMYPOSH,
      politica,
    };
  }

  /**
   * Corrige la política de ejecución que impide el perfil: RemoteSigned SOLO en CurrentUser (sin
   * administrador, nunca LocalMachine). Exige `confirmado === true`; con una directiva de grupo
   * no toca nada. Devuelve la política releída.
   */
  async corregirPolitica(confirmado: boolean): Promise<EstadoPolitica | null> {
    if (confirmado !== true)
      throw new ErrorWolf('ia.reglas_sin_confirmar', 'Confirme que quiere cambiar la política.');
    const antes = await this.d.politica?.();
    if (!antes || !this.d.ponerPolitica) return antes ?? null;
    if (antes.porDirectiva) {
      throw new ErrorWolf(
        'herramientas.politica_directiva',
        'Una directiva de grupo fija la política de ejecución.',
      );
    }
    if (!antes.bloquea) return antes;
    await this.d.ponerPolitica();
    return (await this.d.politica?.()) ?? null;
  }

  /** Instala la fuente Meslo (Nerd Font) con el programa verificado, por usuario. */
  async instalarFuente(confirmado: boolean): Promise<void> {
    if (confirmado !== true)
      throw new ErrorWolf('ia.reglas_sin_confirmar', 'Confirme que quiere instalar la fuente.');
    const prog = await this.d.instalado();
    if (!prog)
      throw new ErrorWolf('herramientas.ohmyposh_no_instalado', 'Oh My Posh no está instalado.');
    if ((await this.d.integridad(true)) !== 'ok') {
      throw new ErrorWolf(
        'herramientas.ohmyposh_alterado',
        'El programa cambió desde que se instaló: no se ejecuta.',
      );
    }
    if (!this.d.instalarFuente)
      throw new ErrorWolf('herramientas.fuente_fallo', 'No se puede instalar la fuente.');
    try {
      await this.d.instalarFuente(prog.ruta);
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      throw new ErrorWolf(
        'herramientas.fuente_fallo',
        'No se pudo instalar la fuente.',
        undefined,
        { cause: e },
      );
    }
  }

  async abrirTerminal(): Promise<void> {
    await this.d.abrirTerminal?.();
  }

  /** El bloque que se escribiría: exige el programa instalado y sin alterar. */
  private async bloque(accion: AccionOhMyPosh, sinCache = false): Promise<string | null> {
    if (accion !== 'poner' && accion !== 'quitar') throw argumentoInvalido('accion');
    if (accion === 'quitar') return null;
    const prog = await this.d.instalado();
    if (!prog) {
      throw new ErrorWolf('herramientas.ohmyposh_no_instalado', 'Oh My Posh no está instalado.');
    }
    if ((await this.d.integridad(sinCache)) !== 'ok') {
      throw new ErrorWolf(
        'herramientas.ohmyposh_alterado',
        'El programa cambió desde que se instaló: no se escribe en el perfil.',
      );
    }
    return bloquePerfil({ ejecutable: prog.ruta });
  }

  /** Vista previa (no escribe nada). */
  async vista(id: IdPerfilPowerShell, accion: AccionOhMyPosh): Promise<VistaOhMyPosh> {
    const ruta = await this.rutaPerfil(id);
    const bloque = await this.bloque(accion);
    const v = await vistaPreviaPerfil(ruta, bloque, { raizSinEnlaces: this.d.inicio });
    return { ...v, perfil: id };
  }

  /** Escribe EXACTAMENTE lo que mostró la vista previa (la huella la identifica). */
  async aplicar(
    id: IdPerfilPowerShell,
    accion: AccionOhMyPosh,
    huella: string,
    confirmado: boolean,
  ): Promise<{ respaldo: string | null; cambiado: boolean }> {
    // El perfil ejecutará oh-my-posh.exe en cada PowerShell: solo se escribe con la confirmación explícita.
    if (confirmado !== true)
      throw new ErrorWolf('ia.reglas_sin_confirmar', 'Confirme que quiere escribir en el perfil.');
    if (!/^[0-9a-f]{64}$/.test(huella)) throw argumentoInvalido('huella');
    const ruta = await this.rutaPerfil(id);
    // Justo antes de escribir se rehashea el ejecutable, sin la caché de la sesión.
    const bloque = await this.bloque(accion, true);
    return aplicarPerfil(ruta, bloque, {
      raizSinEnlaces: this.d.inicio,
      huellaEsperada: huella,
      ...(this.d.ahora ? { ahora: this.d.ahora() } : {}),
    });
  }
}

export { huellaPerfil };
