/**
 * Servicio de alto nivel para Let's Encrypt: une el protocolo (`acme.ts`) y el almacén en disco
 * (`almacen.ts`), y conserva la emisión EN CURSO entre los dos pasos de la ventana (preparar el
 * pedido → la persona crea el TXT → finalizar). Lo usa el proceso principal por IPC. Devuelve
 * formas serializables (fechas como texto ISO) listas para cruzar al navegador.
 */
import { ErrorWolf } from '../errores';
import type { Rutas } from '../rutas';
import {
  ACME_LETSENCRYPT,
  ACME_LETSENCRYPT_PRUEBAS,
  ClienteAcme,
  type FetchLike,
  type RespuestaHttp,
  type RetoDns,
} from './acme';
import { AlmacenAcme } from './almacen';

export interface CertificadoVista {
  id: string;
  dominios: string[];
  /** Texto ISO (el navegador lo formatea en su idioma). */
  emitido: string;
  caducidad: string;
  diasRestantes: number;
  renovar: boolean;
}

export interface PreparacionVista {
  dominios: string[];
  retos: RetoDns[];
  /** Enlace a los términos del servicio de Let's Encrypt, para mostrarlo. */
  terminos: string | null;
  /** true si se está usando el entorno de PRUEBAS de Let's Encrypt (sin límites, no válido). */
  pruebas: boolean;
}

export interface DepsServicioAcme {
  rutas: Pick<Rutas, 'acmeDir' | 'acmeCuenta' | 'acmeCert' | 'acmeKey' | 'acmeMeta'>;
  /** `fetch` inyectable (en pruebas, un servidor ACME simulado). Por defecto, el global. */
  fetch?: FetchLike;
  ahora?: () => Date;
  /** Correo de contacto para la cuenta (opcional). */
  correo?: () => string | null;
  /**
   * Restringe los permisos de la carpeta del almacén (en Windows). Inyectable para pruebas; por
   * defecto, el del almacén (icacls en Windows, nada en el resto).
   */
  proteger?: (dir: string) => Promise<void>;
}

const fetchGlobal: FetchLike = (url, init) =>
  globalThis.fetch(url, init as RequestInit) as unknown as Promise<RespuestaHttp>;

export class ServicioAcme {
  private readonly almacen: AlmacenAcme;
  private readonly fetch: FetchLike;
  private readonly ahora: () => Date;
  private readonly correo: () => string | null;
  private enCurso: { cliente: ClienteAcme; info: PreparacionVista } | null = null;

  constructor(d: DepsServicioAcme) {
    this.almacen = new AlmacenAcme({ rutas: d.rutas, ahora: d.ahora, proteger: d.proteger });
    this.fetch = d.fetch ?? fetchGlobal;
    this.ahora = d.ahora ?? (() => new Date());
    this.correo = d.correo ?? (() => null);
  }

  /**
   * Enlace a los términos del servicio de Let's Encrypt (del directorio remoto), para que la
   * persona los LEA antes de aceptarlos. No crea cuenta ni pedido. `null` si no hay o falla la red.
   */
  async terminos(pruebas = false): Promise<string | null> {
    const cliente = new ClienteAcme({
      fetch: this.fetch,
      ahora: this.ahora,
      directorio: pruebas ? ACME_LETSENCRYPT_PRUEBAS : ACME_LETSENCRYPT,
    });
    return cliente.consultarTerminos();
  }

  /**
   * Paso 1: crea el pedido y devuelve los registros TXT que la persona debe crear en su DNS.
   * `pruebas` usa el entorno de pruebas de Let's Encrypt (recomendado la primera vez).
   */
  async preparar(dominios: readonly string[], pruebas = false): Promise<PreparacionVista> {
    const guardada = await this.almacen.cargarCuenta();
    const cliente = new ClienteAcme({
      fetch: this.fetch,
      ahora: this.ahora,
      directorio: pruebas ? ACME_LETSENCRYPT_PRUEBAS : ACME_LETSENCRYPT,
      correo: this.correo() ?? undefined,
      claveCuentaPem: guardada ?? undefined,
    });
    const prep = await cliente.preparar(dominios);
    // La clave de la cuenta se reutiliza entre emisiones; se guarda ya (aún no hay certificado).
    await this.almacen.guardarCuenta(prep.cuentaPem);
    const info: PreparacionVista = {
      dominios: [...dominios],
      retos: prep.retos,
      terminos: prep.terminos,
      pruebas,
    };
    this.enCurso = { cliente, info };
    return info;
  }

  /** La preparación en curso (para que la ventana la recupere), o `null` si no hay. */
  estadoPreparacion(): PreparacionVista | null {
    return this.enCurso?.info ?? null;
  }

  /** Paso 2: valida el TXT, emite el certificado y lo guarda. Devuelve el certificado guardado. */
  async finalizar(): Promise<CertificadoVista> {
    if (!this.enCurso)
      throw new ErrorWolf(
        'acme.fallo',
        'No hay ninguna solicitud de certificado en curso: empiece de nuevo.',
      );
    const cert = await this.enCurso.cliente.finalizar();
    const id = await this.almacen.guardar(this.enCurso.info.dominios, cert);
    this.enCurso = null;
    const guardado = (await this.listar()).find((c) => c.id === id);
    if (!guardado)
      throw new ErrorWolf('acme.fallo', 'El certificado se emitió pero no se pudo leer.');
    return guardado;
  }

  /** Descarta la emisión en curso (la persona canceló). No borra certificados ya guardados. */
  cancelar(): void {
    this.enCurso = null;
  }

  /** Certificados guardados, los que caducan antes primero. */
  async listar(): Promise<CertificadoVista[]> {
    return (await this.almacen.listar()).map((c) => ({
      id: c.id,
      dominios: c.dominios,
      emitido: c.emitido.toISOString(),
      caducidad: c.caducidad.toISOString(),
      diasRestantes: c.diasRestantes,
      renovar: c.renovar,
    }));
  }

  async borrar(id: string): Promise<void> {
    await this.almacen.borrar(id);
  }

  /**
   * Vencimientos para el centro de avisos (misma forma que la fuente de HTTPS): el id es el del
   * certificado y `dias` lo que le queda (negativo si ya venció). Sin autorrenovación: solo avisa.
   */
  async vencimientos(): Promise<{ id: string; dias: number }[]> {
    return (await this.almacen.listar()).map((c) => ({ id: c.id, dias: c.diasRestantes }));
  }
}
