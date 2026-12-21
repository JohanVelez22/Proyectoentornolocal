/**
 * Chat libre (G3c): conversar de cualquier tema con un modelo configurado (Ollama o LM Studio en
 * este equipo, un proveedor en la nube o un combo). Lo que lo distingue de Zen-Pas es lo que NO
 * hace: no recibe manual, estado, rutas ni nombres de proyectos, no tiene herramientas y no lee
 * archivos; el modelo solo ve la instrucción neutra, los turnos de la conversación y lo que la
 * persona pega o adjunta.
 *
 * Reglas que se cumplen aquí, no en la ventana:
 *  - lo que parezca una clave no sale sin que la persona decida (quitarlo o enviarlo a sabiendas), y
 *    el historial nunca lo guarda;
 *  - un proveedor que saca el texto del equipo exige haber aceptado el aviso (por proveedor, con la
 *    huella de su dirección; en un combo, de todos los de la cadena);
 *  - las imágenes solo se envían a modelos con visión y con tipo, firma y tamaño comprobados;
 *  - la clave del proveedor la pone quien llama, solo viaja en la cabecera y se quita de lo que vuelve.
 */
import { ErrorWolf, esErrorWolf } from '../errores';
import { tieneVision } from '../equipo/etiquetasModelo';
import type { GestorIa } from '../ia/gestorIa';
import { quitarClave, errorIa, esClaveCorta } from '../ia/errores';
import type { FetchIa } from '../ia/http';
import {
  crearClienteIa,
  esProveedorLocal,
  TIPOS_CON_CLAVE,
  urlBaseDe,
  type ComboIa,
  type ConfigProveedorIa,
  type ImagenChatIa,
  type MensajeChatIa,
} from '../ia/proveedores';
import {
  elegirModeloLocal,
  ESTILO_RESPUESTA,
  FALLOS_CON_RESPALDO,
  KEEP_ALIVE_LOBO,
  NOMBRES_IDIOMA_IA,
} from '../lobo/asistente';
import type { EstadoLocales, LocalDetectado } from '../lobo/localesIa';
import { MAX_BYTES_IMAGEN, MAX_IMAGENES_CHAT, MAX_TEXTO_CHAT } from './limites';
import type { DocumentoChat } from './limitesDocumentos';
import { validarImagenes } from './imagenes';
import {
  AlmacenChat,
  type Conversacion,
  type ConversacionHallada,
  type ResumenConversacion,
} from './almacen';
import { buscarSecretos, quitarSecretos, type HallazgoSecreto } from './guardia';
import { recordatorioArchivos } from './archivoPedido';
import { clasificarPreguntaChat, REGLA_SISTEMA_CHAT } from './reglaChat';
import {
  ACCIONES_CHAT,
  extraerAcciones,
  instruccionesAccionesChat,
  sinMarcasAccion,
  type AccionZenPas,
} from '../lobo/acciones';
import { preguntaReservada } from '../lobo/reservado';
import { zonaLocal, zonaValida } from '../agenda/fechas';
import {
  contextoConversacion,
  contextoParaDocumentos,
  notaDocumentosAnteriores,
  prepararDocumentos,
  REGLA_DOCUMENTOS,
  turnoConDocumentos,
  type DocumentosChat,
} from './documentos';
import { PRESUPUESTO_DOCUMENTOS_LOCAL, PRESUPUESTO_DOCUMENTOS_NUBE } from './limitesDocumentos';

/** Lo que se reenvía de la conversación anterior (caracteres): lo más viejo se descarta primero. */
export const MAX_CONTEXTO_CHAT = 120_000;
export { MAX_BYTES_IMAGEN, MAX_IMAGENES_CHAT, MAX_TEXTO_CHAT };
export const MAX_SIMULTANEAS_CHAT = 3;
const MAX_TOKENS_CHAT = 4096;
/** Con «Pensar más», lo pensado también gasta: se deja el doble. */
const MAX_TOKENS_PENSANDO = 8192;
const PLAZO_LOCAL_MS = 120_000;
const PLAZO_NUBE_MS = 60_000;
const PLAZO_AGENTE_LOCAL_MS = 300_000;
const PLAZO_AGENTE_NUBE_MS = 120_000;
/** Cada cuánto se entregan los trozos de texto a la ventana (agrupa lo que llega más seguido). */
const INTERVALO_FLUJO_MS = 40;

export type SeleccionChat =
  | { tipo: 'auto' }
  | { tipo: 'local'; motor: 'ollama' | 'lmstudio'; modelo: string }
  | { tipo: 'proveedor'; id: string }
  | { tipo: 'combo'; id: string };

export interface PeticionChat {
  /** Lo elige la ventana (sirve para cancelar y para reconocer los eventos). */
  id: string;
  /** null = una conversación nueva. */
  conversacionId: string | null;
  texto: string;
  imagenes: ImagenChatIa[];
  seleccion: SeleccionChat;
  /** Idioma de la interfaz (dos letras). */
  idioma: string;
  /** Qué hacer con lo que parece un secreto: sin esto, el envío se detiene. */
  secretos?: 'quitar' | 'enviar';
  /** Otra respuesta a la última pregunta (sin repetirla). */
  regenerar?: boolean;
  /** P3b: ids de documentos ya extraídos (`extraerDocumento`) que lleva este mensaje. */
  documentos?: string[];
  /**
   * P3b: la persona confirmó que el contenido de los documentos sale hacia el proveedor de la nube
   * (además del aviso general de la nube). Sin esto, un envío con documentos a la nube se detiene.
   */
  documentosNubeOk?: boolean;
  /** «Pensar más»: el modelo razona antes de contestar (tarda más). Sin él, contesta directo. */
  pensar?: boolean;
}

export interface ViaChat {
  id: string;
  nombre: string;
  local: boolean;
}

export type EventoChat =
  | { tipo: 'inicio'; peticion: string; conversacionId: string }
  | { tipo: 'via'; peticion: string; proveedor: ViaChat; modelo: string }
  /** `texto` es todo lo recibido hasta ahora (no solo lo nuevo), ya sin secretos: uno partido entre trozos no se escapa. */
  | { tipo: 'trozo'; peticion: string; texto: string };

export interface OpcionesEnviarChat {
  /** La clave del proveedor (del almacén de secretos); nunca se devuelve ni se guarda. */
  clave(proveedorId: string): Promise<string | null>;
  alEvento(e: EventoChat): void;
  senal?: AbortSignal;
}

export interface ResultadoChat {
  conversacion: Conversacion;
  /** La persona detuvo la respuesta: lo recibido hasta ahí queda guardado como incompleto. */
  cancelada: boolean;
  proveedor: ViaChat | null;
  modelo: string | null;
  huboRespaldo: boolean;
  /** Lo que el modelo propone hacer. Nada ocurre sin el botón de la ventana; no se guarda. */
  acciones?: AccionZenPas[];
}

export interface LocalChat extends LocalDetectado {
  vision: boolean;
}
export interface ProveedorChat {
  id: string;
  nombre: string;
  modelo: string | null;
  sale: boolean;
  vision: boolean;
  nubeAceptada: boolean;
}
export interface ComboChat {
  id: string;
  nombre: string;
  sale: boolean;
  /** Todos los proveedores de la cadena aceptan imágenes. */
  vision: boolean;
  /** Nombres de los proveedores de la cadena, en orden. */
  proveedores: string[];
  /** Ids de esos mismos proveedores, en el mismo orden (los nombres pueden repetirse). */
  proveedorIds: string[];
  nubeAceptada: boolean;
}
/** Compatible con el estado de Zen-Pas (el selector de modelo lo entiende), con lo del Chat de más. */
export interface EstadoChat {
  local: { disponible: boolean; modelo: string | null };
  locales: LocalChat[];
  ollama: 'encendido' | 'apagado' | 'desconocido';
  lmstudio: 'encendido' | 'apagado' | 'desconocido';
  proveedores: ProveedorChat[];
  combos: ComboChat[];
}

export interface EtiquetasExportacion {
  usuario: string;
  asistente: string;
  exportadoEl: string;
  con: string;
  /** AAAA-MM-DD: la pone quien llama (el reloj no es del núcleo). */
  fecha: string;
}

export interface DepsServicioChat {
  almacen: AlmacenChat;
  ia: Pick<GestorIa, 'proveedores' | 'combos' | 'cadenaDeCombo' | 'registrarMuestra'> &
    Partial<Pick<GestorIa, 'opcionesUso'>>;
  detectarLocales(): Promise<EstadoLocales | null>;
  /**
   * G4: visión de los modelos de Ollama según su ficha (`/api/show` → `capabilities`). Lo que no
   * aparece (sin ficha, Ollama apagado) se estima por el nombre.
   */
  visionLocales?(modelos: readonly string[]): Promise<Record<string, boolean>>;
  fetch?: FetchIa;
  /** Reloj monotónico en ms (por omisión `performance.now`). */
  ahora?: () => number;
  plazoLocalMs?: number;
  plazoNubeMs?: number;
  /** 0 entrega cada trozo en cuanto llega (pruebas). */
  intervaloFlujoMs?: number;
  /** P3b: los documentos extraídos (en memoria). Sin él no se aceptan documentos. */
  documentos?: DocumentosChat;
  /** Guías de las habilidades activas que tocan para una pregunta, y el contexto compartido. */
  guias?(pregunta: string): Promise<string[]>;
}

/** Un modelo ya elegido y con permiso, listo para conversar. */
export interface MotorPreparado {
  nombre: string;
  modelo: string;
  /** Nada sale del equipo. */
  local: boolean;
  conversar(
    mensajes: readonly MensajeChatIa[],
    o: { sistema: string; alTexto: (t: string) => void; senal?: AbortSignal },
  ): Promise<{ texto: string; cortada?: boolean }>;
}

interface Intento {
  proveedor: ConfigProveedorIa;
  modelo: string;
  local: boolean;
  /** Nombre que se muestra («Ollama», «LM Studio» o el del proveedor). */
  nombre: string;
  clave: string | null;
}

const argumento = (campo: string): ErrorWolf =>
  new ErrorWolf('chat.argumento_invalido', `Argumento no válido: ${campo}`, { campo });

/**
 * Instrucción de sistema: neutra y corta. Del programa solo lleva la regla del Chat (Q11: no habla
 * de él ni de cómo se usa; eso es de Zen-Pas), nunca su manual, su estado ni sus datos.
 */
export function instruccionChat(
  idioma: string,
  conDocumentos = false,
  acciones: string | null = null,
  extra: readonly string[] = [],
): string {
  const lengua = NOMBRES_IDIOMA_IA[idioma] ?? 'English';
  return [
    'Eres un asistente de conversación general: contestas sobre cualquier tema con claridad, sin rodeos y con amabilidad.',
    'No lees el equipo de la persona, sus archivos ni sus proyectos; no ejecutas código ni abres enlaces. Trabajas solo con lo que la persona escribe o adjunta en esta conversación; si algo exigiera ese acceso, dilo.',
    'Puedes CREAR ARCHIVOS. Cuando pidan una página, un programa, un script, una hoja de datos o varios archivos, escribe cada uno completo en su propio bloque de código y pon su nombre detrás del lenguaje, así: ```html index.html (el nombre nunca va en el contenido). La persona lo guarda con un botón; no digas que no puedes. Para un documento (informe, carta, contrato, guía) escríbelo en Markdown: puede guardarlo como Word, PDF o web; una tabla, también como Excel.',
    'Haz justo lo que pide el último mensaje, con sus nombres y textos tal cual.',
    'Nunca pidas contraseñas, claves ni tokens.',
    ESTILO_RESPUESTA,
    REGLA_SISTEMA_CHAT,
    // P3b: la regla de los documentos solo cuando los hay (la instrucción sigue corta sin ellos).
    ...(conDocumentos ? [REGLA_DOCUMENTOS] : []),
    `Responde en ${lengua} (salvo que la persona use otro idioma) y en Markdown simple, sin HTML.`,
    ...extra,
    // Al final: termina con la hora, que cambia cada minuto (ver `instruccionesAcciones`).
    ...(acciones === null ? [] : [acciones]),
  ].join('\n');
}

/** Lo guardado a lo que se envía: turnos alternados, sin vacíos, empezando por la persona y acotado. */
function prepararHistorial(guardados: readonly MensajeChatIa[]): MensajeChatIa[] {
  const turnos: MensajeChatIa[] = [];
  for (const m of guardados) {
    if (m.texto === '' && !m.imagenes?.length) continue;
    const ultimo = turnos[turnos.length - 1];
    if (ultimo && ultimo.rol === m.rol) {
      if (m.texto !== '')
        ultimo.texto = ultimo.texto === '' ? m.texto : `${ultimo.texto}\n\n${m.texto}`;
      if (m.imagenes?.length) ultimo.imagenes = [...(ultimo.imagenes ?? []), ...m.imagenes];
    } else {
      turnos.push({
        rol: m.rol,
        texto: m.texto,
        ...(m.imagenes?.length ? { imagenes: m.imagenes } : {}),
      });
    }
  }
  let total = 0;
  let desde = turnos.length;
  while (desde > 0) {
    const n = turnos[desde - 1]!.texto.length;
    if (total + n > MAX_CONTEXTO_CHAT && desde < turnos.length) break;
    total += n;
    desde--;
  }
  const salida = turnos.slice(desde);
  while (salida[0]?.rol === 'asistente') salida.shift();
  return salida;
}

/** Con qué se identifica un proveedor para el aviso de la nube: el tipo y su dirección. */
function huellaDe(p: ConfigProveedorIa): string {
  try {
    return `${p.tipo}|${new URL(urlBaseDe(p)).host}`;
  } catch {
    return `${p.tipo}|?`;
  }
}

/** Conversaciones cuyo texto de documentos se recuerda (en memoria) para las preguntas siguientes. */
const MAX_CONVERSACIONES_CON_DOCUMENTOS = 10;

export class ServicioChat {
  private readonly ocupadas = new Set<string>();
  private activas = 0;
  /**
   * P3b: el texto (ya recortado y delimitado) de los documentos de cada mensaje, por conversación.
   * Solo en memoria: el historial en disco guarda el nombre y el tamaño, nunca el contenido. Así
   * una pregunta siguiente (o «otra respuesta») sigue viendo el documento mientras la app esté abierta.
   */
  private readonly documentosPorConversacion = new Map<string, Map<string, string[]>>();

  constructor(private readonly d: DepsServicioChat) {}

  /** Extrae el texto de un documento en el proceso aislado (P3b). */
  extraerDocumento(nombre: unknown, datos: unknown, senal?: AbortSignal): Promise<DocumentoChat> {
    if (!this.d.documentos) {
      throw new ErrorWolf('chat.documento_tipo', 'Este Chat no admite documentos.');
    }
    return this.d.documentos.extraer(nombre, datos, senal);
  }

  /** Olvida un documento extraído que la persona quitó antes de enviarlo. */
  olvidarDocumento(id: unknown): void {
    this.d.documentos?.olvidar(id);
  }

  /** Los documentos ya extraídos (Zen-Pas usa el mismo almacén en memoria). */
  get documentos(): DocumentosChat | undefined {
    return this.d.documentos;
  }

  private recordarDocumentos(conversacion: string, mensaje: string, bloques: string[]): void {
    const m = this.documentosPorConversacion.get(conversacion) ?? new Map<string, string[]>();
    this.documentosPorConversacion.delete(conversacion);
    m.set(mensaje, bloques);
    this.documentosPorConversacion.set(conversacion, m);
    while (this.documentosPorConversacion.size > MAX_CONVERSACIONES_CON_DOCUMENTOS) {
      const viejo = this.documentosPorConversacion.keys().next().value;
      if (viejo === undefined) break;
      this.documentosPorConversacion.delete(viejo);
    }
  }

  private ahora(): number {
    return (this.d.ahora ?? (() => performance.now()))();
  }

  // ---- Lectura ----

  /** Visión de los modelos de Ollama según su ficha (vacío si no hay a quién preguntar). */
  private async visionOllama(locales: readonly LocalDetectado[]): Promise<Record<string, boolean>> {
    const nombres = locales.filter((l) => l.motor === 'ollama').map((l) => l.modelo);
    if (nombres.length === 0 || !this.d.visionLocales) return {};
    return this.d.visionLocales(nombres).catch(() => ({}));
  }

  /** ¿Todos los modelos de la cadena aceptan imágenes? (Ollama local por su ficha; el resto por nombre.) */
  private async todosConVision(intentos: readonly Intento[]): Promise<boolean> {
    for (const i of intentos) {
      const deOllama = i.local && i.proveedor.id === 'ollama-local';
      const ficha = deOllama
        ? (
            await this.visionOllama([
              { motor: 'ollama', puerto: 0, modelo: i.modelo, embedding: false },
            ])
          )[i.modelo]
        : undefined;
      if (!(ficha ?? tieneVision(i.modelo))) return false;
    }
    return true;
  }

  /** Lo que se puede elegir (sin claves): modelos locales, proveedores y combos. */
  async estado(): Promise<EstadoChat> {
    const det = await this.d.detectarLocales().catch(() => null);
    const paraChat = (det?.locales ?? []).filter((l) => !l.embedding);
    const fichas = await this.visionOllama(paraChat);
    const locales = paraChat.map((l) => ({
      ...l,
      vision: (l.motor === 'ollama' ? fichas[l.modelo] : undefined) ?? tieneVision(l.modelo),
    }));
    const auto = this.autoLocal(det);
    const todos = await this.d.ia.proveedores();
    const combos = await this.d.ia.combos();
    const huellas = new Map(todos.map((p) => [p.id, huellaDe(p)]));
    const aceptados = new Set(await this.d.almacen.listaNubeAceptada(huellas));
    return {
      local: { disponible: auto !== null, modelo: auto?.modelo ?? null },
      locales,
      ollama: det?.ollama ?? 'desconocido',
      lmstudio: det?.lmstudio ?? 'desconocido',
      proveedores: todos.map((p) => {
        const sale = !esProveedorLocal(p);
        return {
          id: p.id,
          nombre: p.nombre,
          modelo: p.modelo,
          sale,
          vision: p.modelo !== null && tieneVision(p.modelo),
          nubeAceptada: sale && aceptados.has(p.id),
        };
      }),
      combos: combos.map((c) => {
        const cadena = [c.proveedorId, ...c.respaldos]
          .map((id) => todos.find((p) => p.id === id))
          .filter((p): p is ConfigProveedorIa => p !== undefined);
        const nube = cadena.filter((p) => !esProveedorLocal(p));
        return {
          id: c.id,
          nombre: c.nombre,
          sale: nube.length > 0,
          vision:
            cadena.length > 0 &&
            cadena.every((p) => {
              const modelo = p.id === c.proveedorId ? (c.modelo ?? p.modelo) : p.modelo;
              return modelo !== null && tieneVision(modelo);
            }),
          proveedores: cadena.map((p) => p.nombre),
          proveedorIds: cadena.map((p) => p.id),
          nubeAceptada: nube.length > 0 && nube.every((p) => aceptados.has(p.id)),
        };
      }),
    };
  }

  /**
   * Lo que parece un secreto en un texto y en los documentos adjuntos (la ventana lo consulta antes
   * de enviar). De un documento solo cuentan la vista y el tipo del hallazgo, no su posición.
   */
  revisar(texto: string, documentos?: unknown): HallazgoSecreto[] {
    const propio = buscarSecretos(
      typeof texto === 'string' ? texto.slice(0, MAX_TEXTO_CHAT * 2) : '',
    );
    const docs = documentos === undefined ? [] : (this.d.documentos?.tomar(documentos) ?? []);
    return [...propio, ...docs.flatMap((d) => buscarSecretos(d.texto))];
  }

  conversaciones(): Promise<ResumenConversacion[]> {
    return this.d.almacen.listar();
  }
  /** P4b: busca en los títulos y en el texto de las conversaciones guardadas. */
  buscar(consulta: string): Promise<ConversacionHallada[]> {
    return this.d.almacen.buscar(consulta);
  }
  obtener(id: string): Promise<Conversacion> {
    return this.d.almacen.obtener(id);
  }
  renombrar(id: string, titulo: string): Promise<Conversacion> {
    return this.d.almacen.renombrar(id, titulo);
  }
  async borrar(id: string): Promise<void> {
    await this.d.almacen.borrar(id);
    // Lo recordado en memoria de sus documentos se va con ella (en disco nunca estuvo).
    this.documentosPorConversacion.delete(id);
  }
  async borrarTodo(): Promise<void> {
    await this.d.almacen.borrarTodo();
    this.documentosPorConversacion.clear();
  }

  // ---- Aviso de la nube ----

  /** Acepta el aviso de estos proveedores de la nube (exige la confirmación de la persona). */
  async aceptarNube(proveedorIds: readonly string[], confirmado: boolean): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf('chat.sin_confirmar', 'Confirme el aviso antes de continuar.');
    }
    if (!Array.isArray(proveedorIds) || proveedorIds.length === 0 || proveedorIds.length > 10) {
      throw argumento('proveedores');
    }
    const todos = await this.d.ia.proveedores();
    const elegidos = proveedorIds.map((id) => {
      const p = todos.find((x) => x.id === id);
      if (!p) throw new ErrorWolf('ia.proveedor_no_existe', 'El proveedor de IA ya no existe.');
      if (esProveedorLocal(p)) throw argumento('proveedores');
      return p;
    });
    for (const p of elegidos) await this.d.almacen.aceptarNube(p.id, huellaDe(p));
  }

  revocarNube(proveedorId: string): Promise<void> {
    return this.d.almacen.revocarNube(proveedorId);
  }

  // ---- Exportar ----

  async exportarMarkdown(
    id: string,
    et: EtiquetasExportacion,
  ): Promise<{ nombre: string; contenido: string }> {
    const c = await this.d.almacen.obtener(id);
    const titulo = c.titulo === '' ? 'Chat' : c.titulo;
    const partes: string[] = [`# ${titulo}`, '', `_${et.exportadoEl} ${et.fecha}_`, ''];
    for (const m of c.mensajes) {
      partes.push(`## ${m.rol === 'usuario' ? et.usuario : et.asistente}`);
      if (m.rol === 'asistente' && m.modelo) {
        partes.push('', `_${et.con} ${m.modelo}${m.proveedor ? ` (${m.proveedor})` : ''}_`);
      }
      partes.push('', m.texto, '');
    }
    const slug = titulo
      .normalize('NFC')
      .replace(/[^\p{L}\p{N}_-]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50)
      .replace(/-+$/g, '');
    const fecha = /^\d{4}-\d{2}-\d{2}$/.test(et.fecha) ? et.fecha : 'chat';
    return {
      nombre: `${slug || 'chat'}-${fecha}.md`,
      contenido: `${partes.join('\n').trimEnd()}\n`,
    };
  }

  // ---- Enviar ----

  private autoLocal(det: EstadoLocales | null): LocalDetectado | null {
    const chat = (det?.locales ?? []).filter((l) => !l.embedding);
    const deOllama = chat.filter((l) => l.motor === 'ollama');
    const nombre = elegirModeloLocal(deOllama.map((l) => l.modelo));
    return deOllama.find((l) => l.modelo === nombre) ?? chat[0] ?? null;
  }

  /**
   * El proveedor de la nube no pudo (cuota gratuita agotada, sin internet…): el modelo de este
   * equipo contesta en su lugar. Nunca al revés. Con imágenes, solo si las entiende.
   */
  private async paraRespaldo(historial: readonly MensajeChatIa[]): Promise<Intento | null> {
    const l = this.autoLocal(await this.d.detectarLocales().catch(() => null));
    if (!l) return null;
    const intento = this.intentoLocal(l);
    const conImagenes = historial.some((m) => (m.imagenes?.length ?? 0) > 0);
    return conImagenes && !(await this.todosConVision([intento])) ? null : intento;
  }

  private intentoLocal(l: LocalDetectado): Intento {
    if (l.motor === 'lmstudio') {
      return {
        proveedor: {
          id: 'lmstudio-local',
          tipo: 'compatible',
          nombre: 'LM Studio',
          urlBase: `http://127.0.0.1:${l.puerto}/v1`,
          modelo: l.modelo,
        },
        modelo: l.modelo,
        local: true,
        nombre: 'LM Studio',
        clave: null,
      };
    }
    return {
      proveedor: {
        id: 'ollama-local',
        tipo: 'ollama',
        nombre: 'Ollama',
        urlBase: `http://127.0.0.1:${l.puerto}`,
        modelo: l.modelo,
      },
      modelo: l.modelo,
      local: true,
      nombre: 'Ollama',
      clave: null,
    };
  }

  /** A qué modelos se puede pedir la respuesta, en orden. Lanza si la elección ya no vale. */
  private async resolver(
    sel: SeleccionChat,
    clave: OpcionesEnviarChat['clave'],
  ): Promise<{ intentos: Intento[]; combo: ComboIa | null }> {
    const s = sel as { tipo?: unknown; motor?: unknown; modelo?: unknown; id?: unknown } | null;
    if (!s || typeof s !== 'object') throw argumento('seleccion');
    if (s.tipo === 'auto' || s.tipo === 'local') {
      const det = await this.d.detectarLocales().catch(() => null);
      let l: LocalDetectado | null;
      if (s.tipo === 'local') {
        if ((s.motor !== 'ollama' && s.motor !== 'lmstudio') || typeof s.modelo !== 'string') {
          throw argumento('seleccion');
        }
        // Solo vale lo que está instalado ahora mismo: nunca un nombre que viniera de la ventana.
        l =
          (det?.locales ?? []).find(
            (x) => x.motor === s.motor && x.modelo === s.modelo && !x.embedding,
          ) ?? null;
        if (!l) throw errorIa('ia.modelo_invalido');
      } else {
        l = this.autoLocal(det);
        if (!l) throw new ErrorWolf('chat.sin_modelo', 'No hay ningún modelo local disponible.');
      }
      return { intentos: [this.intentoLocal(l)], combo: null };
    }
    if (typeof s.id !== 'string') throw argumento('seleccion');
    const todos = await this.d.ia.proveedores();
    if (s.tipo === 'proveedor') {
      const p = todos.find((x) => x.id === s.id);
      if (!p) throw new ErrorWolf('ia.proveedor_no_existe', 'El proveedor de IA ya no existe.');
      if (!p.modelo) throw errorIa('ia.modelo_invalido');
      return {
        intentos: [
          {
            proveedor: p,
            modelo: p.modelo,
            local: esProveedorLocal(p),
            nombre: p.nombre,
            clave: await clave(p.id),
          },
        ],
        combo: null,
      };
    }
    if (s.tipo === 'combo') {
      const { combo, ids } = await this.d.ia.cadenaDeCombo(s.id);
      const intentos: Intento[] = [];
      for (const id of ids) {
        const p = todos.find((x) => x.id === id);
        if (!p) continue;
        const modelo = id === combo.proveedorId ? (combo.modelo ?? p.modelo) : p.modelo;
        if (!modelo) continue;
        const k = await clave(id);
        if (TIPOS_CON_CLAVE.has(p.tipo) && !k) continue;
        intentos.push({
          proveedor: p,
          modelo,
          local: esProveedorLocal(p),
          nombre: p.nombre,
          clave: k,
        });
      }
      if (intentos.length === 0) {
        throw new ErrorWolf('chat.combo_sin_opciones', 'Ningún proveedor del combo se puede usar.');
      }
      return { intentos, combo };
    }
    throw argumento('seleccion');
  }

  private async exigirNube(intentos: readonly Intento[]): Promise<void> {
    const nube = intentos.filter((i) => !i.local);
    if (nube.length === 0) return;
    const faltan: string[] = [];
    for (const i of nube) {
      if (!(await this.d.almacen.nubeAceptada(i.proveedor.id, huellaDe(i.proveedor)))) {
        faltan.push(i.nombre);
      }
    }
    if (faltan.length > 0) {
      throw new ErrorWolf(
        'chat.nube_sin_aceptar',
        'Acepte antes el aviso: el texto sale de su equipo.',
        { proveedores: faltan.join(', ').slice(0, 190) },
      );
    }
  }

  /**
   * El mismo modelo del Chat (local, proveedor o combo), para otra función que conversa por su cuenta:
   * el agente que edita proyectos. Exige el aviso de la nube igual que aquí; no guarda nada.
   */
  async prepararMotor(
    seleccion: SeleccionChat,
    clave: OpcionesEnviarChat['clave'],
  ): Promise<MotorPreparado> {
    const { intentos } = await this.resolver(seleccion, clave);
    await this.exigirNube(intentos);
    const primero = intentos[0]!;
    const limpiar = (t: string): string =>
      intentos.reduce(
        (r, i) => (i.clave && !esClaveCorta(i.clave) ? quitarClave(r, i.clave) : r),
        t,
      );
    return {
      nombre: primero.nombre,
      modelo: primero.modelo,
      local: intentos.every((i) => i.local),
      conversar: async (mensajes, o) => {
        let fallo: unknown = null;
        for (const it of intentos) {
          let empezo = false;
          try {
            const r = await crearClienteIa(it.proveedor, this.d.fetch, {
              // Escribir un archivo entero sin flujo intermedio puede tardar más que una charla.
              plazoMs: it.local ? PLAZO_AGENTE_LOCAL_MS : PLAZO_AGENTE_NUBE_MS,
              ...(this.d.ia.opcionesUso?.('agente') ?? {}),
            }).chat(it.clave, it.modelo, mensajes, {
              sistema: o.sistema,
              maxTokens: MAX_TOKENS_PENSANDO,
              ...(it.local ? { razonar: false } : {}),
              ...(o.senal ? { senal: o.senal } : {}),
              ...(it.local && it.proveedor.tipo === 'ollama'
                ? {
                    contextoTokens: contextoParaDocumentos(
                      mensajes.reduce((s, m) => s + m.texto.length, o.sistema.length),
                      MAX_TOKENS_PENSANDO,
                    ),
                    keepAlive: KEEP_ALIVE_LOBO,
                    temperatura: 0.2,
                  }
                : {}),
              alTexto: (t) => {
                empezo = true;
                o.alTexto(t);
              },
            });
            return { texto: limpiar(r.texto), ...(r.cortada ? { cortada: true } : {}) };
          } catch (e) {
            fallo ??= e;
            if (o.senal?.aborted || empezo) throw e;
          }
        }
        throw fallo;
      },
    };
  }

  async enviar(pet: PeticionChat, o: OpcionesEnviarChat): Promise<ResultadoChat> {
    const regenerar = pet.regenerar === true;
    const peticion = typeof pet.id === 'string' ? pet.id : '';
    if (peticion === '' || peticion.length > 80) throw argumento('id');
    const idioma =
      typeof pet.idioma === 'string' && /^[a-z]{2}$/.test(pet.idioma) ? pet.idioma : 'en';
    const texto = typeof pet.texto === 'string' ? pet.texto : '';
    const imagenes = validarImagenes(pet.imagenes);
    if (pet.documentos !== undefined && !this.d.documentos) throw argumento('documentos');
    const documentos = this.d.documentos?.tomar(pet.documentos) ?? [];
    if (regenerar && documentos.length > 0) throw argumento('documentos');
    if (pet.conversacionId !== null && typeof pet.conversacionId !== 'string') {
      throw argumento('conversacionId');
    }
    if (regenerar) {
      if (pet.conversacionId === null) throw argumento('conversacionId');
    } else {
      if (texto.trim() === '' && imagenes.length === 0 && documentos.length === 0) {
        throw new ErrorWolf('chat.mensaje_vacio', 'Escriba un mensaje o adjunte una imagen.');
      }
      if (texto.length > MAX_TEXTO_CHAT) {
        throw new ErrorWolf('chat.mensaje_largo', 'El mensaje es demasiado largo.', {
          maximo: MAX_TEXTO_CHAT,
        });
      }
    }
    // Q11: una pregunta sobre WolfCore Dev (su uso o lo interno) no sale hacia ningún modelo ni se
    // guarda; la ventana muestra el aviso fijo y ofrece Zen-Pas. Va antes que todo lo demás.
    if (!regenerar && preguntaReservada(texto)) {
      throw new ErrorWolf(
        'chat.reservado',
        'Esa información no se permite, por respeto a la integridad del proyecto WolfCore Dev.',
      );
    }
    if (!regenerar && clasificarPreguntaChat(texto).bloqueada) {
      throw new ErrorWolf(
        'chat.fuera_de_normas',
        'Esta pregunta está fuera de las normas del Chat. Para ayuda con WolfCore Dev, pregunte a Zen-Pas.',
      );
    }
    if (pet.conversacionId !== null && this.ocupadas.has(pet.conversacionId)) {
      throw new ErrorWolf('chat.ocupado', 'Esta conversación ya está esperando una respuesta.');
    }
    if (this.activas >= MAX_SIMULTANEAS_CHAT) {
      throw new ErrorWolf(
        'chat.demasiadas',
        'Hay demasiadas respuestas en curso: espere o detenga alguna.',
      );
    }

    // La guardia de secretos: sin decisión de la persona, no sale ni se guarda nada.
    let aEnviar = texto;
    let transformarDocs = (t: string): string => t;
    if (!regenerar) {
      const hallazgos = [
        ...buscarSecretos(texto),
        ...documentos.flatMap((d) => buscarSecretos(d.texto)),
      ];
      if (hallazgos.length > 0) {
        if (pet.secretos === 'quitar') {
          aEnviar = quitarSecretos(texto);
          transformarDocs = quitarSecretos;
        } else if (pet.secretos !== 'enviar') {
          throw new ErrorWolf(
            'chat.datos_sensibles',
            'El mensaje parece contener una clave o un secreto: decida qué hacer antes de enviarlo.',
            { cantidad: hallazgos.length },
          );
        }
      }
    }

    // La marca se pone aquí, sin ningún await entre la comprobación y ella: si no, dos envíos que
    // llegan a la vez pasarían los dos la comprobación y la liberación del finally quedaría a medias.
    const marcada = pet.conversacionId;
    if (marcada !== null) this.ocupadas.add(marcada);
    this.activas++;
    let convId = pet.conversacionId;
    try {
      const { intentos, combo } = await this.resolver(pet.seleccion, o.clave);
      await this.exigirNube(intentos);
      if (imagenes.length > 0 && !(await this.todosConVision(intentos))) {
        throw new ErrorWolf('chat.sin_vision', 'Este modelo no admite imágenes.');
      }
      // P3b: el presupuesto de documentos es el del más pequeño de la cadena (un local manda).
      const presupuesto = intentos.some((i) => i.local)
        ? PRESUPUESTO_DOCUMENTOS_LOCAL
        : PRESUPUESTO_DOCUMENTOS_NUBE;
      const preparados = prepararDocumentos(documentos, presupuesto, transformarDocs);
      const nube = intentos.filter((i) => !i.local);
      const conDocsPrevios =
        convId !== null && (this.documentosPorConversacion.get(convId)?.size ?? 0) > 0;
      // Además del aviso general de la nube, el contenido de un documento exige su confirmación.
      if (
        nube.length > 0 &&
        (preparados.length > 0 || conDocsPrevios) &&
        pet.documentosNubeOk !== true
      ) {
        throw new ErrorWolf(
          'chat.documentos_sin_confirmar',
          'Confirme antes que el contenido de los documentos se enviará a la nube.',
          {
            proveedores: nube
              .map((i) => i.nombre)
              .join(', ')
              .slice(0, 190),
          },
        );
      }

      let conv: Conversacion;
      if (regenerar) {
        if (imagenes.length > 0) {
          // Las imágenes no se guardan: la ventana las reenvía y solo valen si son las de la
          // última pregunta de esta conversación (mismas en cantidad), nunca las de otra.
          const previa = await this.d.almacen.obtener(convId!);
          const pregunta = [...previa.mensajes].reverse().find((m) => m.rol === 'usuario');
          if ((pregunta?.imagenes ?? 0) !== imagenes.length) {
            throw new ErrorWolf(
              'chat.imagen_invalida',
              'Las imágenes no son las de esta pregunta.',
            );
          }
        }
        conv = await this.d.almacen.quitarUltimoDelAsistente(convId!);
        if (conv.mensajes[conv.mensajes.length - 1]?.rol !== 'usuario') {
          throw new ErrorWolf('chat.mensaje_vacio', 'No hay ninguna pregunta que repetir.');
        }
      } else {
        const base =
          convId === null ? await this.d.almacen.crear() : await this.d.almacen.obtener(convId);
        conv = await this.d.almacen.agregarMensaje(base.id, {
          rol: 'usuario',
          texto,
          ...(imagenes.length > 0 ? { imagenes: imagenes.length } : {}),
          ...(preparados.length > 0 ? { documentos: preparados.map((p) => p.meta) } : {}),
        });
        const nuevo = conv.mensajes[conv.mensajes.length - 1];
        if (nuevo && preparados.length > 0) {
          this.recordarDocumentos(
            conv.id,
            nuevo.id,
            preparados.map((p) => p.bloque),
          );
        }
      }
      convId = conv.id;
      this.ocupadas.add(conv.id);
      o.alEvento({ tipo: 'inicio', peticion, conversacionId: conv.id });

      // El último turno es el que se acaba de escribir (con lo que la persona decidió enviar, que
      // puede traer un secreto que el historial no guarda) y las imágenes, que tampoco se guardan.
      // Los mensajes con documentos llevan su texto si se recuerda y cabe en el presupuesto (de los
      // más recientes a los más viejos); si no, una nota con sus nombres.
      const recordados = this.documentosPorConversacion.get(conv.id);
      let restanteDocs = presupuesto;
      let hayDocumentos = false;
      const textos = new Map<string, string>();
      for (const m of [...conv.mensajes].reverse()) {
        if (m.rol !== 'usuario' || !m.documentos?.length) continue;
        const bloques = recordados?.get(m.id);
        // Cada bloque lleva además su cabecera y sus marcas (unos cientos de caracteres).
        const largo = bloques?.reduce((s, b) => s + b.length, 0) ?? 0;
        if (bloques && largo <= restanteDocs + 600 * bloques.length) {
          restanteDocs -= largo;
          hayDocumentos = true;
          textos.set(m.id, turnoConDocumentos(m.texto, bloques));
        } else {
          textos.set(m.id, `${notaDocumentosAnteriores(m.documentos)}\n\n${m.texto}`.trim());
        }
      }
      const previos: MensajeChatIa[] = conv.mensajes.map((m) => ({
        rol: m.rol,
        texto: textos.get(m.id) ?? m.texto,
      }));
      if (!regenerar) previos.pop();
      const historial = prepararHistorial([
        ...previos,
        ...(regenerar
          ? []
          : [
              {
                rol: 'usuario' as const,
                texto: turnoConDocumentos(
                  aEnviar,
                  preparados.map((p) => p.bloque),
                ),
                ...(imagenes.length > 0 ? { imagenes } : {}),
              },
            ]),
      ]);
      const ultimo = historial[historial.length - 1];
      if (!ultimo || ultimo.rol !== 'usuario') {
        throw new ErrorWolf('chat.mensaje_vacio', 'No hay ninguna pregunta que responder.');
      }
      // Reintentar con imágenes: la ventana las conserva y las vuelve a mandar.
      if (regenerar && imagenes.length > 0) ultimo.imagenes = imagenes;

      const conDocumentos = hayDocumentos || preparados.length > 0;
      return await this.responder({
        peticion,
        conv,
        historial,
        intentos,
        combo,
        idioma,
        o,
        pensar: pet.pensar === true,
        conDocumentos,
        contextoTokens: (conDocumentos ? contextoParaDocumentos : contextoConversacion)(
          historial.reduce((s, m) => s + m.texto.length, 0) + 4000,
          pet.pensar === true ? MAX_TOKENS_PENSANDO : MAX_TOKENS_CHAT,
        ),
      });
    } finally {
      this.activas--;
      if (marcada !== null) this.ocupadas.delete(marcada);
      if (convId !== null) this.ocupadas.delete(convId);
    }
  }

  private async responder(a: {
    peticion: string;
    conv: Conversacion;
    historial: MensajeChatIa[];
    intentos: Intento[];
    combo: ComboIa | null;
    idioma: string;
    o: OpcionesEnviarChat;
    pensar: boolean;
    /** P3b: hay documentos en la conversación. */
    conDocumentos: boolean;
    /** La ventana que se pide a un Ollama local. */
    contextoTokens: number;
  }): Promise<ResultadoChat> {
    const { peticion, conv, historial, intentos, combo, o } = a;
    const intervalo = this.d.intervaloFlujoMs ?? INTERVALO_FLUJO_MS;
    let acumulado = '';
    let pendiente = false;
    let temporizador: ReturnType<typeof setTimeout> | null = null;
    const vaciar = (): void => {
      if (temporizador) clearTimeout(temporizador);
      temporizador = null;
      if (pendiente) {
        pendiente = false;
        o.alEvento({
          tipo: 'trozo',
          peticion,
          texto: quitarSecretos(sinMarcasAccion(acumulado)),
        });
      }
    };
    const trozo = (t: string): void => {
      acumulado += t;
      pendiente = true;
      if (intervalo <= 0) vaciar();
      else if (!temporizador) temporizador = setTimeout(vaciar, intervalo);
    };

    // Con documentos o imágenes no se proponen acciones: uno de ellos podría haberlas pedido.
    const zona = zonaValida(zonaLocal()) ? zonaLocal() : 'UTC';
    const conAcciones = !a.conDocumentos && !historial.some((m) => (m.imagenes?.length ?? 0) > 0);
    const proponer = conAcciones ? instruccionesAccionesChat(Date.now(), zona) : null;
    // Lo que pide el último mensaje, dicho sin rodeos (un modelo pequeño confunde nombre y contenido).
    const pregunta = historial.findLast((m) => m.rol === 'usuario')?.texto ?? '';
    const recordatorio = recordatorioArchivos(pregunta);
    const extraInstrucciones = [
      ...((await this.d.guias?.(pregunta).catch((e: unknown) => {
        // Un hook puede detener la pregunta; cualquier otro fallo solo la deja sin guías.
        if (esErrorWolf(e) && e.codigo === 'extensiones.bloqueado') throw e;
        return [];
      })) ?? []),
      ...(recordatorio ? [recordatorio] : []),
      ...(a.pensar
        ? ['Razona en pocas frases: en cuanto sepas qué responder, deja de pensar y responde.']
        : []),
    ];
    const inicio = this.ahora();
    const tope = combo ? combo.topeSeg * 1000 : Number.POSITIVE_INFINITY;
    let huboRespaldo = false;
    let ultimoError: unknown = null;
    let respaldoLocal: Intento | null = null;
    let intentoActual: Intento = intentos[0]!;
    let exito: {
      intento: Intento;
      texto: string;
      tokens?: { entrada: number; salida: number };
      cortada?: boolean;
    } | null = null;
    let cancelada = false;

    try {
      // Un `for…of` sigue con lo que se añada a la lista por el camino (el respaldo local).
      for (const [i, it] of intentos.entries()) {
        if (o.senal?.aborted) {
          cancelada = true;
          break;
        }
        const restante = tope - (this.ahora() - inicio);
        if (i > 0 && restante <= 0) break;
        o.alEvento({
          tipo: 'via',
          peticion,
          proveedor: { id: it.proveedor.id, nombre: it.nombre, local: it.local },
          modelo: it.modelo,
        });
        const t0 = this.ahora();
        intentoActual = it;
        const marca: { primero: number | null } = { primero: null };
        const inactivo = it.local
          ? (this.d.plazoLocalMs ?? PLAZO_LOCAL_MS)
          : (this.d.plazoNubeMs ?? PLAZO_NUBE_MS);
        try {
          const r = await crearClienteIa(it.proveedor, this.d.fetch, {
            plazoMs: inactivo,
            ...(this.d.ia.opcionesUso?.('chat') ?? {}),
          }).chat(it.clave, it.modelo, historial, {
            sistema: instruccionChat(a.idioma, a.conDocumentos, proponer, extraInstrucciones),
            maxTokens: a.pensar ? MAX_TOKENS_PENSANDO : MAX_TOKENS_CHAT,
            razonar: a.pensar,
            ...(o.senal ? { senal: o.senal } : {}),
            ...(combo
              ? { plazoInicialMs: Math.max(1000, Math.min(combo.plazoSeg * 1000, restante)) }
              : {}),
            ...(it.local && it.proveedor.tipo === 'ollama'
              ? { contextoTokens: a.contextoTokens, keepAlive: KEEP_ALIVE_LOBO }
              : {}),
            alTexto: (t) => {
              marca.primero ??= this.ahora();
              trozo(t);
            },
          });
          if (combo)
            this.d.ia.registrarMuestra(it.proveedor.id, true, (marca.primero ?? this.ahora()) - t0);
          exito = {
            intento: it,
            texto: r.texto,
            ...(r.tokens ? { tokens: r.tokens } : {}),
            ...(r.cortada ? { cortada: true } : {}),
          };
          break;
        } catch (e) {
          if (o.senal?.aborted) {
            cancelada = true;
            break;
          }
          // Si el respaldo local también falla, cuenta el fallo de lo que eligió la persona.
          if (it !== respaldoLocal) ultimoError = e;
          if (combo) this.d.ia.registrarMuestra(it.proveedor.id, false, this.ahora() - t0);
          // Con texto ya entregado no se cambia de proveedor a mitad de una respuesta.
          if (acumulado !== '') break;
          if (
            !combo &&
            !it.local &&
            !a.conDocumentos &&
            esErrorWolf(e) &&
            FALLOS_CON_RESPALDO.has(e.codigo)
          ) {
            respaldoLocal = await this.paraRespaldo(historial);
            if (respaldoLocal) intentos.push(respaldoLocal);
          }
          if (i < intentos.length - 1) huboRespaldo = true;
        }
      }
    } finally {
      vaciar();
    }

    const quien = (it: Intento): ViaChat => ({
      id: it.proveedor.id,
      nombre: it.nombre,
      local: it.local,
    });
    const ultimoIntento = exito?.intento ?? intentoActual;
    const limpiar = (t: string): string => {
      let r = t;
      for (const it of intentos)
        if (it.clave && !esClaveCorta(it.clave)) r = quitarClave(r, it.clave);
      return r;
    };

    if (exito) {
      const bruto = limpiar(exito.texto);
      const visto = extraerAcciones(bruto, Date.now(), zona);
      if (visto.texto !== bruto) visto.texto = visto.texto.trimEnd();
      const acciones = conAcciones ? visto.acciones.filter((x) => ACCIONES_CHAT.has(x.tipo)) : [];
      // Solo la marca, sin una palabra: la tarjeta habla por sí misma.
      const textoFinal = visto.texto.trim() === '' && acciones.length > 0 ? '…' : visto.texto;
      if (textoFinal.trim() === '') {
        throw new ErrorWolf('chat.sin_respuesta', 'El modelo no respondió nada.');
      }
      const guardada = await this.d.almacen.agregarMensaje(conv.id, {
        rol: 'asistente',
        texto: textoFinal,
        modelo: exito.intento.modelo,
        proveedor: exito.intento.nombre,
        ...(exito.tokens ? { tokens: exito.tokens } : {}),
        ...(exito.cortada ? { cortada: true } : {}),
      });
      return {
        conversacion: guardada,
        cancelada: false,
        proveedor: quien(exito.intento),
        modelo: exito.intento.modelo,
        huboRespaldo,
        ...(acciones.length > 0 ? { acciones } : {}),
      };
    }

    // Sin respuesta completa: lo recibido hasta aquí queda guardado como incompleto.
    const parcial = sinMarcasAccion(limpiar(acumulado));
    const conParcial =
      parcial.trim() !== ''
        ? await this.d.almacen.agregarMensaje(conv.id, {
            rol: 'asistente',
            texto: parcial,
            modelo: ultimoIntento.modelo,
            proveedor: ultimoIntento.nombre,
            incompleta: true,
          })
        : null;
    if (cancelada) {
      return {
        conversacion: conParcial ?? (await this.d.almacen.obtener(conv.id)),
        cancelada: true,
        proveedor: quien(ultimoIntento),
        modelo: ultimoIntento.modelo,
        huboRespaldo,
      };
    }
    throw ultimoError ?? new ErrorWolf('chat.sin_respuesta', 'El modelo no respondió nada.');
  }
}
