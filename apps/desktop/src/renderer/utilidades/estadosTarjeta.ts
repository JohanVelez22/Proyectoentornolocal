/**
 * Estados con lógica de las tarjetas (ronda del 11 dic, P2, §10.1). Cada tarjeta calcula UN estado
 * con una función pura y una tabla decide qué significa (texto), la acción principal y las
 * secundarias. La plantilla solo pinta lo que diga la tabla: no vuelve a combinar booleanos, así
 * nunca se ven a la vez una acción y su contraria («Instalar» y «Desconectar», «Iniciar» y
 * «Detener»). Un botón que no serviría se sustituye por la acción que lo desbloquea («Encender
 * MySQL» en vez de un «Abrir» gris). La prueba `estados-tarjeta.test.ts` recorre todas las
 * combinaciones de entrada.
 */

/** Lo que una tabla decide para un estado. `texto` es la clave del texto explicativo (i18n p2). */
export interface VistaEstado<E extends string, A extends string> {
  estado: E;
  principal: A | null;
  secundarias: readonly A[];
}

/** Pares de acciones que nunca pueden verse a la vez en una misma tarjeta. */
export const CONTRARIAS: readonly (readonly [string, string])[] = [
  ['instalar', 'desconectar'],
  ['instalar', 'abrir'],
  ['conectar', 'desconectar'],
  ['iniciar', 'detener'],
  ['reintentar', 'detener'],
  ['usarPuerto', 'iniciar'],
  ['instalarGestor', 'abrir'],
  ['encenderPhp', 'abrir'],
  ['instalarPhp', 'abrir'],
  ['encenderMotor', 'abrir'],
];

/** Acciones de una vista (principal y secundarias, sin repetir). */
export function accionesDe<A extends string>(v: VistaEstado<string, A>): A[] {
  return [...(v.principal ? [v.principal] : []), ...v.secundarias];
}

// ---------------------------------------------------------------------------------------------
// Agentes (IA › Agentes, TarjetaAgente.vue)

export type EstadoAgenteUi =
  | 'instalando'
  | 'huerfano'
  | 'instalable'
  | 'winget'
  | 'manual'
  | 'sinMcp'
  | 'sinConectar'
  | 'conectado';
export type AccionAgente =
  'instalar' | 'instalarWinget' | 'guia' | 'abrir' | 'conectar' | 'desconectar' | 'quitarRegistro';

export interface EntradaAgente {
  instalado: boolean;
  instalable: boolean;
  winget: boolean;
  mcpSoportado: boolean;
  mcpRegistrado: boolean;
  instalando: boolean;
}

/**
 * Un agente, de mayor a menor prioridad: instalando → no instalado con el MCP aún registrado de
 * una instalación anterior («huérfano»: Instalar, o Quitar registro; nunca Desconectar) → no
 * instalado (npm, winget o a mano) → instalado sin MCP posible → sin conectar → conectado.
 */
export function estadoAgente(a: EntradaAgente): VistaEstado<EstadoAgenteUi, AccionAgente> {
  const instalarAccion: AccionAgente | null = a.instalable
    ? 'instalar'
    : a.winget
      ? 'instalarWinget'
      : null;
  if (a.instalando) return { estado: 'instalando', principal: null, secundarias: [] };
  if (!a.instalado) {
    if (a.mcpSoportado && a.mcpRegistrado) {
      return {
        estado: 'huerfano',
        principal: instalarAccion ?? 'guia',
        secundarias: ['quitarRegistro'],
      };
    }
    if (instalarAccion === 'instalar') {
      return { estado: 'instalable', principal: 'instalar', secundarias: ['guia'] };
    }
    if (instalarAccion === 'instalarWinget') {
      return { estado: 'winget', principal: 'instalarWinget', secundarias: ['guia'] };
    }
    return { estado: 'manual', principal: 'guia', secundarias: [] };
  }
  if (!a.mcpSoportado) return { estado: 'sinMcp', principal: 'abrir', secundarias: [] };
  if (!a.mcpRegistrado)
    return { estado: 'sinConectar', principal: 'conectar', secundarias: ['abrir'] };
  return { estado: 'conectado', principal: 'abrir', secundarias: ['desconectar'] };
}

// ---------------------------------------------------------------------------------------------
// Servicios (TarjetaServicio.vue)

export type EstadoServicioUi =
  'externo' | 'transicion' | 'conflicto' | 'error' | 'encendido' | 'detenido';
export type AccionServicio = 'iniciar' | 'detener' | 'reintentar' | 'usarPuerto';

export interface EntradaServicio {
  /** Estado que informa el núcleo (`encendido`, `apagado`, `iniciando`, `error`, `externo`…). */
  estado: string;
  /** Hay un puerto alternativo libre que proponer porque el suyo está ocupado. */
  conflicto: boolean;
  /** Una operación de la tarjeta en curso (encender, detener, cambiar puerto). */
  trabajando: boolean;
}

/**
 * Un servicio: externo (lo controla otro programa: sin botones) → iniciando o deteniendo (botón
 * ocupado) → puerto ocupado («Usar el puerto X», nunca «Iniciar», que fallaría) → error
 * («Reintentar») → encendido («Detener», rojo) → detenido («Iniciar»).
 */
export function estadoServicio(s: EntradaServicio): VistaEstado<EstadoServicioUi, AccionServicio> {
  if (s.estado === 'externo') return { estado: 'externo', principal: null, secundarias: [] };
  if (s.estado === 'iniciando' || s.estado === 'deteniendo') {
    return { estado: 'transicion', principal: 'detener', secundarias: [] };
  }
  if (s.conflicto && s.estado !== 'encendido') {
    return { estado: 'conflicto', principal: 'usarPuerto', secundarias: [] };
  }
  if (s.estado === 'error') return { estado: 'error', principal: 'reintentar', secundarias: [] };
  if (s.estado === 'encendido')
    return { estado: 'encendido', principal: 'detener', secundarias: [] };
  return { estado: 'detenido', principal: 'iniciar', secundarias: [] };
}

// ---------------------------------------------------------------------------------------------
// Complementos y gestores de bases (TarjetaHerramienta.vue y Bases de datos)

export type EstadoGestorUi =
  'sinGestor' | 'faltaPhp' | 'noInstalado' | 'phpApagado' | 'motorApagado' | 'listo';
export type AccionGestor =
  'abrir' | 'instalarGestor' | 'instalarPhp' | 'encenderPhp' | 'encenderMotor';

export interface EntradaGestor {
  /** El motor tiene gestor web en WolfCore Dev (MongoDB no: Adminer y phpMyAdmin son de SQL). */
  motorCompatible: boolean;
  /** Hay alguna versión de PHP instalada. */
  phpInstalado: boolean;
  /** El gestor (Adminer o phpMyAdmin) está instalado. */
  gestorInstalado: boolean;
  /** Hay un PHP encendido con el que servirlo. */
  phpEncendido: boolean;
  /** El motor de la base está encendido (si no lo está, el gestor no tendría a qué conectarse). */
  motorEncendido: boolean;
}

/**
 * Un gestor web de bases (Adminer, phpMyAdmin). En vez de un «Abrir» gris se ofrece lo que lo
 * desbloquea, en el orden en que hay que hacerlo: sin motor compatible → solo un texto; sin PHP →
 * «Instalar PHP»; sin el gestor → «Instalar Adminer»; PHP apagado → «Encender PHP»; motor apagado
 * → «Encender MySQL»; y, con todo listo, «Abrir».
 */
export function estadoGestor(g: EntradaGestor): VistaEstado<EstadoGestorUi, AccionGestor> {
  if (!g.motorCompatible) return { estado: 'sinGestor', principal: null, secundarias: [] };
  if (!g.phpInstalado) return { estado: 'faltaPhp', principal: 'instalarPhp', secundarias: [] };
  if (!g.gestorInstalado) {
    return { estado: 'noInstalado', principal: 'instalarGestor', secundarias: [] };
  }
  if (!g.phpEncendido) return { estado: 'phpApagado', principal: 'encenderPhp', secundarias: [] };
  if (!g.motorEncendido) {
    return { estado: 'motorApagado', principal: 'encenderMotor', secundarias: [] };
  }
  return { estado: 'listo', principal: 'abrir', secundarias: [] };
}
