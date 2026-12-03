import { ErrorWolf } from '../errores';
import { esIdServicioDatos } from '../servicios/definicion';
import { esIdInstancia } from '../servicios/instancias';
import type { Config, EstadoInstancia, ProcesoProyecto, Sitio } from '../tipos';

/**
 * Qué se enciende al abrir WolfCore Dev (P4), reunido en un solo lugar. Cada opción sigue
 * viviendo donde ya vivía (la configuración de cada servicio, de cada proceso de proyecto, del
 * grupo de arranque): aquí solo se lee y se cambia desde una vista de conjunto.
 *
 * Orden de arranque, el mismo de `Nucleo.iniciarAutomaticos`: bases de datos y servicios de
 * datos, PHP, Apache, Nginx, procesos de proyecto y, al final, el grupo de arranque elegido.
 */

export type CategoriaArranque = 'datos' | 'php' | 'apache' | 'nginx';

export interface ServicioArranque {
  tipo: 'servicio';
  /** Id para `autoIniciar`: `mysql`, `mysql@8.4`, `php-8.4`, `apache` o `nginx`. */
  id: string;
  nombre: string;
  categoria: CategoriaArranque;
  /** Versión instalada que se encendería (null si no se conoce). */
  version: string | null;
  autoIniciar: boolean;
}

export interface ProcesoArranque {
  tipo: 'proceso';
  /** `<sitio>/<proceso>`. */
  id: string;
  sitioId: string;
  procesoId: string;
  /** Nombre del proceso (o su id) y del proyecto al que pertenece. */
  nombre: string;
  sitio: string;
  autoIniciar: boolean;
}

export interface ResumenArranque {
  /** Orden de arranque: servicios (datos, PHP, Apache, Nginx) y luego procesos de proyecto. */
  servicios: ServicioArranque[];
  procesos: ProcesoArranque[];
  /** Grupo de arranque (workspace) que se enciende al final; null = ninguno. */
  grupo: string | null;
  grupos: { id: string; nombre: string }[];
  abrirEnBandeja: boolean;
}

export interface DepsArranque {
  leerConfig: () => Promise<Config>;
  modificarConfig: (f: (c: Config) => void) => Promise<unknown>;
  /** Instancias de los servicios de datos instaladas (con su `autoIniciar`). */
  instanciasDatos: () => Promise<EstadoInstancia[]>;
  nombreDatos: (id: string) => string;
  ramasPhp: () => Promise<string[]>;
  nginxVersion: () => Promise<string | null>;
  apacheVersion: () => Promise<string | null>;
  /** Cambia un servicio de datos (instancia incluida) sin encenderlo ni apagarlo. */
  autoIniciarDatos: (id: string, valor: boolean) => Promise<void>;
  sitios: () => Promise<Sitio[]>;
  /** Guarda los procesos de un sitio por el camino normal (validación y vhosts). */
  guardarProcesos: (sitio: Sitio, procesos: ProcesoProyecto[]) => Promise<void>;
  grupos: () => Promise<{ id: string; nombre: string }[]>;
}

/** Id `php-<rama>` → rama, o null. */
export const ramaDeId = (id: string): string | null => {
  const m = /^php-([0-9][0-9A-Za-z.]{0,19})$/.exec(id);
  return m ? m[1]! : null;
};

export class Arranque {
  constructor(private readonly d: DepsArranque) {}

  async resumen(): Promise<ResumenArranque> {
    const cfg = await this.d.leerConfig();
    const servicios: ServicioArranque[] = [];

    // 1. Bases de datos y demás servicios de datos (una fila por instancia instalada).
    const instancias = await this.d.instanciasDatos();
    for (const i of instancias) {
      const varias = instancias.filter((x) => x.servicio === i.servicio).length > 1;
      servicios.push({
        tipo: 'servicio',
        id: varias ? i.id : i.servicio,
        nombre: `${this.d.nombreDatos(i.servicio)}${varias ? ` ${i.clave}` : ''}`,
        categoria: 'datos',
        version: i.version || null,
        autoIniciar: i.autoIniciar,
      });
    }
    // 2. PHP (una fila por rama instalada).
    for (const rama of await this.d.ramasPhp()) {
      servicios.push({
        tipo: 'servicio',
        id: `php-${rama}`,
        nombre: `PHP ${rama}`,
        categoria: 'php',
        version: rama,
        autoIniciar: cfg.servicios.php.autoIniciar.includes(rama),
      });
    }
    // 3. Apache y 4. Nginx, solo si están instalados.
    const apache = await this.d.apacheVersion();
    if (apache !== null) {
      servicios.push({
        tipo: 'servicio',
        id: 'apache',
        nombre: 'Apache',
        categoria: 'apache',
        version: apache,
        autoIniciar: cfg.servicios.apache.autoIniciar,
      });
    }
    const nginx = await this.d.nginxVersion();
    if (nginx !== null) {
      servicios.push({
        tipo: 'servicio',
        id: 'nginx',
        nombre: 'Nginx',
        categoria: 'nginx',
        version: nginx,
        autoIniciar: cfg.servicios.nginx.autoIniciar,
      });
    }

    // 5. Procesos de proyecto: todos los definidos, con su marca.
    const procesos: ProcesoArranque[] = [];
    for (const s of await this.d.sitios()) {
      for (const p of s.procesos) {
        procesos.push({
          tipo: 'proceso',
          id: `${s.id}/${p.id}`,
          sitioId: s.id,
          procesoId: p.id,
          nombre: p.nombre.trim() || p.id,
          sitio: s.nombre,
          autoIniciar: p.autoIniciar,
        });
      }
    }

    const grupos = await this.d.grupos();
    const grupo =
      cfg.arranque.grupo !== null && grupos.some((g) => g.id === cfg.arranque.grupo)
        ? cfg.arranque.grupo
        : null;
    return { servicios, procesos, grupo, grupos, abrirEnBandeja: cfg.arranque.abrirEnBandeja };
  }

  /** Marca (o no) un servicio para encenderse al abrir la app; no lo enciende ni lo apaga ahora. */
  async autoIniciarServicio(id: string, valor: boolean): Promise<void> {
    if (typeof valor !== 'boolean') {
      throw new ErrorWolf('arranque.servicio_invalido', 'Valor no válido.', { id });
    }
    if (id === 'nginx') {
      await this.d.modificarConfig((c) => {
        c.servicios.nginx.autoIniciar = valor;
      });
      return;
    }
    if (id === 'apache') {
      await this.d.modificarConfig((c) => {
        c.servicios.apache.autoIniciar = valor;
      });
      return;
    }
    const rama = ramaDeId(id);
    if (rama !== null) {
      await this.d.modificarConfig((c) => {
        const l = new Set(c.servicios.php.autoIniciar);
        if (valor) l.add(rama);
        else l.delete(rama);
        c.servicios.php.autoIniciar = [...l];
      });
      return;
    }
    if (esIdServicioDatos(id) || esIdInstancia(id)) {
      await this.d.autoIniciarDatos(id, valor);
      return;
    }
    throw new ErrorWolf(
      'arranque.servicio_invalido',
      'El servicio no admite el arranque automático.',
      {
        id,
      },
    );
  }

  /** Marca (o no) un proceso de proyecto para arrancar al abrir la app. */
  async autoIniciarProceso(sitioId: string, procesoId: string, valor: boolean): Promise<void> {
    const sitio = (await this.d.sitios()).find((s) => s.id === sitioId);
    const existe = sitio?.procesos.some((p) => p.id === procesoId) ?? false;
    if (!sitio || !existe) {
      throw new ErrorWolf('arranque.proceso_no_existe', 'El proceso no existe.', {
        id: `${sitioId}/${procesoId}`,
      });
    }
    await this.d.guardarProcesos(
      sitio,
      sitio.procesos.map((p) => (p.id === procesoId ? { ...p, autoIniciar: valor } : p)),
    );
  }

  /** Grupo de arranque que se enciende al abrir la app (null = ninguno). */
  async fijarGrupo(id: string | null): Promise<void> {
    if (id !== null && !(await this.d.grupos()).some((g) => g.id === id)) {
      throw new ErrorWolf('arranque.grupo_no_existe', 'El grupo de arranque no existe.', { id });
    }
    await this.d.modificarConfig((c) => {
      c.arranque.grupo = id;
    });
  }

  async fijarAbrirEnBandeja(valor: boolean): Promise<void> {
    await this.d.modificarConfig((c) => {
      c.arranque.abrirEnBandeja = valor === true;
    });
  }
}
